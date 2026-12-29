import { dist, type Vec2 } from './types';

export type TrailEvent =
  | { type: 'treadStart' } | { type: 'treadStep'; at: Vec2; yaw: number } | { type: 'eyeBroken'; index: number; count: number } | { type: 'eyeHeld'; index: number }
  | { type: 'treadCaught'; left: number; by: 'heel' | 'print' } | { type: 'success' } | { type: 'fail' };

export const TRAIL_TIME = 80;
/** Dấu chân giẫm lại đúng chỗ mình đứng trước đó từng này giây. */
export const EYE_LAG = 1.5;
export const EYE_RADIUS = 0.75;
export const EYE_OPEN = 3;
export const EYE_SHUT = 1.5;
/** Vết máu còn ướt từng này giây, giẫm phải là bị giữ chân. */
export const PRINT_LIFE = 2.6;
const PRINT_GAP = 0.5;
const PRINT_TOUCH = 0.34;
const HEEL = 0.5;
const REST = 2;
const HURTS = 3;
const FINE = 4;

/** Dấu chân máu đi lại đúng đường người chơi vừa đi. Dắt nó giẫm lên năm trận nhãn lúc nắp đang mở, đừng đứng lại, đừng cắt qua vết máu còn ướt. */
export class TrailRitual {
  timeLeft = TRAIL_TIME;
  eyes: { at: Vec2; broken: boolean; phase: number }[];
  tread: Vec2 | null = null;
  prints: { at: Vec2; yaw: number; left: number }[] = [];
  hurts = HURTS;
  private t = 0;
  private rest = 0.6;
  private began = 0;
  private path: { t: number; at: Vec2 }[] = [];
  private last: Vec2 | null = null;
  private held = -1;
  private done = false;

  constructor(eyes: Vec2[], rng: () => number) {
    this.eyes = eyes.map((at) => ({ at: { ...at }, broken: false, phase: rng() * (EYE_OPEN + EYE_SHUT) }));
  }

  /** Nắp trận nhãn mở tới đâu: 0 là đóng kín, 1 là mở hẳn. */
  open(i: number): number {
    const k = (this.t + this.eyes[i]!.phase) % (EYE_OPEN + EYE_SHUT);
    return k < EYE_OPEN ? Math.min(1, k / 0.35, (EYE_OPEN - k) / 0.35) : 0;
  }
  get broken(): number { return this.eyes.filter((e) => e.broken).length; }

  step(dt: number, { player }: { player: Vec2 }): TrailEvent[] {
    if (this.done) return [];
    const out: TrailEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.t += dt;
    this.prints = this.prints.filter((q) => (q.left -= dt) > 0);
    if (this.rest > 0) { if ((this.rest -= dt) <= 0) { this.path = []; this.began = this.t; this.last = null; out.push({ type: 'treadStart' }); } } else {
      this.path.push({ t: this.t, at: { ...player } });
      while (this.path.length > 1 && this.path[1]!.t <= this.t - EYE_LAG) this.path.shift();
      if (this.t - this.began >= EYE_LAG) this.stamp(player, out);
    }
    if (this.broken === this.eyes.length) { this.done = true; out.push({ type: 'success' }); } else if (this.hurts <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private stamp(p: Vec2, out: TrailEvent[]): void {
    const at = this.path[0]!.at;
    this.tread = { ...at };
    if (!this.last || dist(this.last, at) >= PRINT_GAP) {
      const yaw = this.last ? Math.atan2(at.x - this.last.x, at.z - this.last.z) : 0;
      this.prints.push({ at: { ...at }, yaw, left: PRINT_LIFE });
      this.last = { ...at };
      out.push({ type: 'treadStep', at: { ...at }, yaw });
    }
    const n = this.eyes.findIndex((e) => !e.broken && dist(e.at, at) <= EYE_RADIUS);
    if (n >= 0 && this.open(n) > 0.3) { this.eyes[n]!.broken = true; out.push({ type: 'eyeBroken', index: n, count: this.broken }); } else if (n >= 0 && n !== this.held) out.push({ type: 'eyeHeld', index: n });
    this.held = n;
    const heel = dist(p, at) <= HEEL;
    if (!heel && !this.prints.some((q) => dist(q.at, p) <= PRINT_TOUCH)) return;
    this.hurts--;
    this.timeLeft = Math.max(0, this.timeLeft - FINE);
    this.tread = null;
    this.prints = [];
    this.rest = REST;
    out.push({ type: 'treadCaught', left: this.hurts, by: heel ? 'heel' : 'print' });
  }
}
