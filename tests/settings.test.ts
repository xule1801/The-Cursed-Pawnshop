import { expect, test } from 'vitest';
import { DEFAULT_SETTINGS, loadSettings, rebind, saveSettings } from '../src/core/settings';
import { memoryStore, throwingStore } from './helpers';

test('phím trùng bị từ chối kèm hành động đang dùng', () => {
  expect(rebind(DEFAULT_SETTINGS, 'attack', 'KeyK')).toMatchObject({ ok: false, conflict: 'talisman' });
});

test('đổi phím hợp lệ rồi lấy lại phím cũ cho việc khác', () => {
  const a = rebind(DEFAULT_SETTINGS, 'attack', 'KeyL');
  expect(a.ok).toBe(true);
  expect(a.settings.bindings.attack).toBe('KeyL');
  expect(rebind(a.settings, 'talisman', 'KeyJ').ok).toBe(true);
});

test('Esc, Enter và phím mũi tên lên xuống được giữ riêng cho menu', () => {
  for (const code of ['Escape', 'Enter', 'ArrowUp', 'ArrowDown', '']) {
    expect(rebind(DEFAULT_SETTINGS, 'attack', code).ok).toBe(false);
  }
  expect(rebind(DEFAULT_SETTINGS, 'pause', 'KeyP').ok).toBe(false);
});

test('cài đặt hỏng hoặc bị cấm đọc thì trả mặc định', () => {
  expect(loadSettings(memoryStore({ 'tcd.settings.v1': '{x' }))).toEqual(DEFAULT_SETTINGS);
  expect(loadSettings(throwingStore)).toEqual(DEFAULT_SETTINGS);
  const odd = JSON.stringify({ volume: 9, quality: 'sieu', difficulty: 'kho', bindings: { attack: 5 } });
  expect(loadSettings(memoryStore({ 'tcd.settings.v1': odd }))).toEqual({ ...DEFAULT_SETTINGS, difficulty: 'kho' });
});

test('lưu và đọc lại', () => {
  const store = memoryStore();
  const s = { ...DEFAULT_SETTINGS, volume: 0.3, reduceFlash: true, seenWarning: true };
  saveSettings(store, s);
  expect(loadSettings(store)).toEqual(s);
});
