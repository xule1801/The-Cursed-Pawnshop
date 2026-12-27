import { RELICS } from '../data/relics';
import type { GameState, Result } from './state';
import type { RelicDef, RelicId } from './types';

/** Thời gian trôi chậm còn từng này phần khi mở túi giữa trận. */
export const BAG_SLOW = 0.15;

export type BagGroup = 'tat-ca' | 'sat-khi' | 'giu-chan' | 'ho-suon' | 'do-don' | 'hoi-phuc';
export const BAG_GROUPS: { id: BagGroup; name: string; has: (r: RelicDef) => boolean }[] = [
  { id: 'tat-ca', name: 'Tất cả', has: () => true },
  { id: 'sat-khi', name: 'Rút sát khí', has: (r) => r.bite > 0 },
  { id: 'giu-chan', name: 'Giữ chân', has: (r) => r.root > 0 },
  { id: 'ho-suon', name: 'Hở sườn', has: (r) => !!r.expose },
  { id: 'do-don', name: 'Đỡ đòn', has: (r) => !!r.shield },
  { id: 'hoi-phuc', name: 'Hồi phục', has: (r) => r.heal > 0 || !!r.mind },
];

/** Món gắn phím đứng đầu theo thứ tự phím, rồi tới món mới nhận gần nhất. */
export function bagList(s: GameState, group: BagGroup): RelicId[] {
  const pinned = s.loadout.relics.filter((r): r is RelicId => !!r);
  const { has } = BAG_GROUPS.find((g) => g.id === group)!;
  return [...pinned, ...s.relics.filter((r) => !pinned.includes(r)).reverse()].filter((r) => has(RELICS[r]));
}

/** Gắn vào phím tắt. Món đang ở phím khác thì đổi chỗ; nhấn lại đúng phím của nó thì gỡ. */
export function pinRelic(s: GameState, slot: number, id: RelicId): Result {
  if (!Number.isInteger(slot) || slot < 0 || slot >= s.loadout.relics.length) return { ok: false, reason: 'Ô không hợp lệ' };
  if (!s.relics.includes(id)) return { ok: false, reason: 'Không có món này' };
  const relics = [...s.loadout.relics];
  const from = relics.indexOf(id);
  if (from === slot) relics[slot] = null;
  else {
    if (from >= 0) relics[from] = relics[slot]!;
    relics[slot] = id;
  }
  return { ok: true, state: { ...s, loadout: { ...s.loadout, relics } } };
}

export function moveCursor(at: number, dir: 'up' | 'down' | 'left' | 'right', n: number, cols: number): number {
  if (n < 2) return 0;
  if (dir === 'left') return (at + n - 1) % n;
  if (dir === 'right') return (at + 1) % n;
  const last = Math.floor((n - 1) / cols);
  const row = Math.floor(at / cols);
  const to = dir === 'down' ? (row === last ? 0 : row + 1) : row === 0 ? last : row - 1;
  return Math.min(n - 1, to * cols + (at % cols));
}
