import { dist, type Vec2 } from './types';

export type LidEvent =
  | { type: 'lidUp'; at: number } | { type: 'lidShut'; at: number } | { type: 'lidSlip'; at: number } | { type: 'lidNail'; at: number; nails: number } | { type: 'lidDone'; at: number; count: number }
  | { type: 'lidOut'; at: number; left: number } | { type: 'success' } | { type: 'fail' };

export interface Lid { at: Vec2; /** Nắp hé tới đâu, 1 là bật tung. */ open: number; nails: number; done: boolean; /** Còn nằm yên bao lâu. */ calm: number; shut: boolean }

export const LID_TIME = 95;
export const LIDS_NEED = 8;
export const NAILS = 3;
export const LID_REACH = 1.9;
const LID = { rise: 0.11, faster: 0.012, press: 1.3, closed: 0.05, calm: 2.4, more: 3, tap: 0.5, /** Nhiều nhất mấy nắp cùng hé một lúc. */ most: 3 };
const LIVES = 3;

/** Tám cỗ quan tài cùng cựa. Nắp nào hé thì giữ phím ấn xuống cho kín, kín rồi mới đóng đinh gỗ đào; ba đinh là yên hẳn. */
export class LidRitual {
  timeLeft = LID_TIME;
  count = 0;
  lives = LIVES;
  lids: Lid[];
  private tap = 0;
  private over = false;

  constructor(coffins: Vec2[], private rng: () => number) {
    this.lids = coffins.map((at) => ({ at: { ...at }, open: 0, nails: 0, done: false, calm: 0.4 + 5 * rng(), shut: true }));
  }

  /** Nắp chưa đóng xong gần nhất trong tầm tay. */
  near(player: Vec2): number { let b = -1; this.lids.forEach((l, i) => { if (!l.done && dist(l.at, player) <= LID_REACH && (b < 0 || dist(l.at, player) < dist(this.lids[b]!.at, player))) b = i; }); return b; }

  step(dt: number, { player, interact, attack }: { player: Vec2; interact: boolean; attack: boolean }): LidEvent[] {
    if (this.over) return [];
    const out: LidEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.tap = Math.max(0, this.tap - dt);
    const mine = this.near(player);
    this.lids.forEach((l, i) => {
      if (l.done) return;
      if (interact && i === mine && l.open > 0) {
        l.open = Math.max(0, l.open - LID.press * dt);
        if (l.open <= LID.closed) { l.open = 0; l.shut = true; l.calm = LID.calm + LID.more * this.rng(); out.push({ type: 'lidShut', at: i }); }
        return;
      }
      if ((l.calm -= dt) > 0) return;
      if (l.shut && this.lids.filter((x) => !x.done && !x.shut).length >= LID.most) return;
      if (l.shut && l.open <= LID.closed) { l.shut = false; out.push({ type: 'lidUp', at: i }); }
      l.shut = false;
      l.open += (LID.rise + LID.faster * this.count) * dt;
      if (l.open < 1) return;
      this.lives--;
      l.open = 0; l.shut = true; l.nails = 0; l.calm = LID.calm + LID.more * this.rng();
      out.push({ type: 'lidOut', at: i, left: this.lives });
    });
    const l = this.lids[mine];
    if (l) l.shut = l.open <= LID.closed;
    if (attack && !interact && l && !l.done && this.tap <= 0) {
      this.tap = LID.tap;
      if (!l.shut) out.push({ type: 'lidSlip', at: mine });
      else {
        l.nails++;
        out.push({ type: 'lidNail', at: mine, nails: l.nails });
        if (l.nails >= NAILS) { l.done = true; this.count++; out.push({ type: 'lidDone', at: mine, count: this.count }); }
      }
    }
    if (this.count >= LIDS_NEED) { this.over = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.over = true; out.push({ type: 'fail' }); }
    return out;
  }
}
