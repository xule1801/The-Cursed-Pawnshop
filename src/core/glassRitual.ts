import { dist, type Vec2 } from './types';

export type GlassEvent =
  | { type: 'glassUp' } | { type: 'batAsh'; left: number } | { type: 'cryWarn'; at: Vec2 } | { type: 'cryOut' } | { type: 'glassCracked'; left: number }
  | { type: 'perched'; at: Vec2 }
  | { type: 'success' } | { type: 'fail' };

export const GLASS_TIME = 65;
/** Năm con dơi khắc sau lưng gương, tan hết thì lộ mặt thật. */
export const BATS = 5;
/** Gương chịu được từng này tiếng gào. */
export const CRACKS = 3;
/** Đứng gần hơn mức này gương mới bắt được mặt nó. */
export const GLASS_REACH = 3.4;
/** Soi đủ từng này giây thì một con dơi tan. */
export const GAZE_NEED = 2.4;
export const CRY_WARN = 0.95;
const CRY_EVERY = [1.1, 1.9] as const;
const CONE = 0.8;
const FLY = 6.5;

/** Giữ gương đồng soi thẳng mặt dơi yêu; nó há miệng sắp gào thì hạ gương xuống kẻo vỡ. */
export class GlassRitual {
  timeLeft = GLASS_TIME;
  at: Vec2;
  /** Nó đang bay sang chỗ đậu khác. */
  flying = false;
  bats = BATS;
  cracks = CRACKS;
  gaze = 0;
  raised = false;
  cry: { left: number } | null = null;
  private perch = 0;
  private cryIn: number;
  private done = false;

  constructor(readonly perches: Vec2[], private rng: () => number) {
    this.perch = Math.floor(rng() * perches.length) % perches.length;
    this.at = { ...perches[this.perch]! };
    this.cryIn = CRY_EVERY[0];
  }

  /** Gương đang bắt trúng mặt nó. */
  catches(p: Vec2, facing: number): boolean {
    const d = dist(p, this.at);
    if (this.flying || d > GLASS_REACH) return false;
    return d < 0.3 || ((this.at.x - p.x) * Math.sin(facing) + (this.at.z - p.z) * Math.cos(facing)) / d >= CONE;
  }

  step(dt: number, { player, facing, interact }: { player: Vec2; facing: number; interact: boolean }): GlassEvent[] {
    if (this.done) return [];
    const out: GlassEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (interact && !this.raised) out.push({ type: 'glassUp' });
    this.raised = interact;
    this.fly(dt, out);
    this.scream(dt, out);
    if (this.raised && this.catches(player, facing) && (this.gaze += dt) >= GAZE_NEED) this.burn(out);
    if (this.bats <= 0) { this.done = true; out.push({ type: 'success' }); } else if (this.cracks <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private burn(out: GlassEvent[]): void {
    this.gaze = 0;
    out.push({ type: 'batAsh', left: --this.bats });
    this.perch = (this.perch + 1 + (Math.floor(this.rng() * (this.perches.length - 1)) % (this.perches.length - 1))) % this.perches.length;
    this.flying = true;
    this.cry = null;
    this.cryIn = CRY_EVERY[0];
  }

  private fly(dt: number, out: GlassEvent[]): void {
    if (!this.flying) return;
    const to = this.perches[this.perch]!; const d = dist(this.at, to);
    if (d > FLY * dt) { this.at = { x: this.at.x + ((to.x - this.at.x) / d) * FLY * dt, z: this.at.z + ((to.z - this.at.z) / d) * FLY * dt }; return; }
    this.at = { ...to }; this.flying = false;
    out.push({ type: 'perched', at: { ...to } });
  }

  private scream(dt: number, out: GlassEvent[]): void {
    if (this.flying) return;
    if (!this.cry) {
      if ((this.cryIn -= dt) <= 0) { this.cry = { left: CRY_WARN }; out.push({ type: 'cryWarn', at: { ...this.at } }); }
      return;
    }
    if ((this.cry.left -= dt) > 0) return;
    this.cry = null;
    this.cryIn = CRY_EVERY[0] + (CRY_EVERY[1] - CRY_EVERY[0]) * this.rng();
    out.push({ type: 'cryOut' });
    if (this.raised) { this.gaze = 0; out.push({ type: 'glassCracked', left: --this.cracks }); }
  }
}
