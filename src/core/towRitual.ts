import { dist, type Vec2 } from './types';

export type TowEvent =
  | { type: 'towSpawn'; id: number } | { type: 'towPop'; at: Vec2 } | { type: 'towLure'; left: number } | { type: 'towHalf' } | { type: 'success' } | { type: 'fail' };

export interface Lure { id: number; at: Vec2 }

export const TOW_TIME = 85;
export const TOW_REACH = 2.1;
export const TOW_WHIP = 2.5;
const TOW = { pull: 0.95, from: 5, speed: 1.35, faster: 0.35, touch: 0.6, every: 3.1, quicker: 1.1, first: 1.2, slip: 1.6, most: 4 };
const LIVES = 3;

/** Dắt hồn người mê ngủ ra khỏi mộng: giữ phím kéo sợi chỉ đỏ về phía ánh sáng, bóng bay mặt cười sà tới dỗ thì đánh vỡ. */
export class TowRitual {
  timeLeft = TOW_TIME;
  lives = LIVES;
  /** Đã dắt đi được bao nhiêu mét. */
  gone = 0;
  readonly total: number;
  lures: Lure[] = [];
  pulling = false;
  private next = TOW.first;
  private id = 0;
  private half = false;
  private over = false;

  constructor(readonly path: Vec2[], private rng: () => number) { this.total = path.slice(1).reduce((n, p, i) => n + dist(p, path[i]!), 0); }

  /** Chỗ người mê đang đứng. */
  get soul(): Vec2 { return this.along(this.gone); }
  get progress(): number { return this.gone / this.total; }
  along(m: number): Vec2 {
    for (let i = 1; i < this.path.length; i++) { const a = this.path[i - 1]!; const b = this.path[i]!; const l = dist(a, b); if (m <= l) { const k = m / l; return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k }; } m -= l; }
    return { ...this.path.at(-1)! };
  }
  near(p: Vec2): boolean { return dist(p, this.soul) <= TOW_REACH; }
  /** Bóng bay gần tay nhất, trong tầm roi. */
  aim(p: Vec2): number { let b = -1; this.lures.forEach((l, i) => { if (dist(l.at, p) <= TOW_WHIP && (b < 0 || dist(l.at, p) < dist(this.lures[b]!.at, p))) b = i; }); return b; }

  step(dt: number, { player, interact, attack }: { player: Vec2; interact: boolean; attack: boolean }): TowEvent[] {
    if (this.over) return [];
    const out: TowEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.pulling = interact && !attack && this.near(player);
    if (this.pulling) this.gone = Math.min(this.total, this.gone + TOW.pull * dt);
    if (!this.half && this.progress >= 0.5) { this.half = true; out.push({ type: 'towHalf' }); }
    const soul = this.soul;
    if ((this.next -= dt) <= 0) {
      this.next = TOW.every - TOW.quicker * this.progress;
      if (this.lures.length < TOW.most) { const a = this.rng() * Math.PI * 2; this.lures.push({ id: ++this.id, at: { x: soul.x + Math.sin(a) * TOW.from, z: soul.z + Math.cos(a) * TOW.from } }); out.push({ type: 'towSpawn', id: this.id }); }
    }
    if (attack) { const i = this.aim(player); if (i >= 0) out.push({ type: 'towPop', at: this.lures.splice(i, 1)[0]!.at }); }
    const go = (TOW.speed + TOW.faster * this.progress) * dt;
    this.lures = this.lures.filter((l) => {
      const d = dist(l.at, soul); if (d > go) { l.at.x += ((soul.x - l.at.x) / d) * go; l.at.z += ((soul.z - l.at.z) / d) * go; }
      if (d > TOW.touch) return true;
      this.lives--; this.gone = Math.max(0, this.gone - TOW.slip); out.push({ type: 'towLure', left: this.lives });
      return false;
    });
    if (this.gone >= this.total) { this.over = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.over = true; out.push({ type: 'fail' }); }
    return out;
  }
}
