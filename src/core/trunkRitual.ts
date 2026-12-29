import { dist, type Vec2 } from './types';

export type TrunkEvent =
  | { type: 'peek'; index: number } | { type: 'knelt' } | { type: 'hop'; from: number; to: number } | { type: 'landed'; index: number }
  | { type: 'trunkShut'; index: number; count: number } | { type: 'trunkBite'; index: number; left: number }
  | { type: 'cornered' } | { type: 'flipMiss' } | { type: 'flipped' } | { type: 'success' } | { type: 'fail' };

export const TRUNK_TIME = 95;
export const TRUNK_REACH = 1.35;
/** Giữ phím từng này giây mới khóa xong một rương. */
export const SHUT_NEED = 1.2;
export const HOP_TIME = 0.75;
export const PEEK_TIME = 0.9;
const STAY = [2.2, 3.4] as const;
const BITES = 3;
const FINE = 4;
const KNEEL = 1.3;
const LOOK = { cos: 0.6, near: 7 };
/** Lúc cùng đường nó xoay mặt theo mình, mỗi giây từng này rad. */
export const FLIP_TURN = 1.7;
export const FLIP_REACH = 1.75;
/** Phải lệch ra sau từng này rad mới úp được. */
export const FLIP_BEHIND = 1.9;
const GRIN = 2.4;

/** Hỉ thần nhảy qua lại giữa bảy rương hí phục. Khóa các rương trống cho nó hết chỗ, rồi vòng ra sau úp mặt nó xuống. */
export class TrunkRitual {
  timeLeft = TRUNK_TIME;
  state: 'hop' | 'corner' = 'hop';
  shut: boolean[];
  rub: number[];
  /** Rương nó đang nằm, hoặc sắp rơi vào. */
  at: number;
  /** Đang nhảy từ đâu, còn mấy giây thì rơi xuống. */
  hop: { from: number; left: number } | null = null;
  /** Đang hé nắp cười, còn mấy giây. */
  peeking = 0;
  knelt = 0;
  bites = BITES;
  pos: Vec2;
  yaw = 0;
  grin = 0;
  private stay = 2;
  private done = false;

  constructor(readonly chests: Vec2[], readonly center: Vec2, private rng: () => number) {
    this.shut = chests.map(() => false);
    this.rub = chests.map(() => 0);
    this.at = Math.floor(rng() * chests.length) % chests.length;
    this.pos = { ...chests[this.at]! };
  }

  get count(): number { return this.shut.filter(Boolean).length; }
  /** Rương còn mở đang đứng cạnh, hoặc -1. */
  chest(p: Vec2): number { return this.chests.findIndex((q, i) => !this.shut[i] && dist(q, p) <= TRUNK_REACH); }
  /** Lệch bao nhiêu so với mặt nó. */
  side(p: Vec2): number { const a = Math.atan2(p.x - this.pos.x, p.z - this.pos.z) - this.yaw; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); }

  step(dt: number, { player, facing, interact, attack }: { player: Vec2; facing: number; interact: boolean; attack: boolean }): TrunkEvent[] {
    if (this.done) return [];
    const out: TrunkEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.knelt = Math.max(0, this.knelt - dt);
    if (this.state === 'corner') this.corner(dt, player, attack, out);
    else {
      this.lock(dt, player, interact, out);
      if (this.state === 'hop') this.dance(dt, player, facing, out);
    }
    if (out.some((e) => e.type === 'flipped')) { this.done = true; out.push({ type: 'success' }); } else if (this.bites <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private lock(dt: number, p: Vec2, interact: boolean, out: TrunkEvent[]): void {
    const n = this.chest(p);
    this.rub = this.rub.map((v, i) => (i === n && interact && this.knelt <= 0 ? v + dt : Math.max(0, v - dt * 2)));
    if (n < 0 || this.rub[n]! < SHUT_NEED) return;
    this.rub[n] = 0;
    if (n === this.at) {
      this.timeLeft = Math.max(0, this.timeLeft - FINE);
      out.push({ type: 'trunkBite', index: n, left: --this.bites });
      if (!this.hop) this.leap(out);
      return;
    }
    this.shut[n] = true;
    out.push({ type: 'trunkShut', index: n, count: this.count });
    if (this.count < this.chests.length - 1) return;
    this.state = 'corner';
    this.hop = null;
    this.peeking = 0;
    this.pos = { ...this.center };
    this.yaw = Math.atan2(p.x - this.pos.x, p.z - this.pos.z);
    this.grin = GRIN;
    out.push({ type: 'cornered' });
  }

  private dance(dt: number, p: Vec2, facing: number, out: TrunkEvent[]): void {
    if (this.hop) {
      const a = this.chests[this.hop.from]!; const b = this.chests[this.at]!;
      this.hop.left -= dt;
      const k = Math.min(1, 1 - this.hop.left / HOP_TIME);
      this.pos = { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k };
      if (this.hop.left > 0) return;
      this.hop = null;
      this.stay = STAY[0] + (STAY[1] - STAY[0]) * this.rng();
      out.push({ type: 'landed', index: this.at });
      return;
    }
    if (this.peeking > 0) {
      if ((this.peeking -= dt) > 0) return;
      this.peeking = 0;
      const d = dist(p, this.pos) || 1;
      const c = ((this.pos.x - p.x) * Math.sin(facing) + (this.pos.z - p.z) * Math.cos(facing)) / d;
      if (c >= LOOK.cos && d <= LOOK.near) { this.knelt = KNEEL; out.push({ type: 'knelt' }); }
      this.leap(out);
      return;
    }
    if ((this.stay -= dt) > 0) return;
    this.peeking = PEEK_TIME;
    out.push({ type: 'peek', index: this.at });
  }

  private leap(out: TrunkEvent[]): void {
    const free = this.chests.map((_, i) => i).filter((i) => !this.shut[i] && i !== this.at);
    const to = free[Math.floor(this.rng() * free.length) % free.length]!;
    const from = this.at;
    this.peeking = 0;
    this.at = to;
    this.hop = { from, left: HOP_TIME };
    out.push({ type: 'hop', from, to });
  }

  private corner(dt: number, p: Vec2, attack: boolean, out: TrunkEvent[]): void {
    const off = Math.atan2(p.x - this.pos.x, p.z - this.pos.z) - this.yaw;
    const d = Math.atan2(Math.sin(off), Math.cos(off));
    if (attack && dist(p, this.pos) <= FLIP_REACH && this.knelt <= 0) {
      if (Math.abs(d) >= FLIP_BEHIND) { out.push({ type: 'flipped' }); return; }
      out.push({ type: 'flipMiss' });
    }
    this.yaw += Math.sign(d) * Math.min(Math.abs(d), FLIP_TURN * dt);
    // Đứng trước mặt nó quá lâu thì khuỵu gối
    this.grin = Math.abs(d) < 0.9 ? this.grin - dt : Math.min(GRIN, this.grin + dt);
    if (this.grin > 0) return;
    this.grin = GRIN;
    this.knelt = KNEEL;
    this.timeLeft = Math.max(0, this.timeLeft - FINE);
    out.push({ type: 'knelt' });
  }
}
