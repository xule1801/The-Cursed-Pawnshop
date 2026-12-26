import { Plane, Vector3 } from 'three';
import { expect, test } from 'vitest';
import { cutPlanes, updateCut } from '../src/engine/cutaway';

const room = { minX: -4, maxX: 4, minZ: -6, maxZ: 0 };
const kept = (planes: Plane[], x: number, z: number) => planes.every((p) => p.distanceToPoint(new Vector3(x, 1, z)) >= 0);

test('camera trong phòng: không cắt gì', () => {
  const p = cutPlanes();
  updateCut(p, { x: 0, z: -3 }, room);
  expect(kept(p, 0, 0.1)).toBe(true);
  expect(kept(p, -4.1, -3)).toBe(true);
});
test('camera lùi qua tường: cắt bức tường đó, giữ trong phòng và tường đối diện', () => {
  const p = cutPlanes();
  updateCut(p, { x: 0, z: 1.5 }, room);
  expect(kept(p, 0, 0)).toBe(false);
  expect(kept(p, 0, -1)).toBe(true);
  expect(kept(p, 0, -6.1)).toBe(true);
});
test('camera ở góc: cắt cả hai tường', () => {
  const p = cutPlanes();
  updateCut(p, { x: 4.6, z: -6.8 }, room);
  expect(kept(p, 4, -3)).toBe(false);
  expect(kept(p, 0, -6)).toBe(false);
});
test('không có phòng: trả về không cắt, số mặt phẳng không đổi', () => {
  const p = cutPlanes();
  updateCut(p, { x: 0, z: 1.5 }, room);
  updateCut(p, { x: 0, z: 1.5 }, null);
  expect(kept(p, 0, 0)).toBe(true);
  expect(p).toHaveLength(4);
});