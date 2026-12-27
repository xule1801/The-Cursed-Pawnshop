import { describe, expect, test } from 'vitest';
import { CombatSim, type CombatEvent, type CombatInput } from '../src/core/combat';
import { EMBER_TIME, EmberRitual, HEARTS, HOT, MIST_RADIUS } from '../src/core/emberRitual';
import { fightHint, treatment } from '../src/core/guide';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { exportSave, importSave } from '../src/core/save';
import { CUTS_EACH, SHOE_TIME, ShoeRitual } from '../src/core/shoeRitual';
import { newGame, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
import { dist, type EnemyDef, type Vec2 } from '../src/core/types';
import { MARK_REACH, WELL_TIME, WellRitual } from '../src/core/wellRitual';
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
const flee = (p: Vec2, from: Vec2, speed = 3): Vec2 => {
  const d = dist(p, from) || 1;
  return { x: p.x + ((p.x - from.x) / d) * speed * DT, z: p.z + ((p.z - from.z) / d) * speed * DT };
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
  attacks: [{ id: 'mot', name: 'Một', telegraph: 0.8, range: 6, duongKhi: 10, tamTri: 0, cooldown: 3 }],
};
const sim = (enemy: EnemyDef, at: Vec2 = { x: 0, z: 1.5 }) => new CombatSim({
  stats: statsAt(21), max: statsAt(21), enemy, enemyPos: at, difficulty: 'thuong', angry: false, count: () => 9, rng: () => 0.5,
});
const run = (s: CombatSim, seconds: number, input: (t: number) => Partial<CombatInput>): CombatEvent[] => {
  const out: CombatEvent[] = [];
  for (let t = 0; t < seconds; t += DT) out.push(...s.step(DT, { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false, ...input(t) }));
  return out;
};

describe('vết thương tự khép', () => {
  const foe: EnemyDef = { ...DUMMY, attacks: [], mend: { after: 2, rate: 20 } };
  test('để yên hai giây thì nó lành dần, báo một lần', () => {
    const s = sim(foe);
    s.satKhi = 600;
    run(s, 0.05, () => ({ attack: true }));
    const hurt = s.satKhi;
    run(s, 1.8, () => ({}));
    expect(s.satKhi).toBe(hurt);
    const seen = run(s, 3, () => ({}));
    expect(s.satKhi).toBeGreaterThan(hurt + 40);
    expect(seen.filter((e) => e.type === 'mending')).toHaveLength(1);
    expect(s.mending).toBe(true);
    run(s, 0.1, () => ({ attack: true }));
    expect(s.mending).toBe(false);
  });
  test('đánh liên tục hoặc nó đang hở sườn thì không khép được', () => {
    const s = sim(foe);
    s.satKhi = 900;
    expect(run(s, 5, () => ({ attack: true })).map((e) => e.type)).not.toContain('mending');
    const q = sim(foe);
    q.satKhi = 500;
    q.exposed = 6;
    run(q, 5, () => ({}));
    expect(q.satKhi).toBe(500);
  });
  test('yếu dưới 20% thì hết lành, và không bao giờ vượt mức đầy', () => {
    const s = sim(foe);
    s.satKhi = 150;
    run(s, 5, () => ({}));
    expect(s.satKhi).toBe(150);
    s.satKhi = 995;
    run(s, 5, () => ({}));
    expect(s.satKhi).toBe(1000);
  });
});

describe('giày siết chân', () => {
  const foe: EnemyDef = { ...DUMMY, attacks: [{ ...DUMMY.attacks[0]!, pinch: 3 }] };
  test('trúng đòn thì chân nặng một lúc rồi hết', () => {
    const s = sim(foe);
    const seen = run(s, 2.2, () => ({}));
    expect(seen).toContainEqual({ type: 'pinched', seconds: 3 });
    expect(s.pinched).toBeGreaterThan(1);
    run(s, 3, () => ({ playerPos: FAR }));
    expect(s.pinched).toBe(0);
  });
  test('né được thì không sao', () => {
    const s = sim(foe);
    run(s, 2.2, () => ({ dodge: !!s.telegraph && s.telegraph.left < 0.15 }));
    expect(s.pinched).toBe(0);
  });
});

test('giếng hút: chỉ kéo người trong lúc vòng đỏ đang đầy', () => {
  const s = sim({ ...DUMMY, attacks: [{ ...DUMMY.attacks[0]!, pull: 1.6 }] });
  expect(s.pull).toBe(0);
  const pulls: [boolean, number][] = [];
  run(s, 4, () => { pulls.push([!!s.telegraph, s.pull]); return {}; });
  expect(pulls.some(([on]) => on)).toBe(true);
  expect(pulls.every(([on, v]) => v === (on ? 1.6 : 0))).toBe(true);
});

describe('dao hơ lửa', () => {
  const fire = { x: -4, z: -4 };
  const tub = { x: 0, z: -8 };
  const starts = [{ x: 3.5, z: -1.5 }, { x: 4, z: -5 }, { x: 0, z: -2 }];
  const make = (seed = 3) => new EmberRitual(fire, tub, starts, rngFrom(seed));
  const bot = (o: { heat: boolean; powder: boolean; dodge: boolean }) => {
    let p = { x: 0, z: -4 };
    let n = 0;
    return (r: EmberRitual): In => {
      n++;
      if (o.dodge && r.mist && dist(p, r.pos) < MIST_RADIUS + 0.3) { p = flee(p, r.pos); return { player: p }; }
      if (r.state === 'heart') { p = walk(p, r.pos, 1); return { player: p, interact: o.powder && n % 2 === 0 }; }
      if (o.heat && (r.heat < HOT || (dist(p, fire) < 1.2 && r.heat < 0.98))) { p = walk(p, fire, 1); return { player: p, interact: true }; }
      p = walk(p, r.pos, o.dodge && r.mist ? MIST_RADIUS + 0.4 : 1);
      return { player: p, attack: dist(p, r.pos) < 1.4 };
    };
  };
  test('hơ nóng, cắt, rắc bột đúng lúc, lùi khỏi sương máu: thắng còn dư giờ', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, EMBER_TIME + 1, bot({ heat: true, powder: true, dodge: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'heartHit')).toHaveLength(HEARTS);
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('dao nguội, không rắc bột, hay đứng yên đều thua', () => {
    for (const o of [{ heat: false, powder: true, dodge: true }, { heat: true, powder: false, dodge: true }]) for (const seed of SEEDS) {
      expect(play(make(seed), EMBER_TIME + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
    expect(play(make(), EMBER_TIME + 1, () => ({})).at(-1)).toBe('fail');
  });
  test('dao nguội chém vào chỉ trượt', () => {
    const seen = play(make(), 3, (r) => ({ player: r.pos, attack: true }));
    expect(seen).toContain('coldBlade');
    expect(seen).not.toContain('cut');
  });
  test('rời bếp thì dao nguội dần; giữ phím ở xa bếp không làm nóng', () => {
    const r = make();
    play(r, 2, () => ({ player: fire, interact: true }));
    expect(r.heat).toBeGreaterThan(0.95);
    play(r, 3, () => ({ player: { x: 9, z: 9 }, interact: true }));
    expect(r.heat).toBeLessThan(0.75);
    expect(r.heat).toBeGreaterThan(HOT);
  });
  test('để nó bò về bể nước thì thịt liền lại', () => {
    const r = make();
    const seen = play(r, 25, () => ({}));
    expect(seen).toContain('soaked');
    expect(r.layers).toBe(3);
  });
  test('đứng trong sương máu thì dao nguội ngắt', () => {
    const r = make();
    play(r, 2, () => ({ player: fire, interact: true }));
    const seen = play(r, 9, (q) => ({ player: q.pos }));
    expect(seen).toContain('misted');
    expect(r.heat).toBe(0);
  });
});

describe('cắt gót đôi giày', () => {
  const box = { minX: -4.5, maxX: 4.5, minZ: -5.5, maxZ: -0.5 };
  const lock = { x: 0, z: -7.4 };
  const make = (seed = 3) => new ShoeRitual(box, lock, rngFrom(seed));
  const bot = (o: { listen: boolean; smash: boolean }) => {
    let p = { x: 0, z: -3 };
    return (r: ShoeRitual): In => {
      if (r.state === 'lock') { p = walk(p, lock, 1); return { player: p, attack: o.smash && dist(p, lock) < 1.5 }; }
      const i = r.singing;
      const quiet = r.shoes.findIndex((s, k) => k !== i && s.cuts < CUTS_EACH);
      const sing = i >= 0 ? r.shoes[i]! : null;
      const aim = o.listen ? quiet : i;
      if (o.listen && sing && dist(p, sing.pos) < 1.3) p = flee(p, sing.pos);
      else if (aim >= 0) p = walk(p, r.shoes[aim]!.pos, 0.7);
      p = { x: Math.max(box.minX, Math.min(box.maxX, p.x)), z: Math.max(box.minZ, Math.min(box.maxZ, p.z)) };
      return { player: p, attack: aim >= 0 && dist(p, r.shoes[aim]!.pos) < 1.2 && r.warn <= 0 };
    };
  };
  test('đuổi chiếc im, tránh chiếc hát, rồi đập khóa đá: thắng', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, SHOE_TIME + 1, bot({ listen: true, smash: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'heelCut')).toHaveLength(CUTS_EACH * 2);
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('cắt chiếc đang hát, quên đập khóa, hay đứng yên đều thua', () => {
    for (const o of [{ listen: false, smash: true }, { listen: true, smash: false }]) for (const seed of SEEDS) {
      expect(play(make(seed), SHOE_TIME + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
    expect(play(make(), SHOE_TIME + 1, () => ({})).at(-1)).toBe('fail');
  });
  test('tiếng hát đổi chiếc, có báo trước ít nhất nửa giây', () => {
    const r = make();
    let since = -1;
    const gaps: number[] = [];
    for (let t = 0; t < 20; t += DT) for (const e of r.step(DT, idle)) {
      if (e.type === 'songWarn') since = t;
      if (e.type === 'songTurn') { expect(since).toBeGreaterThanOrEqual(0); gaps.push(t - since); }
    }
    expect(gaps.length).toBeGreaterThan(2);
    expect(Math.min(...gaps)).toBeGreaterThan(0.5);
  });
  test('giày không chạy ra khỏi phòng', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      play(r, 30, (q) => ({ player: q.shoes[q.singing === 0 ? 1 : 0]!.pos }));
      for (const s of r.shoes) expect(s.pos.x >= box.minX && s.pos.x <= box.maxX && s.pos.z >= box.minZ && s.pos.z <= box.maxZ).toBe(true);
    }
  });
  test('bị chiếc đang hát giẫm trúng thì mất giờ', () => {
    const r = make();
    const seen = play(r, 5, (q) => ({ player: q.shoes[Math.max(0, q.singing)]!.pos }));
    expect(seen).toContain('stomped');
    expect(r.timeLeft).toBeLessThan(SHOE_TIME - 5);
  });
});

describe('kéo lọ phong hồn', () => {
  const well = { x: 0, z: -4.8 };
  const marks = [{ x: -4.4, z: -8 }, { x: 4.4, z: -8 }, { x: -4.4, z: -1.6 }, { x: 4.4, z: -1.6 }];
  const make = (seed = 3) => new WellRitual(well, marks, rngFrom(seed));
  const bot = (o: { heed: 'vet' | 'bup-be' | 'khong'; pull: boolean }) => {
    let p = { x: 0, z: -3.6 };
    return (r: WellRitual): In => {
      const i = o.heed === 'vet' ? r.at : o.heed === 'bup-be' ? r.doll : -1;
      if (i >= 0) { p = walk(p, marks[i]!, 0.6); return { player: p, attack: dist(p, marks[i]!) < MARK_REACH }; }
      p = walk(p, well, 1.2);
      return { player: p, interact: o.pull && dist(p, well) < 1.5 };
    };
  };
  test('kéo dây, nghe vẹt gọi mà ném tỏi đúng chỗ: thắng', () => {
    for (const seed of SEEDS) {
      const r = make(seed);
      const seen = play(r, WELL_TIME + 1, bot({ heed: 'vet', pull: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen).toContain('garlic');
      expect(seen).not.toContain('ropeCut');
      expect(r.timeLeft, `${seed}`).toBeGreaterThan(8);
    }
  });
  test('chạy theo búp bê, chỉ lo kéo, hay đứng yên đều thua', () => {
    for (const o of [{ heed: 'bup-be', pull: true }, { heed: 'khong', pull: true }, { heed: 'vet', pull: false }] as const) for (const seed of SEEDS) {
      expect(play(make(seed), WELL_TIME + 1, bot(o)).at(-1), `${JSON.stringify(o)} ${seed}`).toBe('fail');
    }
  });
  test('búp bê luôn đứng ở mốc khác, không gọi hai lần liền một mốc', () => {
    for (const seed of SEEDS) {
      let last = -1;
      const r = make(seed);
      for (let t = 0; t < 40; t += DT) for (const e of r.step(DT, idle)) if (e.type === 'parrot') {
        expect(r.doll).not.toBe(r.at);
        expect(e.mark).not.toBe(last);
        last = e.mark;
      }
      expect(last).toBeGreaterThanOrEqual(0);
    }
  });
  test('buông dây thì lọ tuột xuống chậm chậm', () => {
    const r = make();
    play(r, 2, () => ({ player: { x: 0, z: -3.6 }, interact: true }));
    const was = r.depth;
    expect(was).toBeGreaterThan(0.05);
    play(r, 1, () => ({}));
    expect(r.depth).toBeLessThan(was);
    expect(r.depth).toBeGreaterThan(was - 0.05);
  });
});

const PLAN = [
  { id: 21, enemy: 'linh-chi', item: 'bot-xuong', strong: 'phi-dao', relic: 'tim-linh-chi', word: /khép|lành/i },
  { id: 22, enemy: 'uyen-uong', item: 'keo-cu', strong: 'nen-trang', relic: 'giay-uyen-uong', word: /siết/i },
  { id: 23, enemy: 'tinh-sat', item: 'toi', strong: 'long-ga', relic: 'lo-phong-hon', word: /hút|kéo về/i },
] as const;
const ritualOpts = {
  21: { ember: { fire: { x: -4, z: -4 }, tub: { x: 0, z: -8 }, starts: [{ x: 3, z: -2 }] } },
  22: { shoes: { box: { minX: -4, maxX: 4, minZ: -5, maxZ: 0 }, lock: { x: 0, z: -7 } } },
  23: { well: { center: { x: 0, z: -4.8 }, marks: [{ x: -4, z: -8 }, { x: 4, z: -8 }, { x: -4, z: -1 }, { x: 4, z: -1 }] } },
};
for (const { id, enemy, item, strong, relic, word } of PLAN) describe(`vụ ${id}`, () => {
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
  const own = (f: CaseFight) => f.ember ?? f.shoes ?? f.well;
  test('đủ dữ liệu, đúng tà vật, món mấu chốt và phần thưởng', () => {
    expect(c.playable).toBe(true);
    expect(c.enemy).toBe(enemy);
    expect(ENEMIES[enemy].he).toBe(c.he);
    expect(c.key).toMatchObject({ item, qty: 1 });
    expect(c.clues).toHaveLength(5);
    expect(c.after?.length).toBeGreaterThan(20);
    expect(c.reward.relic).toBe(relic);
    expect(RELICS[relic]).toBeTruthy();
    expect(c.level).toBe(id);
  });
  test('thiếu cấp hoặc thiếu món thì không thu phục được', () => {
    const s = known();
    expect(captureBlockers(s, id, 0.1)).toEqual([]);
    expect(captureBlockers({ ...s, items: { ...s.items, [item]: 0 } }, id, 0.1)).toEqual(['thieu-mon']);
    expect(captureBlockers({ ...s, tuVi: 0 }, id, 0.1)).toEqual(['thieu-cap']);
  });
  test('lời nhắc nêu món khắc đang mang; cách trị đánh số liền nhau, dặn đúng ngón riêng của nó', () => {
    const s = known();
    const armed: GameState = { ...s, items: { ...s.items, [strong]: 2 }, loadout: { ...s.loadout, items: [strong, null, null] } };
    expect(fightHint(armed, id, { ratio: 1, exposed: false, ritual: null }, (a) => a)).toMatch(/\(item1\)/);
    const steps = treatment(s, id);
    const nums = steps.flatMap((x) => x.title.match(/^Cách (\d+)/)?.[1] ?? []).map(Number);
    expect(nums).toEqual(nums.map((_, i) => i + 1));
    expect(steps.at(-1)!.text.length).toBeGreaterThan(150);
    expect(steps.slice(0, -1).some((x) => word.test(x.title + x.text))).toBe(true);
  });
  test('nghi thức hỏng thì nó hồi sức, món mấu chốt còn nguyên; làm xong thì mất món', () => {
    const { box: b, fight } = setup();
    fight.combat.satKhi = 10;
    fight.step(DT, { ...base, capture: true });
    expect(fight.phase).toBe('ritual');
    expect(own(fight)).not.toBeNull();
    for (let t = 0; t < 100 && fight.phase === 'ritual'; t += DT) fight.step(DT, base);
    expect(fight.phase).toBe('combat');
    expect(fight.combat.satKhi / fight.combat.satKhiMax).toBeGreaterThan(0.39);
    expect(b.state.items[item]).toBe(1);
    expect(own(fight)).toBeNull();
    fight.combat.satKhi = 10;
    fight.step(DT, { ...base, capture: true });
    own(fight)!.step = () => [{ type: 'success' }] as never;
    fight.step(DT, base);
    expect(fight.phase).toBe('won');
    expect(b.state.items[item]).toBe(0);
  });
});

test('mọi lời nhắc của ba nghi thức mới đều có chữ và nêu đúng phím', () => {
  const s = newGame();
  const say = (id: number, ritual: string) => fightHint(s, id, { ratio: 0.1, exposed: false, ritual: ritual as never }, (a) => `<${a}>`);
  expect(say(21, 'heat')).toMatch(/<interact>/);
  expect(say(21, 'slice')).toMatch(/<attack>/);
  expect(say(21, 'powder')).toMatch(/<interact>/);
  expect(say(21, 'mist')).toMatch(/vòng đỏ/i);
  expect(say(22, 'heel')).toMatch(/<attack>/);
  expect(say(22, 'songSwap')).toMatch(/đổi/i);
  expect(say(22, 'lockStone')).toMatch(/<attack>/);
  expect(say(23, 'rope')).toMatch(/<interact>/);
  expect(say(23, 'garlicRun')).toMatch(/<attack>/);
  const v = { ratio: 0.9, exposed: false, ritual: null };
  expect(fightHint(s, 23, { ...v, pull: true }, (a) => a)).toMatch(/chạy/i);
});

test('bản lưu từ màn 20, chưa có món mới, vẫn đọc được', () => {
  const old = JSON.parse(exportSave(newGame()));
  for (const k of ['bot-xuong', 'keo-cu', 'toi']) delete old.items[k];
  const back = importSave(JSON.stringify(old))!;
  for (const k of ['bot-xuong', 'keo-cu', 'toi'] as const) expect(back.items[k]).toBe(0);
});
