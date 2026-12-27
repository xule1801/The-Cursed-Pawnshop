import { describe, expect, test } from 'vitest';
import { CombatSim } from '../src/core/combat';
import { fightHint, treatment } from '../src/core/guide';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { BRICK_RADIUS, NAIL_RANGE, NAIL_TIME, NailRitual } from '../src/core/nailRitual';
import { CAGES_LOST, SALT_NEED, SALT_RANGE, SALT_TIME, SaltRitual } from '../src/core/saltRitual';
import { exportSave, importSave } from '../src/core/save';
import { newGame, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
import { ARM_RADIUS, FACE_HITS, STRIKE_REACH, TIDE_TIME, TideRitual } from '../src/core/tideRitual';
import { dist, type Vec2 } from '../src/core/types';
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

describe('nhổ ba khóa hồn đinh', () => {
  const coffin = { x: 0, z: 0 };
  const posts = [{ x: -5, z: -2 }, { x: 5, z: -2 }, { x: 0, z: 5 }];
  const make = (seed = 3) => new NailRitual(coffin, posts, rngFrom(seed));
  const bot = (o: { pour: boolean; swat: boolean }) => {
    let p = { x: 0, z: 1.3 };
    let n = 0;
    return (r: NailRitual): In => {
      n++;
      const rush = o.swat ? r.doll : null;
      if (r.brick && dist(p, r.brick.at) < BRICK_RADIUS + 0.2) {
        // Vòng quanh quan tài mà né, vẫn trong tầm với
        const a = Math.atan2(p.x, p.z) + 0.6;
        p = walk(p, { x: Math.sin(a) * 1.5, z: Math.cos(a) * 1.5 });
      } else if (!rush) p = walk(p, coffin, 1.3);
      return { player: p, attack: rush ? dist(p, rush.pos) < 1.7 && n % 2 === 0 : r.pour === null, interact: o.pour && r.pour !== null };
    };
  };
  test('đứng yên giữ phím nhổ thì gạch rơi trúng mãi, không cây đinh nào lên', () => {
    const seen = play(make(), NAIL_TIME + 1, () => ({ player: { x: 0, z: 1.3 }, attack: true, interact: true }));
    expect(seen).toContain('brickHit');
    expect(seen).not.toContain('nailPulled');
    expect(seen.at(-1)).toBe('fail');
  });
  test('nhổ lên mà không rót nước thì đinh tụt lại', () => {
    const seen = play(make(), NAIL_TIME + 1, bot({ pour: false, swat: true }));
    expect(seen).toContain('nailBack');
    expect(seen).not.toContain('nailSealed');
  });
  test('để búp bê chạy tới quan tài thì nó đóng lại một cây đinh', () => {
    const seen = play(make(), NAIL_TIME + 1, bot({ pour: true, swat: false }));
    expect(seen).toContain('nailDriven');
  });
  test('né gạch, nhổ, rót nước, quật búp bê: xong ba cây đinh', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, NAIL_TIME + 1, bot({ pour: true, swat: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen).toContain('dollSwatted');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(12);
    }
  });
  test('đứng xa quan tài thì không nhổ được', () => {
    const r = make();
    for (let t = 0; t < 1.5; t += DT) r.step(DT, { ...idle, player: { x: NAIL_RANGE + 0.3, z: 0 }, attack: true });
    expect(r.pull).toBe(0);
  });
});

describe('nước máu dâng', () => {
  const stones = [{ x: -4, z: -4 }, { x: 4, z: -4 }, { x: 4, z: 4 }, { x: -4, z: 4 }];
  const box = { minX: -4.5, maxX: 4.5, minZ: -4.5, maxZ: 4.5 };
  const make = (seed = 3) => new TideRitual(stones, box, rngFrom(seed));
  const bot = (o: { dodge: boolean; strike: boolean }) => {
    let p = { x: 0, z: 0 };
    let side: number | null = null;
    let n = 0;
    return (r: TideRitual): In => {
      n++;
      const loose = r.stones.map((s, i) => ({ s, i })).filter(({ s }) => !s.set).sort((a, b) => dist(a.s.at, p) - dist(b.s.at, p))[0];
      const lunge = r.state === 'aim' || r.state === 'charge';
      if (!lunge) side = null;
      if (o.dodge && lunge) {
        // Chốt một hướng ngang rồi đi thẳng, không đổi ý
        side ??= Math.atan2(p.x - r.pos.x, p.z - r.pos.z) + Math.PI / 2;
        p = walk(p, { x: p.x + Math.sin(side), z: p.z + Math.cos(side) });
      } else if (o.dodge && r.arm && dist(p, r.arm.at) < ARM_RADIUS + 0.2) {
        const a = Math.atan2(p.x - r.arm.at.x || 0.01, p.z - r.arm.at.z);
        p = walk(p, { x: p.x + Math.sin(a), z: p.z + Math.cos(a) });
      } else if (r.state === 'down') p = walk(p, r.pos, 1.4);
      else if (loose) p = walk(p, loose.s.at, 1);
      else p = walk(p, { x: 0, z: 0 }, 0.5);
      return { player: p, interact: n % 2 === 0 && (r.state === 'lure' ? dist(p, { x: 0, z: 0 }) < 1 : !!loose && dist(p, loose.s.at) < 1.3 && r.propping === null),
        attack: o.strike && r.state === 'down' && dist(p, r.pos) < STRIKE_REACH && n % 2 === 0 };
    };
  };
  test('không dựng đá thì nước ngập đầy hố, hỏng', () => {
    const r = make();
    expect(play(r, TIDE_TIME + 1, () => ({})).at(-1)).toBe('fail');
    expect(r.level).toBe(1);
  });
  test('càng nhiều đá trấn thì nước dâng càng chậm, đủ bốn thì rút', () => {
    const rise = (k: number) => { const r = make(); r.stones.forEach((s, i) => { s.set = i < k; }); const a = r.level; r.step(0.5, idle); return r.level - a; };
    expect(rise(0)).toBeGreaterThan(rise(2));
    expect(rise(2)).toBeGreaterThan(rise(3));
    expect(rise(4)).toBeLessThan(0);
  });
  test('giơ album rồi đứng yên thì bị mặt quỷ húc', () => {
    const seen = play(make(), TIDE_TIME + 1, bot({ dodge: false, strike: true }));
    expect(seen.includes('faceSlam') || seen.includes('armHit')).toBe(true);
    expect(seen.at(-1)).toBe('fail');
  });
  test('né được mà không đánh thì nó lại rút về nước', () => {
    const seen = play(make(), TIDE_TIME + 1, bot({ dodge: true, strike: false }));
    expect(seen).toContain('faceBack');
    expect(seen.at(-1)).toBe('fail');
  });
  test('đâm trúng hoặc hụt xong thì nó lặn đi, trồi lên ở mép xa người chơi', () => {
    for (let seed = 1; seed <= 6; seed++) {
      const r = make(seed);
      r.stones.forEach((s) => { s.set = true; });
      r.state = 'lure';
      const player = { x: 0, z: 0 };
      let slams = 0;
      for (let i = 0; i < 60 * 12 && slams < 2; i++) {
        const events = r.step(DT, { player, interact: true, attack: false });
        if (events.some((e) => e.type === 'faceSlam')) { slams++; expect(dist(r.pos, player), `${seed}`).toBeGreaterThan(3); }
      }
      expect(slams).toBe(2);
    }
  });
  test('dựng đá, giơ album, né ngang, đánh vào nguồn: thắng', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, TIDE_TIME + 1, bot({ dodge: true, strike: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'faceStruck')).toHaveLength(FACE_HITS);
      expect(seen).toContain('stoneFell');
    }
  });
});

describe('canh lồng cừu, rắc muối', () => {
  const spots = [{ x: -4, z: -1 }, { x: 0, z: -1 }, { x: 4, z: -1 }, { x: -4, z: 1 }, { x: 0, z: 1 }, { x: 4, z: 1 }];
  const make = (seed = 3) => new SaltRitual(spots, rngFrom(seed));
  const bot = (when: 'rise' | 'any') => {
    let p = { x: 0, z: 0 };
    let n = 0;
    return (r: SaltRitual): In => {
      n++;
      p = walk(p, r.pos, 1);
      return { player: p, attack: n % 2 === 0 && dist(p, r.pos) < SALT_RANGE && (when === 'any' || r.state !== 'creep') };
    };
  };
  test('đứng yên thì nó húc vỡ đủ số lồng, hỏng', () => {
    const seen = play(make(), SALT_TIME + 1, () => ({}));
    expect(seen.filter((x) => x === 'cageRammed')).toHaveLength(CAGES_LOST);
    expect(seen.at(-1)).toBe('fail');
  });
  test('đứng một chỗ nhấn liên tục cũng không thắng', () => {
    let n = 0;
    for (const seed of SEEDS) expect(play(make(seed), SALT_TIME + 1, () => ({ player: { x: 0, z: 0 }, attack: n++ % 2 === 0 })).at(-1), `${seed}`).toBe('fail');
  });
  test('rắc lúc nó còn dưới nền thì phí muối, phải chờ bốc nắm khác', () => {
    const r = make();
    const seen = play(r, 1, () => ({ player: { ...r.pos }, attack: r.timeLeft % 0.1 < 0.05 }));
    expect(seen.filter((x) => x === 'saltWasted')).toHaveLength(1);
    expect(r.salts).toBe(0);
  });
  test('đuổi theo vệt nhớt, chờ nó ngóc lên mới rắc, da khô thì quất: thắng', () => {
    for (const seed of SEEDS) {
      const seen = play(make(seed), SALT_TIME + 1, bot('rise'));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'salted').length).toBeGreaterThanOrEqual(SALT_NEED);
      expect(seen).toContain('skinDry');
    }
  });
  test('có lúc nó giả vờ dừng rồi bò sang lồng khác', () => {
    expect(SEEDS.some((s) => play(make(s), SALT_TIME, bot('rise')).includes('feint'))).toBe(true);
  });
});

const PLAN = [
  { id: 10, enemy: 'bup-be-bun', item: 'nuoc-bua', qty: 1, strong: 'long-ga', say: /lông gà trống \(item1\)/i },
  { id: 11, enemy: 'huyet-thuy-quy', item: 'album-anh', qty: 1, strong: 'go-tao', say: /gỗ táo sét đánh \(item1\)/i },
  { id: 12, enemy: 'luon-mat-nguoi', item: 'muoi', qty: 3, strong: 'go-tao', say: /gỗ táo sét đánh \(item1\)/i },
] as const;
const three = [{ x: -3, z: 0 }, { x: 0, z: 2.5 }, { x: 3, z: 0 }];
const ritualOpts = {
  10: { nails: { coffin: { x: 0, z: 0 }, posts: three } },
  11: { tide: { stones: [...three, { x: 0, z: -2.5 }], box: { minX: -4, maxX: 4, minZ: -3, maxZ: 3 } } },
  12: { salt: { spots: three } },
};
for (const { id, enemy, item, qty, strong, say } of PLAN) describe(`vụ ${id}`, () => {
  const c = caseById(id);
  const known = (): GameState => {
    const s = guess(c.clues.slice(0, 3).reduce((a, x) => addClue(a, id, x.id), newGame()), id, c.he).state;
    return { ...s, tuVi: (c.level - 1) * 100, items: { ...s.items, [item]: qty } };
  };
  const setup = () => {
    const b = { state: known() };
    const fight = new CaseFight(() => b.state, (s) => { b.state = s; }, {
      caseId: id, stats: statsAt(c.level), difficulty: 'thuong', lamps: [], enemyPos: { x: 0, z: 0 }, rng: rngFrom(9), ...ritualOpts[id],
    });
    return { box: b, fight };
  };
  const base: FightInput = { playerPos: FAR, facing: 0, attack: false, dodge: false, capture: false, interact: false };
  test('đủ dữ liệu, đúng tà vật và món mấu chốt', () => {
    expect(c.playable).toBe(true);
    expect(c.enemy).toBe(enemy);
    expect(ENEMIES[enemy].he).toBe(c.he);
    expect(c.key).toMatchObject({ item, qty });
    expect(c.clues).toHaveLength(5);
    expect(c.after?.length).toBeGreaterThan(20);
    expect(RELICS[c.reward.relic!]).toBeTruthy();
  });
  test('thiếu cấp hoặc thiếu món thì không thu phục được', () => {
    const s = known();
    expect(captureBlockers(s, id, 0.1)).toEqual([]);
    expect(captureBlockers({ ...s, items: { ...s.items, [item]: qty - 1 } }, id, 0.1)).toEqual(['thieu-mon']);
    expect(captureBlockers({ ...s, tuVi: 0 }, id, 0.1)).toEqual(['thieu-cap']);
  });
  test('lời nhắc nêu món khắc đang mang; cách trị đánh số liền nhau, có kể cách thu phục', () => {
    const s = known();
    const armed: GameState = { ...s, items: { ...s.items, [strong]: 2 }, loadout: { ...s.loadout, items: [strong, null, null] } };
    expect(fightHint(armed, id, { ratio: 1, exposed: false, ritual: null }, (a) => a)).toMatch(say);
    const steps = treatment(s, id);
    const nums = steps.flatMap((x) => x.title.match(/^Cách (\d+)/)?.[1] ?? []).map(Number);
    expect(nums).toEqual(nums.map((_, i) => i + 1));
    expect(nums.length).toBeGreaterThan(1);
    expect(steps.at(-1)!.text.length).toBeGreaterThan(90);
  });
  test('nghi thức hỏng thì nó hồi sức, món mấu chốt còn nguyên', () => {
    const { box: b, fight } = setup();
    fight.combat.satKhi = 10;
    fight.step(DT, { ...base, capture: true });
    expect(fight.phase).toBe('ritual');
    for (let t = 0; t < 100 && fight.phase === 'ritual'; t += DT) fight.step(DT, base);
    expect(fight.phase).toBe('combat');
    expect(fight.combat.satKhi / fight.combat.satKhiMax).toBeGreaterThan(0.39);
    expect(b.state.items[item]).toBe(qty);
    expect(fight.nails ?? fight.tide ?? fight.salt).toBeNull();
  });
  test('xong nghi thức thì mất món mấu chốt', () => {
    const { box: b, fight } = setup();
    fight.combat.satKhi = 10;
    fight.step(DT, { ...base, capture: true });
    const own = (fight.nails ?? fight.tide ?? fight.salt)!;
    own.step = () => [{ type: 'success' }] as never;
    fight.step(DT, base);
    expect(fight.phase).toBe('won');
    expect(b.state.items[item]).toBe(0);
  });
});

test('lươn mặt người: roi trơn tuột khi da còn nhớt; lời nhắc nói đúng chuyện chất nhờn', () => {
  const run = (exposed: number) => {
    const s = new CombatSim({ stats: statsAt(11), max: statsAt(11), enemy: { ...ENEMIES['luon-mat-nguoi'], attacks: [] }, enemyPos: { x: 0, z: 1.5 }, difficulty: 'thuong', angry: false, count: () => 9, rng: () => 0.5 });
    s.exposed = exposed;
    return s.step(DT, { playerPos: { x: 0, z: 0 }, facing: 0, attack: true, dodge: false }).flatMap((e) => (e.type === 'enemyHit' ? e.amount : []))[0]!;
  };
  expect(run(3)).toBeGreaterThan(run(0) * 4);
  const c = caseById(12);
  const s = guess(c.clues.slice(0, 3).reduce((a, x) => addClue(a, 12, x.id), newGame()), 12, c.he).state;
  const hint = fightHint(s, 12, { ratio: 1, exposed: true, ritual: null }, (a) => a);
  expect(hint).toMatch(/nhờn/);
  expect(hint).not.toMatch(/[Cc]ổ/);
  expect(treatment(s, 12).map((x) => x.text).join()).not.toMatch(/khăn tuột/);
  expect(treatment(s, 12).map((x) => x.title + x.text).join()).toMatch(/nhớt|nhờn/);
});
test('gỗ táo sét đánh chỉ được nhắc từ vụ 10, dòng lôi khắc thủy túy và yêu', () => {
  const c = caseById(4);
  const s = guess(c.clues.slice(0, 3).reduce((a, x) => addClue(a, 4, x.id), newGame()), 4, c.he).state;
  expect(treatment(s, 4).some((x) => /gỗ táo/i.test(x.title))).toBe(false);
});
test('bản lưu từ màn 9, chưa có món mới, vẫn đọc được', () => {
  const old = JSON.parse(exportSave(newGame()));
  for (const k of ['go-tao', 'nuoc-bua', 'album-anh', 'muoi']) delete old.items[k];
  const back = importSave(JSON.stringify(old))!;
  for (const k of ['go-tao', 'nuoc-bua', 'album-anh', 'muoi'] as const) expect(back.items[k]).toBe(0);
});
