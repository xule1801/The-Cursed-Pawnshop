import { describe, expect, test } from 'vitest';
import { BLADE_TIME, BladeRitual } from '../src/core/bladeRitual';
import { CANDLE_TIME, CandleRitual } from '../src/core/candleRitual';
import { CombatSim, type CombatEvent } from '../src/core/combat';
import { fightHint, treatment } from '../src/core/guide';
import { HEAD_TIME, HeadRitual, SWAT_RANGE } from '../src/core/headRitual';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { PaperMen, WAVE_FIRST } from '../src/core/paperMen';
import { exportSave, importSave } from '../src/core/save';
import { newGame, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
import { dist, type EnemyDef, type Vec2 } from '../src/core/types';
import { caseById } from '../src/data/cases';
import { ENEMIES } from '../src/data/enemies';
import { RELICS } from '../src/data/relics';
import { CaseFight, type FightInput } from '../src/game/caseFight';

const DT = 1 / 60;
const FAR = { x: 0, z: 50 };
const rngFrom = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const idle = { player: FAR, facing: 0, interact: false, attack: false, capture: false };
type In = Partial<typeof idle>;
const yawTo = (a: Vec2, b: Vec2) => Math.atan2(b.x - a.x, b.z - a.z);
const walk = (p: Vec2, to: Vec2, stop = 0): Vec2 => {
  const d = dist(p, to);
  if (d <= stop || d < 1e-6) return p;
  const k = Math.min(3 * DT, d - stop) / d;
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

describe('bốn gương đồng hóa sát khí', () => {
  const mirrors = [{ x: 0, z: -2.6 }, { x: 2.6, z: 0 }, { x: 0, z: 2.6 }, { x: -2.6, z: 0 }];
  const make = (seed = 5) => new BladeRitual({ x: 0, z: 0 }, mirrors, rngFrom(seed));
  /** Chạy tới gương đang rung hoặc đang lệch gần nhất; keep: có quay lại giữ hay không. */
  const bot = (keep: boolean) => {
    let p = { x: 0, z: 1.2 };
    const set = new Set<number>();
    return (r: BladeRitual): In => {
      const todo = r.mirrors.map((m, i) => ({ m, i })).filter(({ m, i }) => (m.shake !== null || !m.aligned) && (keep || !set.has(i)))
        .sort((a, b) => Number(b.m.shake !== null) - Number(a.m.shake !== null) || dist(a.m.at, p) - dist(b.m.at, p))[0];
      const flee = r.chop && dist(p, r.chop.at) < 1.6;
      if (flee) p = walk(p, { x: p.x * 0.2, z: p.z * 0.2 });
      else if (todo) p = walk(p, todo.m.at, 1);
      const interact = !!todo && dist(p, todo.m.at) <= 1.3;
      if (interact) set.add(todo.i);
      return { player: p, interact };
    };
  };
  test('không chỉnh gương thì nắng không vào, hết giờ là hỏng', () => {
    const r = make();
    expect(play(r, BLADE_TIME + 1, () => ({})).at(-1)).toBe('fail');
    expect(r.progress).toBe(0);
  });
  test('chỉnh mỗi gương một lần rồi bỏ mặc thì đao hất gương, vẫn hỏng', () => {
    const seen = play(make(), BLADE_TIME + 1, bot(false));
    expect(seen).toContain('mirrorLost');
    expect(seen.at(-1)).toBe('fail');
  });
  test('chỉnh đủ bốn gương, giữ cái nào rung, né nhát chém: thắng', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const seen = play(make(seed), BLADE_TIME + 1, bot(true));
      expect(seen, `${seed}`).toContain('mirrorHeld');
      expect(seen.at(-1), `${seed}`).toBe('success');
    }
  });
  test('càng nhiều gương soi trúng thì sát khí tan càng nhanh', () => {
    const gain = (n: number) => { const r = make(); r.mirrors.forEach((m, i) => { m.aligned = i < n; }); r.step(1, idle); return r.progress; };
    expect(gain(4)).toBeGreaterThan(gain(3));
    expect(gain(3)).toBeGreaterThan(gain(2));
    expect(gain(1)).toBe(0);
  });
  test('đứng yên trong vòng chém thì mất giờ', () => {
    expect(play(make(), 12, () => ({ player: { x: 1, z: 1 } }))).toContain('chopHit');
  });
});

describe('dẫn hồn về nến trắng', () => {
  const gate = { x: 0, z: -3 };
  const candles = [{ x: -4, z: 0 }, { x: 0, z: 2.5 }, { x: 4, z: 0 }];
  const box = { minX: -5, maxX: 5, minZ: -3.2, maxZ: 3.2 };
  const make = (seed = 4) => new CandleRitual(gate, candles, box, rngFrom(seed));
  const bot = (o: { cut: boolean; keep: boolean }) => {
    let p = { x: 0, z: 0 };
    let n = 0;
    return (r: CandleRitual): In => {
      const s = r.soul;
      const own = r.candles[s.candle]!;
      const care = o.keep && (own.flicker !== null || !own.lit);
      const to = care ? own.at : s.state === 'follow' ? own.at : s.pos;
      p = walk(p, to, care ? 1 : s.state === 'follow' ? 0.4 : 0.6);
      n++;
      return { player: p, facing: yawTo(p, s.pos), interact: care && dist(p, own.at) < 1.5, attack: o.cut && r.snatch !== null && n % 8 === 0 };
    };
  };
  test('đứng yên thì hồn lạc trong khói tới hết giờ', () => {
    const seen = play(make(), CANDLE_TIME + 1, () => ({}));
    expect(seen).not.toContain('soulHome');
    expect(seen.at(-1)).toBe('fail');
  });
  test('dẫn hồn, che nến, gạt tay tân nương: đủ ba hồn về xác', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const seen = play(make(seed), CANDLE_TIME + 1, bot({ cut: true, keep: true }));
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen.filter((x) => x === 'soulHome')).toHaveLength(3);
    }
  });
  test('không gạt tay thì hồn bị giật lại vào tranh', () => {
    const seen = play(make(), CANDLE_TIME + 1, bot({ cut: false, keep: true }));
    expect(seen).toContain('soulSnatched');
  });
  test('nến của nó tắt thì hồn không về được, thắp lại mới xong', () => {
    const r = make();
    const own = r.candles[r.soul.candle]!;
    own.lit = false;
    Object.assign(r.soul, { state: 'follow', pos: { ...own.at } });
    expect(r.step(DT, { ...idle, player: own.at }).map((e) => e.type)).not.toContain('soulHome');
    expect(r.step(DT, { ...idle, player: own.at, interact: true }).map((e) => e.type)).toEqual(['candleLit', 'soulHome', 'soulOut']);
  });
  test('giữ nguyên phím đánh thì không gạt được', () => {
    const r = make();
    Object.assign(r.soul, { state: 'follow' });
    const seen = play(r, 14, () => ({ player: { ...r.soul.pos }, attack: true }));
    expect(seen).not.toContain('snatchCut');
  });
});

describe('chặn cái đầu bay', () => {
  const exits = [{ x: 0, z: 3.4 }, { x: -4.4, z: 0 }, { x: 4.4, z: 0 }];
  const box = { minX: -4, maxX: 4, minZ: -3, maxZ: 3 };
  const make = (seed = 3) => new HeadRitual(exits, box, rngFrom(seed));
  test('đứng yên thì nó thoát mãi tới hết giờ; lần đầu có viên gạch của Lưu Phú Quý', () => {
    const seen = play(make(), HEAD_TIME + 1, () => ({}));
    expect(seen.filter((x) => x === 'bricked')).toHaveLength(1);
    expect(seen).toContain('headOut');
    expect(seen.at(-1)).toBe('fail');
  });
  test('ôm một cửa giữ phím đánh thì không ăn thua', () => {
    expect(play(make(), HEAD_TIME + 1, () => ({ player: { x: 0, z: 2.8 }, attack: true, capture: true })).at(-1)).toBe('fail');
  });
  test('chạy tới cửa nó nhắm, quật rơi, quất tan khói đen, dán bùa: thắng', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      let p = { x: 0, z: 0 };
      let n = 0;
      const seen = play(make(seed), HEAD_TIME + 1, (r) => {
        n++;
        const down = r.state === 'down' || r.state === 'skull';
        const to = down ? r.pos : r.state === 'hover' ? { x: 0, z: 0 } : exits[r.exit]!;
        p = walk(p, { x: Math.max(-4, Math.min(4, to.x)), z: Math.max(-3, Math.min(3, to.z)) }, down ? 1 : 0.1);
        return { player: p, attack: r.state === 'down' || (r.state === 'dash' && dist(p, r.pos) < SWAT_RANGE * 0.8 && n % 2 === 0), capture: r.state === 'skull' };
      });
      expect(seen.at(-1), `${seed}`).toBe('success');
      expect(seen).toContain('headSwatted');
      expect(seen).toContain('skullLeft');
    }
  });
});

describe('người giấy', () => {
  const doors = [{ x: -2, z: -3 }, { x: 0, z: -3 }, { x: 2, z: -3 }];
  const make = () => new PaperMen(doors, (from, d) => ({ x: from.x + d.x, z: from.z + d.z }), rngFrom(7));
  const wave = () => { const p = make(); for (let t = 0; t < WAVE_FIRST + 0.1; t += DT) p.step(DT, { x: 0, z: 3 }); return p; };
  test('mỗi đợt ba người, đúng một người mang mặt thật', () => {
    const p = wave();
    expect(p.list).toHaveLength(3);
    expect(p.list.filter((m) => m.real)).toHaveLength(1);
  });
  test('người giấy tới gần thì cào; người mặt thật không hại ai', () => {
    const p = wave();
    const hits: number[] = [];
    for (let t = 0; t < 6; t += DT) hits.push(...p.step(DT, { x: 0, z: 0 }));
    expect(hits.length).toBeGreaterThan(1);
    expect(hits.every((i) => !p.list[i]!.real)).toBe(true);
  });
  test('một roi là rách người giấy; quất nhầm mặt thật thì biết là nhầm', () => {
    const p = wave();
    const fake = p.list.find((m) => !m.real)!;
    const real = p.list.find((m) => m.real)!;
    const hit = (m: { pos: Vec2 }) => p.strike({ x: m.pos.x, z: m.pos.z + 1 }, Math.PI);
    expect(hit(fake)).toMatchObject({ real: false });
    expect(fake.alive).toBe(false);
    expect(hit(real)).toMatchObject({ real: true });
    expect(real.alive).toBe(true);
  });
});

describe('đòn mới trong trận', () => {
  const sim = (def: EnemyDef, at = { x: 0, z: 1.5 }) => new CombatSim({
    stats: statsAt(8), max: statsAt(8), enemy: def, enemyPos: at, difficulty: 'thuong', angry: false, count: () => 9, rng: () => 0.5,
  });
  const stay = { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false };
  const until = (s: CombatSim, type: string, input = stay, max = 20): CombatEvent[] => {
    const seen: CombatEvent[] = [];
    for (let t = 0; t < max && seen.at(-1)?.type !== type; t += DT) seen.push(...s.step(DT, input));
    expect(seen.at(-1)?.type).toBe(type);
    return seen;
  };
  test('đao cùn chém hai nhát liền: nhát sau báo ngắn hơn, chỉ lặp một lần', () => {
    const def = ENEMIES['quy-dau-dao'];
    const twice = def.attacks.find((a) => a.again)!;
    const s = sim({ ...def, attacks: [{ ...twice, cooldown: 60 }] });
    const seen: CombatEvent[] = [];
    for (let t = 0; t < 12; t += DT) seen.push(...s.step(DT, stay));
    const tele = seen.filter((e) => e.type === 'telegraph') as { seconds: number }[];
    expect(tele).toHaveLength(2);
    expect(tele[1]!.seconds).toBeLessThan(tele[0]!.seconds);
  });
  const my = ENEMIES['tieu-my'];
  const calm: EnemyDef = { ...my, attacks: [] };
  test('da đồng xương sắt: roi thường gần như vô hiệu, hở cổ mới ăn', () => {
    const s = sim(calm);
    const hit = () => { let a = 0; for (let t = 0; t < 1 && !a; t += DT) for (const e of s.step(DT, { ...stay, attack: true })) if (e.type === 'enemyHit') a = e.amount; return a; };
    const hard = hit();
    s.exposed = 3;
    expect(hit()).toBeGreaterThan(hard * 5);
  });
  test('đánh hụt thì khăn tuột, cổ hở ra', () => {
    const s = sim({ ...my, attacks: [my.attacks[0]!] });
    until(s, 'telegraph');
    until(s, 'opened', { ...stay, playerPos: { x: 0, z: -20 } });
    expect(s.exposed).toBeGreaterThan(1);
  });
  test('Hổ Tử ôm chặt thì cổ cũng hở', () => {
    const s = sim({ ...my, attacks: [my.attacks[0]!] });
    s.guard = { pos: { x: 0, z: 0.4 }, left: 8 };
    until(s, 'opened');
  });
  test('bùa trượt khỏi da nó: không đứng yên, không mất sát khí', () => {
    const s = sim(calm);
    const hp = s.satKhi;
    for (const talisman of ['tran-quy', 'tru-ta'] as const) expect(s.step(DT, { ...stay, talisman }).map((e) => e.type)).toContain('talismanSlid');
    expect(s.stun).toBe(0);
    expect(s.satKhi).toBe(hp);
    expect(s.step(DT, { ...stay, talisman: 'ho-than' }).map((e) => e.type)).not.toContain('talismanSlid');
  });
  test('lọ thi dầu làm tà vật ngẩn ra, hở sườn', () => {
    const s = sim(calm);
    s.step(DT, { ...stay, relic: 'thi-dau' });
    expect(s.exposed).toBeGreaterThan(RELICS['thi-dau'].expose! - 0.1);
  });
});

const PLAN = [
  { id: 7, enemy: 'quy-dau-dao', item: 'mau-dao-phu', strong: 'long-ga', say: /lông gà trống \(item1\)/i },
  { id: 8, enemy: 'tan-nuong', item: 'canh-du', strong: 'phi-dao', say: /phi đao răng chó \(item1\)/i },
  { id: 9, enemy: 'tieu-my', item: 'bua-khac-quy', strong: 'gao-nep', say: /gạo nếp \(item1\)/i },
] as const;
const box = { minX: -4, maxX: 4, minZ: -3, maxZ: 3 };
const three = [{ x: -3, z: 0 }, { x: 0, z: 2.5 }, { x: 3, z: 0 }];
const ritualOpts = {
  7: { blade: { center: { x: 0, z: 0 }, mirrors: [...three, { x: 0, z: -2.5 }] } },
  8: { souls: { gate: { x: 0, z: -3 }, candles: three, box }, papers: { doors: three, move: (a: Vec2, d: Vec2) => ({ x: a.x + d.x, z: a.z + d.z }) } },
  9: { head: { exits: three, box } },
};
for (const { id, enemy, item, strong, say } of PLAN) describe(`vụ ${id}`, () => {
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
  test('đủ dữ liệu, đúng tà vật và món mấu chốt', () => {
    expect(c.playable).toBe(true);
    expect(c.enemy).toBe(enemy);
    expect(ENEMIES[enemy].he).toBe(c.he);
    expect(c.key).toMatchObject({ item, qty: 1 });
    expect(c.clues).toHaveLength(5);
    expect(c.after?.length).toBeGreaterThan(20);
    expect(c.reward.relic).toBeTruthy();
  });
  test('thiếu cấp hoặc thiếu món thì không thu phục được', () => {
    const s = known();
    expect(captureBlockers(s, id, 0.1)).toEqual([]);
    expect(captureBlockers({ ...s, items: { ...s.items, [item]: 0 } }, id, 0.1)).toEqual(['thieu-mon']);
    expect(captureBlockers({ ...s, tuVi: 0 }, id, 0.1)).toEqual(['thieu-cap']);
  });
  test('lời nhắc nêu món khắc đang mang; cách trị đánh số liền nhau', () => {
    const s = known();
    const armed: GameState = { ...s, items: { ...s.items, [strong]: 2 }, loadout: { ...s.loadout, items: [strong, null, null] } };
    expect(fightHint(armed, id, { ratio: 1, exposed: false, ritual: null }, (a) => a)).toMatch(say);
    const nums = treatment(s, id).flatMap((x) => x.title.match(/^Cách (\d+)/)?.[1] ?? []).map(Number);
    expect(nums).toEqual(nums.map((_, i) => i + 1));
    expect(nums.length).toBeGreaterThan(1);
  });
  test('nghi thức hỏng thì nó hồi sức, món mấu chốt còn nguyên', () => {
    const { box: b, fight } = setup();
    fight.combat.satKhi = 10;
    fight.step(DT, { ...base, capture: true });
    expect(fight.phase).toBe('ritual');
    for (let t = 0; t < 110 && fight.phase === 'ritual'; t += DT) fight.step(DT, base);
    expect(fight.phase).toBe('combat');
    expect(fight.combat.satKhi / fight.combat.satKhiMax).toBeGreaterThan(0.39);
    expect(b.state.items[item]).toBe(1);
  });
  test('xong nghi thức thì mất món mấu chốt', () => {
    const { box: b, fight } = setup();
    fight.combat.satKhi = 10;
    fight.step(DT, { ...base, capture: true });
    const own = (fight.blade ?? fight.souls ?? fight.head)!;
    own.step = () => [{ type: 'success' }] as never;
    fight.step(DT, base);
    expect(fight.phase).toBe('won');
    expect(b.state.items[item]).toBe(0);
  });
});

test('vụ 9: không khuyên dùng bùa trấn quỷ, vì bùa vô dụng với nó', () => {
  const c = caseById(9);
  const s = guess(c.clues.slice(0, 3).reduce((a, x) => addClue(a, 9, x.id), newGame()), 9, c.he).state;
  expect(treatment(s, 9).some((x) => /^Cách \d+: Bùa trấn quỷ/.test(x.title))).toBe(false);
  expect(treatment(s, 9).some((x) => /bùa/i.test(x.title) && /trượt/.test(x.text))).toBe(true);
  const armed: GameState = { ...s, talismans: { ...s.talismans, 'tran-quy': 3 } };
  expect(fightHint(armed, 9, { ratio: 1, exposed: false, ritual: null }, (a) => a)).not.toMatch(/trấn quỷ/);
});
test('vụ 8: quất nhầm hồn người sống thì mất tâm trí và tân nương hồi sức', () => {
  const b = { state: newGame() };
  const f = new CaseFight(() => b.state, (s) => { b.state = s; }, { caseId: 8, stats: statsAt(7), difficulty: 'thuong', lamps: [], enemyPos: { x: 0, z: 40 }, rng: rngFrom(9), ...ritualOpts[8] });
  f.combat.satKhi = 300;
  const base: FightInput = { playerPos: { x: 0, z: -40 }, facing: 0, attack: false, dodge: false, capture: false, interact: false };
  while (!f.papers!.list.length) f.step(DT, base);
  const real = f.papers!.list.find((m) => m.real)!;
  const mind = f.combat.stats.tamTri;
  const seen: string[] = [];
  for (let t = 0; t < 1 && !seen.includes('soulCut'); t += DT) seen.push(...f.step(DT, { ...base, playerPos: { x: real.pos.x, z: real.pos.z - 0.8 }, attack: true }).map((e) => e.type));
  expect(seen).toContain('soulCut');
  expect(f.combat.stats.tamTri).toBeLessThan(mind);
  expect(f.combat.satKhi).toBeGreaterThan(300);
});
test('bản lưu từ màn 6, chưa có món mới, vẫn đọc được', () => {
  const old = JSON.parse(exportSave(newGame()));
  for (const k of ['mau-dao-phu', 'canh-du', 'bua-khac-quy']) delete old.items[k];
  expect(importSave(JSON.stringify(old))?.items['bua-khac-quy']).toBe(0);
});

test('quất nhầm hồn người sống một lần thì được hơn một giây để dừng tay', () => {
  const men = new PaperMen([{ x: 0, z: 1.6 }], (a, d) => ({ x: a.x + d.x, z: a.z + d.z }), () => 0);
  for (let i = 0; i < 60 * 7.1; i++) men.step(1 / 60, { x: 0, z: 0 });
  expect(men.strike({ x: 0, z: 0 }, 0)).toEqual({ index: 0, real: true });
  for (let i = 0; i < 60; i++) men.step(1 / 60, { x: 0, z: 0 });
  expect(men.strike({ x: 0, z: 0 }, 0)).toBeNull();
  for (let i = 0; i < 60; i++) men.step(1 / 60, { x: 0, z: 0 });
  expect(men.strike({ x: 0, z: 0 }, 0)).toEqual({ index: 0, real: true });
});
