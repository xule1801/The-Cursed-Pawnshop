import { describe, expect, test } from 'vitest';
import { CombatSim, DIVE_WINDOW, PILL_FUSE, VIPER_LENGTH, type CombatConfig, type CombatEvent, type CombatInput } from '../src/core/combat';
import { FACES_NEED, FACES_TIME, FacesRitual, SMILE } from '../src/core/facesRitual';
import { LAMP_NEED, LAMP_TIME, LampRitual } from '../src/core/lampRitual';
import { SNARE_TIME, SNARES_NEED, SnareRitual } from '../src/core/snareRitual';
import { TOW_TIME, TowRitual } from '../src/core/towRitual';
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

describe('hỏa liệt đan: quất cho bật ngược về', () => {
  const make = () => wake(sim(one({ pills: 3, duongKhi: 16 }), { x: 0, z: 4 }, { arena: ARENA }));
  const face = (p: Vec2, q: Vec2) => Math.atan2(q.x - p.x, q.z - p.z);
  test('đan rơi xuống còn xì khói mới nổ; quất trúng từng viên thì lão trúng đan của mình, hở sườn', () => {
    const s = make(); let p = { ...ZERO };
    const seen = names(run(s, 9, () => { const q = s.pills?.list.find((x) => x.fly <= 0); if (!q) return { playerPos: { ...p } }; p = walk(p, q.at, 1, 5.5); return { playerPos: { ...p }, facing: face(p, q.at), attack: dist(p, q.at) < 1.6 }; }));
    expect(seen).toContain('pillOn'); expect(seen.filter((x) => x === 'pillBack')).toHaveLength(3); expect(seen).not.toContain('playerHit'); expect(seen).toContain('pillHeld'); expect(seen).toContain('opened'); expect(s.pills).toBeNull();
  });
  test('đứng ì thì bị nổ trúng; chạy khỏi thì không trúng nhưng lão cũng không hở', () => {
    const a = make(); const still = names(run(a, 9, () => ({}))); expect(still).toContain('pillBurst'); expect(still).toContain('playerHit'); expect(still).not.toContain('pillHeld');
    const b = make(); let p = { ...ZERO }; let k = 0; const seen = names(run(b, 9, () => { k += (5 / 4.5) * DT; p = { x: Math.sin(k) * 4.5, z: -Math.cos(k) * 4.5 }; return { playerPos: { ...p } }; })); expect(seen).not.toContain('playerHit'); expect(b.exposed).toBe(0);
  });
  test('có đủ thì giờ bước tới quất: hơn một giây từ lúc chạm đất', () => { expect(PILL_FUSE).toBeGreaterThan(1.1); });
  test('bị giữ choáng thì đan tan', () => { const s = make(); run(s, 1.4, () => ({})); expect(s.pills).not.toBeNull(); s.stun = 1; run(s, 0.1, () => ({})); expect(s.pills).toBeNull(); });
});

describe('tai khí hóa rắn: dụ nó tự cắn mình', () => {
  const make = () => wake(sim(one({ viper: 9, duongKhi: 14 }), { x: 0, z: 4 }, { arena: ARENA }));
  test('chạy vòng tròn nhỏ thì đầu nó đâm vào mình nó', () => {
    const s = make(); let k = 0; const seen = names(run(s, 11, () => { if (s.viper) k += (4.8 / 2.2) * DT; return { playerPos: { x: Math.sin(k) * 2.2, z: Math.cos(k) * 2.2 - 2.2 } }; }));
    expect(seen).toContain('viperOn'); expect(seen).toContain('viperBit'); expect(seen).toContain('opened'); expect(s.viper).toBeNull();
  });
  test('đứng ì thì bị cắn, hết giờ nó tan mà không hở', () => { const s = make(); const seen = names(run(s, 11, () => ({ playerPos: { x: 0, z: -3 } }))); expect(seen).toContain('playerHit'); expect(s.viper).toBeNull(); });
  test('mình rắn dài có hạn, nằm trong sân', () => { const s = make(); let k = 0; for (let i = 0; i < 500; i++) { k += DT; run(s, DT / 2, () => ({ playerPos: { x: 5 * Math.sin(k), z: 5 * Math.cos(k * 0.7) } })); if (s.viper) { expect(s.viper.trail.length * 0.25).toBeLessThanOrEqual(VIPER_LENGTH + 0.3); expect(Math.abs(s.viper.at.x)).toBeLessThanOrEqual(6); expect(Math.abs(s.viper.at.z)).toBeLessThanOrEqual(6); } } });
});

describe('bóng bay mặt cười: chỉ một quả khóc', () => {
  const make = () => wake(sim(one({ balloons: 7, duongKhi: 9, tamTri: 4 }), { x: 0, z: 4 }, { arena: ARENA }));
  const bot = (pick: (s: CombatSim) => number) => (s: CombatSim) => { let p = { ...ZERO }; return () => { const d = s.drift; const q = d?.list[pick(s)]; if (!q) return { playerPos: { ...p } }; p = walk(p, q.at, 1.3, 5); return { playerPos: { ...p }, facing: Math.atan2(q.at.x - p.x, q.at.z - p.z), attack: dist(p, q.at) < 1.6 }; }; };
  test('đúng một quả khóc, vây quanh người lúc hiện ra', () => { const s = make(); run(s, 1.1, () => ({})); expect(s.drift!.list).toHaveLength(7); expect(s.drift!.list.filter((q) => q.sad)).toHaveLength(1); });
  test('quất trúng quả khóc thì cả đám vỡ, nó hở sườn', () => { const s = make(); const seen = names(run(s, 8, bot((x) => x.drift!.list.findIndex((q) => q.sad))(s))); expect(seen).toContain('driftReal'); expect(seen).not.toContain('playerHit'); expect(seen).toContain('opened'); expect(s.drift).toBeNull(); });
  test('quất bừa vào mặt cười, hoặc đứng ì, thì dính', () => {
    const a = make(); expect(names(run(a, 8, bot((x) => x.drift!.list.findIndex((q) => !q.sad))(a)))).toContain('playerHit');
    const b = make(); const seen = names(run(b, 10, () => ({}))); expect(seen).toContain('playerHit'); expect(b.drift).toBeNull(); expect(seen).not.toContain('driftReal');
  });
});

describe('nó lặn dưới nước rồi vồ lên', () => {
  const make = () => wake(sim(one({ dive: 3, duongKhi: 18 }), { x: 0, z: 4 }, { arena: ARENA }));
  test('đợi mặt nó trồi lên mới quất thì đỡ được, trúng nhịp hai lần là nó hở sườn', () => {
    const s = make(); const seen = names(run(s, 14, () => ({ attack: s.dive?.phase === 'rise', facing: s.dive ? Math.atan2(s.dive.at.x, s.dive.at.z) : 0 })));
    expect(seen).toContain('diveOn'); expect(seen.filter((x) => x === 'diveParry')).toHaveLength(3); expect(seen).not.toContain('playerHit'); expect(seen).toContain('diveHeld'); expect(s.dive).toBeNull();
  });
  test('quất loạn lúc nó còn dưới nước thì hụt nhịp, vẫn bị vồ', () => { const s = make(); const seen = names(run(s, 14, () => ({ attack: !!s.dive }))); expect(seen).toContain('diveEarly'); expect(seen).toContain('playerHit'); expect(seen).not.toContain('diveHeld'); });
  test('đứng nhìn thì bị vồ ba lần, không hở', () => { const s = make(); const seen = names(run(s, 14, () => ({}))); expect(seen.filter((x) => x === 'playerHit').length).toBeGreaterThanOrEqual(2); expect(seen).toContain('diveOut'); expect(s.exposed).toBe(0); });
  test('lúc lặn thì roi không chạm tới nó; khoảng trồi lên đủ cho người phản ứng', () => { const s = make(); run(s, 1.2, () => ({})); expect(s.dive!.phase).toBe('prowl'); const before = s.satKhi; run(s, 0.1, () => ({ attack: true })); expect(s.satKhi).toBe(before); expect(DIVE_WINDOW).toBeGreaterThanOrEqual(0.45); });
});

describe('căng lưới bẫy lão đạo', () => {
  const nets = [{ x: -3.5, z: -7 }, { x: 3.5, z: -7 }, { x: -3.5, z: -3 }, { x: 3.5, z: -3 }];
  const make = () => new SnareRitual({ x: 0, z: -9 }, nets);
  const bot = (whip: boolean) => { let p = { x: 0, z: -2 }; let goal = -1; return (r: SnareRitual): In => {
    if (r.held > 0) { p = walk(p, r.foe.at, 1.8, 4.6); return { player: p, attack: whip && dist(p, r.foe.at) <= 2.4 }; }
    const armed = r.snares.findIndex((s) => s.armed > 0.5);
    if (armed >= 0) { const n = r.snares[armed]!.at; const f = r.foe.at; const d = dist(n, f) || 1; p = walk(p, { x: n.x + ((n.x - f.x) / d) * 1.5, z: n.z + ((n.z - f.z) / d) * 1.5 }, 0.05, 4.6); return { player: p }; }
    if (goal < 0 || r.snares[goal]!.pull === 0) goal = [0, 1, 2, 3].sort((a, b) => (dist(p, nets[a]!) - dist(r.foe.at, nets[a]!)) - (dist(p, nets[b]!) - dist(r.foe.at, nets[b]!)))[0]!;
    p = walk(p, nets[goal]!, 1.2, 4.6); return { player: p, interact: dist(p, nets[goal]!) <= 1.4 };
  }; };
  test('căng lưới, đứng sau lưới cho lão lao vào rồi quất: đủ bốn lần', () => { const r = make(); const seen = play(r, SNARE_TIME + 1, bot(true)); expect(seen.at(-1)).toBe('success'); expect(seen.filter((x) => x === 'snareStrike')).toHaveLength(SNARES_NEED); });
  test('sập lưới mà không quất thì lão xé ra; đứng ì thì bị đâm ba lần', () => { const seen = play(make(), SNARE_TIME + 1, bot(false)); expect(seen).toContain('snareTorn'); expect(seen.at(-1)).toBe('fail'); expect(play(make(), SNARE_TIME + 1, () => ({ player: { x: 0, z: -2 } })).at(-1)).toBe('fail'); });
  test('lưới căng sẵn một lúc rồi chùng lại', () => { const r = make(); play(r, 1, () => ({ player: nets[2]!, interact: true })); expect(r.snares[2]!.armed).toBeGreaterThan(5); });
});

describe('chín mặt nạ úp', () => {
  const stands = Array.from({ length: 9 }, (_, i) => ({ x: ((i % 3) - 1) * 3, z: -3 - Math.floor(i / 3) * 2.6 }));
  const go = (pick: (r: FacesRitual) => number) => { let p = { x: 0, z: -1 }; return (r: FacesRitual): In => { if (r.show > 0) return { player: p }; const i = pick(r); const f = r.faces[i]; if (!f) return { player: p }; p = walk(p, f.at, 0.8, 4.2); return { player: p, attack: r.near(p) === i }; }; };
  const smart = (r: FacesRitual) => { const o = r.open[0]; if (o !== undefined) return r.faces.findIndex((f, i) => i !== o && f.kind === r.faces[o]!.kind); return r.faces.findIndex((f) => !f.gone && f.kind !== SMILE); };
  test('chia đúng bốn cặp và một mặt cười, nguồn ngẫu nhiên nào cũng vậy', () => { for (const g of [...SEEDS.map(rngFrom), () => 0, () => 0.999999]) { const r = new FacesRitual(stands, g); expect(r.faces.map((f) => f.kind).sort()).toEqual([0, 0, 1, 1, 2, 2, 3, 3, SMILE]); } });
  test('nhớ chỗ thì lật đủ bốn cặp, không mất lượt nào', () => { for (const seed of SEEDS) { const r = new FacesRitual(stands, rngFrom(seed)); const seen = play(r, FACES_TIME + 1, go(smart)); expect(seen.at(-1)).toBe('success'); expect(seen.filter((x) => x === 'facePair')).toHaveLength(FACES_NEED); expect(r.lives).toBe(4); } });
  test('lật lần lượt không cần nhớ, hoặc đứng nhìn, thì hỏng', () => { let bad = 0; for (const seed of SEEDS) { if (play(new FacesRitual(stands, rngFrom(seed)), FACES_TIME + 1, go((r) => r.faces.findIndex((f) => !f.gone && !f.up))).at(-1) === 'fail') bad++; expect(play(new FacesRitual(stands, rngFrom(seed)), FACES_TIME + 1, () => ({})).at(-1)).toBe('fail'); } expect(bad).toBeGreaterThanOrEqual(SEEDS.length - 1); });
});

describe('dắt anh họ theo sợi chỉ đỏ', () => {
  const path = [{ x: 0, z: -9 }, { x: -4, z: -6.5 }, { x: 3.5, z: -4 }, { x: 0, z: 0 }];
  const bot = (guard: boolean) => { let p = { x: 0, z: -6 }; return (r: TowRitual): In => {
    const s = r.soul; const l = guard ? [...r.lures].sort((a, b) => dist(a.at, s) - dist(b.at, s))[0] : undefined;
    if (l && dist(l.at, s) < 3.2) { p = walk(p, l.at, 1.2, 4.6); return { player: p, attack: r.aim(p) >= 0, interact: true }; }
    p = walk(p, s, 1.2, 4.6); return { player: p, interact: true };
  }; };
  test('vừa kéo vừa đánh bóng bay thì ra tới ánh sáng', () => { for (const seed of SEEDS) { const seen = play(new TowRitual(path, rngFrom(seed)), TOW_TIME + 1, bot(true)); expect(seen.at(-1)).toBe('success'); expect(seen).toContain('towHalf'); } });
  test('chỉ kéo mà mặc bóng bay, hoặc đứng nhìn, thì hỏng', () => { for (const seed of SEEDS) { expect(play(new TowRitual(path, rngFrom(seed)), TOW_TIME + 1, bot(false)).at(-1)).toBe('fail'); expect(play(new TowRitual(path, rngFrom(seed)), TOW_TIME + 1, () => ({})).at(-1)).toBe('fail'); } });
  test('đứng xa thì chỉ chùng, không kéo được', () => { const r = new TowRitual(path, rngFrom(1)); play(r, 1, () => ({ player: { x: 0, z: 5 }, interact: true })); expect(r.gone).toBe(0); });
});

describe('soi đèn công đức tìm tấm da dưới nước', () => {
  const box = { minX: -4.5, maxX: 4.5, minZ: -9, maxZ: -1 };
  const bot = () => { let p = { x: 0, z: -5 }; let k = 0; let last = 0; return (r: LampRitual): In => { const h = r.heat(p); if (h < last - 1e-5) k += 1.9; last = h; p = walk(p, { x: Math.min(4.5, Math.max(-4.5, p.x + Math.sin(k) * 3)), z: Math.min(-1, Math.max(-9, p.z + Math.cos(k) * 3)) }, 0, 4.2); return { player: p, attack: r.on(p) }; }; };
  test('đi theo ngọn lửa, lửa xanh mới đâm: đủ năm nhát', () => { for (const seed of SEEDS) { const seen = play(new LampRitual(box, rngFrom(seed)), LAMP_TIME + 1, bot()); expect(seen.at(-1)).toBe('success'); expect(seen.filter((x) => x === 'lampStab')).toHaveLength(LAMP_NEED); expect(seen).not.toContain('lampMiss'); } });
  test('đâm mò, hoặc đứng nhìn, thì hỏng', () => { for (const seed of SEEDS) { expect(play(new LampRitual(box, rngFrom(seed)), LAMP_TIME + 1, () => ({ player: { x: 0, z: -5 }, attack: true })).at(-1)).toBe('fail'); expect(play(new LampRitual(box, rngFrom(seed)), LAMP_TIME + 1, () => ({})).at(-1)).toBe('fail'); } });
  test('đâm xong nó trốn sang chỗ khác, vẫn trong phòng; càng gần lửa càng cao', () => { for (const g of [...SEEDS.map(rngFrom), () => 0.5]) { const r = new LampRitual(box, g); const at = { ...r.hide }; r.step(DT, { player: at, attack: true }); expect(r.count).toBe(1); expect(dist(r.hide, at)).toBeGreaterThan(3); expect(r.hide.x).toBeGreaterThanOrEqual(box.minX); expect(r.hide.z).toBeLessThanOrEqual(box.maxZ); expect(r.heat(r.hide)).toBe(1); expect(r.heat(at)).toBeLessThan(0.9); } });
});

const IDS = [59, 60, 61, 62] as const;
const KEYS = { 59: 'luoi-bac', 60: 'tinh-ue-huong', 61: 'cuon-chi-do', 62: 'dao-dich-dung' } as const;
const PRIZES = { 59: 'hoa-phach', 60: 'mat-na-vang', 61: 'goi-gom', 62: 'mau-da-chi-duong' } as const;
const WORDS = { 59: 'hỏa liệt đan', 60: 'cắn vào mình nó', 61: 'mặt khóc', 62: 'trồi lên' } as const;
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
  expect(hint(59, { pills: true })).toContain('[attack]');
  expect(hint(60, { viper: true })).toContain('cắn');
  expect(hint(61, { drift: true })).toContain('khóc');
  expect(hint(62, { dive: 'under' })).toContain('Khoan');
  expect(hint(62, { dive: 'rise' })).toContain('[attack]');
  expect(hint(59, { ritual: 'snareSet' })).toContain('[interact]');
  expect(hint(59, { ritual: 'snareLure' })).toContain('lưới');
  expect(hint(59, { ritual: 'snareGo' })).toContain('dây');
  expect(hint(59, { ritual: 'snareWhip' })).toContain('[attack]');
  expect(hint(60, { ritual: 'facesShow' })).toContain('Nhớ');
  expect(hint(60, { ritual: 'facesPick' })).toContain('[attack]');
  expect(hint(60, { ritual: 'facesPair' })).toContain('giống');
  expect(hint(61, { ritual: 'towFar' })).toContain('anh họ');
  expect(hint(61, { ritual: 'towPull' })).toContain('[interact]');
  expect(hint(61, { ritual: 'towPop' })).toContain('[attack]');
  expect(hint(62, { ritual: 'lampSeek' })).toContain('lửa');
  expect(hint(62, { ritual: 'lampStab' })).toContain('[attack]');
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
      ...(id === 59 ? { snare: { from: c, nets: four } } : id === 60 ? { faces: { stands: [...four, ...four, c] } } : id === 61 ? { tow: { path: [c, four[0]!, four[3]!] } } : { lamp: { box: { minX: -4, maxX: 4, minZ: -8, maxZ: -1 } } }),
    });
    f.combat.satKhi = 1;
    const input: FightInput = { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false, capture: true, interact: false };
    expect(f.step(DT, input).map((e) => e.type)).toContain('ritualStart');
    expect(!!(id === 59 ? f.snare : id === 60 ? f.faces : id === 61 ? f.tow : f.lamp)).toBe(true);
    for (let t = 0; t < 120 && f.phase === 'ritual'; t += DT) f.step(DT, { ...input, capture: false });
    expect(f.phase).toBe('combat'); expect(f.combat.satKhi).toBeGreaterThan(1);
  });
});
test('không con nào trâu hơn một trận bình thường của phần này', () => { for (const id of IDS) expect(ENEMIES[caseById(id).enemy!].satKhi).toBeLessThanOrEqual(1300); });

test('sổ tay giữ hoa tên riêng trong tên món nghi thức', () => {
  expect(treatment(knownAt(62), 62).map((s) => JSON.stringify(s)).join(' ')).toContain('dao mổ của Dịch Dung Sư');
});
