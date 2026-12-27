import { describe, expect, test } from 'vitest';
import { BOWS, BOW_STEP, BOW_TIME, BowRitual, type Way } from '../src/core/bowRitual';
import { CombatSim, type CombatEvent, type CombatInput } from '../src/core/combat';
import { fightHint, treatment } from '../src/core/guide';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { exportSave, importSave } from '../src/core/save';
import { newGame, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
import { dist, type EnemyDef, type Vec2 } from '../src/core/types';
import { DAWN, FIRE_REACH, GUARDS, VigilRitual } from '../src/core/vigilRitual';
import { caseById } from '../src/data/cases';
import { ENEMIES } from '../src/data/enemies';
import { RELICS } from '../src/data/relics';
import { CaseFight, type FightInput } from '../src/game/caseFight';

const DT = 1 / 60;
const FAR = { x: 0, z: 50 };
const rngFrom = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const idle = { player: FAR, facing: 0, interact: false, attack: false, capture: false };
type In = Partial<typeof idle>;
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const walk = (p: Vec2, to: Vec2, stop = 0, speed = 3): Vec2 => {
  const d = dist(p, to);
  if (d <= stop || d < 1e-6) return p;
  const k = Math.min(speed * DT, d - stop) / d;
  return { x: p.x + (to.x - p.x) * k, z: p.z + (to.z - p.z) * k };
};
function play<R extends { step(dt: number, i: typeof idle): { type: string }[] }>(r: R, seconds: number, bot: (r: R) => In): string[] {
  const seen: string[] = [];
  for (let t = 0; t < seconds; t += DT) {
    seen.push(...r.step(DT, { ...idle, ...bot(r) }).map((e) => e.type));
    if (seen.at(-1) === 'success' || seen.at(-1) === 'fail') break;
  }
  return seen;
}

const DUMMY: EnemyDef = {
  id: 'nga-quy', name: 'Thử', he: 'sat', satKhi: 1000, speed: 2.6,
  attacks: [{ id: 'mot', name: 'Một', telegraph: 0.6, range: 2.5, duongKhi: 10, tamTri: 0, cooldown: 2 }],
};
const sim = (enemy: EnemyDef, at: Vec2 = { x: 0, z: 1.5 }) => new CombatSim({
  stats: statsAt(20), max: statsAt(20), enemy, enemyPos: at, difficulty: 'thuong', angry: false, count: () => 9, rng: () => 0.5,
});
const run = (s: CombatSim, seconds: number, input: (t: number) => Partial<CombatInput>): CombatEvent[] => {
  const out: CombatEvent[] = [];
  for (let t = 0; t < seconds; t += DT) out.push(...s.step(DT, { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false, ...input(t) }));
  return out;
};

describe('tà vật đổi giai đoạn', () => {
  const boss: EnemyDef = { ...DUMMY, phases: [
    { below: 0.66, speed: 3, attacks: [{ ...DUMMY.attacks[0]!, id: 'hai' }] },
    { below: 0.36, speed: 3.4, attacks: [{ ...DUMMY.attacks[0]!, id: 'ba' }] },
  ] };
  test('một đòn mạnh cỡ nào cũng không nhảy cóc giai đoạn', () => {
    const s = sim(boss);
    s.satKhi = 661;
    const seen = run(s, 0.4, () => ({ attack: true }));
    expect(seen).toContainEqual({ type: 'phase', index: 1 });
    expect(s.phase).toBe(1);
    s.satKhi = 361;
    s.exposed = 4;
    const next = run(s, 0.5, () => ({ attack: true }));
    expect(next).toContainEqual({ type: 'phase', index: 2 });
    expect(s.satKhi).toBeGreaterThan(300);
  });
  test('sang giai đoạn thì đổi bộ đòn, đòn đang vung bị bỏ', () => {
    const s = sim(boss);
    run(s, 1.2, () => ({}));
    expect(s.telegraph?.def.id).toBe('mot');
    s.satKhi = 661;
    run(s, 0.02, () => ({ attack: true }));
    expect(s.telegraph).toBeNull();
    const seen = run(s, 4, () => ({})).flatMap((e) => (e.type === 'telegraph' ? [e.attack] : []));
    expect(seen.length).toBeGreaterThan(0);
    expect(new Set(seen)).toEqual(new Set(['hai']));
  });
  test('nghi thức hỏng, hồi sát khí thì vẫn ở giai đoạn cuối', () => {
    const s = sim(boss);
    s.satKhi = 361;
    run(s, 0.02, () => ({ attack: true }));
    run(s, 1, () => ({ attack: true }));
    expect(s.phase).toBe(2);
    s.restoreSatKhi(0.4);
    run(s, 1, () => ({}));
    expect(s.phase).toBe(2);
  });
});

describe('câu hỏi không được trả lời', () => {
  const asker: EnemyDef = { ...DUMMY, attacks: [{ id: 'hoi', name: 'Hỏi', telegraph: 1.5, range: 9, duongKhi: 20, tamTri: 10, cooldown: 5, hush: true }] };
  test('im lặng đứng nghe thì không sao', () => {
    const seen = run(sim(asker), 3.2, () => ({})).map((e) => e.type);
    expect(seen).toContain('telegraph');
    expect(seen).toContain('kept');
    expect(seen).not.toContain('playerHit');
  });
  test('vung roi hay dán bùa giữa câu hỏi thì trúng đòn, né cũng không thoát', () => {
    expect(run(sim(asker), 3.2, () => ({ attack: true, dodge: true })).map((e) => e.type)).toContain('playerHit');
    expect(run(sim(asker), 3.2, (t) => (Math.abs(t - 1.5) < 0.01 ? { talisman: 'tru-ta' } : {})).map((e) => e.type)).toContain('playerHit');
  });
  test('đánh trước lúc nó mở miệng thì không tính', () => {
    const s = sim(asker);
    const seen: string[] = [];
    for (let t = 0; t < 3.2; t += DT) seen.push(...s.step(DT, { playerPos: { x: 0, z: 0 }, facing: 0, attack: !s.telegraph, dodge: false }).map((e) => e.type));
    expect(seen).toContain('swing');
    expect(seen).not.toContain('playerHit');
  });
});

describe('cương thi săn theo hơi thở', () => {
  const corpse: EnemyDef = { ...DUMMY, speed: 1, attacks: [{ ...DUMMY.attacks[0]!, range: 1 }], breath: { still: 0.7, hold: 3, rest: 6, open: 2.5 } };
  test('đứng yên nín thở thì nó mất dấu, không đánh, không tới gần', () => {
    const s = sim(corpse, { x: 0, z: 4 });
    const seen = run(s, 1, () => ({})).map((e) => e.type);
    expect(seen).toContain('scentLost');
    const at = { ...s.enemyPos };
    run(s, 1, () => ({}));
    expect(dist(at, s.enemyPos)).toBe(0);
    expect(run(s, 2.5, () => ({})).map((e) => e.type)).toContain('scentFound');
  });
  test('đi lại thì nó không bao giờ mất dấu', () => {
    expect(run(sim(corpse, { x: 0, z: 6 }), 6, (t) => ({ playerPos: { x: Math.sin(t * 2) * 1.2, z: 0 } })).map((e) => e.type)).not.toContain('scentLost');
  });
  test('quất lúc nó mất dấu thì nó hở sườn, rồi phải chờ mới lừa được lần nữa', () => {
    const s = sim(corpse, { x: 0, z: 2 });
    run(s, 1, () => ({}));
    expect(s.lost).toBeGreaterThan(0);
    const seen = run(s, 0.1, () => ({ attack: true }));
    expect(seen).toContainEqual({ type: 'opened', seconds: 2.5 });
    expect(s.exposed).toBeGreaterThan(2);
    expect(s.lost).toBe(0);
    expect(run(s, 3, () => ({})).map((e) => e.type)).not.toContain('scentLost');
  });
});

describe('lạy ngược', () => {
  const front = { x: 0, z: 0 };
  const statue = { x: 0, z: -4 };
  const make = (seed = 3) => new BowRitual(front, statue, rngFrom(seed));
  const bot = (o: { clasp: boolean; way: (r: BowRitual) => Way }) => {
    let p = { x: 0.1, z: 0 };
    let n = 0;
    return (r: BowRitual): In => {
      n++;
      if (r.state === 'beat') {
        const z = r.mark!.z + (o.way(r) === 'toi' ? -1 : 1) * (BOW_STEP + 0.2);
        p = walk(p, { x: 0.1, z });
      }
      return { player: p, interact: o.clasp && r.state === 'beat' && !r.clasped && n % 2 === 0 };
    };
  };
  test('nến vàng lùi, nến xanh bước tới, chắp tay đủ: thắng', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, BOW_TIME + 1, bot({ clasp: true, way: (q) => q.way }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'bowRight')).toHaveLength(BOWS);
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(12);
    }
  });
  test('cứ làm theo lời bà ta mà lùi mãi thì thua; cứ xông tới mãi cũng thua', () => {
    for (const way of ['lui', 'toi'] as const) for (const seed of SEEDS) {
      expect(play(make(seed), BOW_TIME + 1, bot({ clasp: true, way: () => way })).at(-1), `${way} ${seed}`).toBe('fail');
    }
  });
  test('bước đúng mà quên chắp tay thì không tính', () => {
    const seen = play(make(), BOW_TIME + 1, bot({ clasp: false, way: (q) => q.way }));
    expect(seen).toContain('bowWrong');
    expect(seen).not.toContain('bowRight');
    expect(seen.at(-1)).toBe('fail');
  });
  test('có lúc nến đổi màu giữa chừng, ai chỉ nhìn lúc đầu thì sai', () => {
    let first: Way = 'lui';
    let was = '';
    const all = SEEDS.map((s) => play(make(s), BOW_TIME + 1, bot({ clasp: true, way: (q) => { if (was !== 'beat') first = q.way; was = q.state; return first; } })));
    expect(all.flat()).toContain('bowTurn');
    expect(all.flat()).toContain('bowWrong');
  });
  test('đổi màu xong vẫn đủ giờ để bước lại', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      // Làm đúng thì mới có nhịp đổi màu
      let left = 9;
      const go = bot({ clasp: true, way: (q) => q.way });
      for (let t = 0; t < BOW_TIME; t += DT) if (r.step(DT, { ...idle, ...go(r) }).some((e) => e.type === 'bowTurn')) left = Math.min(left, r.left);
      expect(left).toBeGreaterThan((2 * BOW_STEP + 0.4) / 3 + 0.5);
    }
  });
  test('bỏ ra xa tượng thì hỏng', () => {
    const seen = play(make(), BOW_TIME + 1, () => ({}));
    expect(seen).toContain('bowWrong');
    expect(seen.at(-1)).toBe('fail');
  });
});

describe('giữ cửa tới sáng', () => {
  const lanes = [-3, -1, 1, 3].map((x) => ({ x, z: 0 }));
  const make = (seed = 3) => new VigilRitual(lanes, rngFrom(seed));
  const bot = (o: { shield: boolean; pay: boolean }) => {
    let p = { x: 0, z: 0.2 };
    let n = 0;
    return (r: VigilRitual): In => {
      n++;
      const w = [...r.waves].sort((a, b) => a.left - b.left)[0];
      if (!w) return { player: p };
      p = walk(p, lanes[w.lane]!, 0.2);
      const here = dist(p, lanes[w.lane]!) < FIRE_REACH;
      return { player: p, attack: o.shield && here && w.kind === 'hy' && w.left < 0.5, interact: o.pay && here && w.kind === 'tang' && n % 2 === 0 };
    };
  };
  test('lửa đỏ thì che ô, lửa trắng thì rải tiền: cầm cự được tới sáng', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, DAWN + 1, bot({ shield: true, pay: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(r.guards, `${seed}`).toBeGreaterThanOrEqual(GUARDS - 1);
      expect(seen).toContain('fireHeld');
      expect(seen).toContain('firePaid');
    }
  });
  test('đứng yên, chỉ che ô, hoặc chỉ rải tiền đều không giữ nổi', () => {
    for (const o of [{ shield: false, pay: false }, { shield: true, pay: false }, { shield: false, pay: true }]) for (const seed of SEEDS) {
      expect(play(make(seed), DAWN + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
  });
  test('giữ ô mở mãi thì nan ô cháy nóng, sập lại', () => {
    const seen = play(make(), 6, () => ({ player: lanes[0]!, attack: true }));
    expect(seen).toContain('umbrellaJam');
    expect(seen).toContain('umbrellaReady');
  });
  test('rải tiền vào lửa đỏ thì lửa bùng nhanh hơn', () => {
    const r = make();
    for (let t = 0; t < 20 && !r.waves.some((w) => w.kind === 'hy'); t += DT) r.step(DT, idle);
    const w = r.waves.find((x) => x.kind === 'hy')!;
    const was = w.left;
    const out = r.step(DT, { ...idle, player: lanes[w.lane]!, interact: true });
    expect(out.map((e) => e.type)).toContain('paperWasted');
    expect(w.left).toBeLessThan(was - 0.3);
  });
  test('hai luồng lửa liền nhau luôn kịp chạy tới', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      let last: { lane: number; at: number } | null = null;
      for (let t = 0; t < DAWN; t += DT) for (const e of r.step(DT, idle)) if (e.type === 'fireCome') {
        const at = t + r.waves.at(-1)!.left;
        if (last) expect(at - last.at, `${seed} ${t.toFixed(1)}`).toBeGreaterThan((dist(lanes[last.lane]!, lanes[e.lane]!) - FIRE_REACH) / 3);
        last = { lane: e.lane, at };
      }
    }
  });
});

const PLAN = [
  { id: 19, enemy: 'bach-mao-cuong', item: 'dui-go-tao', strong: 'go-tao', relic: 'nguyen-luc-thach' },
  { id: 20, enemy: 'hong-bach-sat', item: 'tien-giay', strong: 'long-ga', relic: 'chu-hy-chay' },
] as const;
const lanes = [-3, -1, 1, 3].map((x) => ({ x, z: 0 }));
const ritualOpts = { 19: { bow: { front: { x: 0, z: 0 }, statue: { x: 0, z: -4 } } }, 20: { vigil: { lanes } } };
for (const { id, enemy, item, strong, relic } of PLAN) describe(`vụ ${id}`, () => {
  const c = caseById(id);
  const known = (): GameState => {
    const s = guess(c.clues.slice(0, 3).reduce((a, x) => addClue(a, id, x.id), newGame()), id, c.he).state;
    return { ...s, tuVi: (c.level - 1) * 100, items: { ...s.items, [item]: 1 } };
  };
  const setup = () => {
    const b = { state: known() };
    const fight = new CaseFight(() => b.state, (s) => { b.state = s; }, {
      caseId: id, stats: statsAt(c.level), difficulty: 'thuong', lamps: [], enemyPos: { x: 0, z: 0 }, rng: rngFrom(9), ...ritualOpts[id],
    });
    return { box: b, fight };
  };
  const base: FightInput = { playerPos: FAR, facing: 0, attack: false, dodge: false, capture: false, interact: false };
  test('đủ dữ liệu, đúng tà vật, món mấu chốt và phần thưởng', () => {
    expect(c.playable).toBe(true);
    expect(c.enemy).toBe(enemy);
    expect(ENEMIES[enemy].he).toBe(c.he);
    expect(c.key).toMatchObject({ item, qty: 1 });
    expect(c.clues).toHaveLength(5);
    expect(c.after?.length).toBeGreaterThan(20);
    expect(c.reward.relic).toBe(relic);
    expect(RELICS[relic]).toBeTruthy();
  });
  test('thắng hết các vụ trước là vừa đủ cấp', () => {
    let tuVi = 0;
    for (let i = 1; i < id; i++) tuVi += caseById(i).reward.tuVi;
    expect(1 + Math.floor(tuVi / 100)).toBeGreaterThanOrEqual(c.level);
  });
  test('thiếu cấp hoặc thiếu món thì không thu phục được', () => {
    const s = known();
    expect(captureBlockers(s, id, 0.1)).toEqual([]);
    expect(captureBlockers({ ...s, items: { ...s.items, [item]: 0 } }, id, 0.1)).toEqual(['thieu-mon']);
    expect(captureBlockers({ ...s, tuVi: 0 }, id, 0.1)).toEqual(['thieu-cap']);
  });
  test('lời nhắc nêu món khắc đang mang; cách trị đánh số liền nhau, có kể cách thu phục', () => {
    const s = known();
    const armed: GameState = { ...s, items: { ...s.items, [strong]: 2 }, loadout: { ...s.loadout, items: [strong, null, null] } };
    expect(fightHint(armed, id, { ratio: 1, exposed: false, ritual: null }, (a) => a)).toMatch(/\(item1\)/);
    const steps = treatment(s, id);
    const nums = steps.flatMap((x) => x.title.match(/^Cách (\d+)/)?.[1] ?? []).map(Number);
    expect(nums).toEqual(nums.map((_, i) => i + 1));
    expect(steps.at(-1)!.text.length).toBeGreaterThan(90);
    expect(steps.some((x) => (id === 19 ? /nín thở|đứng yên/i : /hỏi/i).test(x.title + x.text))).toBe(true);
  });
  test('nghi thức hỏng thì nó hồi sức, món mấu chốt còn nguyên', () => {
    const { box: b, fight } = setup();
    fight.combat.satKhi = 10;
    fight.step(DT, { ...base, capture: true });
    expect(fight.phase).toBe('ritual');
    expect(fight.bow ?? fight.vigil).not.toBeNull();
    for (let t = 0; t < 100 && fight.phase === 'ritual'; t += DT) fight.step(DT, base);
    expect(fight.phase).toBe('combat');
    expect(fight.combat.satKhi / fight.combat.satKhiMax).toBeGreaterThan(0.39);
    expect(b.state.items[item]).toBe(1);
    expect(fight.bow ?? fight.vigil).toBeNull();
  });
  test('xong nghi thức thì mất món mấu chốt', () => {
    const { box: b, fight } = setup();
    fight.combat.satKhi = 10;
    fight.step(DT, { ...base, capture: true });
    (fight.bow ?? fight.vigil)!.step = () => [{ type: 'success' }] as never;
    fight.step(DT, base);
    expect(fight.phase).toBe('won');
    expect(b.state.items[item]).toBe(0);
  });
});

test('trùm cuối có đủ ba giai đoạn, giai đoạn nào cũng có đòn riêng; khách giấy chỉ ra từ lượt tang', () => {
  const { attacks, phases } = ENEMIES['hong-bach-sat'];
  expect(phases).toHaveLength(2);
  const sets = [attacks, ...phases!.map((p) => p.attacks)].map((l) => l.map((a) => a.id));
  expect(new Set(sets.map((s) => s.join())).size).toBe(3);
  expect(phases!.at(-1)!.below).toBeGreaterThan(0.2);
  const b = { state: newGame() };
  const f = new CaseFight(() => b.state, (s) => { b.state = s; }, {
    caseId: 20, stats: { ...statsAt(20), duongKhi: 1e6 }, difficulty: 'thuong', lamps: [], enemyPos: { x: 0, z: 0 }, rng: rngFrom(9),
    papers: { doors: lanes.slice(0, 3), move: (p, d) => ({ x: p.x + d.x, z: p.z + d.z }), from: 1 },
  });
  const base: FightInput = { playerPos: { x: 0, z: 9 }, facing: 0, attack: false, dodge: false, capture: false, interact: false };
  for (let t = 0; t < 12; t += DT) f.step(DT, base);
  expect(f.papers!.list).toHaveLength(0);
  f.combat.phase = 1;
  for (let t = 0; t < 8; t += DT) f.step(DT, base);
  expect(f.papers!.list).toHaveLength(3);
});

test('mọi lời nhắc của hai nghi thức mới đều có chữ và nêu đúng phím', () => {
  const s = newGame();
  const say = (id: number, ritual: string) => fightHint(s, id, { ratio: 0.1, exposed: false, ritual: ritual as never }, (a) => `<${a}>`);
  expect(say(19, 'bowWait')).toMatch(/nến/i);
  expect(say(19, 'clasp')).toMatch(/<interact>/);
  expect(say(19, 'stepBack')).toMatch(/lùi/i);
  expect(say(19, 'stepUp')).toMatch(/tới/i);
  expect(say(20, 'fireWait')).toMatch(/lửa/i);
  expect(say(20, 'fireRed')).toMatch(/<attack>/);
  expect(say(20, 'fireWhite')).toMatch(/<interact>/);
  expect(say(20, 'jam')).toMatch(/ô/);
  const v = { ratio: 0.9, exposed: false, ritual: null };
  expect(fightHint(s, 20, { ...v, hush: true }, (a) => a)).toMatch(/đừng/i);
  expect(fightHint({ ...s, cases: { 19: { clues: [], identified: true, wrong: false, cluesAtLastGuess: 0, cleared: false } } }, 19, { ...v, lost: true }, (a) => a)).toMatch(/mất dấu/i);
});

test('bản lưu từ màn 18, chưa có món mới, vẫn đọc được', () => {
  const old = JSON.parse(exportSave(newGame()));
  for (const k of ['dui-go-tao', 'tien-giay']) delete old.items[k];
  const back = importSave(JSON.stringify(old))!;
  for (const k of ['dui-go-tao', 'tien-giay'] as const) expect(back.items[k]).toBe(0);
});

describe('Hồng Bạch Sát đánh hụt thì hở sườn', () => {
  const foe = ENEMIES['hong-bach-sat'];
  test('lùi khỏi vòng đỏ là nó hở, quất roi được gấp đôi', () => {
    const s = sim(foe, { x: 0, z: 1.5 });
    const seen: CombatEvent[] = [];
    // Đứng gần cho nó ra đòn, thấy vòng đỏ thì lùi xa; câu hỏi thì im lặng chờ qua
    for (let t = 0; t < 12; t += DT) {
      const away = !!s.telegraph && !s.telegraph.def.hush;
      seen.push(...s.step(DT, { playerPos: { x: 0, z: away ? s.enemyPos.z - 8 : s.enemyPos.z - 1.5 }, facing: 0, attack: false, dodge: false }));
    }
    expect(seen.some((e) => e.type === 'missed')).toBe(true);
    expect(seen).toContainEqual({ type: 'opened', seconds: foe.whiff });
  });
  const seen20 = guess(caseById(20).clues.slice(0, 3).reduce((a, x) => addClue(a, 20, x.id), newGame()), 20, 'sat').state;
  test('sổ tay dặn né rồi đánh trả, không nói lẫn chuyện da cứng của Tiểu Mỹ', () => {
    const text = treatment(seen20, 20).map((x) => x.title + x.text).join('\n');
    expect(text).toMatch(/đánh hụt/i);
    expect(text).not.toMatch(/cứng như sắt/i);
  });
});
