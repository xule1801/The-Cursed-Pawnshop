import { describe, expect, test } from 'vitest';
import { treatment } from '../src/core/guide';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { BITE_COST, Lure, LURE_FILL, TAKEN_AFTER } from '../src/core/lure';
import { RoosterRitual, ROOSTER_TIME, VENOM_COST, type RoosterEvent } from '../src/core/roosterRitual';
import { exportSave, importSave } from '../src/core/save';
import { newGame, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
import { GRAB_DAMAGE, GRAB_TIME, Thralls } from '../src/core/thralls';
import type { Vec2 } from '../src/core/types';
import { CaseFight, type FightInput } from '../src/game/caseFight';

const DT = 1 / 60;
const FAR = { x: 0, z: 50 };
const free = (p: Vec2, d: Vec2) => ({ x: p.x + d.x, z: p.z + d.z });
const base: FightInput = { playerPos: FAR, facing: 0, attack: false, dodge: false, capture: false, interact: false };
const known = (): GameState => {
  const s = guess(['hop-dong', 'benh-an', 'con-giap'].reduce((a, c) => addClue(a, 3, c), newGame()), 3, 'trung-co').state;
  return { ...s, tuVi: 200, items: { ...s.items, 'ga-trong': 1 } };
};
function setup(start: GameState, thralls: Vec2[] = []) {
  const box = { state: start };
  const fight = new CaseFight(() => box.state, (s) => { box.state = s; }, {
    caseId: 3, stats: statsAt(3), difficulty: 'thuong', lamps: [], enemyPos: { x: 0, z: 0 }, rng: () => 0.5,
    statue: { front: { x: 0, z: 0 }, spread: { x: 3, z: 3 } }, thralls: { at: thralls, move: free },
  });
  return { box, fight };
}

describe('hương mê trong Phật đường', () => {
  const make = () => new Lure({ x: 0, z: 0 }, { minX: -4, maxX: 4, minZ: -4, maxZ: 4 });
  const run = (l: Lure, p: Vec2, s: number) => { const out: string[] = []; for (let t = 0; t < s; t += DT) { const e = l.step(DT, p); if (e) out.push(e); } return out; };
  test('ở ngoài thì không sao, ở trong lâu thì bị mê rồi bị bắt', () => {
    expect(run(make(), { x: 0, z: 9 }, 60)).toEqual([]);
    expect(run(make(), { x: 0, z: 1 }, LURE_FILL + TAKEN_AFTER + 1)).toEqual(['charmed', 'taken']);
  });
  test('bước ra kịp thì hương tan', () => {
    const l = make();
    run(l, { x: 0, z: 1 }, 3);
    expect(l.level).toBeGreaterThan(0.3);
    run(l, { x: 0, z: 9 }, 5);
    expect(l.level).toBe(0);
  });
  test('cắn lưỡi thì tỉnh, và còn tỉnh một lúc; đang tỉnh thì không cắn', () => {
    const l = make();
    expect(l.bite()).toBe(false);
    while (!l.charmed) l.step(DT, { x: 0, z: 1 });
    expect(l.bite()).toBe(true);
    expect(run(l, { x: 0, z: 1 }, 8)).toEqual([]);
    expect(l.level).toBe(0);
  });
});

describe('người bị mê', () => {
  test('đi tới ôm, cứ một nhịp lại đau một lần', () => {
    const t = new Thralls([{ x: 0, z: 3 }], free);
    let hits = 0;
    let first = 0;
    for (let s = 0; s < 6; s += DT) { const n = t.step(DT, { x: 0, z: 0 }).length; hits += n; if (n && !first) first = s; }
    expect(first).toBeGreaterThan(1.3 + GRAB_TIME * 0.9);
    expect(hits).toBeGreaterThan(2);
  });
  test('quất trước mặt thì tỉnh và lùi về, quất sau lưng thì không', () => {
    const t = new Thralls([{ x: 0, z: 1 }], free);
    expect(t.strike({ x: 0, z: 0 }, Math.PI)).toEqual([]);
    expect(t.strike({ x: 0, z: 0 }, 0)).toEqual([0]);
    for (let s = 0; s < 4; s += DT) expect(t.step(DT, { x: 0, z: 0.9 })).toEqual([]);
    t.enchant();
    expect(t.list[0]!.awake).toBe(false);
  });
});

describe('gà trống mổ tượng', () => {
  const front = { x: 0, z: 0 };
  const make = () => new RoosterRitual(front, { x: 3, z: 3 }, () => 0.5);
  const play = (bot: (r: RoosterRitual) => { player: Vec2; facing?: number; interact?: boolean; attack?: boolean }) => {
    const r = make();
    const seen: RoosterEvent['type'][] = [];
    for (let t = 0; t < ROOSTER_TIME + 1; t += DT) {
      seen.push(...r.step(DT, { facing: 0, interact: false, attack: false, ...bot(r) }).map((e) => e.type));
      if (seen.at(-1) === 'success' || seen.at(-1) === 'fail') break;
    }
    return { r, seen };
  };
  test('không thả gà thì hết giờ là hỏng, dù có mèo', () => {
    const { seen, r } = play(() => ({ player: FAR }));
    expect(seen).toContain('catCame');
    expect(seen.at(-1)).toBe('fail');
    expect(r.crack).toBe(0);
  });
  test('có mèo thì tượng nứt nhanh gấp đôi', () => {
    const r = make();
    r.rooster = 'pecking';
    r.step(DT, { player: FAR, facing: 0, interact: false, attack: false });
    const alone = r.crack;
    r.cat = true;
    r.step(DT, { player: FAR, facing: 0, interact: false, attack: false });
    expect(r.crack - alone).toBeCloseTo(alone * 2, 9);
  });
  test('chơi khéo: bế gà ra trước khi nọc phun, quất rắn, tượng vỡ', () => {
    const { seen, r } = play((q) => {
      const snake = q.snakes[0];
      if (q.venom !== null) return q.rooster === 'pecking' ? { player: { x: 0, z: 1 }, interact: true } : { player: { x: 0, z: 2.6 } };
      if (q.rooster === 'carried') return { player: { x: 0, z: 1 }, interact: true };
      if (snake) return { player: { x: snake.pos.x, z: snake.pos.z - 0.5 }, attack: true };
      return { player: { x: 0, z: 1 } };
    });
    expect(seen.at(-1)).toBe('success');
    expect(seen).not.toContain('venomHit');
    expect(seen).not.toContain('roosterFell');
    expect(ROOSTER_TIME - r.timeLeft).toBeLessThan(36);
  });
  test('để gà lại khi nọc phun thì gà rơi, bế lên được; đứng trong vòng thì mất giờ', () => {
    const r = make();
    r.step(DT, { player: { x: 0, z: 1 }, facing: 0, interact: true, attack: false });
    expect(r.rooster).toBe('pecking');
    let lost = 0;
    for (let t = 0; t < 8 && r.rooster === 'pecking'; t += DT) {
      const before = r.timeLeft;
      r.step(DT, { player: { x: 0, z: 1 }, facing: Math.PI, interact: false, attack: false });
      lost = before - r.timeLeft;
    }
    expect(r.rooster).toBe('down');
    expect(lost).toBeCloseTo(VENOM_COST + DT, 3);
    r.step(DT, { player: r.roosterAt, facing: 0, interact: true, attack: false });
    expect(r.rooster).toBe('carried');
  });
  test('rắn con bò tới thì gà rơi', () => {
    const r = make();
    const seen: string[] = [];
    r.step(DT, { player: { x: 0, z: 1 }, facing: 0, interact: true, attack: false });
    // nọc phun trước rắn tới, nên thả lại gà một lần
    for (let t = 0; t < 11; t += DT) {
      const again = r.rooster === 'down' || (r.rooster === 'carried');
      seen.push(...r.step(DT, { player: r.rooster === 'down' ? { ...r.roosterAt } : { x: 0, z: 1 }, facing: 0, interact: again, attack: false }).map((e) => e.type));
    }
    expect(seen.filter((x) => x === 'roosterFell').length).toBeGreaterThan(1);
  });
});

describe('vụ 3', () => {
  test('đủ manh mối thì nhận diện được, thiếu gà thì không thu phục được', () => {
    const s = known();
    expect(captureBlockers(s, 3, 0.1)).toEqual([]);
    expect(captureBlockers({ ...s, items: { ...s.items, 'ga-trong': 0 } }, 3, 0.1)).toEqual(['thieu-mon']);
    expect(captureBlockers({ ...s, tuVi: 0 }, 3, 0.1)).toEqual(['thieu-cap']);
  });
  test('cách trị nêu nến trắng, bùa trấn quỷ, máu đầu lưỡi, gà trống và mèo đen', () => {
    const all = treatment(known(), 3).map((x) => `${x.title} ${x.text} ${x.have ?? ''}`).join('\n').toLowerCase();
    for (const w of ['nến trắng', 'trấn quỷ', 'đầu lưỡi', 'gà trống', 'mèo đen']) expect(all).toContain(w);
    for (const w of ['dầu ăn', 'gạo nếp']) expect(all).not.toContain(w);
  });
  test('trúng mê thần: không đánh được; cắn lưỡi thì tỉnh, mất dương khí, nó hở sườn', () => {
    const { fight } = setup(known());
    const p = { x: 0, z: 6 };
    fight.combat.root = 99;
    for (let t = 0; t < 6 && !fight.combat.charm; t += DT) fight.step(DT, { ...base, playerPos: p });
    expect(fight.combat.charm).toBeGreaterThan(4);
    expect(fight.step(DT, { ...base, playerPos: p, attack: true }).some((e) => e.type === 'swing')).toBe(false);
    const hp = fight.combat.stats.duongKhi;
    const es = fight.step(DT, { ...base, playerPos: p, capture: true }).map((e) => e.type);
    expect(es).toContain('bitten');
    expect(es).not.toContain('captureRefused');
    expect(fight.combat.stats.duongKhi).toBe(hp - BITE_COST);
    expect(fight.combat.charm).toBe(0);
    expect(fight.combat.exposed).toBeGreaterThan(3.9);
  });
  test('không cắn thì hết giờ cũng tỉnh, nhưng mất nhiều tâm trí', () => {
    const { fight } = setup(known());
    fight.combat.charm = 5;
    const before = fight.combat.stats.tamTri;
    for (let t = 0; t < 5.2; t += DT) fight.combat.step(DT, { ...base });
    expect(fight.combat.charm).toBe(0);
    expect(before - fight.combat.stats.tamTri).toBeGreaterThan(14);
  });
  test('người bị mê ôm thì đau, quất roi thì tỉnh, trúng mê thần thì mê lại', () => {
    const { fight } = setup(known(), [{ x: 0, z: 49 }]);
    const names: string[] = [];
    const hp = fight.combat.stats.duongKhi;
    for (let t = 0; t < 1.6; t += DT) names.push(...fight.step(DT, base).map((e) => e.type));
    expect(names).toContain('thrallGrab');
    expect(fight.combat.stats.duongKhi).toBe(hp - GRAB_DAMAGE);
    expect(fight.step(DT, { ...base, facing: Math.PI, attack: true }).map((e) => e.type)).toContain('thrallWoken');
  });
  test('thu phục xong mới mất gà', () => {
    const { box, fight } = setup(known());
    fight.combat.satKhi = 10;
    fight.step(DT, { ...base, capture: true });
    expect(fight.phase).toBe('ritual');
    for (let t = 0; t < 61 && fight.phase === 'ritual'; t += DT) {
      const r = fight.rooster!;
      const s = r.snakes[0];
      const flee = r.venom !== null && r.rooster !== 'pecking';
      const playerPos = flee ? { x: 0, z: 4 } : s && r.rooster === 'pecking' && r.venom === null ? { x: s.pos.x, z: s.pos.z - 0.5 } : { x: 0, z: 1 };
      fight.step(DT, { ...base, playerPos, attack: true, interact: r.venom === null ? r.rooster === 'carried' : r.rooster === 'pecking' });
      if (fight.phase === 'ritual') expect(box.state.items['ga-trong']).toBe(1);
    }
    expect(fight.phase).toBe('won');
    expect(box.state.items['ga-trong']).toBe(0);
  });
});

test('bản lưu từ màn 2, chưa có gà trống, vẫn đọc được', () => {
  const s = known();
  const old = JSON.parse(exportSave({ ...s, items: { ...s.items, 'ga-trong': 0 } }));
  delete old.items['ga-trong'];
  expect(importSave(JSON.stringify(old))?.cases[3]!.identified).toBe(true);
});
