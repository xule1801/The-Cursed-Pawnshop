import { expect, test } from 'vitest';
import { addClue, canGuess, captureBlockers, guess } from '../src/core/investigation';
import { newGame, progressOf, type GameState } from '../src/core/state';

const IDS = ['bong-thua', 'dau-got', 'hop-trang-suc', 'bang-bien-nhan', 'guong-phu-vai'];
const withClues = (n: number): GameState => IDS.slice(0, n).reduce((s, id) => addClue(s, 1, id), newGame());
const identified = () => guess(withClues(3), 1, 'oan-hon').state;

test('dưới 3 manh mối chưa được đoán', () => {
  expect(canGuess(withClues(2), 1).ok).toBe(false);
  expect(canGuess(withClues(3), 1).ok).toBe(true);
  expect(guess(withClues(2), 1, 'oan-hon').correct).toBe(false);
  expect(progressOf(guess(withClues(2), 1, 'oan-hon').state, 1).identified).toBe(false);
});

test('đoán sai: phải có manh mối mới mới đoán tiếp', () => {
  const r = guess(withClues(3), 1, 'yeu');
  expect(r.correct).toBe(false);
  expect(progressOf(r.state, 1).wrong).toBe(true);
  expect(canGuess(r.state, 1).ok).toBe(false);
  expect(canGuess(addClue(r.state, 1, IDS[3]!), 1).ok).toBe(true);
});

test('đủ 5 manh mối thì đoán sai bao nhiêu lần cũng đoán lại được', () => {
  let s = withClues(5);
  for (let i = 0; i < 4; i++) s = guess(s, 1, 'thi').state;
  expect(canGuess(s, 1).ok).toBe(true);
});

test('đoán đúng xóa cờ wrong và đặt identified', () => {
  const s = guess(addClue(guess(withClues(3), 1, 'yeu').state, 1, IDS[3]!), 1, 'oan-hon');
  expect(s.correct).toBe(true);
  expect(progressOf(s.state, 1)).toMatchObject({ identified: true, wrong: false });
  expect(canGuess(s.state, 1).ok).toBe(false);
});

test('nhặt trùng hoặc manh mối lạ không tăng số đếm', () => {
  const s = addClue(addClue(withClues(1), 1, 'bong-thua'), 1, 'khong-co');
  expect(progressOf(s, 1).clues).toEqual(['bong-thua']);
});

test('điều kiện thu phục', () => {
  const s = newGame();
  expect(captureBlockers({ ...s, items: { ...s.items, 'gao-nep': 2 } }, 1, 0.5))
    .toEqual(['chua-nhan-dien', 'thieu-gao-nep', 'sat-khi-con-cao']);
  expect(captureBlockers(identified(), 1, 0.19)).toEqual([]);
  expect(captureBlockers(identified(), 1, 0.2)).toEqual(['sat-khi-con-cao']);
  expect(captureBlockers(newGame(), 20, 0.1)).toContain('thieu-cap');
});
