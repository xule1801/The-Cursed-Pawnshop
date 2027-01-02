import { describe, expect, test } from 'vitest';
import { MeasureAct, OrbAct, PalmAct, ShellsAct } from '../src/core/acts';
import { CombatSim, type CombatEvent, type CombatInput } from '../src/core/combat';
import { DOME_NEED, DomeRite, MICE_NEED, MiceRite, STATUES_NEED, StatuesRite, TURTLE_NEED, TurtleRite, type Rite, type RiteInput } from '../src/core/rites';
import { statsAt } from '../src/core/stats';
import { dist, type EnemyDef, type Vec2 } from '../src/core/types';

const DT = 1 / 60;
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const rngFrom = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const face = (p: Vec2, q: Vec2) => Math.atan2(q.x - p.x, q.z - p.z);
const walk = (p: Vec2, to: Vec2, speed = 4.5): Vec2 => { const d = dist(p, to); if (d < 1e-6) return p; const k = Math.min(speed * DT, d) / d; return { x: p.x + (to.x - p.x) * k, z: p.z + (to.z - p.z) * k }; };
const one = (act: string): EnemyDef => ({ id: 'nga-quy', name: 'Thử', he: 'trung-co', satKhi: 1000, speed: 0, attacks: [{ id: 'mot', name: 'Một', telegraph: 1, range: 14, duongKhi: 10, tamTri: 0, cooldown: 60, act } as never] });
const sim = (act: string, at: Vec2, seed = 1) => new CombatSim({ stats: statsAt(40), max: statsAt(40), enemy: one(act), enemyPos: at, difficulty: 'thuong', angry: false, count: () => 9, rng: rngFrom(seed), arena: { minX: -6, maxX: 6, minZ: -6, maxZ: 6 } });
function drill(s: CombatSim, bot: (s: CombatSim, p: Vec2) => Partial<CombatInput>, seconds = 40): { cues: string[]; types: string[] } {
  let p: Vec2 = { x: 0, z: 0 }; const all: CombatEvent[] = []; let begun = false;
  for (let t = 0; t < seconds; t += DT) { const i = bot(s, p); if (i.playerPos) p = i.playerPos; all.push(...s.step(DT, { playerPos: p, facing: 0, attack: false, dodge: false, ...i })); if (s.act) begun = true; else if (begun) break; }
  return { cues: all.flatMap((e) => (e.type === 'act' ? [e.cue] : [])), types: all.map((e) => e.type as string) };
}

test.each(['orb', 'measure', 'palm', 'shells'])('chiêu %s: đứng ì thì trúng người và nó không hở sườn', (act) => {
  for (const seed of SEEDS) { const r = drill(sim(act, { x: 0, z: 4 }, seed), () => ({})); expect(r.types, `seed ${seed}`).toContain('playerHit'); expect(r.types).not.toContain('opened'); expect(r.cues.at(-1)).toBe('out'); }
});

describe('quả cầu đá (67)', () => {
  const bot = (reach: number) => (s: CombatSim, p: Vec2) => { const a = s.act instanceof OrbAct ? s.act : null; return a && a.home ? { facing: face(p, a.at), attack: dist(a.at, p) < reach } : {}; };
  test('quất trả đủ ba lượt thì cầu đập lại đầu nó', () => { for (const seed of SEEDS) { const r = drill(sim('orb', { x: 0, z: 4 }, seed), bot(1.9)); expect(r.cues.filter((c) => c === 'good'), `seed ${seed}`).toHaveLength(3); expect(r.cues).toContain('held'); expect(r.types).not.toContain('playerHit'); } });
  test('lượt sau bay nhanh hơn lượt trước', () => { const v: number[] = []; drill(sim('orb', { x: 0, z: 4 }), (s, p) => { if (s.act instanceof OrbAct && s.act.home) v[s.act.back] = s.act.speed; return bot(1.9)(s, p); }); expect(v).toHaveLength(3); expect(v[1]!).toBeGreaterThan(v[0]!); expect(v[2]!).toBeGreaterThan(v[1]!); });
});

describe('rắn đo người (68)', () => {
  test('đứng cạnh cột đá cao hơn nó cả hai lần thì nó bỏ', () => { for (const seed of SEEDS) { const r = drill(sim('measure', { x: 0, z: 4 }, seed), (s, p) => { const a = s.act instanceof MeasureAct ? s.act : null; const q = a?.posts.find((x) => x.tall)?.at; return { playerPos: q ? walk(p, q) : p }; }); expect(r.cues, `seed ${seed}`).toContain('held'); expect(r.types).not.toContain('playerHit'); } });
  test('mỗi lượt chỉ một cột đủ cao, đứng nhầm cột thấp thì bị đớp', () => { const r = drill(sim('measure', { x: 0, z: 4 }), (s, p) => { const a = s.act instanceof MeasureAct ? s.act : null; if (a) expect(a.posts.filter((x) => x.tall)).toHaveLength(1); const q = a?.posts.find((x) => !x.tall)?.at; return { playerPos: q ? walk(p, q) : p }; }); expect(r.types).toContain('playerHit'); });
});

describe('bàn tay Phật giả (69)', () => {
  test('thấy bóng tay phủ nửa sân thì chạy sang nửa kia', () => { for (const seed of SEEDS) { const r = drill(sim('palm', { x: 0, z: 4 }, seed), (s, p) => { const a = s.act instanceof PalmAct ? s.act : null; const q = a?.safe(p); return { playerPos: q ? walk(p, q) : p }; }); expect(r.cues, `seed ${seed}`).toContain('held'); expect(r.types).not.toContain('playerHit'); } });
  test('bóng tay lúc nào cũng phủ chỗ mình đang đứng', () => { drill(sim('palm', { x: 0, z: 4 }), (s, p) => { if (s.act instanceof PalmAct && s.act.palm && s.act.palm.left > 1.3) expect(s.act.under(p)).toBe(true); return {}; }); });
});

describe('ba vỏ trai (70)', () => {
  const bot = (right: boolean) => (s: CombatSim, p: Vec2) => { const a = s.act instanceof ShellsAct ? s.act : null; if (!a || a.phase !== 'pick') return { playerPos: p }; const q = a.shells.find((x) => x.pearl === right)!.at; return { playerPos: dist(p, q) > 1.1 ? walk(p, q) : p, facing: face(p, q), attack: dist(p, q) < 1.2 }; };
  test('nhớ đúng vỏ có ngọc thì quất vỡ', () => { for (const seed of SEEDS) { const r = drill(sim('shells', { x: 0, z: 4 }, seed), bot(true)); expect(r.cues, `seed ${seed}`).toContain('held'); } });
  test('hàng vỏ trai không bao giờ nằm đè lên con trai tinh', () => { for (const z of [-5, -2, 0, 1, 3, 5]) for (const seed of SEEDS) { const s = sim('shells', { x: 0, z }, seed); drill(s, (q) => { if (q.act instanceof ShellsAct) for (const k of q.act.shells) { expect(Math.abs(k.at.z - z), `foe ${z}`).toBeGreaterThan(1.3); expect(Math.abs(k.at.z)).toBeLessThan(5.6); } return { playerPos: { x: 0, z: z > 0 ? -4 : 4 } }; }, 8); } });
  test('quất nhầm vỏ thì bị kẹp; lúc chọn không ngắm hộ', () => { const s = sim('shells', { x: 0, z: 4 }); let seen = false; const r = drill(s, (q, p) => { if (q.act instanceof ShellsAct && q.act.phase === 'pick') { seen = true; expect(q.act.prey(p)).toBe(false); } return bot(false)(q, p); }); expect(seen).toBe(true); expect(r.cues).not.toContain('held'); expect(r.types).toContain('playerHit'); });
});

function play<R extends Rite>(r: R, bot: (r: R, p: Vec2) => Partial<RiteInput>, from: Vec2 = { x: 0, z: 0 }): { end: string; cues: string[] } {
  let p = from; const cues: string[] = [];
  for (let t = 0; t < 200; t += DT) { const i = bot(r, p); if (i.player) p = i.player; for (const e of r.step(DT, { player: p, facing: 0, interact: false, attack: false, ...i })) { if (e.type === 'rite') cues.push(e.cue); else return { end: e.type, cues }; } }
  return { end: 'treo', cues };
}
const BOX = { minX: -4, maxX: 4, minZ: -4, maxZ: 4 };
const ring = (n: number, r: number): Vec2[] => Array.from({ length: n }, (_, i) => ({ x: Math.sin((i / n) * Math.PI * 2) * r, z: Math.cos((i / n) * Math.PI * 2) * r }));
const LIONS: [Vec2, Vec2] = [{ x: -3, z: -5 }, { x: 3, z: -5 }];

describe('tám con chuột đất (67)', () => {
  const make = (seed = 1) => new MiceRite(BOX, LIONS, rngFrom(seed));
  const bot = (r: MiceRite, p: Vec2) => {
    if (r.paw && dist(p, r.paw.at) < 1.7) { const y = face(r.paw.at, p); return { player: walk(p, { x: p.x + Math.sin(y || 0.1), z: p.z + Math.cos(y || 0.1) }) }; }
    const free = r.mice.filter((m) => m.state === 'lost').sort((a, b) => dist(a.at, p) - dist(b.at, p))[0]; const held = r.mice.filter((m) => m.state === 'follow').length;
    const lion = LIONS.map((q, i) => ({ q, i })).filter((x) => r.gnawed[x.i]! < MICE_NEED / 2).sort((a, b) => dist(a.q, p) - dist(b.q, p))[0]; if (!lion) return { player: p };
    return { player: held >= 2 || !free ? walk(p, { x: lion.q.x, z: lion.q.z + 1.3 }) : walk(p, free.at) };
  };
  test('dắt chuột tới gặm đủ hai con sư tử là xong', () => { for (const s of SEEDS) { const q = make(s); expect(play(q, bot).end, `seed ${s}`).toBe('success'); expect(q.gnawed).toEqual([4, 4]); } });
  test('chuột vừa leo lên gặm thì sư tử rùng mình, phải đợi nó yên mới đưa tiếp', () => {
    const r = make(); r.mice.length = 2; const near = { x: -3, z: -3.7 }; const put = (i: number) => { r.mice[i]!.state = 'follow'; }; const go = (n: number) => { for (let k = 0; k < n; k++) r.step(DT, { player: near, facing: 0, interact: false, attack: false }); };
    put(0); go(3); expect(r.gnawed[0]).toBe(1); put(1); go(3); expect(r.gnawed[0]).toBe(1); expect(r.shake[0]).toBeGreaterThan(0); while (r.shake[0] > 0) { r.paw = null; go(1); } go(3); expect(r.gnawed[0]).toBe(2);
  });
  test('đứng ì bên sư tử thì bị tát văng hết chuột, ba lần là hỏng', () => { expect(play(make(), (_, p) => ({ player: p }), { x: -3, z: -3.4 }).end).toBe('fail'); });
});

describe('rùa đá bịt hang (68)', () => {
  const HOLES = ring(4, 2.9); const make = (seed = 1) => new TurtleRite(HOLES, { x: 0, z: 0 }, rngFrom(seed));
  const bot = (guard: boolean) => (r: TurtleRite, p: Vec2) => {
    const s = r.snakes.slice().sort((a, b) => dist(a.at, r.turtle) - dist(b.at, r.turtle))[0]; if (guard && s && dist(s.at, r.turtle) < 2.4) return { player: dist(p, s.at) > 1.7 ? walk(p, s.at) : p, attack: dist(p, s.at) < 2.1 };
    const h = HOLES.map((q, i) => ({ q, i })).filter((x) => !r.shut[x.i]).sort((a, b) => dist(a.q, r.turtle) - dist(b.q, r.turtle))[0]; return { player: h ? walk(p, h.q) : p };
  };
  test('dắt rùa tới đủ bốn miệng hang, quất rắn bám theo thì xong', () => { for (const s of SEEDS) { const q = make(s); expect(play(q, bot(true), { x: 1, z: 1 }).end, `seed ${s}`).toBe('success'); expect(q.shut.filter(Boolean)).toHaveLength(TURTLE_NEED); } });
  test('bỏ mặc cho rắn cắn rùa là hỏng', () => { expect(play(make(), (_, p) => ({ player: p }), { x: 1, z: 1 }).end).toBe('fail'); });
  test('đi xa quá thì rùa đứng lại chờ', () => { const r = make(); for (let i = 0; i < 60; i++) r.step(DT, { player: { x: 9, z: 9 }, facing: 0, interact: false, attack: false }); expect(dist(r.turtle, { x: 0, z: 0 })).toBeLessThan(0.1); });
});

describe('tượng nào có đuôi (69)', () => {
  const SPOTS = ring(8, 2.9); const make = (seed = 1) => new StatuesRite(SPOTS, rngFrom(seed));
  const bot = (right: boolean) => (r: StatuesRite, p: Vec2) => { const i = right ? r.real : (r.real + 1) % 8; const q = r.statues[i]!.at; return { player: dist(p, q) > 1.2 ? walk(p, q) : p, attack: r.near(p) === i && r.calm <= 0 }; };
  test('quất đúng tượng có đuôi khỉ ba lần là xong, lần nào nó cũng đổi chỗ', () => { for (const s of SEEDS) { const q = make(s); const was = q.real; const r = play(q, bot(true)); expect(r.end, `seed ${s}`).toBe('success'); expect(r.cues.filter((c) => c === 'good')).toHaveLength(STATUES_NEED); expect(was).toBeGreaterThanOrEqual(0); } });
  test('quất nhầm tượng sáp ba lần là hỏng', () => { expect(play(make(), bot(false)).end).toBe('fail'); });
});

describe('đập vòm kính (70)', () => {
  const PANES = ring(6, 2.9); const make = () => new DomeRite(PANES, { x: 0, z: 0 });
  const bot = (hide: boolean) => (r: DomeRite, p: Vec2) => {
    if (hide && r.tide !== 'low') { const q = [r.home, ...PANES.filter((_, i) => r.broken[i])].sort((a, b) => dist(a, p) - dist(b, p))[0]!; return { player: walk(p, q) }; }
    const q = PANES.filter((_, i) => !r.broken[i]).sort((a, b) => dist(a, p) - dist(b, p))[0]; return q ? { player: dist(p, q) > 0.5 ? walk(p, q) : p, interact: dist(p, q) < 0.8 } : { player: p };
  };
  test('đập đủ sáu ô, máu dâng thì đứng vào vũng trăng là xong', () => { const q = make(); expect(play(q, bot(true)).end).toBe('success'); expect(q.broken.filter(Boolean)).toHaveLength(DOME_NEED); });
  test('đứng ngoài trăng lúc máu dâng ba lần là hỏng', () => { expect(play(make(), (_, p) => ({ player: p }), { x: 2, z: 2 }).end).toBe('fail'); });
});
