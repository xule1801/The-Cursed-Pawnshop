import { expect, test } from 'vitest';
import {
  buyBackRelic, buyItem, clearCase, consume, drawTalismans, equip, newGame, refineRelic, sellRelic,
} from '../src/core/state';
import { unwrap } from './helpers';

test('mua hàng trừ tiền và cộng số lượng', () => {
  const s = unwrap(buyItem(newGame(), 'gao-nep', 2));
  expect(s.money).toBe(4900);
  expect(s.items['gao-nep']).toBe(7);
});

test('mua thiếu tiền bị từ chối', () => {
  expect(buyItem({ ...newGame(), money: 100 }, 'hoi-khi-dan', 1).ok).toBe(false);
});

test('số lượng phải là số nguyên dương', () => {
  for (const q of [0, -1, 1.5]) expect(buyItem(newGame(), 'gao-nep', q).ok).toBe(false);
});

test('thao tác không sửa trạng thái gốc', () => {
  const s = newGame();
  buyItem(s, 'gao-nep', 2);
  clearCase(s, 1);
  expect(s).toEqual(newGame());
});

test('bán rồi chuộc lại: 3000 và 3900', () => {
  const s = unwrap(equip(clearCase(newGame(), 1).state, 'relic', 0, 'day-chuyen-xuong'));
  const sold = unwrap(sellRelic(s, 'day-chuyen-xuong'));
  expect(sold.money).toBe(9000);
  expect(sold.loadout.relics).not.toContain('day-chuyen-xuong');
  expect(sellRelic(sold, 'day-chuyen-xuong').ok).toBe(false);
  expect(unwrap(buyBackRelic(sold, 'day-chuyen-xuong')).money).toBe(5100);
});

test('luyện hóa cho 30 tu vi và không chuộc lại được', () => {
  const s = unwrap(refineRelic(clearCase(newGame(), 1).state, 'day-chuyen-xuong'));
  expect(s.tuVi).toBe(130);
  expect(buyBackRelic(s, 'day-chuyen-xuong').ok).toBe(false);
});

test('hoàn thành lần hai không cho thêm tà vật hay tu vi', () => {
  const a = clearCase(newGame(), 1).state;
  const b = clearCase(a, 1);
  expect(b.firstTime).toBe(false);
  expect(b.state.relics).toEqual(a.relics);
  expect(b.state.tuVi).toBe(100);
  expect(b.state.money).toBe(a.money + 300);
});

test('vẽ bùa: 1 bộ giấy ra 3 lá, không vẽ được bùa bị khóa', () => {
  const s = unwrap(buyItem(newGame(), 'giay-chu-sa', 1));
  const d = unwrap(drawTalismans(s, 'ho-than'));
  expect(d.talismans['ho-than']).toBe(3);
  expect(d.items['giay-chu-sa']).toBe(0);
  expect(drawTalismans(d, 'ho-than').ok).toBe(false);
  expect(drawTalismans(s, 'loi').ok).toBe(false);
});

test('tiêu hao không xuống dưới 0', () => {
  let s = newGame();
  for (let i = 0; i < 9; i++) s = consume(s, 'item', 'nen-trang');
  expect(s.items['nen-trang']).toBe(0);
});

test('trang bị một món vào ô khác thì rời ô cũ', () => {
  const s = unwrap(equip(newGame(), 'item', 2, 'gao-nep'));
  expect(s.loadout.items).toEqual([null, 'nen-trang', 'gao-nep']);
  expect(equip(newGame(), 'relic', 0, 'day-chuyen-xuong').ok).toBe(false);
});
