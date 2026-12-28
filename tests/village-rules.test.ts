import { describe, expect, test } from 'vitest';
import { easeAt } from '../src/core/ramp';
import { addClue, captureBlockers, guess } from '../src/core/investigation';
import { treatment } from '../src/core/guide';
import { exportSave, importSave } from '../src/core/save';
import { rest, tire } from '../src/core/staff';
import { clearCase, newGame, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
import { CAUGHT_AFTER, Watch } from '../src/core/stealth';
import { HAND_COST, SUN_NEED, SUN_TIME, SunRitual } from '../src/core/sunRitual';
import { CaseFight, type FightInput } from '../src/game/caseFight';

const DT = 1 / 60;
const FAR = { x: 0, z: 100 };
const base: FightInput = { playerPos: FAR, facing: 0, attack: false, dodge: false, capture: false, interact: false };
const known = (): GameState => {
  const s = guess(['cay-chet', 'dong-tien', 'cua-so'].reduce((a, c) => addClue(a, 2, c), newGame()), 2, 'sat').state;
  return { ...s, items: { ...s.items, 'dau-an': 1, 'long-ga': 3 } };
};
function setup(start: GameState) {
  const box = { state: start };
  const fight = new CaseFight(() => box.state, (s) => { box.state = s; }, {
    caseId: 2, stats: statsAt(1), difficulty: 'thuong', lamps: [], sun: { center: { x: 0, z: 0 }, spread: { x: 2, z: 1.5 } },
    enemyPos: { x: 0, z: 0 }, rng: () => 0.5,
  });
  return { box, fight };
}

describe('dân làng đi tuần', () => {
  const route = [{ x: 0, z: 0 }, { x: 0, z: 10 }];
  const make = (blocked = false) => new Watch([{ route, speed: 1, wait: 0 }], () => blocked);
  const run = (w: Watch, p: { x: number; z: number }, running: boolean, seconds: number) => {
    let caught = false;
    for (let t = 0; t < seconds; t += DT) caught = w.step(DT, p, running) || caught;
    return caught;
  };
  test('đứng trước mặt quá lâu thì bị bắt, sớm hơn thì chưa', () => {
    expect(run(make(), { x: 0, z: 4 }, false, CAUGHT_AFTER * 0.8)).toBe(false);
    expect(run(make(), { x: 0, z: 4 }, false, CAUGHT_AFTER * 1.3)).toBe(true);
  });
  test('có tường che thì không thấy', () => expect(run(make(true), { x: 0, z: 4 }, true, 3)).toBe(false));
  test('đi khẽ sau lưng thì thoát, chạy thì lộ', () => {
    expect(run(make(), { x: 0, z: -2 }, false, 2)).toBe(false);
    expect(run(make(), { x: 0, z: -2 }, true, 2)).toBe(true);
  });
  test('không thấy ai thì đi hết tuyến rồi quay lại', () => {
    const w = make();
    run(w, FAR, false, 9);
    expect(w.people[0]!.pos.z).toBeGreaterThan(7);
    run(w, FAR, false, 9);
    expect(w.people[0]!.pos.z).toBeLessThan(6);
  });
});

describe('nghi thức phơi nắng', () => {
  const play = (move: (r: SunRitual) => { x: number; z: number }) => {
    const r = new SunRitual({ x: 0, z: 0 }, { x: 2, z: 1.5 });
    const names: string[] = [];
    for (let t = 0; t < SUN_TIME + 1; t += DT) names.push(...r.step(DT, move(r)).map((e) => e.type));
    return { r, names };
  };
  test('đứng ngoài nắng thì hết giờ là hỏng', () => expect(play(() => FAR).names.at(-1)).toBe('fail'));
  test('theo nắng và né tay thì xong', () => {
    const { names } = play((r) => (r.hand ? { x: r.hand.at.x + 1.1, z: r.hand.at.z } : r.sun));
    expect(names).toContain('success');
    expect(names).not.toContain('handHit');
  });
  test('bị tay chụp thì lùi tiến độ', () => {
    const r = new SunRitual({ x: 0, z: 0 }, { x: 0, z: 0 });
    let before = 0;
    for (let i = 0; i < 60 * 6; i++) {
      const p = r.progress;
      if (r.step(DT, { x: 0, z: 0 }).some((e) => e.type === 'handHit')) { before = p; break; }
    }
    expect(before).toBeGreaterThan(3);
    expect(r.progress).toBeCloseTo(before + DT - HAND_COST, 3);
    expect(r.progress).toBeLessThan(SUN_NEED);
  });
});

describe('vụ 2', () => {
  test('thiếu dầu ăn thì không thu phục được', () => {
    const s = known();
    expect(captureBlockers({ ...s, items: { ...s.items, 'dau-an': 0 } }, 2, 0.1)).toEqual(['thieu-mon']);
    expect(captureBlockers(s, 2, 0.1)).toEqual([]);
  });
  test('thu phục xong trừ đúng một dầu ăn; hỏng thì không mất', () => {
    const { box, fight } = setup(known());
    fight.combat.satKhi = fight.combat.satKhiMax * 0.1;
    fight.step(DT, { ...base, capture: true });
    expect(fight.phase).toBe('ritual');
    for (let t = 0; t < (SUN_TIME + 1) / easeAt(2).ritual && fight.phase === 'ritual'; t += DT) fight.step(DT, base);
    expect(fight.phase).toBe('combat');
    expect(box.state.items['dau-an']).toBe(1);
    fight.combat.satKhi = fight.combat.satKhiMax * 0.1;
    fight.step(DT, { ...base, capture: true });
    while (fight.phase === 'ritual') {
      const h = fight.sun!.hand;
      fight.step(DT, { ...base, playerPos: h ? { x: h.at.x + 1.1, z: h.at.z } : fight.sun!.sun });
    }
    expect(fight.phase).toBe('won');
    expect(box.state.items['dau-an']).toBe(0);
  });
  test('cách trị nêu lông gà, dầu ăn và nắng, không nêu gạo nếp', () => {
    const all = treatment(known(), 2).map((x) => `${x.title} ${x.text} ${x.have}`).join('\n').toLowerCase();
    for (const w of ['lông gà', 'dầu ăn', 'nắng', 'trấn quỷ']) expect(all).toContain(w);
    expect(all).not.toContain('gạo nếp');
  });
  test('cắn trúng thì nó hồi sát khí', () => {
    const { fight } = setup(known());
    fight.combat.satKhi = 300;
    const names: string[] = [];
    for (let t = 0; t < 9; t += DT) names.push(...fight.step(DT, { ...base, playerPos: { x: 0, z: 1.3 } }).map((e) => e.type));
    expect(names).toContain('fed');
    expect(fight.combat.satKhi).toBeGreaterThan(300);
  });
});

describe('Hổ Tử', () => {
  const hired = () => clearCase(known(), 2).state;
  test('gia nhập sau vụ 2, đủ thể lực', () => expect(hired().staff).toEqual({ 'ho-tu': 100 }));
  test('chắn đòn 5 giây, tốn 25 thể lực, phải chờ mới gọi lại được', () => {
    const { box, fight } = setup(hired());
    expect(fight.callStaff('ho-tu', { x: 0, z: 1 }).type).toBe('staffCalled');
    expect(box.state.staff['ho-tu']).toBe(75);
    expect(fight.callStaff('ho-tu', { x: 0, z: 1 }).type).toBe('refused');
    const names: string[] = [];
    const hp = fight.combat.stats.duongKhi;
    for (let t = 0; t < 4.9; t += DT) names.push(...fight.step(DT, { ...base, playerPos: { x: 0, z: 1.3 } }).map((e) => e.type));
    expect(names).toContain('guarded');
    expect(names).not.toContain('playerHit');
    expect(fight.combat.stats.duongKhi).toBe(hp);
    for (let t = 0; t < 1; t += DT) fight.step(DT, base);
    expect(fight.combat.guard).toBeNull();
  });
  test('kiệt sức thì không gọi được, qua đêm hồi lại', () => {
    let s = tire(hired(), 'ho-tu', 80);
    expect(setup(s).fight.callStaff('ho-tu', FAR).type).toBe('refused');
    s = rest(s);
    expect(s.staff['ho-tu']).toBe(45);
    expect(setup(s).fight.callStaff('ho-tu', FAR).type).toBe('staffCalled');
  });
});

test('bản lưu cũ chưa có món mới vẫn đọc được, giữ nguyên tiến trình', () => {
  const s = clearCase(newGame(), 1).state;
  const old = JSON.parse(exportSave(s));
  delete old.staff; delete old.seen; delete old.items['long-ga']; delete old.items['dau-an'];
  expect(importSave(JSON.stringify(old))).toEqual(s);
  expect(importSave(JSON.stringify({ ...old, staff: { 'nguoi-la': 5 } }))).toBeNull();
});
