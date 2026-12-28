import { dist, type Vec2 } from './types';

export type KnotEvent =
  | { type: 'knotTied'; peg: number; n: number } | { type: 'knotsDone' } | { type: 'untied'; peg: number; left: number } | { type: 'snarled'; left: number; peg: number }
  | { type: 'roundDone'; round: number } | { type: 'emberWarn'; at: Vec2 } | { type: 'emberFell'; at: Vec2 } | { type: 'singed' }
  | { type: 'success' } | { type: 'fail' };

export const KNOT_TIME = 80;
/** Số nút bà ta buộc ở mỗi lượt. */
export const ROUNDS = [3, 4, 5] as const;
/** Gỡ sai từng này lần là chỉ rối hẳn. */
export const SNARLS = 3;
export const PEG_REACH = 1.2;
export const EMBER_WARN = 1.1;
export const EMBER_RADIUS = 0.95;
const TIE = 0.8;
const EMBER_EVERY = [3.2, 4.4] as const;
const SINGE = 5;
const PRESS_CD = 0.35;

/** Phùng nhị bà buộc chỉ đỏ lên từng cọc. Nút buộc sau cùng thì gỡ trước tiên. */
export class KnotRitual {
  timeLeft = KNOT_TIME;
  state: 'show' | 'untie' = 'show';
  round = 0;
  /** Các cọc theo đúng thứ tự bà ta buộc. */
  knots: number[] = [];
  /** Lúc xem: đã buộc tới nút thứ mấy. */
  shown = 0;
  /** Lúc gỡ: đã gỡ được mấy nút. */
  undone = 0;
  snarls = SNARLS;
  ember: { at: Vec2; left: number } | null = null;
  private tick = 0.6;
  private nextEmber = 2.5;
  private cd = 0;
  private done = false;

  constructor(readonly pegs: Vec2[], private rng: () => number) { this.deal(); }

  private deal(): void {
    const pool = this.pegs.map((_, i) => i);
    this.knots = [];
    while (this.knots.length < Math.min(ROUNDS[this.round]!, this.pegs.length)) this.knots.push(...pool.splice(Math.floor(this.rng() * pool.length) % pool.length, 1));
    this.replay();
  }
  private replay(): void { this.state = 'show'; this.shown = this.undone = 0; this.tick = 0.7; }

  /** Cọc trong tầm tay, hoặc -1. */
  peg(p: Vec2): number {
    let best = -1; let d = PEG_REACH;
    this.pegs.forEach((q, i) => { const k = dist(p, q); if (k <= d) { best = i; d = k; } });
    return best;
  }
  /** Nút trên cọc này còn chưa gỡ. */
  tied(peg: number): boolean { const i = this.knots.indexOf(peg); return i >= 0 && (this.state === 'show' ? i < this.shown : i < this.knots.length - this.undone); }

  step(dt: number, { player, interact }: { player: Vec2; interact: boolean }): KnotEvent[] {
    if (this.done) return [];
    const out: KnotEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.cd = Math.max(0, this.cd - dt);
    this.burn(dt, player, out);
    if (this.state === 'show') {
      if ((this.tick -= dt) <= 0) {
        this.tick = TIE;
        if (this.shown < this.knots.length) out.push({ type: 'knotTied', peg: this.knots[this.shown]!, n: ++this.shown });
        else { this.state = 'untie'; out.push({ type: 'knotsDone' }); }
      }
    } else if (interact && this.cd <= 0) {
      const i = this.peg(player);
      if (i >= 0 && this.tied(i)) {
        this.cd = PRESS_CD;
        if (i !== this.knots[this.knots.length - 1 - this.undone]) { out.push({ type: 'snarled', left: --this.snarls, peg: i }); this.replay(); }
        else {
          this.undone++;
          out.push({ type: 'untied', peg: i, left: this.knots.length - this.undone });
          if (this.undone >= this.knots.length) {
            out.push({ type: 'roundDone', round: ++this.round });
            if (this.round >= ROUNDS.length) { this.done = true; out.push({ type: 'success' }); return out; }
            this.deal();
          }
        }
      }
    }
    if (this.snarls <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  /** Giấy tiền cháy rơi xuống chỗ đang đứng. */
  private burn(dt: number, p: Vec2, out: KnotEvent[]): void {
    if (this.ember) {
      if ((this.ember.left -= dt) > 0) return;
      const { at } = this.ember;
      this.ember = null;
      this.nextEmber = EMBER_EVERY[0] + (EMBER_EVERY[1] - EMBER_EVERY[0]) * this.rng();
      out.push({ type: 'emberFell', at });
      if (dist(p, at) <= EMBER_RADIUS) { this.timeLeft = Math.max(0, this.timeLeft - SINGE); out.push({ type: 'singed' }); }
    } else if ((this.nextEmber -= dt) <= 0) {
      this.ember = { at: { ...p }, left: EMBER_WARN };
      out.push({ type: 'emberWarn', at: { ...p } });
    }
  }
}
