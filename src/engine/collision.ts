import type { Vec2 } from '../core/types';

/** Hộp cản trên mặt sàn. low: đồ thấp, camera nhìn qua được. */
export interface Box { minX: number; maxX: number; minZ: number; maxZ: number; low?: boolean }

export function moveCircle(pos: Vec2, delta: Vec2, radius: number, walls: Box[]): Vec2 {
  const len = Math.hypot(delta.x, delta.z);
  const n = Math.max(1, Math.ceil(len / (radius / 2)));
  const p = { ...pos };
  for (let i = 0; i < n; i++) {
    p.x += delta.x / n;
    p.z += delta.z / n;
    for (const w of walls) pushOut(p, radius, w);
    for (const w of walls) pushOut(p, radius, w); // lượt hai cho góc giữa hai tường
  }
  return p;
}

function pushOut(p: Vec2, r: number, w: Box): void {
  const cx = Math.min(w.maxX, Math.max(w.minX, p.x));
  const cz = Math.min(w.maxZ, Math.max(w.minZ, p.z));
  const dx = p.x - cx;
  const dz = p.z - cz;
  const d = Math.hypot(dx, dz);
  if (d >= r) return;
  if (d > 1e-6) {
    p.x = cx + (dx / d) * r;
    p.z = cz + (dz / d) * r;
    return;
  }
  // Tâm nằm trong hộp: đẩy ra cạnh gần nhất.
  const outs = [p.x - w.minX, w.maxX - p.x, p.z - w.minZ, w.maxZ - p.z];
  const k = outs.indexOf(Math.min(...outs));
  if (k === 0) p.x = w.minX - r;
  else if (k === 1) p.x = w.maxX + r;
  else if (k === 2) p.z = w.minZ - r;
  else p.z = w.maxZ + r;
}

export const inBox = (p: Vec2, b: Box, pad = 0): boolean =>
  p.x > b.minX - pad && p.x < b.maxX + pad && p.z > b.minZ - pad && p.z < b.maxZ + pad;
