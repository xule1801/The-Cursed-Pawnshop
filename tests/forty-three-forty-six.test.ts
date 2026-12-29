import { describe, expect, test } from 'vitest';
import { ASH_MAX, ASH_TIME, AshRitual, RINGS_NEED } from '../src/core/ashRitual';
import { CombatSim, type CombatConfig, type CombatEvent, type CombatInput } from '../src/core/combat';
import { fightHint, treatment } from '../src/core/guide';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { GU_NEED, ROLL_TIME, RollRitual } from '../src/core/rollRitual';
import { exportSave, importSave } from '../src/core/save';
import { newGame, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
import { CARRY_WALK, FLOORS, TOWER_TIME, TowerRitual } from '../src/core/towerRitual';
import { dist, type EnemyDef, type Vec2 } from '../src/core/types';
import { THREADS, WIND_TIME, WindRitual } from '../src/core/windRitual';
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

describe('gió phệ hồn', () => {
  const make = () => wake(sim(one({ gale: 2.2, tamTri: 6 }), { x: 0, z: 6 }));
  const into = (s: CombatSim) => s.gale!.yaw + Math.PI;
  test('lúc báo đã biết gió thổi hướng nào; quay mặt vào gió tới hết thì không sao, nó hở sườn', () => {
    const s = make(); const face = into(s);
    const seen = names(run(s, 3.4, () => ({ facing: face })));
    expect(seen).toContain('galeOn'); expect(seen).toContain('galeHeld'); expect(seen).not.toContain('playerHit');
    expect(s.exposed).toBeGreaterThan(1); expect(s.gale).toBeNull();
  });
  test('quay lưng hay quay ngang thì gió lùa, trúng nhiều lần, nó không hở', () => {
    for (const off of [0, Math.PI / 2]) {
      const s = make(); const y = s.gale!.yaw + off;
      const seen = names(run(s, 3.4, () => ({ facing: y })));
      expect(seen.filter((n) => n === 'playerHit').length).toBeGreaterThan(1); expect(seen).not.toContain('galeHeld'); expect(s.exposed).toBe(0);
    }
  });
  test('gió chỉ đẩy người lúc đang thổi, đẩy đúng chiều gió', () => {
    const s = make(); expect(s.wind).toBeNull(); const { yaw } = s.gale!;
    run(s, 1.2, () => ({ facing: yaw + Math.PI }));
    expect(Math.atan2(s.wind!.x, s.wind!.z)).toBeCloseTo(Math.atan2(Math.sin(yaw), Math.cos(yaw)), 3);
  });
  test('báo đòn bị ngắt thì gió cũng tắt', () => { const s = make(); s.bark(3); run(s, 0.05, () => ({})); expect(s.gale).toBeNull(); });
});

describe('nhà bùn khép lại', () => {
  const make = () => { const s = wake(sim(one({ cage: 3.6, duongKhi: 26, pinch: 1.5 }), { x: 0, z: 5 })); return s; };
  test('bị vách bùn vây: quất liền tay, quay hướng nào cũng nứt, vỡ ra thì nó hở sườn', () => {
    const s = make(); run(s, 1.02, () => ({})); expect(s.cage).not.toBeNull();
    const seen = names(run(s, 3.5, () => ({ facing: Math.PI, attack: !!s.cage })));
    expect(seen).toContain('cageCrack'); expect(seen).toContain('cageBroken'); expect(seen).toContain('opened'); expect(seen).not.toContain('playerHit');
  });
  test('đứng yên thì vách ép vào', () => {
    const s = make(); const seen = names(run(s, 5, () => ({})));
    expect(seen).toContain('caged'); expect(seen.filter((n) => n === 'playerHit')).toHaveLength(1); expect(s.cage).toBeNull();
  });
  test('né đúng lúc vách trồi lên thì không bị vây', () => {
    const s = make(); const seen = names(run(s, 1.05, (t) => ({ dodge: t > 0.85 })));
    expect(seen).toContain('dodged'); expect(seen).not.toContain('caged');
  });
});

describe('nữ quỷ chui đường cống', () => {
  const drains = [{ x: -4, z: -4 }, { x: 4, z: -4 }, { x: 4, z: 3 }];
  const foe: EnemyDef = { ...DUMMY, attacks: [], pipes: { every: 2, gone: 2.8, daze: 3.2 } };
  const make = () => { const s = sim(foe, { x: 0, z: 3 }, { drains }); while (!s.pipe) run(s, DT / 2, () => ({})); return s; };
  test('chui xuống thì không thấy, không đánh trúng, một miệng cống sủi', () => {
    const s = make(); expect(s.hidden).toBeGreaterThan(2); expect(drains[s.pipe!.index]).toBeDefined();
    expect(hits(run(s, 0.1, () => ({ attack: true })))).toEqual([]);
  });
  test('đứng giẫm lên miệng cống ấy thì nó kẹt đầu, hở sườn', () => {
    const s = make(); const at = drains[s.pipe!.index]!;
    const seen = names(run(s, 2.9, () => ({ playerPos: at })));
    expect(seen).toContain('pipeBlocked'); expect(seen).not.toContain('playerHit'); expect(s.exposed).toBeGreaterThan(2); expect(dist(s.enemyPos, at)).toBeLessThan(0.01);
  });
  test('đứng cạnh mà không giẫm thì ăn cột nước, đứng xa thì nó ra bình thường', () => {
    const near = make(); const at = drains[near.pipe!.index]!;
    expect(names(run(near, 2.9, () => ({ playerPos: { x: at.x + 1.8, z: at.z } })))).toContain('playerHit');
    const far = make(); const seen = names(run(far, 2.9, () => ({}))); expect(seen).toContain('pipeOut'); expect(seen).not.toContain('playerHit'); expect(far.exposed).toBe(0);
  });
  test('tiếng chó sủa lôi nó ra được mà không hỏng', () => { const s = make(); s.bark(3); expect(s.hidden).toBe(0); expect(s.pipe).toBeNull(); run(s, 0.5, () => ({})); expect(s.exposed).toBeGreaterThan(2); });
});

describe('bọ đá', () => {
  const make = () => { const s = wake(sim(one({ stone: 0.45 }), { x: 0, z: 1.5 })); run(s, 1.02, () => ({})); return s; };
  test('để mặc thì da hóa đá dần, đủ thì cứng đờ và mất dương khí', () => {
    const s = make(); expect(s.stone).toBeGreaterThan(0.4); const was = s.stats.duongKhi;
    const seen = names(run(s, 7, () => ({ playerPos: FAR }))); expect(seen).toContain('petrified'); expect(s.stats.duongKhi).toBeLessThan(was - 8);
  });
  test('đang cứng đờ thì không vung roi, không né được', () => {
    const s = make(); s.stone = 0.999; run(s, 0.1, () => ({})); expect(s.petrified).toBeGreaterThan(1);
    expect(names(run(s, 0.3, () => ({ attack: true, dodge: true })))).not.toContain('swing'); expect(s.dodging).toBe(false);
  });
  test('né hai lần là giũ sạch', () => {
    const s = make(); const seen = names(run(s, 1.4, () => ({ playerPos: FAR, dodge: true }))); expect(seen).toContain('stoneShed'); expect(s.stone).toBe(0);
  });
});

describe('Hồng Long khoanh vòng lửa', () => {
  const make = () => { const s = wake(sim(one({ coil: 2.6, duongKhi: 26 }), { x: 0, z: 5 })); run(s, 1.02, () => ({})); return s; };
  test('đứng lại trong vòng thì lửa khép, trúng nặng', () => {
    const s = make(); expect(s.coil).not.toBeNull(); const seen = names(run(s, 2.8, () => ({}))); expect(seen).toContain('coilShut'); expect(seen).toContain('playerHit'); expect(s.coil).toBeNull();
  });
  test('thoát qua chỗ lửa chưa khép thì nó cắn hụt, hở sườn', () => {
    const s = make(); const a = s.coil!.from + Math.PI * s.coil!.dir; const seen = names(run(s, 2.8, (t) => { const d = Math.min(3.6, t * 5.5); return { playerPos: { x: Math.sin(a) * d, z: Math.cos(a) * d } }; }));
    expect(seen).toContain('coilMissed'); expect(seen).not.toContain('playerHit'); expect(seen).not.toContain('scorched'); expect(s.exposed).toBeGreaterThan(2);
  });
  test('chạy xuyên qua lửa đã cháy thì bỏng', () => {
    const s = make(); const a = s.coil!.from; const seen = names(run(s, 1.6, (t) => { const d = t < 0.7 ? 0 : Math.min(3.6, (t - 0.7) * 5.5); return { playerPos: { x: Math.sin(a + 0.3 * s.coil!.dir) * d, z: Math.cos(a + 0.3 * s.coil!.dir) * d } }; })); expect(seen).toContain('scorched');
  });
});

test('sang nghi thức thì dọn hết đòn mới còn dở', () => {
  const g = wake(sim(one({ gale: 2 }), { x: 0, z: 6 })); g.stone = 0.5; g.sweep(); expect(g.gale).toBeNull(); expect(g.stone).toBe(0);
  const c = wake(sim(one({ cage: 3 }), { x: 0, z: 5 })); run(c, 1.02, () => ({})); c.sweep(); expect(c.cage).toBeNull();
  const l = wake(sim(one({ coil: 3 }), { x: 0, z: 5 })); run(l, 1.02, () => ({})); l.sweep(); expect(l.coil).toBeNull();
});

describe('che ô cho gà trống dắt đường', () => {
  const road: Vec2[] = [{ x: -3.5, z: -0.8 }, { x: 3.2, z: -3 }, { x: -3.2, z: -6 }, { x: 0.5, z: -9 }];
  const make = (seed = 3) => new WindRitual(road, rngFrom(seed));
  const bot = (o: { side: 'up' | 'down'; hold: boolean; pay: boolean }) => {
    let p = { x: -3.5, z: 0.6 };
    return (r: WindRitual): In => {
      if (r.gust) { const k = o.side === 'up' ? -1 : 1; p = walk(p, { x: r.at.x + Math.sin(r.gust.yaw) * k, z: r.at.z + Math.cos(r.gust.yaw) * k }, 0.05); return { player: p, interact: o.hold }; }
      if (r.beggar) { p = walk(p, r.beggar.at, 1.1); return { player: p, attack: o.pay && dist(p, r.beggar.at) < 1.4 }; }
      p = walk(p, r.at, 1.1); return { player: p };
    };
  };
  test('đứng phía đầu gió mà mở ô, rải tiền cho kẻ chặn đường: tới cửa quan', () => {
    for (const seed of SEEDS) {
      const r = make(seed); const seen = play(r, WIND_TIME + 1, bot({ side: 'up', hold: true, pay: true }));
      expect(seen.at(-1), `${seed}`).toBe('success'); expect(r.threads).toBe(THREADS); expect(seen).toContain('gustHeld'); expect(seen.filter((x) => x === 'beggarPaid')).toHaveLength(3);
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(12);
    }
  });
  test('đứng sai phía, không mở ô, hay không rải tiền đều thua', () => {
    for (const seed of SEEDS) {
      for (const o of [{ side: 'down', hold: true, pay: true }, { side: 'up', hold: false, pay: true }, { side: 'up', hold: true, pay: false }] as const) expect(play(make(seed), WIND_TIME + 1, bot(o)).at(-1), `${seed}`).toBe('fail');
    }
  });
  test('gió nổi thì gà ép mình đứng lại, hết gió mới đi tiếp', () => {
    const r = make(); while (!r.gust?.blowing) r.step(DT, idle); const was = { ...r.at }; r.step(DT, idle); expect(dist(was, r.at)).toBe(0);
  });
});

describe('xếp tháp đá Thái Sơn', () => {
  const stones: Vec2[] = [{ x: -4, z: -8 }, { x: 4, z: -7.5 }, { x: -4.4, z: -2.4 }, { x: 4.4, z: -2.6 }, { x: 0, z: -9 }]; const base = { x: 0, z: -4.8 };
  const make = (seed = 3) => new TowerRitual(stones, base, { x: 3, z: -9 }, rngFrom(seed));
  const bot = (o: { order: boolean; whip: boolean }) => {
    let p = { x: 0, z: -2 };
    return (r: TowerRitual): In => {
      const near = dist(p, r.pos); if (o.whip && r.carry < 0 && r.daze <= 0 && near < 3) { if (near > 1.6) p = walk(p, r.pos, 1.5); return { player: p, facing: yawTo(p, r.pos), attack: dist(p, r.pos) < 1.8 }; }
      if (r.carry >= 0) { p = walk(p, base, 1, CARRY_WALK); return { player: p, interact: dist(p, base) < 1.1 }; }
      const left = r.stones.map((s, i) => ({ s, i })).filter(({ s }) => !s.set); const n = o.order ? left[0] : left.at(-1); if (!n) return { player: p };
      p = walk(p, n.s.at, 0.6); return { player: p, interact: dist(p, n.s.at) < 0.8 };
    };
  };
  test('tầng to xếp trước, quất con chạch rồi mới bê đá: đủ năm tầng', () => {
    for (const seed of SEEDS) {
      const r = make(seed); const seen = play(r, TOWER_TIME + 1, bot({ order: true, whip: true }));
      expect(seen.at(-1), `${seed}`).toBe('success'); expect(seen.filter((x) => x === 'floorSet')).toHaveLength(FLOORS); expect(r.timeLeft, `${seed}`).toBeGreaterThan(12);
    }
  });
  test('xếp ngược thứ tự thì đổ; mặc kệ con chạch thì nó cắn rơi đá', () => {
    for (const seed of SEEDS) {
      const wrong = play(make(seed), TOWER_TIME + 1, bot({ order: false, whip: true })); expect(wrong).toContain('floorWrong'); expect(wrong.at(-1)).toBe('fail');
      const eaten = play(make(seed), TOWER_TIME + 1, bot({ order: true, whip: false })); expect(eaten).toContain('loachBite'); expect(eaten.at(-1), `${seed}`).toBe('fail');
    }
  });
  test('đang bê đá thì không vung roi được', () => {
    const r = make(); r.step(DT, { ...idle, player: stones[0]!, interact: true }); expect(r.carry).toBe(0); r.pos = { x: -4, z: -7 }; expect(r.step(DT, { ...idle, player: stones[0]!, attack: true }).map((e) => e.type)).not.toContain('loachHit');
  });
});

describe('rải tro khoanh nữ quỷ', () => {
  const box = { minX: -4.6, maxX: 4.6, minZ: -9, maxZ: -1 }; const urn = { x: 5, z: -1 };
  const make = (seed = 3) => new AshRitual({ x: 0, z: -5 }, box, urn, rngFrom(seed));
  const bot = (o: { pour: boolean; around: boolean; dodge: boolean }) => {
    let p = { x: 0, z: -1 }; let side = 0;
    return (r: AshRitual): In => {
      if (r.lunge && o.dodge && dist(p, r.lunge.at) < 1.2) { const c = r.pos; const d = dist(p, c) || 1; p = walk(p, { x: p.x - (p.z - c.z) / d * 2, z: p.z + (p.x - c.x) / d * 2 }); return { player: p, interact: o.pour }; }
      if (r.ash < 13 && !r.line.length) { p = walk(p, urn, 0.6); return { player: p }; }
      if (!o.around) { side += DT; p = walk(p, { x: 4 + Math.sin(side * 2), z: -8 + Math.cos(side * 2) }); return { player: p, interact: o.pour }; }
      const d = dist(p, r.pos); const a = Math.atan2(p.x - r.pos.x, p.z - r.pos.z) + 0.5; const R = 1.7;
      p = walk(p, { x: r.pos.x + Math.sin(a) * R, z: r.pos.z + Math.cos(a) * R }); return { player: p, interact: o.pour && d < 2.6 };
    };
  };
  test('vòng quanh nó mà rải cho kín, thấy nó chồm thì tránh: đủ ba vòng', () => {
    for (const seed of SEEDS) {
      const r = make(seed); const seen = play(r, ASH_TIME + 1, bot({ pour: true, around: true, dodge: true }));
      expect(seen.at(-1), `${seed}`).toBe('success'); expect(seen.filter((x) => x === 'ringShut')).toHaveLength(RINGS_NEED); expect(r.timeLeft, `${seed}`).toBeGreaterThan(12);
    }
  });
  test('không rải, hay khoanh vòng trống không thì thua', () => {
    for (const seed of SEEDS) {
      expect(play(make(seed), ASH_TIME + 1, bot({ pour: false, around: true, dodge: true })).at(-1)).toBe('fail');
      const empty = play(make(seed), ASH_TIME + 1, bot({ pour: true, around: false, dodge: true })); expect(empty).toContain('ringEmpty'); expect(empty.at(-1), `${seed}`).toBe('fail');
    }
  });
  test('rải tới đâu hao tro tới đó, tới lư hương thì đầy lại', () => {
    const r = make(); let x = -4; for (let i = 0; i < 60; i++) r.step(DT, { ...idle, player: { x: (x += 3 * DT), z: -1 }, interact: true }); expect(r.ash).toBeLessThan(ASH_MAX - 2);
    r.step(DT, { ...idle, player: urn }); expect(r.ash).toBe(ASH_MAX);
  });
  test('nó không bò qua được vệt tro', () => {
    const r = make(9); r.lay([{ x: -5, z: -3.5 }, { x: 5, z: -3.5 }]); for (let t = 0; t < 8; t += DT) { r.step(DT, { ...idle, player: { x: 0, z: -9.8 } }); expect(r.pos.z).toBeLessThan(-3.2); }
  });
});

describe('lăn vại bắt cổ', () => {
  const box = { minX: -4.4, maxX: 4.4, minZ: -9, maxZ: -1.2 }; const goal = { x: 0, z: -1.6 };
  const gu: Vec2[] = [{ x: -3.4, z: -2.6 }, { x: 3.4, z: -3 }, { x: -3.6, z: -5.6 }, { x: 3.4, z: -6 }, { x: -2, z: -8.2 }, { x: 2, z: -8.2 }, { x: 0.4, z: -6.4 }];
  const make = (seed = 3) => new RollRitual({ x: 0, z: -4 }, gu, goal, box, rngFrom(seed));
  const bot = (speed: number, steer = true) => {
    let p = { x: 0, z: -1.4 };
    return (r: RollRitual): In => {
      const j = r.jar; let to = r.state === 'home' ? goal : r.gu.filter((g) => !g.taken).sort((a, b) => dist(a.at, j) - dist(b.at, j))[0]?.at ?? goal;
      if (!steer) to = { x: 9, z: j.z };
      if (r.rush && r.rush.warn > 0) { const s = Math.abs((j.x - r.rush.from.x) * Math.cos(r.rush.yaw) - (j.z - r.rush.from.z) * Math.sin(r.rush.yaw)); if (s < 1.1 && steer) { const nx = Math.cos(r.rush.yaw); const nz = -Math.sin(r.rush.yaw); const k = (j.x * nx + (j.z + 5) * nz) > 0 ? -1 : 1; to = { x: j.x + nx * k * 3, z: j.z + nz * k * 3 }; } }
      const a = Math.atan2(j.x - to.x, j.z - to.z); const me = Math.atan2(p.x - j.x, p.z - j.z); const off = Math.atan2(Math.sin(a - me), Math.cos(a - me));
      if (Math.abs(off) < 0.3) p = walk(p, { x: j.x, z: j.z }, 0, speed);
      else { const n = me + Math.sign(off) * Math.min(Math.abs(off), 0.6); p = walk(p, { x: j.x + Math.sin(n) * 1.05, z: j.z + Math.cos(n) * 1.05 }, 0, speed); }
      return { player: p };
    };
  };
  test('đẩy vại lăn nuốt đủ bảy con rồi đưa về chân Tố Tố', () => {
    for (const seed of SEEDS) {
      const r = make(seed); const seen = play(r, ROLL_TIME + 1, bot(3)); expect(seen.at(-1), `${seed}`).toBe('success'); expect(seen.filter((x) => x === 'guIn')).toHaveLength(GU_NEED); expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('không đẩy thì hết giờ, đẩy sầm vào tường mãi thì vại nứt', () => {
    expect(play(make(), ROLL_TIME + 1, () => ({ player: { x: 5, z: 0 } })).at(-1)).toBe('fail');
    const seen = play(make(), ROLL_TIME + 1, bot(5.5, false)); expect(seen).toContain('jarCrack'); expect(seen.at(-1)).toBe('fail');
  });
  test('vại chỉ lăn khi bị đẩy, đẩy phía nào lăn phía kia, thả ra thì lăn chậm dần', () => {
    const r = make(); let z = -1.4; for (let i = 0; i < 80; i++) r.step(DT, { ...idle, player: { x: 0, z: (z -= 3 * DT) } }); const at = { ...r.jar }; expect(at.z).toBeLessThan(-5); expect(Math.abs(at.x)).toBeLessThan(0.3);
    for (let i = 0; i < 20; i++) r.step(DT, { ...idle, player: { x: 0, z } }); const mid = r.jar.z; for (let i = 0; i < 20; i++) r.step(DT, { ...idle, player: { x: 0, z } }); expect(mid).toBeLessThan(at.z); expect(mid - r.jar.z).toBeLessThan(at.z - mid);
  });
});

const IDS = [43, 44, 45, 46] as const;
const KEYS = { 43: 'o-giay', 44: 'thap-da', 45: 'tro-kim', 46: 'trung-luoc' } as const;
const PRIZES = { 43: 'den-ba-chi', 44: 've-xe-44', 45: 'cuon-phim', 46: 'dau-co-vai' } as const;
const WORDS = { 43: 'quay mặt vào gió', 44: 'vách bùn', 45: 'miệng cống', 46: 'giũ' } as const;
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
  expect(hint(43, { gale: true })).toContain('gió');
  expect(hint(43, { broods: 2 })).toContain('ma đói');
  expect(hint(44, { caged: true })).toContain('[attack]');
  expect(hint(44, { webbed: true })).toContain('bùn');
  expect(hint(45, { piped: true })).toContain('cống');
  expect(hint(45, { lane: true })).toContain('tóc');
  expect(hint(46, { stone: true })).toContain('[dodge]');
  expect(hint(46, { coil: true })).toContain('lửa');
  expect(hint(43, { ritual: 'windShade' })).toContain('[interact]');
  expect(hint(43, { ritual: 'windPay' })).toContain('[attack]');
  expect(hint(44, { ritual: 'towerWhip' })).toContain('[attack]');
  expect(hint(45, { ritual: 'ashPour' })).toContain('[interact]');
  expect(hint(46, { ritual: 'rollPush' })).toContain('vại');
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
    const c = { x: 0, z: -5 }; const four = [{ x: -4, z: -8 }, { x: 4, z: -8 }, { x: -4, z: -2 }, { x: 4, z: -2 }]; const box = { minX: -5, maxX: 5, minZ: -9, maxZ: -1 };
    const f = new CaseFight(() => s, (n) => { s = n; }, {
      caseId: id, stats: statsAt(id), difficulty: 'thuong', lamps: [], enemyPos: { x: 0, z: -5 }, rng: rngFrom(5),
      ...(id === 43 ? { wind: { road: four } } : id === 44 ? { tower: { stones: [...four, { x: 0, z: -9 }], base: c, from: four[1]! } } : id === 45 ? { ash: { from: c, box, urn: four[3]! } } : { roll: { jar: c, gu: [...four, ...four.slice(0, 3)], goal: { x: 0, z: -2 }, box } }),
    });
    f.combat.satKhi = 1;
    const input: FightInput = { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false, capture: true, interact: false };
    expect(f.step(DT, input).map((e) => e.type)).toContain('ritualStart');
    expect(!!(id === 43 ? f.wind : id === 44 ? f.tower : id === 45 ? f.ash : f.roll)).toBe(true);
    for (let t = 0; t < 120 && f.phase === 'ritual'; t += DT) f.step(DT, { ...input, capture: false });
    expect(f.phase).toBe('combat'); expect(f.combat.satKhi).toBeGreaterThan(1);
  });
});
test('không con nào trâu hơn một trận bình thường của phần này', () => { for (const id of IDS) expect(ENEMIES[caseById(id).enemy!].satKhi).toBeLessThanOrEqual(1300); });
