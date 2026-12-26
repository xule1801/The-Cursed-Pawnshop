import { expect, test } from 'vitest';
import { AudioEngine } from '../src/audio/engine';
import { SFX_NAMES, tensionFor } from '../src/audio/themes';

test('độ căng theo khoảng cách', () => {
  expect([1, 2, 7, 12, 20].map(tensionFor)).toEqual([1, 1, 0.5, 0, 0]);
});

test('không có AudioContext thì mọi lệnh vẫn chạy êm', async () => {
  const a = new AudioEngine();
  await a.unlock();
  a.setTheme('dau-phap');
  SFX_NAMES.forEach((n) => a.sfx(n));
  a.setTension(1);
  a.setVolume(0.5);
  a.setPaused(true);
  a.setTheme('im-lang');
});
