import { dist, type Vec2 } from './types';

export type KnockEvent =
  | { type: 'doorKnock'; door: number; nth: number } | { type: 'knockOver'; door: number } | { type: 'letIn'; door: number; count: number } | { type: 'barred'; door: number; count: number }
  | { type: 'knockWrong'; door: number; ghost: boolean; left: number } | { type: 'success' } | { type: 'fail' };

export const KNOCK_TIME = 95;
export const KNOCKS_NEED = 8;
export const KNOCK_REACH = 1.7;
const PACE = { gap: 0.62, first: 1.2, between: 1.3, answer: 3.6 };
const LIVES = 3;
export const HUMAN = 3;
export const GHOST = 4;

/** Người gõ ba, quỷ gõ bốn. Nghe cửa nào gõ thì chạy tới, đếm cho đủ: ba tiếng mở cho người vào, bốn tiếng chèn cửa lại. */
export class KnockRitual {
  timeLeft = KNOCK_TIME;
  count = 0;
  lives = LIVES;
  /** Lượt nào gõ mấy tiếng. */
  plan: number[] = [];
  call: { door: number; times: number; /** Đã nghe được mấy tiếng. */ heard: number; next: number; left: number } | null = null;
  private turn = 0;
  private wait = PACE.first;
  private lastDoor = -1;
  private over = false;

  constructor(readonly doors: Vec2[], private rng: () => number) { this.deal(); }

  /** Gõ xong hẳn rồi, trả lời được. */
  get rung(): boolean { return !!this.call && this.call.heard >= this.call.times && this.call.next <= 0; }
  near(player: Vec2): number { let b = -1; this.doors.forEach((d, i) => { if (dist(d, player) <= KNOCK_REACH && (b < 0 || dist(d, player) < dist(this.doors[b]!, player))) b = i; }); return b; }

  step(dt: number, { player, interact, attack }: { player: Vec2; interact: boolean; attack: boolean }): KnockEvent[] {
    if (this.over) return [];
    const out: KnockEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    const c = this.call;
    if (!c) { if ((this.wait -= dt) <= 0) this.ring(); }
    else if (!this.rung) {
      if (interact !== attack && this.near(player) === c.door) this.judge(interact, out); else if ((c.next -= dt) <= 0) {
        if (c.heard < c.times) { c.heard++; c.next = PACE.gap; out.push({ type: 'doorKnock', door: c.door, nth: c.heard }); if (c.heard === c.times) c.next = PACE.gap * 1.25; } else out.push({ type: 'knockOver', door: c.door });
      }
    } else if (interact !== attack && this.near(player) === c.door) this.judge(interact, out);
    else if ((c.left -= dt) <= 0) this.miss(c.door, c.times === GHOST, out);
    if (this.count >= KNOCKS_NEED) { this.over = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.over = true; out.push({ type: 'fail' }); }
    return out;
  }

  /** Tám lượt đầu bốn người bốn quỷ trộn lẫn; sai thì có thêm lượt bù. */
  private deal(): void {
    const n = Array.from({ length: KNOCKS_NEED }, (_, i) => ({ n: i % 2 ? HUMAN : GHOST, k: this.rng() })).sort((a, b) => a.k - b.k).map((x) => x.n);
    this.plan = [...n, ...Array.from({ length: LIVES }, () => (this.rng() < 0.5 ? HUMAN : GHOST))];
  }

  private ring(): void {
    let door = Math.floor(this.rng() * this.doors.length) % this.doors.length;
    if (door === this.lastDoor) door = (door + 1) % this.doors.length;
    this.lastDoor = door;
    this.call = { door, times: this.plan[this.turn++ % this.plan.length]!, heard: 0, next: 0, left: PACE.answer };
  }

  private judge(open: boolean, out: KnockEvent[]): void {
    const c = this.call!; const ghost = c.times === GHOST;
    if (open === ghost) return this.miss(c.door, ghost, out);
    this.count++;
    out.push(open ? { type: 'letIn', door: c.door, count: this.count } : { type: 'barred', door: c.door, count: this.count });
    this.rest();
  }

  private miss(door: number, ghost: boolean, out: KnockEvent[]): void { this.lives--; out.push({ type: 'knockWrong', door, ghost, left: this.lives }); this.rest(); }
  private rest(): void { this.call = null; this.wait = PACE.between; }
}
