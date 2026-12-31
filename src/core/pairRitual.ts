import { dist, type Vec2 } from './types';

export type PairEvent =
  | { type: 'pairBeat'; nurse: boolean; dog: boolean } | { type: 'pairHit'; count: number } | { type: 'pairMiss'; left: number } | { type: 'success' } | { type: 'fail' };

export const PAIR_TIME = 75;
export const PAIR_NEED = 6;
export const PAIR_REACH = 2.5;
const BEAT = { first: 1.4, swell: 0.85, lit: 0.55, rest: 0.45 };
const LIVES = 3;

/** Quỷ đồng sinh: giết một con thì con kia nuôi nó sống lại. Hổ Tử kề đao bên kia, đợi hai trái tim cùng sáng thì cả hai cùng đánh. */
export class PairRitual {
  timeLeft = PAIR_TIME;
  count = 0;
  lives = LIVES;
  /** Tim nào nổi lên ở nhịp này: y tá, chó điên. */
  beat: [boolean, boolean] = [false, false];
  /** Đã ra đòn trong nhịp này rồi. */
  struck = false;
  private clock = -BEAT.first;
  private lonely = 0;
  private over = false;

  constructor(readonly body: Vec2, private rng: () => number) { this.deal(); }

  /** Mỗi tim sáng tới đâu, 0 tới 1: phồng dần rồi cháy bừng. */
  get glow(): [number, number] {
    const k = this.clock < 0 ? 0 : this.clock < BEAT.swell ? (this.clock / BEAT.swell) * 0.55 : this.clock < BEAT.swell + BEAT.lit ? 1 : 0;
    return [this.beat[0] ? k : 0, this.beat[1] ? k : 0];
  }
  get lit(): [boolean, boolean] { const g = this.glow; return [g[0] >= 1, g[1] >= 1]; }
  near(player: Vec2): boolean { return dist(player, this.body) <= PAIR_REACH; }

  step(dt: number, { player, attack }: { player: Vec2; attack: boolean }): PairEvent[] {
    if (this.over) return [];
    const out: PairEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    const before = this.clock;
    this.clock += dt;
    if (before < BEAT.swell && this.clock >= BEAT.swell) out.push({ type: 'pairBeat', nurse: this.beat[0], dog: this.beat[1] });
    if (attack && !this.struck && this.near(player) && this.clock >= 0 && this.clock < BEAT.swell + BEAT.lit) {
      this.struck = true;
      const [a, b] = this.lit;
      if (a && b) out.push({ type: 'pairHit', count: ++this.count }); else out.push({ type: 'pairMiss', left: --this.lives });
    }
    if (this.clock >= BEAT.swell + BEAT.lit + BEAT.rest) { this.clock = 0; this.deal(); }
    if (this.count >= PAIR_NEED) { this.over = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.over = true; out.push({ type: 'fail' }); }
    return out;
  }

  /** Quá hai nhịp lẻ liên tiếp thì nhịp sau chắc chắn cả hai cùng sáng. */
  private deal(): void {
    const k = this.rng();
    const both = this.lonely >= 2 || (this.lonely > 0 && k < 0.4);
    this.lonely = both ? 0 : this.lonely + 1;
    this.beat = both ? [true, true] : k < 0.7 ? [true, false] : [false, true];
    this.struck = false;
  }
}
