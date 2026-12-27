import { DEFAULT_BINDINGS, type Action } from '../engine/input';
import type { KeyValueStore } from './save';
import type { Difficulty } from './types';

export type Quality = 'thap' | 'cao';
export interface Settings {
  difficulty: Difficulty; quality: Quality; volume: number; reduceJumpScare: boolean; reduceFlash: boolean;
  seenWarning: boolean; bindings: Partial<Record<Action, string>>;
}

export const DEFAULT_SETTINGS: Settings = {
  difficulty: 'thuong', quality: 'cao', volume: 0.8, reduceJumpScare: false, reduceFlash: false,
  seenWarning: false, bindings: {},
};
const KEY = 'tcd.settings.v1';
const RESERVED = new Set(['', 'Escape', 'Enter', 'ArrowUp', 'ArrowDown']);
const BAG_KEYS = ['KeyG', 'KeyT', 'KeyV', 'KeyH', 'KeyN', 'KeyY', 'KeyU', 'KeyO', 'KeyP', 'KeyL'];
export const FIXED_ACTIONS: Action[] = ['pause', 'confirm'];

export function loadSettings(store: KeyValueStore): Settings {
  let v: Partial<Record<keyof Settings, unknown>>;
  try {
    const raw: unknown = JSON.parse(store.getItem(KEY) ?? '{}');
    if (typeof raw !== 'object' || raw === null) return { ...DEFAULT_SETTINGS };
    v = raw;
  } catch { return { ...DEFAULT_SETTINGS }; }
  const s: Settings = { ...DEFAULT_SETTINGS, bindings: {} };
  if (v.difficulty === 'de' || v.difficulty === 'kho') s.difficulty = v.difficulty;
  if (v.quality === 'thap') s.quality = 'thap';
  if (typeof v.volume === 'number' && v.volume >= 0 && v.volume <= 1) s.volume = v.volume;
  s.reduceJumpScare = v.reduceJumpScare === true;
  s.reduceFlash = v.reduceFlash === true;
  s.seenWarning = v.seenWarning === true;
  if (typeof v.bindings === 'object' && v.bindings !== null) {
    // Kiểm cả bộ một lượt: từng phím hợp lệ và không có hai việc chung một phím.
    const list = Object.entries(v.bindings).filter(([a, c]) =>
      a in DEFAULT_BINDINGS && !FIXED_ACTIONS.includes(a as Action) && typeof c === 'string' && !RESERVED.has(c));
    // Phím mở túi có sau này: ai đã giao B cho việc khác thì túi lấy phím còn trống, không xóa bộ phím của họ.
    const used = new Set(Object.values({ ...DEFAULT_BINDINGS, relicBag: '', ...Object.fromEntries(list) }));
    if (!list.some(([a]) => a === 'relicBag') && used.has(DEFAULT_BINDINGS.relicBag)) {
      const free = BAG_KEYS.find((c) => !used.has(c));
      if (free) list.push(['relicBag', free]);
    }
    const all = Object.values({ ...DEFAULT_BINDINGS, ...Object.fromEntries(list) });
    if (new Set(all).size === all.length) s.bindings = Object.fromEntries(list);
  }
  return s;
}

export function saveSettings(store: KeyValueStore, s: Settings): boolean {
  try { store.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; }
}

export function rebind(s: Settings, action: Action, code: string): { ok: boolean; conflict?: Action; settings: Settings } {
  if (RESERVED.has(code) || FIXED_ACTIONS.includes(action)) return { ok: false, settings: s };
  const now = { ...DEFAULT_BINDINGS, ...s.bindings };
  const conflict = (Object.keys(now) as Action[]).find((a) => a !== action && now[a] === code);
  if (conflict) return { ok: false, conflict, settings: s };
  return { ok: true, settings: { ...s, bindings: { ...s.bindings, [action]: code } } };
}
