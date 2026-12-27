import { describe, expect, test } from 'vitest';
import { CombatSim, type CombatConfig, type CombatEvent, type CombatInput } from '../src/core/combat';
import { statsAt } from '../src/core/stats';
import { QUY_DA_ANH } from '../src/data/enemies';

const DT = 1 / 60;
const idle: CombatInput = { playerPos: { x: 0, z: 0 }, facing: 0, attack: false, dodge: false };

function make(over: Partial<CombatConfig> = {}) {
  return new CombatSim({
    stats: statsAt(1), max: statsAt(1), enemy: QUY_DA_ANH, enemyPos: { x: 0, z: 1.5 },
    difficulty: 'thuong', angry: false, count: () => 9, rng: () => 0.5, ...over,
  });
}
function run(sim: CombatSim, seconds: number, input: Partial<CombatInput> | (() => Partial<CombatInput>) = {}) {
  const out: CombatEvent[] = [];
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    out.push(...sim.step(DT, { ...idle, ...(typeof input === 'function' ? input() : input) }));
  }
  return out;
}
/** Chạy tới khi sự kiện xuất hiện, tối đa 20 giây. */
function until(sim: CombatSim, type: CombatEvent['type'], input: Partial<CombatInput> = {}) {
  for (let i = 0; i < 20 / DT; i++) {
    const e = sim.step(DT, { ...idle, ...input }).find((x) => x.type === type);
    if (e) return e;
  }
  throw new Error(`không thấy ${type}`);
}
const of = <T extends CombatEvent['type']>(es: CombatEvent[], t: T) =>
  es.filter((e): e is Extract<CombatEvent, { type: T }> => e.type === t);

describe('roi liễu', () => {
  const calm = { ...QUY_DA_ANH, attacks: [] };
  const whip = (sim: CombatSim) => of(sim.step(DT, { ...idle, attack: true }), 'enemyHit')[0]!;
  test('khắc oán hồn, tầm 2,6 m', () => {
    expect(whip(make())).toMatchObject({ amount: 6, factor: 1.5, source: 'roi-lieu' });
    expect(whip(make({ enemyPos: { x: 0, z: 2.5 } }))).toBeDefined();
    expect(whip(make({ enemyPos: { x: 0, z: 2.7 } }))).toBeUndefined();
  });
  test('đang bị trấn quỷ thì đánh gấp đôi, hết trấn thì thôi', () => {
    const sim = make({ enemy: calm });
    sim.step(DT, { ...idle, talisman: 'tran-quy' });
    expect(whip(sim).amount).toBe(12);
    run(sim, 3.1);
    expect(whip(sim).amount).toBe(6);
  });
  test('nến trắng làm nó hở sườn 4 giây, gạo nếp thì không', () => {
    const sim = make({ enemy: calm });
    sim.step(DT, { ...idle, item: 'gao-nep' });
    run(sim, 0.6);
    expect(sim.exposed).toBe(0);
    sim.step(DT, { ...idle, item: 'nen-trang' });
    run(sim, 0.9);
    expect(sim.exposed).toBeGreaterThan(3.8);
    expect(whip(sim).amount).toBe(12);
  });
  test('ở sau lưng không trúng', () => {
    expect(of(make().step(DT, { ...idle, facing: Math.PI, attack: true }), 'enemyHit')).toEqual([]);
  });
  test('giữ phím thì 0,6 giây một đòn', () => {
    expect(of(run(make({ stats: { ...statsAt(1), duongKhi: 9999 } }), 1.75, { attack: true }), 'enemyHit')).toHaveLength(3);
  });
});

test('nến trắng gây 52.5 và factor 1.5 với oán hồn', () => {
  const sim = make({ enemyPos: { x: 0, z: 9 } });
  const es = [...sim.step(DT, { ...idle, item: 'nen-trang' }), ...run(sim, 0.9)];
  expect(of(es, 'enemyHit')[0]).toMatchObject({ amount: 52.5, factor: 1.5 });
  expect(of(es, 'itemUsed')).toEqual([{ type: 'itemUsed', id: 'nen-trang' }]);
});

test('hồi khí đan không vượt pháp lực tối đa', () => {
  const sim = make({ enemyPos: { x: 0, z: 30 }, stats: { ...statsAt(1), phapLuc: 70 } });
  sim.step(DT, { ...idle, item: 'hoi-khi-dan' });
  run(sim, 1.1);
  expect(sim.stats.phapLuc).toBe(100);
});

describe('né', () => {
  test('đúng lúc báo trước kết thúc: dodged, không mất dương khí', () => {
    const sim = make();
    const t = until(sim, 'telegraph') as Extract<CombatEvent, { type: 'telegraph' }>;
    run(sim, t.seconds - 0.1);
    const es = [...sim.step(DT, { ...idle, dodge: true }), ...run(sim, 0.2)];
    expect(of(es, 'dodged')).toHaveLength(1);
    expect(sim.stats.duongKhi).toBe(100);
  });
  test('lần hai sau 0,9 s không có tác dụng, sau 1,0 s thì có', () => {
    const sim = make({ enemyPos: { x: 0, z: 30 } });
    sim.step(DT, { ...idle, dodge: true });
    expect(sim.dodging).toBe(true);
    run(sim, 0.9);
    sim.step(DT, { ...idle, dodge: true });
    expect(sim.dodging).toBe(false);
    run(sim, 0.12);
    sim.step(DT, { ...idle, dodge: true });
    expect(sim.dodging).toBe(true);
  });
});

test('trúng đòn khi dùng vật phẩm: interrupted, không có itemUsed', () => {
  const sim = make();
  const t = until(sim, 'telegraph') as Extract<CombatEvent, { type: 'telegraph' }>;
  run(sim, t.seconds - 0.2);
  const es = [...sim.step(DT, { ...idle, item: 'nen-trang' }), ...run(sim, 0.7)];
  expect(of(es, 'interrupted')).toHaveLength(1);
  expect(of(es, 'itemUsed')).toEqual([]);
});

test('ra khỏi tầm trước khi báo đòn kết thúc thì không trúng', () => {
  const sim = make();
  until(sim, 'telegraph');
  expect(of(run(sim, 1.3, { playerPos: { x: 0, z: -20 } }), 'playerHit')).toEqual([]);
});

test('trấn quỷ: 3 s địch không di chuyển, không báo đòn', () => {
  const sim = make({ enemyPos: { x: 0, z: 9.5 } });
  sim.step(DT, { ...idle, talisman: 'tran-quy' });
  const before = { ...sim.enemyPos };
  expect(of(run(sim, 2.9), 'telegraph')).toEqual([]);
  expect(sim.enemyPos).toEqual(before);
  run(sim, 1);
  expect(sim.enemyPos).not.toEqual(before);
});

test('hộ thân chặn đúng một đòn', () => {
  const sim = make();
  sim.step(DT, { ...idle, talisman: 'ho-than' });
  until(sim, 'blocked');
  expect(sim.stats).toMatchObject({ duongKhi: 100, tamTri: 50 });
  until(sim, 'playerHit');
});

describe('từ chối', () => {
  test('hết pháp lực, dương khí thấp: không mất bùa', () => {
    const sim = make({ stats: { duongKhi: 10, phapLuc: 0, tamTri: 50 } });
    const es = sim.step(DT, { ...idle, talisman: 'tran-quy' });
    expect(of(es, 'refused')).toHaveLength(1);
    expect(of(es, 'talismanUsed')).toEqual([]);
  });
  test('hết bùa hoặc vật phẩm, bùa bị khóa, bùa dẫn lộ', () => {
    const sim = make({ count: () => 0 });
    expect(of(sim.step(DT, { ...idle, talisman: 'tru-ta' }), 'refused')).toHaveLength(1);
    expect(of(sim.step(DT, { ...idle, item: 'gao-nep' }), 'refused')).toHaveLength(1);
    expect(of(make().step(DT, { ...idle, talisman: 'loi' }), 'refused')).toHaveLength(1);
    expect(of(make().step(DT, { ...idle, talisman: 'dan-lo' }), 'refused')).toHaveLength(1);
  });
  test('bùa trừ tà ngoài 10 m: không mất bùa', () => {
    const es = make({ enemyPos: { x: 0, z: 12 } }).step(DT, { ...idle, talisman: 'tru-ta' });
    expect(of(es, 'refused')).toHaveLength(1);
    expect(of(es, 'talismanUsed')).toEqual([]);
  });
  test('tà vật đang hồi chiêu', () => {
    const sim = make({ enemyPos: { x: 0, z: 30 } });
    expect(of(sim.step(DT, { ...idle, relic: 'day-chuyen-xuong' }), 'relicUsed')).toHaveLength(1);
    expect(of(sim.step(DT, { ...idle, relic: 'day-chuyen-xuong' }), 'refused')).toHaveLength(1);
  });
});

describe('tà vật nổi giận', () => {
  test('sát khí 750, vuốt bóng trừ 10', () => {
    const sim = make({ angry: true });
    expect(sim.satKhiMax).toBe(750);
    const only = make({ angry: true, enemy: { ...QUY_DA_ANH, attacks: [QUY_DA_ANH.attacks[0]!] } });
    until(only, 'playerHit');
    expect(only.stats.duongKhi).toBe(90);
  });
  test('hết giận khi còn 375/750 thì thành 300/600', () => {
    const sim = make({ angry: true, enemyPos: { x: 0, z: 9 }, enemy: { ...QUY_DA_ANH, satKhi: 40, speed: 0 } });
    sim.step(DT, { ...idle, talisman: 'tru-ta' }); // 50 − 30 = 20
    sim.setAngry(false);
    expect(sim.satKhiMax).toBe(40);
    expect(sim.satKhi).toBeCloseTo(16);
  });
});

test('restoreSatKhi cộng theo tỉ lệ, không vượt tối đa', () => {
  const sim = make({ enemyPos: { x: 0, z: 9 }, enemy: { ...QUY_DA_ANH, speed: 0 } });
  sim.step(DT, { ...idle, talisman: 'tru-ta' });
  expect(sim.satKhi).toBe(570);
  sim.restoreSatKhi(0.4);
  expect(sim.satKhi).toBe(600);
});

test('sát khí không dưới 1 dù đánh tiếp', () => {
  const sim = make({ enemyPos: { x: 0, z: 9 }, enemy: { ...QUY_DA_ANH, satKhi: 20 } });
  sim.step(DT, { ...idle, talisman: 'tru-ta' });
  sim.step(DT, { ...idle, talisman: 'tru-ta' });
  expect(sim.satKhi).toBe(1);
});

test('phản phệ đầy: mất tổng 20 dương khí rồi về 0', () => {
  const sim = make({ enemyPos: { x: 0, z: 30 }, relicCooldownScale: 0 });
  const es = run(sim, 4 * DT, { relic: 'day-chuyen-xuong' });
  expect(of(es, 'backlashStart')).toHaveLength(1);
  expect(of(run(sim, 5.1), 'backlashEnd')).toHaveLength(1);
  expect(sim.stats.duongKhi).toBeCloseTo(80, 0);
  expect(sim.backlash).toBe(0);
});

test('độ khó đổi sát thương và thời gian báo trước', () => {
  const only = { ...QUY_DA_ANH, attacks: [QUY_DA_ANH.attacks[0]!] };
  const hard = make({ difficulty: 'kho', enemy: only });
  expect(until(hard, 'telegraph')).toMatchObject({ seconds: 0.6 * 0.85 });
  until(hard, 'playerHit');
  expect(hard.stats.duongKhi).toBeCloseTo(100 - 8 * 1.3);
});

test('tâm trí về 0 thì mất 2 dương khí mỗi giây', () => {
  const sim = make({ enemyPos: { x: 0, z: 40 }, stats: { ...statsAt(1), tamTri: 0 } });
  run(sim, 2);
  expect(sim.stats.duongKhi).toBeCloseTo(96, 0);
});

test('playerDown chỉ phát một lần, sau đó sim dừng', () => {
  const sim = make({ stats: { duongKhi: 5, phapLuc: 0, tamTri: 50 } });
  expect(of(run(sim, 30), 'playerDown')).toHaveLength(1);
  expect(sim.stats.duongKhi).toBe(0);
});

test('nhịp trận: bot xuống dưới 20% sát khí sau 45–180 giây', () => {
  const sim = make({ stats: { ...statsAt(1), duongKhi: 1e6 }, enemyPos: { x: 0, z: 8 } });
  let t = 0;
  let cast = 5;
  while (sim.satKhi / sim.satKhiMax >= 0.2 && t < 400) {
    const near = Math.floor(t) % 2 === 0;
    const talisman = cast > 0 && Math.floor(t / 5) > 5 - cast ? 'tru-ta' as const : undefined;
    if (talisman) cast--;
    const e = sim.enemyPos;
    sim.step(DT, { ...idle, playerPos: { x: e.x, z: e.z - 1.5 }, attack: near, talisman });
    t += DT;
  }
  console.info(`nhịp trận bot: ${t.toFixed(0)} giây`);
  expect(t).toBeGreaterThan(45);
  expect(t).toBeLessThan(180);
});
