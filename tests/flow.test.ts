import { expect, test } from 'vitest';
import { addClue } from '../src/core/investigation';
import { loadGame, saveGame } from '../src/core/save';
import { newGame, progressOf } from '../src/core/state';
import { caseById } from '../src/data/cases';
import { lanternOf, resolveFight } from '../src/game/flow';
import { memoryStore } from './helpers';

test('đèn vụ 1 đỏ lúc đầu, xám khi thiếu gạo, vàng khi xong; vụ 20 xám', () => {
  const s = newGame();
  expect(lanternOf(s, caseById(1))).toBe('do');
  expect(lanternOf({ ...s, items: { ...s.items, 'gao-nep': 2 } }, caseById(1))).toBe('xam');
  expect(lanternOf(resolveFight(s, 1, 'won').state, caseById(1))).toBe('vang');
  expect(lanternOf(s, caseById(20))).toBe('xam');
});

test('thắng: có thưởng trong trạng thái trước khi sang màn kết quả', () => {
  const r = resolveFight(newGame(), 1, 'won');
  expect(r.next).toBe('result');
  expect(r.state.relics).toEqual(['day-chuyen-xuong']);
});

test('tải lại ở màn kết quả rồi thắng lại: vẫn chỉ một tà vật, 100 tu vi', () => {
  const store = memoryStore();
  saveGame(store, resolveFight(newGame(), 1, 'won').state);
  const again = resolveFight(loadGame(store).state, 1, 'won').state;
  expect(again.relics).toEqual(['day-chuyen-xuong']);
  expect(again.tuVi).toBe(100);
});

test('thua: giữ manh mối, không thưởng', () => {
  const r = resolveFight(addClue(newGame(), 1, 'dau-got'), 1, 'lost');
  expect(r.next).toBe('shop');
  expect(progressOf(r.state, 1).clues).toEqual(['dau-got']);
  expect(r.state.money).toBe(5000);
  expect(r.state.relics).toEqual([]);
});
