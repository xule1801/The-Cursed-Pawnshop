import { expect, test } from 'vitest';
import { Input } from '../src/engine/input';

/** Unikey nuốt phím vật lý khi biến đổi chữ, gửi Backspace rồi ký tự với code rỗng; keyup vật lý vẫn tới. */
const setup = () => {
  const target = new EventTarget();
  const input = new Input();
  input.attach(target);
  const send = (type: string, code: string, key: string) =>
    target.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, key, repeat: false, ctrlKey: false, altKey: false, metaKey: false }));
  const packet = (key: string) => { send('keydown', '', key); send('keyup', '', key); };
  return { input, send, packet };
};

test('W bị Telex đổi thành ư: vẫn đi tới, nhả phím thì dừng', () => {
  const { input, send, packet } = setup();
  packet('ư');
  expect(input.pressed('up')).toBe(true);
  expect(input.held('up')).toBe(true);
  send('keyup', 'KeyW', 'w');
  expect(input.held('up')).toBe(false);
});
test('D D thành đ: lần nhấn thứ hai vẫn là D', () => {
  const { input, send, packet } = setup();
  send('keydown', 'KeyD', 'd');
  send('keyup', 'KeyD', 'd');
  input.endFrame();
  packet('Đ');
  expect(input.pressed('right')).toBe(true);
});
test('A rồi S thành á: S vẫn là lùi', () => {
  const { input, send, packet } = setup();
  send('keydown', 'KeyA', 'a');
  packet('á');
  expect(input.held('down')).toBe(true);
});
test('E rồi E thành ê: vẫn là tương tác', () => {
  const { input, packet } = setup();
  packet('ê');
  expect(input.pressed('interact')).toBe(true);
});
test('đã có dấu rồi thêm mũ: á + a thành ấ là phím A', () => {
  const { input, packet } = setup();
  packet('á');
  input.releaseAll();
  packet('ấ');
  expect(input.pressed('left')).toBe(true);
  expect(input.pressed('down')).toBe(false);
});