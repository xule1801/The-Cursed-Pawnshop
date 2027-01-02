import { describe, expect, test } from 'vitest';
import { CombatSim, type CombatEvent } from '../src/core/combat';
import { fightHint, treatment } from '../src/core/guide';
import { HERD_TIME, HerdRitual } from '../src/core/herdRitual';
import { CAUGHT_TIME, HUNT_TIME, HuntRitual, STABS } from '../src/core/huntRitual';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { MIRROR_TIME, MIRROR_WINDOW, MirrorRitual, NEEDLES } from '../src/core/mirrorRitual';
import { exportSave, importSave } from '../src/core/save';
import { clearCase, newGame, type GameState } from '../src/core/state';
import { levelOf, statsAt } from '../src/core/stats';
import { dist, type EnemyDef, type Vec2 } from '../src/core/types';
import { caseById, CASES } from '../src/data/cases';
import { ENEMIES } from '../src/data/enemies';
import { CaseFight, type FightInput } from '../src/game/caseFight';

const DT = 1 / 60;
const FAR = { x: 0, z: 50 };
const rngFrom = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const idle = { player: FAR, facing: 0, interact: false, attack: false, capture: false };
type In = Partial<typeof idle>;
const yawTo = (a: Vec2, b: Vec2) => Math.atan2(b.x - a.x, b.z - a.z);
/** Đi bộ như người thật: 3 m mỗi giây. */
const walk = (p: Vec2, to: Vec2, stop = 0): Vec2 => {
  const d = dist(p, to);
  if (d <= stop || d < 1e-6) return p;
  const k = Math.min(3 * DT, d - stop) / d;
  return { x: p.x + (to.x - p.x) * k, z: p.z + (to.z - p.z) * k };
};
function play<R extends { step(dt: number, i: typeof idle): { type: string }[] }>(r: R, seconds: number, bot: (r: R) => In): string[] {
  const seen: string[] = [];
  for (let t = 0; t < seconds; t += DT) {
    seen.push(...r.step(DT, { ...idle, ...bot(r) }).map((e) => e.type));
    if (seen.at(-1) === 'success' || seen.at(-1) === 'fail') break;
  }
  return seen;
}

describe('săn rắn con', () => {
  const spots = [{ x: -3, z: -2 }, { x: 3, z: -2 }, { x: -3, z: 2 }, { x: 3, z: 2 }];
  const make = (seed = 5) => new HuntRitual(spots, rngFrom(seed));
  test('đứng yên hoặc rắc tro bừa một chỗ thì hỏng', () => {
    expect(play(make(), HUNT_TIME + 1, () => ({})).at(-1)).toBe('fail');
    let n = 0;
    expect(play(make(), HUNT_TIME + 1, () => ({ player: spots[0]!, attack: true, interact: n++ % 60 === 0 })).at(-1)).toBe('fail');
  });
  test('rắc đúng chỗ thì nó lộ ra, đâm trúng thì tính một nhát', () => {
    const r = make();
    while (r.state !== 'hide') r.step(DT, idle);
    const player = { ...spots[r.at]! };
    expect(r.step(DT, { ...idle, player, interact: true }).map((e) => e.type)).toContain('snakeCaught');
    expect(r.step(DT, { ...idle, player, attack: true }).map((e) => e.type)).toContain('snakeStabbed');
    expect(r.stabs).toBe(1);
    expect(r.state).toBe('move');
  });
  test('rắc nhầm chỗ thì mất giờ; bắt được mà không đâm thì nó lại trốn', () => {
    const r = make();
    while (r.state !== 'hide') r.step(DT, idle);
    const before = r.timeLeft;
    expect(r.step(DT, { ...idle, player: spots[(r.at + 1) % 4]!, interact: true }).map((e) => e.type)).toContain('ashWasted');
    expect(before - r.timeLeft).toBeGreaterThan(1);
    r.step(1, idle);
    r.step(DT, { ...idle, player: spots[r.at]!, interact: true });
    expect(r.state).toBe('caught');
    play(r, CAUGHT_TIME + 0.1, () => ({}));
    expect(r.state).toBe('move');
    expect(r.stabs).toBe(0);
  });
  test('không bao giờ chạy sang chỗ nấp gần nhất', () => {
    const row = [{ x: 0, z: 0 }, { x: 1, z: 0 }, { x: 5, z: 0 }, { x: 9, z: 0 }];
    const r = new HuntRitual(row, rngFrom(4));
    for (let last = r.at, n = 0; n < 40; n++) {
      while (r.state !== 'hide') r.step(DT, idle);
      last = r.at;
      r.timeLeft = HUNT_TIME;
      r.step(DT, { ...idle, player: row[last]!, interact: true });
      play(r, CAUGHT_TIME + 0.1, () => ({}));
      const near = row.map((s, i) => ({ i, d: dist(s, row[last]!) })).filter((x) => x.i !== last).sort((a, b) => a.d - b.d)[0]!.i;
      expect(r.at).not.toBe(near);
    }
  });
  test('đi bộ theo dấu nó thì thắng kịp giờ', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      let p = { x: 0, z: 0 };
      const seen = play(make(seed), HUNT_TIME + 1, (r) => {
        const to = r.state === 'caught' ? r.pos : spots[r.at]!;
        p = r.strikeAt && dist(p, r.strikeAt) < 1.6 ? walk(p, { x: 0, z: 0 }) : walk(p, to, 0.8);
        return { player: p, interact: r.state === 'hide' && dist(p, spots[r.at]!) < 1.2, attack: r.state === 'caught' };
      });
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'snakeStabbed')).toHaveLength(STABS);
    }
  });
});

describe('lùa hồn vào hũ', () => {
  const body = { x: -3, z: 0 };
  const urn = { x: 2.5, z: 0 };
  const box = { minX: -4, maxX: 4, minZ: -3, maxZ: 3 };
  const make = () => new HerdRitual(body, urn, box);
  test('không làm gì thì hồn chui lại vào xác, hết giờ là hỏng', () => {
    const seen = play(make(), HERD_TIME + 1, () => ({}));
    expect(seen).toContain('soulBack');
    expect(seen).not.toContain('soulIn');
    expect(seen.at(-1)).toBe('fail');
  });
  test('đứng phía hũ mà quất thì chỉ đẩy nó về xác', () => {
    const seen = play(make(), HERD_TIME + 1, (r) => {
      const player = { x: r.soul.x + 1, z: r.soul.z };
      return { player, facing: yawTo(player, r.soul), attack: true };
    });
    expect(seen).not.toContain('soulIn');
  });
  test('vòng ra sau lưng nó, quất về phía hũ, lùi khi có gió âm: thắng', () => {
    let p = { x: -2, z: 1 };
    const seen = play(make(), HERD_TIME + 1, (r) => {
      const d = dist(urn, r.soul) || 1;
      const back = { x: r.soul.x - ((urn.x - r.soul.x) / d) * 1.2, z: r.soul.z - ((urn.z - r.soul.z) / d) * 1.2 };
      const away = { x: r.soul.x - ((urn.x - r.soul.x) / d) * 3.4, z: r.soul.z + 1.5 };
      p = walk(p, r.gust !== null ? away : back);
      return { player: p, facing: yawTo(p, r.soul), attack: r.gust === null && dist(p, back) < 0.6 };
    });
    expect(seen.at(-1)).toBe('success');
    expect(seen.filter((x) => x === 'soulIn')).toHaveLength(3);
  });
  test('đứng trong vòng gió âm thì mất giờ', () => {
    const seen = play(make(), 12, (r) => ({ player: { ...r.soul } }));
    expect(seen).toContain('gustHit');
  });
});

describe('gương bát quái và kim bạc', () => {
  const box = { minX: -4, maxX: 4, minZ: -3, maxZ: 3 };
  const make = (seed = 3) => new MirrorRitual(box, rngFrom(seed));
  const me = { x: 0, z: 0 };
  test('đứng yên thì bị cắn tới hết giờ', () => {
    const seen = play(make(), MIRROR_TIME + 1, () => ({ player: me }));
    expect(seen).toContain('impBit');
    expect(seen.at(-1)).toBe('fail');
  });
  test('giữ nguyên phím giơ gương thì không ăn thua', () => {
    expect(play(make(), MIRROR_TIME + 1, () => ({ player: me, attack: true, capture: true })).at(-1)).toBe('fail');
  });
  test('giơ đúng lúc nó vồ, chạy tới cắm kim: đủ ba kim là xong', () => {
    let p = { ...me };
    const seen = play(make(), MIRROR_TIME + 1, (r) => {
      if (r.state === 'pinned') p = walk(p, r.pos, 0.9);
      return { player: p, attack: r.state === 'leap' && r.warn < MIRROR_WINDOW * 0.6, capture: r.state === 'pinned' };
    });
    expect(seen.at(-1)).toBe('success');
    expect(seen.filter((x) => x === 'needleIn')).toHaveLength(NEEDLES);
    expect(seen).toContain('lightsOut');
    expect(seen).not.toContain('impBit');
  });
  test('giơ sớm quá thì gương hạ xuống mất', () => {
    const r = make();
    while (r.state !== 'leap') r.step(DT, { ...idle, player: me });
    const seen = play(r, 1.2, () => ({ player: me, attack: r.state === 'leap' && r.warn > 0.8 }));
    expect(seen).toContain('impBit');
  });
});

describe('đòn mới của tà vật', () => {
  const sim = (def: EnemyDef, at = { x: 0, z: 2 }) => new CombatSim({
    stats: statsAt(5), max: statsAt(5), enemy: def, enemyPos: at, difficulty: 'thuong', angry: false, count: () => 9, rng: () => 0.5,
    place: (p) => ({ x: Math.max(-3, Math.min(3, p.x)), z: Math.max(-3, Math.min(3, p.z)) }),
  });
  const calm: EnemyDef = { ...ENEMIES['ran-con'], attacks: [] };
  const stay = { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false };
  test('rắn con lẩn mất rồi hiện ra sau lưng, lúc lẩn thì không đánh trúng', () => {
    const s = sim(calm);
    const seen: CombatEvent[] = [];
    while (!s.hidden) seen.push(...s.step(DT, stay));
    expect(seen.at(-1)!.type).toBe('vanished');
    const hp = s.satKhi;
    expect(s.step(DT, { ...stay, attack: true }).some((e) => e.type === 'enemyHit')).toBe(false);
    expect(s.step(DT, { ...stay, talisman: 'tru-ta' }).map((e) => e.type)).toContain('refused');
    expect(s.satKhi).toBe(hp);
    while (s.hidden) seen.push(...s.step(DT, stay));
    expect(seen.at(-1)!.type).toBe('appeared');
    expect(s.enemyPos.z).toBeLessThan(-1);
    expect(s.enemyPos.z).toBeGreaterThanOrEqual(-3);
  });
  test('đang yếu dưới 20% thì không lẩn được nữa', () => {
    const s = sim(calm);
    s.satKhi = 20;
    for (let t = 0; t < 30; t += DT) s.step(DT, stay);
    expect(s.hidden).toBe(0);
  });
  test('tiếng sủa lôi nó ra và làm nó hở sườn', () => {
    const s = sim(calm);
    while (!s.hidden) s.step(DT, stay);
    s.bark(4);
    expect(s.hidden).toBe(0);
    expect(s.exposed).toBe(4);
  });
  test('tiểu quỷ bám chặt: không đánh, không né; giật ba lần mới ra', () => {
    const def = ENEMIES['tieu-quy'];
    const s = sim({ ...def, attacks: def.attacks.filter((a) => a.latch) });
    while (!s.latched) s.step(DT, stay);
    const hp = s.stats.duongKhi;
    expect(s.step(DT, { ...stay, attack: true, dodge: true }).some((e) => e.type === 'swing')).toBe(false);
    expect(s.dodging).toBe(false);
    s.step(DT, { ...stay, bite: true });
    s.step(DT, { ...stay, bite: true });
    expect(s.latched).toBeGreaterThan(0);
    expect(s.stats.duongKhi).toBeLessThan(hp);
    expect(s.step(DT, { ...stay, bite: true }).map((e) => e.type)).toContain('shaken');
    expect(s.latched).toBe(0);
    expect(s.exposed).toBeGreaterThan(3);
  });
});

const PLAN = [
  { id: 4, enemy: 'ran-con', item: 'tro-nhang', qty: 1 },
  { id: 5, enemy: 'ty-ty-bai', item: 'bu-nhin', qty: 1 },
  { id: 6, enemy: 'tieu-quy', item: 'kim-bac', qty: 3 },
] as const;
const ritualOpts = {
  4: { hunt: { spots: [{ x: -3, z: 0 }, { x: 3, z: 0 }, { x: 0, z: 3 }] } },
  5: { herd: { body: { x: -3, z: 0 }, urn: { x: 3, z: 0 }, box: { minX: -4, maxX: 4, minZ: -3, maxZ: 3 } } },
  6: { mirror: { box: { minX: -4, maxX: 4, minZ: -3, maxZ: 3 } } },
};
for (const { id, enemy, item, qty } of PLAN) describe(`vụ ${id}`, () => {
  const c = caseById(id);
  const known = (): GameState => {
    const s = guess(c.clues.slice(0, 3).reduce((a, x) => addClue(a, id, x.id), newGame()), id, c.he).state;
    return { ...s, tuVi: (c.level - 1) * 100, items: { ...s.items, [item]: qty } };
  };
  const setup = () => {
    const box = { state: known() };
    const fight = new CaseFight(() => box.state, (s) => { box.state = s; }, {
      caseId: id, stats: statsAt(c.level), difficulty: 'thuong', lamps: [], enemyPos: { x: 0, z: 0 }, rng: rngFrom(9), ...ritualOpts[id],
    });
    return { box, fight };
  };
  const base: FightInput = { playerPos: FAR, facing: 0, attack: false, dodge: false, capture: false, interact: false };
  test('đủ dữ liệu, đúng tà vật và món mấu chốt', () => {
    expect(c.playable).toBe(true);
    expect(c.enemy).toBe(enemy);
    expect(ENEMIES[enemy].he).toBe(c.he);
    expect(c.key).toMatchObject({ item, qty });
    expect(c.clues).toHaveLength(5);
    expect(c.after?.length).toBeGreaterThan(20);
  });
  test('thiếu cấp hoặc thiếu món thì không thu phục được', () => {
    const s = known();
    expect(captureBlockers(s, id, 0.1)).toEqual([]);
    expect(captureBlockers({ ...s, items: { ...s.items, [item]: qty - 1 } }, id, 0.1)).toEqual(['thieu-mon']);
    expect(captureBlockers({ ...s, tuVi: 0 }, id, 0.1)).toEqual(['thieu-cap']);
  });
  test('cách trị nêu phi đao răng chó, bùa trấn quỷ và nghi thức; lời nhắc có món đang mang', () => {
    const s = known();
    const all = treatment(s, id).map((x) => `${x.title} ${x.text}`).join('\n').toLowerCase();
    for (const w of ['phi đao răng chó', 'trấn quỷ', 'thu phục']) expect(all).toContain(w);
    const armed: GameState = { ...s, items: { ...s.items, 'phi-dao': 2 }, loadout: { ...s.loadout, items: ['phi-dao', null, null] } };
    expect(fightHint(armed, id, { ratio: 1, exposed: false, ritual: null }, (a) => a)).toMatch(/phi đao răng chó \(item1\)/i);
  });
  test('các cách trị đánh số liền nhau, không trùng', () => {
    const nums = treatment(known(), id).flatMap((x) => x.title.match(/^Cách (\d+)/)?.[1] ?? []).map(Number);
    expect(nums).toEqual(nums.map((_, i) => i + 1));
    expect(nums.length).toBeGreaterThan(1);
  });
  test('nghi thức hỏng thì nó hồi sức, món mấu chốt còn nguyên', () => {
    const { box, fight } = setup();
    fight.combat.satKhi = 10;
    fight.step(DT, { ...base, capture: true });
    expect(fight.phase).toBe('ritual');
    for (let t = 0; t < 75 && fight.phase === 'ritual'; t += DT) fight.step(DT, base);
    expect(fight.phase).toBe('combat');
    expect(fight.combat.satKhi / fight.combat.satKhiMax).toBeGreaterThan(0.39);
    expect(box.state.items[item]).toBe(qty);
  });
  test('xong nghi thức thì mất đủ món mấu chốt', () => {
    const { box, fight } = setup();
    fight.combat.satKhi = 10;
    fight.step(DT, { ...base, capture: true });
    const own = (fight.hunt ?? fight.herd ?? fight.mirror)!;
    own.step = () => [{ type: 'success' }] as never;
    fight.step(DT, base);
    expect(fight.phase).toBe('won');
    expect(box.state.items[item]).toBe(0);
  });
});

test('đi đúng thứ tự thì luôn vừa đủ cấp cho vụ kế tiếp', () => {
  let s = newGame();
  for (const c of CASES.filter((x) => x.playable)) {
    expect(levelOf(s.tuVi), c.name).toBeGreaterThanOrEqual(c.level);
    s = clearCase(s, c.id).state;
  }
  expect(Object.keys(s.staff)).toEqual(['ho-tu', 'hac-tu']);
  expect(s.relics).toHaveLength(100);
});
test('bản lưu từ màn 3, chưa có món mới, vẫn đọc được', () => {
  const old = JSON.parse(exportSave(newGame()));
  for (const k of ['phi-dao', 'tro-nhang', 'bu-nhin', 'kim-bac']) delete old.items[k];
  expect(importSave(JSON.stringify(old))?.items['kim-bac']).toBe(0);
});

