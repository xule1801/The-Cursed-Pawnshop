import { STAFF } from '../data/staff';
import type { GameState } from './state';
import type { StaffId } from './types';

export const FULL = 100;
/** Dưới mức này thì không gọi được. */
export const TIRED = 30;
export const NIGHT_REST = 25;

export const rest = (s: GameState): GameState => ({
  ...s, staff: Object.fromEntries(Object.entries(s.staff).map(([k, v]) => [k, Math.min(FULL, v + NIGHT_REST)])),
});
export const canCall = (s: GameState, id: StaffId): boolean => (s.staff[id] ?? 0) >= TIRED;
export const tire = (s: GameState, id: StaffId, by = STAFF[id].cost): GameState =>
  (id in s.staff ? { ...s, staff: { ...s.staff, [id]: Math.max(0, s.staff[id]! - by) } } : s);
