import { CASES } from '../data/cases';
import { ITEMS } from '../data/items';
import { RELICS } from '../data/relics';
import { STAFF } from '../data/staff';
import { newGame, type GameState } from './state';

export interface KeyValueStore { getItem(k: string): string | null; setItem(k: string, v: string): void }

const KEY = 'tcd.save.v1';
const BAD_KEY = 'tcd.save.corrupt';

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;
const hasCounts = (v: unknown, keys: string[]) => isObj(v) && keys.every((k) => isCount(v[k]));
const isRelicList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((r) => typeof r === 'string' && r in RELICS) && new Set(v).size === v.length;
const isSlots = (v: unknown, valid: (id: string) => boolean) =>
  Array.isArray(v) && v.length === 3 && v.every((x) => x === null || (typeof x === 'string' && valid(x)));

function isProgress(id: string, v: unknown): boolean {
  const def = CASES.find((c) => String(c.id) === id);
  return !!def && isObj(v) && Array.isArray(v.clues)
    && v.clues.every((c) => def.clues.some((d) => d.id === c)) && new Set(v.clues).size === v.clues.length
    && typeof v.identified === 'boolean' && typeof v.wrong === 'boolean' && typeof v.cleared === 'boolean'
    && isCount(v.cluesAtLastGuess);
}

function parse(text: string): GameState | null {
  let v: unknown;
  try { v = JSON.parse(text); } catch { return null; }
  if (!isObj(v) || v.version !== 1) return null;
  const blank = newGame();
  // Bản lưu từ trước khi có thêm món mới: món thiếu tính là 0, chứ không phải bản lưu hỏng.
  const known = (cur: unknown, all: object) => (isObj(cur) ? { ...Object.fromEntries(Object.keys(all).map((k) => [k, 0])), ...cur } : cur);
  v = { staff: {}, seen: [], ...v, items: known(v.items, blank.items), talismans: known(v.talismans, blank.talismans) };
  if (!isObj(v)) return null;
  if (![v.money, v.tuVi, v.night].every(isCount)) return null;
  if (!hasCounts(v.items, Object.keys(blank.items)) || !hasCounts(v.talismans, Object.keys(blank.talismans))) return null;
  if (!isRelicList(v.relics) || !isRelicList(v.soldRelics)) return null;
  const owned = v.relics;
  if (!isObj(v.loadout) || !isSlots(v.loadout.relics, (id) => owned.includes(id))
    || !isSlots(v.loadout.items, (id) => id in ITEMS)) return null;
  if (!isObj(v.cases) || !Object.entries(v.cases).every(([k, p]) => isProgress(k, p))) return null;
  if (!isObj(v.staff) || !Object.entries(v.staff).every(([k, n]) => k in STAFF && isCount(n) && n <= 100)) return null;
  if (!Array.isArray(v.seen) || !v.seen.every((x) => typeof x === 'string')) return null;
  return v as unknown as GameState;
}

export function saveGame(store: KeyValueStore, s: GameState): boolean {
  try { store.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; }
}

export function loadGame(store: KeyValueStore): { status: 'ok' | 'empty' | 'corrupt' | 'unavailable'; state: GameState } {
  let text: string | null;
  try { text = store.getItem(KEY); } catch { return { status: 'unavailable', state: newGame() }; }
  if (text === null) return { status: 'empty', state: newGame() };
  const state = parse(text);
  if (state) return { status: 'ok', state };
  try { store.setItem(BAD_KEY, text); } catch { /* vẫn chơi được dù không cất được bản hỏng */ }
  return { status: 'corrupt', state: newGame() };
}

export const exportSave = (s: GameState): string => JSON.stringify(s, null, 2);
export const importSave = (text: string): GameState | null => parse(text);
