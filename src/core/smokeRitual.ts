import { dist, type Vec2 } from './types';

export type SmokeEvent =
  | { type: 'faceOut'; at: Vec2 } | { type: 'faceShown'; kind: 'mich' | 'smoke' } | { type: 'smokeCut'; count: number; at: Vec2 } | { type: 'struckHer'; left: number; at: Vec2 }
  | { type: 'burnt'; left: number } | { type: 'homed'; count: number } | { type: 'sealBare' }
  | { type: 'success' } | { type: 'fail' };

export const SMOKE_TIME = 70;
/** Số mặt khói phải đánh tan. */
export const FACES = 8;
/** Nén hương chịu được từng này lần khói dập. */
export const BURNS = 3;
/** Đánh nhầm Mịch Mịch từng này lần là cô thôi tin mình. */
export const WRONGS = 3;
/** Vào trong vòng sáng của nén hương mới thấy rõ mặt. */
export const REVEAL = 3.4;
export const FACE_REACH = 1.8;
export const SEAL_REACH = 1.4;
const SPEED = 1.35;
const TOUCH = 0.6;
const SWING_CD = 0.45;
const SPAWN = [2.1, 2.9] as const;
const CONE = 0.2;

/** Giữ nén hương trước đầu xe: đánh tan mặt khói đen, để nửa khuôn mặt trắng của Mịch Mịch đi qua, rồi gỡ lá bùa vàng. */
export class SmokeRitual {
  timeLeft = SMOKE_TIME;
  state: 'guard' | 'seal' = 'guard';
  faces: { at: Vec2; kind: 'mich' | 'smoke'; shown: boolean; id: number; yaw: number }[] = [];
  cut = 0;
  homed = 0;
  burns = BURNS;
  wrongs = WRONGS;
  private queue: ('mich' | 'smoke')[] = [];
  private spawnIn = 0.8;
  private born = 0;
  private lastGate = -1;
  private cd = 0;
  private done = false;

  constructor(readonly center: Vec2, readonly gates: Vec2[], private rng: () => number) {}

  /** Mặt gần nhất trong tầm roi và ở trước mặt, hoặc -1. */
  target(p: Vec2, facing: number): number {
    let best = -1; let bestD = FACE_REACH;
    this.faces.forEach((f, i) => {
      const d = dist(f.at, p);
      if (d > bestD || (d > 0.3 && ((f.at.x - p.x) * Math.sin(facing) + (f.at.z - p.z) * Math.cos(facing)) / d < CONE)) return;
      best = i; bestD = d;
    });
    return best;
  }

  step(dt: number, { player, facing, interact, attack }: { player: Vec2; facing: number; interact: boolean; attack: boolean }): SmokeEvent[] {
    if (this.done) return [];
    const out: SmokeEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.cd = Math.max(0, this.cd - dt);
    if (this.state === 'guard') {
      if (attack && this.cd <= 0) this.strike(player, facing, out);
      if (this.state === 'guard') this.drift(dt, out);
    } else if (interact && dist(player, this.center) <= SEAL_REACH) { this.done = true; out.push({ type: 'success' }); return out; }
    if (this.burns <= 0 || this.wrongs <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private strike(p: Vec2, facing: number, out: SmokeEvent[]): void {
    const i = this.target(p, facing);
    if (i < 0) return;
    this.cd = SWING_CD;
    const [f] = this.faces.splice(i, 1);
    const at = { ...f!.at };
    if (f!.kind === 'mich') { out.push({ type: 'struckHer', left: --this.wrongs, at }); return; }
    out.push({ type: 'smokeCut', count: ++this.cut, at });
    if (this.cut < FACES) return;
    this.faces = [];
    this.state = 'seal';
    out.push({ type: 'sealBare' });
  }

  private drift(dt: number, out: SmokeEvent[]): void {
    if ((this.spawnIn -= dt) <= 0) {
      this.spawnIn = SPAWN[0] + (SPAWN[1] - SPAWN[0]) * this.rng();
      // Cứ ba mặt thì có đúng một mặt là cô ấy, thứ tự xáo trộn
      if (!this.queue.length) { this.queue = ['smoke', 'smoke']; this.queue.splice(Math.floor(this.rng() * 3), 0, 'mich'); }
      let n = Math.floor(this.rng() * this.gates.length) % this.gates.length;
      if (n === this.lastGate) n = (n + 1) % this.gates.length;
      this.lastGate = n;
      const at = { ...this.gates[n]! };
      this.faces.push({ at, kind: this.queue.shift()!, shown: false, id: this.born++, yaw: 0 });
      out.push({ type: 'faceOut', at: { ...at } });
    }
    this.faces = this.faces.filter((f) => {
      const d = dist(f.at, this.center);
      if (d <= TOUCH) { out.push(f.kind === 'mich' ? { type: 'homed', count: ++this.homed } : { type: 'burnt', left: --this.burns }); return false; }
      f.yaw = Math.atan2(this.center.x - f.at.x, this.center.z - f.at.z);
      const k = Math.min(1, (SPEED * dt) / d);
      f.at = { x: f.at.x + (this.center.x - f.at.x) * k, z: f.at.z + (this.center.z - f.at.z) * k };
      if (!f.shown && dist(f.at, this.center) <= REVEAL) { f.shown = true; out.push({ type: 'faceShown', kind: f.kind }); }
      return true;
    });
  }
}
