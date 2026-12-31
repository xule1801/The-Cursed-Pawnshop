import { dist, type Vec2 } from './types';

export type WardEvent =
  | { type: 'wardAim'; at: Vec2 } | { type: 'headBack'; count: number } | { type: 'headHome'; left: number } | { type: 'success' } | { type: 'fail' };

export const WARD_TIME = 95;
export const WARD_NEED = 8;
export const WARD_REACH = 2.1;
const HEAD = { orbit: 5.6, turn: 1.1, neck: 0.55, aim: 1.05, speed: 3.6, faster: 0.22, back: 0.9, first: 1.6 };
const LIVES = 3;

/** Đầu phải về cổ trước khi trời sáng. Nó lượn quanh cái xác tìm phía trống rồi lao vào; đứng đúng phía mà quất văng nó ra. */
export class WardRitual {
  timeLeft = WARD_TIME;
  count = 0;
  lives = LIVES;
  /** Góc của nó quanh cái xác. */
  angle: number;
  pos: Vec2;
  /** Đang nhắm rồi lao về; null là còn lượn. */
  dive: { aim: number; from: Vec2 } | null = null;
  private radius = HEAD.orbit;
  private spin = 1;
  private wait = HEAD.first;
  private shove = 0;
  private over = false;

  constructor(readonly body: Vec2, private rng: () => number) { this.angle = rng() * Math.PI * 2; this.pos = this.at(); }

  /** Đòn đánh từ player nhìn hướng facing có với tới cái đầu không. */
  reach(player: Vec2, facing: number): boolean {
    const d = dist(player, this.pos);
    if (d > WARD_REACH) return false;
    return d < 0.5 || Math.cos(Math.atan2(this.pos.x - player.x, this.pos.z - player.z) - facing) > 0.2;
  }

  step(dt: number, { player, facing, attack }: { player: Vec2; facing: number; attack: boolean }): WardEvent[] {
    if (this.over) return [];
    const out: WardEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.shove > 0) { this.shove = Math.max(0, this.shove - dt); this.radius += (HEAD.orbit - this.radius) * Math.min(1, 6 * dt); }
    else if (this.dive) this.fall(dt, player, facing, attack, out);
    else this.roam(dt, player, out);
    this.pos = this.at();
    if (this.count >= WARD_NEED) { this.over = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.over = true; out.push({ type: 'fail' }); }
    return out;
  }

  private at(): Vec2 { return { x: this.body.x + Math.sin(this.angle) * this.radius, z: this.body.z + Math.cos(this.angle) * this.radius }; }

  /** Lượn tới phía cách người chừng 60 tới 150 độ rồi mới lao. */
  private roam(dt: number, player: Vec2, out: WardEvent[]): void {
    this.angle += this.spin * HEAD.turn * dt;
    if ((this.wait -= dt) > 0) return;
    const mine = Math.atan2(player.x - this.body.x, player.z - this.body.z);
    this.spin = this.rng() < 0.5 ? -1 : 1;
    this.angle = mine + this.spin * (1.05 + 1.5 * this.rng());
    this.radius = HEAD.orbit;
    this.dive = { aim: HEAD.aim, from: this.at() };
    out.push({ type: 'wardAim', at: this.at() });
  }

  private fall(dt: number, player: Vec2, facing: number, attack: boolean, out: WardEvent[]): void {
    const d = this.dive!;
    if (d.aim > 0) { d.aim -= dt; return; }
    this.radius -= (HEAD.speed + HEAD.faster * this.count) * dt;
    this.pos = this.at();
    if (attack && this.reach(player, facing)) { this.count++; out.push({ type: 'headBack', count: this.count }); this.away(); return; }
    if (this.radius > HEAD.neck) return;
    this.lives--;
    out.push({ type: 'headHome', left: this.lives });
    this.away();
  }

  private away(): void { this.dive = null; this.shove = HEAD.back; this.wait = 0.5 + 0.8 * this.rng(); }
}
