import { dist, type Vec2 } from './types';

export type SnareEvent =
  | { type: 'snareSet'; at: number } | { type: 'snareLoose'; at: number } | { type: 'snareCaught'; at: number } | { type: 'snareStrike'; count: number } | { type: 'snareTorn'; at: number }
  | { type: 'snareHit'; left: number } | { type: 'success' } | { type: 'fail' };

export interface Snare { at: Vec2; /** Đã kéo dây được bao lâu. */ pull: number; /** Còn căng bao lâu nữa. */ armed: number }

export const SNARE_TIME = 90;
export const SNARES_NEED = 4;
export const SNARE_PULL = 0.7;
export const SNARE_REACH = 1.5;
export const SNARE_WHIP = 2.6;
const SNARE = { armed: 9, wide: 0.95, held: 2.6, speed: 2.5, faster: 0.2, touch: 0.85, back: 1.7, first: 1.6 };
const LIVES = 3;

/** Lão đạo ăn quả yêu, mù quáng đuổi theo người. Kéo dây căng lưới của chính lão, dụ lão chạy qua, lưới sập thì quất. */
export class SnareRitual {
  timeLeft = SNARE_TIME;
  count = 0;
  lives = LIVES;
  foe: { at: Vec2; yaw: number };
  /** Đang mắc trong lưới còn bao lâu; đang mắc ở lưới nào. */
  held = 0;
  caught = -1;
  snares: Snare[];
  private wait = SNARE.first;
  private over = false;

  constructor(from: Vec2, snares: Vec2[]) { this.foe = { at: { ...from }, yaw: 0 }; this.snares = snares.map((at) => ({ at: { ...at }, pull: 0, armed: 0 })); }

  /** Lưới chưa căng gần nhất trong tầm tay. */
  near(p: Vec2): number { let b = -1; this.snares.forEach((s, i) => { if (s.armed <= 0 && i !== this.caught && dist(s.at, p) <= SNARE_REACH && (b < 0 || dist(s.at, p) < dist(this.snares[b]!.at, p))) b = i; }); return b; }

  step(dt: number, { player, interact, attack }: { player: Vec2; interact: boolean; attack: boolean }): SnareEvent[] {
    if (this.over) return [];
    const out: SnareEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    const mine = interact ? this.near(player) : -1;
    this.snares.forEach((s, i) => {
      if (i === mine) { if ((s.pull += dt) >= SNARE_PULL) { s.pull = 0; s.armed = SNARE.armed; out.push({ type: 'snareSet', at: i }); } } else s.pull = 0;
      if (s.armed > 0 && i !== mine && (s.armed -= dt) <= 0) { s.armed = 0; out.push({ type: 'snareLoose', at: i }); }
    });
    const f = this.foe; const d = dist(f.at, player);
    if (this.held > 0) {
      this.held -= dt;
      if (attack && d <= SNARE_WHIP) { this.held = 0; this.count++; this.wait = SNARE.back; out.push({ type: 'snareStrike', count: this.count }); this.caught = -1; }
      else if (this.held <= 0) { this.held = 0; out.push({ type: 'snareTorn', at: this.caught }); this.caught = -1; this.wait = 0.4; }
    } else if (this.wait > 0) this.wait -= dt;
    else {
      const go = Math.min(d, (SNARE.speed + SNARE.faster * this.count) * dt);
      if (d > 1e-6) { f.yaw = Math.atan2(player.x - f.at.x, player.z - f.at.z); f.at.x += ((player.x - f.at.x) / d) * go; f.at.z += ((player.z - f.at.z) / d) * go; }
      const net = this.snares.findIndex((s) => s.armed > 0 && dist(s.at, f.at) <= SNARE.wide);
      if (net >= 0) { this.snares[net]!.armed = 0; this.held = SNARE.held; this.caught = net; f.at = { ...this.snares[net]!.at }; out.push({ type: 'snareCaught', at: net }); }
      else if (dist(f.at, player) <= SNARE.touch) { this.lives--; this.wait = SNARE.back; out.push({ type: 'snareHit', left: this.lives }); }
    }
    if (this.count >= SNARES_NEED) { this.over = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.over = true; out.push({ type: 'fail' }); }
    return out;
  }
}
