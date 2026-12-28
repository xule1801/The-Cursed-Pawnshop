import { describe, expect, test } from 'vitest';
import { CombatSim, type CombatEvent, type CombatInput } from '../src/core/combat';
import { fightHint, treatment } from '../src/core/guide';
import { INK_TIME, InkRitual, TIP_REACH } from '../src/core/inkRitual';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { exportSave, importSave } from '../src/core/save';
import { newGame, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
import { dist, type EnemyDef, type Vec2 } from '../src/core/types';
import { BITES, FLIGHT, LADLE_TIME, THROW_RANGE, WaterRitual, WET_NEED } from '../src/core/waterRitual';
import { HORN_HITS, PILLAR_REACH, SEAL_NEED, WYRM_TIME, WyrmRitual } from '../src/core/wyrmRitual';
import { caseById } from '../src/data/cases';
import { ENEMIES } from '../src/data/enemies';
import { RELICS } from '../src/data/relics';
import { ROI_LIEU } from '../src/data/weapons';
import { CaseFight, type FightInput } from '../src/game/caseFight';

const DT = 1 / 60;
const FAR = { x: 0, z: 50 };
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const rngFrom = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const idle = { player: FAR, facing: 0, interact: false, attack: false, capture: false };
type In = Partial<typeof idle>;
const walk = (p: Vec2, to: Vec2, stop = 0, speed = 3): Vec2 => {
  const d = dist(p, to);
  if (d <= stop || d < 1e-6) return p;
  const k = Math.min(speed * DT, d - stop) / d;
  return { x: p.x + (to.x - p.x) * k, z: p.z + (to.z - p.z) * k };
};
const nearest = (p: Vec2, list: Vec2[]) => [...list].sort((a, b) => dist(a, p) - dist(b, p))[0]!;
function play<R extends { step(dt: number, i: typeof idle): { type: string }[] }>(r: R, seconds: number, bot: (r: R) => In): string[] {
  const seen: string[] = [];
  for (let t = 0; t < seconds; t += DT) {
    seen.push(...r.step(DT, { ...idle, ...bot(r) }).map((e) => e.type));
    if (seen.at(-1) === 'success' || seen.at(-1) === 'fail') break;
  }
  return seen;
}

const DUMMY: EnemyDef = {
  id: 'nga-quy', name: 'Thử', he: 'sat', satKhi: 1000, speed: 2.6,
  attacks: [{ id: 'mot', name: 'Một', telegraph: 0.8, range: 6, duongKhi: 10, tamTri: 0, cooldown: 3 }],
};
const sim = (enemy: EnemyDef, at: Vec2 = { x: 0, z: 1.5 }) => new CombatSim({
  stats: statsAt(24), max: statsAt(24), enemy, enemyPos: at, difficulty: 'thuong', angry: false, count: () => 9, rng: () => 0.5,
});
const run = (s: CombatSim, seconds: number, input: (t: number) => Partial<CombatInput>): CombatEvent[] => {
  const out: CombatEvent[] = [];
  for (let t = 0; t < seconds; t += DT) out.push(...s.step(DT, { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false, ...input(t) }));
  return out;
};
const hits = (es: CombatEvent[]) => es.flatMap((e) => (e.type === 'enemyHit' ? [e.amount] : []));

describe('mặt trước cứng, lưng mềm', () => {
  const foe: EnemyDef = { ...DUMMY, speed: 0, attacks: [], flank: { front: 0.5, back: 1.6, turn: 1 } };
  const full = hits(run(sim({ ...foe, flank: undefined } as unknown as EnemyDef), 0.02, () => ({ attack: true })))[0]!;
  test('quất trước mặt còn nửa, quất vào lưng thì đau hơn', () => {
    expect(hits(run(sim(foe), 0.02, () => ({ attack: true })))[0]).toBeCloseTo(full * 0.5);
    const s = sim(foe);
    run(s, DT / 2, () => ({}));
    expect(hits(run(s, 0.02, () => ({ playerPos: { x: 0, z: 3 }, facing: Math.PI, attack: true })))[0]).toBeCloseTo(full * 1.6);
  });
  test('đang hở sườn thì trước mặt cũng ăn đủ', () => {
    const s = sim(foe);
    s.exposed = 3;
    expect(hits(run(s, 0.02, () => ({ attack: true })))[0]).toBeCloseTo(full * 2);
  });
  test('nó quay theo người có hạn, và đứng im hướng lúc sắp ra đòn', () => {
    const s = sim(foe);
    run(s, DT / 2, () => ({}));
    const was = s.enemyFacing;
    run(s, 1, () => ({ playerPos: { x: 0, z: 3 } }));
    expect(Math.abs(s.enemyFacing - was)).toBeCloseTo(1, 1);
    const q = sim({ ...foe, attacks: [{ ...DUMMY.attacks[0]!, telegraph: 1.5 }] });
    run(q, 1.1, () => ({}));
    expect(q.telegraph).not.toBeNull();
    const held = q.enemyFacing;
    run(q, 0.5, () => ({ playerPos: { x: 0, z: 3 } }));
    expect(q.enemyFacing).toBe(held);
  });
  test('đi bộ vòng quanh là ra được sau lưng', () => {
    const s = sim(ENEMIES['hac-giao'], { x: 0, z: 0 });
    let a = Math.PI;
    let back = 0;
    for (let t = 0; t < 12; t += DT) {
      a += (3 / 2) * DT;
      const p = { x: s.enemyPos.x + Math.sin(a) * 2, z: s.enemyPos.z + Math.cos(a) * 2 };
      for (const e of s.step(DT, { playerPos: p, facing: a + Math.PI, attack: true, dodge: !!s.telegraph && s.telegraph.left < 0.15 })) if (e.type === 'enemyHit' && e.factor > 1) back++;
    }
    expect(back).toBeGreaterThan(2);
  });
});

describe('vai nặng dần', () => {
  const foe: EnemyDef = { ...DUMMY, attacks: [{ ...DUMMY.attacks[0]!, cooldown: 1, duongKhi: 1, burden: true }] };
  test('mỗi lần trúng thêm một bậc, tối đa ba', () => {
    const s = sim(foe);
    const seen = run(s, 14, () => ({}));
    expect(seen.flatMap((e) => (e.type === 'burdened' ? [e.level] : [])).slice(0, 3)).toEqual([1, 2, 3]);
    expect(s.burden).toBe(3);
  });
  test('vai nặng thì roi chậm lại', () => {
    const count = (b: number) => { const s = sim({ ...DUMMY, attacks: [] }); s.burden = b; return run(s, 6, () => ({ attack: true })).filter((e) => e.type === 'swing').length; };
    expect(count(3)).toBeLessThan(count(0) * 0.75);
  });
  test('quất trúng lúc nó hở sườn thì trút được; quất thường thì không', () => {
    const s = sim({ ...DUMMY, attacks: [] });
    s.burden = 2;
    run(s, 0.05, () => ({ attack: true }));
    expect(s.burden).toBe(2);
    s.exposed = 9;
    const seen = run(s, 2.5, () => ({ attack: true }));
    expect(s.burden).toBe(0);
    expect(seen.filter((e) => e.type === 'unburdened')).toHaveLength(2);
  });
});

describe('nhảy lên xà rồi rơi xuống', () => {
  const foe: EnemyDef = { ...DUMMY, speed: 0, attacks: [{ ...DUMMY.attacks[0]!, telegraph: 1.2, range: 7, pounce: 1.6 }] };
  const start = () => { const s = sim(foe, { x: 0, z: 5 }); while (!s.telegraph) run(s, DT / 2, () => ({})); return s; };
  test('nó nhắm chỗ người đứng lúc nhảy lên, đứng yên thì trúng', () => {
    const s = start();
    expect(s.mark).toEqual({ x: 0, z: 0 });
    const seen = run(s, 1.4, () => ({}));
    expect(seen.map((e) => e.type)).toContain('playerHit');
    expect(dist(s.enemyPos, { x: 0, z: 0 })).toBeLessThan(0.01);
  });
  test('bước ra khỏi vòng thì nó rơi hụt, hở sườn', () => {
    const s = start();
    const seen = run(s, 1.4, () => ({ playerPos: { x: 2, z: 0 } }));
    expect(seen.map((e) => e.type)).toContain('missed');
    expect(seen.map((e) => e.type)).toContain('opened');
    expect(s.exposed).toBeGreaterThan(1);
    expect(s.mark).toBeNull();
  });
  test('lúc nó còn trên xà thì roi không với tới', () => {
    const s = start();
    s.enemyPos.x = 0; s.enemyPos.z = 1.2;
    expect(hits(run(s, 0.8, () => ({ attack: true })))).toEqual([]);
  });
});

describe('bịt khe long khí', () => {
  const cracks = [{ x: -4, z: -7 }, { x: 4, z: -7 }, { x: -4.4, z: -3 }, { x: 4.4, z: -3 }, { x: 0, z: -2 }];
  const pillars = [{ x: -2.4, z: -5 }, { x: 2.4, z: -5 }, { x: 0, z: -3.6 }];
  const horn = { x: 0, z: -7 };
  const make = (seed = 3) => new WyrmRitual(cracks, pillars, horn, rngFrom(seed));
  const bot = (o: { hide: boolean; wise: boolean; strike: boolean }) => {
    let p = { x: 0, z: -2 };
    return (r: WyrmRitual): In => {
      if (r.state === 'horn') { p = walk(p, horn, 1); return { player: p, attack: o.strike }; }
      if (o.hide && r.breath !== 'calm') { p = walk(p, nearest(p, pillars), 0.8); return { player: p }; }
      const open = cracks.map((_, i) => i).filter((i) => !r.shut[i] && (o.wise ? i !== r.fake : i === r.fake));
      const goal = nearest(p, open.map((i) => cracks[i]!));
      p = walk(p, goal, 0.6);
      return { player: p, interact: dist(p, goal) < 1 };
    };
  };
  test('bịt đúng khe, nấp sau cột lúc nó hít, đánh gãy sừng: thắng còn dư giờ', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, WYRM_TIME + 1, bot({ hide: true, wise: true, strike: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen).not.toContain('swept');
      expect(seen.filter((x) => x === 'crackShut')).toHaveLength(SEAL_NEED);
      expect(seen.filter((x) => x === 'hornHit')).toHaveLength(HORN_HITS);
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('không nấp, ham vàng giả, quên đánh sừng, hay đứng yên đều thua', () => {
    for (const o of [{ hide: false, wise: true, strike: true }, { hide: true, wise: false, strike: true }, { hide: true, wise: true, strike: false }]) for (const seed of SEEDS) {
      expect(play(make(seed), WYRM_TIME + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
    expect(play(make(), WYRM_TIME + 1, () => ({})).at(-1)).toBe('fail');
  });
  test('nó hít có báo trước hơn một giây; nấp sát cột thì không bị cuốn', () => {
    const r = make();
    let warned = -1;
    let gap = 0;
    for (let t = 0; t < 12 && !gap; t += DT) for (const e of r.step(DT, { ...idle, player: pillars[0]! })) {
      if (e.type === 'inhaleWarn') warned = t;
      if (e.type === 'swept') throw new Error('nấp mà vẫn bị cuốn');
      if (e.type === 'inhale') gap = t - warned;
    }
    expect(gap).toBeGreaterThan(1.2);
    expect(PILLAR_REACH).toBeGreaterThan(1);
  });
  test('bị cuốn thì mất giờ, khe đã bịt bung ra hết', () => {
    const r = make();
    r.shut[0] = r.shut[1] = true;
    const seen = play(r, 9, () => ({}));
    expect(seen).toContain('swept');
    expect(r.count).toBe(0);
    expect(r.timeLeft).toBeLessThan(WYRM_TIME - 9 - 4);
  });
  test('vàng giả luôn là một khe chưa bịt, đụng vào thì nó dời chỗ', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const was = r.fake;
      expect(r.shut[was]).toBe(false);
      expect(play(r, 0.1, () => ({ player: cracks[was]!, interact: true }))).toContain('fakeGold');
      expect(r.fake).not.toBe(was);
      expect(r.shut[r.fake]).toBe(false);
    }
  });
});

describe('vẽ lại nét mực', () => {
  const strokes = [
    [{ x: -4.4, z: -8 }, { x: -4.4, z: -5.5 }, { x: -3, z: -4.2 }], [{ x: 4.4, z: -4 }, { x: 4.4, z: -6.6 }, { x: 3, z: -8 }],
    [{ x: -1.6, z: -8.4 }, { x: 0, z: -7.4 }, { x: 1.6, z: -8.4 }], [{ x: -4, z: -2.4 }, { x: -1.6, z: -1.6 }, { x: 0, z: -2.6 }], [{ x: 4, z: -1.4 }, { x: 2.2, z: -2.6 }, { x: 1.4, z: -1.2 }],
  ];
  const make = (seed = 3) => new InkRitual(strokes, rngFrom(seed));
  const bot = (o: { guard: boolean; follow: boolean }) => {
    let p = { x: 0, z: -4 };
    return (r: InkRitual): In => {
      const crow = r.crows[0];
      if (r.active >= 0) {
        p = o.follow ? walk(p, r.ahead(r.active, 0.5), 0, 1.9) : walk(p, strokes[r.active]!.at(-1)!, 0, 5.5);
        return { player: p, interact: true };
      }
      if (o.guard && crow) { p = walk(p, crow.at, 0.8); return { player: p, attack: dist(p, crow.at) < 1.3 }; }
      const todo = strokes.map((s, i) => ({ s, i })).filter(({ i }) => !r.done[i]);
      if (!todo.length) return { player: p };
      const goal = nearest(p, todo.map(({ s }) => s[0]!));
      p = walk(p, goal, 0.1);
      return { player: p, interact: dist(p, goal) < 0.3 };
    };
  };
  test('đi theo nét mà vẽ, thấy quạ thì đuổi: thắng còn dư giờ', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, INK_TIME + 1, bot({ guard: true, follow: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen).toContain('crowShooed');
      expect(seen).not.toContain('smeared');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('chạy ẩu, bỏ mặc quạ, hay đứng yên đều thua', () => {
    for (const o of [{ guard: true, follow: false }, { guard: false, follow: true }]) for (const seed of SEEDS) {
      expect(play(make(seed), INK_TIME + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
    expect(play(make(), INK_TIME + 1, () => ({})).at(-1)).toBe('fail');
  });
  test('phải bắt đầu từ đầu nét, và đứng lệch thì nhòe', () => {
    const r = make();
    play(r, 0.5, () => ({ player: strokes[0]!.at(-1)!, interact: true }));
    expect(r.active).toBe(-1);
    play(r, 0.2, () => ({ player: strokes[0]![0]!, interact: true }));
    expect(r.active).toBe(0);
    const seen = play(r, 0.2, () => ({ player: { x: -4.4 + TIP_REACH + 0.3, z: -8 }, interact: true }));
    expect(seen).toContain('smeared');
    expect(r.active).toBe(-1);
    expect(r.drawn[0]).toBe(0);
  });
  test('nhấc bút lâu thì mực khô, phải vẽ lại nét đó', () => {
    const r = make();
    play(r, 0.2, () => ({ player: strokes[0]![0]!, interact: true }));
    expect(play(r, 0.5, () => ({ player: strokes[0]![0]! }))).not.toContain('smeared');
    expect(play(r, 1, () => ({ player: strokes[0]![0]! }))).toContain('smeared');
  });
  test('quạ chỉ mổ nét đã xong, nhiều nhất ba con', () => {
    const r = make();
    expect(play(r, 15, () => ({}))).not.toContain('crowLand');
    r.done.fill(true, 0, 4);
    let most = 0;
    play(r, 30, () => { most = Math.max(most, r.crows.length); return {}; });
    expect(most).toBeGreaterThan(1);
    expect(most).toBeLessThanOrEqual(3);
    expect(r.done.filter(Boolean).length).toBeLessThan(4);
  });
});

describe('tạt nước đuổi mèo', () => {
  const track = [{ x: -3.6, z: -8 }, { x: 3.6, z: -8 }, { x: 3.6, z: -2 }, { x: -3.6, z: -2 }];
  const vats = [{ x: -4.8, z: -5 }, { x: 4.8, z: -5 }];
  const ward = { x: 0, z: -5 };
  const make = (seed = 3) => new WaterRitual(track, vats, ward, rngFrom(seed));
  const bot = (o: { fill: boolean; lead: number }) => {
    let p = { x: 0, z: -4 };
    let last = { x: 0, z: 0 };
    return (r: WaterRitual): In => {
      const v = { x: (r.cat.x - last.x) / DT, z: (r.cat.z - last.z) / DT };
      last = { ...r.cat };
      if (!r.water) { if (!o.fill) return { player: p }; const g = nearest(p, vats); p = walk(p, g, 0.8); return { player: p, interact: dist(p, g) < 1 }; }
      const slow = Math.hypot(v.x, v.z) < 6 ? 1 : 0;
      const aim = { x: r.cat.x + v.x * slow * FLIGHT * o.lead, z: r.cat.z + v.z * slow * FLIGHT * o.lead };
      const d = dist(p, aim);
      if (d > THROW_RANGE + 0.3) p = walk(p, aim, THROW_RANGE);
      else if (d < THROW_RANGE - 0.3) p = walk(p, { x: p.x * 2 - aim.x, z: p.z * 2 - aim.z });
      return { player: p, facing: Math.atan2(aim.x - p.x, aim.z - p.z), attack: Math.abs(dist(p, aim) - THROW_RANGE) < 0.5 && r.hittable };
    };
  };
  test('múc nước, đón đầu mà tạt: thắng còn dư giờ', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, LADLE_TIME + 1, bot({ fill: true, lead: 1 }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'soakedCat')).toHaveLength(WET_NEED);
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('không múc nước, tạt ngược hướng, hay đứng yên thì thua', () => {
    for (const o of [{ fill: false, lead: 1 }, { fill: true, lead: -2.5 }]) for (const seed of SEEDS) {
      expect(play(make(seed), LADLE_TIME + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
    expect(play(make(), LADLE_TIME + 1, () => ({})).at(-1)).toBe('fail');
  });
  test('đứng yên thì lão Căn bị cắn đủ số lần là thua, có báo trước mỗi lần', () => {
    const seen = play(make(), LADLE_TIME + 1, () => ({}));
    expect(seen.filter((x) => x === 'wardBitten')).toHaveLength(BITES);
    expect(seen.filter((x) => x === 'diveWarn').length).toBeGreaterThanOrEqual(BITES);
    expect(seen.indexOf('diveWarn')).toBeLessThan(seen.indexOf('wardBitten'));
  });
  test('tạt thẳng vào chỗ nó đang chạy thì nước rơi sau đuôi', () => {
    const r = make();
    r.water = 2;
    let shot = false;
    const seen = play(r, 2, (q) => {
      const at = q.cat;
      const go = !shot && q.mode === 'run';
      shot ||= go;
      return { player: { x: at.x, z: at.z + THROW_RANGE }, facing: Math.PI, attack: go };
    });
    expect(seen).toContain('toss');
    expect(seen).toContain('splashMiss');
  });
  test('mỗi gáo tạt được hai lần, hết thì phải múc lại', () => {
    const r = make();
    expect(play(r, 0.1, () => ({ player: vats[0]!, interact: true }))).toContain('scooped');
    expect(r.water).toBe(2);
    const seen = play(r, 3, () => ({ player: { x: 0, z: 20 }, attack: true }));
    expect(seen.filter((x) => x === 'toss')).toHaveLength(2);
    expect(seen).toContain('ladleEmpty');
  });
});

const PLAN = [
  { id: 24, enemy: 'hac-giao', item: 'bat-me', strong: 'phi-dao', relic: 'sung-giao', word: /lưng/i },
  { id: 25, enemy: 'ngu-quy', item: 'muc-chu-sa', strong: 'nen-trang', relic: 'da-ngu-quy', word: /vai/i },
  { id: 26, enemy: 'mieu-sat', item: 'gao-dua', strong: 'gao-nep', relic: 'chuong-meo', word: /xà/i },
] as const;
const ritualOpts = {
  24: { wyrm: { cracks: [{ x: -4, z: -7 }, { x: 4, z: -7 }, { x: -4, z: -3 }, { x: 4, z: -3 }, { x: 0, z: -2 }], pillars: [{ x: 0, z: -4 }], horn: { x: 0, z: -7 } } },
  25: { ink: { strokes: [[{ x: -4, z: -8 }, { x: -4, z: -4 }], [{ x: 4, z: -8 }, { x: 4, z: -4 }]] } },
  26: { ladle: { track: [{ x: -3, z: -8 }, { x: 3, z: -8 }, { x: 3, z: -2 }, { x: -3, z: -2 }], vats: [{ x: -5, z: -5 }], ward: { x: 0, z: -5 } } },
};
for (const { id, enemy, item, strong, relic, word } of PLAN) describe(`vụ ${id}`, () => {
  const c = caseById(id);
  const known = (): GameState => {
    const s = guess(c.clues.slice(0, 3).reduce((a, x) => addClue(a, id, x.id), newGame()), id, c.he).state;
    return { ...s, tuVi: (c.level - 1) * 100, items: { ...s.items, [item]: 1 } };
  };
  const setup = () => {
    const b = { state: known() };
    const fight = new CaseFight(() => b.state, (s) => { b.state = s; }, {
      caseId: id, stats: statsAt(c.level), difficulty: 'thuong', lamps: [], enemyPos: { x: 0, z: 0 }, rng: rngFrom(9), ...ritualOpts[id],
    });
    return { box: b, fight };
  };
  const base: FightInput = { playerPos: FAR, facing: 0, attack: false, dodge: false, capture: false, interact: false };
  const own = (f: CaseFight) => f.wyrm ?? f.ink ?? f.ladle;
  test('đủ dữ liệu, đúng tà vật, món mấu chốt và phần thưởng', () => {
    expect(c.playable).toBe(true);
    expect(c.enemy).toBe(enemy);
    expect(ENEMIES[enemy].he).toBe(c.he);
    expect(c.key).toMatchObject({ item, qty: 1 });
    expect(c.clues).toHaveLength(5);
    expect(c.after?.length).toBeGreaterThan(20);
    expect(c.reward.relic).toBe(relic);
    expect(RELICS[relic]).toBeTruthy();
    expect(c.level).toBe(id);
  });
  test('thiếu cấp hoặc thiếu món thì không thu phục được', () => {
    const s = known();
    expect(captureBlockers(s, id, 0.1)).toEqual([]);
    expect(captureBlockers({ ...s, items: { ...s.items, [item]: 0 } }, id, 0.1)).toEqual(['thieu-mon']);
    expect(captureBlockers({ ...s, tuVi: 0 }, id, 0.1)).toEqual(['thieu-cap']);
  });
  test('lời nhắc nêu món khắc đang mang; cách trị đánh số liền nhau, dặn đúng ngón riêng của nó', () => {
    const s = known();
    const armed: GameState = { ...s, items: { ...s.items, [strong]: 2 }, loadout: { ...s.loadout, items: [strong, null, null] } };
    expect(fightHint(armed, id, { ratio: 1, exposed: false, ritual: null }, (a) => a)).toMatch(/\(item1\)/);
    const steps = treatment(s, id);
    const nums = steps.flatMap((x) => x.title.match(/^Cách (\d+)/)?.[1] ?? []).map(Number);
    expect(nums).toEqual(nums.map((_, i) => i + 1));
    expect(steps.at(-1)!.text.length).toBeGreaterThan(150);
    expect(steps.slice(0, -1).some((x) => word.test(x.title + x.text))).toBe(true);
    // Lời dặn của vụ khác không được lẫn sang
    expect(steps.some((x) => /giếng|giày|uyên ương|lưỡi đao/i.test(x.title + x.text)), 'lẫn lời vụ khác').toBe(false);
  });
  test('nghi thức hỏng thì nó hồi sức, món mấu chốt còn nguyên; làm xong thì mất món', () => {
    const { box: b, fight } = setup();
    fight.combat.satKhi = 10;
    fight.combat.burden = 2;
    fight.step(DT, { ...base, capture: true });
    expect(fight.phase).toBe('ritual');
    expect(fight.combat.burden).toBe(0);
    expect(own(fight)).not.toBeNull();
    for (let t = 0; t < 100 && fight.phase === 'ritual'; t += DT) fight.step(DT, base);
    expect(fight.phase).toBe('combat');
    expect(fight.combat.satKhi / fight.combat.satKhiMax).toBeGreaterThan(0.39);
    expect(b.state.items[item]).toBe(1);
    expect(own(fight)).toBeNull();
    fight.combat.satKhi = 10;
    fight.step(DT, { ...base, capture: true });
    own(fight)!.step = () => [{ type: 'success' }] as never;
    fight.step(DT, base);
    expect(fight.phase).toBe('won');
    expect(b.state.items[item]).toBe(0);
  });
});

test('mọi lời nhắc của ba nghi thức mới đều có chữ và nêu đúng phím', () => {
  const s = newGame();
  const say = (id: number, ritual: string) => fightHint(s, id, { ratio: 0.1, exposed: false, ritual: ritual as never }, (a) => `<${a}>`);
  expect(say(24, 'crack')).toMatch(/<interact>/);
  expect(say(24, 'shelter')).toMatch(/cột/i);
  expect(say(24, 'horn')).toMatch(/<attack>/);
  expect(say(25, 'inkStart')).toMatch(/<interact>/);
  expect(say(25, 'inkTrace')).toMatch(/<interact>/);
  expect(say(25, 'crow')).toMatch(/<attack>/);
  expect(say(26, 'scoop')).toMatch(/<interact>/);
  expect(say(26, 'splash')).toMatch(/<attack>/);
  expect(say(26, 'dive')).toMatch(/<attack>/);
  const knownAt = (id: number) => ({ ...s, cases: { [id]: { clues: [], identified: true, wrong: false, cluesAtLastGuess: 0, cleared: false } } });
  expect(fightHint(knownAt(24), 24, { ratio: 0.9, exposed: false, ritual: null, front: true }, (a) => a)).toMatch(/sau lưng/);
  expect(fightHint(knownAt(25), 25, { ratio: 0.9, exposed: false, ritual: null, burden: 3 }, (a) => a)).toMatch(/vai nặng/i);
  expect(fightHint(knownAt(25), 25, { ratio: 0.9, exposed: true, ritual: null, burden: 1 }, (a) => `<${a}>`)).toMatch(/<attack>/);
  const v = { ratio: 0.9, exposed: false, ritual: null };
  expect(fightHint(s, 24, { ...v, pull: true }, (a) => a)).toMatch(/chạy/i);
  expect(fightHint(s, 24, { ...v, pull: true }, (a) => a)).not.toMatch(/giếng/i);
  const known = guess(caseById(26).clues.slice(0, 3).reduce((a, x) => addClue(a, 26, x.id), newGame()), 26, 'thi').state;
  expect(fightHint(known, 26, { ...v, pounce: true }, (a) => a)).toMatch(/vòng đỏ/i);
});

test('sừng giao húc cho nó hở sườn mà không mạnh quá các món trước', () => {
  for (const { relic } of PLAN) {
    const r = RELICS[relic];
    expect(r.skill.length).toBeGreaterThan(20);
    expect(r.backlash).toBeGreaterThanOrEqual(40);
    expect(r.bite).toBeLessThanOrEqual(100);
    expect(ROI_LIEU.damage).toBeGreaterThan(0);
  }
});

test('bản lưu từ màn 23, chưa có món mới, vẫn đọc được', () => {
  const old = JSON.parse(exportSave(newGame()));
  for (const k of ['bat-me', 'muc-chu-sa', 'gao-dua']) delete old.items[k];
  const back = importSave(JSON.stringify(old))!;
  for (const k of ['bat-me', 'muc-chu-sa', 'gao-dua'] as const) expect(back.items[k]).toBe(0);
});
