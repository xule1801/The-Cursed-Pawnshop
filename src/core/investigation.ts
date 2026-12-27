import { caseById } from '../data/cases';
import { progressOf, type CaseProgress, type GameState } from './state';
import { levelOf } from './stats';
import type { He } from './types';

export const MIN_CLUES = 3;
export const CAPTURE_RATIO = 0.2;

/** Đang có đủ món mấu chốt của vụ này. */
export const hasKey = (s: GameState, caseId: number): boolean => {
  const { key } = caseById(caseId);
  return !!key && s.items[key.item] >= key.qty;
};

export type Blocker = 'chua-nhan-dien' | 'thieu-cap' | 'thieu-mon' | 'sat-khi-con-cao';

const withProgress = (s: GameState, id: number, p: CaseProgress): GameState => ({
  ...s, cases: { ...s.cases, [id]: p },
});

export function addClue(s: GameState, caseId: number, clueId: string): GameState {
  const p = progressOf(s, caseId);
  if (p.clues.includes(clueId) || !caseById(caseId).clues.some((c) => c.id === clueId)) return s;
  return withProgress(s, caseId, { ...p, clues: [...p.clues, clueId] });
}

export function canGuess(s: GameState, caseId: number): { ok: boolean; reason?: string } {
  const p = progressOf(s, caseId);
  if (p.identified) return { ok: false, reason: 'Đã nhận diện xong.' };
  if (p.clues.length < MIN_CLUES) return { ok: false, reason: `Cần ít nhất ${MIN_CLUES} manh mối.` };
  const all = p.clues.length === caseById(caseId).clues.length;
  if (p.wrong && !all && p.clues.length <= p.cluesAtLastGuess) {
    return { ok: false, reason: 'Đoán sai rồi. Tìm thêm một manh mối mới.' };
  }
  return { ok: true };
}

export function guess(s: GameState, caseId: number, he: He): { state: GameState; correct: boolean } {
  if (!canGuess(s, caseId).ok) return { state: s, correct: false };
  const p = progressOf(s, caseId);
  const correct = he === caseById(caseId).he;
  return {
    correct,
    state: withProgress(s, caseId, { ...p, identified: correct, wrong: !correct, cluesAtLastGuess: p.clues.length }),
  };
}

export function captureBlockers(s: GameState, caseId: number, satKhiRatio: number): Blocker[] {
  const out: Blocker[] = [];
  if (!progressOf(s, caseId).identified) out.push('chua-nhan-dien');
  if (levelOf(s.tuVi) < caseById(caseId).level) out.push('thieu-cap');
  if (!hasKey(s, caseId)) out.push('thieu-mon');
  if (satKhiRatio >= CAPTURE_RATIO) out.push('sat-khi-con-cao');
  return out;
}
