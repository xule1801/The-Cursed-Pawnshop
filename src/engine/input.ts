export type Action =
  | 'up' | 'down' | 'left' | 'right' | 'camLeft' | 'camRight' | 'run' | 'dodge' | 'interact' | 'amNhan'
  | 'attack' | 'talisman' | 'nextTalisman' | 'capture' | 'target' | 'relic1' | 'relic2' | 'relic3'
  | 'item1' | 'item2' | 'item3' | 'staff1' | 'staff2' | 'staff3' | 'bag' | 'relicBag' | 'map' | 'pause' | 'confirm';

export const DEFAULT_BINDINGS: Record<Action, string> = {
  up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', camLeft: 'ArrowLeft', camRight: 'ArrowRight',
  run: 'ShiftLeft', dodge: 'Space', interact: 'KeyE', amNhan: 'KeyQ', attack: 'KeyJ', talisman: 'KeyK',
  nextTalisman: 'KeyI', capture: 'KeyF', target: 'KeyR', relic1: 'Digit1', relic2: 'Digit2', relic3: 'Digit3',
  item1: 'Digit4', item2: 'Digit5', item3: 'Digit6', staff1: 'KeyZ', staff2: 'KeyX', staff3: 'KeyC',
  bag: 'Tab', relicBag: 'KeyB', map: 'KeyM', pause: 'Escape', confirm: 'Enter',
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
  // Nhấn lặp thì Telex trả chữ về không dấu: phím vừa nhấn là phím đã tạo ra dấu.
  if (old.tone && !now.tone && now.shape === old.shape) return TONES[old.tone]!;
  if (old.shape.length === 2 && now.shape === old.shape[0]) return old.shape[1] === '\u0302' ? `Key${now.shape.toUpperCase()}` : 'KeyW';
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
  /** Phím suy ra từ chữ của bộ gõ, chưa chắc đúng. */
  private guessed = new Set<string>();
  private typed: string[] = [];
  private erased: string[] = [];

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
      if (e.key === 'Backspace') {
        const c = this.typed.pop();
        if (c) this.erased.push(c);
        return;
      }
      const code = e.code || (e.key?.length === 1 ? this.fromIme(e.key) : null);
      if (e.code) { this.erased = []; this.skip = 0; }
      if (e.key?.length === 1) this.typed = [...this.typed.slice(-15), e.key];
      if (!code) return;
      if (!e.code) {
        if (this.down.has(code)) return; // giữ phím: bộ gõ lặp chữ, không phải nhấn mới
        this.guessed.add(code);
      }
      // Màn đổi phím bắt trọn phím này trước khi nó thành hành động.
      if (this.onKey?.(code)) { e.preventDefault(); return; }
      this.down.add(code);
      this.fresh.add(code);
    });
    target.addEventListener('keyup', (ev) => {
      const { code } = ev as KeyboardEvent;
      if (!code) return;
      // Nhả một phím chưa từng thấy nhấn nghĩa là đã đoán nhầm: bỏ mọi phím đoán để không kẹt.
      if (!this.down.delete(code)) for (const g of this.guessed) this.down.delete(g);
      this.guessed.delete(code);
    });
    target.addEventListener('blur', () => this.releaseAll());
  }

  /** Bộ gõ xóa n chữ rồi gửi lại: chỉ chữ đầu cho biết phím vừa nhấn, n - 1 chữ sau là chép lại. */
  private skip = 0;
  private fromIme(ch: string): string | null {
    const n = this.erased.length;
    if (n > 0) {
      const old = this.erased[n - 1]!;
      this.erased = [];
      this.skip = n - 1;
      return telexCode(ch, old);
    }
    if (this.skip > 0) { this.skip--; return null; }
    return telexCode(ch, '');
  }

  held(a: Action): boolean { return this.down.has(this.bindings[a]); }
  /** Đúng một khung sau khi nhấn, kể cả khi phím đã nhả trước khi khung chạy. */
  pressed(a: Action): boolean { return this.fresh.has(this.bindings[a]); }
  pressedCode(code: string): boolean { return this.fresh.has(code); }
  anyPressed(): boolean { return this.fresh.size > 0; }
  endFrame(): void { this.fresh.clear(); }
  releaseAll(): void { this.down.clear(); this.fresh.clear(); this.guessed.clear(); }
}

const NAMES: Record<string, string> = {
  ShiftLeft: 'Shift', ShiftRight: 'Shift phải', Space: 'Space', Escape: 'Esc', Enter: 'Enter', Tab: 'Tab',
  ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
};
export const keyName = (code: string): string => NAMES[code] ?? code.replace(/^(Key|Digit)/, '');
