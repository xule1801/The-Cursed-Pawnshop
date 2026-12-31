import { describe, expect, test } from 'vitest';
import { BLOOM_BEDS, CombatSim, quadOf, type CombatConfig, type CombatEvent, type CombatInput } from '../src/core/combat';
import { LID_TIME, LIDS_NEED, LidRitual } from '../src/core/lidRitual';
import { LIAR_ROUNDS, LIAR_TIME, LiarRitual, speech, truths } from '../src/core/liarRitual';
import { MOON_NEED, MOON_TIME, MoonRitual } from '../src/core/moonRitual';
import { PAIR_NEED, PAIR_TIME, PairRitual } from '../src/core/pairRitual';
import { fightHint, treatment } from '../src/core/guide';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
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
const names = (es: CombatEvent[]) => es.map((e) => e.type as string);
const wake = (s: CombatSim) => { while (!s.telegraph) run(s, DT / 2, () => ({})); return s; };



const one = (more: object): EnemyDef => ({ ...DUMMY, attacks: [{ ...DUMMY.attacks[0]!, telegraph: 1, range: 12, cooldown: 60, ...more }] });
const ZERO = { x: 0, z: 0 };
const ARENA = { minX: -6, maxX: 6, minZ: -6, maxZ: 6 };

describe('chó điên đồng sinh: nấp sau lưng y tá', () => {
  const make = () => wake(sim(one({ twin: 3, duongKhi: 16 }), { x: 0, z: 3 }, { arena: ARENA }));
  /** Đứng ở phía bên kia y tá so với con chó. */
  const hide = (s: CombatSim) => { let p = { ...ZERO }; return () => {
    const w = s.twin; if (w) { const d = dist(w.at, s.enemyPos) || 1; p = walk(p, { x: s.enemyPos.x + ((s.enemyPos.x - w.at.x) / d) * 1.8, z: s.enemyPos.z + ((s.enemyPos.z - w.at.z) / d) * 1.8 }, 0, 5.5); }
    return { playerPos: { ...p } };
  }; };
  test('y tá đứng giữa nó với mình thì nó cắn trúng y tá, hở sườn', () => {
    const s = make(); const seen = names(run(s, 9, hide(s))); expect(seen).toContain('twinOn'); expect(seen).toContain('twinBit'); expect(seen).not.toContain('playerHit'); expect(seen).toContain('opened'); expect(s.twin).toBeNull();
  });
  test('đứng ì chỗ trống thì bị vồ, ba lần vồ xong nó chui về, không hở', () => {
    const s = make(); const seen = names(run(s, 9, () => ({ playerPos: { x: 0, z: -2 } }))); expect(seen).toContain('playerHit'); expect(seen.filter((x) => x === 'twinDash').length).toBeLessThanOrEqual(3); expect(seen).toContain('twinBack'); expect(s.exposed).toBe(0); expect(s.twin).toBeNull();
  });
  test('hướng vồ khóa trước lúc phóng: bước ngang ra khỏi vệt thì thoát', () => {
    const s = make(); let p = { x: 0, z: -2 };
    const seen = names(run(s, 2.6, () => { const w = s.twin; if (w && w.locked) p = { x: p.x + 5.5 * DT, z: p.z }; return { playerPos: { ...p } }; })); expect(seen).toContain('twinDash'); expect(seen).not.toContain('playerHit');
  });
  test('bị giữ choáng thì con chó tan về', () => { const s = make(); run(s, 1.4, () => ({})); expect(s.twin).not.toBeNull(); s.stun = 1; run(s, 0.1, () => ({})); expect(s.twin).toBeNull(); });
});

describe('nhựa đen tràn, đảo khô trôi', () => {
  const make = () => wake(sim(one({ tar: 7, duongKhi: 8 }), { x: 0, z: 4 }, { arena: ARENA }));
  test('đảo khô hiện sẵn từ lúc báo, nằm trong sân và chạy tới kịp', () => { const s = make(); expect(s.tar!.rising).toBe(false); expect(Math.abs(s.tar!.at.x)).toBeLessThan(6); expect(Math.abs(s.tar!.at.z)).toBeLessThan(6); expect(dist(s.tar!.at, ZERO)).toBeLessThan(4.5); });
  test('đi theo đảo tới lúc nhựa rút thì hắn hở sườn', () => {
    const s = make(); let p = { ...ZERO }; const seen = names(run(s, 9, () => { if (s.tar) p = walk(p, s.tar.at, 0.2, 5.5); return { playerPos: { ...p } }; }));
    expect(seen).toContain('tarOn'); expect(seen).not.toContain('playerHit'); expect(seen).toContain('tarHeld'); expect(s.tar).toBeNull();
  });
  test('đứng nguyên một chỗ thì đảo trôi mất, chân dính nhựa', () => { const s = make(); const at = { ...s.tar!.at }; const seen = names(run(s, 9, () => ({ playerPos: at }))); expect(seen).toContain('playerHit'); expect(seen).not.toContain('tarHeld'); });
  test('đảo không trôi ra ngoài sân', () => { const s = make(); for (let i = 0; i < 480; i++) { run(s, DT / 2, () => ({})); if (s.tar) { expect(Math.abs(s.tar.at.x)).toBeLessThan(6); expect(Math.abs(s.tar.at.z)).toBeLessThan(6); } } });
});

describe('dây mực quấn cương thi', () => {
  const make = () => wake(sim(one({ wrap: 7, duongKhi: 18 }), { x: 0, z: 2.5 }, { arena: ARENA }));
  const circle = (s: CombatSim, stop = 99) => { let p = { ...ZERO }; return (t: number) => {
    if (s.wrap && t < stop) { const e = s.enemyPos; const a = Math.atan2(p.x - e.x, p.z - e.z) + (5.2 / 2.4) * DT; const r = dist(p, e) + (2.4 - dist(p, e)) * 0.1; p = { x: e.x + Math.sin(a) * r, z: e.z + Math.cos(a) * r }; }
    return { playerPos: { ...p } };
  }; };
  test('chạy đủ một vòng quanh nó thì dây siết, nó đứng khựng', () => { const s = make(); const seen = names(run(s, 8, circle(s))); expect(seen).toContain('wrapOn'); expect(seen).toContain('wrapBound'); expect(seen).not.toContain('playerHit'); expect(s.wrap).toBeNull(); });
  test('chạy nửa vòng rồi quay lại thì dây tuột ra', () => {
    const s = make(); let p = { ...ZERO }; let dir = 1; const seen = names(run(s, 9, () => { const w = s.wrap; if (w) { if (Math.abs(w.turn) > 2.6) dir = -Math.sign(w.turn); const e = s.enemyPos; const a = Math.atan2(p.x - e.x, p.z - e.z) + dir * (5.2 / 3) * DT; p = { x: e.x + Math.sin(a) * 3, z: e.z + Math.cos(a) * 3 }; } return { playerPos: { ...p } }; }));
    expect(seen).not.toContain('wrapBound'); expect(seen).toContain('wrapLost');
  });
  test('người nép góc tường thì nó vẫn đáp xuống chỗ còn lối chạy vòng', () => {
    const s = make(); const corner = { x: ARENA.maxX - 0.4, z: ARENA.maxZ - 0.4 }; const at: { x: number; z: number }[] = [];
    run(s, 9, () => { if (s.wrap) at.push({ ...s.wrap.to }); return { playerPos: { ...corner } }; });
    expect(at.length).toBeGreaterThan(0); const last = at[at.length - 1]!;
    expect(ARENA.maxX - last.x).toBeGreaterThanOrEqual(2.2 - 1e-6); expect(ARENA.maxZ - last.z).toBeGreaterThanOrEqual(2.2 - 1e-6);
  });
  test('đứng yên thì nó nhảy tới vồ trúng, dây không siết được', () => { const s = make(); const seen = names(run(s, 9, () => ({}))); expect(seen).toContain('wrapHop'); expect(seen).toContain('playerHit'); expect(seen).toContain('wrapLost'); expect(s.exposed).toBe(0); });
});

describe('bốn luống hoa nở rồi nổ đúng thứ tự', () => {
  const make = () => wake(sim(one({ bloom: BLOOM_BEDS, duongKhi: 15 }), { x: 0, z: 4 }, { arena: ARENA }));
  const mid = (q: number): Vec2 => ({ x: q % 2 ? 3 : -3, z: q > 1 ? 3 : -3 });
  test('bốn góc sân đánh số khớp nhau', () => { for (let q = 0; q < 4; q++) expect(quadOf(ARENA, mid(q))).toBe(q); });
  test('lúc nở báo đúng thứ tự lúc nổ, hai lần liền không trùng góc', () => {
    const s = make(); const seen = run(s, 10, () => ({})); const show = seen.filter((e) => e.type === 'bloomShow').map((e) => (e as { quad: number }).quad); const burst = seen.filter((e) => e.type === 'bloomBurst').map((e) => (e as { quad: number }).quad);
    expect(show).toHaveLength(BLOOM_BEDS); expect(burst).toEqual(show); show.slice(1).forEach((q, i) => expect(q).not.toBe(show[i]));
  });
  test('nhớ thứ tự mà tránh thì không trúng, hoa kiệt sức', () => {
    const s = make(); let p = { ...ZERO }; const seen = names(run(s, 10, () => { const b = s.bloom; if (b?.phase === 'burst') { const now = b.order[b.step]!; const next = b.order[b.step + 1]; const free = [0, 1, 2, 3].filter((q) => q !== now && q !== next); const here = quadOf(ARENA, p); p = walk(p, mid(free.includes(here) ? here : free[0]!), 0, 5.5); } return { playerPos: { ...p } }; }));
    expect(seen).not.toContain('playerHit'); expect(seen).toContain('bloomHeld'); expect(seen).toContain('opened');
  });
  test('đứng ì trong góc có hoa thì trúng', () => { const s = make(); const at = mid(s.bloom!.order[1]!); const seen = names(run(s, 10, () => ({ playerPos: at }))); expect(seen).toContain('playerHit'); expect(seen).not.toContain('bloomHeld'); });
});

describe('hai con quỷ phải chết cùng một lúc', () => {
  const body = { x: 0, z: 1.5 };
  test('đợi cả hai tim cùng sáng mới đánh thì xong', () => { for (const seed of SEEDS) { const r = new PairRitual(body, rngFrom(seed)); const seen = play(r, PAIR_TIME + 1, (q) => ({ player: ZERO, attack: q.lit[0] && q.lit[1] && !q.struck })); expect(seen.at(-1)).toBe('success'); expect(seen.filter((x) => x === 'pairHit')).toHaveLength(PAIR_NEED); expect(seen).not.toContain('pairMiss'); } });
  test('thấy một tim sáng đã đánh, hoặc đứng nhìn, thì hỏng', () => { for (const seed of SEEDS) { expect(play(new PairRitual(body, rngFrom(seed)), PAIR_TIME + 1, (q) => ({ player: ZERO, attack: q.lit[0] || q.lit[1] })).at(-1)).toBe('fail'); expect(play(new PairRitual(body, rngFrom(seed)), PAIR_TIME + 1, () => ({ player: ZERO })).at(-1)).toBe('fail'); } });
  test('đứng xa thì roi không tới', () => { const r = new PairRitual(body, rngFrom(1)); const seen = play(r, 6, () => ({ player: { x: 0, z: -6 }, attack: true })); expect(seen).not.toContain('pairMiss'); expect(seen).not.toContain('pairHit'); });
});

describe('ai mới là Số Chín', () => {
  const spots = [{ x: -3, z: -6 }, { x: 0, z: -7 }, { x: 3, z: -6 }];
  const solve = (r: LiarRitual) => [0, 1, 2].find((g) => truths(r.said, g) === 1)!;
  const go = (pick: (r: LiarRitual) => number) => { let p = { ...ZERO }; return (r: LiarRitual): In => { if (r.rest > 0) return { player: p }; const at = r.spots[pick(r)]!; p = walk(p, at, 1.1, 4); return { player: p, attack: dist(p, at) <= 1.2 }; }; };
  test('lượt nào cũng chỉ có đúng một lời giải: một câu thật', () => { for (const seed of SEEDS) { const r = new LiarRitual(spots, rngFrom(seed)); for (let i = 0; i < 40; i++) { expect([0, 1, 2].filter((g) => truths(r.said, g) === 1)).toEqual([r.guilty]); r.deal(); } } });
  test('suy ra đúng người thì đâm trúng cả bốn lượt', () => { for (const seed of SEEDS) { const r = new LiarRitual(spots, rngFrom(seed)); const seen = play(r, LIAR_TIME + 1, go(solve)); expect(seen.at(-1)).toBe('success'); expect(seen.filter((x) => x === 'liarRight')).toHaveLength(LIAR_ROUNDS); } });
  test('đâm nhầm ba lần, hoặc không chọn ai, thì hỏng', () => { for (const seed of SEEDS) { expect(play(new LiarRitual(spots, rngFrom(seed)), LIAR_TIME + 1, go((r) => (solve(r) + 1) % 3)).at(-1)).toBe('fail'); expect(play(new LiarRitual(spots, rngFrom(seed)), LIAR_TIME + 1, () => ({})).at(-1)).toBe('fail'); } });
  test('lời nói đọc được, gọi đúng chỗ đứng', () => { expect(speech({ who: 1, is: true }, 0)).toBe('Người ở giữa là Số Chín'); expect(speech({ who: 2, is: false }, 2)).toBe('Tôi không phải Số Chín'); expect(speech({ who: 0, is: false }, 1)).toBe('Người bên trái không phải Số Chín'); });
  test('nguồn ngẫu nhiên nào cũng chia được lượt', () => { for (const v of [0, 0.5, 0.999]) { const r = new LiarRitual(spots, () => v); expect(truths(r.said, r.guilty)).toBe(1); } });
});

describe('tám nắp quan tài', () => {
  const coffins = Array.from({ length: 8 }, (_, i) => ({ x: ((i % 4) - 1.5) * 2.6, z: i < 4 ? -3 : -8 }));
  const bot = (press: boolean) => { let p = { x: 0, z: -5.5 }; let busy: LidRitual['lids'][number] | null = null; return (r: LidRitual): In => {
    const left = r.lids.filter((l) => !l.done); if (!left.length) return { player: p };
    const danger = [...left].sort((a, b) => b.open - a.open)[0]!; const near = [...left].sort((a, b) => dist(p, a.at) - dist(p, b.at))[0]!;
    // Đã ấn nắp nào thì ấn cho kín hẳn rồi mới đi chỗ khác
    if (busy && (busy.done || busy.shut)) busy = null;
    if (press && !busy && danger.open > 0.3) busy = danger;
    const t = busy ?? near; p = walk(p, t.at, 1.1, 5);
    if (dist(p, t.at) > 1.2) return { player: p };
    return press && !t.shut ? { player: p, interact: true } : { player: p, attack: true };
  }; };
  test('ấn nắp nào bật trước, kín rồi mới đóng đinh: giữ được cả tám', () => { for (const seed of SEEDS) { const r = new LidRitual(coffins, rngFrom(seed)); const seen = play(r, LID_TIME + 1, bot(true)); expect(seen.at(-1)).toBe('success'); expect(r.lids.filter((l) => l.done)).toHaveLength(LIDS_NEED); } });
  test('chỉ lo đóng đinh mà không ấn nắp, hoặc đứng nhìn, thì hỏng', () => { for (const seed of SEEDS) { expect(play(new LidRitual(coffins, rngFrom(seed)), LID_TIME + 1, bot(false)).at(-1)).toBe('fail'); expect(play(new LidRitual(coffins, rngFrom(seed)), LID_TIME + 1, () => ({})).at(-1)).toBe('fail'); } });
  test('nắp còn hé thì đinh trượt, không ăn', () => { const r = new LidRitual(coffins, rngFrom(2)); r.lids[0]!.open = 0.5; expect(play(r, DT * 1.5, () => ({ player: coffins[0]!, attack: true }))).toContain('lidSlip'); expect(r.lids[0]!.nails).toBe(0); });
});

describe('trà trộn lúc bái nguyệt', () => {
  const roots = [{ x: -2.4, z: -6 }, { x: 2.4, z: -6 }, { x: -2, z: -9 }, { x: 2, z: -9 }];
  const bot = (freeze: boolean) => { let p = { x: 0, z: 0 }; return (r: MoonRitual): In => {
    if (freeze && r.mood !== 'bow') return { player: p };
    const t = r.roots.find((x) => !x.cut); if (!t) return { player: p }; p = walk(p, t.at, 0.9, 3); return { player: p, interact: dist(p, t.at) <= 1.1 };
  }; };
  test('đi khi chúng cúi, đứng im khi chúng ngẩng: cắt đủ bốn rễ', () => { for (const seed of SEEDS) { const r = new MoonRitual(roots, rngFrom(seed)); const seen = play(r, MOON_TIME + 1, bot(true)); expect(seen.at(-1)).toBe('success'); expect(seen.filter((x) => x === 'moonCut')).toHaveLength(MOON_NEED); expect(seen).not.toContain('moonCaught'); } });
  test('cứ đi, hoặc đứng mãi, thì hỏng', () => { for (const seed of SEEDS) { expect(play(new MoonRitual(roots, rngFrom(seed)), MOON_TIME + 1, bot(false)).at(-1)).toBe('fail'); expect(play(new MoonRitual(roots, rngFrom(seed)), MOON_TIME + 1, () => ({})).at(-1)).toBe('fail'); } });
  test('trước lúc ngẩng có báo trước ít nhất nửa giây; một lần ngẩng chỉ mất một lượt', () => {
    const r = new MoonRitual(roots, rngFrom(3)); let warn = 0; while (r.mood !== 'look') { r.step(DT, idle); if (r.mood === 'warn') warn += DT; } expect(warn).toBeGreaterThan(0.5);
    let x = 0; let caught = 0; while (r.mood === 'look') caught += r.step(DT, { ...idle, player: { x: (x += 3 * DT), z: 0 } }).filter((e) => e.type === 'moonCaught').length; expect(caught).toBe(1);
  });
});

const IDS = [55, 56, 57, 58] as const;
const KEYS = { 55: 'ao-blouse', 56: 'bua-tran-cua', 57: 'dinh-go-dao', 58: 'ao-liem' } as const;
const PRIZES = { 55: 'dong-phuc-y-ta', 56: 'hat-sen-do', 57: 'chay-go', 58: 'hoa-loa-ken' } as const;
const WORDS = { 55: 'sau lưng y tá', 56: 'đảo khô', 57: 'dây mực', 58: 'thứ tự' } as const;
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
  expect(hint(55, { twin: true })).toContain('sau lưng y tá');
  expect(hint(56, { tar: 'out' })).toContain('đảo khô');
  expect(hint(56, { tar: 'in' })).toContain('trôi');
  expect(hint(57, { wrap: true })).toContain('vòng');
  expect(hint(58, { bloom: 'show' })).toContain('thứ tự');
  expect(hint(58, { bloom: 'burst' })).toContain('nổ');
  expect(hint(55, { ritual: 'pairWait' })).toContain('cùng');
  expect(hint(55, { ritual: 'pairHit' })).toContain('[attack]');
  expect(hint(56, { ritual: 'liarThink' })).toContain('một câu thật');
  expect(hint(56, { ritual: 'liarHit' })).toContain('[attack]');
  expect(hint(57, { ritual: 'lidPress' })).toContain('[interact]');
  expect(hint(57, { ritual: 'lidNail' })).toContain('[attack]');
  expect(hint(57, { ritual: 'lidGo' })).toContain('nắp');
  expect(hint(58, { ritual: 'moonGo' })).toContain('rễ');
  expect(hint(58, { ritual: 'moonCut' })).toContain('[interact]');
  expect(hint(58, { ritual: 'moonStill' })).toContain('Đứng im');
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
      ...(id === 55 ? { pair: { body: c } } : id === 56 ? { liar: { spots: four.slice(0, 3) } } : id === 57 ? { lid: { coffins: [...four, ...four] } } : { moon: { roots: four } }),
    });
    f.combat.satKhi = 1;
    const input: FightInput = { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false, capture: true, interact: false };
    expect(f.step(DT, input).map((e) => e.type)).toContain('ritualStart');
    expect(!!(id === 55 ? f.pair : id === 56 ? f.liar : id === 57 ? f.lid : f.moon)).toBe(true);
    for (let t = 0; t < 120 && f.phase === 'ritual'; t += DT) f.step(DT, { ...input, capture: false });
    expect(f.phase).toBe('combat'); expect(f.combat.satKhi).toBeGreaterThan(1);
  });
});
test('không con nào trâu hơn một trận bình thường của phần này', () => { for (const id of IDS) expect(ENEMIES[caseById(id).enemy!].satKhi).toBeLessThanOrEqual(1300); });
