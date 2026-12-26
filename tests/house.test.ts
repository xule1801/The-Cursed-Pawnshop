import { describe, expect, test } from 'vitest';
import { dist, type Vec2 } from '../src/core/types';
import { caseById } from '../src/data/cases';
import { inBox, type Box } from '../src/engine/collision';
import type { World } from '../src/world/kit';
import { createShop } from '../src/world/shop';
import { createTaDaoHouse } from '../src/world/taDaoHouse';

const R = 0.35;
const CELL = 0.25;

function blocked(p: Vec2, walls: Box[]): boolean {
  return walls.some((w) => {
    const dx = p.x - Math.min(w.maxX, Math.max(w.minX, p.x));
    const dz = p.z - Math.min(w.maxZ, Math.max(w.minZ, p.z));
    return Math.hypot(dx, dz) < R;
  });
}

function reachable(w: World): Vec2[] {
  const key = (i: number, j: number) => `${i},${j}`;
  const seen = new Set([key(0, 0)]);
  const queue: [number, number][] = [[0, 0]];
  const out: Vec2[] = [];
  while (queue.length && seen.size < 20000) {
    const [i, j] = queue.pop()!;
    out.push({ x: w.spawn.x + i * CELL, z: w.spawn.z + j * CELL });
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const k = key(i + a, j + b);
      const p = { x: w.spawn.x + (i + a) * CELL, z: w.spawn.z + (j + b) * CELL };
      if (seen.has(k) || blocked(p, w.walls)) continue;
      seen.add(k);
      queue.push([i + a, j + b]);
    }
  }
  return out;
}

for (const [name, make] of [['tiệm', createShop], ['nhà Tạ Dao', createTaDaoHouse]] as const) {
  test(`${name}: đi được từ cửa tới mọi điểm tương tác, không lọt ra ngoài`, () => {
    const w = make();
    expect(blocked(w.spawn, w.walls)).toBe(false);
    const cells = reachable(w);
    for (const it of w.interactables) {
      expect(cells.some((c) => dist(c, it.pos) <= it.radius), it.id).toBe(true);
    }
    expect(cells.every((c) => Math.abs(c.x) < 10 && Math.abs(c.z) < 10)).toBe(true);
  });
}

describe('nhà Tạ Dao', () => {
  test('đủ 5 manh mối, id trùng dữ liệu vụ 1', () => {
    const ids = createTaDaoHouse().interactables.map((i) => i.id);
    for (const c of caseById(1).clues) expect(ids).toContain(c.id);
  });
  test('3 đèn nằm trong arena, đi tới được và cách nhau từ 3 m', () => {
    const w = createTaDaoHouse();
    const cells = reachable(w);
    expect(w.lamps).toHaveLength(3);
    w.lamps.forEach((l, i) => {
      expect(inBox(l, w.arena)).toBe(true);
      expect(cells.some((c) => dist(c, l) <= 1.4)).toBe(true);
      w.lamps.slice(i + 1).forEach((m) => expect(dist(l, m)).toBeGreaterThanOrEqual(3));
    });
  });
  test('đóng cửa phòng ngủ thì không ra được', () => {
    const w = createTaDaoHouse();
    const inside = { ...w, spawn: { x: 0, z: -3 }, walls: [...w.walls, w.bedroomDoor] };
    expect(reachable(inside).every((c) => inBox(c, w.arena, 0.3))).toBe(true);
  });
});
