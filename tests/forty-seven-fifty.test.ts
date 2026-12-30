import { describe, expect, test } from 'vitest';
import { BELL_GAP, BELL_TIME, BODIES, BellRitual } from '../src/core/bellRitual';
import { CombatSim, KINDLE_HITS, type CombatConfig, type CombatEvent, type CombatInput } from '../src/core/combat';
import { GHOSTS, GRAIN_TIME, GrainRitual } from '../src/core/grainRitual';
import { fightHint, treatment } from '../src/core/guide';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { exportSave, importSave } from '../src/core/save';
import { KILLS_NEED, SPRAY_TIME, SprayRitual } from '../src/core/sprayRitual';
import { newGame, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
import { dist, type EnemyDef, type Vec2 } from '../src/core/types';
import { TRUNKS, UNWIND_TIME, UnwindRitual } from '../src/core/unwindRitual';
import { caseById } from '../src/data/cases';
import { ENEMIES } from '../src/data/enemies';
import { RELICS } from '../src/data/relics';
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
const sim = (enemy: EnemyDef, at: Vec2 = { x: 0, z: 1.5 }, more: Partial<CombatConfig> = {}) => new CombatSim({
  stats: statsAt(35), max: statsAt(35), enemy, enemyPos: at, difficulty: 'thuong', angry: false, count: () => 9, rng: () => 0.5, ...more,
});
const run = (s: CombatSim, seconds: number, input: (t: number) => Partial<CombatInput>): CombatEvent[] => {
  const out: CombatEvent[] = [];
  for (let t = 0; t < seconds - 1e-9; t += DT) out.push(...s.step(DT, { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false, ...input(t) }));
  return out;
};
const names = (es: CombatEvent[]) => es.map((e) => e.type as string);
const wake = (s: CombatSim) => { while (!s.telegraph) run(s, DT / 2, () => ({})); return s; };



const one = (more: object): EnemyDef => ({ ...DUMMY, attacks: [{ ...DUMMY.attacks[0]!, telegraph: 1, range: 12, cooldown: 60, ...more }] });

describe('bàn tay gỗ vả từ xa', () => {
  const make = () => wake(sim(one({ pounce: 1.8, slam: true, duongKhi: 22 }), { x: 0, z: 5 }));
  test('đứng trong vòng thì trúng, cây vẫn đứng nguyên chỗ', () => { const s = make(); const seen = names(run(s, 1.1, () => ({}))); expect(seen).toContain('playerHit'); expect(s.enemyPos).toEqual({ x: 0, z: 5 }); expect(s.mark).toBeNull(); });
  test('bước khỏi vòng thì vả hụt, hở sườn', () => { const s = make(); const seen = names(run(s, 1.1, () => ({ playerPos: { x: 2.4, z: 0 } }))); expect(seen).toContain('missed'); expect(seen).toContain('opened'); expect(seen).not.toContain('playerHit'); expect(s.enemyPos).toEqual({ x: 0, z: 5 }); });
  test('đang giơ tay vẫn quất trúng được thân', () => { const s = wake(sim(one({ pounce: 1.8, slam: true, telegraph: 3 }))); expect(names(run(s, 0.6, () => ({ attack: true })))).toContain('enemyHit'); });
  test('cây đôi dùng đúng chiêu này', () => { expect(ENEMIES['thu-tinh'].attacks.find((a) => a.pounce)!.slam).toBe(true); });
});

describe('gai đen xoay quanh bia', () => {
  const make = () => wake(sim(one({ wheel: 5, duongKhi: 12 }), { x: 0, z: 0 }));
  const orbit = (s: CombatSim, dir: number, w: number) => { let a = 0; return () => { a += (s.wheel?.spinning ? dir * w : 0) * DT; return { playerPos: { x: Math.sin(a) * 2.2, z: Math.cos(a) * 2.2 } }; }; };
  test('lúc báo đã biết gai sẽ quay chiều nào, người đứng giữa hai nan', () => {
    const s = make(); expect(s.wheel).not.toBeNull(); expect(s.wheel!.spinning).toBe(false); expect(Math.abs(s.wheel!.dir)).toBe(1);
  });
  test('chạy cùng chiều với gai tới hết thì không trúng, nó hở sườn', () => {
    const s = make(); const seen = names(run(s, 6.3, orbit(s, s.wheel!.dir, 1.3)));
    expect(seen).toContain('wheelOn'); expect(seen).toContain('wheelHeld'); expect(seen).not.toContain('playerHit'); expect(s.exposed).toBeGreaterThan(1); expect(s.wheel).toBeNull();
  });
  test('đứng yên hay chạy ngược chiều thì gai quét trúng, càng ngược càng nhiều', () => {
    const still = make(); const a = names(run(still, 6.3, orbit(still, 0, 0))).filter((n) => n === 'playerHit').length;
    const back = make(); const b = names(run(back, 6.3, orbit(back, -back.wheel!.dir, 3 / 2.2))).filter((n) => n === 'playerHit').length;
    expect(a).toBeGreaterThan(0); expect(b).toBeGreaterThan(a); expect(back.exposed).toBe(0);
  });
  test('đứng ngoài tầm nan thì không sao', () => { const s = make(); expect(names(run(s, 6.3, () => ({ playerPos: { x: 0, z: 9 } })))).not.toContain('playerHit'); });
});

describe('cây tự châm lửa', () => {
  const make = () => { const s = wake(sim(one({ kindle: 4.5, duongKhi: 28 }), { x: 0, z: 1.5 })); run(s, 1.02, () => ({})); return s; };
  test('quất đủ roi thì dập lửa kịp, nó hở sườn', () => {
    const s = make(); expect(s.kindle).not.toBeNull(); const seen = names(run(s, 4.4, () => ({ attack: !!s.kindle })));
    expect(seen.filter((n) => n === 'kindleHit')).toHaveLength(KINDLE_HITS - 1); expect(seen).toContain('kindleOut'); expect(seen).toContain('opened'); expect(seen).not.toContain('playerHit'); expect(s.exposed).toBeGreaterThan(0.5);
  });
  test('để mặc thì lửa bùng, trúng nặng; quất gió thì không tính', () => {
    for (const input of [{}, { attack: true, facing: Math.PI }]) { const s = make(); const seen = names(run(s, 5, () => input)); expect(seen).toContain('blaze'); expect(seen.filter((n) => n === 'playerHit')).toHaveLength(1); expect(s.kindle).toBeNull(); expect(s.exposed).toBe(0); }
  });
});

describe('luồng bệnh khí', () => {
  const make = () => wake(sim(one({ plague: 3.2, duongKhi: 8, tamTri: 3 }), { x: 0, z: 0 }));
  const orbit = (s: CombatSim, w: number, R = 2) => { let a = 0; return () => { if (s.plague?.blowing) a += w * DT; return { playerPos: { x: Math.sin(a) * R, z: Math.cos(a) * R } }; }; };
  test('đứng trước mặt thì trúng nhiều lần', () => {
    const s = make(); const seen = names(run(s, 4.6, orbit(s, 0))); expect(seen).toContain('plagueOn'); expect(seen.filter((n) => n === 'playerHit').length).toBeGreaterThan(3); expect(seen).not.toContain('plagueHeld'); expect(s.exposed).toBe(0);
  });
  test('chạy vòng ra sau lưng trước khi nó thở thì không dính, nó hở sườn', () => {
    const s = make(); let a = 0; const seen = names(run(s, 4.6, () => { if (s.plague) a += 1.5 * DT; return { playerPos: { x: Math.sin(a) * 2, z: Math.cos(a) * 2 } }; }));
    expect(seen).toContain('plagueHeld'); expect(seen).not.toContain('playerHit'); expect(s.exposed).toBeGreaterThan(1);
  });
  test('chạy ngang mà đứng xa thì nó quay kịp', () => {
    const s = make(); let a = 0; const seen = names(run(s, 4.6, () => { if (s.plague) a += (3 / 6) * DT; return { playerPos: { x: Math.sin(a) * 6, z: Math.cos(a) * 6 } }; })); expect(seen).toContain('playerHit');
  });
});

describe('chỉ đỏ buộc chân', () => {
  const make = () => { const s = wake(sim(one({ thread: 4.5, duongKhi: 24 }), { x: 0, z: 3 })); run(s, 1.02, () => ({})); return s; };
  const go = (s: CombatSim, speed: number) => { let p = { x: 0, z: 0 }; return () => { p = s.thread ? speed > 0 ? walk(p, s.enemyPos, 1.3, speed) : { x: 0, z: p.z + speed * DT } : p; return { playerPos: p, facing: yawTo(p, s.enemyPos), attack: dist(p, s.enemyPos) < 1.8 }; }; };
  test('buộc được chân thì nó lùi ra xa, sợi chỉ căng giữa hai bên', () => { const s = make(); expect(s.thread).not.toBeNull(); expect(dist(s.enemyPos, { x: 0, z: 0 })).toBeGreaterThan(4); });
  test('đi thẳng tới mà quất thì nó thả chỉ, hở sườn', () => {
    const s = make(); const seen = names(run(s, 4.4, go(s, 3))); expect(seen).toContain('threadLoose'); expect(seen).not.toContain('playerHit'); expect(seen).not.toContain('threadPull'); expect(seen).toContain('opened'); expect(s.thread).toBeNull();
  });
  test('chạy ra xa thì chỉ thắt, chần chừ hết giờ thì nó siết', () => {
    const away = make(); expect(names(run(away, 2, go(away, -3)))).toContain('threadPull');
    const still = make(); const seen = names(run(still, 5, () => ({}))); expect(seen).toContain('threadShut'); expect(seen.filter((n) => n === 'playerHit')).toHaveLength(1); expect(still.thread).toBeNull();
  });
  test('né đúng lúc thì không bị buộc', () => {
    const s = wake(sim(one({ thread: 4.5 }), { x: 0, z: 3 })); const seen = names(run(s, 1.05, (t) => ({ dodge: t > 0.85 }))); expect(seen).toContain('dodged'); expect(s.thread).toBeNull();
  });
});

test('sang nghi thức hay bị ngắt đòn thì dọn hết đòn mới còn dở', () => {
  for (const [more, key] of [[{ wheel: 5 }, 'wheel'], [{ kindle: 5 }, 'kindle'], [{ plague: 3 }, 'plague'], [{ thread: 4 }, 'thread']] as const) {
    const s = wake(sim(one(more), { x: 0, z: 3 })); run(s, 1.02, () => ({})); expect(s[key], key).not.toBeNull(); s.sweep(); expect(s[key], key).toBeNull();
  }
  for (const [more, key] of [[{ wheel: 5 }, 'wheel'], [{ plague: 3 }, 'plague']] as const) { const s = wake(sim(one(more), { x: 0, z: 3 })); s.bark(3); run(s, 0.05, () => ({})); expect(s[key], key).toBeNull(); }
});

describe('gánh thóc cho ma đói', () => {
  const ghosts: Vec2[] = [{ x: -4, z: -8 }, { x: 0, z: -9 }, { x: 4, z: -8 }, { x: -4.4, z: -4.5 }, { x: 4.4, z: -4.5 }, { x: 0, z: -6 }]; const cart = { x: 0, z: -1 };
  const make = (seed = 3) => new GrainRitual(ghosts, cart, rngFrom(seed));
  const bot = (o: { incense: boolean; speed: number; dodge: boolean }) => {
    let p = { x: 0, z: 0 };
    return (r: GrainRitual): In => {
      if (r.hands && o.dodge && dist(p, r.hands.at) < 1.2) { const d = dist(p, r.hands.at) || 1; p = walk(p, { x: p.x + (p.x - r.hands.at.x + 0.01) / d * 2, z: p.z + (p.z - r.hands.at.z) / d * 2 }, 0, 3); return { player: p }; }
      const near = (state: string) => r.ghosts.filter((g) => g.state === state).sort((a, b) => dist(a.at, p) - dist(b.at, p))[0];
      const hungry = o.incense ? near('hungry') : undefined; const calm = near('calm') ?? (o.incense ? undefined : near('hungry'));
      const to = r.load > 0 ? (calm ?? hungry)?.at : hungry?.at ?? cart; if (!to) return { player: p };
      p = walk(p, to, 0.8, r.load > 0 ? o.speed : 5.5); return { player: p, interact: dist(p, to) < 1.1 && (o.incense || to === cart) };
    };
  };
  test('thắp hương cho bụng xẹp rồi gánh thóc đi từ tốn: sáu ma đói ăn no', () => {
    for (const seed of SEEDS) {
      const r = make(seed); const seen = play(r, GRAIN_TIME + 1, bot({ incense: true, speed: 3, dodge: true }));
      expect(seen.at(-1), `${seed}`).toBe('success'); expect(seen.filter((x) => x === 'ghostFed')).toHaveLength(GHOSTS); expect(r.timeLeft, `${seed}`).toBeGreaterThan(12);
    }
  });
  test('gánh mà chạy thì đổ thóc, đổ mãi thì thua', () => { for (const seed of SEEDS) { const seen = play(make(seed), GRAIN_TIME + 1, bot({ incense: true, speed: 5.5, dodge: true })); expect(seen).toContain('grainSpill'); expect(seen.at(-1), `${seed}`).toBe('fail'); } });
  test('chưa thắp hương thì ma không nuốt nổi thóc', () => { const seen = play(make(), GRAIN_TIME + 1, bot({ incense: false, speed: 3, dodge: true })); expect(seen).toContain('grainUp'); expect(seen).not.toContain('ghostFed'); expect(seen.at(-1)).toBe('fail');
    const r = make(); r.load = 2; const first = r.step(DT, { ...idle, player: ghosts[5]!, interact: true }); expect(first.map((e) => e.type)).toContain('grainChoke'); expect(r.load).toBeGreaterThan(0);
  });
  test('đứng lì trong vòng tay ma thì bị kéo, đang gánh là đổ', () => {
    const r = make(); for (let t = 0; t < 1; t += DT) r.step(DT, { ...idle, player: cart, interact: true }); expect(r.load).toBeGreaterThan(0);
    expect(play(r, 12, () => ({ player: cart }))).toContain('grainSpill');
  });
});

describe('phun thuốc vào hốc cây', () => {
  const trunk = { x: 0, z: -5 }; const holes: Vec2[] = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return { x: Math.sin(a) * 1.9, z: -5 + Math.cos(a) * 1.9 }; });
  const make = (seed = 3) => new SprayRitual(holes, trunk, rngFrom(seed));
  const bot = (o: { pump: boolean; dodge: boolean; aim?: boolean }) => {
    let p = { x: 0, z: -1 };
    return (r: SprayRitual): In => {
      const pump = o.pump && r.pressure < 0.35;
      if (r.palm && o.dodge && dist(p, r.palm.at) < 1.7) { const a = Math.atan2(p.x - trunk.x, p.z - trunk.z) + 0.8; const R = 3; p = walk(p, { x: Math.sin(a) * R, z: -5 + Math.cos(a) * R }); return { player: p, attack: pump }; }
      const n = [...r.worms].sort((a, b) => dist(holes[a.hole]!, p) - dist(holes[b.hole]!, p))[0]; const hole = o.aim === false ? holes[0]! : n ? holes[n.hole]! : null; if (!hole) return { player: p, attack: pump };
      const out = { x: hole.x * 1.5, z: -5 + (hole.z + 5) * 1.5 }; const a = Math.atan2(p.x, p.z + 5); const b = Math.atan2(out.x, out.z + 5); const off = Math.atan2(Math.sin(b - a), Math.cos(b - a));
      const n2 = a + Math.sign(off) * Math.min(Math.abs(off), 0.5); p = walk(p, Math.abs(off) < 0.3 ? out : { x: Math.sin(n2) * 2.9, z: -5 + Math.cos(n2) * 2.9 }, 0, 4.2);
      return { player: p, interact: dist(p, hole) < 1.3, attack: pump };
    };
  };
  test('bơm căng rồi phun đúng hốc có sâu ló, thấy bàn tay thì tránh', () => {
    for (const seed of SEEDS) {
      const r = make(seed); const seen = play(r, SPRAY_TIME + 1, bot({ pump: true, dodge: true }));
      expect(seen.at(-1), `${seed}`).toBe('success'); expect(seen.filter((x) => x === 'wormDead')).toHaveLength(KILLS_NEED); expect(r.timeLeft, `${seed}`).toBeGreaterThan(12);
    }
  });
  test('không bơm thì bình hết hơi, không tránh thì bị vả, phun mãi một hốc thì không kịp', () => {
    for (const seed of SEEDS) {
      const dry = play(make(seed), SPRAY_TIME + 1, bot({ pump: false, dodge: true })); expect(dry).toContain('sprayDry'); expect(dry.at(-1), `${seed}`).toBe('fail');
      expect(play(make(seed), SPRAY_TIME + 1, bot({ pump: true, dodge: false, aim: false })).at(-1), `${seed}`).toBe('fail');
    }
  });
});

describe('rung chuông dắt xác về ngăn', () => {
  const bodies: Vec2[] = [{ x: -1.5, z: -3 }, { x: 1.5, z: -3 }, { x: -2, z: -5 }, { x: 2, z: -5 }, { x: 0, z: -4 }, { x: 0, z: -6.4 }];
  const drawers: Vec2[] = [{ x: -5, z: -8 }, { x: -5, z: -5.5 }, { x: -5, z: -3 }, { x: 5, z: -8 }, { x: 5, z: -5.5 }, { x: 5, z: -3 }];
  const make = (seed = 3) => new BellRitual(bodies, drawers, rngFrom(seed));
  const bot = (o: { every: number; avoid: boolean }) => {
    let p = { x: 0, z: -1 }; let t = 0;
    return (r: BellRitual): In => {
      t += DT; const press = t >= o.every; if (press) t = 0;
      const c = r.clouds.find((x) => dist(x.at, p) < x.radius + 0.3); if (c && o.avoid) { const d = dist(p, c.at) || 1; p = walk(p, { x: p.x + (p.x - c.at.x + 0.01) / d * 3, z: p.z + (p.z - c.at.z) / d * 3 }); return { player: p, interact: press }; }
      const free = r.drawers.filter((d) => !d.full); const crowd = r.bodies.filter((b) => !b.stored); if (!free.length || !crowd.length) return { player: p };
      const mid = { x: crowd.reduce((s, b) => s + b.at.x, 0) / crowd.length, z: crowd.reduce((s, b) => s + b.at.z, 0) / crowd.length };
      const to = free.sort((a, b) => dist(a.at, mid) - dist(b.at, mid))[0]!.at; const lone = crowd.sort((a, b) => dist(a.at, to) - dist(b.at, to))[0]!;
      p = dist(lone.at, p) > 3.6 ? walk(p, lone.at, 1.4) : walk(p, to, 0.15, 1.6); return { player: p, interact: press };
    };
  };
  test('rung đều tay, đi trước dẫn đường: sáu xác vào ngăn', () => {
    for (const seed of SEEDS) {
      const r = make(seed); const seen = play(r, BELL_TIME + 1, bot({ every: BELL_GAP + 0.06, avoid: true }));
      expect(seen.at(-1), `${seed}`).toBe('success'); expect(seen.filter((x) => x === 'bodyIn')).toHaveLength(BODIES); expect(seen).not.toContain('offbeat'); expect(r.timeLeft, `${seed}`).toBeGreaterThan(12);
    }
  });
  test('rung dồn dập thì loạn nhịp, không xác nào nhúc nhích; không rung cũng thua', () => {
    for (const seed of SEEDS) {
      const mash = play(make(seed), BELL_TIME + 1, bot({ every: 0.2, avoid: true })); expect(mash).toContain('offbeat'); expect(mash).not.toContain('bodyIn'); expect(mash.at(-1)).toBe('fail');
      expect(play(make(seed), BELL_TIME + 1, bot({ every: 999, avoid: false })).at(-1)).toBe('fail');
    }
  });
  test('xác vừa nghe chuông thì không ho, bỏ lâu mới ho', () => {
    const r = make(); const seen: string[] = []; for (let t = 0; t < 12; t += DT) seen.push(...r.step(DT, { ...idle, player: { x: 0, z: -4.4 }, interact: Math.floor(t / 1) !== Math.floor((t - DT) / 1) }).map((e) => e.type)); expect(seen).not.toContain('coughWarn');
    const q = make(); expect(play(q, 12, () => ({}))).toContain('coughWarn');
  });
});

describe('gỡ chỉ quấn thân chuối', () => {
  const trunks: Vec2[] = [{ x: -4, z: -8 }, { x: 4, z: -8 }, { x: -4, z: -2.8 }, { x: 4, z: -2.8 }, { x: 0, z: -5.4 }];
  const make = (seed = 3) => new UnwindRitual(trunks, rngFrom(seed));
  const bot = (o: { right: boolean; whip: boolean }) => {
    let p = { x: 0, z: -0.6 };
    return (r: UnwindRitual): In => {
      const g = r.girls.find((x) => x.away <= 0 && dist(x.at, p) < 1.8); if (g && o.whip) return { player: p, facing: yawTo(p, g.at), attack: true };
      const n = r.trunks.filter((t) => !t.free).sort((a, b) => dist(a.at, p) - dist(b.at, p))[0]; if (!n) return { player: p };
      const a = Math.atan2(p.x - n.at.x, p.z - n.at.z) + (o.right ? 1 : -1) * n.dir * 0.5; p = walk(p, { x: n.at.x + Math.sin(a) * 1.4, z: n.at.z + Math.cos(a) * 1.4 }); return { player: p };
    };
  };
  test('đi đúng chiều quanh từng thân, quất tan bóng cô gái: gỡ hết chỉ', () => {
    for (const seed of SEEDS) {
      const r = make(seed); const seen = play(r, UNWIND_TIME + 1, bot({ right: true, whip: true }));
      expect(seen.at(-1), `${seed}`).toBe('success'); expect(seen.filter((x) => x === 'trunkFree')).toHaveLength(TRUNKS); expect(r.timeLeft, `${seed}`).toBeGreaterThan(12);
    }
  });
  test('đi ngược chiều thì chỉ quấn thêm, mặc kệ bóng cô gái thì bị ôm mãi', () => {
    for (const seed of SEEDS) {
      const wrong = play(make(seed), UNWIND_TIME + 1, bot({ right: false, whip: true })); expect(wrong).toContain('woundMore'); expect(wrong).not.toContain('trunkFree'); expect(wrong.at(-1)).toBe('fail');
      const held = play(make(seed), UNWIND_TIME + 1, bot({ right: true, whip: false })); expect(held).toContain('girlHug'); expect(held.at(-1), `${seed}`).toBe('fail');
    }
  });
});

const IDS = [47, 48, 49, 50] as const;
const KEYS = { 47: 'ganh-thoc', 48: 'binh-phun', 49: 'chuong-thi', 50: 'rom-the-than' } as const;
const PRIZES = { 47: 'hac-van-thach', 48: 'trung-sau-do', 49: 'giay-di-am', 50: 'hoa-chuoi-kho' } as const;
const WORDS = { 47: 'chạy cùng chiều', 48: 'dập lửa', 49: 'sau lưng nó', 50: 'chỉ đỏ' } as const;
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
  test('cách trị nói rõ đòn riêng và nghi thức, không mượn lời màn khác', () => {
    const steps = treatment(knownAt(id), id);
    const text = steps.map((x) => `${x.title} ${x.text}`).join(' ').toLowerCase();
    expect(text).toContain(WORDS[id]);
    expect(steps.length).toBeGreaterThan(4);
    for (const w of ['đao cùn', 'lưỡi sắp phóng', 'vảy sắt', 'xương che', 'há miệng', 'nhổ tơ', 'giày', 'gián', 'xà']) expect(text).not.toContain(w);
  });
});
test('lời nhắc trong trận theo đúng tình huống', () => {
  const key = (a: string) => `[${a}]`;
  const base = { ratio: 0.8, exposed: false, ritual: null } as const;
  const hint = (id: number, v: object) => fightHint(knownAt(id), id, { ...base, ...v }, key as never);
  expect(hint(47, { wheel: true })).toContain('cùng chiều');
  expect(hint(47, { broods: 2 })).toContain('ma đói');
  expect(hint(48, { kindle: true })).toContain('[attack]');
  expect(hint(48, { webbed: true })).toContain('trứng');
  expect(hint(49, { plague: true })).toContain('sau lưng');
  expect(hint(50, { thread: true })).toContain('[attack]');
  expect(hint(47, { ritual: 'grainIncense' })).toContain('[interact]');
  expect(hint(47, { ritual: 'grainCarry' })).toContain('thóc');
  expect(hint(48, { ritual: 'sprayPump' })).toContain('[attack]');
  expect(hint(48, { ritual: 'spray' })).toContain('[interact]');
  expect(hint(49, { ritual: 'bell' })).toContain('[interact]');
  expect(hint(50, { ritual: 'unwind' })).toContain('chiều');
  expect(hint(50, { ritual: 'unwindWhip' })).toContain('[attack]');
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
    const c = { x: 0, z: -5 }; const four = [{ x: -4, z: -8 }, { x: 4, z: -8 }, { x: -4, z: -2 }, { x: 4, z: -2 }];
    const f = new CaseFight(() => s, (n) => { s = n; }, {
      caseId: id, stats: statsAt(id), difficulty: 'thuong', lamps: [], enemyPos: { x: 0, z: -5 }, rng: rngFrom(5),
      ...(id === 47 ? { grain: { ghosts: [...four, c, { x: 0, z: -8 }], cart: { x: 0, z: -1 } } } : id === 48 ? { spray: { holes: [...four, ...four], trunk: c } } : id === 49 ? { bell: { bodies: [...four, c, { x: 0, z: -3 }], drawers: [...four, c, { x: 0, z: -8 }] } } : { unwind: { trunks: [...four, c] } }),
    });
    f.combat.satKhi = 1;
    const input: FightInput = { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false, capture: true, interact: false };
    expect(f.step(DT, input).map((e) => e.type)).toContain('ritualStart');
    expect(!!(id === 47 ? f.grain : id === 48 ? f.spray : id === 49 ? f.bell : f.unwind)).toBe(true);
    for (let t = 0; t < 120 && f.phase === 'ritual'; t += DT) f.step(DT, { ...input, capture: false });
    expect(f.phase).toBe('combat'); expect(f.combat.satKhi).toBeGreaterThan(1);
  });
});
test('không con nào trâu hơn một trận bình thường của phần này', () => { for (const id of IDS) expect(ENEMIES[caseById(id).enemy!].satKhi).toBeLessThanOrEqual(1300); });
