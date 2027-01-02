import { describe, expect, test } from 'vitest';
import { CombatSim, type CombatConfig, type CombatEvent, type CombatInput } from '../src/core/combat';
import * as THREE from 'three';
import { ActFx } from '../src/world/actFx';
import { RiteFx } from '../src/world/riteFx';
import { ACTS, type ActKind, HairsAct, MimicAct, TailsAct, WailAct } from '../src/core/acts';
import { EyesRite, EYES_NEED, QuarrelRite, MiceRite, TurtleRite, StatuesRite, DomeRite, QUARREL_NEED, SewRite, TearsRite, TEARS_NEED, type Rite, type RiteInput } from '../src/core/rites';
import { statsAt } from '../src/core/stats';
import { dist, type EnemyDef, type ItemId, type Vec2 } from '../src/core/types';
import { fightHint, treatment } from '../src/core/guide';
import { captureBlockers } from '../src/core/investigation';
import { exportSave, importSave } from '../src/core/save';
import { newGame, type GameState } from '../src/core/state';
import { CASES, caseById } from '../src/data/cases';
import { ENEMIES } from '../src/data/enemies';
import { ITEMS } from '../src/data/items';
import { RELICS } from '../src/data/relics';
import { CaseFight, type FightInput } from '../src/game/caseFight';

const DT = 1 / 60;
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const ARENA = { minX: -6, maxX: 6, minZ: -6, maxZ: 6 };
const rngFrom = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const face = (p: Vec2, q: Vec2) => Math.atan2(q.x - p.x, q.z - p.z);
const walk = (p: Vec2, to: Vec2, speed = 5): Vec2 => { const d = dist(p, to); if (d < 1e-6) return p; const k = Math.min(speed * DT, d) / d; return { x: p.x + (to.x - p.x) * k, z: p.z + (to.z - p.z) * k }; };

const one = (more: object): EnemyDef => ({ id: 'nga-quy', name: 'Thử', he: 'trung-co', satKhi: 1000, speed: 0, attacks: [{ id: 'mot', name: 'Một', telegraph: 1, range: 14, duongKhi: 10, tamTri: 0, cooldown: 60, ...more }] });
const sim = (enemy: EnemyDef, at: Vec2, seed = 1, more: Partial<CombatConfig> = {}) => new CombatSim({ stats: statsAt(40), max: statsAt(40), enemy, enemyPos: at, difficulty: 'thuong', angry: false, count: () => 9, rng: rngFrom(seed), arena: ARENA, ...more });
type Step = Partial<CombatInput>;
/** Chạy hết một lần ra chiêu. bot trả về điều khiển ở mỗi bước. */
function drill(s: CombatSim, bot: (s: CombatSim, p: Vec2) => Step, seconds = 24): { cues: string[]; types: string[]; p: Vec2 } {
  let p: Vec2 = { x: 0, z: 0 }; const all: CombatEvent[] = []; let begun = false;
  for (let t = 0; t < seconds; t += DT) {
    const i = bot(s, p); if (i.playerPos) p = i.playerPos;
    all.push(...s.step(DT, { playerPos: p, facing: 0, attack: false, dodge: false, ...i }));
    if (s.act) begun = true; else if (begun) break;
  }
  return { cues: all.flatMap((e) => (e.type === 'act' ? [e.cue] : [])), types: all.map((e) => e.type as string), p };
}
const idle = () => ({});

describe('khung chiêu chung', () => {
  test('choáng thì chiêu tan, và nghi thức quét sạch chiêu', () => {
    for (const act of ['wail', 'mimic', 'hairs', 'tails'] as const) {
      const s = sim(one({ act }), { x: 0, z: 4 }); for (let i = 0; i < 400 && !s.act; i++) s.step(DT, { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false });
      expect(s.act?.kind).toBe(act); s.stun = 1; s.step(DT, { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false }); expect(s.act).toBeNull();
    }
    const s = sim(one({ act: 'tails' }), { x: 0, z: 4 }); for (let i = 0; i < 400 && !s.act; i++) s.step(DT, { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false }); s.sweep(); expect(s.act).toBeNull();
  });
  test('đứng ì thì mọi chiêu đều trúng người và nó không hở sườn', () => {
    for (const act of ['wail', 'mimic', 'hairs', 'tails'] as const) for (const seed of SEEDS) {
      const r = drill(sim(one({ act }), { x: 0, z: 4 }, seed), idle); expect(r.cues, act).toContain('on'); expect(r.types, act).toContain('playerHit'); expect(r.types, act).not.toContain('opened'); expect(r.cues.at(-1)).toBe('out');
    }
  });
});

describe('tiếng khóc lan vòng (63)', () => {
  const bot = (s: CombatSim, p: Vec2): Step => {
    const a = s.act instanceof WailAct ? s.act : null; const g = a?.next(p); if (!a || g === undefined) return { playerPos: p };
    const r = Math.max(2.4, Math.min(4, dist(p, a.at))); return { playerPos: walk(p, { x: a.at.x + Math.sin(g) * r, z: a.at.z + Math.cos(g) * r }) };
  };
  test('chui đúng khe cả ba vòng thì không trúng, nó hụt hơi hở sườn', () => {
    for (const seed of SEEDS) { const r = drill(sim(one({ act: 'wail' }), { x: 0, z: 0.5 }, seed), (s, p) => bot(s, s.act ? p : { x: 0, z: -3 })); expect(r.cues.filter((c) => c === 'good').length).toBeGreaterThanOrEqual(2); expect(r.cues).toContain('held'); expect(r.types).toContain('opened'); }
  });
});

describe('bóng giấy soi gương (64)', () => {
  test('bóng giấy luôn đứng đối xứng qua giữa sân', () => {
    const s = sim(one({ act: 'mimic' }), { x: 0, z: 5 }); const r = drill(s, () => ({ playerPos: { x: 3, z: -2 } }), 4); expect(r.types.length).toBeGreaterThan(0);
    const a = s.act as MimicAct; expect(a.twin.x).toBeCloseTo(-3, 1); expect(a.twin.z).toBeCloseTo(2, 1);
  });
  test('dẫn nó bước vào hai chậu than thì nó cháy, ông ta hở sườn', () => {
    for (const seed of SEEDS) { const r = drill(sim(one({ act: 'mimic' }), { x: 0, z: 5 }, seed), (s, p) => { const a = s.act instanceof MimicAct ? s.act : null; return { playerPos: a ? walk(p, a.lead()) : p }; }); expect(r.cues.filter((c) => c === 'good')).toHaveLength(2); expect(r.cues).toContain('held'); expect(r.types).not.toContain('playerHit'); }
  });
});

describe('ba sợi tóc (65)', () => {
  test('đuổi theo quất đứt thì nó không vẽ được mặt mình', () => {
    for (const seed of SEEDS) { const r = drill(sim(one({ act: 'hairs' }), { x: 0, z: 4 }, seed), (s, p) => { const a = s.act instanceof HairsAct ? s.act : null; const q = a?.hairs.slice().sort((u, v) => dist(u.at, a.to) - dist(v.at, a.to))[0]; if (!q) return { playerPos: p }; return { playerPos: dist(p, q.at) > 1.2 ? walk(p, q.at) : p, facing: face(p, q.at), attack: dist(p, q.at) < 1.9 }; }); expect(r.cues.filter((c) => c === 'good').length, `seed ${seed}`).toBeGreaterThanOrEqual(2); expect(r.cues).toContain('held'); }
  });
});

describe('ba cái đuôi (66)', () => {
  const bot = (hit: boolean) => (s: CombatSim, p: Vec2): Step => {
    const a = s.act instanceof TailsAct ? s.act : null; if (!a) return { playerPos: p };
    if (a.fall && dist(p, a.fall.at) < 1.9) { const d = dist(p, a.fall.at); const away = d < 0.05 ? { x: p.x - 1, z: p.z - 0.2 } : { x: p.x + (p.x - a.fall.at.x) / d, z: p.z + (p.z - a.fall.at.z) / d }; return { playerPos: walk(p, { x: Math.max(-6, Math.min(6, away.x)), z: Math.max(-6, Math.min(6, away.z)) }) }; }
    const q = a.stuck[0]; if (!q || !hit) return { playerPos: p };
    return { playerPos: dist(p, q.at) > 1.5 ? walk(p, q.at) : p, facing: face(p, q.at), attack: dist(p, q.at) < 2.1 };
  };
  test('tránh cú quật rồi quất cái đuôi còn cắm đất thì nó hở', () => { for (const seed of SEEDS) { const r = drill(sim(one({ act: 'tails' }), { x: 0, z: 4 }, seed), bot(true)); expect(r.cues, `seed ${seed}`).toContain('held'); expect(r.types).not.toContain('playerHit'); } });
  test('chỉ tránh mà không quất thì không trúng nhưng cũng không hở', () => { const r = drill(sim(one({ act: 'tails' }), { x: 0, z: 4 }), bot(false)); expect(r.types).not.toContain('playerHit'); expect(r.cues).not.toContain('held'); });
});

/** Chơi một nghi thức tới khi xong. */
function play<R extends Rite>(r: R, bot: (r: R, p: Vec2) => Partial<RiteInput>, from: Vec2 = { x: 0, z: 0 }): { end: string; cues: string[] } {
  let p = from; const cues: string[] = [];
  for (let t = 0; t < 200; t += DT) { const i = bot(r, p); if (i.player) p = i.player; for (const e of r.step(DT, { player: p, facing: 0, interact: false, attack: false, ...i })) { if (e.type === 'rite') cues.push(e.cue); else return { end: e.type, cues }; } }
  return { end: 'treo', cues };
}
const BOX = { minX: -4, maxX: 4, minZ: -4, maxZ: 4 };
const ring = (n: number, r: number): Vec2[] => Array.from({ length: n }, (_, i) => ({ x: Math.sin((i / n) * Math.PI * 2) * r, z: Math.cos((i / n) * Math.PI * 2) * r }));

describe('hứng nước mắt (63)', () => {
  const make = (seed = 1) => new TearsRite(BOX, rngFrom(seed));
  const bot = (ears: boolean) => (r: TearsRite, p: Vec2) => { const q = r.drops[0]; return { player: q && !(ears && r.laugh === 'laugh') ? walk(p, q.at, 4.5) : p, interact: ears && r.laugh !== 'none' }; };
  test('hứng đủ, bịt tai lúc nó cười thì xong', () => { for (const s of SEEDS) { const r = play(make(s), bot(true)); expect(r.end, `seed ${s}`).toBe('success'); expect(r.cues.filter((c) => c === 'good').length).toBeGreaterThanOrEqual(TEARS_NEED); } });
  test('mải hứng quên bịt tai ba lần là hỏng; đứng yên cũng hỏng', () => { expect(play(make(), bot(false)).end).toBe('fail'); expect(play(make(), () => ({ interact: true })).end).toBe('fail'); });
});

describe('mũi kim của nương nương (64)', () => {
  const PATH = ring(8, 2.6).filter((_, i) => i < 7);
  const make = (seed = 1) => new SewRite(PATH, rngFrom(seed));
  const bot = (guard: boolean) => (r: SewRite, p: Vec2) => { const s = r.snip.at; const near = guard && r.threat < 2.6; const to = near ? s : r.path[r.done]!; return { player: near && dist(p, s) < 1.4 ? p : walk(p, to, 4.5), attack: guard && dist(p, s) < 2.1, facing: face(p, s) }; };
  test('khâu đúng thứ tự, đuổi được cái kéo thì xong', () => { for (const s of SEEDS) expect(play(make(s), bot(true)).end, `seed ${s}`).toBe('success'); });
  test('để kéo cắt chỉ thì lùi một mũi, ba lần là hỏng', () => { const r = play(make(), (q, p) => ({ player: q.done < 3 ? walk(p, q.path[q.done]!, 4.5) : p })); expect(r.end).toBe('fail'); expect(r.cues.filter((c) => c === 'bad')).toHaveLength(3); });
  test('giẫm sai mũi thì không tính', () => { const r = make(); r.step(DT, { player: PATH[3]!, facing: 0, interact: false, attack: false }); expect(r.done).toBe(0); });
});

describe('mắt hồ ly (65)', () => {
  const make = (seed = 1) => new EyesRite(ring(6, 2.6), rngFrom(seed));
  test('mắt nào mở thì chạy tới quất trước khi nhắm', () => { for (const s of SEEDS) { const r = play(make(s), (q, p) => { const i = q.eyes.findIndex((e) => e.open > 0); const at = q.eyes[i]?.at; return at ? { player: dist(p, at) > 1.2 ? walk(p, at, 4.5) : p, attack: q.near(p) === i } : { player: p }; }); expect(r.end, `seed ${s}`).toBe('success'); expect(r.cues.filter((c) => c === 'good')).toHaveLength(EYES_NEED); } });
  test('quất bừa lúc mắt nhắm là mất lượt', () => { const r = play(make(), (q, p) => { const at = q.eyes[0]!.at; return { player: walk(p, at, 4.5), attack: dist(p, at) < 1.2 && q.eyes[0]!.open <= 0 }; }); expect(r.end).toBe('fail'); });
  test('để mặc cho chúng nhìn thì cũng hỏng', () => { expect(play(make(), () => ({})).end).toBe('fail'); });
});

describe('cáo cắn cáo (66)', () => {
  const make = (seed = 1) => new QuarrelRite(BOX, rngFrom(seed));
  const bot = (r: QuarrelRite, p: Vec2) => { if (r.phase !== 'lock' && r.phase !== 'dash') return { player: p }; const a = r.foxes[0]!; const y = face(a.at, r.meet) + Math.PI / 2; const c = [1, -1].map((k) => ({ x: r.meet.x + Math.sin(y) * 2.2 * k, z: r.meet.z + Math.cos(y) * 2.2 * k })).filter((q) => Math.abs(q.x) <= 4 && Math.abs(q.z) <= 4).sort((u, v) => dist(u, { x: 0, z: 0 }) - dist(v, { x: 0, z: 0 }))[0]; return { player: c ? walk(p, c, 4.5) : p }; };
  test('đứng yên làm mồi rồi bước ngang ra thì hai con đâm vào nhau', () => { for (const s of SEEDS) { const r = play(make(s), bot); expect(r.end, `seed ${s}`).toBe('success'); expect(r.cues.filter((c) => c === 'good')).toHaveLength(QUARREL_NEED); } });
  test('đứng ì thì bị kẹp giữa; chạy hoài thì chúng không lao', () => { expect(play(make(), (_, p) => ({ player: p })).end).toBe('fail'); let k = 0; const r = play(make(), () => { k += 0.03; return { player: { x: Math.sin(k) * 2.4, z: Math.cos(k) * 2.4 } }; }); expect(r.cues).not.toContain('good'); expect(r.end).toBe('fail'); });
});

const IDS = [63, 64, 65, 66, 67, 68, 69, 70] as const;
const KEYS: Record<number, ItemId> = { 63: 'bat-hung-le', 64: 'kim-vang', 65: 'guong-cot', 66: 'bui-xui', 67: 'binh-dau-me', 68: 'rua-da', 69: 'den-tim-sen', 70: 'bua-thoat-hiem' };
const CURE: Record<number, string> = { 63: 'nến', 64: 'lông gà', 65: 'phi đao', 66: 'phi đao', 67: 'lông gà', 68: 'phi đao', 69: 'gỗ táo', 70: 'gỗ táo' };
const ACT: Record<number, string> = { 63: 'wail', 64: 'mimic', 65: 'hairs', 66: 'tails', 67: 'orb', 68: 'measure', 69: 'palm', 70: 'shells' };
const knownAt = (id: number): GameState => { const s = newGame(); return { ...s, tuVi: 1e6, items: { ...s.items, ...Object.fromEntries(Object.entries(KEYS).map(([, k]) => [k, 1])) }, cases: { ...s.cases, [id]: { clues: caseById(id).clues.map((c) => c.id), identified: true, wrong: false, cluesAtLastGuess: 5, cleared: false } } } as GameState; };

describe.each(IDS)('dữ liệu vụ %i', (id) => {
  const c = caseById(id); const e = ENEMIES[c.enemy!];
  test('đủ manh mối, đúng hệ, đúng chìa khóa, có di vật', () => {
    expect(c.clues).toHaveLength(5); expect(c.key?.item).toBe(KEYS[id]); expect(e.he).toBe(c.he); expect(RELICS[c.reward.relic!]).toBeTruthy(); expect(c.level).toBe(id);
    expect(new Set(CASES.flatMap((q) => q.clues.map((k) => `${q.id}:${k.id}`))).size).toBe(CASES.reduce((n, q) => n + q.clues.length, 0));
  });
  test('ba chiêu, một chiêu riêng của vụ, không trâu quá', () => { expect(e.attacks).toHaveLength(3); expect(e.attacks.map((a) => a.act).filter(Boolean)).toEqual([ACT[id]]); expect(e.satKhi).toBeLessThanOrEqual(1300); });
  test('thiếu món nghi thức thì chưa thu phục được', () => { const s = knownAt(id); expect(captureBlockers(s, id, 0.1)).toEqual([]); expect(captureBlockers({ ...s, items: { ...s.items, [KEYS[id]!]: 0 } }, id, 0.1).length).toBeGreaterThan(0); });
  test('sổ tay dạy đúng món khắc, đúng nghi thức và chiêu riêng', () => { const all = JSON.stringify(treatment(knownAt(id), id)).toLowerCase(); expect(all).toContain(CURE[id]); expect(all).toContain(ITEMS[KEYS[id]!].name.toLowerCase()); expect(all.length).toBeGreaterThan(700); });
  test('gợi ý lúc đánh nhắc cách phá chiêu riêng', () => { const h = (v: object) => fightHint(knownAt(id), id, { ratio: 1, exposed: false, charmed: false, latched: false, ...v } as never, (a) => `[${a}]`) ?? ''; const calm = h({}); expect(h({ act: ACT[id] })).not.toBe(calm); expect(h({ rite: { key: 'interact', text: 'Thử' } })).toBe('Thử: [interact]'); expect(h({ rite: { text: 'Thử' } })).toBe('Thử'); });
  test('yếu rồi thì vào nghi thức riêng, thua thì đấu lại', () => {
    let s = knownAt(id);
    const f = new CaseFight(() => s, (n) => { s = n; }, { caseId: id, stats: statsAt(id), difficulty: 'thuong', lamps: [], enemyPos: { x: 0, z: -5 }, rng: rngFrom(5), rite: () => new SewRite(ring(7, 2), rngFrom(3)) });
    f.combat.satKhi = 1; const input: FightInput = { playerPos: { x: 9, z: 9 }, facing: 0, attack: false, dodge: false, capture: true, interact: false };
    expect(f.step(DT, input).map((q) => q.type)).toContain('ritualStart'); expect(f.rite?.kind).toBe('sew');
    for (let t = 0; t < 120 && f.phase === 'ritual'; t += DT) f.step(DT, { ...input, capture: false });
    expect(f.phase).toBe('combat'); expect(f.rite).toBeNull(); expect(f.combat.satKhi).toBeGreaterThan(1);
  });
});
test('bản lưu cũ chưa có món mới vẫn đọc được', () => { const old = JSON.parse(exportSave(newGame())); for (const k of Object.values(KEYS)) delete (old.state ?? old).items[k]; const s = importSave(JSON.stringify(old)); expect(s).toBeTruthy(); for (const k of Object.values(KEYS)) expect(s!.items[k] ?? 0).toBe(0); });

describe('hình của chiêu và nghi thức', () => {
  const bad = (o: THREE.Object3D) => { const out: string[] = []; o.traverse((m) => { if (m instanceof THREE.Mesh && !Array.from(m.geometry.attributes.position!.array as Float32Array).every(Number.isFinite)) out.push(m.name || m.geometry.type); }); return out; };
  const count = (o: THREE.Object3D, seen = false) => { let n = 0; const f = (m: THREE.Object3D) => { if (m instanceof THREE.Mesh) n++; }; if (seen) o.traverseVisible(f); else o.traverse(f); return n; };
  test.each(Object.keys(ACTS) as ActKind[])('chiêu %s dựng sẵn từ lúc vào màn, ẩn cho tới khi ra chiêu, hiện lên khi đang diễn', (act) => {
    const fx = new ActFx(); const def = one({ act }).attacks[0]!; fx.prime([def]); expect(count(fx.object)).toBeGreaterThan(1); expect(count(fx.object, true)).toBe(0); expect(bad(fx.object)).toEqual([]); const built = count(fx.object);
    const s = sim(one({ act }), { x: 0, z: 4 }); for (let i = 0; i < 600 && !s.act; i++) s.step(DT, { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false });
    let most = 0; for (let i = 0; i < 90 && s.act; i++) { s.step(DT, { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false }); fx.show(s.act, { x: 0, z: 0 }, DT); most = Math.max(most, count(fx.object, true)); } expect(most).toBeGreaterThan(0); expect(count(fx.object)).toBe(built);
    fx.show(null, { x: 0, z: 0 }, DT); expect(count(fx.object, true)).toBe(0); fx.dispose();
  });
  test.each([['tears', () => new TearsRite(BOX, rngFrom(1))], ['sew', () => new SewRite(ring(7, 2.6), rngFrom(1))], ['eyes', () => new EyesRite(ring(6, 2.6), rngFrom(1))], ['quarrel', () => new QuarrelRite(BOX, rngFrom(1))],
    ['mice', () => new MiceRite(BOX, [{ x: -2, z: -3 }, { x: 2, z: -3 }], rngFrom(1))], ['turtle', () => new TurtleRite(ring(4, 2.6), { x: 0, z: 1 }, rngFrom(1))], ['statues', () => new StatuesRite(ring(8, 2.6), rngFrom(1))], ['dome', () => new DomeRite(ring(6, 2.6), { x: 0, z: 0 })]] as [string, () => Rite][])('nghi thức %s cũng vậy', (_, make) => {
    const fx = new RiteFx(make()); const r = make(); expect(count(fx.object, true)).toBe(0); expect(bad(fx.object)).toEqual([]); const built = count(fx.object); let most = 0;
    for (let i = 0; i < 240; i++) { r.step(DT, { player: { x: 0, z: 0 }, facing: 0, interact: false, attack: false }); fx.show(r, { x: 0, z: 0 }, 0, DT); most = Math.max(most, count(fx.object, true)); } expect(most).toBeGreaterThan(0); expect(count(fx.object)).toBe(built); fx.show(null, { x: 0, z: 0 }, 0, DT); expect(count(fx.object, true)).toBe(0); fx.dispose();
  });
});
