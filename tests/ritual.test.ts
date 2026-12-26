import { expect, test } from 'vitest';
import { ShadowRitual, type RitualEvent } from '../src/core/ritual';

const LAMPS = [{ x: 0, z: 0 }, { x: 5, z: 0 }, { x: 0, z: 5 }];
const DT = 1 / 60;
const at = (i: number, over = {}) => ({ playerPos: LAMPS[i]!, light: false, throwRice: false, rice: 3, ...over });
function wait(r: ShadowRitual, s: number, over = {}): RitualEvent[] {
  const out: RitualEvent[] = [];
  for (let i = 0; i < Math.round(s / DT); i++) out.push(...r.step(DT, at(0, over)));
  return out;
}
const types = (es: RitualEvent[]) => es.map((e) => e.type);

test('thắp rồi ném gạo đủ ba đèn: success một lần', () => {
  const r = new ShadowRitual(LAMPS);
  const es: RitualEvent[] = [];
  for (let i = 0; i < 3; i++) {
    es.push(...r.step(DT, at(i, { light: true })));
    es.push(...r.step(DT, at(i, { throwRice: true, rice: 3 - i })));
  }
  es.push(...wait(r, 1));
  expect(types(es)).toEqual([
    'lampLit', 'shadowSealed', 'lampLit', 'shadowSealed', 'lampLit', 'shadowSealed', 'success',
  ]);
});

test('để quá 5 giây: bóng thoát, đèn về off và thắp lại được', () => {
  const r = new ShadowRitual(LAMPS);
  r.step(DT, at(0, { light: true }));
  expect(types(wait(r, 5.1))).toEqual(['shadowEscaped']);
  expect(r.lamps[0]!.state).toBe('off');
  expect(types(r.step(DT, at(0, { light: true })))).toEqual(['lampLit']);
});

test('ném khi đèn chưa sáng hoặc đứng xa không có tác dụng', () => {
  const r = new ShadowRitual(LAMPS);
  expect(r.step(DT, at(0, { throwRice: true }))).toEqual([]);
  r.step(DT, at(0, { light: true }));
  expect(r.step(DT, at(1, { throwRice: true }))).toEqual([]);
});

test('hết 30 giây: fail một lần, sau đó im lặng', () => {
  const r = new ShadowRitual(LAMPS);
  expect(types(wait(r, 31))).toEqual(['fail']);
  expect(r.step(DT, at(0, { light: true }))).toEqual([]);
});

test('hết gạo khi chưa xong: fail', () => {
  const r = new ShadowRitual(LAMPS);
  expect(types(r.step(DT, at(0, { rice: 0 })))).toEqual(['fail']);
});
