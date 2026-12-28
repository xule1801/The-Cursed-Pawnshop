import { PerspectiveCamera, Vector3 } from 'three';
import { expect, test } from 'vitest';
import { FollowCamera } from '../src/engine/camera';

const run = (walls: { minX: number; maxX: number; minZ: number; maxZ: number }[], lock = true) => {
  const cam = new PerspectiveCamera(58, 4 / 3, 0.08, 60);
  const f = new FollowCamera(cam);
  const player = { x: 0, z: 0 };
  const enemy = { x: 0, z: 2.2 };
  for (let i = 0; i < 240; i++) f.update(1 / 60, player, lock ? enemy : null, 0, walls);
  cam.updateMatrixWorld();
  const x = (p: { x: number; z: number }) => new Vector3(p.x, 1.5, p.z).project(cam).x;
  return { cam, gap: x(enemy) - x(player) };
};

test('khóa mục tiêu thì nhân vật không che địch', () => {
  // Hai cái đầu rộng cộng lại chừng 0,1 bề ngang khung hình ở khoảng cách này.
  expect(run([]).gap).toBeGreaterThan(0.13);
});
test('không khóa thì nhân vật ở giữa khung hình', () => {
  expect(Math.abs(run([], false).cam.position.x)).toBeLessThan(1e-6);
});
test('lệch vai không đẩy camera vào tường bên phải', () => {
  const { cam } = run([{ minX: -3, maxX: -0.5, minZ: -9, maxZ: 9 }]);
  expect(cam.position.x).toBeGreaterThan(-0.5);
});test('cột đá đứng chéo sau vai không lọt vào giữa camera và nhân vật', () => {
  const post = { minX: -1.1, maxX: -0.5, minZ: -2.9, maxZ: -2.1 };
  const { cam } = run([post]);
  for (let k = 0; k <= 1; k += 0.02) {
    const p = { x: cam.position.x * k, z: cam.position.z * k };
    expect(p.x > post.minX && p.x < post.maxX && p.z > post.minZ && p.z < post.maxZ).toBe(false);
  }
});
