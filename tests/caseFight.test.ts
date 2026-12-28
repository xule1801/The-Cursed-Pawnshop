import { expect, test } from 'vitest';
import { addClue, guess } from '../src/core/investigation';
import { newGame, progressOf, type GameState } from '../src/core/state';
import { statsAt } from '../src/core/stats';
import { CaseFight, type FightEvent, type FightInput } from '../src/game/caseFight';

const DT = 1 / 60;
const LAMPS = [{ x: -3, z: -5 }, { x: 3, z: -5 }, { x: -3, z: -1 }];
const FAR = { x: 0, z: 100 };
const base: FightInput = { playerPos: FAR, facing: 0, attack: false, dodge: false, capture: false, interact: false };

const ready = (): GameState =>
  guess(['bong-thua', 'dau-got', 'hop-trang-suc'].reduce((s, c) => addClue(s, 1, c), newGame()), 1, 'oan-hon').state;

function setup(start: GameState, stats = statsAt(1)) {
  const box = { state: start };
  const fight = new CaseFight(() => box.state, (s) => { box.state = s; }, {
    caseId: 1, stats, difficulty: 'thuong', lamps: LAMPS, enemyPos: { x: 0, z: 0 }, rng: () => 0.5,
  });
  return { box, fight };
}
const names = (es: FightEvent[]) => es.map((e) => e.type);
const weaken = (f: CaseFight) => { f.combat.satKhi = f.combat.satKhiMax * 0.1; };

test('F khi chưa đủ điều kiện: captureRefused kèm danh sách, vẫn ở combat', () => {
  const { fight } = setup(newGame());
  const es = fight.step(DT, { ...base, capture: true });
  expect(es).toContainEqual({ type: 'captureRefused', blockers: ['chua-nhan-dien', 'sat-khi-con-cao'] });
  expect(fight.phase).toBe('combat');
});

test('đủ điều kiện: thắp đèn, ném gạo ba lần thì thắng và trừ đúng 3 gạo', () => {
  const { box, fight } = setup(ready());
  weaken(fight);
  expect(names(fight.step(DT, { ...base, capture: true }))).toContain('ritualStart');
  expect(fight.phase).toBe('ritual');
  LAMPS.forEach((playerPos, i) => {
    fight.step(DT, { ...base, playerPos, interact: true });
    // Ném được bằng F hoặc bằng ô chứa gạo nếp.
    fight.step(DT, { ...base, playerPos, ...(i === 1 ? { item: 'gao-nep' as const } : { capture: true }) });
  });
  expect(fight.phase).toBe('won');
  expect(box.state.items['gao-nep']).toBe(2);
});

test('nghi thức thất bại: về combat, sát khí hồi thêm 40% (màn 1 nhịp nghi thức chậm hơn 0,7 lần)', () => {
  const { fight } = setup(ready());
  weaken(fight);
  fight.step(DT, { ...base, capture: true });
  for (let i = 0; i < 31 / 0.7 / DT && fight.phase === 'ritual'; i++) fight.step(DT, base);
  expect(fight.phase).toBe('combat');
  expect(fight.combat.satKhi).toBeCloseTo(150, 0);
});

test('mỗi vật phẩm và bùa dùng xong trừ đúng 1 trong GameState', () => {
  const { box, fight } = setup(ready());
  fight.step(DT, { ...base, playerPos: { x: 0, z: 9.5 }, talisman: 'tru-ta' });
  expect(box.state.talismans['tru-ta']).toBe(4);
  fight.step(DT, { ...base, item: 'nen-trang' });
  expect(box.state.items['nen-trang']).toBe(2);
  for (let i = 0; i < 60; i++) fight.step(DT, base);
  expect(box.state.items['nen-trang']).toBe(1);
});

test('nhận diện sai làm nó giận; nhận diện đúng giữa trận thì hết giận', () => {
  let s = ['bong-thua', 'dau-got', 'hop-trang-suc'].reduce((a, c) => addClue(a, 1, c), newGame());
  s = guess(s, 1, 'yeu').state;
  const { box, fight } = setup(s);
  expect(fight.combat.satKhiMax).toBe(375);
  box.state = guess(addClue(box.state, 1, 'bang-bien-nhan'), 1, 'oan-hon').state;
  fight.step(DT, base);
  expect(fight.combat.satKhiMax).toBe(300);
});

test('playerDown → lost, manh mối còn nguyên, các bước sau im lặng', () => {
  const { box, fight } = setup(ready(), { duongKhi: 1, phapLuc: 0, tamTri: 0 });
  for (let i = 0; i < 120; i++) fight.step(DT, base);
  expect(fight.phase).toBe('lost');
  expect(progressOf(box.state, 1).clues).toHaveLength(3);
  expect(fight.step(DT, { ...base, capture: true })).toEqual([]);
});
