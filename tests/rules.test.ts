import { expect, test } from 'vitest';
import { affinity } from '../src/core/affinity';
import { levelOf, payMana, statsAt } from '../src/core/stats';
import { CASES } from '../src/data/cases';

test('gạo nếp trung tính với oán hồn, khắc thi', () => {
  expect(affinity('gao-nep', 'oan-hon')).toBe(1);
  expect(affinity('gao-nep', 'thi')).toBe(1.5);
  expect(affinity('duong-hoa', 'oan-hon')).toBe(1.5);
  expect(affinity('doc', 'khi-linh')).toBe(0.5);
  expect(affinity(null, 'sat')).toBe(1);
});

test('chỉ số theo cấp', () => {
  expect(levelOf(99)).toBe(1);
  expect(levelOf(100)).toBe(2);
  expect(statsAt(1)).toEqual({ duongKhi: 100, phapLuc: 100, tamTri: 50 });
  expect(statsAt(20)).toEqual({ duongKhi: 290, phapLuc: 328, tamTri: 145 });
});

test('đủ pháp lực thì không mất máu', () => {
  expect(payMana({ duongKhi: 50, phapLuc: 30, tamTri: 50 }, 20)).toEqual({
    duongKhi: 50, phapLuc: 10, tamTri: 50,
  });
});

test('thiếu pháp lực thì dùng máu, không tự sát', () => {
  expect(payMana({ duongKhi: 50, phapLuc: 5, tamTri: 50 }, 20)).toEqual({
    duongKhi: 35, phapLuc: 0, tamTri: 50,
  });
  expect(payMana({ duongKhi: 15, phapLuc: 5, tamTri: 50 }, 20)).toBeNull();
});

test('đủ 100 vụ, vụ nào cũng chơi được', () => {
  expect(CASES.map((c) => c.id)).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  expect(CASES.filter((c) => c.playable).map((c) => c.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100]);
});
