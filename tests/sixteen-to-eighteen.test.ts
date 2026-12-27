import { describe, expect, test } from 'vitest';
import { DODGE } from '../src/core/combat';
import { CHIPS, DICE_TIME, DiceRitual } from '../src/core/diceRitual';
import { FISH_HITS, FISH_TIME, FishRitual, LEAN, WAVE_RADIUS } from '../src/core/fishRitual';
import { fightHint, treatment } from '../src/core/guide';
import { CUTS, HAIR_TIME, HairRitual } from '../src/core/hairRitual';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { createKyTucXa } from '../src/world/kyTucXa';
import { exportSave, importSave } from '../src/core/save';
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

describe('cắt sợi tóc nuôi âm thai', () => {
  const strands = [{ x: -4, z: -4 }, { x: 0, z: -4.4 }, { x: 4, z: -4 }, { x: 4.4, z: 0 }, { x: 4, z: 4 }, { x: 0, z: 4.4 }, { x: -4, z: 4 }, { x: -4.4, z: 0 }];
  const center = { x: 0, z: 0 };
  const make = (seed = 3) => new HairRitual(strands, center, rngFrom(seed));
  /** camera: chụp mới biết sợi nào; freeze: tóc buông sau lưng thì đứng yên; ring: có trả nhẫn không. */
  const bot = (o: { camera: boolean; freeze: boolean; ring: boolean }) => {
    let p = { x: 0, z: 1 };
    let n = 0;
    let look = 0;
    return (r: HairRitual): In => {
      n++;
      if (o.freeze && r.creep !== 'away') return { player: p, facing: look };
      if (r.state === 'ring') {
        if (r.giving === null) p = walk(p, center, 1);
        return { player: p, facing: look, interact: o.ring && r.giving === null && dist(p, center) < 1.2 && n % 2 === 0 };
      }
      const known = r.seen.findIndex((t, i) => t > 0 && i === r.real);
      if (o.camera && known < 0) {
        p = walk(p, center, 0.2);
        if (r.film <= 0 && n % 2 === 0) look += 0.9;
        return { player: p, facing: look, attack: r.film <= 0 && n % 2 === 0 };
      }
      const at = o.camera ? known : Math.floor(n / 150) % strands.length;
      p = walk(p, strands[at]!, 0.9);
      return { player: p, facing: look, interact: dist(p, strands[at]!) < 1.1 && n % 2 === 0 };
    };
  };
  test('chụp về phía nào thì chỉ thấy tóc ở phía đó', () => {
    const r = make();
    r.step(DT, { ...idle, player: center });
    r.step(DT, { ...idle, player: center, facing: Math.PI, attack: true });
    expect(r.seen[1]).toBeGreaterThan(0);
    expect(r.seen[5]).toBe(0);
  });
  test('cắt mò thì sợi thật đổi chỗ, không bao giờ xong', () => {
    for (const seed of SEEDS) {
      const seen = play(make(seed), HAIR_TIME + 1, bot({ camera: false, freeze: true, ring: true }));
      expect(seen).toContain('hairWrong');
      expect(seen.at(-1), `${seed}`).toBe('fail');
    }
  });
  test('tóc buông sau lưng mà còn đi thì bị quấn, đứng yên thì nó lướt qua', () => {
    let k = 0;
    const moving = play(make(), 25, () => ({ player: { x: Math.sin(k += DT) * 2, z: 0 } }));
    expect(moving).toContain('hairCaught');
    const still = play(make(), 25, () => ({ player: center }));
    expect(still).toContain('hairPass');
    expect(still).not.toContain('hairCaught');
  });
  test('kén mở mà không trả nhẫn thì tóc mọc lại', () => {
    const seen = play(make(), HAIR_TIME + 1, bot({ camera: true, freeze: true, ring: false }));
    expect(seen).toContain('cocoonOpen');
    expect(seen).toContain('hairRegrow');
    expect(seen.at(-1)).toBe('fail');
  });
  test('nhích chân lúc đang đeo nhẫn thì phải làm lại', () => {
    const r = make();
    r.state = 'ring';
    r.openLeft = 10;
    r.step(DT, { ...idle, player: center });
    expect(r.step(DT, { ...idle, player: center, interact: true }).map((e) => e.type)).toContain('ringStart');
    expect(r.step(DT, { ...idle, player: { x: 1, z: 0 } }).map((e) => e.type)).toContain('ringStop');
  });
  test('soi máy ảnh, cắt đúng ba sợi, đứng yên khi cần, trả nhẫn: thắng', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, HAIR_TIME + 1, bot({ camera: true, freeze: true, ring: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'hairCut').length).toBeGreaterThanOrEqual(CUTS);
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(12);
    }
  });
});

test('đứng đâu trong phòng 404 mà soi đúng hướng cũng thấy sợi tóc thật', () => {
  const { strands, center } = createKyTucXa().hair!;
  for (const from of strands) strands.forEach((to, k) => {
    const r = new HairRitual(strands, center, rngFrom(1));
    r.real = k;
    const facing = Math.atan2(to.x - from.x, to.z - from.z);
    r.step(1 / 60, { player: { ...from }, facing, attack: false, interact: false });
    expect(r.step(1 / 60, { player: { ...from }, facing, attack: true, interact: false })).toContainEqual({ type: 'filmFlash', found: true });
  });
});

test('bị dồn vào góc nghĩa địa vẫn né được cả hai cú vơ tiền', () => {
  const grab = ENEMIES['quy-co-bac']!.attacks.find((a) => a.again)!;
  expect(grab.again!).toBeGreaterThan(DODGE.cooldown);
});

describe('canh bạc với quỷ', () => {
  const table = { x: 0, z: 0 };
  const mats = [{ x: -1.4, z: 1.7 }, { x: 0, z: 1.9 }, { x: 1.4, z: 1.7 }];
  const make = (seed = 3) => new DiceRitual(table, mats, rngFrom(seed));
  const bot = (o: { watch: boolean; call: boolean }) => {
    let p = { x: 0, z: 1.9 };
    let n = 0;
    return (r: DiceRitual): In => {
      n++;
      const to = o.watch ? r.die : 1;
      if (r.state === 'bet' || r.state === 'shuffle') p = walk(p, mats[r.state === 'bet' ? to : 1]!);
      return { player: p, interact: r.state === 'bet' && dist(p, mats[to]!) < 0.4 && n % 2 === 0, attack: o.call && r.sleeve !== null && r.sleeve.left < 0.6 && n % 2 === 0 };
    };
  };
  test('hạt xúc xắc theo đúng cái bát bị tráo', () => {
    const r = make();
    let at = r.die;
    for (let t = 0; t < 30; t += DT) {
      const was = r.swap;
      r.step(DT, idle);
      if (was && r.swap !== was) at = at === was.a ? was.b : at === was.b ? was.a : at;
      if (r.state === 'bet') break;
    }
    expect(r.state).toBe('bet');
    expect(r.die).toBe(at);
  });
  test('ngồi yên không đặt thì mất giờ, thua', () => {
    const seen = play(make(), DICE_TIME + 1, () => ({ player: mats[1]! }));
    expect(seen).toContain('noBet');
    expect(seen.at(-1)).toBe('fail');
  });
  test('đặt mãi một bát thì thua', () => {
    const wins = SEEDS.filter((s) => play(make(s), DICE_TIME + 1, bot({ watch: false, call: true })).at(-1) === 'success');
    expect(wins.length).toBeLessThan(2);
  });
  test('đoán đúng mà không bắt được tay nó tráo thì cũng khó thắng', () => {
    const all = SEEDS.map((s) => play(make(s), DICE_TIME + 1, bot({ watch: true, call: false })));
    expect(all.every((x) => x.includes('swapped'))).toBe(true);
    expect(all.filter((x) => x.at(-1) === 'success').length).toBeLessThan(3);
  });
  test('quất bừa lúc nó chưa tráo là vu oan, mất giờ', () => {
    let n = 0;
    const r = make();
    const seen = play(r, 3, () => ({ player: mats[1]!, attack: n++ === 20 }));
    expect(seen.filter((x) => x === 'falseCall')).toHaveLength(1);
    expect(r.timeLeft).toBeLessThan(DICE_TIME - 5);
  });
  test('nhìn đúng bát, quất trúng bàn tay thứ ba: thắng', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, DICE_TIME + 1, bot({ watch: true, call: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen).toContain('cheatCaught');
      expect(r.chips).toBeGreaterThanOrEqual(CHIPS);
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(12);
    }
  });
});

describe('kéo ngư yêu lên bờ', () => {
  const shore = { x: 0, z: 0 };
  const landing = { x: 0, z: -1 };
  const make = (seed = 3) => new FishRitual(shore, landing, rngFrom(seed));
  const bot = (o: { lean: boolean; ease: boolean; dodge: boolean; strike: boolean }) => {
    let p = { x: 0, z: 0.4 };
    let n = 0;
    let slack = false;
    return (r: FishRitual): In => {
      n++;
      if (r.state === 'beached') { p = walk(p, landing, 1); return { player: p, attack: o.strike && dist(p, landing) < 1.5 && n % 2 === 0 }; }
      const side = o.lean ? -r.dir * (LEAN + 0.5) : 0;
      let to = { x: side, z: 0.4 };
      if (o.dodge && r.wave && Math.abs(to.x - r.wave.at.x) < WAVE_RADIUS + 0.2) to = { x: side, z: r.wave.at.z > 0.5 ? r.wave.at.z - WAVE_RADIUS - 0.4 : r.wave.at.z + WAVE_RADIUS + 0.4 };
      p = walk(p, to);
      if (r.tension > 0.75) slack = true;
      if (r.tension < 0.3) slack = false;
      return { player: p, attack: !(o.ease && (slack || (o.lean && !r.leaning(p)))) };
    };
  };
  test('chỉ kéo được khi ghì về phía ngược với hướng nó bơi', () => {
    const r = make();
    expect(r.leaning({ x: -r.dir * (LEAN + 0.2), z: 0 })).toBe(true);
    expect(r.leaning({ x: r.dir * (LEAN + 0.2), z: 0 })).toBe(false);
    expect(r.leaning({ x: 0, z: 0 })).toBe(false);
  });
  test('giữ chặt mãi không nới thì đứt dây', () => {
    const seen = play(make(), FISH_TIME + 1, bot({ lean: false, ease: false, dodge: false, strike: true }));
    expect(seen).toContain('lineSnap');
    expect(seen.at(-1)).toBe('fail');
  });
  test('đứng một chỗ thì sóng đánh trúng', () => {
    expect(play(make(), 20, () => ({ player: { x: 0, z: 0.4 } }))).toContain('waveHit');
  });
  test('kéo lên bờ mà không đánh thì nó quẫy xuống nước', () => {
    const seen = play(make(), FISH_TIME + 1, bot({ lean: true, ease: true, dodge: true, strike: false }));
    expect(seen).toContain('beached');
    expect(seen).toContain('fishSlip');
    expect(seen.at(-1)).toBe('fail');
  });
  test('ghì ngược hướng, căng thì nới, né sóng, đánh khi nó lên bờ: thắng', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, FISH_TIME + 1, bot({ lean: true, ease: true, dodge: true, strike: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'fishStruck')).toHaveLength(FISH_HITS);
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(12);
    }
  });
});

const PLAN = [
  { id: 16, enemy: 'to-mau-am-thai', item: 'may-anh', qty: 1, strong: 'go-tao', relic: 'hop-nhan' },
  { id: 17, enemy: 'quy-co-bac', item: 'xuc-xac-vo', qty: 1, strong: 'long-ga', relic: 'xuc-xac-xuong' },
  { id: 18, enemy: 'ngu-yeu', item: 'moc-cau', qty: 1, strong: 'go-tao', relic: 'ngu-kinh-thach' },
] as const;
const four = [{ x: -3, z: -2 }, { x: 3, z: -2 }, { x: 3, z: 2 }, { x: -3, z: 2 }];
const ritualOpts = {
  16: { hair: { strands: four, center: { x: 0, z: 0 } } },
  17: { dice: { table: { x: 0, z: 0 }, mats: four.slice(0, 3) } },
  18: { fish: { shore: { x: 0, z: 0 }, landing: { x: 0, z: -1 } } },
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
    expect(fight.hair ?? fight.dice ?? fight.fish).not.toBeNull();
    for (let t = 0; t < 100 && fight.phase === 'ritual'; t += DT) fight.step(DT, base);
    expect(fight.phase).toBe('combat');
    expect(fight.combat.satKhi / fight.combat.satKhiMax).toBeGreaterThan(0.39);
    expect(b.state.items[item]).toBe(qty);
    expect(fight.hair ?? fight.dice ?? fight.fish).toBeNull();
  });
  test('xong nghi thức thì mất món mấu chốt', () => {
    const { box: b, fight } = setup();
    fight.combat.satKhi = 10;
    fight.step(DT, { ...base, capture: true });
    (fight.hair ?? fight.dice ?? fight.fish)!.step = () => [{ type: 'success' }] as never;
    fight.step(DT, base);
    expect(fight.phase).toBe('won');
    expect(b.state.items[item]).toBe(0);
  });
});

test('mọi lời nhắc của ba nghi thức mới đều có chữ và nêu đúng phím', () => {
  const s = newGame();
  const say = (id: number, ritual: string) => fightHint(s, id, { ratio: 0.1, exposed: false, ritual: ritual as never }, (a) => `<${a}>`);
  expect(say(16, 'film')).toMatch(/<attack>/);
  expect(say(16, 'cut')).toMatch(/<interact>/);
  expect(say(16, 'freeze')).toMatch(/đứng yên/i);
  expect(say(16, 'ring')).toMatch(/<interact>/);
  expect(say(17, 'shuffle')).toMatch(/bát/);
  expect(say(17, 'bet')).toMatch(/<interact>/);
  expect(say(17, 'cheat')).toMatch(/<attack>/);
  expect(say(18, 'lean')).toMatch(/ngược/);
  expect(say(18, 'reel')).toMatch(/<attack>/);
  expect(say(18, 'slack')).toMatch(/thả/i);
  expect(say(18, 'wave')).toMatch(/sóng/i);
  expect(say(18, 'beached')).toMatch(/<attack>/);
});
test('bản lưu từ màn 15, chưa có món mới, vẫn đọc được', () => {
  const old = JSON.parse(exportSave(newGame()));
  for (const k of ['may-anh', 'xuc-xac-vo', 'moc-cau']) delete old.items[k];
  const back = importSave(JSON.stringify(old))!;
  for (const k of ['may-anh', 'xuc-xac-vo', 'moc-cau'] as const) expect(back.items[k]).toBe(0);
});
