import { beforeEach, describe, expect, test } from 'vitest';
import { moveCircle } from '../src/engine/collision';
import { Input } from '../src/engine/input';
import { FixedLoop } from '../src/engine/loop';

function key(type: string, init: { code: string; key?: string; repeat?: boolean }): Event {
  return Object.assign(new Event(type, { cancelable: true }), { key: '', repeat: false, ...init });
}

describe('Input', () => {
  let target: EventTarget;
  let input: Input;
  beforeEach(() => { target = new EventTarget(); input = new Input(); input.attach(target); });
  const down = (code: string, k = '', repeat = false) => target.dispatchEvent(key('keydown', { code, key: k, repeat }));

  test('Unikey: dùng code, không dùng key', () => {
    down('KeyW', 'ư');
    expect(input.held('up')).toBe(true);
  });
  test('Backspace và code rỗng do bộ gõ chèn không ảnh hưởng phím đang giữ', () => {
    down('KeyD');
    down('Backspace');
    down('', 'đ');
    target.dispatchEvent(key('keyup', { code: '', key: 'đ' }));
    target.dispatchEvent(key('keyup', { code: 'Backspace' }));
    expect(input.held('right')).toBe(true);
  });
  test('blur nhả mọi phím', () => {
    down('KeyW');
    target.dispatchEvent(new Event('blur'));
    expect(input.held('up')).toBe(false);
  });
  test('giữ phím không tạo pressed lặp lại', () => {
    down('KeyE');
    expect(input.pressed('interact')).toBe(true);
    input.endFrame();
    down('KeyE', '', true);
    expect(input.pressed('interact')).toBe(false);
    expect(input.held('interact')).toBe(true);
  });
  test('nhấn nhả nhanh trong một khung vẫn được ghi nhận', () => {
    down('KeyJ');
    target.dispatchEvent(key('keyup', { code: 'KeyJ' }));
    expect(input.pressed('attack')).toBe(true);
  });
  test('Tab và Space không kích hoạt hành vi trình duyệt; phím tắt Ctrl thì để yên', () => {
    const tab = key('keydown', { code: 'Tab' });
    target.dispatchEvent(tab);
    expect(tab.defaultPrevented).toBe(true);
    const copy = Object.assign(key('keydown', { code: 'KeyC' }), { ctrlKey: true });
    target.dispatchEvent(copy);
    expect(copy.defaultPrevented).toBe(false);
    expect(input.pressed('staff3')).toBe(false);
  });
  test('đổi phím', () => {
    input.setBindings({ attack: 'KeyL' });
    down('KeyL');
    expect(input.pressed('attack')).toBe(true);
  });
});

describe('FixedLoop', () => {
  test('khựng 3 giây chỉ chạy tối đa 5 bước, phần dư bỏ đi', () => {
    let steps = 0;
    const loop = new FixedLoop(() => steps++, () => {});
    loop.advance(3000);
    expect(steps).toBe(5);
    loop.advance(1);
    expect(steps).toBe(5);
  });
  test('60 khung 16,667 ms cho 60 bước', () => {
    let steps = 0;
    const loop = new FixedLoop(() => steps++, () => {});
    for (let i = 0; i < 60; i++) loop.advance(1000 / 60);
    expect(steps).toBeGreaterThanOrEqual(59);
    expect(steps).toBeLessThanOrEqual(60);
  });
});

describe('moveCircle', () => {
  const wall = [{ minX: 2, maxX: 2.2, minZ: -5, maxZ: 5 }];
  test('đi thẳng vào tường với delta 5 m không xuyên qua', () => {
    const p = moveCircle({ x: 0, z: 0 }, { x: 5, z: 0 }, 0.35, wall);
    expect(p.x).toBeLessThanOrEqual(1.651);
    expect(p.x).toBeGreaterThan(1.4);
  });
  test('đi chéo dọc tường thì trượt theo tường', () => {
    const p = moveCircle({ x: 1.65, z: 0 }, { x: 1, z: 1 }, 0.35, wall);
    expect(p.z).toBeCloseTo(1, 1);
    expect(p.x).toBeLessThanOrEqual(1.651);
  });
  test('góc phòng không lọt', () => {
    const corner = [...wall, { minX: -5, maxX: 5, minZ: 2, maxZ: 2.2 }];
    const p = moveCircle({ x: 0, z: 0 }, { x: 5, z: 5 }, 0.35, corner);
    expect(p.x).toBeLessThanOrEqual(1.651);
    expect(p.z).toBeLessThanOrEqual(1.651);
  });
});
