import { dist, type Vec2 } from './types';

export type ShoeEvent =
  | { type: 'songWarn'; seconds: number } | { type: 'songTurn'; shoe: number }
  | { type: 'heelCut'; shoe: number; cuts: number; at: Vec2 } | { type: 'shoeStill'; shoe: number; at: Vec2 } | { type: 'scissorSlip'; at: Vec2 }
  | { type: 'stomped'; at: Vec2 } | { type: 'lockBare' } | { type: 'lockHit'; count: number; at: Vec2 } | { type: 'success' } | { type: 'fail' };
export interface Shoe {
  pos: Vec2; cuts: number; yaw: number;
  /** Đang bật nhảy còn từng này giây; hết thì đứng nghỉ. */
  hop: number; rest: number; dir: Vec2;
}
interface Area { minX: number; maxX: number; minZ: number; maxZ: number }

export const SHOE_TIME = 60;
export const CUTS_EACH = 3;
export const LOCK_HITS = 4;
export const SNIP_REACH = 1.35;
export const LOCK_REACH = 1.7;
const SING = [3.8, 5.2] as const;
/** Chỉ còn một chiếc thì nó im được từng này giây rồi lại hát. */
const REST_SONG = 2.6;
const WARN = 0.7;
const HOP = 0.34;
const REST = 0.62;
const HOP_SPEED = 3.7;
const CHASE = 1.75;
const TOUCH = 0.55;
const DAZE = 1.4;
const SNIP_CD = 0.5;
const SLIP_COST = 2.5;
const STOMP_COST = 3;

/** Hai chiếc giày, một nữ một nam. Chiếc đang hát thì đuổi theo người và cắt không đứt; chiếc im thì bỏ chạy. Cắt gót xong cả hai thì đập khóa đá. */
export class ShoeRitual {
  timeLeft = SHOE_TIME;
  state: 'dance' | 'lock' = 'dance';
  readonly shoes: [Shoe, Shoe];
  /** Chiếc đang hát; -1 là cả hai cùng im. */
  singing = 0;
  /** Số giây nữa thì tiếng hát đổi; 0 là chưa sắp đổi. */
  warn = 0;
  hits = 0;
  private left: number;
  private daze = 1;
  private cd = 0;
  private done = false;

  constructor(readonly box: Area, readonly lock: Vec2, private rng: () => number) {
    const z = (box.minZ + box.maxZ) / 2;
    const at = (k: number): Shoe => ({ pos: { x: box.minX + (box.maxX - box.minX) * k, z }, cuts: 0, yaw: 0, hop: 0, rest: REST * k, dir: { x: 1, z: 0 } });
    this.shoes = [at(0.2), at(0.8)];
    this.left = this.span();
  }

  private span(): number { return SING[0] + (SING[1] - SING[0]) * this.rng(); }

  step(dt: number, { player, attack }: { player: Vec2; attack: boolean }): ShoeEvent[] {
    if (this.done) return [];
    const out: ShoeEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.cd = Math.max(0, this.cd - dt);
    if (this.state === 'lock') this.smash(player, attack, out);
    else {
      this.song(dt, out);
      this.move(dt, player, out);
      if (attack && this.cd <= 0) this.snip(player, out);
    }
    if (!this.done && this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private song(dt: number, out: ShoeEvent[]): void {
    this.left -= dt;
    if (this.left > WARN) { this.warn = 0; return; }
    if (this.warn <= 0) out.push({ type: 'songWarn', seconds: this.left });
    this.warn = Math.max(0.001, this.left);
    if (this.left > 0) return;
    this.warn = 0;
    const live = this.shoes.findIndex((s) => s.cuts < CUTS_EACH);
    const both = this.shoes.every((s) => s.cuts < CUTS_EACH);
    this.singing = both ? 1 - Math.max(0, this.singing) : this.singing === live ? -1 : live;
    this.left = !both && this.singing < 0 ? REST_SONG + WARN : this.span();
    this.daze = 0.4;
    out.push({ type: 'songTurn', shoe: this.singing });
  }

  private go(s: Shoe, dir: Vec2, d: number): void {
    const { box } = this;
    s.pos = { x: Math.min(box.maxX, Math.max(box.minX, s.pos.x + dir.x * d)), z: Math.min(box.maxZ, Math.max(box.minZ, s.pos.z + dir.z * d)) };
    s.yaw = Math.atan2(dir.x, dir.z);
  }

  private move(dt: number, player: Vec2, out: ShoeEvent[]): void {
    this.daze = Math.max(0, this.daze - dt);
    this.shoes.forEach((s, i) => {
      if (s.cuts >= CUTS_EACH) return;
      const d = dist(s.pos, player) || 1;
      if (i === this.singing) {
        if (this.daze > 0) return;
        this.go(s, { x: (player.x - s.pos.x) / d, z: (player.z - s.pos.z) / d }, Math.min(d, CHASE * dt));
        if (dist(s.pos, player) > TOUCH) return;
        this.daze = DAZE;
        this.timeLeft = Math.max(0, this.timeLeft - STOMP_COST);
        out.push({ type: 'stomped', at: { ...s.pos } });
        return;
      }
      if (s.hop > 0) { s.hop -= dt; this.go(s, s.dir, HOP_SPEED * dt); if (s.hop <= 0) s.rest = REST; return; }
      s.rest -= dt;
      if (s.rest > 0) return;
      s.hop = HOP;
      s.dir = this.away(s.pos, player);
    });
  }

  /** Nhảy tránh người, nhưng sắp đụng tường thì lách sang bên còn trống. */
  private away(from: Vec2, player: Vec2): Vec2 {
    const { box } = this;
    const start = this.rng() * Math.PI * 2;
    let best = { x: 0, z: 1 };
    let top = -Infinity;
    for (let i = 0; i < 12; i++) {
      const a = start + (i / 12) * Math.PI * 2;
      const dir = { x: Math.sin(a), z: Math.cos(a) };
      const p = { x: from.x + dir.x * HOP * HOP_SPEED, z: from.z + dir.z * HOP * HOP_SPEED };
      if (p.x < box.minX || p.x > box.maxX || p.z < box.minZ || p.z > box.maxZ) continue;
      const v = Math.min(3, dist(p, player)) + this.rng() * 0.8;
      if (v > top) { top = v; best = dir; }
    }
    return best;
  }

  private snip(player: Vec2, out: ShoeEvent[]): void {
    const near = this.shoes.map((s, i) => ({ s, i, d: dist(s.pos, player) })).filter((q) => q.s.cuts < CUTS_EACH && q.d <= SNIP_REACH);
    // Có chiếc im trong tầm thì kéo luôn nhắm vào chiếc đó
    const hit = near.sort((a, b) => Number(a.i === this.singing) - Number(b.i === this.singing) || a.d - b.d)[0];
    if (!hit) return;
    this.cd = SNIP_CD;
    const at = { ...hit.s.pos };
    if (hit.i === this.singing) {
      this.timeLeft = Math.max(0, this.timeLeft - SLIP_COST);
      out.push({ type: 'scissorSlip', at });
      return;
    }
    hit.s.cuts++;
    hit.s.rest = 0;
    hit.s.hop = 0;
    out.push({ type: 'heelCut', shoe: hit.i, cuts: hit.s.cuts, at });
    if (hit.s.cuts < CUTS_EACH) return;
    out.push({ type: 'shoeStill', shoe: hit.i, at });
    if (this.shoes.some((s) => s.cuts < CUTS_EACH)) return;
    this.state = 'lock';
    this.singing = -1;
    this.warn = 0;
    out.push({ type: 'lockBare' });
  }

  private smash(player: Vec2, attack: boolean, out: ShoeEvent[]): void {
    if (!attack || this.cd > 0 || dist(player, this.lock) > LOCK_REACH) return;
    this.cd = SNIP_CD;
    this.hits++;
    out.push({ type: 'lockHit', count: this.hits, at: { ...this.lock } });
    if (this.hits >= LOCK_HITS) { this.done = true; out.push({ type: 'success' }); }
  }
}
