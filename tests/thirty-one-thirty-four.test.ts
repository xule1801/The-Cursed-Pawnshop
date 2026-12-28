import { describe, expect, test } from 'vitest';
import { BROOD_LIFE, CombatSim, type CombatEvent, type CombatInput } from '../src/core/combat';
import { fightHint, treatment } from '../src/core/guide';
import { CAVES, HOLE_TIME, HoleRitual, SLIPS } from '../src/core/holeRitual';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { JAR_TIME, JarRitual, KNOCKS, ROACHES, STINGS } from '../src/core/jarRitual';
import { KNOT_TIME, KnotRitual, ROUNDS, SNARLS } from '../src/core/knotRitual';
import { exportSave, importSave } from '../src/core/save';
import { BURNS, FACES, SMOKE_TIME, SmokeRitual } from '../src/core/smokeRitual';
import { newGame, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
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
const sim = (enemy: EnemyDef, at: Vec2 = { x: 0, z: 1.5 }, place?: (p: Vec2) => Vec2) => new CombatSim({
  stats: statsAt(31), max: statsAt(31), enemy, enemyPos: at, difficulty: 'thuong', angry: false, count: () => 9, rng: () => 0.5, ...(place ? { place } : {}),
});
const run = (s: CombatSim, seconds: number, input: (t: number) => Partial<CombatInput>): CombatEvent[] => {
  const out: CombatEvent[] = [];
  for (let t = 0; t < seconds - 1e-9; t += DT) out.push(...s.step(DT, { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false, ...input(t) }));
  return out;
};
const hits = (es: CombatEvent[]) => es.flatMap((e) => (e.type === 'enemyHit' ? [e.amount] : []));
const names = (es: CombatEvent[]) => es.map((e) => e.type as string);
const wake = (s: CombatSim) => { while (!s.telegraph) run(s, DT / 2, () => ({})); return s; };

describe('đàn gián bò theo chân', () => {
  const foe: EnemyDef = { ...DUMMY, attacks: [{ ...DUMMY.attacks[0]!, range: 8, brood: 3, cooldown: 60 }] };
  const loose = () => { const s = wake(sim(foe, { x: 0, z: 5 })); return { s, seen: run(s, 0.85, () => ({})) }; };
  test('đòn không trúng ngay mà thả ra ba đàn, chúng bò tới cắn ai đứng yên', () => {
    const { s, seen } = loose();
    expect(names(seen)).toContain('broodOut');
    expect(names(seen)).not.toContain('playerHit');
    expect(s.broods).toHaveLength(3);
    const was = s.stats.duongKhi;
    const bites = names(run(s, 5, () => ({}))).filter((n) => n === 'broodBite');
    expect(bites).toHaveLength(3);
    expect(s.stats.duongKhi).toBeLessThan(was);
    expect(s.broods).toHaveLength(0);
  });
  test('quay về phía chúng mà quất thì tan', () => {
    const { s } = loose();
    const seen = names(run(s, 5, () => ({ attack: true })));
    expect(seen.filter((n) => n === 'broodCrushed').length).toBeGreaterThanOrEqual(2);
  });
  test('lông gà đuổi sạch cả đàn; bỏ chạy đủ lâu thì chúng tự tản', () => {
    const { s } = loose();
    expect(names(run(s, 1.8, (t) => ({ playerPos: { x: 0, z: -9 }, ...(t === 0 ? { item: 'long-ga' as const } : {}) })))).toContain('broodsFled');
    expect(s.broods).toHaveLength(0);
    const q = loose().s;
    run(q, BROOD_LIFE + 0.1, (t) => ({ playerPos: { x: 0, z: -3 * t } }));
    expect(q.broods).toHaveLength(0);
  });
});

describe('xe lao thẳng', () => {
  const foe: EnemyDef = { ...DUMMY, girth: 1, attacks: [{ ...DUMMY.attacks[0]!, telegraph: 1, range: 14, lane: 1, ram: 12, cooldown: 60 }] };
  const wall = (p: Vec2) => ({ x: p.x, z: Math.max(-4, p.z) });
  test('đứng trên vệt là bị húc văng, kể cả đứng xa', () => {
    const s = wake(sim(foe, { x: 0, z: 6 }, wall));
    const seen = names(run(s, 2.4, () => ({})));
    expect(seen.filter((n) => n === 'playerHit')).toHaveLength(1);
    expect(seen).toContain('tossed');
  });
  test('bước ngang thì nó lao qua, đâm vào tường rồi choáng hở sườn', () => {
    const s = wake(sim(foe, { x: 0, z: 6 }, wall));
    const seen = names(run(s, 2.2, () => ({ playerPos: { x: 2.2, z: 0 } })));
    expect(seen).not.toContain('playerHit');
    expect(seen).toContain('crashed');
    expect(s.enemyPos.z).toBeLessThan(-3.5);
    expect(s.exposed).toBeGreaterThan(2);
  });
  test('né đúng lúc nó tới cũng thoát', () => {
    const s = wake(sim(foe, { x: 0, z: 6 }, wall));
    let done = false;
    const seen = names(run(s, 2.2, () => { const near = !!s.rush && s.enemyPos.z < 3 && !done; if (near) done = true; return { dodge: near }; }));
    expect(seen).not.toContain('playerHit');
  });
  test('thân to thì roi với tới từ xa hơn, nó cũng dừng xa hơn', () => {
    const thin = sim({ ...foe, attacks: [], girth: 0 }, { x: 0, z: 3.3 }); const big = sim({ ...foe, attacks: [] }, { x: 0, z: 3.3 });
    expect(hits(run(thin, 0.1, () => ({ attack: true })))).toHaveLength(0);
    expect(hits(run(big, 0.1, () => ({ attack: true })))).toHaveLength(1);
    const q = sim({ ...foe, attacks: [], speed: 3 }, { x: 0, z: 6 });
    run(q, 4, () => ({}));
    expect(q.enemyPos.z).toBeCloseTo(2.3, 1);
  });
});

describe('bốn bà áo đỏ giống hệt nhau', () => {
  const foe: EnemyDef = { ...DUMMY, attacks: [], decoy: { every: 2, count: 4, radius: 2.2, hold: 6, open: 3, burn: 9 } };
  const split = () => { const s = sim(foe, { x: 0, z: 2 }); const seen = run(s, 2.1, () => ({})); return { s, seen }; };
  test('cứ một lúc lại tách làm bốn, đúng một bà là thật', () => {
    const { s, seen } = split();
    expect(names(seen)).toContain('split');
    expect(s.ring!.spots).toHaveLength(4);
    expect(dist(s.ring!.spots[s.ring!.real]!.at, s.enemyPos)).toBeLessThan(0.01);
    for (const q of s.ring!.spots) expect(dist(q.at, { x: 0, z: 0 })).toBeCloseTo(2.2, 1);
  });
  test('quất trúng bà thật thì mấy bà kia cháy hết, bà ta hở sườn', () => {
    const { s } = split();
    const seen = names(run(s, 0.1, () => ({ attack: true, facing: yawTo({ x: 0, z: 0 }, s.enemyPos) })));
    expect(seen).toContain('unmasked');
    expect(s.ring).toBeNull();
    expect(s.exposed).toBeGreaterThan(2);
  });
  test('quất nhầm người giấy thì bị lửa táp, bà thật không sứt mẻ gì', () => {
    const { s } = split();
    const fake = s.ring!.spots.find((_, i) => i !== s.ring!.real)!;
    const was = s.stats.duongKhi;
    const seen = run(s, 0.1, () => ({ attack: true, facing: yawTo({ x: 0, z: 0 }, fake.at) }));
    expect(names(seen)).toContain('fakeBurnt');
    expect(hits(seen)).toHaveLength(0);
    expect(s.stats.duongKhi).toBeCloseTo(was - 9);
    expect(s.ring!.spots.filter((q) => !q.gone)).toHaveLength(3);
  });
  test('chần chừ quá lâu thì cả vòng bùng lửa một lượt', () => {
    const { s } = split();
    const was = s.stats.duongKhi;
    const seen = names(run(s, 6.2, () => ({})));
    expect(seen.filter((n) => n === 'ringFire')).toHaveLength(1);
    expect(s.stats.duongKhi).toBeLessThan(was);
  });
});

describe('bùa thu nhỏ', () => {
  const foe: EnemyDef = { ...DUMMY, he: 'yeu', attacks: [{ ...DUMMY.attacks[0]!, telegraph: 1, range: 6, shrink: 5, cooldown: 1 }] };
  const small = () => { const s = wake(sim(foe, { x: 0, z: 2 })); const seen = run(s, 1.1, () => ({})); return { s, seen }; };
  test('trúng thì bé lại, roi chỉ còn nửa sức; hết giờ thì lớn lại', () => {
    const { s, seen } = small();
    expect(names(seen)).toContain('shrunk');
    expect(s.small).toBeGreaterThan(4);
    const half = hits(run(s, 0.05, () => ({ attack: true })))[0]!;
    const full = hits(run(sim({ ...foe, attacks: [] }), 0.05, () => ({ attack: true })))[0]!;
    expect(half).toBeCloseTo(full / 2);
    expect(names(run(s, 5, () => ({ playerPos: { x: 0, z: -9 } })))).toContain('grown');
    expect(s.small).toBe(0);
  });
  test('đang bé thì nó không thu nhỏ thêm lần nữa', () => {
    const { s } = small();
    expect(names(run(s, 3.5, () => ({})))).not.toContain('shrunk');
  });
  test('gỗ táo sét đánh trúng nó thì phá phép ngay', () => {
    const { s } = small();
    const seen = names(run(s, 2, (t) => ({ playerPos: { x: 0, z: -9 }, ...(t === 0 ? { item: 'go-tao' as const } : {}) })));
    expect(seen).toContain('grown');
    expect(s.small).toBe(0);
  });
});

describe('gõ tường, úp gián, thả gà', () => {
  const panels = [-2.8, -1.4, 0, 1.4, 2.8].map((x) => ({ x, z: -8.4 }));
  const cracks = [{ x: -4.4, z: -7 }, { x: 4.4, z: -7 }, { x: -4.4, z: -1.6 }, { x: 4.4, z: -1.6 }];
  const cage = { x: 0, z: -1.2 };
  const make = (seed = 3) => new JarRitual(panels, cracks, cage, rngFrom(seed));
  const bot = (o: { look: boolean; chase: boolean; cage: boolean }) => {
    let p = { x: 0, z: -4 };
    return (r: JarRitual): In => {
      if (r.state === 'wall') { const goal = panels[o.look ? r.real : (r.real + 1) % 5]!; p = walk(p, goal, 0.8); return { player: p, attack: dist(p, goal) < 1 }; }
      if (r.state === 'cage') { if (o.cage) p = walk(p, cage, 0.8); return { player: p, interact: dist(p, cage) < 1.2 }; }
      if (!r.roach || !o.chase) return { player: p };
      p = walk(p, r.roach.at, 0.3, dist(p, r.roach.at) > 1.6 ? 5.5 : 3);
      return { player: p, interact: dist(p, r.roach.at) < 0.75 };
    };
  };
  test('gõ đúng mảng có gián chui, bắt đủ bốn con, đem cho gà: thắng còn dư giờ', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, JAR_TIME + 1, bot({ look: true, chase: true, cage: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'knocked')).toHaveLength(KNOCKS);
      expect(seen.filter((x) => x === 'jarred')).toHaveLength(ROACHES);
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('gõ bừa, để gián chạy, quên con gà, hay đứng yên đều thua', () => {
    for (const o of [{ look: false, chase: true, cage: true }, { look: true, chase: false, cage: true }, { look: true, chase: true, cage: false }]) for (const seed of SEEDS) {
      expect(play(make(seed), JAR_TIME + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
    expect(play(make(), JAR_TIME + 1, bot({ look: false, chase: true, cage: true })).filter((x) => x === 'wrongWall')).toHaveLength(STINGS);
  });
  test('trước khi gõ luôn có gián bò vào đúng mảng thật để mà nhìn', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      let shown = 0;
      play(r, 8, () => { if (r.crawler && dist(r.crawler.at, panels[r.real]!) < 0.3) shown++; return {}; });
      expect(shown, `${seed}`).toBeGreaterThan(0);
    }
  });
  test('úp hụt thì lọ khựng lại một lúc, bấm liên tục không ăn gian được', () => {
    const r = make();
    play(r, 12, (q) => (q.state === 'wall' ? { player: panels[q.real]!, attack: true } : {}));
    let n = 0;
    for (let t = 0; t < 1.5; t += DT) n += r.step(DT, { ...idle, interact: true }).filter((e) => e.type === 'jarMissed').length;
    expect(n).toBeLessThanOrEqual(3);
  });
});

describe('giữ nén hương giữa bầy mặt khói', () => {
  const center = { x: 0, z: -5 };
  const gates = Array.from({ length: 6 }, (_, i) => ({ x: Math.sin(i * 1.047) * 5, z: center.z + Math.cos(i * 1.047) * 5 }));
  const make = (seed = 3) => new SmokeRitual(center, gates, rngFrom(seed));
  const bot = (o: { spare: boolean; fight: boolean; seal: boolean }) => {
    let p = { x: 0, z: -4.4 };
    return (r: SmokeRitual): In => {
      if (r.state === 'seal') { p = walk(p, center, 0.6); return { player: p, interact: o.seal && dist(p, center) < 1 }; }
      const list = r.faces.filter((f) => !o.spare || !(f.shown && f.kind === 'mich')).sort((a, b) => dist(a.at, center) - dist(b.at, center));
      const f = list[0];
      p = walk(p, center, 0.5);
      return { player: p, facing: f ? yawTo(p, f.at) : 0, attack: o.fight && !!f && f.shown && dist(f.at, p) < 1.7 };
    };
  };
  test('đánh tan mặt khói đen, chừa nửa mặt trắng, rồi gỡ lá bùa: thắng còn dư giờ', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, SMOKE_TIME + 1, bot({ spare: true, fight: true, seal: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'smokeCut')).toHaveLength(FACES);
      expect(seen).not.toContain('struckHer');
      expect(seen).toContain('homed');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('đánh cả cô ấy, không đánh gì, quên gỡ bùa, hay bỏ đi đều thua', () => {
    for (const o of [{ spare: false, fight: true, seal: true }, { spare: true, fight: false, seal: true }, { spare: true, fight: true, seal: false }]) for (const seed of SEEDS) {
      expect(play(make(seed), SMOKE_TIME + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
    expect(play(make(), SMOKE_TIME + 1, () => ({})).filter((x) => x === 'burnt')).toHaveLength(BURNS);
  });
  test('còn xa thì mặt nào cũng như mặt nào, tới gần mới lộ', () => {
    const r = make();
    let far = 0;
    play(r, 12, () => { for (const f of r.faces) if (dist(f.at, center) > 3.6) { far++; expect(f.shown).toBe(false); } return {}; });
    expect(far).toBeGreaterThan(20);
  });
});

describe('gỡ nút chỉ đỏ theo thứ tự ngược', () => {
  const pegs = [{ x: -3, z: -8 }, { x: 3, z: -8 }, { x: -3.6, z: -5 }, { x: 3.6, z: -5 }, { x: -2.6, z: -2 }, { x: 2.6, z: -2 }];
  const make = (seed = 3) => new KnotRitual(pegs, rngFrom(seed));
  const bot = (o: { order: 'back' | 'front'; dodge: boolean; move?: boolean }) => {
    let p = { x: 0, z: -5 };
    return (r: KnotRitual): In => {
      if (o.move === false) return { player: p };
      if (r.ember && o.dodge && dist(p, r.ember.at) < 1.2) { p = walk(p, { x: p.x + (p.x > 0 ? -1 : 1), z: p.z }, 0, 5.5); return { player: p }; }
      if (r.state !== 'untie') return { player: p };
      const goal = pegs[o.order === 'back' ? r.knots[r.knots.length - 1 - r.undone]! : r.knots[r.undone]!]!;
      p = walk(p, goal, 0.7);
      return { player: p, interact: dist(p, goal) < 0.9 };
    };
  };
  test('nút buộc sau thì gỡ trước, đủ ba lượt là khóa mở', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, KNOT_TIME + 1, bot({ order: 'back', dodge: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'untied')).toHaveLength(ROUNDS.reduce((a, b) => a + b, 0));
      expect(seen).not.toContain('snarled');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('gỡ xuôi theo thứ tự buộc, hay đứng yên đều thua', () => {
    for (const seed of SEEDS) {
      const seen = play(make(seed), KNOT_TIME + 1, bot({ order: 'front', dodge: true }));
      expect(seen.at(-1), `${seed}`).toBe('fail');
      expect(seen.filter((x) => x === 'snarled')).toHaveLength(SNARLS);
    }
    expect(play(make(), KNOT_TIME + 1, bot({ order: 'back', dodge: true, move: false })).at(-1)).toBe('fail');
  });
  test('không cọc nào bị buộc hai lần liền trong một lượt; gỡ sai thì được xem lại đúng lượt ấy', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      play(r, 6, () => ({}));
      expect(new Set(r.knots).size).toBe(r.knots.length);
      const was = [...r.knots];
      const wrong = pegs[was[0]!]!;
      expect(play(r, 0.05, () => ({ player: wrong, interact: true }))).toContain('snarled');
      expect(r.state).toBe('show');
      expect(r.knots).toEqual(was);
    }
  });
  test('đứng trong vòng giấy cháy thì mất giờ', () => {
    const r = make();
    const seen = play(r, 20, () => ({ player: { x: 0, z: -5 } }));
    expect(seen).toContain('singed');
    expect(r.timeLeft).toBeLessThan(KNOT_TIME - 20);
  });
});

describe('hun khói hang chuột', () => {
  const holes = [{ x: -4, z: -8 }, { x: 0, z: -8.4 }, { x: 4, z: -8 }, { x: -4, z: -2.6 }, { x: 0, z: -2 }, { x: 4, z: -2.6 }];
  const beg = { x: 0, z: -5 }; const from = { x: 4.6, z: -5 };
  const make = (seed = 3) => new HoleRitual(holes, beg, from, rngFrom(seed));
  const bot = (o: { read: boolean; hit: boolean; end: 'shadow' | 'take' | 'none' }) => {
    let p = { x: 0, z: -5 };
    return (r: HoleRitual): In => {
      if (r.state === 'offer') {
        if (o.end === 'take') { p = walk(p, beg, 0.8); return { player: p, interact: dist(p, beg) < 1 }; }
        if (o.end === 'none') return { player: p };
        const goal = r.shade ?? p; p = walk(p, goal, 1); return { player: p, facing: yawTo(p, goal), attack: !!r.shade && dist(p, goal) < 1.3 };
      }
      const s = r.stirs.find((q) => q.old === o.read);
      if (!s) return { player: p };
      const goal = holes[s.hole]!;
      p = walk(p, goal, 0.8, dist(p, goal) > 2 ? 5.5 : 3);
      return { player: p, facing: yawTo(p, goal), attack: o.hit && s.up && dist(p, goal) < 1.2 };
    };
  };
  test('nhìn ánh đèn vàng dưới đất mà đón, sập bốn hang, không cầm đèn mà đánh cái bóng: thắng còn dư giờ', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, HOLE_TIME + 1, bot({ read: true, hit: true, end: 'shadow' }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'caved')).toHaveLength(CAVES);
      expect(seen).toContain('shadeCut');
      expect(seen).not.toContain('tricked');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('đón nhầm lũ chuột con, không đánh, ham cây đèn, hay đứng nhìn đều thua', () => {
    for (const o of [{ read: false, hit: true, end: 'shadow' as const }, { read: true, hit: false, end: 'shadow' as const }, { read: true, hit: true, end: 'take' as const }, { read: true, hit: true, end: 'none' as const }]) for (const seed of SEEDS) {
      expect(play(make(seed), HOLE_TIME + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
    expect(play(make(), HOLE_TIME + 1, () => ({})).filter((x) => x === 'gotAway')).toHaveLength(SLIPS);
  });
  test('đất rung ít nhất một giây rưỡi trước khi nó ló đầu', () => {
    const r = make();
    let at = -1; let gap = 0;
    for (let t = 0; t < 20 && !gap; t += DT) for (const e of r.step(DT, { ...idle })) { if (e.type === 'stirred' && at < 0) at = t; if (e.type === 'peeked') gap = t - at; }
    expect(gap).toBeGreaterThan(1.45);
  });
});

const IDS = [31, 32, 33, 34] as const;
const KEYS = { 31: 'lo-thuy-tinh', 32: 'huong-dan', 33: 'khoa-am', 34: 'vo-dau-me' } as const;
const PRIZES = { 31: 'goi-tang', 32: 'chia-khoa-xe', 33: 'dong-tam-toa', 34: 'den-cong-duc' } as const;
const WORDS = { 31: 'gián', 32: 'vệt', 33: 'bóng', 34: 'thu nhỏ' } as const;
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
    for (const w of ['đao cùn', 'lưỡi sắp phóng', 'vảy sắt', 'xương che']) expect(text).not.toContain(w);
  });
});
test('lời nhắc trong trận theo đúng tình huống', () => {
  const key = (a: string) => `[${a}]`;
  const base = { ratio: 0.8, exposed: false, ritual: null } as const;
  expect(fightHint(knownAt(31), 31, { ...base, broods: 2 }, key as never)).toContain('gián');
  expect(fightHint(knownAt(34), 34, { ...base, broods: 2 }, key as never)).toContain('chuột');
  expect(fightHint(knownAt(32), 32, { ...base, lane: true }, key as never)).toContain('ngang');
  expect(fightHint(knownAt(32), 32, { ...base, lane: true }, key as never)).not.toContain('lưỡi');
  expect(fightHint(knownAt(33), 33, { ...base, ring: true }, key as never)).toContain('bóng');
  expect(fightHint(knownAt(34), 34, { ...base, small: true }, key as never)).toContain('gỗ táo');
  expect(fightHint(knownAt(34), 34, { ...base, ritual: 'shade' }, key as never)).toContain('bóng');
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
      ...(id === 31 ? { jar: { panels: four, cracks: four, cage: c } } : id === 32 ? { smoke: { center: c, gates: four } } : id === 33 ? { knots: { pegs: [...four, c] } } : { holes: { holes: [...four, c, { x: 0, z: -1 }], beg: c, from: { x: 4, z: -5 } } }),
    });
    f.combat.satKhi = 1;
    const input: FightInput = { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false, capture: true, interact: false };
    expect(f.step(DT, input).map((e) => e.type)).toContain('ritualStart');
    expect(!!(id === 31 ? f.jar : id === 32 ? f.smoke : id === 33 ? f.knots : f.holes)).toBe(true);
    for (let t = 0; t < 120 && f.phase === 'ritual'; t += DT) f.step(DT, { ...input, capture: false });
    expect(f.phase).toBe('combat');
    expect(f.combat.satKhi).toBeGreaterThan(1);
  });
});

test('màn 31 nói về bàn tay dưới gầm giường, không lấy câu của màn đôi giày', () => {
  const words = JSON.stringify(treatment(knownAt(31), 31));
  expect(words).not.toMatch(/giày siết|giẫm/);
  expect(words).toMatch(/bàn tay/);
});

test('quất trúng bà thật là thắng được dù không mang gỗ táo; xe và gián không trâu hơn một trận bình thường', () => {
  expect(ENEMIES['xe-ma'].satKhi).toBeLessThanOrEqual(1250);
  expect(ENEMIES['tang-sat'].satKhi).toBeLessThanOrEqual(1250);
  expect(ENEMIES['phung-ba'].satKhi).toBeLessThanOrEqual(720);
});
