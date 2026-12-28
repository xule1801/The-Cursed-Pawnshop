import { dist, type Vec2 } from './types';

export type InkEvent =
  | { type: 'strokeStart'; index: number } | { type: 'strokeDone'; index: number; count: number; at: Vec2 } | { type: 'smeared'; index: number; at: Vec2 }
  | { type: 'crowLand'; at: Vec2 } | { type: 'crowShooed'; at: Vec2 } | { type: 'strokeTorn'; index: number; at: Vec2 } | { type: 'success' } | { type: 'fail' };
export interface Crow { stroke: number; at: Vec2; left: number }

export const INK_TIME = 75;
export const START_REACH = 0.8;
/** Bước lệch đầu bút xa hơn từng này là nhòe. */
export const TIP_REACH = 0.95;
export const SHOO_REACH = 1.7;
/** Bước chân lúc đang vẽ. */
export const DRAW_WALK = 1.9;
export const PECK = 4;
const INK_SPEED = 2.2;
const LOOK = 0.9;
const DRY = 0.9;
const SMEAR_COST = 2;
const CROWS = 3;
const CROW_NEXT = [4.6, 6] as const;
const HIT_CD = 0.35;

/** Vẽ lại năm nét mực đã đứt để năm con quỷ khiêng quan nằm yên trong hình xăm. Bước chậm dọc theo nét, quạ của kẻ xăm hình mổ nét nào thì đuổi. */
export class InkRitual {
  timeLeft = INK_TIME;
  readonly done: boolean[];
  /** Mỗi nét đã vẽ được mấy mét. */
  readonly drawn: number[];
  readonly length: number[];
  active = -1;
  crows: Crow[] = [];
  private dry = 0;
  private next: number;
  private cd = 0;
  private over = false;

  constructor(readonly strokes: Vec2[][], private rng: () => number) {
    this.done = strokes.map(() => false);
    this.drawn = strokes.map(() => 0);
    this.length = strokes.map((s) => s.slice(1).reduce((a, p, i) => a + dist(p, s[i]!), 0));
    this.next = this.wait();
  }

  get count(): number { return this.done.filter(Boolean).length; }
  private wait(): number { return CROW_NEXT[0] + (CROW_NEXT[1] - CROW_NEXT[0]) * this.rng(); }
  /** Điểm cách đầu nét từng này mét. */
  point(i: number, m: number): Vec2 {
    const s = this.strokes[i]!;
    let left = Math.max(0, m);
    for (let k = 1; k < s.length; k++) {
      const a = s[k - 1]!;
      const b = s[k]!;
      const d = dist(a, b);
      if (left <= d) return { x: a.x + ((b.x - a.x) * left) / d, z: a.z + ((b.z - a.z) * left) / d };
      left -= d;
    }
    return { ...s.at(-1)! };
  }
  /** Chỗ nên bước tới: trước đầu bút một quãng. */
  ahead(i: number, m: number): Vec2 { return this.point(i, this.drawn[i]! + m); }
  middle(i: number): Vec2 { return this.point(i, this.length[i]! / 2); }
  /** Nét chưa xong có đầu nằm trong tầm bút; -1 là không có. */
  start(p: Vec2): number { return this.strokes.findIndex((s, i) => !this.done[i] && dist(s[0]!, p) <= START_REACH); }

  step(dt: number, { player, interact, attack }: { player: Vec2; interact: boolean; attack: boolean }): InkEvent[] {
    if (this.over) return [];
    const out: InkEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.cd = Math.max(0, this.cd - dt);
    this.flock(dt, player, attack, out);
    if (this.active >= 0) this.trace(dt, player, interact, out);
    else if (interact) {
      const i = this.start(player);
      if (i >= 0) { this.active = i; this.dry = 0; out.push({ type: 'strokeStart', index: i }); }
    }
    if (this.count === this.strokes.length) { this.over = true; out.push({ type: 'success' }); return out; }
    if (this.timeLeft <= 0) { this.over = true; out.push({ type: 'fail' }); }
    return out;
  }

  private trace(dt: number, p: Vec2, held: boolean, out: InkEvent[]): void {
    const i = this.active;
    this.dry = held ? 0 : this.dry + dt;
    const from = this.drawn[i]!;
    if (dist(p, this.point(i, from)) > TIP_REACH || this.dry > DRY) {
      this.drawn[i] = 0;
      this.active = -1;
      this.timeLeft = Math.max(0, this.timeLeft - SMEAR_COST);
      out.push({ type: 'smeared', index: i, at: this.point(i, from) });
      return;
    }
    if (!held) return;
    // Đầu bút đuổi theo chỗ gần chân nhất ở phía trước, không nhanh hơn tốc độ mực ăn
    let best = from;
    for (let m = from; m <= Math.min(this.length[i]!, from + LOOK); m += 0.03) if (dist(p, this.point(i, m)) < dist(p, this.point(i, best)) - 1e-6) best = m;
    this.drawn[i] = Math.min(best, from + INK_SPEED * dt);
    if (this.drawn[i]! < this.length[i]! - 0.2) return;
    this.drawn[i] = this.length[i]!;
    this.done[i] = true;
    this.active = -1;
    out.push({ type: 'strokeDone', index: i, count: this.count, at: this.point(i, this.length[i]!) });
  }

  private flock(dt: number, p: Vec2, attack: boolean, out: InkEvent[]): void {
    if (attack && this.cd <= 0) {
      const c = this.crows.filter((q) => dist(q.at, p) <= SHOO_REACH).sort((a, b) => dist(a.at, p) - dist(b.at, p))[0];
      if (c) { this.cd = HIT_CD; this.crows = this.crows.filter((q) => q !== c); out.push({ type: 'crowShooed', at: c.at }); }
    }
    for (const c of [...this.crows]) {
      if ((c.left -= dt) > 0) continue;
      if (this.done[c.stroke]) { this.done[c.stroke] = false; this.drawn[c.stroke] = 0; out.push({ type: 'strokeTorn', index: c.stroke, at: c.at }); }
      const to = this.prey();
      if (to < 0) this.crows = this.crows.filter((q) => q !== c);
      else Object.assign(c, { stroke: to, at: this.middle(to), left: PECK });
    }
    if ((this.next -= dt) > 0) return;
    this.next = this.wait();
    const to = this.crows.length < CROWS ? this.prey() : -1;
    if (to < 0) return;
    const at = this.middle(to);
    this.crows.push({ stroke: to, at, left: PECK });
    out.push({ type: 'crowLand', at });
  }

  private prey(): number {
    const list = this.done.map((_, i) => i).filter((i) => this.done[i] && !this.crows.some((c) => c.stroke === i));
    return list.length ? list[Math.floor(this.rng() * list.length) % list.length]! : -1;
  }
}
