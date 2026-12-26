import type { PerspectiveCamera } from 'three';
import type { Vec2 } from '../core/types';
import { inBox, type Box } from './collision';

const DISTANCE = 3.9;
const HEIGHT = 2.25;
const LOOK_HEIGHT = 1.35;

export const wrapAngle = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** Camera sau lưng. yaw là hướng nhìn: (sin yaw, cos yaw) trên mặt x, z. */
export class FollowCamera {
  yaw = 0;
  private d = DISTANCE;
  private shake = 0;

  constructor(private cam: PerspectiveCamera) {}

  snap(yaw: number): void { this.yaw = yaw; this.d = DISTANCE; }
  addShake(v: number): void { this.shake = Math.min(0.35, this.shake + v); }

  update(dt: number, player: Vec2, lookAt: Vec2 | null, turn: number, walls: Box[]): void {
    this.yaw = wrapAngle(this.yaw + turn * 2.4 * dt);
    if (lookAt && turn === 0) {
      const dx = lookAt.x - player.x;
      const dz = lookAt.z - player.z;
      if (Math.hypot(dx, dz) > 0.8) {
        this.yaw = wrapAngle(this.yaw + wrapAngle(Math.atan2(dx, dz) - this.yaw) * Math.min(1, dt * 3.5));
      }
    }
    const sx = Math.sin(this.yaw);
    const sz = Math.cos(this.yaw);
    const tall = walls.filter((w) => !w.low);
    let free = DISTANCE;
    for (let d = 0.3; d <= DISTANCE; d += 0.1) {
      const p = { x: player.x - sx * d, z: player.z - sz * d };
      if (tall.some((w) => inBox(p, w, 0.18))) { free = Math.max(0.55, d - 0.1); break; }
    }
    // Vướng tường thì thu vào ngay; thoáng thì giãn ra từ từ.
    this.d = free < this.d ? free : this.d + (free - this.d) * Math.min(1, dt * 4);
    this.shake = Math.max(0, this.shake - dt * 0.9);
    const j = () => (Math.random() - 0.5) * this.shake;
    const near = 1 - this.d / DISTANCE;
    this.cam.position.set(player.x - sx * this.d + j(), HEIGHT + near * 0.35 + j(), player.z - sz * this.d + j());
    this.cam.lookAt(player.x + sx * 1.2, LOOK_HEIGHT - near * 0.15, player.z + sz * 1.2);
  }
}
