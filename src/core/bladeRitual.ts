import { dist, type Vec2 } from './types';

export type BladeEvent =
  | { type: 'mirrorSet'; index: number } | { type: 'mirrorShake'; index: number } | { type: 'mirrorHeld'; index: number } | { type: 'mirrorLost'; index: number }
  | { type: 'chopWarn' } | { type: 'chopHit' } | { type: 'chopMissed'; at: Vec2 } | { type: 'success' } | { type: 'fail' };

export const BLADE_TIME = 70;
export const MIRROR_RANGE = 1.5;
export const CHOP_WARN = 1;
export const CHOP_RADIUS = 1.3;
export const SHAKE_TIME = 1.9;
const CHOP_COST = 4;
/** Mỗi giây sát khí tan được bao nhiêu, theo số gương đang soi trúng. */
const RATE = [0, 0, 0.008, 0.02, 0.036];

/** Bốn gương đồng hắt nắng trưa lên quỷ đầu đao. Đao hất lệch gương, chém người tới gần. */
export class BladeRitual {
  timeLeft = BLADE_TIME;
  progress = 0;
  /** shake: số giây còn lại trước khi gương bị hất lệch. */
  readonly mirrors: { at: Vec2; aligned: boolean; shake: number | null }[];
  chop: { at: Vec2; left: number } | null = null;
  private nextShove = 4.5;
  private nextChop = 3;
  private done = false;

  constructor(readonly center: Vec2, mirrors: Vec2[], private rng: () => number) {
    this.mirrors = mirrors.map((at) => ({ at, aligned: false, shake: null }));
  }

  get lit(): number { return this.mirrors.filter((m) => m.aligned).length; }

  /** Gương gần nhất đang cần tới tay, trong tầm với. */
  reach(p: Vec2): number {
    let best = -1;
    let near = MIRROR_RANGE;
    this.mirrors.forEach((m, i) => { const d = dist(m.at, p); if ((!m.aligned || m.shake !== null) && d <= near) { near = d; best = i; } });
    return best;
  }

  step(dt: number, i: { player: Vec2; interact: boolean }): BladeEvent[] {
    if (this.done) return [];
    const out: BladeEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    const at = i.interact ? this.reach(i.player) : -1;
    if (at >= 0) {
      const m = this.mirrors[at]!;
      out.push({ type: m.aligned ? 'mirrorHeld' : 'mirrorSet', index: at });
      m.aligned = true;
      m.shake = null;
    }
    this.mirrors.forEach((m, index) => {
      if (m.shake === null || (m.shake -= dt) > 0) return;
      m.shake = null;
      m.aligned = false;
      out.push({ type: 'mirrorLost', index });
    });
    if ((this.nextShove -= dt) <= 0) {
      const up = this.mirrors.map((m, k) => ({ m, k })).filter(({ m }) => m.aligned && m.shake === null);
      const pick = up[Math.min(up.length - 1, Math.floor(this.rng() * up.length))];
      if (pick) { pick.m.shake = SHAKE_TIME; out.push({ type: 'mirrorShake', index: pick.k }); }
      this.nextShove = pick ? (this.progress > 0.5 ? 3.8 : 4.8) : 0.5;
    }
    this.swing(dt, i.player, out);
    this.progress = Math.min(1, this.progress + RATE[Math.min(4, this.lit)]! * dt);
    if (this.progress >= 1) { this.done = true; out.push({ type: 'success' }); }
    else if (this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private swing(dt: number, player: Vec2, out: BladeEvent[]): void {
    if (!this.chop) {
      if ((this.nextChop -= dt) > 0) return;
      this.chop = { at: { ...player }, left: CHOP_WARN };
      out.push({ type: 'chopWarn' });
      return;
    }
    if ((this.chop.left -= dt) > 0) return;
    const { at } = this.chop;
    this.chop = null;
    this.nextChop = 4 + this.rng() * 1.5;
    if (dist(player, at) > CHOP_RADIUS) { out.push({ type: 'chopMissed', at }); return; }
    this.timeLeft = Math.max(0, this.timeLeft - CHOP_COST);
    out.push({ type: 'chopHit' });
  }
}
