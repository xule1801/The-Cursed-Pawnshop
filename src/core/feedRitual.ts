import { dist, type Vec2 } from './types';

export type FeedEvent =
  | { type: 'bonePicked' } | { type: 'boneSnatched' } | { type: 'boneBurnt'; count: number } | { type: 'fed'; amount: number; count: number }
  | { type: 'gazeWarn' } | { type: 'gaze' } | { type: 'gazeShut' } | { type: 'entranced'; left: number }
  | { type: 'jarOpen' } | { type: 'jarHit'; count: number } | { type: 'success' } | { type: 'fail' };

export const FEED_TIME = 75;
export const BONES = 5;
export const FED_MAX = 3;
export const JAR_HITS = 3;
export const LOOKS = 3;
export const SNATCH_REACH = 1.4;
export const FIRE_REACH = 1.4;
export const JAR_REACH = 1.6;
export const GAZE_WARN = 1;
/** Góc quay mặt về phía nàng tính là đang nhìn (cos). */
const SEEN = 0.45;
const CARRY = 1.15;
const HURRY = 1.7;
const LOAD = 1.2;
const OPEN = 1.7;
const JAB_CD = 0.45;
const NEXT = [5, 7.5] as const;

/** Đại Xỏa mộng du, bưng xương từ xô đỏ tới bể cho nàng trong bình. Giật lấy mà đốt, nàng mở mắt thì quay đi. */
export class FeedRitual {
  timeLeft = FEED_TIME;
  state: 'feed' | 'jar' = 'feed';
  man: Vec2;
  /** Người ấy đang bưng xương hay đang quay lại xô. */
  carrying = false;
  holding = false;
  burnt = 0;
  fed = 0;
  jabs = 0;
  looks = LOOKS;
  gaze: 'shut' | 'warn' | 'open' = 'shut';
  gazeLeft: number;
  private load = LOAD;
  private caught = false;
  private cd = 0;
  private done = false;

  constructor(readonly bucket: Vec2, readonly tank: Vec2, readonly fire: Vec2, private rng: () => number) {
    this.man = { ...bucket };
    this.gazeLeft = this.next();
  }

  private next(): number { return NEXT[0] + (NEXT[1] - NEXT[0]) * this.rng(); }
  /** Đứng đây, quay mặt thế này thì có nhìn thấy nàng không. */
  sees(p: Vec2, facing: number): boolean {
    const d = dist(p, this.tank) || 1;
    return ((this.tank.x - p.x) * Math.sin(facing) + (this.tank.z - p.z) * Math.cos(facing)) / d > SEEN;
  }

  step(dt: number, { player, facing, interact, attack }: { player: Vec2; facing: number; interact: boolean; attack: boolean }): FeedEvent[] {
    if (this.done) return [];
    const out: FeedEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.cd = Math.max(0, this.cd - dt);
    this.look(dt, player, facing, out);
    if (this.state === 'feed') this.walk(dt, out);
    if (interact && this.state === 'feed') {
      if (this.holding && dist(player, this.fire) <= FIRE_REACH) {
        this.holding = false;
        out.push({ type: 'boneBurnt', count: ++this.burnt });
        if (this.burnt >= BONES) { this.state = 'jar'; this.carrying = false; out.push({ type: 'jarOpen' }); }
      } else if (!this.holding && this.carrying && dist(player, this.man) <= SNATCH_REACH) {
        this.holding = true;
        this.carrying = false;
        out.push({ type: 'boneSnatched' });
      }
    }
    if (attack && this.state === 'jar' && this.gaze === 'shut' && this.cd <= 0 && dist(player, this.tank) <= JAR_REACH) {
      this.cd = JAB_CD;
      out.push({ type: 'jarHit', count: ++this.jabs });
      if (this.jabs >= JAR_HITS) { this.done = true; out.push({ type: 'success' }); return out; }
      // Bị đâm là nàng mở mắt ngay
      this.gaze = 'warn'; this.gazeLeft = GAZE_WARN; out.push({ type: 'gazeWarn' });
    }
    if (this.fed >= FED_MAX || this.looks <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private look(dt: number, p: Vec2, facing: number, out: FeedEvent[]): void {
    this.gazeLeft -= dt;
    if (this.gaze === 'open' && !this.caught && this.sees(p, facing)) {
      this.caught = true;
      this.holding = false;
      out.push({ type: 'entranced', left: --this.looks });
    }
    if (this.gazeLeft > 0) return;
    if (this.gaze === 'shut') { this.gaze = 'warn'; this.gazeLeft = GAZE_WARN; out.push({ type: 'gazeWarn' }); }
    else if (this.gaze === 'warn') { this.gaze = 'open'; this.gazeLeft = OPEN; this.caught = false; out.push({ type: 'gaze' }); }
    else { this.gaze = 'shut'; this.gazeLeft = this.next(); out.push({ type: 'gazeShut' }); }
  }

  private walk(dt: number, out: FeedEvent[]): void {
    const to = this.carrying ? this.tank : this.bucket;
    const stop = this.carrying ? 0.9 : 0.05;
    const d = dist(this.man, to);
    if (d > stop) {
      const k = Math.min((this.carrying ? CARRY : HURRY) * dt, d - stop + 1e-4) / d;
      this.man = { x: this.man.x + (to.x - this.man.x) * k, z: this.man.z + (to.z - this.man.z) * k };
      this.load = LOAD;
      return;
    }
    if (this.carrying) { this.carrying = false; out.push({ type: 'fed', amount: 0, count: ++this.fed }); return; }
    if ((this.load -= dt) <= 0) { this.carrying = true; out.push({ type: 'bonePicked' }); }
  }
}
