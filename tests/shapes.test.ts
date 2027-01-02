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
import { createThanhGiang } from '../src/world/thanhGiang';
import { createMaoNhiSon } from '../src/world/maoNhiSon';
import { createNhaXac } from '../src/world/nhaXac';
import { createRungChuoi } from '../src/world/rungChuoi';
import { createCongVienTaySon } from '../src/world/congVienTaySon';
import { createHemPhoCo } from '../src/world/hemPhoCo';
import { createTraiHeo } from '../src/world/traiHeo';
import { createThonDauHeo } from '../src/world/thonDauHeo';
import { createPhongKhamThanhSon } from '../src/world/phongKhamThanhSon';
import { createKhuDacBiet } from '../src/world/khuDacBiet';
import { createLinhDuongThaiHa } from '../src/world/linhDuongThaiHa';
import { createLangCuongThi } from '../src/world/langCuongThi';
import { createVachNuiDaLa } from '../src/world/vachNuiDaLa';
import { createMatThatDichDung } from '../src/world/matThatDichDung';
import { createPhoTrongMong } from '../src/world/phoTrongMong';
import { createNgoLanDinh } from '../src/world/ngoLanDinh';
import { DreamFx } from '../src/world/dreamFx';
import { createNghiaTrangLongMon } from '../src/world/nghiaTrangLongMon';
import { createLinhDuongGiay } from '../src/world/linhDuongGiay';
import { createHamNgocDung } from '../src/world/hamNgocDung';
import { createMieuHoTien } from '../src/world/mieuHoTien';
import { createFatFox, createThinFox } from '../src/world/veilFiends';
import { createCandleMonk, createClamSpirit, createLuckLion, createTwinSerpent } from '../src/world/stoneWaxFiends';
import { createPhoDemVictoria } from '../src/world/phoDemVictoria';
import { createDaoRan } from '../src/world/daoRan';
import { createChuaNen } from '../src/world/chuaNen';
import { createThuongXaVai } from '../src/world/thuongXaVai';
import { ENEMIES } from '../src/data/enemies';
import { balloon } from '../src/world/dreamFiends';
import { createBowers, createDoctors, createHound } from '../src/world/wardFiends';
import { createHeadless, createHerd, createPeepingSow, createPigMan, createWatchers } from '../src/world/swineFiends';
import { createDrifters, createStarved, createThornStone, createTwinTree } from '../src/world/graveFiends';
import { createFireCentipede, createHungryOnes, createMudSpirit } from '../src/world/soulFiends';

const badMeshes = (root: THREE.Object3D): string[] => {
  const bad: string[] = [];
  root.traverse((o) => {
    const p = (o as THREE.Mesh).geometry?.attributes.position;
    if (p && Array.from(p.array).some((v) => !Number.isFinite(v))) bad.push(`${o.parent?.name}/${o.name}`);
  });
  return bad;
};

describe('hình dựng vụ 43–70', () => {
  test('không tà vật nào có toạ độ hỏng', () => {
    for (const make of [createMudSpirit, createFireCentipede, createHungryOnes]) expect(badMeshes(make().object)).toEqual([]);
    for (const o of [createFatFox().object, createLuckLion().object, createTwinSerpent().object, createCandleMonk().object, createClamSpirit().object, createThinFox().object, createThornStone().object, createTwinTree().object, createStarved(3).object, createDrifters(2).object, createPeepingSow().object, createPigMan().object, createHeadless().object, createHerd(3).object, createWatchers(3).object, createHound().object, createDoctors().object, createBowers([{ x: 1, z: 1 }, { x: -1, z: 2 }], { x: 0, z: 0 }).object, new DreamFx().object, balloon(true, 0xffffff).object, balloon(false, 0xff0000).object]) expect(badMeshes(o)).toEqual([]);
  });
  test.each([['createNghiaTrangLongMon', createNghiaTrangLongMon], ['createLinhDuongGiay', createLinhDuongGiay], ['createHamNgocDung', createHamNgocDung], ['createMieuHoTien', createMieuHoTien], ['createPhoDemVictoria', createPhoDemVictoria], ['createDaoRan', createDaoRan], ['createChuaNen', createChuaNen], ['createThuongXaVai', createThuongXaVai], ['createVachNuiDaLa', createVachNuiDaLa], ['createMatThatDichDung', createMatThatDichDung], ['createPhoTrongMong', createPhoTrongMong], ['createNgoLanDinh', createNgoLanDinh], ['createPhongKhamThanhSon', createPhongKhamThanhSon], ['createKhuDacBiet', createKhuDacBiet], ['createLinhDuongThaiHa', createLinhDuongThaiHa], ['createLangCuongThi', createLangCuongThi], ['createDuongHoangTuyen', createDuongHoangTuyen], ['createDayHoLo', createDayHoLo], ['createKhachSan', createKhachSan], ['createNhaMieu', createNhaMieu], ['createThanhGiang', createThanhGiang], ['createMaoNhiSon', createMaoNhiSon], ['createNhaXac', createNhaXac], ['createRungChuoi', createRungChuoi], ['createCongVienTaySon', createCongVienTaySon], ['createHemPhoCo', createHemPhoCo], ['createTraiHeo', createTraiHeo], ['createThonDauHeo', createThonDauHeo]] as const)('cảnh %s không có toạ độ hỏng', (_, make) => { expect(badMeshes(make().scene)).toEqual([]); });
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

test.each([43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70])('lời hẹn mở vụ %i chỉ nhắc đúng món khắc được nó', (id) => {
  const hint = gameSource.match(new RegExp(`hint: '(Vụ ${id} ở tranh cuộn[^']*)'`))?.[1];
  expect(hint).toBeTruthy();
  const cure = JSON.stringify(treatment({ ...newGame(), cases: { [id]: { clues: caseById(id).clues.map((c) => c.id), identified: true, wrong: false, cluesAtLastGuess: 5, cleared: false } } }, id)).toLowerCase();
  const named = Object.values(ITEMS).filter((i) => i.dong && hint!.toLowerCase().includes(i.name.toLowerCase()));
  expect(named.length).toBeGreaterThan(0);
  for (const i of named) expect(cure, i.name).toContain(i.name.toLowerCase());
});

test('cây đôi vào đánh thì nhổ gốc đi, chỗ gốc cũ trống để chạy; diệt sâu thì cây đứng lại', () => {
  const w = createMaoNhiSon(); const wide = () => w.walls.filter((b) => b.maxX - b.minX > 0.3 && Math.abs(b.minX + b.maxX) < 0.01 && b.minZ > -7 && b.maxZ < -3.9).length;
  expect(wide()).toBeGreaterThan(5); w.setDoor(true); expect(wide()).toBe(0);
});

test('hiệu ứng vụ 59–62 dựng sẵn được từ lúc vào màn, và còn ẩn cho tới khi ra chiêu', () => {
  for (const [id, least] of [['dao-si-da-la', 9], ['mat-na-cuoi', 5], ['yeu-goi', 14], ['do-te-dem-mua', 4]] as const) {
    const fx = new DreamFx(); fx.prime(ENEMIES[id].attacks);
    let n = 0; fx.object.traverse((o) => { if (o instanceof THREE.Mesh) n++; });
    expect(n, id).toBeGreaterThanOrEqual(least);
    let seen = 0; fx.object.traverseVisible((o) => { if (o instanceof THREE.Mesh) seen++; });
    expect(seen, id).toBe(0);
    fx.dispose();
  }
});
