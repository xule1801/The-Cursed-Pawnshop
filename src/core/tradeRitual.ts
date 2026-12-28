import { dist, type Vec2 } from './types';

export type CallKind = 'single' | 'mimic' | 'deal';
export type TradeEvent =
  | { type: 'offered'; round: number } | { type: 'croak'; kind: CallKind } | { type: 'dealt'; count: number }
  | { type: 'slip'; left: number } | { type: 'dealMissed' } | { type: 'success' } | { type: 'fail' };

export const TRADE_TIME = 72;
export const DEALS = 3;
export const SLIPS = 3;
export const PLINTH_REACH = 1.4;
/** Đi xa bệ quá từng này mét nó mới tin là bỏ đi thật. */
export const LEAVE = 2.8;
export const DEAL_WINDOW = 2.8;
const DECOY_WINDOW = 2;
const GAP = [1, 1.7] as const;

/** Đặt giá lên bệ rồi quay lưng bỏ đi. Cóc đá kêu cò kè, nhại tiếng gật; chỉ khi cả hang sáng vàng nó mới chịu thật. */
export class TradeRitual {
  timeLeft = TRADE_TIME;
  state: 'offer' | 'haggle' = 'offer';
  deals = 0;
  slips = 0;
  call: { kind: CallKind; left: number } | null = null;
  private queue: CallKind[] = [];
  private wait = 0;
  private done = false;

  constructor(readonly plinth: Vec2, private rng: () => number) {}

  near(p: Vec2): boolean { return dist(p, this.plinth) <= PLINTH_REACH; }
  away(p: Vec2): boolean { return dist(p, this.plinth) >= LEAVE; }
  private gap(): number { return GAP[0] + (GAP[1] - GAP[0]) * this.rng(); }
  /** Lượt nào cũng có ít nhất một tiếng nhại trước tiếng gật thật. */
  private script(): CallKind[] {
    const list: CallKind[] = Array.from({ length: Math.floor(this.rng() * 3) }, () => 'single');
    list.splice(Math.floor(this.rng() * (list.length + 1)), 0, 'mimic');
    return [...list, 'deal'];
  }

  step(dt: number, { player, interact }: { player: Vec2; interact: boolean }): TradeEvent[] {
    if (this.done) return [];
    const out: TradeEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.state === 'offer') {
      if (interact && this.near(player)) { this.state = 'haggle'; this.call = null; this.queue = this.script(); this.wait = this.gap(); out.push({ type: 'offered', round: this.deals + 1 }); }
    } else if (interact && this.near(player)) {
      const real = this.call?.kind === 'deal';
      this.state = 'offer';
      this.call = null;
      if (real) {
        out.push({ type: 'dealt', count: ++this.deals });
        if (this.deals >= DEALS) { this.done = true; out.push({ type: 'success' }); return out; }
      } else {
        out.push({ type: 'slip', left: SLIPS - ++this.slips });
      }
    } else if (this.call) {
      if ((this.call.left -= dt) <= 0) {
        if (this.call.kind === 'deal') out.push({ type: 'dealMissed' });
        this.call = null;
        this.wait = this.gap();
      }
    } else if (this.away(player) && (this.wait -= dt) <= 0) {
      if (!this.queue.length) this.queue = this.script();
      const kind = this.queue.shift()!;
      this.call = { kind, left: kind === 'deal' ? DEAL_WINDOW : DECOY_WINDOW };
      out.push({ type: 'croak', kind });
    }
    if (this.slips >= SLIPS || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }
}
