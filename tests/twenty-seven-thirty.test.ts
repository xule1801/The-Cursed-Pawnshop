import { describe, expect, test } from 'vitest';
import { BIND_NEED, BIND_TIME, BindRitual, FAR_ROPE, NEAR_ROPE } from '../src/core/bindRitual';
import { CombatSim, SPIKE_RADIUS, WEB_LIFE, type CombatEvent, type CombatInput } from '../src/core/combat';
import { BONES, FED_MAX, FEED_TIME, FeedRitual, JAR_HITS } from '../src/core/feedRitual';
import { fightHint, treatment } from '../src/core/guide';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { MASTER_HITS, PUPPETS, RULER_TIME, RulerRitual } from '../src/core/rulerRitual';
import { exportSave, importSave } from '../src/core/save';
import { newGame, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
import { DEALS, SLIPS, TRADE_TIME, TradeRitual } from '../src/core/tradeRitual';
import { dist, type EnemyDef, type Vec2 } from '../src/core/types';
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
const yawTo = (a: Vec2, b: Vec2) => Math.atan2(b.x - a.x, b.z - a.z);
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
  id: 'nga-quy', name: 'Thử', he: 'trung-co', satKhi: 1000, speed: 0,
  attacks: [{ id: 'mot', name: 'Một', telegraph: 0.8, range: 6, duongKhi: 10, tamTri: 0, cooldown: 3 }],
};
const sim = (enemy: EnemyDef, at: Vec2 = { x: 0, z: 1.5 }) => new CombatSim({
  stats: statsAt(27), max: statsAt(27), enemy, enemyPos: at, difficulty: 'thuong', angry: false, count: () => 9, rng: () => 0.5,
});
const run = (s: CombatSim, seconds: number, input: (t: number) => Partial<CombatInput>): CombatEvent[] => {
  const out: CombatEvent[] = [];
  for (let t = 0; t < seconds - 1e-9; t += DT) out.push(...s.step(DT, { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false, ...input(t) }));
  return out;
};
const hits = (es: CombatEvent[]) => es.flatMap((e) => (e.type === 'enemyHit' ? [e.amount] : []));
const names = (es: CombatEvent[]) => es.map((e) => e.type);

describe('vòng xương che thân', () => {
  const foe: EnemyDef = { ...DUMMY, attacks: [], shell: { plates: 3, guard: 0.3, open: 3, regrow: 5 } };
  const full = hits(run(sim({ ...DUMMY, attacks: [] }), 0.02, () => ({ attack: true })))[0]!;
  test('còn xương thì roi chỉ ăn ba phần, mỗi roi rụng một khúc, rụng hết thì nó hở', () => {
    const s = sim(foe);
    expect(s.plates).toBe(3);
    const seen = run(s, ROI_LIEU.interval * 2.5, () => ({ attack: true }));
    expect(hits(seen)[0]).toBeCloseTo(full * 0.3);
    expect(seen.flatMap((e) => (e.type === 'plateBroken' ? [e.left] : []))).toEqual([2, 1, 0]);
    expect(names(seen)).toContain('opened');
    expect(s.exposed).toBeGreaterThan(2);
  });
  test('để yên thì xương mọc lại đủ', () => {
    const s = sim(foe);
    s.plates = 0;
    expect(names(run(s, 4.5, () => ({})))).not.toContain('platesGrown');
    expect(names(run(s, 1, () => ({})))).toContain('platesGrown');
    expect(s.plates).toBe(3);
  });
  test('món khắc hệ đánh thẳng qua xương, làm nó hở luôn', () => {
    const s = sim({ ...foe, he: 'oan-hon' });
    const seen = run(s, 4, (t) => (t === 0 ? { item: 'nen-trang' } : {}));
    expect(hits(seen)[0]).toBeGreaterThan(full);
    expect(s.exposed).toBeGreaterThan(0);
  });
});

describe('nhổ tơ', () => {
  const foe: EnemyDef = { ...DUMMY, attacks: [{ ...DUMMY.attacks[0]!, telegraph: 1, range: 8, web: 1.3 }] };
  const start = () => { const s = sim(foe, { x: 0, z: 5 }); while (!s.telegraph) run(s, DT / 2, () => ({})); return s; };
  test('nhắm chỗ người đứng lúc báo, bước ra thì thoát, nhưng tơ vẫn dính lại đó', () => {
    const s = start();
    expect(s.spit).toEqual({ x: 0, z: 0 });
    const seen = run(s, 1.2, () => ({ playerPos: { x: 2, z: 0 } }));
    expect(names(seen)).toContain('webLaid');
    expect(names(seen)).not.toContain('playerHit');
    expect(s.webs).toHaveLength(1);
    expect(s.webbed({ x: 0.5, z: 0 })).toBe(true);
    expect(s.webbed({ x: 2, z: 0 })).toBe(false);
  });
  test('đang mắc trong tơ thì nó không nhổ chồng lên, ra khỏi tơ mới bị nhắm tiếp', () => {
    const s = sim(foe, { x: 0, z: 5 });
    s.webs.push({ at: { x: 0, z: 0 }, radius: 1.3, left: 2 });
    expect(names(run(s, 1.9, () => ({})))).not.toContain('telegraph');
    expect(names(run(s, 1, () => ({})))).toContain('telegraph');
  });
  test('đứng yên thì trúng', () => { expect(names(run(start(), 1.2, () => ({})))).toContain('playerHit'); });
  test('nến trắng đốt sạch tơ; để lâu thì tơ tự rữa', () => {
    const s = start();
    run(s, 1.2, () => ({ playerPos: { x: 2, z: 0 } }));
    const seen = run(s, 3, (t) => ({ playerPos: { x: 2, z: 0 }, ...(t === 0 ? { item: 'nen-trang' as const } : {}) }));
    expect(names(seen)).toContain('websBurnt');
    expect(s.webs).toHaveLength(0);
    const q = sim({ ...foe, attacks: [] });
    q.webs.push({ at: { x: 0, z: 0 }, radius: 1, left: WEB_LIFE });
    run(q, WEB_LIFE + 0.1, () => ({}));
    expect(q.webs).toHaveLength(0);
  });
});

describe('lưỡi phóng thẳng', () => {
  const foe: EnemyDef = { ...DUMMY, whiff: 2, attacks: [{ ...DUMMY.attacks[0]!, telegraph: 1, range: 7, lane: 0.7 }] };
  const start = () => { const s = sim(foe, { x: 0, z: 5 }); while (!s.telegraph) run(s, DT / 2, () => ({})); return s; };
  test('đứng yên hay lùi thẳng thì trúng, bị kéo về phía nó', () => {
    for (const p of [{ x: 0, z: 0 }, { x: 0, z: -1.5 }]) {
      const seen = run(start(), 1.1, () => ({ playerPos: p }));
      expect(names(seen)).toContain('playerHit');
      expect(names(seen)).toContain('yanked');
    }
  });
  test('bước ngang ra khỏi vệt thì nó phóng hụt, hở sườn', () => {
    const s = start();
    const seen = run(s, 1.1, () => ({ playerPos: { x: 1.3, z: 0 } }));
    expect(names(seen)).not.toContain('playerHit');
    expect(names(seen)).toContain('missed');
    expect(s.exposed).toBeGreaterThan(1);
  });
});

describe('móng tay mọc dưới chân', () => {
  const foe: EnemyDef = { ...DUMMY, attacks: [{ ...DUMMY.attacks[0]!, telegraph: 0.8, range: 9, volley: 4, cooldown: 9 }] };
  const go = (move: (t: number) => Vec2) => { const s = sim(foe, { x: 0, z: 5 }); return { s, seen: run(s, 6, (t) => ({ playerPos: move(t) })) }; };
  test('mọc bốn chỗ liền nhau, đứng yên là ăn đòn', () => {
    const { seen } = go(() => ({ x: 0, z: 0 }));
    expect(seen.filter((e) => e.type === 'spike')).toHaveLength(4);
    expect(seen.filter((e) => e.type === 'playerHit').length).toBeGreaterThanOrEqual(3);
  });
  test('cứ đi bộ thì không chỗ nào trúng, rồi tay nó kẹt dưới nền', () => {
    const { seen } = go((t) => ({ x: Math.sin((t * 3) / 3) * 3, z: 5 - Math.cos((t * 3) / 3) * 3 }));
    expect(names(seen)).not.toContain('playerHit');
    expect(names(seen)).toContain('opened');
    expect(SPIKE_RADIUS).toBeLessThan(1.2);
  });
});

describe('giật xương khỏi tay Đại Xỏa', () => {
  const bucket = { x: -4, z: -2 }; const tank = { x: 2.4, z: -7.4 }; const fire = { x: 3.6, z: -2.2 };
  const make = (seed = 3) => new FeedRitual(bucket, tank, fire, rngFrom(seed));
  const bot = (o: { avert: boolean; burn: boolean; stab: boolean }) => {
    let p = { x: 0, z: -3 };
    return (r: FeedRitual): In => {
      const away = r.gaze !== 'shut' && o.avert;
      const goal = r.state === 'jar' ? tank : r.holding ? (o.burn ? fire : p) : r.man;
      const near = dist(p, goal) < 1.1;
      p = walk(p, goal, 0.9);
      const facing = away ? yawTo(tank, p) : yawTo(p, tank);
      return { player: p, facing, interact: near && r.state !== 'jar', attack: o.stab && near && r.state === 'jar' && r.gaze === 'shut' };
    };
  };
  test('giật xương, bỏ vào chậu than, nàng mở mắt thì quay đi: thắng còn dư giờ', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, FEED_TIME + 1, bot({ avert: true, burn: true, stab: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'boneBurnt')).toHaveLength(BONES);
      expect(seen.filter((x) => x === 'jarHit')).toHaveLength(JAR_HITS);
      expect(seen).not.toContain('entranced');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('nhìn vào mắt nàng, giữ khư khư khúc xương, quên đâm bình, hay đứng yên đều thua', () => {
    for (const o of [{ avert: false, burn: true, stab: true }, { avert: true, burn: false, stab: true }, { avert: true, burn: true, stab: false }]) for (const seed of SEEDS) {
      expect(play(make(seed), FEED_TIME + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
    expect(play(make(), FEED_TIME + 1, () => ({})).filter((x) => x === 'fed')).toHaveLength(FED_MAX);
  });
  test('nàng mở mắt có báo trước gần một giây', () => {
    const r = make();
    let warned = -1; let gap = 0;
    for (let t = 0; t < 20 && !gap; t += DT) for (const e of r.step(DT, { ...idle })) { if (e.type === 'gazeWarn') warned = t; if (e.type === 'gaze') gap = t - warned; }
    expect(gap).toBeGreaterThan(0.85);
  });
});

describe('quấn dây quanh nó', () => {
  const center = { x: 0, z: -5 };
  const make = (seed = 3) => new BindRitual(center, rngFrom(seed));
  const bot = (o: { dodge: boolean; brace: boolean; flip?: boolean; radius?: number; free?: boolean }) => {
    let a = 0; let rad = o.radius ?? 2.6; let t = 0;
    return (r: BindRitual): In => {
      t += DT;
      if (r.state === 'soul') {
        const p = walk({ x: center.x + Math.sin(a) * rad, z: center.z + Math.cos(a) * rad }, center, 0.9);
        rad = dist(p, center);
        return { player: p, interact: o.free !== false && rad < 1.3 };
      }
      const want = o.radius ?? (o.dodge && r.blob ? (dist(r.blob.at, center) > 2.75 ? 2.0 : 3.7) : 2.7);
      rad += Math.sign(want - rad) * Math.min(Math.abs(want - rad), 2.2 * DT);
      a += (o.flip && t % 6 > 3 ? -1 : 1) * (2.4 / rad) * DT;
      return { player: { x: center.x + Math.sin(a) * rad, z: center.z + Math.cos(a) * rad }, interact: o.brace && !!r.jerk };
    };
  };
  test('chạy một chiều, tránh tơ, ghì dây lúc nó giật, thả hồn về xác: thắng còn dư giờ', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, BIND_TIME + 1, bot({ dodge: true, brace: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('chạy tới chạy lui, không ghì dây, đứng quá xa, hay quên thả hồn đều thua', () => {
    for (const o of [{ dodge: true, brace: true, flip: true }, { dodge: true, brace: false }, { dodge: true, brace: true, radius: FAR_ROPE + 0.4 }, { dodge: true, brace: true, free: false }]) for (const seed of SEEDS) {
      expect(play(make(seed), BIND_TIME + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
    expect(play(make(), BIND_TIME + 1, () => ({})).at(-1)).toBe('fail');
  });
  test('chiều nào cũng được, quay ngược lại thì dây tuột ra', () => {
    for (const s of [1, -1]) {
      const r = make();
      let a = 0;
      play(r, 2, () => { a += s * DT; return { player: { x: Math.sin(a) * 2.6, z: center.z + Math.cos(a) * 2.6 } }; });
      const was = r.loops;
      expect(was).toBeGreaterThan(0.25);
      play(r, 1, () => { a -= s * DT; return { player: { x: Math.sin(a) * 2.6, z: center.z + Math.cos(a) * 2.6 } }; });
      expect(r.loops).toBeLessThan(was);
    }
    expect(NEAR_ROPE).toBeLessThan(FAR_ROPE - 2);
    expect(BIND_NEED).toBe(3);
  });
});

describe('mặc cả với cóc đá', () => {
  const plinth = { x: 0, z: -8 };
  const make = (seed = 3) => new TradeRitual(plinth, rngFrom(seed));
  const bot = (o: { trust: 'glow' | 'double' | 'any' | 'none'; far?: number }) => {
    let p = { x: 0, z: -5 }; let back = false; let was: unknown = null;
    return (r: TradeRitual): In => {
      if (r.state === 'offer') { back = false; p = walk(p, plinth, 1); return { player: p, facing: Math.PI, interact: dist(p, plinth) < 1.2 }; }
      if (r.call && r.call !== was) { was = r.call; const { kind } = r.call; if (o.trust === 'any' || (o.trust === 'double' && kind !== 'single') || (o.trust === 'glow' && kind === 'deal')) back = true; }
      if (!r.call) back = false;
      if (back) { p = walk(p, plinth, 1, 5); return { player: p, facing: Math.PI, interact: dist(p, plinth) < 1.2 }; }
      p = walk(p, { x: 0, z: plinth.z + (o.far ?? 5) }, 0);
      return { player: p, facing: 0 };
    };
  };
  test('quay lưng đi, chỉ quay lại khi hang sáng vàng: đổi được cả ba lần', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, TRADE_TIME + 1, bot({ trust: 'glow' }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'dealt')).toHaveLength(DEALS);
      expect(seen).not.toContain('slip');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('nghe kêu là quay lại, tin cả tiếng nhại, không bao giờ quay lại, hay đứng lì cạnh bệ đều thua', () => {
    for (const o of [{ trust: 'any' as const }, { trust: 'none' as const }, { trust: 'glow' as const, far: 1.6 }]) for (const seed of SEEDS) {
      expect(play(make(seed), TRADE_TIME + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
    // Tin tiếng nhại thì lộ tẩy ít nhất một lần
    for (const seed of SEEDS) expect(play(make(seed), TRADE_TIME + 1, bot({ trust: 'double' })), `${seed}`).toContain('slip');
    expect(play(make(), TRADE_TIME + 1, () => ({})).at(-1)).toBe('fail');
    expect(SLIPS).toBe(3);
  });
});

describe('thước Lỗ Ban', () => {
  const doors = [{ x: -4.4, z: -8 }, { x: 4.4, z: -8 }, { x: -4.4, z: -1.6 }, { x: 4.4, z: -1.6 }];
  const ward = { x: 0, z: -4.8 }; const master = { x: 0, z: -1.4 };
  const make = (seed = 3) => new RulerRitual(doors, ward, master, rngFrom(seed));
  const bot = (o: { wait: boolean; chase: boolean; master: boolean }) => {
    let p = { x: 0, z: -3.6 };
    return (r: RulerRitual): In => {
      const goal = r.state === 'master' ? (o.master ? master : ward) : o.chase && r.puppets.length ? nearest(ward, r.puppets.map((q) => q.at)) : p;
      p = walk(p, goal, 0.9);
      return { player: p, facing: yawTo(p, goal), attack: dist(p, goal) < 1.2 && (!o.wait || (r.red && r.left > 0.05)) };
    };
  };
  test('đuổi rối, chờ cung đỏ mới đánh, đập luôn rối cái: thắng còn dư giờ', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, RULER_TIME + 1, bot({ wait: true, chase: true, master: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'puppetBroken')).toHaveLength(PUPPETS);
      expect(seen.filter((x) => x === 'masterHit')).toHaveLength(MASTER_HITS);
      expect(seen).not.toContain('pricked');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('đánh bừa cả cung đen, không đuổi, quên rối cái, hay đứng yên đều thua', () => {
    for (const o of [{ wait: false, chase: true, master: true }, { wait: true, chase: false, master: true }, { wait: true, chase: true, master: false }]) for (const seed of SEEDS) {
      expect(play(make(seed), RULER_TIME + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
    expect(play(make(), RULER_TIME + 1, () => ({})).at(-1)).toBe('fail');
  });
});

const IDS = [27, 28, 29, 30] as const;
const KEYS = { 27: 'kiem-go-dao', 28: 'day-thong-long', 29: 'ngoc-boi', 30: 'tui-thom' } as const;
const PRIZES = { 27: 'binh-hoa-nut', 28: 'to-vang', 29: 'tien-kim-thiem', 30: 'thuoc-lo-ban' } as const;
const WORDS = { 27: 'xương', 28: 'tơ', 29: 'lưỡi', 30: 'móng' } as const;
function knownAt(id: number): GameState {
  let s = newGame();
  for (const c of caseById(id).clues) s = addClue(s, id, c.id);
  s = guess(s, id, caseById(id).he).state;
  return { ...s, tuVi: 100 * (id - 1), items: { ...s.items, [caseById(id).key!.item]: 1 } };
}
describe.each(IDS)('dữ liệu vụ %i', (id) => {
  const c = caseById(id);
  test('đủ năm manh mối, có một dấu vết Âm Nhãn, món mấu chốt và phần thưởng riêng', () => {
    expect(c.clues).toHaveLength(5);
    expect(c.clues.some((x) => x.text.includes('Âm Nhãn'))).toBe(true);
    expect(c.key!.item).toBe(KEYS[id]);
    expect(c.reward.relic).toBe(PRIZES[id]);
    expect(RELICS[PRIZES[id]].skill.length).toBeGreaterThan(10);
    expect(ENEMIES[c.enemy!].he).toBe(c.he);
  });
  test('thiếu món mấu chốt thì chưa thu phục được', () => {
    const s = knownAt(id);
    expect(captureBlockers(s, id, 0.1)).toEqual([]);
    expect(captureBlockers({ ...s, items: { ...s.items, [KEYS[id]]: 0 } }, id, 0.1).length).toBeGreaterThan(0);
  });
  test('cách trị nói rõ đòn riêng và nghi thức', () => {
    const steps = treatment(knownAt(id), id);
    expect(steps.map((x) => `${x.title} ${x.text}`).join(' ').toLowerCase()).toContain(WORDS[id]);
    expect(steps.length).toBeGreaterThan(4);
  });
});
test('lời nhắc trong trận theo đúng tình huống', () => {
  const key = (a: string) => `[${a}]`;
  const base = { ratio: 0.8, exposed: false, ritual: null } as const;
  expect(fightHint(knownAt(27), 27, { ...base, plates: 3 }, key as never)).toContain('xương');
  expect(fightHint(knownAt(28), 28, { ...base, webbed: true }, key as never)).toContain('tơ');
  expect(fightHint(knownAt(29), 29, { ...base, lane: true }, key as never)).toContain('ngang');
  expect(fightHint(knownAt(30), 30, { ...base, spikes: true }, key as never)).toContain('đứng');
  expect(fightHint(knownAt(29), 29, { ...base, ritual: 'dealBack' }, key as never)).toContain('Quay lại');
});
test('bản lưu cũ chưa có món mới vẫn đọc được', () => {
  const old = JSON.parse(exportSave(newGame()));
  for (const k of Object.values(KEYS)) delete (old.state ?? old).items[k];
  const s = importSave(JSON.stringify(old));
  if (s) for (const k of Object.values(KEYS)) expect(s.items[k] ?? 0).toBe(0);
});

describe.each(IDS)('trận vụ %i mở đúng nghi thức', (id) => {
  test('yếu rồi thì thu phục chuyển sang nghi thức riêng, thua thì đấu lại', () => {
    let s = knownAt(id);
    const box = { x: 0, z: -5 };
    const f = new CaseFight(() => s, (n) => { s = n; }, {
      caseId: id, stats: statsAt(id), difficulty: 'thuong', lamps: [], enemyPos: { x: 0, z: -5 }, rng: rngFrom(5),
      ...(id === 27 ? { feed: { bucket: { x: -4, z: -2 }, tank: { x: 2, z: -7 }, fire: { x: 3, z: -2 } } } : id === 28 ? { bind: { center: box } } : id === 29 ? { trade: { plinth: box } } : { ruler: { doors: [{ x: -4, z: -8 }, { x: 4, z: -8 }], ward: box, master: { x: 0, z: -1 } } }),
    });
    f.combat.satKhi = 1;
    const input: FightInput = { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false, capture: true, interact: false };
    expect(f.step(DT, input).map((e) => e.type)).toContain('ritualStart');
    expect(!!(id === 27 ? f.feed : id === 28 ? f.bind : id === 29 ? f.trade : f.ruler)).toBe(true);
    for (let t = 0; t < 120 && f.phase === 'ritual'; t += DT) f.step(DT, { ...input, capture: false });
    expect(f.phase).toBe('combat');
    expect(f.combat.satKhi).toBeGreaterThan(1);
  });
});

describe('chỉnh sau khi chơi thử', () => {
  test('nhện bổ chân hụt thì chân cắm vào sàn, hở sườn; sát khí bù phần roi liễu không khắc trùng cổ', () => {
    const foe = ENEMIES['bach-phat-quy']!;
    expect(foe.whiff).toBeGreaterThanOrEqual(2);
    expect(foe.satKhi).toBeLessThan(ENEMIES['binh-nu']!.satKhi);
    expect(foe.attacks.find((a) => a.id === 'chan-nhen')!.cooldown).toBeGreaterThanOrEqual(3);
  });
  test('sổ tay màn 30 nói đúng đòn cào, không nhắc lưỡi đao', () => {
    const text = JSON.stringify(treatment(knownAt(30), 30));
    expect(text).not.toContain('đao cùn');
    expect(text).toContain('móng');
  });
});
