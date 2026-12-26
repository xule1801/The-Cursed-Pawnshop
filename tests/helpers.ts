import type { KeyValueStore } from '../src/core/save';
import type { GameState, Result } from '../src/core/state';

export function unwrap(r: Result): GameState {
  if (!r.ok) throw new Error(r.reason);
  return r.state;
}

export function memoryStore(init: Record<string, string> = {}): KeyValueStore {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
}

export const throwingStore: KeyValueStore = {
  getItem() { throw new Error('SecurityError'); },
  setItem() { throw new Error('SecurityError'); },
};
