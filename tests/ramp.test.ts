import { describe, expect, test } from 'vitest';
import { RAMP_END, easeAt, eased } from '../src/core/ramp';
import { newGame } from '../src/core/state';
import { statsAt } from '../src/core/stats';
import { CaseFight } from '../src/game/caseFight';
import { CASES, caseById } from '../src/data/cases';
import { ENEMIES } from '../src/data/enemies';

const LEVELS = Array.from({ length: RAMP_END }, (_, i) => i + 1);

describe('đường dốc độ khó', () => {
  test('màn 1 nhẹ tay nhất, gắt dần đều, hết dốc thì giữ nguyên sức gốc', () => {
    const e = LEVELS.map(easeAt);
    for (let i = 1; i < e.length; i++) {
      expect(e[i]!.satKhi).toBeGreaterThan(e[i - 1]!.satKhi);
      expect(e[i]!.damage).toBeGreaterThan(e[i - 1]!.damage);
      expect(e[i]!.telegraph).toBeLessThan(e[i - 1]!.telegraph);
      expect(e[i]!.cooldown).toBeLessThan(e[i - 1]!.cooldown);
      expect(e[i]!.ritual).toBeGreaterThan(e[i - 1]!.ritual);
    }
    for (const id of [RAMP_END, RAMP_END + 1, 34]) expect(easeAt(id)).toEqual({ satKhi: 1, damage: 1, telegraph: 1, cooldown: 1, speed: 1, ritual: 1 });
  });

  test('màn 1: máu còn chừng một nửa, đòn đau chưa tới nửa, báo trước lâu hơn', () => {
    const raw = ENEMIES['quy-da-anh']; const soft = eased(raw, 1);
    expect(soft.satKhi).toBeLessThanOrEqual(raw.satKhi * 0.55);
    soft.attacks.forEach((a, i) => {
      const b = raw.attacks[i]!;
      expect(a.duongKhi).toBeLessThanOrEqual(b.duongKhi * 0.5);
      expect(a.tamTri).toBeLessThanOrEqual(b.tamTri * 0.5);
      expect(a.telegraph).toBeGreaterThanOrEqual(b.telegraph * 1.4);
      expect(a.range).toBe(b.range);
    });
  });

  test('không sửa vào số gốc, màn sau dốc trả nguyên bản', () => {
    const before = JSON.stringify(ENEMIES);
    for (const c of CASES) if (c.enemy) eased(ENEMIES[c.enemy], c.id);
    expect(JSON.stringify(ENEMIES)).toBe(before);
    expect(eased(ENEMIES['lao-chuot'], 34)).toBe(ENEMIES['lao-chuot']);
  });

  test('trận đấu thật dùng sức đã giảm', () => {
    let s = newGame();
    for (const id of [1, 5, 34]) {
      const def = ENEMIES[caseById(id).enemy!];
      const f = new CaseFight(() => s, (n) => { s = n; }, { caseId: id, stats: statsAt(id), difficulty: 'thuong', lamps: [], enemyPos: { x: 0, z: 0 }, rng: () => 0.5 });
      expect(f.combat.satKhiMax).toBe(eased(def, id).satKhi);
    }
  });
});
