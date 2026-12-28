import type { PerspectiveCamera } from 'three';
import type { Vec2 } from '../core/types';
import { inBox, type Box } from './collision';

const DISTANCE = 3.9;
const HEIGHT = 2.25;
const LOOK_HEIGHT = 1.35;
const SHOULDER = 1.2;

export const wrapAngle = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** Camera sau lưng. yaw là hướng nhìn: (sin yaw, cos yaw) trên mặt x, z. */
export class FollowCamera {
  yaw = 0;
  private d = DISTANCE;
  private shake = 0;
  private side = 0;
  private over = 0;
  private spot: Vec2 = { x: 0, z: 0 };
  /** Nhìn chếch từ trên xuống một mặt bàn; null là trở về sau lưng. */
  table: Vec2 | null = null;

  constructor(private cam: PerspectiveCamera) {}

  snap(yaw: number): void { this.yaw = yaw; this.d = DISTANCE; this.side = 0; this.over = 0; this.table = null; }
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
    // Khi khóa mục tiêu, camera lệch qua vai phải để nhân vật không che địch.
    const back = { x: player.x - sx * this.d, z: player.z - sz * this.d };
    let side = lookAt ? SHOULDER : 0;
    // Dò cả đường từ nhân vật tới camera: cột đứng chéo sau vai cũng che mất hình.
    const blocked = (s: number) => [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].some((k) => {
      const p = { x: player.x + (back.x - sz * s - player.x) * k, z: player.z + (back.z + sx * s - player.z) * k };
      return tall.some((w) => inBox(p, w, k < 1 ? 0.08 : 0.18));
    });
    while (side > 0 && blocked(side)) side = Math.max(0, side - 0.1);
    this.side = side < this.side && lookAt ? side : this.side + (side - this.side) * Math.min(1, dt * 4);
    const ahead = 1.2 + this.side * 1.4;
    this.shake = Math.max(0, this.shake - dt * 0.9);
    const j = () => (Math.random() - 0.5) * this.shake;
    const near = 1 - this.d / DISTANCE;
    this.cam.position.set(back.x - sz * this.side + j(), HEIGHT + near * 0.35 + j(), back.z + sx * this.side + j());
    if (this.table) this.spot = this.table;
    this.over += ((this.table ? 1 : 0) - this.over) * Math.min(1, dt * 3.5);
    const k = this.over < 0.004 ? 0 : this.over;
    const mix = (a: number, b: number) => a + (b - a) * k;
    const at = this.cam.position;
    if (k) at.set(mix(at.x, this.spot.x + j()), mix(at.y, 4.2 + j()), mix(at.z, this.spot.z + 4.3 + j()));
    this.cam.lookAt(mix(player.x + sx * ahead, this.spot.x), mix(LOOK_HEIGHT - near * 0.15, 0.75), mix(player.z + sz * ahead, this.spot.z + 0.5));
  }
}
