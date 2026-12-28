import { dist, type Vec2 } from './types';

export type JarEvent =
  | { type: 'crawled'; at: Vec2 } | { type: 'knocked'; count: number; at: Vec2 } | { type: 'wrongWall'; left: number; at: Vec2 } | { type: 'wallOpen'; at: Vec2 }
  | { type: 'roachOut'; at: Vec2 } | { type: 'jarred'; count: number; at: Vec2 } | { type: 'jarMissed' } | { type: 'roachGone'; left: number } | { type: 'cageReady' }
  | { type: 'success' } | { type: 'fail' };

export const JAR_TIME = 80;
export const KNOCKS = 3;
export const STINGS = 3;
export const ROACHES = 4;
/** Để lọt từng này con là chúng tản khắp nhà. */
export const ESCAPES = 4;
export const PANEL_REACH = 1.25;
export const LID_REACH = 1;
export const CAGE_REACH = 1.4;
const ROACH_SPEED = 2.3;
/** Chạy một đoạn rồi khựng lại nghe ngóng. */
const DART = 0.95;
const FREEZE = 0.4;
const KNOCK_CD = 0.5;
const LID_CD = 0.6;
const CRAWL = 1.3;
const CRAWL_REST = 1.1;

/** Gõ đúng mảng tường gián chui vào, úp lọ bắt bốn con gián sống, rồi đem cho gà trống. */
export class JarRitual {
  timeLeft = JAR_TIME;
  state: 'wall' | 'catch' | 'cage' = 'wall';
  /** Mảng tường giấu bọc vải gai. */
  readonly real: number;
  /** Con gián dẫn đường đang bò vào tường. */
  crawler: { at: Vec2; from: Vec2; t: number } | null = null;
  roach: { at: Vec2; to: number; yaw: number; still: boolean } | null = null;
  knocks = 0;
  stings = STINGS;
  jarred = 0;
  escapes = ESCAPES;
  private beat = 0;
  private wait = 0.7;
  private cd = 0;
  private lastCrack = -1;
  private done = false;

  constructor(readonly panels: Vec2[], readonly cracks: Vec2[], readonly cage: Vec2, private rng: () => number) { this.real = Math.floor(rng() * panels.length) % panels.length; }

  /** Mảng tường trong tầm gõ, hoặc -1. */
  panel(p: Vec2): number {
    let best = -1; let d = PANEL_REACH;
    this.panels.forEach((q, i) => { const k = dist(p, q); if (k <= d) { best = i; d = k; } });
    return best;
  }

  step(dt: number, { player, interact, attack }: { player: Vec2; interact: boolean; attack: boolean }): JarEvent[] {
    if (this.done) return [];
    const out: JarEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.cd = Math.max(0, this.cd - dt);
    if (this.state === 'wall') this.search(dt, player, attack, out);
    else if (this.state === 'catch') this.chase(dt, player, interact, out);
    else if (interact && dist(player, this.cage) <= CAGE_REACH) { this.done = true; out.push({ type: 'success' }); return out; }
    if (this.stings <= 0 || this.escapes <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private search(dt: number, p: Vec2, attack: boolean, out: JarEvent[]): void {
    const goal = this.panels[this.real]!;
    if (this.crawler) {
      const c = this.crawler;
      c.t += dt;
      const k = Math.min(1, c.t / CRAWL);
      c.at = { x: c.from.x + (goal.x - c.from.x) * k, z: c.from.z + (goal.z - c.from.z) * k };
      if (c.t > CRAWL + 0.35) { this.crawler = null; this.wait = CRAWL_REST; }
    } else if ((this.wait -= dt) <= 0) {
      const from = this.cracks[Math.floor(this.rng() * this.cracks.length) % this.cracks.length]!;
      const k = Math.min(1, 3 / (dist(from, goal) || 1));
      const at = { x: goal.x + (from.x - goal.x) * k, z: goal.z + (from.z - goal.z) * k };
      this.crawler = { at: { ...at }, from: at, t: 0 };
      out.push({ type: 'crawled', at: { ...at } });
    }
    const i = attack && this.cd <= 0 ? this.panel(p) : -1;
    if (i < 0) return;
    this.cd = KNOCK_CD;
    const at = { ...this.panels[i]! };
    if (i !== this.real) { out.push({ type: 'wrongWall', left: --this.stings, at }); return; }
    out.push({ type: 'knocked', count: ++this.knocks, at });
    if (this.knocks < KNOCKS) return;
    this.crawler = null;
    this.state = 'catch';
    this.wait = 0.9;
    out.push({ type: 'wallOpen', at });
  }

  private chase(dt: number, p: Vec2, interact: boolean, out: JarEvent[]): void {
    const r = this.roach;
    if (!r) {
      if ((this.wait -= dt) <= 0) {
        // Chọn khe ở xa để còn kịp đuổi
        const at = { ...this.panels[this.real]! };
        const far = this.cracks.map((_, i) => i).filter((i) => i !== this.lastCrack).sort((a, b) => dist(this.cracks[b]!, at) - dist(this.cracks[a]!, at)).slice(0, 2);
        const to = far[Math.floor(this.rng() * far.length) % far.length]!;
        this.lastCrack = to;
        this.beat = 0;
        this.roach = { at, to, yaw: 0, still: false };
        out.push({ type: 'roachOut', at: { ...at } });
      }
    } else {
      this.beat = (this.beat + dt) % (DART + FREEZE);
      r.still = this.beat > DART;
      const goal = this.cracks[r.to]!;
      const d = dist(r.at, goal);
      if (d < 0.15) {
        this.roach = null;
        this.wait = 1;
        out.push({ type: 'roachGone', left: --this.escapes });
      } else if (!r.still) {
        const yaw = Math.atan2(goal.x - r.at.x, goal.z - r.at.z) + (d > 1 ? Math.sin(this.timeLeft * 7) * 0.55 : 0);
        r.yaw = yaw;
        const k = Math.min(d, ROACH_SPEED * dt);
        r.at = { x: r.at.x + Math.sin(yaw) * k, z: r.at.z + Math.cos(yaw) * k };
      }
    }
    if (!interact || this.cd > 0) return;
    this.cd = LID_CD;
    if (!this.roach || dist(p, this.roach.at) > LID_REACH) { out.push({ type: 'jarMissed' }); return; }
    out.push({ type: 'jarred', count: ++this.jarred, at: { ...this.roach.at } });
    this.roach = null;
    this.wait = 0.9;
    if (this.jarred >= ROACHES) { this.state = 'cage'; out.push({ type: 'cageReady' }); }
  }
}
