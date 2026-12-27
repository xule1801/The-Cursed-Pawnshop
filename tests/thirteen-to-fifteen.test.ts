import { describe, expect, test } from 'vitest';
import { CALL_TIME, CallRitual, DOOR_RANGE, STRIKES, TRUE_RHYTHM } from '../src/core/callRitual';
import { fightHint, treatment } from '../src/core/guide';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { NOSE_HITS, PACK_TIME, PackRitual } from '../src/core/packRitual';
import { exportSave, importSave } from '../src/core/save';
import { PULLS, SKIN_TIME, SkinRitual, VICTIM_HITS } from '../src/core/skinRitual';
import { newGame, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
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

describe('đừng mở cửa: niệm linh nhảy giữa các máy', () => {
  const devices = [{ x: -4, z: -3 }, { x: 4, z: -3 }, { x: -4, z: 3 }, { x: 4, z: 2 }];
  const door = { x: 0, z: 4 };
  const make = (seed = 3) => new CallRitual(devices, door, rngFrom(seed));
  const same = (a: readonly number[], b: readonly number[]) => a.join() === b.join();
  /** listen: đọc nhịp chớp rồi mới đập; answer: 'human' chỉ mở khi nghe ba tiếng đều. */
  const bot = (o: { listen: boolean; answer: 'human' | 'any' | 'never' }) => {
    let p = { x: 0, z: 0 };
    let n = 0;
    return (r: CallRitual): In => {
      n++;
      if (r.state === 'door') {
        p = walk(p, door, 1);
        const open = o.answer === 'any' || (o.answer === 'human' && r.heard === 3 && !same(r.knock, TRUE_RHYTHM));
        return { player: p, interact: open && dist(p, door) < DOOR_RANGE && n % 2 === 0 };
      }
      if (r.state === 'jump') { p = walk(p, { x: 0, z: 0 }); return { player: p }; }
      const i = o.listen ? r.rhythms.findIndex((x) => same(x, TRUE_RHYTHM)) : n % 240 < 120 ? 0 : 1;
      p = walk(p, devices[i]!, 1);
      return { player: p, attack: r.state === 'listen' && dist(p, devices[i]!) < 1.2 && n % 2 === 0 };
    };
  };
  test('lượt nào cũng có đúng một máy chớp hai ngắn một dài, không ở lại máy vừa rồi', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      let last = -1;
      const b = bot({ listen: true, answer: 'never' });
      let state = '';
      for (let t = 0; t < 40; t += DT) {
        r.step(DT, { ...idle, ...b(r) });
        if (r.state === 'listen' && state !== 'listen') {
          const real = r.rhythms.flatMap((x, i) => (same(x, TRUE_RHYTHM) ? [i] : []));
          expect(real).toHaveLength(1);
          expect(real[0]).not.toBe(last);
          last = real[0]!;
        }
        state = r.state;
      }
    }
  });
  test('đèn máy chớp đúng nhịp của nó: ngắn, ngắn, dài', () => {
    const r = make();
    while (r.state === 'jump') r.step(DT, idle);
    const i = r.rhythms.findIndex((x) => same(x, TRUE_RHYTHM));
    const runs: number[] = [];
    let on = 0;
    for (let t = 0; t < 4; t += DT) {
      if (r.lit(i)) on += DT;
      else if (on > 0) { runs.push(on); on = 0; }
      r.step(DT, idle);
    }
    expect(runs.length).toBeGreaterThanOrEqual(3);
    expect(runs[0]!).toBeLessThan(runs[2]! / 2);
    expect(runs[1]!).toBeLessThan(runs[2]! / 2);
  });
  test('đứng một chỗ đập bừa thì không bao giờ thắng', () => {
    let n = 0;
    for (const seed of SEEDS) expect(play(make(seed), CALL_TIME + 1, () => ({ player: devices[0]!, attack: n++ % 2 === 0, interact: true })).at(-1), `${seed}`).toBe('fail');
  });
  test('để máy reo mãi không ai đập thì nó gọi tới, mất thời gian', () => {
    const seen = play(make(), CALL_TIME + 1, () => ({}));
    expect(seen).toContain('called');
    expect(seen.at(-1)).toBe('fail');
  });
  test('mở cửa cho tiếng gõ hai ngắn một dài thì nó lại chui vào máy', () => {
    const hit = SEEDS.map((s) => play(make(s), CALL_TIME + 1, bot({ listen: true, answer: 'any' })));
    expect(hit.some((x) => x.includes('doorGhost'))).toBe(true);
  });
  test('nghe đúng máy ba lần, chờ ba tiếng gõ đều mới mở: thắng', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, CALL_TIME + 1, bot({ listen: true, answer: 'human' }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'spiritStruck')).toHaveLength(STRIKES);
      expect(seen).not.toContain('doorGhost');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(15);
    }
  });
});

describe('kéo bao da người khỏi gầm xe', () => {
  const victim = { x: 0, z: 0 };
  const holes = [{ x: -4, z: -2 }, { x: 4, z: -2 }, { x: 3, z: 3 }];
  const river = { x: -6, z: 5 };
  const make = (seed = 3) => new SkinRitual(victim, holes, river, rngFrom(seed));
  const bot = (o: { ease: boolean; box: boolean }) => {
    let p = { x: 0, z: 1.2 };
    let n = 0;
    return (r: SkinRitual): In => {
      n++;
      if (r.state === 'reach') { p = walk(p, r.tip, 0.8); return { player: p, attack: r.reach > 0.2 && dist(p, r.tip) < 1.1 && n % 2 === 0 }; }
      if (r.state === 'tug') return { player: p, attack: !o.ease || r.jerk === 'calm' };
      if (r.state === 'flee') { p = walk(p, r.tip, 0.4); return { player: p, interact: o.box && dist(p, r.tip) < 1 && n % 2 === 0 }; }
      p = walk(p, victim, 1.2);
      return { player: p };
    };
  };
  test('đứng nhìn thì bàn tay da tới đầu người bị nhắm đủ số lần, hỏng', () => {
    const seen = play(make(), SKIN_TIME + 1, () => ({}));
    expect(seen.filter((x) => x === 'skinReached')).toHaveLength(VICTIM_HITS);
    expect(seen.at(-1)).toBe('fail');
  });
  test('giữ chặt không nới lúc nó giật thì da đứt, tuột mất', () => {
    const seen = play(make(), SKIN_TIME + 1, bot({ ease: false, box: true }));
    expect(seen).toContain('skinSnap');
    expect(seen).not.toContain('skinTorn');
    expect(seen.at(-1)).toBe('fail');
  });
  test('không chặn lại thì nó chạy thoát ra sông rồi quay về bám tiếp', () => {
    const seen = play(make(), SKIN_TIME + 1, bot({ ease: true, box: false }));
    expect(seen).toContain('skinAway');
    expect(seen.at(-1)).toBe('fail');
  });
  test('kéo lúc nó lơi, nới lúc nó giật, rồi úp hộp: thắng', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, SKIN_TIME + 1, bot({ ease: true, box: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'skinTorn').length).toBeGreaterThanOrEqual(PULLS);
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(12);
    }
  });
});

describe('phá lồng giữa bầy âm khuyển', () => {
  const cages = [{ x: -4, z: -4 }, { x: 4, z: -4 }, { x: 4, z: 4 }, { x: -4, z: 4 }];
  const center = { x: 0, z: 0 };
  const box = { minX: -5, maxX: 5, minZ: -5, maxZ: 5 };
  const make = (seed = 3) => new PackRitual(cages, center, box, rngFrom(seed));
  const bot = (o: { pepper: boolean; strike: boolean }) => {
    let p = { x: 0, z: 1.5 };
    let n = 0;
    return (r: PackRitual): In => {
      n++;
      if (r.state === 'calm') {
        p = walk(p, { x: center.x + Math.sin(r.nose) * 1.3, z: center.z + Math.cos(r.nose) * 1.3 });
        return { player: p, attack: o.strike && r.front(p) && n % 2 === 0 };
      }
      const i = r.cages.map((c, k) => ({ c, k })).filter((x) => !x.c.open).sort((a, b) => dist(a.c.at, p) - dist(b.c.at, p))[0]?.k ?? -1;
      if (i >= 0 && r.opening === null) p = walk(p, cages[i]!, 0.9);
      return { player: p, attack: o.pepper && r.sneezable(p) >= 0 && n % 2 === 0, interact: i >= 0 && r.opening === null && dist(p, cages[i]!) < 1.2 && n % 2 === 0 };
    };
  };
  test('đứng yên thì bị cắn mãi, hết giờ', () => {
    const seen = play(make(), PACK_TIME + 1, () => ({ player: { x: 0, z: 1.5 } }));
    expect(seen).toContain('houndBite');
    expect(seen.at(-1)).toBe('fail');
  });
  test('ném tiêu bừa lúc chó còn đi vòng thì phí', () => {
    const r = make();
    const seen = play(r, 0.5, () => ({ player: { x: 0, z: 1.5 }, attack: r.timeLeft % 0.1 < 0.05 }));
    expect(seen.filter((x) => x === 'pepperWasted')).toHaveLength(1);
  });
  test('không ném tiêu thì chó cắn gãy việc mở lồng, chậm hẳn', () => {
    const slow = SEEDS.map((s) => play(make(s), PACK_TIME + 1, bot({ pepper: false, strike: true })));
    expect(slow.every((x) => x.includes('houndBite'))).toBe(true);
    expect(slow.filter((x) => x.at(-1) === 'success').length).toBeLessThan(3);
  });
  test('mở hết lồng mà không đánh vào mũi thì tiếng còi lại nổi lên', () => {
    const seen = play(make(), PACK_TIME + 1, bot({ pepper: true, strike: false }));
    expect(seen).toContain('whistleCut');
    expect(seen).toContain('whistleBack');
    expect(seen.at(-1)).toBe('fail');
  });
  test('đánh sau gáy không ăn, phải đứng trước mũi nó', () => {
    const r = make();
    r.nose = 0;
    expect(r.front({ x: 0, z: 1.4 })).toBe(true);
    expect(r.front({ x: 0, z: -1.4 })).toBe(false);
    expect(r.front({ x: 0, z: 3 })).toBe(false);
  });
  test('ném tiêu đúng lúc, mở bốn lồng, đánh ba nhát vào mũi: thắng', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, PACK_TIME + 1, bot({ pepper: true, strike: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'cageOpen')).toHaveLength(4);
      expect(seen.filter((x) => x === 'noseStruck')).toHaveLength(NOSE_HITS);
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(12);
    }
  });
});

const PLAN = [
  { id: 13, enemy: 'niem-linh', item: 'phieu-cam', qty: 1, strong: 'nen-trang', relic: 'dien-thoai-am' },
  { id: 14, enemy: 'quy-da-nguoi', item: 'hop-dao', qty: 1, strong: 'gao-nep', relic: 'dao-lot-da' },
  { id: 15, enemy: 'am-khuyen', item: 'bot-tieu', qty: 2, strong: 'go-tao', relic: 'hac-tan' },
] as const;
const four = [{ x: -3, z: -2 }, { x: 3, z: -2 }, { x: 3, z: 2 }, { x: -3, z: 2 }];
const ritualOpts = {
  13: { calls: { devices: four, door: { x: 0, z: 3 } } },
  14: { skin: { victim: { x: 0, z: 0 }, holes: four, river: { x: -5, z: 4 } } },
  15: { pack: { cages: four, center: { x: 0, z: 0 }, box: { minX: -4, maxX: 4, minZ: -3, maxZ: 3 } } },
};
for (const { id, enemy, item, qty, strong, relic } of PLAN) describe(`vụ ${id}`, () => {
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
  test('đủ dữ liệu, đúng tà vật, món mấu chốt và phần thưởng', () => {
    expect(c.playable).toBe(true);
    expect(c.enemy).toBe(enemy);
    expect(ENEMIES[enemy].he).toBe(c.he);
    expect(c.key).toMatchObject({ item, qty });
    expect(c.clues).toHaveLength(5);
    expect(c.after?.length).toBeGreaterThan(20);
    expect(c.reward.relic).toBe(relic);
    expect(RELICS[relic]).toBeTruthy();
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
    expect(fightHint(armed, id, { ratio: 1, exposed: false, ritual: null }, (a) => a)).toMatch(/\(item1\)/);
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
    expect(fight.calls ?? fight.skin ?? fight.pack).toBeNull();
  });
  test('xong nghi thức thì mất món mấu chốt', () => {
    const { box: b, fight } = setup();
    fight.combat.satKhi = 10;
    fight.step(DT, { ...base, capture: true });
    (fight.calls ?? fight.skin ?? fight.pack)!.step = () => [{ type: 'success' }] as never;
    fight.step(DT, base);
    expect(fight.phase).toBe('won');
    expect(b.state.items[item]).toBe(0);
  });
});

test('mọi lời nhắc của ba nghi thức mới đều có chữ và nêu đúng phím', () => {
  const s = newGame();
  const say = (id: number, ritual: string) => fightHint(s, id, { ratio: 0.1, exposed: false, ritual: ritual as never }, (a) => `<${a}>`);
  expect(say(13, 'listen')).toMatch(/hai ngắn một dài/i);
  expect(say(13, 'knock')).toMatch(/<interact>/);
  expect(say(14, 'grab')).toMatch(/<attack>/);
  expect(say(14, 'tugPull')).toMatch(/<attack>/);
  expect(say(14, 'ease')).toMatch(/thả|nới/i);
  expect(say(14, 'box')).toMatch(/<interact>/);
  expect(say(15, 'cage')).toMatch(/<interact>/);
  expect(say(15, 'pepper')).toMatch(/<attack>/);
  expect(say(15, 'nose')).toMatch(/mũi/);
});
test('bản lưu từ màn 12, chưa có món mới, vẫn đọc được', () => {
  const old = JSON.parse(exportSave(newGame()));
  for (const k of ['phieu-cam', 'hop-dao', 'bot-tieu']) delete old.items[k];
  const back = importSave(JSON.stringify(old))!;
  for (const k of ['phieu-cam', 'hop-dao', 'bot-tieu'] as const) expect(back.items[k]).toBe(0);
});
