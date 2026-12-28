import { dist, type Vec2 } from './types';

export type RulerEvent =
  | { type: 'rulerTurn'; red: boolean } | { type: 'puppetOut'; at: Vec2 } | { type: 'puppetBroken'; count: number; at: Vec2 }
  | { type: 'pricked'; left: number; at: Vec2 } | { type: 'wardCut'; left: number } | { type: 'masterOut' } | { type: 'masterHit'; count: number }
  | { type: 'success' } | { type: 'fail' };

export const RULER_TIME = 70;
export const PUPPETS = 7;
export const MASTER_HITS = 3;
export const CUTS = 3;
export const PRICKS = 3;
export const RULER_REACH = 1.4;
export const RED = 1.35;
export const BLACK = 1.45;
const PUPPET_SPEED = 0.95;
const TOUCH = 0.55;
const SWING_CD = 0.45;
const SPAWN = [2.9, 3.9] as const;
const CONE = 0.2;

/** Rối gỗ ngậm dao chạy về phía người bị trù. Thước Lỗ Ban xoay cung đỏ, cung đen: chỉ gõ đúng cung đỏ. */
export class RulerRitual {
  timeLeft = RULER_TIME;
  state: 'puppets' | 'master' = 'puppets';
  red = false;
  /** Số giây còn lại của cung đang chỉ. */
  left = BLACK;
  puppets: { at: Vec2; yaw: number; id: number }[] = [];
  broken = 0;
  hits = 0;
  cuts = CUTS;
  pricks = PRICKS;
  private spawnIn = 0.8;
  private born = 0;
  private cd = 0;
  private lastDoor = -1;
  private done = false;

  constructor(readonly doors: Vec2[], readonly ward: Vec2, readonly master: Vec2, private rng: () => number) {}

  /** Con rối gần nhất trong tầm thước và ở trước mặt, hoặc -1. */
  target(p: Vec2, facing: number): number {
    let best = -1; let bestD = RULER_REACH;
    this.puppets.forEach((q, i) => { const d = dist(q.at, p); if (d <= bestD && this.ahead(p, facing, q.at)) { best = i; bestD = d; } });
    return best;
  }
  private ahead(p: Vec2, facing: number, q: Vec2): boolean {
    const d = dist(p, q);
    return d < 0.3 || ((q.x - p.x) * Math.sin(facing) + (q.z - p.z) * Math.cos(facing)) / d > CONE;
  }

  step(dt: number, { player, facing, attack }: { player: Vec2; facing: number; attack: boolean }): RulerEvent[] {
    if (this.done) return [];
    const out: RulerEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.cd = Math.max(0, this.cd - dt);
    if (attack && this.cd <= 0) this.strike(player, facing, out);
    if ((this.left -= dt) <= 0) { this.red = !this.red; this.left = this.red ? RED : BLACK; out.push({ type: 'rulerTurn', red: this.red }); }
    if (this.state === 'puppets') this.march(dt, out);
    if (this.hits >= MASTER_HITS) { this.done = true; out.push({ type: 'success' }); return out; }
    if (this.cuts <= 0 || this.pricks <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private strike(p: Vec2, facing: number, out: RulerEvent[]): void {
    const i = this.state === 'puppets' ? this.target(p, facing) : -1;
    const main = this.state === 'master' && dist(p, this.master) <= RULER_REACH && this.ahead(p, facing, this.master);
    if (i < 0 && !main) return;
    this.cd = SWING_CD;
    const at = main ? this.master : this.puppets[i]!.at;
    if (!this.red) { out.push({ type: 'pricked', left: --this.pricks, at: { ...at } }); return; }
    if (main) { out.push({ type: 'masterHit', count: ++this.hits }); return; }
    this.puppets.splice(i, 1);
    out.push({ type: 'puppetBroken', count: ++this.broken, at: { ...at } });
    if (this.broken >= PUPPETS) { this.puppets = []; this.state = 'master'; out.push({ type: 'masterOut' }); }
  }

  private march(dt: number, out: RulerEvent[]): void {
    if ((this.spawnIn -= dt) <= 0 && this.puppets.length < 3 && this.broken + this.puppets.length < PUPPETS) {
      this.spawnIn = SPAWN[0] + (SPAWN[1] - SPAWN[0]) * this.rng();
      let n = Math.floor(this.rng() * this.doors.length);
      if (n === this.lastDoor) n = (n + 1) % this.doors.length;
      this.lastDoor = n;
      const at = { ...this.doors[n]! };
      this.puppets.push({ at, yaw: 0, id: this.born++ });
      out.push({ type: 'puppetOut', at: { ...at } });
    }
    this.puppets = this.puppets.filter((q) => {
      const d = dist(q.at, this.ward);
      if (d <= TOUCH) { out.push({ type: 'wardCut', left: --this.cuts }); return false; }
      q.yaw = Math.atan2(this.ward.x - q.at.x, this.ward.z - q.at.z);
      const k = (PUPPET_SPEED * dt) / d;
      q.at = { x: q.at.x + (this.ward.x - q.at.x) * k, z: q.at.z + (this.ward.z - q.at.z) * k };
      return true;
    });
  }
}
