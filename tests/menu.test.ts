import { expect, test } from 'vitest';
import { MenuModel } from '../src/ui/menu';

test('đi quá cuối quay về đầu và ngược lại', () => {
  const m = new MenuModel([{ label: 'a' }, { label: 'b' }]);
  m.move(1); m.move(1);
  expect(m.index).toBe(0);
  m.move(-1);
  expect(m.index).toBe(1);
});

test('mục bị khóa không chọn được', () => {
  const m = new MenuModel([{ label: 'a', disabled: 'Thiếu 300' }, { label: 'b' }]);
  expect(m.choose()).toBeNull();
  m.move(1);
  expect(m.choose()).toBe(1);
});

test('danh sách rỗng không ném lỗi', () => {
  const m = new MenuModel([]);
  m.move(1);
  expect(m.choose()).toBeNull();
});
