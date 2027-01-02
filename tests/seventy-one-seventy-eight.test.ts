import { describe, expect, test } from 'vitest';
import * as THREE from 'three';
import { ACTS, type ActKind } from '../src/core/acts';
import { BEHIND, BehindAct, BurrowAct, CaravanAct, GravelAct, HANDS, HandsAct, StarsAct, StrokesAct, STROKES, WhisperAct } from '../src/core/acts2';
import { CombatSim, type CombatEvent, type CombatInput } from '../src/core/combat';
import { toLine, turn } from '../src/core/geo';
import { type Rite, type RiteInput } from '../src/core/rites';
import { DOWSE_NEED, DowseRite, DRIVE_NEED, DriveRite, FlameRite, FLAME_NEED, HeartRite, HEART_NEED, HoursRite, HOURS_NEED, NineRite, NINE_NEED, PegsRite, PEGS_NEED, TugRite, TUG_NEED } from '../src/core/rites2';
import { HE_LIST } from '../src/core/affinity';
import { fightHint, treatment } from '../src/core/guide';
import { captureBlockers } from '../src/core/investigation';
import { exportSave, importSave } from '../src/core/save';
import { newGame, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
import { dist, type EnemyDef, type ItemId, type Vec2 } from '../src/core/types';
import { CASES, caseById } from '../src/data/cases';
import { ENEMIES } from '../src/data/enemies';
import { ITEMS } from '../src/data/items';
import { RELICS } from '../src/data/relics';
import { ACT_SAY, MOVE_MODE, RITE_START } from '../src/game/actSay';
import { ActFx } from '../src/world/actFx';
import { RiteFx } from '../src/world/riteFx';
import { createNhaXuongBanNhac } from '../src/world/nhaXuongBanNhac';
import { createGiengThanhCo } from '../src/world/giengThanhCo';

const DT = 1 / 60;
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const NEW = ['strokes', 'burrow', 'caravan', 'stars', 'gravel', 'behind', 'hands', 'whisper'] as const satisfies readonly ActKind[];
/** Đúng cỡ sân của các vụ trong nhà. */
const ARENA = { minX: -6.2, maxX: 6.2, minZ: -10.4, maxZ: 0.6 };
const rngFrom = (seed: number) => { seed = (seed * 7919) % 2147483647; return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); };
const face = (p: Vec2, q: Vec2) => Math.atan2(q.x - p.x, q.z - p.z);
const keep = (p: Vec2, a = ARENA): Vec2 => ({ x: Math.min(a.maxX, Math.max(a.minX, p.x)), z: Math.min(a.maxZ, Math.max(a.minZ, p.z)) });
const walk = (p: Vec2, to: Vec2, speed = 5): Vec2 => { const d = dist(p, to); if (d < 1e-6) return p; const k = Math.min(speed * DT, d) / d; return keep({ x: p.x + (to.x - p.x) * k, z: p.z + (to.z - p.z) * k }); };
const one = (act: ActKind): EnemyDef => ({ id: 'nga-quy', name: 'Thử', he: 'trung-co', satKhi: 1000, speed: 0, attacks: [{ id: 'mot', name: 'Một', telegraph: 1, range: 14, duongKhi: 10, tamTri: 0, cooldown: 60, act }] });
const sim = (act: ActKind, seed = 1) => new CombatSim({ stats: statsAt(40), max: statsAt(40), enemy: one(act), enemyPos: { x: 0, z: -7.5 }, difficulty: 'thuong', angry: false, count: () => 9, rng: rngFrom(seed), arena: ARENA });
type Step = Partial<CombatInput>;
function drill(s: CombatSim, bot: (s: CombatSim, p: Vec2) => Step, seconds = 26) {
  let p: Vec2 = { x: 0.4, z: -2.6 }; const all: CombatEvent[] = []; let begun = false;
  for (let t = 0; t < seconds; t += DT) { const i = bot(s, p); if (i.playerPos) p = i.playerPos; all.push(...s.step(DT, { playerPos: p, facing: 0, attack: false, dodge: false, ...i })); if (s.act) begun = true; else if (begun) break; }
  return { cues: all.flatMap((e) => (e.type === 'act' ? [e.cue as string] : [])), types: all.map((e) => e.type as string) };
}
/** Người chơi làm đúng bài của từng chiêu. */
const SKILL: Record<(typeof NEW)[number], (s: CombatSim, p: Vec2) => Step> = {
  strokes: (s, p) => { const a = s.act as StrokesAct | null; if (!a) return { playerPos: p }; if (a.stick) return { playerPos: dist(p, a.stick.at) > 1.3 ? walk(p, a.stick.at) : p, facing: face(p, a.stick.at), attack: dist(p, a.stick.at) < 2 }; const q = a.wet; if (!q || toLine(p, q.a, q.b) > STROKES.half + 0.4) return { playerPos: p }; const y = face(q.a, q.b) + Math.PI / 2; const c = [1, -1].map((k) => ({ x: p.x + Math.sin(y) * 2 * k, z: p.z + Math.cos(y) * 2 * k })).sort((u, v) => dist(u, keep(u)) - dist(v, keep(v)) || toLine(v, q.a, q.b) - toLine(u, q.a, q.b))[0]!; return { playerPos: walk(p, c) }; },
  burrow: (s, p) => { const a = s.act as BurrowAct | null; if (!a) return { playerPos: p }; if (a.stun > 0) return { playerPos: dist(p, a.at) > 1.4 ? walk(p, a.at) : p, facing: face(p, a.at), attack: dist(p, a.at) < 2 }; return { playerPos: walk(p, a.hide(p)) }; },
  caravan: (s, p) => { const a = s.act as CaravanAct | null; return { playerPos: a?.wave ? walk(p, { x: p.x, z: a.mid(a.wave.free) }) : p }; },
  stars: (s, p) => { const a = s.act as StarsAct | null; if (!a || a.lit < 4) return { playerPos: p }; const q = a.dark.map((i) => a.spots[i]!).sort((u, v) => dist(u, p) - dist(v, p))[0]!; return { playerPos: a.round && a.isLit(-1) ? p : walk(p, q) }; },
  gravel: (s, p) => { const a = s.act as GravelAct | null; const q = a?.hide(p); return { playerPos: q ? walk(p, q) : p }; },
  behind: (s, p) => { const a = s.act as BehindAct | null; return a?.at ? { playerPos: p, facing: face(p, a.at), attack: a.left < BEHIND.show - 0.4 } : { playerPos: p }; },
  hands: (s, p) => { const a = s.act as HandsAct | null; if (!a) return { playerPos: p }; const y = face(a.mid, p); const gap = turn(y - a.long) * a.way; const r = 4.1; if (gap > 2.4 || (gap < 0 && gap > -0.5)) return { playerPos: walk(p, { x: a.mid.x + Math.sin(y) * r, z: a.mid.z + Math.cos(y) * r }) }; const n = y + a.way * 0.3; return { playerPos: walk(p, { x: a.mid.x + Math.sin(n) * r, z: a.mid.z + Math.cos(n) * r }) }; },
  whisper: (s, p) => { const a = s.act as WhisperAct | null; if (!a || a.rest > 0) return { playerPos: p }; const q = a.loud[a.liar]!; return { playerPos: dist(p, q) > 1.5 ? walk(p, q) : p, facing: face(p, q), attack: dist(p, q) < 1.9 }; },
};

describe('tám chiêu mới của vụ 71–78', () => {
  test.each(NEW)('%s: đứng ì thì trúng đòn và nó không hở sườn', (act) => { for (const seed of SEEDS) { const r = drill(sim(act, seed), (_, p) => ({ playerPos: p })); expect(r.cues, `seed ${seed}`).toContain('on'); expect(r.types, `seed ${seed}`).toContain('playerHit'); expect(r.types, `seed ${seed}`).not.toContain('opened'); expect(r.cues.at(-1)).toBe('out'); } });
  test.each(NEW)('%s: làm đúng bài thì nó hở sườn mà mình không trúng đòn nào', (act) => { for (const seed of SEEDS) { const r = drill(sim(act, seed), SKILL[act]); expect(r.cues, `seed ${seed}`).toContain('held'); expect(r.types, `seed ${seed}`).toContain('opened'); expect(r.types, `seed ${seed}`).not.toContain('playerHit'); } });
  test('trùng con cắn xong phải lặn ra xa rồi mới ủi lại, không cắn dồn một chỗ', () => { for (const seed of SEEDS) { const s = sim('burrow', seed); const hits: number[] = []; for (let t = 0; t < 24; t += DT) { const at = { x: 0, z: s.enemyPos.z + 0.9 }; for (const e of s.step(DT, { playerPos: at, facing: 0, attack: false, dodge: false })) if (e.type === 'playerHit') hits.push(t); } expect(hits.length, `seed ${seed}`).toBeGreaterThan(0); expect(hits.length, `seed ${seed}`).toBeLessThanOrEqual(8); } });
  test('choáng thì chiêu tan', () => { for (const act of NEW) { const s = sim(act); const i = { playerPos: { x: 0, z: -2 }, facing: 0, attack: false, dodge: false }; for (let k = 0; k < 400 && !s.act; k++) s.step(DT, i); expect(s.act?.kind).toBe(act); s.stun = 1; s.step(DT, i); expect(s.act).toBeNull(); } });
  test('vách đá và hình nhân cát không mọc đè lên tà vật, đủ số để nấp', () => { for (const seed of SEEDS) { const grab = (k: ActKind) => { const s = sim(k, seed); for (let i = 0; i < 400 && !s.act; i++) s.step(DT, { playerPos: { x: 0, z: -2 }, facing: 0, attack: false, dodge: false }); return s; }; const b = grab('burrow').act as BurrowAct; expect(b.slabs.length).toBeGreaterThanOrEqual(2); const s = grab('gravel'); const g = s.act as GravelAct; expect(g.men.length).toBeGreaterThanOrEqual(3); for (const m of g.men) expect(dist(m.at, s.enemyPos)).toBeGreaterThan(2); } });
  test('kim đồng hồ đổi chiều đúng một lần ở giữa chiêu', () => { const s = sim('hands'); let p = { x: 0, z: -1 }; const ways: number[] = []; for (let t = 0; t < 20; t += DT) { s.step(DT, { playerPos: p, facing: 0, attack: false, dodge: false }); const a = s.act as HandsAct | null; if (a && ways.at(-1) !== a.way) ways.push(a.way); } expect(ways).toHaveLength(2); expect(HANDS.long).toBeGreaterThan(5.5); p = { x: 0, z: 0 }; });
  test('hình của chiêu nào cũng dựng được và vẽ được suốt chiêu', () => { for (const act of NEW) { const fx = new ActFx(); const s = sim(act, 3); fx.prime(one(act).attacks); let p: Vec2 = { x: 0, z: -2 }; for (let i = 0; i < 1500; i++) { const c = SKILL[act](s, p); if (c.playerPos) p = c.playerPos; s.step(DT, { playerPos: p, facing: 0, attack: false, dodge: false, ...c }); fx.show(s.act, p, DT); } let n = 0; fx.object.traverse((o) => { if ((o as THREE.Mesh).isMesh) { n++; expect([o.position.x, o.position.y, o.position.z, o.scale.x, o.rotation.y].every(Number.isFinite), act).toBe(true); } }); expect(n, act).toBeGreaterThan(2); expect(ACTS[act]).toBeTypeOf('function'); } });
});

function play<R extends Rite>(r: R, bot: (r: R, p: Vec2) => Partial<RiteInput>, from: Vec2 = { x: 0, z: -4 }, fx?: RiteFx): { end: string; cues: string[]; t: number } {
  let p = from; const cues: string[] = [];
  for (let t = 0; t < 200; t += DT) { const i = bot(r, p); if (i.player) p = i.player; for (const e of r.step(DT, { player: p, facing: 0, interact: false, attack: false, ...i })) { if (e.type === 'rite') cues.push(e.cue); else return { end: e.type, cues, t }; } fx?.show(r, p, 0, DT); r.prompt(p); r.status(); }
  return { end: 'treo', cues, t: 200 };
}
const good = (r: { cues: string[] }) => r.cues.filter((c) => c === 'good').length;
const BOX = { minX: -5.2, maxX: 5.2, minZ: -9.2, maxZ: -0.2 };
const WICKS = [-8, -6, -4, -2].flatMap((z) => [{ x: -4, z }, { x: 4, z }]); const ALTAR = { x: 0, z: -7.6 };
const COFFINS = [-8.2, -5, -1.8].flatMap((z) => [-3.9, 0, 3.9].map((x) => ({ x, z })));
const PEG = [{ x: -3.6, z: -7.4 }, { x: 3.6, z: -7.4 }, { x: -3.6, z: -2.4 }, { x: 3.6, z: -2.4 }];
const FOLK = [{ x: -3, z: -3 }, { x: 3, z: -3 }, { x: 0, z: -7.5 }];
const HUB = { x: 0, z: -4.9 }; const SEATS: [Vec2, Vec2, Vec2] = [{ x: -4, z: -6.4 }, { x: 0, z: -9.2 }, { x: 4, z: -6.4 }];
const make = {
  flame: () => new FlameRite(WICKS, ALTAR), heart: () => new HeartRite(HUB), dowse: (s = 1) => new DowseRite(BOX, rngFrom(s), { x: 0, z: -4 }), nine: (s = 1) => new NineRite(COFFINS, rngFrom(s)),
  pegs: () => new PegsRite(PEG, { x: 0, z: -8.5 }, BOX), drive: (s = 1) => new DriveRite(HUB, BOX, rngFrom(s)), hours: (s = 1) => new HoursRite(HUB, { x: 0, z: -1.2 }, SEATS, rngFrom(s)), tug: (s = 1) => new TugRite(FOLK, rngFrom(s)),
};
const nearest = (p: Vec2, l: Vec2[]) => [...l].sort((a, b) => dist(a, p) - dist(b, p))[0]!;
const BOT = {
  flame: (r: FlameRite, p: Vec2) => r.wind !== 'calm' ? { player: p, interact: true } : !r.fire ? { player: walk(p, r.altar) } : { player: r.at >= 0 ? p : walk(p, nearest(p, r.wicks.filter((_, i) => !r.lit[i]))), interact: r.at >= 0 },
  heart: (r: HeartRite, p: Vec2) => { const away = r.drip && dist(r.drip.at, p) < 1.5 ? r.drip.at : null; const y = face(r.heart, p); const to = away ? { x: r.heart.x + Math.sin(y + 1) * 1.8, z: r.heart.z + Math.cos(y + 1) * 1.8 } : dist(p, r.heart) > 1.9 ? r.heart : p; return { player: walk(p, to), attack: r.gap < 0.12 && r.numb <= 0 }; },
  /** Lần theo tiếng chuông: thử bước quanh, hướng nào dồn hơn thì đi. */
  dowse: (r: DowseRite, p: Vec2) => { if (r.warmth(p) >= 0.999) return { player: p, interact: true }; const q = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => ({ x: p.x + Math.sin(k * 0.785) * 0.4, z: p.z + Math.cos(k * 0.785) * 0.4 })).sort((a, b) => r.warmth(b) - r.warmth(a))[0]!; return { player: walk(p, q, 4) }; },
  nine: (r: NineRite, p: Vec2) => { if (r.calm > 0) return { player: p }; const i = r.suspects()[0]!; const q = r.spots[i]!; return dist(p, q) > 1 ? { player: walk(p, q) } : { player: p, interact: true }; },
  pegs: (r: PegsRite, p: Vec2) => { const q = nearest(p, r.pegs.filter((_, i) => r.cool[i]! <= 0).concat(r.cool.every((c) => c > 0) ? r.pegs : [])); const y = face(r.wolf.at, q); const stand = { x: q.x + Math.sin(y) * 1.3, z: q.z + Math.cos(y) * 1.3 }; return { player: walk(p, stand), attack: r.near(p) === r.pegs.indexOf(q) && r.wolf.daze <= 0 && dist(r.wolf.at, q) < 1.6 }; },
  drive: (r: DriveRite, p: Vec2) => { const want = face(r.well, r.shade); const a = face(r.shade, p); const d = turn(want - a); const aside = Math.abs(d) > 0.3; const y = aside ? a + Math.max(-0.6, Math.min(0.6, d)) : want; const R = aside ? 3.2 : 1.9; return { player: walk(p, { x: r.shade.x + Math.sin(y) * R, z: r.shade.z + Math.cos(y) * R }) }; },
  hours: (r: HoursRite, p: Vec2) => { const to = r.held < 0 ? r.chest : r.seats[r.held as 0]; const R = 4; const a = face(r.hub, p); const b = face(r.hub, to); let d = turn(b - a); if (d < -0.12) d += Math.PI * 2; if (Math.abs(d) < 0.2) { if (r.ahead(p) < 0.45) d = 1; else return { player: walk(p, to) }; } const behind = Math.PI * 2 - r.ahead(p); if (behind < 0.55) return { player: p }; const n = a + Math.min(0.3, d); return { player: walk(p, { x: r.hub.x + Math.sin(n) * R, z: r.hub.z + Math.cos(n) * R }) }; },
  tug: (r: TugRite, p: Vec2) => { const i = r.freed.findIndex((o) => !o); const q = r.folk[i]!; return dist(p, q) > 1.1 ? { player: walk(p, q) } : { player: p, interact: r.mood === 'slack' }; },
};
const NEED = { flame: FLAME_NEED, heart: HEART_NEED, dowse: DOWSE_NEED, nine: NINE_NEED, pegs: PEGS_NEED, drive: DRIVE_NEED, hours: HOURS_NEED, tug: TUG_NEED };
type Kind = keyof typeof NEED;
const KINDS = Object.keys(NEED) as Kind[];

describe('tám nghi thức mới của vụ 71–78', () => {
  test.each(KINDS)('%s: làm đúng thì xong', (k) => { for (const s of SEEDS) { const r = play(make[k](s) as Rite, BOT[k] as never); expect(r.end, `seed ${s} ${r.cues.join()}`).toBe('success'); expect(good(r)).toBeGreaterThanOrEqual(NEED[k]); expect(r.cues, `seed ${s}`).not.toContain('bad'); } });
  test.each(KINDS)('%s: đứng yên thì hỏng', (k) => { for (const s of SEEDS) expect(play(make[k](s) as Rite, (_, p) => ({ player: p })).end).toBe('fail'); });
  test.each(KINDS)('%s: nhấn bừa liên tục tại chỗ cũng hỏng', (k) => { let n = 0; for (const s of SEEDS.slice(0, 5)) expect(play(make[k](s) as Rite, (_, p) => ({ player: p, interact: true, attack: n++ % 12 === 0 }), { x: 0, z: -3.2 }).end, `seed ${s}`).toBe('fail'); });
  test.each(KINDS)('%s: hình dựng được, vẽ suốt nghi thức không lỗi', (k) => { const fx = new RiteFx(make[k](4) as Rite); play(make[k](4) as Rite, BOT[k] as never, { x: 0, z: -4 }, fx); let n = 0; fx.object.traverse((o) => { if ((o as THREE.Mesh).isMesh) { n++; expect([o.position.x, o.position.y, o.position.z, o.scale.x, o.scale.y, o.rotation.y].every(Number.isFinite), o.name).toBe(true); } }); expect(n).toBeGreaterThan(3); });
  test('chín cỗ quan: các nắp đã mở luôn đủ để suy ra đúng một cỗ', () => { for (let s = 1; s < 200; s++) { const r = make.nine(s); expect(r.suspects()).toEqual([r.key]); expect(r.open.filter(Boolean).length).toBeLessThanOrEqual(4); expect(r.open[r.key]).toBe(false); } });
  test('che lửa kịp thì gió không thổi tắt, không che thì phải về bàn thờ lấy lại', () => { const r = make.flame(); const at = { x: 0, z: -3 }; while (r.wind !== 'blow') r.step(DT, { player: at, facing: 0, interact: false, attack: false }); r.step(DT, { player: at, facing: 0, interact: false, attack: false }); expect(r.fire).toBe(false); expect(r.lives).toBe(2); r.step(DT, { player: ALTAR, facing: 0, interact: false, attack: false }); expect(r.fire).toBe(true); });
  test('quất lệch nhịp thì mất một nhịp đã được', () => { const r = make.heart(); const at = { x: 0, z: -3.4 }; const go = (attack: boolean) => r.step(DT, { player: at, facing: 0, interact: false, attack }); while (r.gap > 0.05) go(false); go(true); expect(r.count).toBe(1); while (r.gap < 0.6) go(false); go(true); expect(r.count).toBe(0); });
  test('kéo lúc nó gồng thì lưỡi rách, mất nửa công', () => { const r = make.tug(); let bad = false; for (let i = 0; i < 400 && !bad; i++) bad = r.step(DT, { player: FOLK[0]!, facing: 0, interact: true, attack: false }).some((e) => e.type === 'rite' && e.cue === 'bad'); expect(bad).toBe(true); expect(r.lives).toBe(2); });
});

const IDS = [71, 72, 73, 74, 75, 76, 77, 78] as const;
const KEYS: Record<number, ItemId> = { 71: 'nen-chan-ngon', 72: 'giap-da-rong', 73: 'luc-lac-dong', 74: 'gang-tay-ong-noi', 75: 'day-dong', 76: 'den-don-bong', 77: 'qua-can-chi-do', 78: 'thuoc-dan-co' };
const CURE: Record<number, string> = { 71: 'nến', 72: 'nến', 73: 'nến', 74: 'gạo nếp', 75: 'phi đao', 76: 'gỗ táo', 77: 'lông gà', 78: 'nến' };
const ACT: Record<number, string> = Object.fromEntries(NEW.map((a, i) => [71 + i, a]));
const knownAt = (id: number): GameState => { const s = newGame(); return { ...s, tuVi: 1e6, items: { ...s.items, ...Object.fromEntries(Object.values(KEYS).map((k) => [k, 1])) }, cases: { ...s.cases, [id]: { clues: caseById(id).clues.map((c) => c.id), identified: true, wrong: false, cluesAtLastGuess: 5, cleared: false } } } as GameState; };
describe.each(IDS)('dữ liệu vụ %i', (id) => {
  const c = CASES.find((q) => q.id === id)!; const e = ENEMIES[c?.enemy as never] as EnemyDef;
  test('đủ manh mối, đúng hệ, đúng chìa khóa, có di vật', () => { expect(c.clues).toHaveLength(5); expect(c.key?.item).toBe(KEYS[id]); expect(e.he).toBe(c.he); expect(RELICS[c.reward.relic!]).toBeTruthy(); expect(c.level).toBe(id); expect(c.clues.at(-1)!.text.toLowerCase()).toContain(HE_LIST.find((h) => h.id === c.he)!.name.toLowerCase()); });
  test('ba chiêu, một chiêu riêng của vụ, không trâu quá', () => { expect(e.attacks).toHaveLength(3); expect(e.attacks.map((a) => a.act).filter(Boolean)).toEqual([ACT[id]]); expect(e.satKhi).toBeLessThanOrEqual(1300); });
  test('thiếu món nghi thức thì chưa thu phục được', () => { const s = knownAt(id); expect(captureBlockers(s, id, 0.1)).toEqual([]); expect(captureBlockers({ ...s, items: { ...s.items, [KEYS[id]!]: 0 } }, id, 0.1).length).toBeGreaterThan(0); });
  test('sổ tay dạy đúng món khắc, đúng nghi thức và chiêu riêng', () => { const all = JSON.stringify(treatment(knownAt(id), id)).toLowerCase(); expect(all).toContain(CURE[id]); expect(all).toContain(ITEMS[KEYS[id]!].name.toLowerCase()); expect(all.length).toBeGreaterThan(700); });
  test('gợi ý lúc đánh nhắc cách phá chiêu riêng', () => { const h = (v: object) => fightHint(knownAt(id), id, { ratio: 1, exposed: false, charmed: false, latched: false, ...v } as never, (a) => `[${a}]`) ?? ''; expect(h({ act: ACT[id] })).not.toBe(h({})); expect(h({ act: ACT[id] }).length).toBeGreaterThan(20); });
  test('chiêu, dáng, tiếng kêu và lời mở nghi thức đều đã có', () => { const k = NEW[id - 71]!; expect(ACT_SAY[k].on?.toast).toBeTruthy(); expect(RITE_START[KINDS[id - 71]!]).toBeTruthy(); for (const a of e.attacks.slice(1)) expect(MOVE_MODE[a.id], a.id).toBeTruthy(); });
});
test('bản lưu cũ chưa có món mới vẫn đọc được', () => { const old = JSON.parse(exportSave(newGame())); for (const k of Object.values(KEYS)) delete (old.state ?? old).items[k]; const s = importSave(JSON.stringify(old)); expect(s).toBeTruthy(); for (const k of Object.values(KEYS)) expect(s!.items[k] ?? 0).toBe(0); });

describe('người trong cảnh lúc giải nạn', () => {
  test('ba người ban nhạc còn đứng đó khi vào trận, đúng chỗ phải tới kéo lưỡi', () => {
    const w = createNhaXuongBanNhac(); const r = w.rite!(() => 0.5, { x: 0, z: -2 }) as TugRite;
    for (const q of r.folk) expect(w.people.some((p) => p.fight && Math.hypot(p.pos.x - q.x, p.pos.z - q.z) < 0.3), JSON.stringify(q)).toBe(true);
  });
});

describe('miệng giếng giữa sân', () => {
  test('tà vật đi vòng quanh miệng giếng chứ không đứng trong lòng giếng, mà vẫn đuổi tới người', () => {
    const well = createGiengThanhCo().curb!; expect(well.r).toBeGreaterThan(1.1);
    const enemy: EnemyDef = { ...one('behind'), speed: 2.8, attacks: [{ id: 'mot', name: 'Một', telegraph: 1, range: 1.6, duongKhi: 1, tamTri: 0, cooldown: 3 }] };
    const at = { x: well.at.x, z: well.at.z + 3.6 };
    const s = new CombatSim({ stats: statsAt(40), max: statsAt(40), enemy, enemyPos: { x: well.at.x, z: well.at.z - 2.5 }, difficulty: 'thuong', angry: false, count: () => 9, rng: rngFrom(3), arena: ARENA, curb: well });
    let near = 99; for (let t = 0; t < 8; t += DT) { s.step(DT, { playerPos: at, facing: 0, attack: false, dodge: false }); near = Math.min(near, dist(s.enemyPos, well.at)); }
    expect(near).toBeGreaterThan(well.r - 0.1); expect(dist(s.enemyPos, at)).toBeLessThan(2);
  });
});
