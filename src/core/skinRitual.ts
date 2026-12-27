import { dist, type Vec2 } from './types';

export type SkinEvent =
  | { type: 'skinReach'; index: number } | { type: 'skinGrabbed'; at: Vec2 } | { type: 'jerkWarn' } | { type: 'skinJerk' } | { type: 'skinSnap' } | { type: 'skinLoose' }
  | { type: 'skinTorn'; at: Vec2; count: number } | { type: 'skinReached'; left: number } | { type: 'skinFlee'; from: Vec2 } | { type: 'skinAway' } | { type: 'success' } | { type: 'fail' };

export const SKIN_TIME = 85;
export const PULLS = 3;
export const VICTIM_HITS = 3;
export const GRAB_RANGE = 1.4;
export const BOX_RANGE = 1.3;
export const JERK_WARN = 0.5;
const REACH_TIME = 5.4;
const REACH_FAST = 4.2;
const REST = 1;
const LEASH = 2.6;
const PULL_TIME = 2.5;
const JERK_TIME = 0.85;
const SNAP_COST = 3;
const FLEE_SPEED = 2.5;
const GRACE = 0.5;

/** Bao da người bò dưới gầm, thò bàn tay da dài ra tìm đầu nạn nhân. Chụp lấy mà kéo: nó lơi thì ghì, nó giật thì nới. */
export class SkinRitual {
  timeLeft = SKIN_TIME;
  state: 'wait' | 'reach' | 'tug' | 'flee' = 'wait';
  /** Gầm xe nó đang nấp. */
  at = 0;
  /** Cánh tay da đã vươn được mấy phần tới đầu nạn nhân. */
  reach = 0;
  pull = 0;
  /** Độ căng; đầy là da đứt. */
  strain = 0;
  jerk: 'calm' | 'warn' | 'jerk' = 'calm';
  torn = 0;
  hurt = 0;
  /** Chỗ mảnh da đang bò lúc chạy trốn. */
  pos: Vec2;
  private wait = 1.2;
  private phase = 0;
  private grace = 0;
  private path: Vec2[] = [];
  private held = true;
  private done = false;

  constructor(readonly victim: Vec2, readonly holes: Vec2[], readonly river: Vec2, private rng: () => number) { this.pos = { ...holes[0]! }; this.at = -1; }

  get hole(): Vec2 { return this.holes[Math.max(0, this.at)]!; }
  /** Đầu ngón tay da, hoặc cả mảnh da khi nó bỏ chạy. */
  get tip(): Vec2 {
    if (this.state === 'flee') return this.pos;
    const h = this.hole;
    return { x: h.x + (this.victim.x - h.x) * this.reach, z: h.z + (this.victim.z - h.z) * this.reach };
  }
  /** Khoảng cách từ người chơi tới cánh tay da. */
  gap(p: Vec2): number {
    const h = this.hole;
    const t = this.tip;
    const [dx, dz] = [t.x - h.x, t.z - h.z];
    const k = Math.max(0, Math.min(1, ((p.x - h.x) * dx + (p.z - h.z) * dz) / Math.max(1e-6, dx * dx + dz * dz)));
    return dist(p, { x: h.x + dx * k, z: h.z + dz * k });
  }

  step(dt: number, i: { player: Vec2; attack: boolean; interact: boolean }): SkinEvent[] {
    if (this.done) return [];
    const out: SkinEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    const tap = i.attack && !this.held;
    this.held = i.attack;
    if (this.state === 'wait') { if ((this.wait -= dt) <= 0) this.next(out); }
    else if (this.state === 'reach') {
      this.reach = Math.min(1, this.reach + dt / (REACH_TIME + ((REACH_FAST - REACH_TIME) * this.torn) / (PULLS - 1)));
      if (this.reach >= 1) {
        this.hurt++;
        out.push({ type: 'skinReached', left: VICTIM_HITS - this.hurt });
        if (this.hurt >= VICTIM_HITS) { this.done = true; out.push({ type: 'fail' }); return out; }
        this.hide();
      } else if (tap && this.reach > 0.12 && this.gap(i.player) <= GRAB_RANGE) {
        this.state = 'tug';
        this.pull = 0.15;
        this.strain = 0.15;
        this.calm();
        out.push({ type: 'skinGrabbed', at: this.tip });
      }
    } else if (this.state === 'tug') this.tug(dt, i, out);
    else this.flee(dt, i, out);
    if (!this.done && this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private hide(): void { this.state = 'wait'; this.wait = REST; this.reach = 0; this.pull = 0; this.strain = 0; }
  private calm(): void { this.jerk = 'calm'; this.phase = 0.7 + this.rng() * 0.6; }

  private next(out: SkinEvent[]): void {
    const n = this.holes.length;
    const k = Math.min(n - 1, Math.floor(this.rng() * n));
    this.at = k === this.at ? (k + 1) % n : k;
    this.reach = 0;
    this.state = 'reach';
    out.push({ type: 'skinReach', index: this.at });
  }

  private tug(dt: number, i: { player: Vec2; attack: boolean }, out: SkinEvent[]): void {
    if ((this.phase -= dt) <= 0) {
      if (this.jerk === 'calm') { this.jerk = 'warn'; this.phase = JERK_WARN; out.push({ type: 'jerkWarn' }); }
      else if (this.jerk === 'warn') { this.jerk = 'jerk'; this.phase = JERK_TIME; out.push({ type: 'skinJerk' }); }
      else this.calm();
    }
    const wild = this.jerk === 'jerk';
    if (i.attack) {
      if (!wild) this.pull += dt / PULL_TIME;
      this.strain += dt * (wild ? 2.2 : 0.22);
    } else {
      this.pull = Math.max(0, this.pull - dt * 0.12);
      this.strain = Math.max(0, this.strain - dt * 0.9);
    }
    if (this.gap(i.player) > LEASH) { out.push({ type: 'skinLoose' }); this.hide(); return; }
    if (this.strain >= 1) { this.timeLeft = Math.max(0, this.timeLeft - SNAP_COST); out.push({ type: 'skinSnap' }); this.hide(); return; }
    if (this.pull < 1) return;
    this.torn++;
    out.push({ type: 'skinTorn', at: this.tip, count: this.torn });
    if (this.torn < PULLS) { this.hide(); return; }
    this.state = 'flee';
    this.grace = GRACE;
    this.pos = { ...this.hole };
    const far = [...this.holes].sort((a, b) => dist(b, this.pos) - dist(a, this.pos))[0]!;
    this.path = [far, this.river];
    out.push({ type: 'skinFlee', from: { ...this.pos } });
  }

  private flee(dt: number, i: { player: Vec2; interact: boolean }, out: SkinEvent[]): void {
    this.grace = Math.max(0, this.grace - dt);
    if (i.interact && this.grace <= 0 && dist(i.player, this.pos) <= BOX_RANGE) { this.done = true; out.push({ type: 'success' }); return; }
    const to = this.path[0]!;
    const d = dist(this.pos, to);
    const go = FLEE_SPEED * dt;
    if (d > go) { this.pos = { x: this.pos.x + ((to.x - this.pos.x) * go) / d, z: this.pos.z + ((to.z - this.pos.z) * go) / d }; return; }
    this.pos = { ...to };
    this.path.shift();
    if (this.path.length) return;
    this.torn = PULLS - 1;
    out.push({ type: 'skinAway' });
    this.hide();
  }
}
