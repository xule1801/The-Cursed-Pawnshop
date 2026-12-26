import { RICE_NEEDED } from '../core/investigation';
import { clearCase, progressOf, type GameState } from '../core/state';
import { levelOf } from '../core/stats';
import type { CaseDef } from '../core/types';

export type Lantern = 'xam' | 'do' | 'vang';

export const hasNeed = (s: GameState, c: CaseDef): boolean => c.id === 1 && s.items['gao-nep'] >= RICE_NEEDED;

export function lanternOf(s: GameState, c: CaseDef): Lantern {
  if (progressOf(s, c.id).cleared) return 'vang';
  return levelOf(s.tuVi) >= c.level && hasNeed(s, c) ? 'do' : 'xam';
}

/** Kết quả trận. Bên gọi phải lưu state trước khi chuyển màn hình. */
export function resolveFight(
  s: GameState, caseId: number, phase: 'won' | 'lost',
): { state: GameState; next: 'shop' | 'result'; firstTime: boolean } {
  if (phase === 'lost') return { state: s, next: 'shop', firstTime: false };
  return { ...clearCase(s, caseId), next: 'result' };
}
