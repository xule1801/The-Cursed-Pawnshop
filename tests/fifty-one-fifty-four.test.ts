import { describe, expect, test } from 'vitest';
import { CombatSim, DRUM_BEATS, HEX_LIGHT, type CombatConfig, type CombatEvent, type CombatInput } from '../src/core/combat';
import { DRUM_TIME, DrumRitual, PHRASES } from '../src/core/drumRitual';
import { KNOCK_TIME, KNOCKS_NEED, KnockRitual } from '../src/core/knockRitual';
import { GUILTY, PEEK_TIME, PeekRitual } from '../src/core/peekRitual';
import { WARD_NEED, WARD_TIME, WardRitual } from '../src/core/wardRitual';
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
const names = (es: CombatEvent[]) => es.map((e) => e.type as string);
const wake = (s: CombatSim) => { while (!s.telegraph) run(s, DT / 2, () => ({})); return s; };



const one = (more: object): EnemyDef => ({ ...DUMMY, attacks: [{ ...DUMMY.attacks[0]!, telegraph: 1, range: 12, cooldown: 60, ...more }] });
const ZERO = { x: 0, z: 0 };

describe('trống chân voi: vang thì đứng, dứt thì chạy', () => {
  const make = () => wake(sim(one({ drum: DRUM_BEATS, duongKhi: 10 }), { x: 0, z: 6 }));
  /** Đứng im tới lúc trống vang, vang xong thì bước đi chỗ khác. */
  const smart = (s: CombatSim) => { let p = { ...ZERO }; let side = 1; let last: { at: Vec2 } | null = null; return () => {
    const e = s.drum?.echo ?? null; if (e && e !== last) side = -side; last = e;
    if (e && dist(p, e.at) < 1.6) p = { x: p.x + side * 3.4 * DT, z: p.z };
    return { playerPos: { ...p } };
  }; };
  test('đứng im đúng lúc trống vang, rời chỗ khi tiếng dội tới: không trúng, ả hở sườn', () => {
    const s = make(); const seen = names(run(s, 10, smart(s)));
    expect(seen.filter((x) => x === 'drumBeat')).toHaveLength(DRUM_BEATS); expect(seen).toContain('drumHeld'); expect(seen).not.toContain('playerHit'); expect(s.drum).toBeNull();
  });
  test('chạy suốt thì lần nào trống vang cũng trúng tim', () => {
    const s = make(); const hits = run(s, 9, (t) => ({ playerPos: { x: Math.sin(t * 2) * 2, z: 0 } })).filter((e) => e.type === 'playerHit'); expect(hits.length).toBeGreaterThanOrEqual(3); expect(s.exposed).toBe(0);
  });
  test('đứng ì một chỗ thì tiếng dội dưới đất đánh trúng', () => { const s = make(); const seen = names(run(s, 9, () => ({}))); expect(seen).toContain('playerHit'); expect(seen).not.toContain('drumHeld'); });
  test('bị giữ choáng giữa chừng thì trống tắt', () => { const s = make(); run(s, 2, () => ({})); expect(s.drum?.beating).toBe(true); s.stun = 1; run(s, 0.1, () => ({})); expect(s.drum).toBeNull(); });
});

describe('phi đầu đuổi theo, dụ cho ruột vướng cọc gai', () => {
  const make = (posts: Vec2[]) => wake(sim(one({ snag: 5, duongKhi: 20 }), { x: 0, z: 5 }, { posts }));
  test('đứng sau cọc gai thì nó vướng, choáng, không trúng ai', () => {
    const s = make([{ x: 0, z: 1.8 }]); const seen = names(run(s, 4, () => ({}))); expect(seen).toContain('snagOn'); expect(seen).toContain('snagged'); expect(seen).not.toContain('playerHit'); expect(s.exposed).toBeGreaterThan(1);
  });
  test('đứng chỗ trống thì nó lao tới cắn', () => { const s = make([{ x: 5, z: 5 }]); expect(names(run(s, 4, () => ({})))).toContain('playerHit'); expect(s.snag).toBeNull(); });
  test('ở sát bên thì nó phải lùi lấy đà hơn nửa giây rồi mới đuổi, kịp cho người chạy', () => {
    const s = wake(sim(one({ snag: 5, duongKhi: 20 }), { x: 0, z: 1 }, { posts: [] }));
    while (!s.snag) run(s, DT / 2, () => ({})); const d0 = dist(s.enemyPos, ZERO);
    expect(names(run(s, 0.55, () => ({})))).not.toContain('playerHit'); expect(dist(s.enemyPos, ZERO)).toBeGreaterThan(d0 + 0.8);
    expect(names(run(s, 3, () => ({})))).toContain('playerHit');
  });
  test('chạy mãi thì hết hơi nó bỏ cuộc, nhưng không hở sườn', () => {
    const s = make([]); const seen = names(run(s, 7, (t) => ({ playerPos: { x: 0, z: -t * 5.5 } }))); expect(seen).toContain('snagLost'); expect(seen).not.toContain('playerHit'); expect(seen).not.toContain('opened');
  });
});

describe('heo nái húc dội vách', () => {
  const arena = { minX: -6, maxX: 6, minZ: -6, maxZ: 6 };
  const make = () => wake(sim(one({ bounce: 3, duongKhi: 18 }), { x: 1, z: 5 }, { arena }));
  test('đường húc hiện sẵn từ lúc báo, gập ba lần, nằm trọn trong chuồng', () => {
    const s = make(); const path = s.bounce!.path; expect(s.bounce!.running).toBe(false); expect(path).toHaveLength(5);
    for (const p of path) { expect(Math.abs(p.x)).toBeLessThanOrEqual(6); expect(Math.abs(p.z)).toBeLessThanOrEqual(6); }
  });
  test('đứng trên vệt thì bị húc; đứng xa mọi vệt thì nó đâm choáng', () => {
    const a = make(); expect(names(run(a, 6, () => ({})))).toContain('playerHit');
    const b = make(); const path = b.bounce!.path; const gap = (p: Vec2) => Math.min(...path.slice(1).map((q, i) => { const o = path[i]!; const dx = q.x - o.x; const dz = q.z - o.z; const k = Math.max(0, Math.min(1, ((p.x - o.x) * dx + (p.z - o.z) * dz) / (dx * dx + dz * dz))); return dist(p, { x: o.x + dx * k, z: o.z + dz * k }); }));
    let safe = ZERO; for (let x = -5.5; x <= 5.5; x += 0.5) for (let z = -5.5; z <= 5.5; z += 0.5) if (gap({ x, z }) > gap(safe)) safe = { x, z };
    expect(gap(safe)).toBeGreaterThan(1.3);
    const seen = names(run(b, 6, () => ({ playerPos: safe }))); expect(seen).not.toContain('playerHit'); expect(seen.filter((x) => x === 'bounceWall')).toHaveLength(3); expect(seen).toContain('bounceDazed'); expect(b.exposed).toBeGreaterThan(1);
  });
});

describe('cái nhìn đầu heo', () => {
  const lamp = { x: 4, z: 0 };
  const make = () => wake(sim(one({ hex: 6, duongKhi: 26 }), { x: 0, z: 5 }, { posts: [lamp] }));
  test('bị nhìn thì mặt mọc mũi heo, kịp vào quầng đèn thì tan và nó bị lóa', () => {
    const s = make(); const seen = names(run(s, 4, (t) => ({ playerPos: { x: Math.max(0, Math.min(4, (t - 1.2) * 3)), z: 0 } })));
    expect(seen).toContain('hexed'); expect(seen).toContain('hexCured'); expect(seen).toContain('opened'); expect(seen).not.toContain('playerHit'); expect(s.hex).toBeNull(); expect(s.dark[0]).toBeGreaterThan(0);
  });
  test('không tới đèn thì hết giờ chịu đòn nặng', () => { const s = make(); const seen = names(run(s, 7.6, () => ({}))); expect(seen).toContain('hexShut'); expect(seen).toContain('playerHit'); });
  test('đèn vừa dùng xong thì tối một lúc, không cứu được ngay', () => { const s = make(); s.dark[0] = 30; const seen = names(run(s, 4, () => ({ playerPos: lamp }))); expect(seen).toContain('hexed'); expect(seen).not.toContain('hexCured'); });
  test('né đúng lúc thì không dính', () => { const s = make(); const seen = names(run(s, 1.05, (t) => ({ dodge: t > 0.85 && t < 0.88 }))); expect(seen).toContain('dodged'); expect(s.hex).toBeNull(); expect(HEX_LIGHT).toBeGreaterThan(1); });
});

describe('đánh ngược câu trống', () => {
  const right = (r: DrumRitual): In => { if (r.state !== 'answer' || r.rest > 0) return {}; const n = r.phrase[r.phrase.length - 1 - r.done]; return n === 'tung' ? { interact: true } : { attack: true }; };
  test('nghe hết rồi đánh lại từ cuối lên đầu, xong cả ba câu', () => { for (const seed of SEEDS) { const r = new DrumRitual(rngFrom(seed)); const seen = play(r, DRUM_TIME + 1, right); expect(seen.at(-1)).toBe('success'); expect(seen.filter((x) => x === 'phraseDone')).toHaveLength(PHRASES); expect(DRUM_TIME - r.timeLeft).toBeLessThan(50); } });
  test('đánh xuôi hay đánh bừa thì hỏng', () => {
    for (const seed of SEEDS) { const r = new DrumRitual(rngFrom(seed)); expect(play(r, DRUM_TIME + 1, (q) => q.state === 'answer' && q.rest <= 0 ? { interact: true } : {}).at(-1)).toBe('fail'); }
    expect(play(new DrumRitual(rngFrom(2)), DRUM_TIME + 1, () => ({})).at(-1)).toBe('fail');
  });
  test('gõ trong lúc còn đang nghe thì không tính', () => { const r = new DrumRitual(rngFrom(3)); const seen = play(r, 0.5, () => ({ interact: true, attack: true })); expect(seen).not.toContain('drumWrong'); expect(r.lives).toBe(3); });
});

describe('chặn cái đầu bay về xác', () => {
  const body = { x: 0, z: -8 };
  const bot = (r: WardRitual) => { let p = { x: 0, z: -6.4 }; return (): In => { const h = r.dive ? r.pos : null; const y = h ? yawTo(body, h) : yawTo(body, p); p = walk(p, { x: body.x + Math.sin(y) * 1.7, z: body.z + Math.cos(y) * 1.7 }, 0, 5); return { player: p, facing: yawTo(p, r.pos), attack: !!h && dist(p, r.pos) < 1.9 }; }; };
  test('đứng đúng phía mà quất thì giữ được cái xác tới sáng', () => { for (const seed of SEEDS) { const r = new WardRitual(body, rngFrom(seed)); const seen = play(r, WARD_TIME + 1, bot(r)); expect(seen.at(-1)).toBe('success'); expect(seen.filter((x) => x === 'headBack')).toHaveLength(WARD_NEED); } });
  test('đứng một chỗ quất hoài, hoặc bỏ mặc, thì nó lọt về', () => {
    for (const seed of SEEDS) { const r = new WardRitual(body, rngFrom(seed)); expect(play(r, WARD_TIME + 1, () => ({ player: { x: 0, z: -6.4 }, facing: 0, attack: true })).at(-1)).toBe('fail'); expect(play(new WardRitual(body, rngFrom(seed)), WARD_TIME + 1, () => ({})).at(-1)).toBe('fail'); }
  });
});

describe('con heo lén nhìn người', () => {
  const pigs = Array.from({ length: 9 }, (_, i) => ({ x: ((i % 3) - 1) * 3.2, z: -5 - Math.floor(i / 3) * 2.6 }));
  test('nhìn thẳng thì con nào cũng cúi ăn; quay lưng lại thì con khai trí mới ngẩng lên', () => {
    const r = new PeekRitual(pigs, rngFrom(4)); expect(r.pigs.filter((g) => g.guilty)).toHaveLength(GUILTY); const me = { x: 0, z: 0 };
    play(r, 1.5, () => ({ player: me, facing: Math.PI })); expect(r.pigs.every((g) => g.up < 0.2)).toBe(true);
    play(r, 1.5, () => ({ player: me, facing: 0 })); expect(r.pigs.every((g) => (g.up > 0.8) === g.guilty)).toBe(true);
  });
  const hunt = (r: PeekRitual, pick: (r: PeekRitual) => number) => { let p = { x: 0, z: 0 }; let t = 0; let target = -1; return (): In => { t += DT; if (t < 1.4) return { player: p, facing: 0 }; if (target < 0 || r.pigs[target]!.sealed || r.pigs[target]!.fled) target = pick(r); if (target < 0) return { player: p, facing: 0 }; const g = r.pigs[target]!; p = walk(p, g.at, 1.1, 4); return { player: p, facing: yawTo(p, g.at), interact: true }; }; };
  test('dán đúng ba con thì xong', () => { for (const seed of SEEDS) { const r = new PeekRitual(pigs, rngFrom(seed)); const seen = play(r, PEEK_TIME + 1, hunt(r, (q) => q.pigs.findIndex((g) => g.guilty && !g.sealed))); expect(seen.at(-1)).toBe('success'); expect(PEEK_TIME - r.timeLeft).toBeLessThan(45); } });
  test('dán nhầm ba con, hoặc đứng nhìn, thì hỏng', () => { for (const seed of SEEDS) { const r = new PeekRitual(pigs, rngFrom(seed)); expect(play(r, PEEK_TIME + 1, hunt(r, (q) => q.pigs.findIndex((g) => !g.guilty && !g.fled))).at(-1)).toBe('fail'); } expect(play(new PeekRitual(pigs, rngFrom(1)), PEEK_TIME + 1, () => ({})).at(-1)).toBe('fail'); });
  test('đứng giữa hai con thì dán con mình đang quay mặt vào, không phải con gần hơn chút đỉnh', () => {
    const r = new PeekRitual([{ x: 0, z: 1 }, { x: 0, z: -1.3 }, { x: 5, z: 5 }], () => 0.5);
    expect(r.near(ZERO, 0)).toBe(0); expect(r.near(ZERO, Math.PI)).toBe(1); expect(r.near({ x: 0, z: 9 }, 0)).toBe(-1);
    for (const g of r.pigs) g.guilty = g === r.pigs[1];
    for (let k = 0; k < 90; k++) r.step(1 / 60, { player: ZERO, facing: Math.PI, interact: true });
    expect(r.pigs[1]!.sealed).toBe(true); expect(r.lives).toBe(3);
  });
});

describe('người gõ ba, quỷ gõ bốn', () => {
  const doors = [{ x: 0, z: -2 }, { x: -4, z: -6 }, { x: 4, z: -6 }];
  const bot = (answer: (n: number) => 'interact' | 'attack') => (r: KnockRitual) => { let p = { x: 0, z: -5 }; return (): In => { const c = r.call; if (!c) return { player: p }; p = walk(p, r.doors[c.door]!, 0.8, 5); return r.rung && dist(p, r.doors[c.door]!) < 1.2 ? { player: p, [answer(c.heard)]: true } : { player: p }; }; };
  test('nghe đủ tiếng rồi ba thì mở, bốn thì chèn: qua được đêm', () => { for (const seed of SEEDS) { const r = new KnockRitual(doors, rngFrom(seed)); const seen = play(r, KNOCK_TIME + 1, bot((n) => (n === 3 ? 'interact' : 'attack'))(r)); expect(seen.at(-1)).toBe('success'); expect(r.count).toBe(KNOCKS_NEED); } });
  test('ai gõ cũng mở, ai gõ cũng chèn, hay ngồi im, đều hỏng', () => {
    for (const seed of SEEDS) for (const k of ['interact', 'attack'] as const) { const r = new KnockRitual(doors, rngFrom(seed)); expect(play(r, KNOCK_TIME + 1, bot(() => k)(r)).at(-1)).toBe('fail'); }
    expect(play(new KnockRitual(doors, rngFrom(5)), KNOCK_TIME + 1, () => ({})).at(-1)).toBe('fail');
  });
  test('vụ nào cũng có cả người lẫn quỷ', () => { for (const seed of SEEDS) { const r = new KnockRitual(doors, rngFrom(seed)); expect(r.plan.filter((n) => n === 3).length).toBeGreaterThanOrEqual(3); expect(r.plan.filter((n) => n === 4).length).toBeGreaterThanOrEqual(3); } });
});

const IDS = [51, 52, 53, 54] as const;
const KEYS = { 51: 'dui-trong', 52: 'gai-bo-ket', 53: 'bua-dinh-than', 54: 'den-cong-duc' } as const;
const PRIZES = { 51: 'trong-chan-voi', 52: 'hong-ngoc-tim', 53: 'da-heo-tinh', 54: 'dao-mo-heo' } as const;
const WORDS = { 51: 'đứng im', 52: 'cọc gai', 53: 'dội vách', 54: 'quầng đèn' } as const;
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
  expect(hint(51, { drum: 'still' })).toContain('Đứng im');
  expect(hint(51, { drum: 'move' })).toContain('chạy');
  expect(hint(52, { snag: true })).toContain('cọc gai');
  expect(hint(53, { bounce: true })).toContain('vệt');
  expect(hint(54, { hex: true })).toContain('đèn');
  expect(hint(51, { ritual: 'drumHear' })).toContain('ngược');
  expect(hint(51, { ritual: 'drumPlay' })).toContain('[attack]');
  expect(hint(51, { ritual: 'drumPlay' })).toContain('[interact]');
  expect(hint(52, { ritual: 'wardHit' })).toContain('[attack]');
  expect(hint(52, { ritual: 'wardMove' })).toContain('xác');
  expect(hint(53, { ritual: 'peekTurn' })).toContain('lưng');
  expect(hint(53, { ritual: 'peekSeal' })).toContain('[interact]');
  expect(hint(54, { ritual: 'knockGo' })).toContain('cửa');
  expect(hint(54, { ritual: 'knockListen' })).toContain('đếm');
  expect(hint(54, { ritual: 'knockAnswer' })).toContain('[interact]');
  expect(hint(54, { ritual: 'knockAnswer' })).toContain('[attack]');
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
      ...(id === 51 ? { drum: true } : id === 52 ? { ward: { body: c } } : id === 53 ? { peek: { pigs: [...four, ...four, c] } } : { knock: { doors: four.slice(0, 3) } }),
    });
    f.combat.satKhi = 1;
    const input: FightInput = { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false, capture: true, interact: false };
    expect(f.step(DT, input).map((e) => e.type)).toContain('ritualStart');
    expect(!!(id === 51 ? f.drum : id === 52 ? f.ward : id === 53 ? f.peek : f.knock)).toBe(true);
    for (let t = 0; t < 120 && f.phase === 'ritual'; t += DT) f.step(DT, { ...input, capture: false });
    expect(f.phase).toBe('combat'); expect(f.combat.satKhi).toBeGreaterThan(1);
  });
});
test('không con nào trâu hơn một trận bình thường của phần này', () => { for (const id of IDS) expect(ENEMIES[caseById(id).enemy!].satKhi).toBeLessThanOrEqual(1300); });
