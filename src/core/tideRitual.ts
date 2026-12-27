import { dist, type Vec2 } from './types';

export type TideEvent =
  | { type: 'stoneSet'; index: number } | { type: 'stoneFell'; index: number } | { type: 'tideTurned' }
  | { type: 'armWarn' } | { type: 'armHit' } | { type: 'armMissed'; at: Vec2 }
  | { type: 'albumUp' } | { type: 'faceCharge' } | { type: 'faceSlam' } | { type: 'faceDown'; at: Vec2 } | { type: 'faceStruck'; at: Vec2; count: number } | { type: 'faceBack' }
  | { type: 'success' } | { type: 'fail' };

export const TIDE_TIME = 90;
export const STONE_RANGE = 1.5;
export const PROP_TIME = 1.1;
export const ARM_WARN = 1;
export const ARM_RADIUS = 1.25;
export const LURE_WARN = 1;
export const FACE_HITS = 3;
export const STRIKE_REACH = 2.2;
/** Nửa bề ngang đường lao của mặt quỷ. */
export const SLAM_WIDTH = 1.05;
const START = 0.2;
const RISE = [0.021, 0.0165, 0.012, 0.0075, -0.012] as const;
const ARM_EVERY = 3.1;
const ARM_COST = 0.05;
const SLAM_COST = 0.09;
const CHARGE_SPEED = 10;
const DOWN_TIME = 2.8;
const DRIFT = 1.5;

/** Hố móng ngập nước máu: dựng đủ bốn khối đá trấn cho nước rút, giơ album nhử mặt quỷ lao tới, né ngang rồi đánh vào nguồn nước. */
export class TideRitual {
  timeLeft = TIDE_TIME;
  /** Mực nước 0–1, đầy là hỏng. */
  level = START;
  state: 'tide' | 'lure' | 'aim' | 'charge' | 'down' = 'tide';
  stones: { at: Vec2; set: boolean }[];
  /** Khối đang dựng và đã dựng được bao nhiêu phần. */
  propping: number | null = null;
  prop = 0;
  arm: { at: Vec2; left: number } | null = null;
  /** Mặt quỷ. */
  pos: Vec2;
  aim = 0;
  hits = 0;
  private goal: Vec2;
  private to: Vec2 = { x: 0, z: 0 };
  private nextArm = 2.2;
  private down = 0;
  private held = true;
  private done = false;

  constructor(stones: Vec2[], private box: { minX: number; maxX: number; minZ: number; maxZ: number }, private rng: () => number) {
    this.stones = stones.map((at) => ({ at: { ...at }, set: false }));
    this.pos = this.edge();
    this.goal = this.edge();
  }

  get standing(): number { return this.stones.filter((s) => s.set).length; }
  /** Đích của cú lao đang nhắm. */
  get target(): Vec2 { return this.to; }
  /** Khối đá còn ngã trong tầm tay, -1 là không có. */
  reach(p: Vec2): number { return this.stones.findIndex((s) => !s.set && dist(s.at, p) <= STONE_RANGE); }

  private edge(): Vec2 {
    const b = this.box;
    const k = this.rng();
    const side = Math.floor(this.rng() * 4);
    return side < 2 ? { x: side ? b.maxX : b.minX, z: b.minZ + k * (b.maxZ - b.minZ) } : { x: b.minX + k * (b.maxX - b.minX), z: side === 2 ? b.minZ : b.maxZ };
  }

  step(dt: number, i: { player: Vec2; interact: boolean; attack: boolean }): TideEvent[] {
    if (this.done) return [];
    const out: TideEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.level = Math.min(1, Math.max(0, this.level + RISE[Math.min(4, this.standing)]! * dt));
    const tap = i.attack && !this.held;
    this.held = i.attack;
    if (this.state === 'tide' || this.state === 'lure') {
      this.stepArm(dt, i.player, out);
      if (this.move(this.goal, DRIFT * dt)) this.goal = this.edge();
    }
    if (this.state === 'tide') this.stepStone(dt, i, out);
    else if (this.state === 'lure') {
      if (i.interact) { this.state = 'aim'; this.aim = LURE_WARN; this.arm = null; this.to = { ...i.player }; out.push({ type: 'albumUp' }); }
    } else if (this.state === 'aim') {
      // Bám theo tới nửa chừng rồi mới chốt hướng
      if (this.aim > LURE_WARN * 0.6) this.to = { ...i.player };
      if ((this.aim -= dt) <= 0) {
        const d = dist(this.pos, this.to) || 1;
        const far = (d + 2) / d;
        const b = this.box;
        this.to = { x: Math.min(b.maxX, Math.max(b.minX, this.pos.x + (this.to.x - this.pos.x) * far)), z: Math.min(b.maxZ, Math.max(b.minZ, this.pos.z + (this.to.z - this.pos.z) * far)) };
        this.state = 'charge';
        out.push({ type: 'faceCharge' });
      }
    } else if (this.state === 'charge') {
      const end = this.move(this.to, CHARGE_SPEED * dt);
      if (dist(this.pos, i.player) <= SLAM_WIDTH) {
        this.level = Math.min(1, this.level + SLAM_COST);
        out.push({ type: 'faceSlam' });
        this.retreat(i.player);
      } else if (end) { this.state = 'down'; this.down = DOWN_TIME; out.push({ type: 'faceDown', at: { ...this.pos } }); }
    } else {
      if (tap && dist(this.pos, i.player) <= STRIKE_REACH) {
        this.hits++;
        out.push({ type: 'faceStruck', at: { ...this.pos }, count: this.hits });
        if (this.hits >= FACE_HITS) { this.done = true; out.push({ type: 'success' }); return out; }
        const index = Math.min(this.stones.length - 1, Math.floor(this.rng() * this.stones.length));
        this.stones[index]!.set = false;
        out.push({ type: 'stoneFell', index });
        this.retreat(i.player);
      } else if ((this.down -= dt) <= 0) { out.push({ type: 'faceBack' }); this.retreat(i.player); }
    }
    if (this.timeLeft <= 0 || this.level >= 1) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private move(to: Vec2, go: number): boolean {
    const d = dist(this.pos, to);
    if (d <= go) { this.pos = { ...to }; return true; }
    this.pos = { x: this.pos.x + ((to.x - this.pos.x) * go) / d, z: this.pos.z + ((to.z - this.pos.z) * go) / d };
    return false;
  }

  /** Lặn đi rồi trồi lên ở mép nước xa người chơi nhất, để cú lao sau luôn có chỗ mà né. */
  private retreat(player: Vec2): void {
    this.pos = Array.from({ length: 6 }, () => this.edge()).sort((a, b) => dist(b, player) - dist(a, player))[0]!;
    this.state = this.standing === this.stones.length ? 'lure' : 'tide';
    this.goal = this.edge();
    this.nextArm = ARM_EVERY * 0.7;
  }

  private stepStone(dt: number, i: { player: Vec2; interact: boolean }, out: TideEvent[]): void {
    if (this.propping === null) {
      const n = this.reach(i.player);
      if (i.interact && n >= 0) { this.propping = n; this.prop = 0; }
      return;
    }
    const s = this.stones[this.propping]!;
    if (dist(s.at, i.player) > STONE_RANGE) { this.propping = null; this.prop = 0; return; }
    this.prop = Math.min(1, this.prop + dt / PROP_TIME);
    if (this.prop < 1) return;
    s.set = true;
    out.push({ type: 'stoneSet', index: this.propping });
    this.propping = null;
    this.prop = 0;
    if (this.standing === this.stones.length) { this.state = 'lure'; out.push({ type: 'tideTurned' }); }
  }

  private stepArm(dt: number, player: Vec2, out: TideEvent[]): void {
    if (!this.arm) {
      if ((this.nextArm -= dt) > 0) return;
      this.arm = { at: { ...player }, left: ARM_WARN };
      out.push({ type: 'armWarn' });
      return;
    }
    if ((this.arm.left -= dt) > 0) return;
    const { at } = this.arm;
    this.arm = null;
    this.nextArm = ARM_EVERY * (0.8 + 0.5 * this.rng());
    if (dist(player, at) > ARM_RADIUS) { out.push({ type: 'armMissed', at }); return; }
    this.level = Math.min(1, this.level + ARM_COST);
    this.propping = null;
    this.prop = 0;
    out.push({ type: 'armHit' });
  }
}
