import { dist, type Vec2 } from './types';

/** Mấy phép tính trên mặt sân mà chiêu và nghi thức nào cũng cần. Góc 0 là hướng +z. */
export interface Box { minX: number; maxX: number; minZ: number; maxZ: number }
export const yawTo = (a: Vec2, b: Vec2): number => Math.atan2(b.x - a.x, b.z - a.z);
export const off = (a: Vec2, yaw: number, r: number): Vec2 => ({ x: a.x + Math.sin(yaw) * r, z: a.z + Math.cos(yaw) * r });
export const turn = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
export const inside = (a: Box, p: Vec2, m = 0): boolean => p.x >= a.minX + m && p.x <= a.maxX - m && p.z >= a.minZ + m && p.z <= a.maxZ - m;
export const clampTo = (a: Box, p: Vec2, m = 0): Vec2 => ({ x: Math.min(a.maxX - m, Math.max(a.minX + m, p.x)), z: Math.min(a.maxZ - m, Math.max(a.minZ + m, p.z)) });
export const middle = (a: Box): Vec2 => ({ x: (a.minX + a.maxX) / 2, z: (a.minZ + a.maxZ) / 2 });
/** Dời a về phía b một đoạn d, không vượt quá b. */
export const go = (a: Vec2, b: Vec2, d: number): void => { const l = dist(a, b); if (l < 1e-6) return; const k = Math.min(1, d / l); a.x += (b.x - a.x) * k; a.z += (b.z - a.z) * k; };
export const roll = (b: Box, rng: () => number, m = 0): Vec2 => ({ x: b.minX + m + rng() * (b.maxX - b.minX - 2 * m), z: b.minZ + m + rng() * (b.maxZ - b.minZ - 2 * m) });
/** Khoảng cách từ p tới đoạn thẳng ab. */
export const toLine = (p: Vec2, a: Vec2, b: Vec2): number => { const dx = b.x - a.x; const dz = b.z - a.z; const l = dx * dx + dz * dz; const k = l < 1e-9 ? 0 : Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.z - a.z) * dz) / l)); return Math.hypot(p.x - a.x - dx * k, p.z - a.z - dz * k); };
export const pickOne = (n: number, rng: () => number): number => Math.min(n - 1, Math.floor(rng() * n));
export const shuffled = <T>(list: readonly T[], rng: () => number): T[] => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = pickOne(i + 1, rng); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; };
