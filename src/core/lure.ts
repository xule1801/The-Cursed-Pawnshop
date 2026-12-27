import { dist, type Vec2 } from './types';

/** Giá của một ngụm máu đầu lưỡi. */
export const BITE_COST = 6;
export const LURE_FILL = 7;
export const TAKEN_AFTER = 4.5;
const FADE = 4;
const CLEAR = 9;

/** Hương mê của Phật mẫu: ở trong Phật đường càng lâu, càng gần tượng thì càng dễ bị hút hồn. */
export class Lure {
  level = 0;
  /** Số giây còn lại trước khi bị nó bắt; 0 là đang tỉnh. */
  charmed = 0;
  /** Vừa cắn lưỡi xong thì đầu óc còn tỉnh một lúc. */
  clear = 0;

  constructor(readonly center: Vec2, private zone: { minX: number; maxX: number; minZ: number; maxZ: number }) {}

  private inside(p: Vec2): boolean {
    const z = this.zone;
    return p.x > z.minX && p.x < z.maxX && p.z > z.minZ && p.z < z.maxZ;
  }

  step(dt: number, player: Vec2): 'charmed' | 'taken' | null {
    if (this.charmed > 0) {
      this.charmed -= dt;
      if (this.charmed > 0) return null;
      this.reset(CLEAR);
      return 'taken';
    }
    this.clear = Math.max(0, this.clear - dt);
    if (this.clear > 0 || !this.inside(player)) {
      this.level = Math.max(0, this.level - dt / FADE);
      return null;
    }
    const near = Math.max(0, 1 - dist(player, this.center) / 6);
    this.level = Math.min(1, this.level + (dt / LURE_FILL) * (0.6 + near));
    if (this.level < 1) return null;
    this.charmed = TAKEN_AFTER;
    return 'charmed';
  }

  /** Cắn đầu lưỡi. Trả về false nếu đang tỉnh. */
  bite(): boolean {
    if (this.charmed <= 0) return false;
    this.reset(CLEAR);
    return true;
  }

  private reset(clear: number): void { this.charmed = 0; this.level = 0; this.clear = clear; }
}
