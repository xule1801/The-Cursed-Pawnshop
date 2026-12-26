export type Action =
  | 'up' | 'down' | 'left' | 'right' | 'camLeft' | 'camRight' | 'run' | 'dodge' | 'interact' | 'amNhan'
  | 'attack' | 'talisman' | 'nextTalisman' | 'capture' | 'target' | 'relic1' | 'relic2' | 'relic3'
  | 'item1' | 'item2' | 'item3' | 'staff1' | 'staff2' | 'staff3' | 'bag' | 'map' | 'pause' | 'confirm';

export const DEFAULT_BINDINGS: Record<Action, string> = {
  up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', camLeft: 'ArrowLeft', camRight: 'ArrowRight',
  run: 'ShiftLeft', dodge: 'Space', interact: 'KeyE', amNhan: 'KeyQ', attack: 'KeyJ', talisman: 'KeyK',
  nextTalisman: 'KeyI', capture: 'KeyF', target: 'KeyR', relic1: 'Digit1', relic2: 'Digit2', relic3: 'Digit3',
  item1: 'Digit4', item2: 'Digit5', item3: 'Digit6', staff1: 'KeyZ', staff2: 'KeyX', staff3: 'KeyC',
  bag: 'Tab', map: 'KeyM', pause: 'Escape', confirm: 'Enter',
};

const ALWAYS_BLOCK = new Set(['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

const TONES: Record<string, string> = { '\u0301': 'KeyS', '\u0300': 'KeyF', '\u0309': 'KeyR', '\u0303': 'KeyX', '\u0323': 'KeyJ' };
const parts = (ch: string) => {
  const d = ch.toLowerCase().normalize('NFD');
  const tone = [...d].find((c) => c in TONES) ?? '';
  return { tone, shape: [...d].filter((c) => c !== tone).join('') };
};
/**
 * Bộ gõ Telex nuốt phím vật lý rồi gửi chữ đã biến đổi, không kèm mã phím.
 * Suy ngược phím vừa nhấn từ chỗ khác nhau giữa chữ trước và chữ này.
 */
function telexCode(ch: string, prev: string): string | null {
  const now = parts(ch);
  const old = parts(prev);
  if (now.tone && now.tone !== old.tone) return TONES[now.tone]!;
  if (now.shape === '\u0111') return 'KeyD';
  if (now.shape.length === 2) return now.shape[1] === '\u0302' ? `Key${now.shape[0]!.toUpperCase()}` : 'KeyW';
  return /^[a-z]$/.test(now.shape) ? `Key${now.shape.toUpperCase()}` : null;
}

/** Bàn phím theo vị trí phím (event.code), nên bộ gõ tiếng Việt không ảnh hưởng. */
export class Input {
  onKey: ((code: string) => boolean) | null = null;
  private bindings: Record<Action, string>;
  private down = new Set<string>();
  private fresh = new Set<string>();
  private lastChar = '';

  constructor(bindings: Partial<Record<Action, string>> = {}) {
    this.bindings = { ...DEFAULT_BINDINGS, ...bindings };
  }

  setBindings(b: Partial<Record<Action, string>>): void {
    this.bindings = { ...DEFAULT_BINDINGS, ...b };
    this.releaseAll();
  }

  codeOf(a: Action): string { return this.bindings[a]; }

  attach(target: EventTarget): void {
    target.addEventListener('keydown', (ev) => {
      const e = ev as KeyboardEvent;
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (ALWAYS_BLOCK.has(e.code)) e.preventDefault();
      if (e.repeat) return;
      const code = e.code || (e.key?.length === 1 ? telexCode(e.key, this.lastChar) : null);
      if (e.key?.length === 1) this.lastChar = e.key;
      if (!code) return;
      // Màn đổi phím bắt trọn phím này trước khi nó thành hành động.
      if (this.onKey?.(code)) { e.preventDefault(); return; }
      this.down.add(code);
      this.fresh.add(code);
    });
    target.addEventListener('keyup', (ev) => { this.down.delete((ev as KeyboardEvent).code); });
    target.addEventListener('blur', () => this.releaseAll());
  }

  held(a: Action): boolean { return this.down.has(this.bindings[a]); }
  /** Đúng một khung sau khi nhấn, kể cả khi phím đã nhả trước khi khung chạy. */
  pressed(a: Action): boolean { return this.fresh.has(this.bindings[a]); }
  pressedCode(code: string): boolean { return this.fresh.has(code); }
  anyPressed(): boolean { return this.fresh.size > 0; }
  endFrame(): void { this.fresh.clear(); }
  releaseAll(): void { this.down.clear(); this.fresh.clear(); }
}

const NAMES: Record<string, string> = {
  ShiftLeft: 'Shift', ShiftRight: 'Shift phải', Space: 'Space', Escape: 'Esc', Enter: 'Enter', Tab: 'Tab',
  ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
};
export const keyName = (code: string): string => NAMES[code] ?? code.replace(/^(Key|Digit)/, '');
