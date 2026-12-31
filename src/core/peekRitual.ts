import { dist, type Vec2 } from './types';

export type PeekEvent =
  | { type: 'pigPeek' } | { type: 'pigSealed'; index: number; count: number } | { type: 'pigWrong'; index: number; left: number } | { type: 'success' } | { type: 'fail' };

export const PEEK_TIME = 95;
export const GUILTY = 3;
export const PEEK_REACH = 1.9;
/** Cos của góc mà heo còn coi là đang bị người nhìn. */
const SEEN = 0;
const LIFT = { up: 1.8, down: 6 };
const SEAL = 1.1;
const LIVES = 3;

export interface Pig { at: Vec2; guilty: boolean; /** Ngẩng đầu tới đâu, 0 tới 1. */ up: number; seal: number; sealed: boolean; /** Bị dán nhầm, hoảng chạy vào góc. */ fled: boolean }

/** Heo khai trí chỉ dám ngẩng lên nhìn khi người quay lưng. Quay lưng lại, liếc ra sau, nhớ con nào rồi tới dán bùa. */
export class PeekRitual {
  timeLeft = PEEK_TIME;
  pigs: Pig[];
  lives = LIVES;
  private peeking = false;
  private over = false;

  constructor(pigs: Vec2[], rng: () => number) {
    this.pigs = pigs.map((at) => ({ at: { ...at }, guilty: false, up: 0, seal: 0, sealed: false, fled: false }));
    const order = this.pigs.map((g) => ({ g, k: rng() })).sort((a, b) => a.k - b.k);
    for (const { g } of order.slice(0, GUILTY)) g.guilty = true;
  }

  get count(): number { return this.pigs.filter((g) => g.sealed).length; }

  /** Con heo trong tầm với, ưu tiên con đang quay mặt vào; -1 nếu không có. */
  near(player: Vec2, facing: number): number {
    let best = -1; let least = Infinity;
    this.pigs.forEach((g, i) => {
      const d = dist(g.at, player); const cost = d - 0.8 * Math.cos(Math.atan2(g.at.x - player.x, g.at.z - player.z) - facing);
      if (!g.sealed && !g.fled && d <= PEEK_REACH && cost < least) { best = i; least = cost; }
    });
    return best;
  }

  step(dt: number, { player, facing, interact }: { player: Vec2; facing: number; interact: boolean }): PeekEvent[] {
    if (this.over) return [];
    const out: PeekEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    for (const g of this.pigs) {
      const watched = Math.cos(Math.atan2(g.at.x - player.x, g.at.z - player.z) - facing) > SEEN;
      const up = g.guilty && !g.sealed && !watched;
      g.up = up ? Math.min(1, g.up + LIFT.up * dt) : Math.max(0, g.up - LIFT.down * dt);
    }
    const now = this.pigs.some((g) => g.up > 0.6);
    if (now && !this.peeking) out.push({ type: 'pigPeek' });
    this.peeking = now;
    const i = interact ? this.near(player, facing) : -1;
    this.pigs.forEach((g, k) => { if (k !== i && !g.sealed) g.seal = Math.max(0, g.seal - 2 * dt); });
    if (i >= 0 && (this.pigs[i]!.seal += dt / SEAL) >= 1) this.press(i, out);
    if (this.count >= GUILTY) { this.over = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.over = true; out.push({ type: 'fail' }); }
    return out;
  }

  private press(index: number, out: PeekEvent[]): void {
    const g = this.pigs[index]!;
    if (g.guilty) { g.sealed = true; g.seal = 1; out.push({ type: 'pigSealed', index, count: this.count }); return; }
    g.fled = true; g.seal = 0; this.lives--;
    out.push({ type: 'pigWrong', index, left: this.lives });
  }
}
