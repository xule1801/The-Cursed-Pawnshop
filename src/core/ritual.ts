import { dist, type Vec2 } from './types';

export type RitualEvent =
  | { type: 'lampLit'; index: number } | { type: 'shadowSealed'; index: number }
  | { type: 'shadowEscaped'; index: number } | { type: 'success' } | { type: 'fail' };

export interface RitualLamp { pos: Vec2; state: 'off' | 'lit' | 'sealed'; window: number }

export const RITUAL_TIME = 30;
export const SHADOW_WINDOW = 5;
export const LIGHT_RANGE = 1.5;
export const THROW_RANGE = 3;

export class ShadowRitual {
  timeLeft = RITUAL_TIME;
  readonly lamps: RitualLamp[];
  private done = false;

  constructor(lamps: Vec2[]) {
    this.lamps = lamps.map((pos) => ({ pos, state: 'off', window: 0 }));
  }

  step(dt: number, input: { playerPos: Vec2; light: boolean; throwRice: boolean; rice: number }): RitualEvent[] {
    if (this.done) return [];
    const out: RitualEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.lamps.forEach((l, index) => {
      if (l.state !== 'lit') return;
      l.window -= dt;
      if (l.window <= 0) {
        l.state = 'off';
        l.window = 0;
        out.push({ type: 'shadowEscaped', index });
      }
    });
    if (input.light) {
      const index = this.nearest(input.playerPos, 'off', LIGHT_RANGE);
      if (index >= 0) {
        this.lamps[index]!.state = 'lit';
        this.lamps[index]!.window = SHADOW_WINDOW;
        out.push({ type: 'lampLit', index });
      }
    }
    if (input.throwRice && input.rice > 0) {
      const index = this.nearest(input.playerPos, 'lit', THROW_RANGE);
      if (index >= 0) {
        this.lamps[index]!.state = 'sealed';
        out.push({ type: 'shadowSealed', index });
      }
    }
    if (this.lamps.every((l) => l.state === 'sealed')) {
      this.done = true;
      out.push({ type: 'success' });
    } else if (this.timeLeft <= 0 || input.rice <= 0) {
      this.done = true;
      out.push({ type: 'fail' });
    }
    return out;
  }

  /** Đèn gần nhất ở trạng thái cho trước trong tầm, hoặc -1. */
  nearest(p: Vec2, state: RitualLamp['state'], range: number): number {
    let best = -1;
    let bestD = range;
    this.lamps.forEach((l, i) => {
      const d = dist(p, l.pos);
      if (l.state === state && d <= bestD) { best = i; bestD = d; }
    });
    return best;
  }
}
