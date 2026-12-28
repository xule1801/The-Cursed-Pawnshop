import { describe, expect, test } from 'vitest';
import { COVER_HITS, CombatSim, DEBT_MAX, type CombatConfig, type CombatEvent, type CombatInput } from '../src/core/combat';
import { CATCHES, FOG_TIME, FogRitual, HITS_WRONG } from '../src/core/fogRitual';
import { BATS, CRACKS, GLASS_TIME, GlassRitual } from '../src/core/glassRitual';
import { fightHint, treatment } from '../src/core/guide';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { BURN_NEED, HEAT_HIGH, HEAT_LOW, KILN_TIME, KilnRitual } from '../src/core/kilnRitual';
import { exportSave, importSave } from '../src/core/save';
import { newGame, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
import { dist, type EnemyDef, type Vec2 } from '../src/core/types';
import { LIDS_NEED, LID_WRONGS, WEIGH_TIME, WeighRitual } from '../src/core/weighRitual';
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


describe('tiếng gào khắp hang', () => {
  const foe: EnemyDef = { ...DUMMY, attacks: [{ ...DUMMY.attacks[0]!, telegraph: 1, range: 14, wave: true, cooldown: 3 }] };
  const pillar = { x: 0, z: 2 };
  const make = () => wake(sim(foe, { x: 0, z: 7 }, { cover: [{ ...pillar }] }));
  test('đứng ngoài trống thì trúng, dù xa', () => {
    const seen = names(run(make(), 1.1, () => ({})));
    expect(seen).not.toContain('playerHit');
    expect(names(run(make(), 1.1, () => ({ playerPos: { x: 4, z: 0 } })))).toContain('playerHit');
  });
  test('nấp sau cột thì cột đỡ thay, nó hụt hơi hở sườn; cột chịu được ít lần rồi vỡ', () => {
    const s = make();
    const seen = names(run(s, 1.1, () => ({ playerPos: { x: 0, z: 0.8 } })));
    expect(seen).toContain('coverHeld');
    expect(s.exposed).toBeGreaterThan(1.5);
    expect(s.covers[0]!.left).toBe(COVER_HITS - 1);
    const rest = names(run(s, 12, () => ({ playerPos: { x: 0, z: 0.8 } })));
    expect(rest).toContain('coverBroken');
    expect(rest.indexOf('playerHit')).toBeGreaterThan(rest.indexOf('coverBroken'));
  });
  test('đứng trước cột, hay nấp cột mà lệch sang bên, thì không được che', () => {
    expect(names(run(make(), 1.1, () => ({ playerPos: { x: 0, z: 3 } })))).toContain('playerHit');
    expect(names(run(make(), 1.1, () => ({ playerPos: { x: 1.8, z: 0.8 } })))).toContain('playerHit');
  });
  test('né đúng lúc thì khỏi cần cột', () => {
    const s = make();
    expect(names(run(s, 1.1, (t) => ({ playerPos: { x: 4, z: 0 }, dodge: t > 0.85 })))).not.toContain('playerHit');
  });
});

describe('vòng chấn động', () => {
  const foe: EnemyDef = { ...DUMMY, attacks: [{ ...DUMMY.attacks[0]!, telegraph: 1, range: 9, ripple: 6, cooldown: 60 }] };
  const make = () => wake(sim(foe, { x: 0, z: 6 }));
  test('nện xuống chưa đau, vòng lan tới chân mới trúng, một lần thôi', () => {
    const s = make();
    const first = names(run(s, 1.1, () => ({})));
    expect(first).toContain('quake');
    expect(first).not.toContain('playerHit');
    expect(s.exposed).toBeGreaterThan(1.5);
    expect(names(run(s, 1.8, () => ({}))).filter((n) => n === 'playerHit')).toHaveLength(1);
    expect(s.ripple).toBeNull();
  });
  test('nhảy qua đúng lúc vòng tới thì thoát', () => {
    const s = make();
    let used = false;
    const seen = names(run(s, 3, () => { const now = !used && !!s.ripple && s.ripple.r > 5.2; if (now) used = true; return { dodge: now }; }));
    expect(seen).toContain('dodged');
    expect(seen).not.toContain('playerHit');
  });
  test('đứng ngoài tầm thì vòng tắt trước khi tới', () => {
    expect(names(run(make(), 3, () => ({ playerPos: { x: 0, z: -4 } })))).not.toContain('playerHit');
  });
});

describe('cắt trộm lọn tóc', () => {
  const foe: EnemyDef = { ...DUMMY, speed: 2, attacks: [{ ...DUMMY.attacks[0]!, telegraph: 1, range: 6, snip: 6, cooldown: 60 }] };
  const cut = () => { const s = wake(sim(foe, { x: 0, z: 2 })); const seen = run(s, 1.1, () => ({})); return { s, seen }; };
  test('trúng thì mất lọn tóc, nó cầm tóc chạy ra xa chứ không đánh', () => {
    const { s, seen } = cut();
    expect(names(seen)).toContain('snipped');
    const was = dist(s.enemyPos, { x: 0, z: 0 });
    run(s, 1.5, () => ({}));
    expect(dist(s.enemyPos, { x: 0, z: 0 })).toBeGreaterThan(was + 1.5);
  });
  test('quất trúng hai roi trước khi hết giờ thì giành lại được, nó hở sườn', () => {
    const { s } = cut();
    const seen = names(run(s, 3, () => ({ playerPos: { x: s.enemyPos.x, z: s.enemyPos.z - 1.2 }, attack: true })));
    expect(seen).toContain('lockBack');
    expect(seen).not.toContain('shaved');
    expect(s.lock).toBeNull();
  });
  test('để hết giờ thì bị cạo âm đầu, mất nhiều tâm trí', () => {
    const { s } = cut();
    const was = s.stats.tamTri;
    expect(names(run(s, 6.1, () => ({})))).toContain('shaved');
    expect(s.stats.tamTri).toBeLessThan(was - 15);
  });
});

describe('vàng của chậu tụ bảo', () => {
  const gild: EnemyDef = { ...DUMMY, attacks: [{ ...DUMMY.attacks[0]!, telegraph: 1, range: 9, gild: 5, cooldown: 60 }] };
  const claim: EnemyDef = { ...DUMMY, attacks: [{ ...DUMMY.attacks[0]!, telegraph: 1, range: 12, collect: 11, cooldown: 60 }] };
  test('vàng rơi quanh người chứ không rơi trúng chân; giẫm vào thì được dương khí mà mắc nợ', () => {
    const s = wake(sim(gild, { x: 0, z: 5 }));
    expect(names(run(s, 1.1, () => ({})))).toContain('goldOut');
    expect(s.coins).toHaveLength(5);
    s.stats.duongKhi = 50;
    const at = { ...s.coins[0]!.at };
    expect(names(run(s, 0.05, () => ({ playerPos: at })))).toContain('goldTaken');
    expect(s.debt).toBe(1);
    expect(s.stats.duongKhi).toBeGreaterThan(50);
  });
  test('quất vào vàng thì vỡ, không mắc nợ', () => {
    const s = wake(sim(gild, { x: 0, z: 5 }));
    run(s, 1.1, () => ({}));
    const at = s.coins[0]!.at;
    expect(names(run(s, 0.05, () => ({ attack: true, facing: yawTo({ x: 0, z: 0 }, at) })))).toContain('goldBroken');
    expect(s.debt).toBe(0);
  });
  test('đòi nợ: nợ bao nhiêu trả gấp bấy nhiêu, né không được; không nợ thì nó đói lả, hở sườn', () => {
    const s = wake(sim(claim, { x: 0, z: 5 }));
    s.debt = 3;
    const was = s.stats.duongKhi;
    expect(names(run(s, 1.1, (t) => ({ dodge: t > 0.85 })))).toContain('debtPaid');
    expect(s.stats.duongKhi).toBeCloseTo(was - 33, 0);
    expect(s.debt).toBe(0);
    const q = wake(sim(claim, { x: 0, z: 5 }));
    const seen = names(run(q, 1.1, () => ({})));
    expect(seen).toContain('noDebt');
    expect(seen).not.toContain('playerHit');
    expect(q.exposed).toBeGreaterThan(2);
  });
  test('đang nợ thì mỗi roi trúng trả bớt một thỏi, roi ấy ăn nửa sức', () => {
    const s = sim({ ...DUMMY, attacks: [] });
    s.debt = 1;
    const half = hits(run(s, 0.05, () => ({ attack: true })))[0]!;
    expect(s.debt).toBe(0);
    expect(half).toBeCloseTo(hits(run(sim({ ...DUMMY, attacks: [] }), 0.05, () => ({ attack: true })))[0]! / 2);
    expect(DEBT_MAX).toBeGreaterThan(3);
  });
});

describe('giơ gương soi chân tướng', () => {
  const perches = [{ x: -3.4, z: -8 }, { x: 3.4, z: -8 }, { x: -3.6, z: -3 }, { x: 3.6, z: -3 }, { x: 0, z: -5.5 }];
  const make = (seed = 3) => new GlassRitual(perches, rngFrom(seed));
  const bot = (o: { lower: boolean; face: boolean; move: boolean }) => {
    let p = { x: 0, z: -1 };
    return (r: GlassRitual): In => {
      if (o.move) p = walk(p, r.at, 2.6);
      return { player: p, facing: yawTo(p, r.at) + (o.face ? 0 : Math.PI), interact: !(o.lower && r.cry) };
    };
  };
  test('soi thẳng mặt, nó sắp gào thì hạ gương: năm con dơi tan hết, còn dư giờ', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, GLASS_TIME + 1, bot({ lower: true, face: true, move: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'batAsh')).toHaveLength(BATS);
      expect(seen).not.toContain('glassCracked');
      expect(seen).toContain('cryWarn');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('giữ gương mãi, quay lưng, hay đứng xa đều thua', () => {
    for (const o of [{ lower: false, face: true, move: true }, { lower: true, face: false, move: true }, { lower: true, face: true, move: false }]) for (const seed of SEEDS) {
      expect(play(make(seed), GLASS_TIME + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
    expect(play(make(), GLASS_TIME + 1, bot({ lower: false, face: true, move: true })).filter((x) => x === 'glassCracked')).toHaveLength(CRACKS);
  });
});

describe('Hoa Tỷ ngửi dấu cân', () => {
  const pig = { x: 0, z: -1.6 };
  const lids = [{ x: -4, z: -3.6 }, { x: -2.6, z: -7 }, { x: 0, z: -8 }, { x: 2.6, z: -7 }, { x: 4, z: -3.6 }];
  const make = (seed = 3) => new WeighRitual(pig, lids, rngFrom(seed));
  const bot = (o: { feed: boolean; read: boolean; dodge: boolean }) => {
    let p = { x: 0, z: -3 };
    return (r: WeighRitual): In => {
      if (r.state === 'feed') { p = walk(p, pig, 0.8); return { player: p, interact: o.feed && dist(p, pig) < 1.2 }; }
      if (r.state === 'sniff') return { player: p };
      if (r.drop && o.dodge && dist(p, r.drop.at) < 1.25) { p = walk(p, { x: p.x + (p.x > 0 ? -1 : 1), z: p.z + 0.4 }, 0, 5.5); return { player: p }; }
      const goal = lids[o.read ? r.real : (r.real + 1) % lids.length]!;
      p = walk(p, goal, 0.5);
      return { player: p, interact: dist(p, goal) < 1 };
    };
  };
  test('cho táo, nhìn nó giậm chân ở nắp nào, lau dấu ở đó: đủ ba lượt', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, WEIGH_TIME + 1, bot({ feed: true, read: true, dodge: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'markWiped')).toHaveLength(LIDS_NEED);
      expect(seen).not.toContain('weightHit');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('không cho ăn, lau bừa đều thua; đứng yên dưới quả cân thì mất giờ', () => {
    for (const seed of SEEDS) {
      expect(play(make(seed), WEIGH_TIME + 1, bot({ feed: false, read: true, dodge: true })).at(-1)).toBe('fail');
      const seen = play(make(seed), WEIGH_TIME + 1, bot({ feed: true, read: false, dodge: true }));
      expect(seen.at(-1)).toBe('fail');
      expect(seen.filter((x) => x === 'markWrong')).toHaveLength(LID_WRONGS);
    }
    expect(play(make(), 40, bot({ feed: true, read: true, dodge: false }))).toContain('weightHit');
  });
  test('mỗi lượt nó ngửi ba nắp, đúng một nắp nó giậm chân', () => {
    const r = make();
    const real: boolean[] = [];
    let p = pig;
    for (let t = 0; t < 20 && r.state !== 'wipe'; t += DT) for (const e of r.step(DT, { ...idle, player: p, interact: true })) if (e.type === 'sniffed') { real.push(e.real); if (e.real) expect(e.lid).toBe(r.real); }
    expect(real).toHaveLength(3);
    expect(real.filter(Boolean)).toHaveLength(1);
  });
});

describe('lau gương tìm kẻ không mặt', () => {
  const chairs = [-4, -2, 0, 2, 4].map((x) => ({ x, z: -7 }));
  const make = (seed = 3) => new FogRitual(chairs, rngFrom(seed));
  const bot = (o: { wipe: boolean; read: boolean; hit: boolean }) => {
    let p = { x: 0, z: -5 };
    return (r: FogRitual): In => {
      const known = r.clear.findIndex((c, i) => c > 0 && (i === r.real) === o.read);
      if (known >= 0 && o.hit) { p = walk(p, chairs[known]!, 0.6); return { player: p, attack: dist(p, chairs[known]!) < 1 }; }
      if (!o.wipe) return { player: p };
      const next = chairs.map((c, i) => ({ c, i })).filter(({ i }) => r.clear[i]! <= 0).sort((a, b) => dist(a.c, p) - dist(b.c, p))[0];
      if (!next) return { player: p };
      p = walk(p, next.c, 0.5);
      return { player: p, interact: dist(p, next.c) < 0.9 };
    };
  };
  test('lau gương, ai không có mặt thì quất: bắt đủ ba lần', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, FOG_TIME + 1, bot({ wipe: true, read: true, hit: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'faceCaught')).toHaveLength(CATCHES);
      expect(seen).not.toContain('customerHit');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('quất nhầm khách, chỉ lau mà không quất, hay đứng nhìn đều thua', () => {
    for (const o of [{ wipe: true, read: false, hit: true }, { wipe: true, read: true, hit: false }, { wipe: false, read: true, hit: true }]) for (const seed of SEEDS) {
      expect(play(make(seed), FOG_TIME + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
    expect(play(make(), FOG_TIME + 1, bot({ wipe: true, read: false, hit: true })).filter((x) => x === 'customerHit')).toHaveLength(HITS_WRONG);
  });
  test('lộ mặt rồi thì còn hơn hai giây để quất trước khi cô ta đổi ghế', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      let gap = 0; let shown = -1; let p = { x: 0, z: -7 };
      for (let t = 0; t < 40 && !gap; t += DT) {
        const goal = chairs[r.real]!; p = walk(p, goal, 0.3);
        for (const e of r.step(DT, { ...idle, player: p, interact: true })) { if (e.type === 'glassClear' && e.blank) shown = t; if (e.type === 'seatSwap' && shown >= 0) gap = t - shown; }
      }
      expect(gap, `${seed}`).toBeGreaterThan(2);
    }
  });
});

describe('nung lại cái chậu', () => {
  const kilns = [{ x: -4, z: -7 }, { x: 0, z: -8 }, { x: 4, z: -7 }]; const wood = { x: 0, z: -2.6 };
  const make = (seed = 3) => new KilnRitual(kilns, wood, rngFrom(seed));
  const bot = (o: { feel: boolean; stoke: 'right' | 'never' | 'always'; cut: boolean }) => {
    let p = { x: 0, z: -5 }; let n = 0;
    return (r: KilnRitual): In => {
      if (r.state === 'probe') {
        const goal = kilns[o.feel ? n : (r.real + 1) % 3]!;
        p = walk(p, goal, 0.7);
        if (dist(p, goal) > 0.8) return { player: p };
        if (o.feel && r.tremble(p) < 0.9) { n++; return { player: p }; }
        return { player: p, interact: true };
      }
      const k = kilns[r.real]!;
      if (r.arm && o.cut) { p = walk(p, k, 0.8); return { player: p, facing: yawTo(p, k), attack: dist(p, k) < 1.2 }; }
      if (o.stoke === 'never') return { player: p };
      if (!r.carry) { p = walk(p, wood, 0.7); return { player: p, interact: dist(p, wood) < 1 }; }
      p = walk(p, k, 0.8);
      return { player: p, interact: dist(p, k) < 1 && (o.stoke === 'always' || r.heat < 0.62) };
    };
  };
  test('dò đúng lò, giữ lửa vừa, chặt tay khói: chậu hết oán khí, còn dư giờ', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, KILN_TIME + 1, bot({ feel: true, stoke: 'right', cut: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen).not.toContain('coldKiln');
      expect(r.burn).toBeGreaterThanOrEqual(BURN_NEED);
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('đặt nhầm lò, để lửa tàn, hay bỏ mặc tay khói đều không xong', () => {
    for (const seed of SEEDS) {
      expect(play(make(seed), KILN_TIME + 1, bot({ feel: false, stoke: 'right', cut: true })).at(-1)).toBe('fail');
      expect(play(make(seed), KILN_TIME + 1, bot({ feel: true, stoke: 'never', cut: true })).at(-1)).toBe('fail');
      expect(play(make(seed), KILN_TIME + 1, bot({ feel: true, stoke: 'right', cut: false }))).toContain('armSmother');
    }
  });
  test('chỉ lò đúng mới làm chậu run mạnh; lửa quá tay thì nứt men, lùi lại', () => {
    const r = make();
    kilns.forEach((k, i) => expect(r.tremble(k) > 0.9).toBe(i === r.real));
    expect(HEAT_LOW).toBeLessThan(HEAT_HIGH);
    r.step(DT, { ...idle, player: kilns[r.real]!, interact: true });
    expect(r.state).toBe('fire');
    r.burn = 8; r.heat = 0.98; r.carry = true;
    const seen: string[] = [];
    for (let t = 0; t < 1.5; t += DT) seen.push(...r.step(DT, { ...idle, player: kilns[r.real]!, interact: true }).map((e) => e.type));
    expect(seen).toContain('overheat');
    expect(r.burn).toBeLessThan(8);
  });
});

const IDS = [35, 36, 37, 38] as const;
const KEYS = { 35: 'guong-dong', 36: 'gio-tao', 37: 'den-dau', 38: 'cui-kho' } as const;
const PRIZES = { 35: 'luan-hoi-kinh', 36: 'qua-can', 37: 'dao-cao', 38: 'tu-am-bon' } as const;
const WORDS = { 35: 'cột đá', 36: 'vòng chấn động', 37: 'lọn tóc', 38: 'nợ' } as const;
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
  const hint = (id: number, v: object) => fightHint(knownAt(id), id, { ...base, ...v }, key as never);
  expect(hint(35, { wave: true })).toContain('cột');
  expect(hint(36, { ripple: true })).toContain('[dodge]');
  expect(hint(37, { snipped: true })).toContain('tóc');
  expect(hint(38, { debt: 2 })).toContain('nợ');
  expect(hint(38, { ritual: 'kilnArm' })).toContain('[attack]');
  expect(hint(35, { ritual: 'glassLower' })).toContain('gương');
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
      ...(id === 35 ? { glass: { perches: [...four, c] } } : id === 36 ? { weigh: { pig: c, lids: [...four, { x: 0, z: -1 }] } } : id === 37 ? { fog: { chairs: [...four, c] } } : { kiln: { kilns: four.slice(0, 3), wood: c } }),
    });
    f.combat.satKhi = 1;
    const input: FightInput = { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false, capture: true, interact: false };
    expect(f.step(DT, input).map((e) => e.type)).toContain('ritualStart');
    expect(!!(id === 35 ? f.glass : id === 36 ? f.weigh : id === 37 ? f.fog : f.kiln)).toBe(true);
    for (let t = 0; t < 120 && f.phase === 'ritual'; t += DT) f.step(DT, { ...input, capture: false });
    expect(f.phase).toBe('combat');
    expect(f.combat.satKhi).toBeGreaterThan(1);
  });
});

test('không con nào trâu hơn một trận bình thường của phần này', () => {
  for (const id of IDS) expect(ENEMIES[caseById(id).enemy!].satKhi).toBeLessThanOrEqual(1300);
});
test('quả cân hở sườn thì không nhắc chất nhờn của con lươn', () => {
  const text = fightHint(knownAt(36), 36, { ratio: 0.9, exposed: true, ritual: null }, (a) => `<${a}>`);
  expect(text).not.toMatch(/nhờn/);
  expect(text).toContain('<attack>');
});
test('sổ tay màn 36 tả quả cân sắt, không tả da nhớt, và không nhắc vai nặng hai lần', () => {
  const list = treatment(knownAt(36), 36);
  expect(list.map((x) => x.text).join()).not.toMatch(/nhớt|nhờn/);
  expect(list.find((x) => x.title === 'Khi roi quất trượt')!.text).toMatch(/sắt/);
  expect(list.filter((x) => /vai nặng/.test(x.title))).toHaveLength(1);
});
