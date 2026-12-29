import gameSource from '../src/game/Game.ts?raw';
import { describe, expect, test } from 'vitest';
import { CombatSim, type CombatConfig, type CombatEvent, type CombatInput } from '../src/core/combat';
import { fightHint, treatment } from '../src/core/guide';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { BUCKETS_NEED, MARBLE_TIME, MarbleRitual } from '../src/core/marbleRitual';
import { ROOTS_NEED, ROOT_TIME, RootRitual } from '../src/core/rootRitual';
import { exportSave, importSave } from '../src/core/save';
import { newGame, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
import { TRAIL_TIME, TrailRitual, EYE_LAG } from '../src/core/trailRitual';
import { TRUNK_TIME, TrunkRitual } from '../src/core/trunkRitual';
import { dist, type EnemyDef, type Vec2 } from '../src/core/types';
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
const hits = (es: CombatEvent[]) => es.flatMap((e) => (e.type === 'enemyHit' ? [e.amount] : []));
const names = (es: CombatEvent[]) => es.map((e) => e.type as string);
const wake = (s: CombatSim) => { while (!s.telegraph) run(s, DT / 2, () => ({})); return s; };



const one = (more: object): EnemyDef => ({ ...DUMMY, attacks: [{ ...DUMMY.attacks[0]!, telegraph: 1, range: 12, cooldown: 60, ...more }] });

describe('viện trưởng đánh theo tiếng động', () => {
  const make = () => wake(sim(one({ hark: 1.7 }), { x: 0, z: 6 }));
  const go = (speed: number) => (t: number) => ({ playerPos: { x: speed * t, z: 0 } });
  test('đi bộ khỏi chỗ vừa ồn thì nó đánh vào chỗ trống, hở sườn', () => {
    const s = make();
    const seen = names(run(s, 1.05, go(3)));
    expect(seen).not.toContain('playerHit');
    expect(seen).toContain('opened');
    expect(s.exposed).toBeGreaterThan(2);
    expect(dist(s.enemyPos, { x: 0, z: 0 })).toBeLessThan(1.5);
  });
  test('chạy, quất roi, hay đứng yên tại chỗ đã ồn thì trúng', () => {
    expect(names(run(make(), 1.05, go(5.5)))).toContain('playerHit');
    expect(names(run(make(), 1.05, () => ({})))).toContain('playerHit');
    expect(names(run(make(), 1.05, (t) => ({ ...go(3)(t), attack: t > 0.8 })))).toContain('playerHit');
  });
  test('chỗ nó nghe thấy đứng yên khi mình đi nhẹ, bám theo khi mình chạy', () => {
    const a = make(); run(a, 0.5, go(3)); expect(a.heard!.x).toBeLessThan(0.1);
    const b = make(); run(b, 0.5, go(5.5)); expect(b.heard!.x).toBeGreaterThan(2);
  });
});

describe('dấu chân máu đạp theo gót', () => {
  const make = (at: Vec2 = { x: 0, z: 6 }) => { const s = wake(sim(one({ trace: 6, pinch: 1.5 }), at)); run(s, 1.02, () => ({})); return s; };
  test('đứng lại thì bị đạp trúng gót', () => {
    const s = make();
    expect(s.tread).not.toBeNull();
    const seen = names(run(s, 2.5, () => ({})));
    expect(seen.filter((n) => n === 'playerHit')).toHaveLength(1);
    expect(s.tread).toBeNull();
  });
  test('cứ đi thẳng thì dấu chân đi đúng đường mình vừa đi mà không kịp', () => {
    const s = make();
    const seen = names(run(s, 6.2, (t) => ({ playerPos: { x: t * 3, z: 0 } })));
    expect(seen).not.toContain('playerHit');
    expect(seen).toContain('treadGone');
  });
  test('đi vòng sát chủ nó thì dấu chân giẫm lên chính nó, hở sườn', () => {
    const s = make({ x: 0, z: 1.4 });
    const seen = names(run(s, 4, (t) => ({ playerPos: { x: Math.sin(t * 2) * 1.3, z: 1.4 - Math.cos(t * 2) * 1.4 } })));
    expect(seen).toContain('backfired');
    expect(seen).not.toContain('playerHit');
    expect(names(run(make({ x: 0, z: 6 }), 4, (t) => ({ playerPos: { x: t * 3, z: 0 } })))).not.toContain('backfired');
  });
  test('đang điều khiển dấu chân thì nó đứng yên một chỗ', () => {
    const s = make(); const at = { ...s.enemyPos };
    run(s, 2, (t) => ({ playerPos: { x: t * 3, z: 0 } }));
    expect(dist(at, s.enemyPos)).toBeLessThan(0.01);
  });
});

describe('mặt cười của hỉ thần', () => {
  const make = () => wake(sim(one({ stare: true, pinch: 2, tamTri: 16 }), { x: 0, z: 5 }));
  test('đang nhìn nó thì khuỵu gối, né cũng không thoát', () => {
    const s = make();
    const seen = names(run(s, 1.05, (t) => ({ facing: 0, dodge: t > 0.85 })));
    expect(seen).toContain('playerHit'); expect(seen).toContain('knelt');
    expect(s.pinched).toBeGreaterThan(1);
  });
  test('quay lưng lại thì không sao, nó cười hụt nên hở sườn', () => {
    const s = make();
    const seen = names(run(s, 1.05, () => ({ facing: Math.PI })));
    expect(seen).toContain('averted'); expect(seen).not.toContain('playerHit');
    expect(s.exposed).toBeGreaterThan(2);
  });
});

describe('nước dưa làm ngứa', () => {
  const make = (more: Partial<CombatConfig> = {}) => { const s = wake(sim(one({ itch: 8 }), { x: 0, z: 1.5 }, more)); run(s, 1.02, () => ({})); return s; };
  test('đang ngứa mà vung roi là gãi: mất dương khí, ngứa lâu thêm, roi yếu', () => {
    const s = make();
    expect(s.itch).toBeGreaterThan(7);
    const was = s.stats.duongKhi; const left = s.itch;
    const seen = run(s, 0.05, () => ({ attack: true }));
    expect(names(seen)).toContain('scratched');
    expect(s.stats.duongKhi).toBeLessThan(was - 3); expect(s.itch).toBeGreaterThan(left);
    expect(hits(seen)[0]!).toBeLessThan(hits(run(sim({ ...DUMMY, attacks: [] }), 0.05, () => ({ attack: true })))[0]!);
  });
  test('không gãi thì tự hết', () => { const s = make(); expect(names(run(s, 8.2, () => ({})))).toContain('itchGone'); expect(s.itch).toBe(0); });
  test('tới vại nước ngải thì rửa sạch ngay, rửa xong vại phải chờ mới dùng lại được', () => {
    const s = make({ wash: [{ x: 3, z: 0 }] });
    expect(names(run(s, 0.05, () => ({ playerPos: { x: 2.4, z: 0 } })))).toContain('washed');
    expect(s.itch).toBe(0); expect(s.basins[0]!.rest).toBeGreaterThan(5);
    s.itch = 5; run(s, 0.05, () => ({ playerPos: { x: 2.4, z: 0 } })); expect(s.itch).toBeGreaterThan(4);
  });
});

test('sang nghi thức thì dọn hết đòn mới còn dở', () => {
  const s = wake(sim(one({ trace: 6 }), { x: 0, z: 6 })); run(s, 1.02, () => ({})); s.itch = 4;
  s.sweep();
  expect(s.tread).toBeNull(); expect(s.heard).toBeNull(); expect(s.itch).toBe(0);
});

describe('ném bi dụ viện trưởng vào dưới xô thép', () => {
  const buckets = [{ x: -3.4, z: -3.4 }, { x: 3.4, z: -4.6 }, { x: -1.2, z: -8 }]; const box = { minX: -5.6, maxX: 5.6, minZ: -9.8, maxZ: 0.4 };
  const make = (seed = 3) => new MarbleRitual(buckets, { x: 0, z: -6 }, box, rngFrom(seed));
  const bot = (o: { lure: boolean; wait: boolean; quiet: boolean }) => {
    let p = { x: 0, z: -1 }; let thrown = 0;
    return (r: MarbleRitual): In => {
      thrown = Math.max(0, thrown - DT);
      if (!o.quiet) { const a = performanceless(r.timeLeft); p = walk(p, a, 0, 5.5); return { player: p }; }
      const n = r.buckets.map((b, i) => ({ b, i })).filter(({ b }) => b.up).sort((a, b) => dist(a.b.at, r.pos) - dist(b.b.at, r.pos))[0];
      if (!n) return { player: p };
      const to = n.b.at; const d = dist(p, to);
      if (dist(p, r.pos) < 2) { const k = dist(p, r.pos) || 1; p = walk(p, { x: Math.max(-5.4, Math.min(5.4, p.x + (p.x - r.pos.x) / k)), z: Math.max(-9.6, Math.min(0.2, p.z + (p.z - r.pos.z) / k)) }); }
      else if (d > 3.4) p = walk(p, to, 3.2);
      const facing = yawTo(p, to);
      if (o.lure && thrown <= 0 && d < 4 && !r.marble) { thrown = 2.4; return { player: p, facing, interact: true }; }
      return { player: p, facing, attack: o.wait ? dist(r.pos, to) < 0.6 : d < 4 };
    };
  };
  const performanceless = (t: number): Vec2 => ({ x: Math.sin(t) * 4, z: -5 + Math.cos(t) * 4 });
  test('đi nhẹ, ném bi, chờ nó vào đúng dưới xô mới thả: đủ ba lần', () => {
    for (const seed of SEEDS) {
      const r = make(seed); const seen = play(r, MARBLE_TIME + 1, bot({ lure: true, wait: true, quiet: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'bucketHit')).toHaveLength(BUCKETS_NEED);
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('mới vào nghi thức ông ta còn đứng ngơ một nhịp, kịp bước ra xa', () => {
    const r = make(); expect(play(r, 1.4, () => ({ player: { x: 0, z: -5.2 } }))).not.toContain('rulerHit');
    expect(play(r, 1.5, () => ({ player: { x: 0, z: -5.2 } }))).toContain('rulerHit');
  });
  test('thả xô bừa, hay chạy ầm ầm khắp phòng đều thua', () => {
    for (const seed of SEEDS) {
      expect(play(make(seed), MARBLE_TIME + 1, bot({ lure: false, wait: true, quiet: false })).at(-1), `${seed}`).toBe('fail');
      expect(play(make(seed), MARBLE_TIME + 1, bot({ lure: true, wait: false, quiet: true })), `${seed}`).toContain('bucketMiss');
    }
  });
  test('bi rơi tới đâu nó quay sang đó; bi ngắm về phía xô thì lăn đúng vào dưới xô', () => {
    const r = make(); const p = { x: -3.4, z: -0.4 };
    const es = r.step(DT, { ...idle, player: p, facing: yawTo(p, buckets[0]!) + 0.15, interact: true });
    const e = es.find((x) => x.type === 'marbleThrown'); expect(e && 'at' in e && dist(e.at, buckets[0]!)).toBeLessThan(0.01);
    const was = dist(r.pos, buckets[0]!); for (let t = 0; t < 2.8; t += DT) r.step(DT, { ...idle, player: p }); expect(dist(r.pos, buckets[0]!)).toBeLessThan(was - 1);
  });
});

describe('dắt dấu chân máu đi phá trận nhãn', () => {
  const eyes = [{ x: -3.8, z: -2.4 }, { x: 3.8, z: -2.4 }, { x: 4, z: -7.6 }, { x: 0, z: -5 }, { x: -4, z: -7.6 }];
  const make = (seed = 3) => new TrailRitual(eyes, rngFrom(seed));
  // Đi vòng số không quanh sân, băng qua trận nhãn lúc nó sắp mở
  const loop: Vec2[] = [eyes[0]!, eyes[1]!, eyes[2]!, { x: 1.6, z: -8.4 }, eyes[3]!, { x: -1.2, z: -5.6 }, eyes[4]!, { x: -4.9, z: -5 }];
  test('đi không ngừng, băng qua trận nhãn đang mở: dấu chân giẫm vỡ đủ năm', () => {
    for (const seed of SEEDS) {
      let p = { x: -4.6, z: -1.2 }; let n = 0;
      const r = make(seed);
      const seen = play(r, TRAIL_TIME + 1, () => { if (dist(p, loop[n]!) < 0.15) n = (n + 1) % loop.length; p = walk(p, loop[n]!); return { player: p }; });
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'eyeBroken')).toHaveLength(5);
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('đứng yên, quay đầu đi ngược, hay tránh trận nhãn đều thua', () => {
    expect(play(make(), TRAIL_TIME + 1, () => ({ player: { x: 0, z: -2 } })).at(-1)).toBe('fail');
    let t = 0; expect(play(make(), TRAIL_TIME + 1, () => { t += DT; return { player: { x: Math.sin(t * 1.4) * 2, z: -1 } }; }).at(-1)).toBe('fail');
    let u = 0; const far = play(make(), TRAIL_TIME + 1, () => { u += DT; return { player: { x: Math.sin(u * 0.45) * 7, z: -5 + Math.cos(u * 0.45) * 7 } }; });
    expect(far.at(-1)).toBe('fail'); expect(far).not.toContain('eyeBroken');
  });
  test('dấu chân giẫm đúng chỗ mình đứng trước đó một nhịp', () => {
    const r = make(); let t = 0;
    for (; t < EYE_LAG + 1; t += DT) r.step(DT, { ...idle, player: { x: -6 + t * 3, z: 0 } });
    expect(r.tread!.x).toBeCloseTo(-6 + (t - DT - EYE_LAG) * 3, 0);
  });
});

describe('khóa bảy rương hí phục', () => {
  const chests = Array.from({ length: 7 }, (_, i) => { const a = -1.9 + i * 0.633; return { x: Math.sin(a) * 4.4, z: -4.6 - Math.cos(a) * 3.8 }; });
  const center = { x: 0, z: -4.4 };
  const make = (seed = 3) => new TrunkRitual(chests, center, rngFrom(seed));
  const bot = (o: { watch: boolean; behind: boolean }) => {
    let p = { x: 0, z: -3 };
    return (r: TrunkRitual): In => {
      if (r.state === 'corner') {
        const a = Math.atan2(p.x - r.pos.x, p.z - r.pos.z); const off = Math.atan2(Math.sin(a - r.yaw), Math.cos(a - r.yaw));
        if (!o.behind) { p = walk(p, r.pos, 1.2); return { player: p, facing: yawTo(p, r.pos), attack: true }; }
        const next = a + (off >= 0 ? 0.35 : -0.35); p = walk(p, { x: r.pos.x + Math.sin(next) * 1.35, z: r.pos.z + Math.cos(next) * 1.35 }, 0, 5.5);
        return { player: p, facing: yawTo(p, r.pos), attack: Math.abs(off) > 2.3 };
      }
      const open = chests.map((c, i) => ({ c, i })).filter(({ i }) => !r.shut[i] && (o.watch ? i !== r.at : i === r.at)).sort((a, b) => dist(a.c, p) - dist(b.c, p))[0];
      if (!open) return { player: p };
      p = walk(p, open.c, 0.6);
      return { player: p, facing: yawTo(p, open.c), interact: dist(p, open.c) < 1 };
    };
  };
  test('nhìn nó nhảy vào đâu, khóa các rương trống, rồi vòng ra sau úp mặt nó xuống', () => {
    for (const seed of SEEDS) {
      const r = make(seed); const seen = play(r, TRUNK_TIME + 1, bot({ watch: true, behind: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'trunkShut')).toHaveLength(6);
      expect(seen).toContain('cornered'); expect(seen).toContain('flipped');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('khóa đúng rương nó đang nằm thì bị nó bật ra; đứng trước mặt thì không úp được', () => {
    for (const seed of SEEDS) {
      const seen = play(make(seed), TRUNK_TIME + 1, bot({ watch: false, behind: true }));
      expect(seen).toContain('trunkBite'); expect(seen.at(-1)).toBe('fail');
      expect(play(make(seed), TRUNK_TIME + 1, bot({ watch: true, behind: false })).at(-1)).toBe('fail');
    }
  });
  test('nó hé nắp mà mình đang nhìn thẳng vào thì khuỵu gối, quay đi thì không', () => {
    const look = (away: boolean) => { const r = make(); const p = { ...center }; const seen: string[] = []; for (let t = 0; t < 8; t += DT) seen.push(...r.step(DT, { ...idle, player: p, facing: yawTo(p, chests[r.at]!) + (away ? Math.PI : 0) }).map((e) => e.type)); return seen; };
    expect(look(false)).toContain('knelt'); expect(look(true)).not.toContain('knelt'); expect(look(true)).toContain('hop');
  });
});

describe('nhổ rễ dưa mặt người', () => {
  const plants = [{ x: -3.4, z: -5.6 }, { x: 0, z: -7.4 }, { x: 3.4, z: -5.6 }];
  const make = (seed = 3) => new RootRitual(plants, { x: 0, z: -9 }, rngFrom(seed));
  const bot = (o: { ease: boolean; dodge: boolean; hold: boolean }) => {
    let p = { x: 0, z: -3 };
    return (r: RootRitual): In => {
      if (r.leap && o.dodge && dist(p, r.leap.at) < 1.5) {
        const c = r.grip >= 0 ? plants[r.grip]! : r.leap.at; const d = dist(p, c) || 1;
        const side = r.grip >= 0 ? { x: p.x - (p.z - c.z) / d, z: p.z + (p.x - c.x) / d } : { x: p.x + 1, z: p.z }; p = walk(p, side, 0, r.grip >= 0 ? 1.5 : 3); return { player: p, interact: o.hold };
      }
      if (r.grip < 0) {
        const n = plants.map((c, i) => ({ c, i })).filter(({ i }) => r.out[i]! < 99 && !r.done[i]).sort((a, b) => dist(a.c, p) - dist(b.c, p))[0];
        if (!n) return { player: p };
        p = walk(p, n.c, 0.7); return { player: p, interact: dist(p, n.c) < 0.9 };
      }
      const c = plants[r.grip]!; const d = dist(p, c) || 1; const away = { x: c.x + ((p.x - c.x) / d) * 9, z: c.z + ((p.z - c.z) / d) * 9 };
      if (!o.ease || r.tension < 0.6) p = walk(p, away, 0, 1.5);
      return { player: p, interact: o.hold };
    };
  };
  test('giữ dây vừa đủ căng mà lùi từng bước: ba rễ lên êm, dưa không khóc', () => {
    for (const seed of SEEDS) {
      const r = make(seed); const seen = play(r, ROOT_TIME + 1, bot({ ease: true, dodge: true, hold: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'rootOut')).toHaveLength(ROOTS_NEED); expect(seen).not.toContain('melonCry');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('giật mạnh thì dưa khóc, chó tới; buông tay liên tục thì rễ tụt lại', () => {
    for (const seed of SEEDS) {
      const seen = play(make(seed), ROOT_TIME + 1, bot({ ease: false, dodge: true, hold: true }));
      expect(seen).toContain('melonCry'); expect(seen).not.toContain('rootOut'); expect(seen.at(-1)).toBe('fail');
      expect(play(make(seed), ROOT_TIME + 1, bot({ ease: true, dodge: true, hold: false })).at(-1)).toBe('fail');
    }
  });
  test('chó nhảy vào chỗ mình đứng lúc báo, không tránh thì bị ngoạm', () => {
    expect(play(make(), 40, () => ({ player: { x: 0, z: -3 } }))).toContain('dogBite');
    let x = 0; expect(play(make(), 40, () => { x += DT * 1.5; return { player: { x, z: -3 } }; })).not.toContain('dogBite');
  });
});

const IDS = [39, 40, 41, 42] as const;
const KEYS = { 39: 'tui-bi', 40: 'tinh-tam-lien', 41: 'xau-khoa', 42: 'nuoc-ngai' } as const;
const PRIZES = { 39: 'thuoc-phat', 40: 'diem-vuong-thiep', 41: 'hi-phuc', 42: 'liem-xuong' } as const;
const WORDS = { 39: 'đi nhẹ', 40: 'dấu chân', 41: 'quay lưng', 42: 'ngứa' } as const;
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
  expect(hint(39, { hark: true })).toContain('đi nhẹ');
  expect(hint(39, { hush: true })).toContain('điểm danh');
  expect(hint(40, { trace: true })).toContain('dấu chân');
  expect(hint(40, { lane: true })).toContain('chỉ đỏ');
  expect(hint(41, { stare: true })).toContain('quay lưng');
  expect(hint(41, { broods: 2 })).toContain('mặt cười');
  expect(hint(42, { itch: true })).toContain('ngải');
  expect(hint(39, { ritual: 'marbleThrow' })).toContain('[interact]');
  expect(hint(39, { ritual: 'bucketDrop' })).toContain('[attack]');
  expect(hint(41, { ritual: 'trunkFlip' })).toContain('[attack]');
  expect(hint(42, { ritual: 'rootEase' })).toContain('dừng');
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
      ...(id === 39 ? { marbles: { buckets: four.slice(0, 3), from: c, box: { minX: -5, maxX: 5, minZ: -9, maxZ: 0 } } } : id === 40 ? { trail: { eyes: [...four, c] } } : id === 41 ? { trunks: { chests: [...four, c], center: c } } : { roots: { plants: four.slice(0, 3), dog: c } }),
    });
    f.combat.satKhi = 1;
    const input: FightInput = { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false, capture: true, interact: false };
    expect(f.step(DT, input).map((e) => e.type)).toContain('ritualStart');
    expect(!!(id === 39 ? f.marbles : id === 40 ? f.trail : id === 41 ? f.trunks : f.roots)).toBe(true);
    for (let t = 0; t < 120 && f.phase === 'ritual'; t += DT) f.step(DT, { ...input, capture: false });
    expect(f.phase).toBe('combat'); expect(f.combat.satKhi).toBeGreaterThan(1);
  });
});
test('không con nào trâu hơn một trận bình thường của phần này', () => { for (const id of IDS) expect(ENEMIES[caseById(id).enemy!].satKhi).toBeLessThanOrEqual(1300); });

test('mỗi lượt khách tới tiệm có mã riêng, kẻo người đến sau không bao giờ hiện ra', () => {
  const seen = [...gameSource.matchAll(/\{ after: \d+, seen: '([^']+)'/g)].map((m) => m[1]!);
  expect(seen.length).toBeGreaterThan(40);
  expect(seen.filter((x, i) => seen.indexOf(x) !== i)).toEqual([]);
});
