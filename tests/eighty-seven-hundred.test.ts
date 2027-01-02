import { describe, expect, test } from 'vitest';
import * as THREE from 'three';
import { ACTS, type ActKind } from '../src/core/acts';
import { DROP, type DropAct, type FingerAct, type PounceAct, type RootsAct, type SteamAct, type StepsAct, type WallsAct } from '../src/core/acts4';
import { type BullsAct, type CoffinAct, type ImpsAct, type QuillsAct, RINGS, type RingsAct, TilesAct, type WebAct } from '../src/core/acts5';
import { CombatSim, type CombatEvent, type CombatInput } from '../src/core/combat';
import { off, yawTo } from '../src/core/geo';
import { type Rite, type RiteInput } from '../src/core/rites';
import { ALLEY_NEED, AlleyRite, CAGE_NEED, CageRite, CARVE_NEED, CarveRite, ELEMENTS_NEED, ElementsRite, FURNACE_NEED, FurnaceRite, MIRRORS_NEED, MirrorsRite, SLEEPER_NEED, SleeperRite } from '../src/core/rites4';
import { BLADES_NEED, BladesRite, CHARMS_NEED, CharmsRite, DOUSE_NEED, DouseRite, INK_NEED, InkRite, NET_NEED, NetRite, SILK_NEED, SilkRite, TABLE_NEED, TableRite } from '../src/core/rites5';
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
const NEW = ['steps', 'drop', 'finger', 'steam', 'pounce', 'roots', 'walls', 'coffin', 'imps', 'rings', 'bulls', 'tiles', 'quills', 'web'] as const satisfies readonly ActKind[];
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
/** Tránh một chỗ nguy hiểm: bước về phía thoáng gần nhất. */
const flee = (p: Vec2, at: Vec2, r: number, ok: (q: Vec2) => boolean = () => true): Vec2 => { if (dist(p, at) > r) return p; const y = dist(p, at) < 0.05 ? face(p, { x: 0, z: -4.9 }) : face(at, p); const q = [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2.1, -2.1, 2.7, 3.1].map((k) => off(at, y + k, r + 0.15)).find((u) => dist(u, keep(u)) < 0.01 && ok(u)) ?? { x: 0, z: -4.9 }; return walk(p, q); };
/** Bước ngang khỏi đường lao, giữ nguyên bên đang đứng. */
const slip = (p: Vec2, from: Vec2, y: number, need: number): Vec2 => { const side = (p.x - from.x) * Math.cos(y) - (p.z - from.z) * Math.sin(y); if (Math.abs(side) > need) return p; const to = (k: number) => off(p, y + k * 1.5708, need + 0.3 - k * side); const fit = (k: number) => dist(to(k), keep(to(k))) < 0.01; let k = Math.abs(side) > 0.05 ? Math.sign(side) : dist(to(1), { x: 0, z: -4.9 }) < dist(to(-1), { x: 0, z: -4.9 }) ? 1 : -1; if (!fit(k) && fit(-k)) k = -k; return walk(p, to(k)); };
/** Người chơi làm đúng bài của từng chiêu. */
const SKILL: Record<(typeof NEW)[number], (s: CombatSim, p: Vec2) => Step> = {
  steps: (s, p) => { const a = s.act as StepsAct | null; return { playerPos: a ? walk(p, a.mark) : p }; },
  drop: (s, p) => { const a = s.act as DropAct | null; if (!a) return { playerPos: p }; if (a.ball) return { playerPos: p, facing: face(p, a.ball), attack: dist(p, a.ball) < 2 }; const m = { x: 0, z: -4.9 }; const q = off(m, face(m, p) + 0.5, 3.6); const near = [...a.falls].sort((u, v) => u.left - v.left).find((f) => dist(f.at, q) < DROP.r && f.left < 0.5); return { playerPos: near ? flee(p, near.at, DROP.r + 0.3) : walk(p, q) }; },
  finger: (s, p) => { const a = s.act as FingerAct | null; return { playerPos: a?.phase === 'lock' ? slip(p, a.from, a.yaw, 0.9) : p }; },
  steam: (s, p) => { const a = s.act as SteamAct | null; if (!a || a.phase === 'gap') return { playerPos: p }; if (a.phase === 'warn') return { playerPos: p }; const y = yawTo(a.cart, a.to); const side = (p.x - a.cart.x) * Math.cos(y) - (p.z - a.cart.z) * Math.sin(y); const q = [1, -1].map((k) => off(p, y + k * 1.57, 1)).filter((u) => dist(u, keep(u)) < 0.01).sort((u, v) => dist(u, { x: 0, z: -4.9 }) - dist(v, { x: 0, z: -4.9 }))[0] ?? p; return { playerPos: Math.abs(side) < 1 ? walk(p, q) : p, facing: face(p, a.cart), attack: dist(p, a.cart) < 2.3 }; },
  pounce: (s, p) => { const a = s.act as PounceAct | null; return a ? { playerPos: p, facing: face(p, a.at), attack: a.phase === 'real' && a.left < 0.35 } : { playerPos: p }; },
  roots: (s, p) => { const a = s.act as RootsAct | null; const q = a?.stems[a.heart]; return q ? { playerPos: dist(p, q) > 1 ? walk(p, q) : p, facing: face(p, q), attack: dist(p, q) < 1.4 } : { playerPos: p }; },
  walls: (s, p) => { const a = s.act as WallsAct | null; return a ? { playerPos: walk(p, a.axis === 'z' ? { x: a.gap, z: p.z } : { x: p.x, z: a.gap }) } : { playerPos: p }; },
  coffin: (s, p) => { const a = s.act as CoffinAct | null; return a ? { playerPos: p, facing: face(p, a.at) } : { playerPos: p }; },
  imps: (s, p) => { const a = s.act as ImpsAct | null; const q = a?.imps[a.real]; return q && a.laughing ? { playerPos: p, facing: face(p, q), attack: true } : { playerPos: p, facing: q ? face(p, q) : 0 }; },
  rings: (s, p) => { const a = s.act as RingsAct | null; return a ? { playerPos: a.gold ? walk(p, a.at) : flee(p, a.at, RINGS.r + 0.3) } : { playerPos: p }; },
  bulls: (s, p) => { const a = s.act as BullsAct | null; if (!a) return { playerPos: p }; const b = a.bull; if (b.phase === 'stuck') return { playerPos: dist(p, b.at) > 1.7 ? walk(p, b.at) : p, facing: face(p, b.at), attack: dist(p, b.at) < 2.2 }; return { playerPos: b.phase === 'aim' ? p : slip(p, b.at, b.yaw, 1.3) }; },
  tiles: (s, p) => { const a = s.act as TilesAct | null; if (!a) return { playerPos: p }; const m = { x: 0, z: -4.9 }; const open = a.face.map((_, i) => i).filter((i) => a.face[i] === a.triple && !a.done[i]); if (!open.length) return { playerPos: p }; const q = [...open].sort((u, v) => dist(a.spots[u]!, p) - dist(a.spots[v]!, p))[0]!; const to = a.spots[q]!; const clear = a.spots.every((c, i) => i === q || a.done[i] || ((): boolean => { const l = dist(p, to); const k = Math.max(0, Math.min(1, ((c.x - p.x) * (to.x - p.x) + (c.z - p.z) * (to.z - p.z)) / (l * l || 1))); return Math.hypot(p.x + (to.x - p.x) * k - c.x, p.z + (to.z - p.z) * k - c.z) > 0.85; })()); return { playerPos: walk(p, clear || dist(p, m) < 0.3 ? to : m) }; },
  quills: (s, p) => { const a = s.act as QuillsAct | null; if (!a) return { playerPos: p }; if (a.safe(p) && (a.phase !== 'hang' || a.quills.every(() => true))) return { playerPos: p }; let best = p; let d = 99; for (let r = 0.3; r < 3.4; r += 0.3) for (let k = 0; k < 16; k++) { const q = off(p, (k * Math.PI) / 8, r); if (dist(q, keep(q)) < 0.01 && a.safe(q) && r < d) { d = r; best = off(p, (k * Math.PI) / 8, r + 0.15); } } return { playerPos: walk(p, best) }; },
  web: (s, p) => { const a = s.act as WebAct | null; if (!a) return { playerPos: p }; const q = a.nodes.filter((_, i) => !a.cut[i]).sort((u, v) => dist(u, p) - dist(v, p))[0]!; const bad = a.drips.find((d) => dist(d.at, p) < 1.35 && d.left < 0.75); return { playerPos: bad ? flee(p, bad.at, 1.4) : dist(p, q) > 1.6 ? walk(p, q) : p, facing: face(p, q), attack: dist(p, q) < 2.1 }; },
};

describe('mười bốn chiêu mới của vụ 87–100', () => {
  test.each(NEW)('%s: đứng ì thì trúng đòn và nó không hở sườn', (act) => { for (const seed of SEEDS) { const r = drill(sim(act, seed), (_, p) => ({ playerPos: p })); expect(r.cues, `seed ${seed}`).toContain('on'); expect(r.types, `seed ${seed}`).toContain('playerHit'); expect(r.types, `seed ${seed}`).not.toContain('opened'); expect(r.cues.at(-1)).toBe('out'); } });
  test.each(NEW)('%s: làm đúng bài thì nó hở sườn mà mình không trúng đòn nào', (act) => { for (const seed of SEEDS) { const r = drill(sim(act, seed), SKILL[act]); expect(r.cues, `seed ${seed}`).toContain('held'); expect(r.types, `seed ${seed}`).toContain('opened'); expect(r.types, `seed ${seed}`).not.toContain('playerHit'); } });
  test('úp quân bài: không quân nào nằm dưới chân tà vật', () => { for (let k = 0; k < 24; k++) for (const seed of [1, 2, 3]) { const foe = off({ x: 0, z: -4.9 }, (k * Math.PI) / 12, 3); const a = new TilesAct({} as never, { player: { x: 0, z: -2 }, foe, arena: ARENA, rng: rngFrom(seed), cue: () => {}, hit: () => {}, aim: () => -1, swing: false, dodging: false } as never); for (const q of a.spots) expect(dist(q, foe)).toBeGreaterThan(1.4); } });
  test.each(['pounce', 'bulls'] as const)('%s: chính tà vật lao, không đẻ thêm con thứ hai, không nhảy cóc', (act) => {
    for (const seed of [1, 2, 3]) { const s = sim(act, seed); let p: Vec2 = { x: 0.4, z: -2.6 }; let was = { ...s.enemyPos }; let far = 0;
      for (let t = 0; t < 26; t += DT) { const i = SKILL[act](s, p); if (i.playerPos) p = i.playerPos; s.step(DT, { playerPos: p, facing: 0, attack: false, dodge: false, ...i }); const a = s.act as PounceAct | BullsAct | null; if (a) { const at = 'bull' in a ? a.bull.at : a.at; expect(dist(at, s.enemyPos)).toBeLessThan(0.01); } const d = dist(was, s.enemyPos); if (d > 9 * DT) throw new Error('nhảy cóc ' + d); far += d; was = { ...s.enemyPos }; }
      expect(far).toBeGreaterThan(2); }
  });
  test('năm con quỷ: game không ngắm hộ vào con thật', () => { const s = sim('imps'); for (let t = 0; t < 5 && !s.act; t += DT) s.step(DT, { playerPos: { x: 0.4, z: -2.6 }, facing: 0, attack: false, dodge: false }); expect(s.act?.kind).toBe('imps'); expect(s.act!.prey({ x: 0.4, z: -2.6 })).toBe(false); });
  test('choáng thì chiêu tan', () => { for (const act of NEW) { const s = sim(act); const i = { playerPos: { x: 0, z: -2 }, facing: 0, attack: false, dodge: false }; for (let k = 0; k < 400 && !s.act; k++) s.step(DT, i); expect(s.act?.kind).toBe(act); s.stun = 1; s.step(DT, i); expect(s.act).toBeNull(); } });
  test('hình của chiêu nào cũng dựng được và vẽ được suốt chiêu', () => { for (const act of NEW) { const fx = new ActFx(); const s = sim(act, 3); fx.prime(one(act).attacks); let p: Vec2 = { x: 0, z: -2 }; for (let i = 0; i < 1500; i++) { const c = SKILL[act](s, p); if (c.playerPos) p = c.playerPos; s.step(DT, { playerPos: p, facing: 0, attack: false, dodge: false, ...c }); fx.show(s.act, p, DT); } let n = 0; fx.object.traverse((o) => { if ((o as THREE.Mesh).isMesh) { n++; expect([o.position.x, o.position.y, o.position.z, o.scale.x, o.rotation.y].every(Number.isFinite), act).toBe(true); } }); expect(n, act).toBeGreaterThan(2); expect(ACTS[act]).toBeTypeOf('function'); } });
});

function play<R extends Rite>(r: R, bot: (r: R, p: Vec2) => Partial<RiteInput>, from: Vec2 = { x: 0, z: -4 }, fx?: RiteFx): { end: string; cues: string[]; t: number } {
  let p = from; const cues: string[] = [];
  for (let t = 0; t < 200; t += DT) { const i = bot(r, p); if (i.player) p = i.player; for (const e of r.step(DT, { player: p, facing: 0, interact: false, attack: false, ...i })) { if (e.type === 'rite') cues.push(e.cue); else return { end: e.type, cues, t }; } fx?.show(r, p, 0, DT); r.prompt(p); r.status(); }
  return { end: 'treo', cues, t: 200 };
}
const good = (r: { cues: string[] }) => r.cues.filter((c) => c === 'good').length;
const BOX = { minX: -5.2, maxX: 5.2, minZ: -9.2, maxZ: -0.2 };
const HUB = { x: 0, z: -4.9 };
const near = (p: Vec2, l: Vec2[]) => [...l].sort((a, b) => dist(a, p) - dist(b, p))[0]!;
const ring = (n: number, r: number, y = 0) => Array.from({ length: n }, (_, i) => off(HUB, y + (i * Math.PI * 2) / n, r));
const LOOP = [{ x: -4, z: -8.6 }, { x: 4, z: -8.6 }, { x: 4, z: -1.4 }, { x: -4, z: -1.4 }];
const WAY = [{ x: 0, z: -8.6 }, { x: -3, z: -6.4 }, { x: 3, z: -3.6 }, { x: 0.4, z: -0.4 }];
const FIRES = [-9, -6.6, -4.2, -1.8].flatMap((z) => [{ x: -4.6, z }, { x: 4.6, z }]);
const GRID = [-3.6, 0, 3.6].flatMap((x) => [-8.4, -5, -1.6].map((z) => ({ x, z })));
const make = {
  mirrors: (s = 1) => new MirrorsRite(ring(6, 4.3), { x: 0, z: -9 }, BOX, rngFrom(s)), cage: () => new CageRite(ring(5, 2.2)), elements: (s = 1) => new ElementsRite(ring(5, 4), HUB, rngFrom(s)), alley: () => new AlleyRite(LOOP),
  sleeper: (s = 1) => new SleeperRite(WAY, { x: -4.6, z: -8.6 }, rngFrom(s)), furnace: (s = 1) => new FurnaceRite(HUB, rngFrom(s)), carve: (s = 1) => new CarveRite(HUB, rngFrom(s)),
  douse: () => new DouseRite(FIRES, [{ x: 0, z: -8 }, { x: 0, z: -2 }]), charms: (s = 1) => new CharmsRite(ring(5, 3.4), rngFrom(s)), ink: (s = 1) => new InkRite(HUB, [{ x: -4.4, z: -8.4 }, { x: 4.4, z: -8.4 }, { x: 4.4, z: -1.4 }, { x: -4.4, z: -1.4 }], rngFrom(s)),
  blades: (s = 1) => new BladesRite(GRID, rngFrom(s)), table: (s = 1) => new TableRite(ring(4, 1.9), rngFrom(s)), net: (s = 1) => new NetRite([...ring(5, 3.9), HUB], rngFrom(s)), silk: () => new SilkRite(HUB, 3.9, BOX),
};
/** Đi vòng quanh giữa sân, không băng ngang. */
const around = (p: Vec2, q: Vec2, r: number, dir = 0): Vec2 => { const y = face(HUB, p); const d = Math.atan2(Math.sin(face(HUB, q) - y), Math.cos(face(HUB, q) - y)); if (Math.abs(d) < 0.25) return walk(p, q); return walk(p, off(HUB, y + (dir || Math.sign(d)) * 0.35, r)); };
const BOT = {
  mirrors: (r: MirrorsRite, p: Vec2) => { const q = r.mirrors[r.real]!; if (dist(p, q) < 1) return { player: p, interact: true }; const turnTo = (u: Vec2) => Math.atan2(Math.sin(face(HUB, u) - face(HUB, p)), Math.cos(face(HUB, u) - face(HUB, p))); const s = turnTo(r.shoes); const d = turnTo(q); const block = dist(HUB, r.shoes) > 1.5 && Math.sign(s) === Math.sign(d) && Math.abs(s) < Math.abs(d) + 0.3; return { player: around(p, q, 3.7, block ? -Math.sign(d) : Math.sign(d)) }; },
  cage: (r: CageRite, p: Vec2) => { const q = near(p, r.bolts.filter((_, i) => r.pulled[i]! < 1)); return dist(p, q) > 0.9 ? { player: walk(p, q) } : { player: p, interact: r.phase === 'open' }; },
  elements: (r: ElementsRite, p: Vec2) => { if (r.bolt && dist(r.bolt.at, p) < 1.3) return { player: walk(p, off(r.bolt.at, dist(p, r.bolt.at) < 0.05 ? face(p, HUB) + 1.57 : face(r.bolt.at, p), 2)) }; if (r.held >= 0) return { player: walk(p, r.ring) }; const q = r.stands[r.lie.indexOf(r.want)]!; return { player: walk(p, q), interact: dist(p, q) < 0.7 }; },
  alley: (r: AlleyRite, p: Vec2) => { const d = dist(p, r.cart); return { player: d > 2.3 ? walk(p, r.cart, 4) : d < 1.7 ? walk(p, off(r.cart, face(r.cart, p), 2.1)) : p }; },
  sleeper: (r: SleeperRite, p: Vec2) => { if (r.phase !== 'snore' || r.clock < 0.15) return { player: p }; return { player: dist(p, r.friend) > 1.6 ? walk(p, r.friend) : p, interact: dist(p, r.friend) < 2.3 }; },
  furnace: (r: FurnaceRite, p: Vec2) => { const q = r.cracks[r.lit]!; const y = face(HUB, q); const spot = off(HUB, y, 3.2); const g = r.gap(spot); const here = Math.abs(Math.atan2(Math.sin(face(HUB, p) - y), Math.cos(face(HUB, p) - y))) < 0.2; const good = g > 0.5 || g < -0.45; if (here && dist(p, q) < 0.98 && good) return { player: p, interact: true }; if (here && (g > 1.1 || g < -0.45)) return { player: walk(p, spot) }; const mine = face(HUB, p); if (dist(p, HUB) < 4.7) return { player: walk(p, off(HUB, mine, 4.9)) }; const d = Math.atan2(Math.sin(y - mine), Math.cos(y - mine)); return { player: walk(p, off(HUB, mine + Math.sign(d) * Math.min(Math.abs(d), 0.3), 4.95)) }; },
  carve: (r: CarveRite, p: Vec2) => { const q = r.sides[r.swell]; if (!q) return { player: p }; return dist(p, q) > 1.2 ? { player: around(p, off(HUB, face(HUB, q), 2.8), 2.8) } : { player: p, attack: true }; },
  douse: (r: DouseRite, p: Vec2) => { if (r.burst && dist(r.burst.at, p) < 1.3) return { player: walk(p, off(r.burst.at, dist(p, r.burst.at) < 0.05 ? face(p, HUB) : face(r.burst.at, p), 2)) }; const q = r.full ? near(p, r.fires.filter((_, i) => !r.out4[i])) : near(p, r.jars); return dist(p, q) > 1 ? { player: walk(p, q) } : { player: p, interact: true }; },
  charms: (r: CharmsRite, p: Vec2) => { const bad = (i: number) => r.guard.includes(i) || (r.jumping && r.next.includes(i)) || (r.left < 1.6 && r.next.includes(i)); const free = r.charms.filter((_, i) => !r.torn[i] && !bad(i)); const i = r.charms.findIndex((q) => dist(q, p) < 1.05); if (i >= 0 && !r.torn[i] && !r.guard.includes(i) && !(r.next.includes(i) && r.left < 0.25)) return { player: p, interact: true }; if (!free.length) return { player: walk(p, HUB) }; const q = near(p, free); return { player: around(p, q, 1.6) }; },
  ink: (r: InkRite, p: Vec2) => { if (r.wiped >= 0) return { player: walk(p, r.tip(r.wiped), 3), interact: true }; const q = r.tip(r.worst()); return { player: walk(p, q), interact: dist(p, q) < 1 }; },
  blades: (r: BladesRite, p: Vec2) => { const open = r.blades.map((_, i) => i).filter((i) => !r.out4[i]); const at = r.near(p); if (at >= 0 && (r.coolFor(at) > 1 - r.work || (r.work > 0 && r.coolFor(at) > 0.95 - r.work))) return { player: p, interact: true }; const ready = open.filter((i) => r.coolFor(i) > 1 + dist(p, r.blades[i]!) / 5); const q = ready.length ? near(p, ready.map((i) => r.blades[i]!)) : near(p, open.map((i) => r.blades[i]!)); return { player: dist(p, q) > 0.6 ? walk(p, q) : p }; },
  table: (r: TableRite, p: Vec2) => { if (r.call < 0) return { player: p }; if (r.red) return { player: walk(p, off(HUB, face(HUB, p), 4)) }; const q = r.seats[r.call]!; return dist(p, q) > 0.9 ? { player: around(p, q, 2.2) } : { player: p, interact: true }; },
  net: (r: NetRite, p: Vec2) => { if (r.flying > 0) return { player: p }; const d = dist(p, r.bird); return d <= 1.2 ? { player: p, interact: true } : { player: walk(p, r.bird, d > NetRite.hear + 0.25 ? 5 : 3) }; },
  silk: (r: SilkRite, p: Vec2) => { if (r.drip && dist(r.drip.at, p) < 1.25) return { player: walk(p, off(r.drip.at, dist(p, r.drip.at) < 0.05 ? face(p, HUB) : face(r.drip.at, p), 1.9)) }; const q = r.ends[r.next(p)]!; return dist(p, q) > 0.8 ? { player: walk(p, q) } : { player: p, interact: true }; },
};
const NEED = { mirrors: MIRRORS_NEED, cage: CAGE_NEED, elements: ELEMENTS_NEED, alley: ALLEY_NEED, sleeper: SLEEPER_NEED, furnace: FURNACE_NEED, carve: CARVE_NEED, douse: DOUSE_NEED, charms: CHARMS_NEED, ink: INK_NEED, blades: BLADES_NEED, table: TABLE_NEED, net: NET_NEED, silk: SILK_NEED };

type Kind = keyof typeof NEED;
const KINDS = Object.keys(NEED) as Kind[];

describe('mười bốn nghi thức mới của vụ 87–100', () => {
  test.each(KINDS)('%s: làm đúng thì xong', (k) => { for (const s of SEEDS) { const r = play(make[k](s) as Rite, BOT[k] as never); expect(r.end, `seed ${s} ${r.cues.join()}`).toBe('success'); expect(good(r)).toBeGreaterThanOrEqual(NEED[k]); expect(r.cues, `seed ${s}`).not.toContain('bad'); } });
  test.each(KINDS)('%s: đứng yên thì hỏng', (k) => { for (const s of SEEDS) expect(play(make[k](s) as Rite, (_, p) => ({ player: p })).end).toBe('fail'); });
  test.each(KINDS)('%s: nhấn bừa liên tục tại chỗ cũng hỏng', (k) => { let n = 0; for (const s of SEEDS.slice(0, 5)) expect(play(make[k](s) as Rite, (_, p) => ({ player: p, interact: true, attack: n++ % 12 === 0 }), { x: 0, z: -3.2 }).end, `seed ${s}`).toBe('fail'); });
  test.each(KINDS)('%s: hình dựng được, vẽ suốt nghi thức không lỗi', (k) => { const fx = new RiteFx(make[k](4) as Rite); play(make[k](4) as Rite, BOT[k] as never, { x: 0, z: -4 }, fx); let n = 0; fx.object.traverse((o) => { if ((o as THREE.Mesh).isMesh) { n++; expect([o.position.x, o.position.y, o.position.z, o.scale.x, o.scale.y, o.rotation.y].every(Number.isFinite), o.name).toBe(true); } }); expect(n).toBeGreaterThan(3); });
  test('ngũ hành: đặt sai thứ tự tương sinh thì hỏng một lượt', () => { const r = make.elements(3); const q = r.stands[r.lie.indexOf((r.want + 2) % 5)]!; r.step(DT, { player: q, facing: 0, interact: true, attack: false }); expect(r.held).toBe((r.want + 2) % 5); r.step(DT, { player: r.ring, facing: 0, interact: false, attack: false }); expect(r.lives).toBe(2); expect(r.placed).toHaveLength(0); });
  test('bùa quỷ: lúc nào cũng còn ít nhất một lá nguyên không quỷ canh', () => { for (const s of SEEDS) { const r = make.charms(s); for (let i = 0; i < 2400; i++) { r.step(DT, { player: { x: 0, z: 0.4 }, facing: 0, interact: false, attack: false }); expect(r.charms.some((_, k) => !r.torn[k] && !r.guard.includes(k))).toBe(true); } } });
  test('chim sẻ: đi bộ lại gần thì nó đậu yên, chạy thì nó bay', () => { const go = (v: number) => { const r = make.net(2); let p = { x: 0, z: 0.5 }; let slip = false; for (let t = 0; t < 2.5 && !slip; t += DT) { p = walk(p, r.bird, v); slip = r.step(DT, { player: p, facing: 0, interact: false, attack: false }).some((e) => e.type === 'rite' && e.cue === 'slip'); } return slip; }; expect(go(5.5)).toBe(true); expect(go(3)).toBe(false); });
  test('tơ bát quái: đốt lệch cặp thì hỏng một lượt, đúng cặp thì đứt cả hai', () => { const hold = (r: SilkRite, i: number) => { for (let k = 0; k < 32; k++) r.step(DT, { player: r.ends[i]!, facing: 0, interact: true, attack: false }); r.step(DT, { player: HUB, facing: 0, interact: false, attack: false }); }; const a = make.silk(); hold(a, 1); hold(a, 2); expect(a.lives).toBe(2); const b = make.silk(); hold(b, 1); hold(b, 5); expect(b.count).toBe(1); expect(b.lives).toBe(3); });
  test('quân phát đỏ: đứng xa bàn thì không mất lượt', () => { for (const s of SEEDS) { const r = make.table(s); let red = 0; for (let i = 0; i < 2400 && r.lives === 3; i++) { r.step(DT, { player: { x: 0, z: 0.4 }, facing: 0, interact: false, attack: false }); if (r.red) red++; } expect(red === 0 || r.lives >= 2).toBe(true); } });
});

const IDS = [87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100] as const;
const KEYS: Record<number, ItemId> = { 87: 'den-soi-bong', 88: 'cong-sat-cu', 89: 'ngu-hanh-phu', 90: 'den-bao', 91: 'day-dai-diu', 92: 'kim-theu-cu', 93: 'dao-tre-got', 94: 'gao-nuoc-am', 95: 'giay-de-dong', 96: 'khan-lau-muc', 97: 'gang-da-trau', 98: 'quan-bach-ban', 99: 'luoi-bat-am', 100: 'am-hoa-phu' };
const CURE: Record<number, string> = { 87: 'lông gà', 88: 'nến', 89: 'gạo nếp', 90: 'nến', 91: 'phi đao', 92: 'phi đao', 93: 'gỗ táo', 94: 'lông gà', 95: 'nến', 96: 'gỗ táo', 97: 'phi đao', 98: 'lông gà', 99: 'lông gà', 100: 'phi đao' };
const ACT: Record<number, string> = Object.fromEntries(NEW.map((a, i) => [87 + i, a]));
const knownAt = (id: number): GameState => { const s = newGame(); return { ...s, tuVi: 1e6, items: { ...s.items, ...Object.fromEntries(Object.values(KEYS).map((k) => [k, 1])) }, cases: { ...s.cases, [id]: { clues: caseById(id).clues.map((c) => c.id), identified: true, wrong: false, cluesAtLastGuess: 5, cleared: false } } } as GameState; };
describe.each(IDS)('dữ liệu vụ %i', (id) => {
  const c = CASES.find((q) => q.id === id)!; const e = ENEMIES[c?.enemy as never] as EnemyDef;
  test('đủ manh mối, đúng hệ, đúng chìa khóa, có di vật', () => { expect(c.clues).toHaveLength(5); expect(c.key?.item).toBe(KEYS[id]); expect(e.he).toBe(c.he); expect(RELICS[c.reward.relic!]).toBeTruthy(); expect(c.level).toBe(id); expect(c.clues.at(-1)!.text.toLowerCase()).toContain(HE_LIST.find((h) => h.id === c.he)!.name.toLowerCase()); });
  test('ba chiêu, một chiêu riêng của vụ, không trâu quá', () => { expect(e.attacks).toHaveLength(3); expect(e.attacks.map((a) => a.act).filter(Boolean)).toEqual([ACT[id]]); expect(e.satKhi).toBeLessThanOrEqual(1300); });
  test('thiếu món nghi thức thì chưa thu phục được', () => { const s = knownAt(id); expect(captureBlockers(s, id, 0.1)).toEqual([]); expect(captureBlockers({ ...s, items: { ...s.items, [KEYS[id]!]: 0 } }, id, 0.1).length).toBeGreaterThan(0); });
  test('sổ tay dạy đúng món khắc, đúng nghi thức và chiêu riêng', () => { const all = JSON.stringify(treatment(knownAt(id), id)).toLowerCase(); expect(all).toContain(CURE[id]); expect(all).toContain(ITEMS[KEYS[id]!].name.toLowerCase()); expect(all.length).toBeGreaterThan(700); });
  test('gợi ý lúc đánh nhắc cách phá chiêu riêng', () => { const h = (v: object) => fightHint(knownAt(id), id, { ratio: 1, exposed: false, charmed: false, latched: false, ...v } as never, (a) => `[${a}]`) ?? ''; expect(h({ act: ACT[id] })).not.toBe(h({})); expect(h({ act: ACT[id] }).length).toBeGreaterThan(20); });
  test('chiêu, dáng, tiếng kêu và lời mở nghi thức đều đã có', () => { const k = NEW[id - 87]!; expect(ACT_SAY[k].on?.toast).toBeTruthy(); expect(RITE_START[KINDS[id - 87]!]).toBeTruthy(); for (const a of e.attacks.slice(1)) expect(MOVE_MODE[a.id], a.id).toBeTruthy(); });
});
test('bản lưu cũ chưa có món mới vẫn đọc được', () => { const old = JSON.parse(exportSave(newGame())); for (const k of Object.values(KEYS)) delete (old.state ?? old).items[k]; const s = importSave(JSON.stringify(old)); expect(s).toBeTruthy(); for (const k of Object.values(KEYS)) expect(s!.items[k] ?? 0).toBe(0); });
