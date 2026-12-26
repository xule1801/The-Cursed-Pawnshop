import type { Input } from '../engine/input';

export interface MenuItem { label: string; detail?: string; note?: string; disabled?: string; action?: () => void }

export class MenuModel {
  index = 0;
  constructor(readonly items: MenuItem[]) {}
  move(d: 1 | -1): void {
    const n = this.items.length;
    if (n) this.index = (this.index + d + n) % n;
  }
  choose(): number | null {
    const it = this.items[this.index];
    return !it || it.disabled ? null : this.index;
  }
}

export interface MenuOptions {
  title: string; intro?: string; items: MenuItem[]; onBack?: () => void; className?: string; foot?: string;
  onMove?: () => void; onChoose?: () => void; onDenied?: () => void;
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, className = '', text = '',
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text) e.textContent = text;
  return e;
}

/** Menu dạng danh sách, chỉ điều khiển bằng bàn phím. */
export class MenuView {
  readonly model: MenuModel;
  readonly root = el('section', 'panel');
  private rows: HTMLElement[] = [];
  private detail = el('p', 'detail');

  constructor(private opt: MenuOptions, index = 0) {
    this.model = new MenuModel(opt.items);
    this.model.index = Math.min(Math.max(0, opt.items.length - 1), index);
    if (opt.className) this.root.classList.add(opt.className);
    this.root.append(el('h2', '', opt.title));
    if (opt.intro) this.root.append(el('p', 'intro', opt.intro));
    const list = el('ul', 'menu');
    list.setAttribute('role', 'listbox');
    for (const it of opt.items) {
      const li = el('li');
      li.setAttribute('role', 'option');
      li.append(el('span', 'label', it.label), el('span', 'note', it.disabled ?? it.note ?? ''));
      if (it.disabled) li.classList.add('disabled');
      this.rows.push(li);
      list.append(li);
    }
    this.root.append(list, this.detail, el('p', 'foot', opt.foot ?? 'W S chọn · E xác nhận · Esc quay lại'));
    this.refresh();
  }

  handle(input: Input): void {
    const { model, opt } = this;
    const up = input.pressed('up') || input.pressedCode('ArrowUp');
    const down = input.pressed('down') || input.pressedCode('ArrowDown');
    if (up || down) { model.move(down ? 1 : -1); opt.onMove?.(); this.refresh(); }
    if (input.pressed('interact') || input.pressed('confirm')) {
      const i = model.choose();
      if (i === null) opt.onDenied?.();
      else { opt.onChoose?.(); model.items[i]!.action?.(); }
    } else if (input.pressed('pause')) opt.onBack?.();
  }

  private refresh(): void {
    this.rows.forEach((r, i) => {
      const on = i === this.model.index;
      r.classList.toggle('on', on);
      r.setAttribute('aria-selected', String(on));
      if (on) r.scrollIntoView?.({ block: 'nearest' });
    });
    this.detail.textContent = this.model.items[this.model.index]?.detail ?? '';
  }
}
