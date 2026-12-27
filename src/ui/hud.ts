import { el } from './menu';

export interface Slot { key: string; name: string; count?: number; cooldown?: number; active?: boolean; empty?: boolean }
export interface HudView {
  hp: [number, number]; mana: [number, number]; mind: [number, number];
  enemy: { name: string; he: string; ratio: number; mark: number; exposed: boolean } | null;
  clues: string; prompt: string;
  weapon: Slot; relics: Slot[]; items: Slot[]; staff: Slot[]; talisman: Slot;
  casting: number | null; ritual: { time: number; lamps: { state: string; window: number }[] } | null;
  backlash: number; note: string;
}

const HEAD = 1; // giây hiện số sát thương

export class Hud {
  readonly root = el('div', 'hud');
  private cache = new Map<HTMLElement, string>();
  private bars: { fill: HTMLElement; num: HTMLElement }[] = [];
  private enemy = el('div', 'enemy');
  private enemyName = el('div', 'enemy-name');
  private enemyFill = el('i');
  private enemyMark = el('b');
  private clues = el('div', 'clues');
  private prompt = el('div', 'prompt');
  private note = el('div', 'objective');
  private toastBox = el('div', 'toasts');
  private slotBox = el('div', 'slots');
  private slotEls: HTMLElement[] = [];
  private cast = el('div', 'cast');
  private castFill = el('i');
  private ritual = el('div', 'ritual');
  private backlash = el('div', 'backlash');
  private numbers = el('div', 'numbers');
  private live: { e: HTMLElement; t: number; at: () => { x: number; y: number } | null }[] = [];

  constructor() {
    const stats = el('div', 'stats');
    for (const [name, cls] of [['Dương khí', 'hp'], ['Pháp lực', 'mana'], ['Tâm trí', 'mind']] as const) {
      const row = el('div', `bar ${cls}`);
      const track = el('div', 'track');
      const fill = el('i');
      track.append(fill);
      const num = el('span', 'num');
      row.append(el('span', 'name', name), track, num);
      stats.append(row);
      this.bars.push({ fill, num });
    }
    stats.append(this.backlash);
    const et = el('div', 'track');
    et.append(this.enemyFill, this.enemyMark);
    this.enemy.append(this.enemyName, et);
    this.cast.append(this.castFill);
    this.toastBox.setAttribute('role', 'status');
    this.root.append(stats, this.enemy, this.clues, this.note, this.ritual, this.numbers, this.cast, this.prompt, this.toastBox, this.slotBox);
  }

  private text(e: HTMLElement, v: string): void {
    if (this.cache.get(e) === v) return;
    this.cache.set(e, v);
    e.textContent = v;
  }
  private show(e: HTMLElement, on: boolean): void { if (e.hidden === on) e.hidden = !on; }

  update(v: HudView): void {
    [v.hp, v.mana, v.mind].forEach(([cur, max], i) => {
      const b = this.bars[i]!;
      b.fill.style.transform = `scaleX(${Math.max(0, cur / max)})`;
      this.text(b.num, `${Math.ceil(cur)}`);
      b.fill.classList.toggle('low', cur / max < 0.3);
    });
    this.show(this.backlash, v.backlash > 0);
    this.text(this.backlash, `Phản phệ ${Math.round(v.backlash)}%`);
    this.backlash.classList.toggle('danger', v.backlash >= 75);
    this.show(this.enemy, !!v.enemy);
    if (v.enemy) {
      this.text(this.enemyName, `${v.enemy.name} · Hệ: ${v.enemy.he}${v.enemy.exposed ? ' · HỞ SƯỜN' : ''}`);
      this.enemyFill.style.transform = `scaleX(${v.enemy.ratio})`;
      this.enemyMark.style.left = `${v.enemy.mark * 100}%`;
      this.enemy.classList.toggle('ready', v.enemy.ratio < v.enemy.mark);
    }
    this.show(this.clues, !!v.clues);
    this.text(this.clues, v.clues);
    this.show(this.note, !!v.note);
    this.text(this.note, v.note);
    this.note.classList.toggle('fight', !!v.enemy);
    this.show(this.prompt, !!v.prompt);
    this.text(this.prompt, v.prompt);
    this.show(this.cast, v.casting !== null);
    if (v.casting !== null) this.castFill.style.transform = `scaleX(${v.casting})`;
    this.show(this.ritual, !!v.ritual);
    if (v.ritual) {
      const L = { off: 'chưa thắp', lit: 'ném gạo!', sealed: 'đã khóa' } as Record<string, string>;
      this.text(this.ritual, `Nghi thức tách bóng: ${Math.ceil(v.ritual.time)} giây\n${v.ritual.lamps.map((l, i) => `Đèn ${i + 1}: ${L[l.state]}${l.state === 'lit' ? ` ${Math.ceil(l.window)}` : ''}`).join('   ')}`);
    }
    this.slots([v.weapon, ...v.relics, v.talisman, ...v.items, ...v.staff]);
  }

  private slots(list: Slot[]): void {
    while (this.slotEls.length < list.length) {
      const e = el('div', 'slot');
      e.append(el('kbd'), el('span', 'slot-name'), el('em'), el('i', 'cool'));
      this.slotEls.push(e);
      this.slotBox.append(e);
    }
    list.forEach((s, i) => {
      const e = this.slotEls[i]!;
      const [k, n, c, cool] = [...e.children] as HTMLElement[];
      this.text(k!, s.key);
      this.text(n!, s.name);
      this.text(c!, s.count === undefined ? '' : `×${s.count}`);
      e.classList.toggle('empty', !!s.empty || s.count === 0);
      e.classList.toggle('gap', i === 1 || i === 4 || i === 5 || i === 8);
      cool!.style.transform = `scaleY(${s.cooldown ?? 0})`;
    });
  }

  toast(msg: string, kind: 'info' | 'bad' | 'good' = 'info'): void {
    // Lời nhắc trùng thì không chồng thêm.
    for (const c of [...this.toastBox.children]) if (c.textContent === msg) c.remove();
    const e = el('div', `toast ${kind}`, msg);
    this.toastBox.append(e);
    while (this.toastBox.children.length > 3) this.toastBox.firstElementChild!.remove();
    setTimeout(() => e.classList.add('out'), 3200);
    setTimeout(() => e.remove(), 3700);
  }

  number(text: string, kind: 'strong' | 'normal' | 'weak' | 'miss', at: () => { x: number; y: number } | null): void {
    const e = el('div', `dmg ${kind}`, text);
    this.numbers.append(e);
    this.live.push({ e, t: 0, at });
  }

  tick(dt: number): void {
    this.live = this.live.filter((n) => {
      n.t += dt;
      const p = n.at();
      if (n.t > HEAD || !p) { n.e.remove(); return false; }
      n.e.style.transform = `translate(${p.x}px, ${p.y - n.t * 70}px) translate(-50%, -50%)`;
      n.e.style.opacity = String(1 - n.t / HEAD);
      return true;
    });
  }
}
