import { dist, type Vec2 } from './types';

export interface PaperMan { pos: Vec2; yaw: number; real: boolean; alive: boolean; grab: number; left: number }
export const WAVE_FIRST = 7;
export const PAPER_DAMAGE = 5;
export const PAPER_REACH = 1.9;
/** Quất nhầm hồn người sống: mất từng này tâm trí, tân nương hồi từng này sát khí. */
export const WRONG_MIND = 12;
export const WRONG_HEAL = 45;
const WAVE_EVERY = 17;
const LIFE = 11;
/** Quất nhầm rồi thì từng này giây sau mới tính lần nữa, kịp dừng tay. */
const SPARE = 1.5;
const GRAB = 1.3;
const TOUCH = 1.05;
const SPEED = 1.6;
const CONE = Math.cos(Math.PI / 4.5);

/** Đoàn rước dâu bằng giấy bước ra khỏi tranh. Mỗi đợt có một người mang mặt thật: hồn người sống, đừng đánh. */
export class PaperMen {
  list: PaperMan[] = [];
  private wait = WAVE_FIRST;
  private spare = 0;

  constructor(private doors: Vec2[], private move: (from: Vec2, d: Vec2) => Vec2, private rng: () => number) {}

  /** Trả về chỉ số những người giấy vừa cào trúng. */
  step(dt: number, player: Vec2): number[] {
    this.spare = Math.max(0, this.spare - dt);
    if ((this.wait -= dt) <= 0) {
      this.wait = WAVE_EVERY;
      const real = Math.min(this.doors.length - 1, Math.floor(this.rng() * this.doors.length));
      this.list = this.doors.map((at, i) => ({ pos: { ...at }, yaw: 0, real: i === real, alive: true, grab: 0, left: LIFE }));
    }
    const hit: number[] = [];
    this.list.forEach((m, i) => {
      if (!m.alive) return;
      if ((m.left -= dt) <= 0) { m.alive = false; return; }
      const d = dist(m.pos, player);
      if (d > 0.05) m.yaw = Math.atan2(player.x - m.pos.x, player.z - m.pos.z);
      const stop = m.real ? 1.5 : TOUCH * 0.8;
      if (d > stop) {
        const k = Math.min(SPEED * dt, d - stop) / d;
        m.pos = this.move(m.pos, { x: (player.x - m.pos.x) * k, z: (player.z - m.pos.z) * k });
      }
      if (m.real || d > TOUCH) { m.grab = 0; return; }
      if ((m.grab += dt) >= GRAB) { m.grab = 0; hit.push(i); }
    });
    return hit;
  }

  /** Quất roi: trúng người gần nhất trước mặt. */
  strike(from: Vec2, facing: number): { index: number; real: boolean } | null {
    let best = -1;
    let near = PAPER_REACH;
    this.list.forEach((m, i) => {
      const d = dist(from, m.pos);
      if (!m.alive || d > near || (m.real && this.spare > 0)) return;
      if (d > 0.2 && ((m.pos.x - from.x) * Math.sin(facing) + (m.pos.z - from.z) * Math.cos(facing)) / d < CONE) return;
      near = d;
      best = i;
    });
    if (best < 0) return null;
    const m = this.list[best]!;
    if (m.real) this.spare = SPARE;
    else m.alive = false;
    return { index: best, real: m.real };
  }

  clear(): void { this.list = []; }
}
