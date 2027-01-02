import { mistBand } from '../src/world/duneKit';
import { describe, expect, test } from 'vitest';
import * as THREE from 'three';
import { ACTS, type ActKind } from '../src/core/acts';
import { BreathAct, CHORUS, ChorusAct, FreezeAct, MudAct, SEAL, SealAct, ThreadAct, TiltAct, VEILS, VeilsAct } from '../src/core/acts3';
import { CombatSim, type CombatEvent, type CombatInput } from '../src/core/combat';
import { off, yawTo } from '../src/core/geo';
import { type Rite, type RiteInput } from '../src/core/rites';
import { ARROWS_NEED, ArrowsRite, ASHES_NEED, AshesRite, CAPSTAN_NEED, CapstanRite, KNOCK_NEED, KnockRite, KNOTS_NEED, KnotsRite, SNEAK_NEED, SneakRite, SWARM_NEED, SwarmRite, WINE_NEED, WineRite } from '../src/core/rites3';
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

const DT = 1 / 60;
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const NEW = ['mud', 'tilt', 'breath', 'freeze', 'veils', 'seal', 'thread', 'chorus'] as const satisfies readonly ActKind[];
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
  mud: (s, p) => { const a = s.act as MudAct | null; const q = a && [...a.heads].sort((u, v) => u.left - v.left)[0]; return q ? { playerPos: dist(p, q.at) > 1.5 ? walk(p, q.at) : p, facing: face(p, q.at), attack: dist(p, q.at) < 2 } : { playerPos: p }; },
  tilt: (s, p) => { const a = s.act as TiltAct | null; return a ? { playerPos: walk(p, { x: a.balance(), z: p.z }) } : { playerPos: p }; },
  breath: (s, p) => { const a = s.act as BreathAct | null; return { playerPos: a?.bubble ? walk(p, a.bubble) : p }; },
  freeze: (s, p) => { const a = s.act as FreezeAct | null; if (!a || a.phase === 'eye') return { playerPos: p }; const d = dist(p, a.ink); if (d > 1.7) return { playerPos: p }; const m = { x: 0, z: -4.9 }; const y = d < 0.05 ? face(p, m) : face(a.ink, p); const go = [0, 0.9, -0.9, 1.8, -1.8, 3.1].map((k) => off(a.ink, y + k, 2)).find((q) => dist(q, keep(q)) < 0.01) ?? m; return { playerPos: walk(p, go) }; },
  veils: (s, p) => { const a = s.act as VeilsAct | null; if (!a) return { playerPos: p }; const m = { x: 0, z: -4.9 }; const y = face(m, p) + 0.35; return { playerPos: walk(p, off(m, y, 4.4)) }; },
  seal: (s, p) => { const a = s.act as SealAct | null; if (!a) return { playerPos: p }; if (a.phase === 'stuck') return { playerPos: p, facing: face(p, a.at), attack: a.left < SEAL.stuck - 0.25 }; if (a.phase === 'lock') { const y = dist(p, a.at) < 0.05 ? face(p, { x: 0, z: -4.9 }) : face(a.at, p); const q = [0, 0.8, -0.8, 1.6, -1.6, 3.1].map((k) => off(a.at, y + k, 1.95)).find((u) => dist(u, keep(u)) < 0.01)!; return { playerPos: walk(p, q) }; } return { playerPos: p }; },
  thread: (s, p) => { const a = s.act as ThreadAct | null; if (!a) return { playerPos: p }; const q = a.candles.map((c) => keep(off(c, yawTo(a.groom, c), 1.4))).sort((u, v) => dist(u, p) - dist(v, p))[0]!; return { playerPos: walk(p, q) }; },
  chorus: (s, p) => { const a = s.act as ChorusAct | null; if (!a || a.singing >= 0) return { playerPos: p }; const q = a.jars[a.order[a.hit]!]!; return { playerPos: dist(p, q) > 1.5 ? walk(p, q) : p, facing: face(p, q), attack: dist(p, q) < 1.9 }; },
};

describe('tám chiêu mới của vụ 79–86', () => {
  test.each(NEW)('%s: đứng ì thì trúng đòn và nó không hở sườn', (act) => { for (const seed of SEEDS) { const r = drill(sim(act, seed), (_, p) => ({ playerPos: p })); expect(r.cues, `seed ${seed}`).toContain('on'); expect(r.types, `seed ${seed}`).toContain('playerHit'); expect(r.types, `seed ${seed}`).not.toContain('opened'); expect(r.cues.at(-1)).toBe('out'); } });
  test.each(NEW)('%s: làm đúng bài thì nó hở sườn mà mình không trúng đòn nào', (act) => { for (const seed of SEEDS) { const r = drill(sim(act, seed), SKILL[act]); expect(r.cues, `seed ${seed}`).toContain('held'); expect(r.types, `seed ${seed}`).toContain('opened'); expect(r.types, `seed ${seed}`).not.toContain('playerHit'); } });
  test('choáng thì chiêu tan', () => { for (const act of NEW) { const s = sim(act); const i = { playerPos: { x: 0, z: -2 }, facing: 0, attack: false, dodge: false }; for (let k = 0; k < 400 && !s.act; k++) s.step(DT, i); expect(s.act?.kind).toBe(act); s.stun = 1; s.step(DT, i); expect(s.act).toBeNull(); } });
  test('hình của chiêu nào cũng dựng được và vẽ được suốt chiêu', () => { for (const act of NEW) { const fx = new ActFx(); const s = sim(act, 3); fx.prime(one(act).attacks); let p: Vec2 = { x: 0, z: -2 }; for (let i = 0; i < 1500; i++) { const c = SKILL[act](s, p); if (c.playerPos) p = c.playerPos; s.step(DT, { playerPos: p, facing: 0, attack: false, dodge: false, ...c }); fx.show(s.act, p, DT); } let n = 0; fx.object.traverse((o) => { if ((o as THREE.Mesh).isMesh) { n++; expect([o.position.x, o.position.y, o.position.z, o.scale.x, o.rotation.y].every(Number.isFinite), act).toBe(true); } }); expect(n, act).toBeGreaterThan(2); expect(ACTS[act]).toBeTypeOf('function'); } });
  test('khăn voan rơi rồi nằm lại một lúc, giẫm lên thì mất máu', () => { const s = sim('veils', 2); let p: Vec2 = { x: 0, z: -3 }; let most = 0; for (let t = 0; t < 14; t += DT) { const c = SKILL.veils(s, p); p = c.playerPos ?? p; s.step(DT, { playerPos: p, facing: 0, attack: false, dodge: false }); most = Math.max(most, (s.act as VeilsAct | null)?.veils.filter((v) => v.warn <= 0).length ?? 0); } expect(most).toBeGreaterThanOrEqual(3); expect(VEILS.lie).toBeGreaterThan(2); });
  test('quất sai hũ ve thì nó đổi bài khác và mình trúng đòn', () => { const s = sim('chorus', 4); let p: Vec2 = { x: 0, z: -3 }; const all: string[] = []; for (let t = 0; t < 16 && !all.includes('bad'); t += DT) { const a = s.act as ChorusAct | null; let i: Step = { playerPos: p }; if (a && a.singing < 0) { const q = a.jars[a.order[1]!]!; i = { playerPos: dist(p, q) > 1.5 ? walk(p, q) : p, facing: face(p, q), attack: dist(p, q) < 1.9 }; } p = i.playerPos!; for (const e of s.step(DT, { playerPos: p, facing: 0, attack: false, dodge: false, ...i })) if (e.type === 'act') all.push(e.cue); } expect(all).toContain('bad'); expect(CHORUS.long).toBe(3); });
  test('nến trong chiêu dây tơ hồng không tự cháy khi mình đứng yên', () => { for (const seed of SEEDS) { const s = sim('thread', seed); for (let t = 0; t < 3; t += DT) s.step(DT, { playerPos: { x: 0.4, z: -2.6 }, facing: 0, attack: false, dodge: false }); const a = s.act as ThreadAct; expect(a.candles).toHaveLength(3); expect(a.burn).toBe(0); } });
});

function play<R extends Rite>(r: R, bot: (r: R, p: Vec2) => Partial<RiteInput>, from: Vec2 = { x: 0, z: -4 }, fx?: RiteFx): { end: string; cues: string[]; t: number } {
  let p = from; const cues: string[] = [];
  for (let t = 0; t < 200; t += DT) { const i = bot(r, p); if (i.player) p = i.player; for (const e of r.step(DT, { player: p, facing: 0, interact: false, attack: false, ...i })) { if (e.type === 'rite') cues.push(e.cue); else return { end: e.type, cues, t }; } fx?.show(r, p, 0, DT); r.prompt(p); r.status(); }
  return { end: 'treo', cues, t: 200 };
}
const good = (r: { cues: string[] }) => r.cues.filter((c) => c === 'good').length;
const BOX = { minX: -5.2, maxX: 5.2, minZ: -9.2, maxZ: -0.2 };
const HUB = { x: 0, z: -4.9 };
const RING = Array.from({ length: 12 }, (_, i) => ({ x: 4.6 * Math.sin((i * Math.PI) / 6), z: -4.9 + 4.2 * Math.cos((i * Math.PI) / 6) }));
const PACKS = [{ x: -4.6, z: -9 }, { x: 4.6, z: -9 }, { x: -4.8, z: -6 }, { x: 4.8, z: -6 }];
const DOORS = [{ x: -5.6, z: -8 }, { x: -5.6, z: -3.4 }, { x: 5.6, z: -8 }, { x: 5.6, z: -3.4 }, { x: 0, z: -9.9 }];
const POTS = [{ x: -3.2, z: -6.8 }, { x: 3.2, z: -6.8 }, { x: 0, z: -2.6 }];
const make = {
  arrows: () => new ArrowsRite({ x: 0, z: -8.6 }), ashes: (s = 1) => new AshesRite(RING, rngFrom(s)), capstan: () => new CapstanRite(HUB), sneak: () => new SneakRite(PACKS, { x: 0, z: -0.6 }, BOX),
  knots: (s = 1) => new KnotsRite(rngFrom(s)), wine: (s = 1) => new WineRite({ x: -4.4, z: -3.4 }, { x: 0, z: -6.2 }, rngFrom(s)), knock: (s = 1) => new KnockRite(DOORS, rngFrom(s)), swarm: () => new SwarmRite(POTS, { x: 0, z: -9 }, BOX),
};
const nearest = (p: Vec2, l: Vec2[]) => [...l].sort((a, b) => dist(a, p) - dist(b, p))[0]!;
const BOT = {
  arrows: (r: ArrowsRite, p: Vec2) => { if (r.root && dist(r.root.at, p) < 1.5) return { player: walk(p, off(r.root.at, dist(p, r.root.at) < 0.05 ? 1.57 : face(r.root.at, p), 2)) }; if (dist(p, r.tree) > 6) return { player: walk(p, r.tree) }; return { player: p, interact: !(r.drawn >= 1 && Math.abs(r.needle) < 0.1) }; },
  ashes: (r: AshesRite, p: Vec2) => r.near(p) >= 0 && r.left[r.near(p)]! < 9 ? { player: p, interact: true } : { player: walk(p, r.next(p)) },
  capstan: (r: CapstanRite, p: Vec2) => { if (r.mood !== 'steady') return { player: p }; const y = r.behind(p); return { player: walk(p, off(r.hub, y, 1.9), 3), interact: r.gripped(p) }; },
  sneak: (r: SneakRite, p: Vec2) => { if (r.risk(p)) return { player: p, interact: true }; return { player: walk(p, r.held >= 0 ? r.door : nearest(p, r.packs.filter((_, i) => !r.saved[i])), 4) }; },
  knots: (r: KnotsRite, p: Vec2) => { const q = r.stand(r.free()[0]!); return dist(p, q) > 0.1 ? { player: walk(p, q) } : { player: p, interact: true }; },
  wine: (r: WineRite, p: Vec2) => { if (!r.full) return { player: walk(p, r.jar) }; if (dist(p, r.table) > 1.2) return { player: walk(p, r.table) }; return { player: p, interact: r.gaze === 'away' && r.level < r.mark - 0.01 }; },
  knock: (r: KnockRite, p: Vec2) => { if (!r.call) return { player: walk(p, HUB) }; const q = r.doors[r.call.door]!; if (r.call.heard >= r.call.count && r.call.ghost && dist(p, q) < 1.1) return { player: p, interact: true }; return { player: walk(p, q) }; },
  swarm: (r: SwarmRite, p: Vec2) => { const q = nearest(p, r.pots.filter((_, i) => r.cool[i]! <= 0).concat(r.cool.every((c) => c > 0) ? r.pots : [])); return { player: walk(p, off(q, yawTo(r.at, q), 2)) }; },
};
const NEED = { arrows: ARROWS_NEED, ashes: ASHES_NEED, capstan: CAPSTAN_NEED, sneak: SNEAK_NEED, knots: KNOTS_NEED, wine: WINE_NEED, knock: KNOCK_NEED, swarm: SWARM_NEED };

type Kind = keyof typeof NEED;
const KINDS = Object.keys(NEED) as Kind[];

describe('tám nghi thức mới của vụ 79–86', () => {
  test.each(KINDS)('%s: làm đúng thì xong', (k) => { for (const s of SEEDS) { const r = play(make[k](s) as Rite, BOT[k] as never); expect(r.end, `seed ${s} ${r.cues.join()}`).toBe('success'); expect(good(r)).toBeGreaterThanOrEqual(NEED[k]); expect(r.cues, `seed ${s}`).not.toContain('bad'); } });
  test.each(KINDS)('%s: đứng yên thì hỏng', (k) => { for (const s of SEEDS) expect(play(make[k](s) as Rite, (_, p) => ({ player: p })).end).toBe('fail'); });
  test.each(KINDS)('%s: nhấn bừa liên tục tại chỗ cũng hỏng', (k) => { let n = 0; for (const s of SEEDS.slice(0, 5)) expect(play(make[k](s) as Rite, (_, p) => ({ player: p, interact: true, attack: n++ % 12 === 0 }), { x: 0, z: -3.2 }).end, `seed ${s}`).toBe('fail'); });
  test.each(KINDS)('%s: hình dựng được, vẽ suốt nghi thức không lỗi', (k) => { const fx = new RiteFx(make[k](4) as Rite); play(make[k](4) as Rite, BOT[k] as never, { x: 0, z: -4 }, fx); let n = 0; fx.object.traverse((o) => { if ((o as THREE.Mesh).isMesh) { n++; expect([o.position.x, o.position.y, o.position.z, o.scale.x, o.scale.y, o.rotation.y].every(Number.isFinite), o.name).toBe(true); } }); expect(n).toBeGreaterThan(3); });
  test('dải lụa: lúc nào cũng có ít nhất một dải nằm trên cùng, cắt dải bị đè thì hỏng một lượt', () => { for (let s = 1; s < 80; s++) { const r = make.knots(s); expect(r.free().length).toBeGreaterThan(0); expect(r.free().length).toBeLessThan(r.ties.length); } const r = make.knots(3); const bad = r.ties.findIndex((_, i) => !r.free().includes(i)); const at = r.stand(bad); let out = false; for (let i = 0; i < 90 && !out; i++) out = r.step(DT, { player: at, facing: 0, interact: true, attack: false }).some((e) => e.type === 'rite' && e.cue === 'bad'); expect(out).toBe(true); expect(r.lives).toBe(2); });
  test('gõ cửa: người gõ ba, quỷ gõ bốn; dán nhầm bùa lên cửa người sống thì hỏng một lượt', () => { for (const s of SEEDS) { const r = make.knock(s); for (let i = 0; i < 3000 && r.lives > 0; i++) { r.step(DT, { player: HUB, facing: 0, interact: false, attack: false }); if (r.call) expect(r.call.count).toBe(r.call.ghost ? 4 : 3); } } const r = make.knock(2); let bad = 0; for (let i = 0; i < 6000 && !bad; i++) { const c = r.call; r.step(DT, { player: c && !c.ghost ? r.doors[c.door]! : c && c.ghost ? r.doors[c.door]! : HUB, facing: 0, interact: !!c, attack: false }).forEach((e) => { if (e.type === 'rite' && e.cue === 'bad') bad++; }); } expect(bad).toBe(1); });
  test('rót tràn vạch thì nó nghi, rót thiếu thì rót tiếp được', () => { const r = make.wine(3); const t = { x: 0, z: -5.4 }; while (!r.full) r.step(DT, { player: r.jar, facing: 0, interact: false, attack: false }); while (r.level < r.mark - 0.3) r.step(DT, { player: t, facing: 0, interact: r.gaze === 'away', attack: false }); const had = r.level; r.step(DT, { player: t, facing: 0, interact: false, attack: false }); expect(r.level).toBeCloseTo(had, 5); expect(r.lives).toBe(3); let n = 0; while (r.lives === 3 && n++ < 900) r.step(DT, { player: t, facing: 0, interact: true, attack: false }); expect(r.lives).toBe(2); });
  test('trùm rong đứng im thì lính cá soi cũng không thấy', () => { const r = make.sneak(); const at = { x: 0.3, z: -8.3 }; for (let t = 0; t < 30; t += DT) r.step(DT, { player: at, facing: 0, interact: true, attack: false }); expect(r.lives).toBe(3); const q = make.sneak(); let seen = false; for (let t = 0; t < 30 && !seen; t += DT) seen = q.step(DT, { player: at, facing: 0, interact: false, attack: false }).some((e) => e.type === 'rite' && e.cue === 'bad'); expect(seen).toBe(true); });
});

const IDS = [79, 80, 81, 82, 83, 84, 85, 86] as const;
const KEYS: Record<number, ItemId> = { 79: 'ten-chu-sa', 80: 'tro-huong', 81: 'moc-vo-tinh', 82: 'ao-rong', 83: 'keo-tinh-cot', 84: 'vo-ruou-nep', 85: 'bua-giu-cua', 86: 'nuoc-mat-ve' };
const CURE: Record<number, string> = { 79: 'phi đao', 80: 'gạo nếp', 81: 'gạo nếp', 82: 'phi đao', 83: 'nến', 84: 'phi đao', 85: 'nến', 86: 'nến' };
const ACT: Record<number, string> = Object.fromEntries(NEW.map((a, i) => [79 + i, a]));
const knownAt = (id: number): GameState => { const s = newGame(); return { ...s, tuVi: 1e6, items: { ...s.items, ...Object.fromEntries(Object.values(KEYS).map((k) => [k, 1])) }, cases: { ...s.cases, [id]: { clues: caseById(id).clues.map((c) => c.id), identified: true, wrong: false, cluesAtLastGuess: 5, cleared: false } } } as GameState; };
describe.each(IDS)('dữ liệu vụ %i', (id) => {
  const c = CASES.find((q) => q.id === id)!; const e = ENEMIES[c?.enemy as never] as EnemyDef;
  test('đủ manh mối, đúng hệ, đúng chìa khóa, có di vật', () => { expect(c.clues).toHaveLength(5); expect(c.key?.item).toBe(KEYS[id]); expect(e.he).toBe(c.he); expect(RELICS[c.reward.relic!]).toBeTruthy(); expect(c.level).toBe(id); expect(c.clues.at(-1)!.text.toLowerCase()).toContain(HE_LIST.find((h) => h.id === c.he)!.name.toLowerCase()); });
  test('ba chiêu, một chiêu riêng của vụ, không trâu quá', () => { expect(e.attacks).toHaveLength(3); expect(e.attacks.map((a) => a.act).filter(Boolean)).toEqual([ACT[id]]); expect(e.satKhi).toBeLessThanOrEqual(1300); });
  test('thiếu món nghi thức thì chưa thu phục được', () => { const s = knownAt(id); expect(captureBlockers(s, id, 0.1)).toEqual([]); expect(captureBlockers({ ...s, items: { ...s.items, [KEYS[id]!]: 0 } }, id, 0.1).length).toBeGreaterThan(0); });
  test('sổ tay dạy đúng món khắc, đúng nghi thức và chiêu riêng', () => { const all = JSON.stringify(treatment(knownAt(id), id)).toLowerCase(); expect(all).toContain(CURE[id]); expect(all).toContain(ITEMS[KEYS[id]!].name.toLowerCase()); expect(all.length).toBeGreaterThan(700); });
  test('gợi ý lúc đánh nhắc cách phá chiêu riêng', () => { const h = (v: object) => fightHint(knownAt(id), id, { ratio: 1, exposed: false, charmed: false, latched: false, ...v } as never, (a) => `[${a}]`) ?? ''; expect(h({ act: ACT[id] })).not.toBe(h({})); expect(h({ act: ACT[id] }).length).toBeGreaterThan(20); });
  test('chiêu, dáng, tiếng kêu và lời mở nghi thức đều đã có', () => { const k = NEW[id - 79]!; expect(ACT_SAY[k].on?.toast).toBeTruthy(); expect(RITE_START[KINDS[id - 79]!]).toBeTruthy(); for (const a of e.attacks.slice(1)) expect(MOVE_MODE[a.id], a.id).toBeTruthy(); });
});
test('bản lưu cũ chưa có món mới vẫn đọc được', () => { const old = JSON.parse(exportSave(newGame())); for (const k of Object.values(KEYS)) delete (old.state ?? old).items[k]; const s = importSave(JSON.stringify(old)); expect(s).toBeTruthy(); for (const k of Object.values(KEYS)) expect(s!.items[k] ?? 0).toBe(0); });

test.each([1.5, 1.9, 2.2, 2.6, 3, 3.4])('dải sương cao %f không có điểm màu hỏng (màu hỏng hiện thành vệt đen)', (h) => {
  const c = mistBand(17, h, 0xffffff, 0.2).geometry.attributes.color!; expect(Array.from(c.array as Float32Array).every(Number.isFinite)).toBe(true);
});
