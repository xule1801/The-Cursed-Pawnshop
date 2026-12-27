import { dist, type Vec2 } from './types';

export interface Patrol { route: Vec2[]; speed: number; wait: number }
export interface Watcher { pos: Vec2; yaw: number; moving: boolean; alert: number }

export const SIGHT = 5.5;
export const HALF_ANGLE = 0.6;
/** Chạy thì tiếng chân vọng tới từng này mét, dù họ đang quay lưng. */
export const HEARING = 4;
export const CAUGHT_AFTER = 1.1;
const CALM = 0.7;

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Dân làng đi tuần: nhìn theo hình quạt trước mặt, nghe tiếng chạy. */
export class Watch {
  readonly people: Watcher[];
  private legs: { at: number; wait: number }[];

  constructor(private patrols: Patrol[], private blocked: (a: Vec2, b: Vec2) => boolean) {
    this.legs = patrols.map(() => ({ at: 1, wait: 0 }));
    this.people = patrols.map(({ route: [a, b] }) => ({ pos: { ...a! }, yaw: Math.atan2(b!.x - a!.x, b!.z - a!.z), moving: false, alert: 0 }));
  }

  /** Mức bị để ý cao nhất, 0–1. */
  get alert(): number { return Math.max(0, ...this.people.map((p) => p.alert)); }

  sees(p: Watcher, player: Vec2): boolean {
    const d = dist(p.pos, player);
    if (d > SIGHT || this.blocked(p.pos, player)) return false;
    return d < 0.8 || Math.abs(wrap(Math.atan2(player.x - p.pos.x, player.z - p.pos.z) - p.yaw)) <= HALF_ANGLE;
  }

  /** Trả về true đúng lúc người chơi bị bắt; khi đó mọi người thôi để ý. */
  step(dt: number, player: Vec2, running: boolean): boolean {
    let caught = false;
    this.people.forEach((p, i) => {
      const seen = this.sees(p, player);
      const heard = running && dist(p.pos, player) <= HEARING && !this.blocked(p.pos, player);
      if (seen || heard) {
        p.alert = Math.min(1, p.alert + dt / CAUGHT_AFTER);
        p.moving = false;
        p.yaw = wrap(p.yaw + wrap(Math.atan2(player.x - p.pos.x, player.z - p.pos.z) - p.yaw) * Math.min(1, dt * 4));
        if (p.alert >= 1) caught = true;
        return;
      }
      p.alert = Math.max(0, p.alert - dt * CALM);
      this.walk(dt, p, i);
    });
    if (caught) this.people.forEach((p) => { p.alert = 0; });
    return caught;
  }

  private walk(dt: number, p: Watcher, i: number): void {
    const { route, speed, wait } = this.patrols[i]!;
    const leg = this.legs[i]!;
    const to = route[leg.at]!;
    const d = dist(p.pos, to);
    p.moving = false;
    if (leg.wait > 0) { leg.wait -= dt; return; }
    if (d < 0.05) { leg.at = (leg.at + 1) % route.length; leg.wait = wait; return; }
    const turn = wrap(Math.atan2(to.x - p.pos.x, to.z - p.pos.z) - p.yaw);
    p.yaw = wrap(p.yaw + turn * Math.min(1, dt * 3));
    if (Math.abs(turn) > 0.5) return;
    p.moving = true;
    const k = Math.min(1, (speed * dt) / d);
    p.pos.x += (to.x - p.pos.x) * k;
    p.pos.z += (to.z - p.pos.z) * k;
  }
}
