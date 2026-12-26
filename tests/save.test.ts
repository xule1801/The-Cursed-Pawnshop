import { expect, test } from 'vitest';
import { exportSave, importSave, loadGame, saveGame } from '../src/core/save';
import { clearCase, newGame } from '../src/core/state';
import { memoryStore, throwingStore } from './helpers';

test('lưu và đọc lại y nguyên', () => {
  const store = memoryStore();
  const s = clearCase(newGame(), 1).state;
  expect(saveGame(store, s)).toBe(true);
  const r = loadGame(store);
  expect(r.status).toBe('ok');
  expect(r.state).toEqual(s);
});

test('chưa có bản lưu', () => {
  expect(loadGame(memoryStore())).toEqual({ status: 'empty', state: newGame() });
});

test('dữ liệu hỏng: chơi mới nhưng giữ bản cũ', () => {
  const store = memoryStore({ 'tcd.save.v1': '{hỏng' });
  const r = loadGame(store);
  expect(r.status).toBe('corrupt');
  expect(r.state).toEqual(newGame());
  expect(store.getItem('tcd.save.corrupt')).toBe('{hỏng');
});

test('JSON hợp lệ nhưng sai kiểu cũng là hỏng', () => {
  const good = newGame();
  const bads: unknown[] = [
    { version: 1, money: 'nhiều' },
    null,
    [],
    { ...good, money: -5 },
    { ...good, items: { 'gao-nep': 'x' } },
    { ...good, relics: ['la-hoac'] },
    { ...good, relics: ['day-chuyen-xuong', 'day-chuyen-xuong'] },
    { ...good, loadout: { relics: [null], items: [] } },
    { ...good, cases: { 1: { clues: 'a' } } },
  ];
  for (const b of bads) {
    expect(loadGame(memoryStore({ 'tcd.save.v1': JSON.stringify(b) })).status).toBe('corrupt');
  }
});

test('trình duyệt cấm lưu: không ném lỗi', () => {
  expect(saveGame(throwingStore, newGame())).toBe(false);
  expect(loadGame(throwingStore).status).toBe('unavailable');
});

test('xuất rồi nhập; tệp lạ trả null', () => {
  const s = clearCase(newGame(), 1).state;
  expect(importSave(exportSave(s))).toEqual(s);
  expect(importSave('abc')).toBeNull();
});
