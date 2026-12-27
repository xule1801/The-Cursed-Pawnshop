import { dist, type Vec2 } from './types';

export type WellEvent =
  | { type: 'parrot'; mark: number; doll: number } | { type: 'garlic'; mark: number } | { type: 'dollTrick'; mark: number }
  | { type: 'ropeCut'; mark: number } | { type: 'success' } | { type: 'fail' };

export const WELL_TIME = 70;
export const WELL_REACH = 1.75;
export const MARK_REACH = 1.4;
/** Kéo liền tay thì từng này giây là lọ lên tới miệng giếng. */
const HAUL = 19;
const SLIP = 0.012;
const CALM = [3.4, 4.8] as const;
export const COMES_IN = 4;
const CUT_LOSS = 0.55;
const TRICK_LOSS = 0.12;
const TRICK_TIME = 3;
const THROW_CD = 0.6;

/** Kéo lọ phong hồn khỏi giếng. Kẻ quét rác mò tới cắt dây từ một trong bốn mốc; vẹt gọi đúng mốc, búp bê đứng ở mốc sai. */
export class WellRitual {
  timeLeft = WELL_TIME;
  /** Lọ đã lên được bao nhiêu phần, 0 tới 1. */
  depth = 0;
  hauling = false;
  /** Mốc kẻ quét rác đang mò tới; -1 là chưa thấy. */
  at = -1;
  doll = -1;
  /** Số giây nữa thì nó cắt dây. */
  left = 0;
  private next: number;
  private last = -1;
  private cd = 0;
  private done = false;

  constructor(readonly center: Vec2, readonly marks: Vec2[], private rng: () => number) { this.next = this.calm(); }

  private calm(): number { return CALM[0] + (CALM[1] - CALM[0]) * this.rng(); }
  /** Đang đứng ở mốc nào; -1 là không ở mốc nào. */
  reach(p: Vec2): number { return this.marks.findIndex((m) => dist(m, p) <= MARK_REACH); }

  step(dt: number, { player, attack, interact }: { player: Vec2; attack: boolean; interact: boolean }): WellEvent[] {
    if (this.done) return [];
    const out: WellEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.cd = Math.max(0, this.cd - dt);
    this.hauling = interact && dist(player, this.center) <= WELL_REACH;
    this.depth = this.hauling ? this.depth + dt / HAUL : Math.max(0, this.depth - SLIP * dt);
    if (this.depth >= 1) { this.depth = 1; this.done = true; return [{ type: 'success' }]; }
    if (this.at < 0) {
      if ((this.next -= dt) <= 0) this.come(out);
    } else {
      this.left -= dt;
      if (attack && this.cd <= 0) this.toss(this.reach(player), out);
      if (this.at >= 0 && this.left <= 0) {
        this.depth = Math.max(0, this.depth - CUT_LOSS);
        out.push({ type: 'ropeCut', mark: this.at });
        this.calmDown();
      }
    }
    if (this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private calmDown(): void { this.at = this.doll = -1; this.next = this.calm(); }

  private come(out: WellEvent[]): void {
    const n = this.marks.length;
    const other = (not: number) => { const list = this.marks.map((_, i) => i).filter((i) => i !== not); return list[Math.floor(this.rng() * list.length) % list.length]!; };
    this.at = this.last < 0 ? Math.floor(this.rng() * n) % n : other(this.last);
    this.last = this.at;
    this.doll = other(this.at);
    this.left = COMES_IN;
    out.push({ type: 'parrot', mark: this.at, doll: this.doll });
  }

  private toss(i: number, out: WellEvent[]): void {
    if (i < 0) return;
    this.cd = THROW_CD;
    if (i === this.at) { out.push({ type: 'garlic', mark: i }); this.calmDown(); return; }
    if (i !== this.doll) return;
    this.doll = -1;
    this.depth = Math.max(0, this.depth - TRICK_LOSS);
    this.timeLeft = Math.max(0, this.timeLeft - TRICK_TIME);
    out.push({ type: 'dollTrick', mark: i });
  }
}
