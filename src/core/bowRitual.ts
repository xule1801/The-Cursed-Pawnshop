import { dist, type Vec2 } from './types';

/** lui: nến vàng, làm y như lời xướng cho tượng khỏi ngờ. toi: nến xanh, phải làm ngược lại. */
export type Way = 'lui' | 'toi';
export type BowEvent =
  | { type: 'bowCue'; way: Way } | { type: 'bowTurn'; way: Way } | { type: 'clasped' }
  | { type: 'bowRight'; count: number; way: Way } | { type: 'bowWrong'; why: 'clasp' | 'way' | 'far'; at: Vec2 } | { type: 'success' } | { type: 'fail' };

export const BOWS = 6;
export const BOW_TIME = 50;
/** Bước ít nhất từng này mét thì mới tính là đã bước. */
export const BOW_STEP = 0.6;
export const BOW_RANGE = 3.2;
const REST = 0.9;
const BEAT = 2.9;
const FASTER = 0.09;
const TURN_AT = 0.42;
const TURN_ODDS = 0.45;
const WRONG_COST = 4;
/** Đã lệch khỏi chỗ lạy từng này thì nhịp sau đòi bước về, để không ai bị dồn vào bệ hay ra cửa. */
const LEASH = 0.7;

/** Lạy ngược: bà ta xướng "lùi", nhưng chỉ nến vàng mới lùi thật. Mõ gõ là chốt: đã chắp tay chưa, bước đúng phía chưa. */
export class BowRitual {
  timeLeft = BOW_TIME;
  state: 'rest' | 'beat' = 'rest';
  way: Way = 'lui';
  left = REST + 0.6;
  total = REST + 0.6;
  clasped = false;
  count = 0;
  /** Chỗ đứng lúc nến vừa đổi màu. */
  mark: Vec2 | null = null;
  private turn: number | null = null;
  private held = true;
  private done = false;

  constructor(readonly front: Vec2, readonly statue: Vec2, private rng: () => number) {}

  /** Đã bước về phía tượng bao nhiêu mét, tính từ `from`. */
  toward(p: Vec2, from: Vec2): number {
    const d = dist(this.front, this.statue) || 1;
    return ((p.x - from.x) * (this.statue.x - this.front.x) + (p.z - from.z) * (this.statue.z - this.front.z)) / d;
  }
  /** Đang đứng ở phía nào so với lúc nhịp bắt đầu; null là chưa bước đủ. */
  stance(p: Vec2): Way | null {
    if (!this.mark) return null;
    const k = this.toward(p, this.mark);
    return k >= BOW_STEP ? 'toi' : k <= -BOW_STEP ? 'lui' : null;
  }

  step(dt: number, { player, interact }: { player: Vec2; interact: boolean }): BowEvent[] {
    if (this.done) return [];
    const out: BowEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    const tap = interact && !this.held;
    this.held = interact;
    this.left -= dt;
    if (this.state === 'beat') {
      if (tap && !this.clasped) { this.clasped = true; out.push({ type: 'clasped' }); }
      if (this.turn !== null && this.left <= this.turn) {
        this.turn = null;
        this.way = this.way === 'lui' ? 'toi' : 'lui';
        out.push({ type: 'bowTurn', way: this.way });
      }
      if (this.left <= 0) this.judge(player, out);
    } else if (this.left <= 0) this.begin(player, out);
    if (!this.done && this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private begin(player: Vec2, out: BowEvent[]): void {
    const off = this.toward(player, this.front);
    const last: Way = off > LEASH ? 'lui' : off < -LEASH ? 'toi' : this.rng() < 0.5 ? 'lui' : 'toi';
    const turns = this.count > 0 && this.rng() < TURN_ODDS;
    this.state = 'beat';
    this.way = turns ? (last === 'lui' ? 'toi' : 'lui') : last;
    this.left = this.total = BEAT - this.count * FASTER;
    this.turn = turns ? this.total * (1 - TURN_AT) : null;
    this.clasped = false;
    this.mark = { ...player };
    out.push({ type: 'bowCue', way: this.way });
  }

  private judge(player: Vec2, out: BowEvent[]): void {
    const why = dist(player, this.front) > BOW_RANGE ? 'far' : !this.clasped ? 'clasp' : this.stance(player) !== this.way ? 'way' : null;
    if (why) {
      this.count = Math.max(0, this.count - 1);
      this.timeLeft = Math.max(0, this.timeLeft - WRONG_COST);
      out.push({ type: 'bowWrong', why, at: { ...player } });
    } else {
      this.count++;
      out.push({ type: 'bowRight', count: this.count, way: this.way });
      if (this.count >= BOWS) { this.done = true; out.push({ type: 'success' }); return; }
    }
    this.state = 'rest';
    this.left = this.total = REST;
    this.mark = null;
  }
}
