import type { Stats } from './types';

export const levelOf = (tuVi: number): number => 1 + Math.floor(tuVi / 100);

export const statsAt = (level: number): Stats => ({
  duongKhi: 100 + 10 * (level - 1),
  phapLuc: 100 + 12 * (level - 1),
  tamTri: 50 + 5 * (level - 1),
});

/** Trả pháp lực; thiếu bao nhiêu thì bù bằng dương khí 1:1. Trả null nếu việc bù làm chết người dùng. */
export function payMana(cur: Stats, cost: number): Stats | null {
  const short = Math.max(0, cost - cur.phapLuc);
  if (short > 0 && cur.duongKhi - short <= 0) return null;
  return { ...cur, phapLuc: Math.max(0, cur.phapLuc - cost), duongKhi: cur.duongKhi - short };
}
