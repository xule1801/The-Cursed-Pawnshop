import { dist, type Vec2 } from './types';

export type MoonEvent =
  | { type: 'moonBow' } | { type: 'moonWarn' } | { type: 'moonLook' } | { type: 'moonCaught'; left: number } | { type: 'moonCut'; at: number; count: number } | { type: 'success' } | { type: 'fail' };

export const MOON_TIME = 95;
export const MOON_NEED = 4;
export const MOON_REACH = 1.7;
export const MOON_HOLD = 2.4;
const MOON = { bow: 3.1, more: 1.4, warn: 0.7, look: 1.8, longer: 0.8, grace: 0.25, slack: 0.14 };
const LIVES = 3;

/** Mặc áo liệm trà trộn: cương thi cúi lạy trăng thì đi, chúng ngẩng lên thì đứng im như chúng. Lần tới gốc cây cắt đủ bốn cái rễ đỏ. */
export class MoonRitual {
  timeLeft = MOON_TIME;
  count = 0;
  lives = LIVES;
  mood: 'bow' | 'warn' | 'look' = 'bow';
  roots: { at: Vec2; hold: number; cut: boolean }[];
  private left: number;
  private age = 0;
  private drift = 0;
  private seen = false;
  private last: Vec2 | null = null;
  private over = false;

  constructor(roots: Vec2[], private rng: () => number) { this.roots = roots.map((at) => ({ at: { ...at }, hold: 0, cut: false })); this.left = MOON.bow + MOON.more * rng(); }

  near(player: Vec2): number { let b = -1; this.roots.forEach((r, i) => { if (!r.cut && dist(r.at, player) <= MOON_REACH && (b < 0 || dist(r.at, player) < dist(this.roots[b]!.at, player))) b = i; }); return b; }

  step(dt: number, { player, interact }: { player: Vec2; interact: boolean }): MoonEvent[] {
    if (this.over) return [];
    const out: MoonEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.age += dt;
    const moved = this.last ? dist(this.last, player) : 0;
    this.last = { ...player };
    const at = this.near(player);
    if (this.mood === 'look') {
      if (this.age > MOON.grace && !this.seen) {
        this.drift += moved;
        if (this.drift > MOON.slack || (interact && at >= 0)) { this.seen = true; this.lives--; for (const r of this.roots) if (!r.cut) r.hold = 0; out.push({ type: 'moonCaught', left: this.lives }); }
      }
    } else if (interact && at >= 0) {
      const r = this.roots[at]!;
      if ((r.hold += dt) >= MOON_HOLD) { r.cut = true; this.count++; out.push({ type: 'moonCut', at, count: this.count }); }
    }
    if ((this.left -= dt) <= 0) this.turn(out);
    if (this.count >= MOON_NEED) { this.over = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.over = true; out.push({ type: 'fail' }); }
    return out;
  }

  private turn(out: MoonEvent[]): void {
    this.age = this.drift = 0; this.seen = false;
    if (this.mood === 'bow') { this.mood = 'warn'; this.left = MOON.warn; out.push({ type: 'moonWarn' }); }
    else if (this.mood === 'warn') { this.mood = 'look'; this.left = MOON.look + MOON.longer * this.rng(); out.push({ type: 'moonLook' }); }
    else { this.mood = 'bow'; this.left = MOON.bow + MOON.more * this.rng(); out.push({ type: 'moonBow' }); }
  }
}
