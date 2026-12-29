import * as THREE from 'three';
import { describe, expect, test } from 'vitest';
import gameSource from '../src/game/Game.ts?raw';
import { treatment } from '../src/core/guide';
import { newGame } from '../src/core/state';
import { caseById } from '../src/data/cases';
import { ITEMS } from '../src/data/items';
import { loft } from '../src/world/body';
import { createDuongHoangTuyen } from '../src/world/duongHoangTuyen';
import { createDayHoLo } from '../src/world/dayHoLo';
import { createKhachSan } from '../src/world/khachSan';
import { createNhaMieu } from '../src/world/nhaMieu';
import { createFireCentipede, createHungryOnes, createMudSpirit } from '../src/world/soulFiends';

const badMeshes = (root: THREE.Object3D): string[] => {
  const bad: string[] = [];
  root.traverse((o) => {
    const p = (o as THREE.Mesh).geometry?.attributes.position;
    if (p && Array.from(p.array).some((v) => !Number.isFinite(v))) bad.push(`${o.parent?.name}/${o.name}`);
  });
  return bad;
};

describe('hình dựng vụ 43–46', () => {
  test('không hình nào có toạ độ hỏng', () => {
    for (const make of [createMudSpirit, createFireCentipede, createHungryOnes]) expect(badMeshes(make().object)).toEqual([]);
    for (const make of [createDuongHoangTuyen, createDayHoLo, createKhachSan, createNhaMieu]) expect(badMeshes(make().scene)).toEqual([]);
  });
  test('ống loft: mốc thiếu cột lệch vẫn dựng được, thành chậu gập vào trong tới đúng đáy', () => {
    const g = loft([[-0.2, 0.05, 0.05], [0.12, 0.15, 0.15], [0.225, 0.005, 0.005]], { rows: 34, seg: 8 });
    expect(Array.from(g.attributes.position!.array).every(Number.isFinite)).toBe(true);
    const holey = loft([[0, 0.1, 0.1, 0.02], [0.1, 0.1, 0.1], [0.2, 0.05, 0.05, 0]], { rows: 6, seg: 8 });
    expect(Array.from(holey.attributes.position!.array).every(Number.isFinite)).toBe(true);
    const bowl = loft([[0, 1, 1], [0.7, 1.2, 1.2], [0.3, 0.8, 0.8]], { rows: 40, seg: 8 }).attributes.position!;
    expect(bowl.getY(bowl.count - 1)).toBeCloseTo(0.3);
    expect(Math.max(...Array.from({ length: bowl.count }, (_, i) => bowl.getY(i)))).toBeGreaterThan(0.67);
  });
});

test('hai mẹ con họ Miêu tỉnh táo, không hiện mắt trắng của người bị nhập', () => {
  const kin = createNhaMieu().people.filter((p) => p.extra);
  expect(kin.map((p) => p.awake)).toEqual([true, true]);
  expect(gameSource).toContain('p.extra && !p.awake');
});

test.each([43, 44, 45, 46])('lời hẹn mở vụ %i chỉ nhắc đúng món khắc được nó', (id) => {
  const hint = gameSource.match(new RegExp(`hint: '(Vụ ${id} ở tranh cuộn[^']*)'`))?.[1];
  expect(hint).toBeTruthy();
  const cure = JSON.stringify(treatment({ ...newGame(), cases: { [id]: { clues: caseById(id).clues.map((c) => c.id), identified: true, wrong: false, cluesAtLastGuess: 5, cleared: false } } }, id)).toLowerCase();
  const named = Object.values(ITEMS).filter((i) => i.dong && hint!.toLowerCase().includes(i.name.toLowerCase()));
  expect(named.length).toBeGreaterThan(0);
  for (const i of named) expect(cure, i.name).toContain(i.name.toLowerCase());
});
