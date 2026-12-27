import { dist, type Vec2 } from './types';

export type MirrorEvent =
  | { type: 'impLeap'; seconds: number } | { type: 'mirrorUp' } | { type: 'impPinned'; at: Vec2 } | { type: 'impBit' } | { type: 'impFreed' }
  | { type: 'needleIn'; at: Vec2; count: number } | { type: 'lightsOut' } | { type: 'success' } | { type: 'fail' };

export const MIRROR_TIME = 65;
export const NEEDLES = 3;
/** Gương giơ lên được từng này giây rồi phải hạ. */
export const MIRROR_WINDOW = 0.4;
export const PIN_TIME = 3.6;
export const NEEDLE_RANGE = 1.7;
export const LEAP_WARN = 1;
const LEAP_WARN_DARK = 0.8;
const MIRROR_CD = 1.8;
const BITE_COST = 6;
const SPEED = 4.6;

/** Tiểu quỷ bò quanh tường rồi vồ. Giơ gương đúng lúc nó vồ thì nó đập vào gương, nằm đờ ra: cắm kim bạc. Đủ ba kim là xong. */
export class MirrorRitual {
  timeLeft = MIRROR_TIME;
  needles = 0;
  state: 'crawl' | 'leap' | 'pinned' = 'crawl';
  pos: Vec2;
  yaw = 0;
  /** Số giây tới lúc nó vồ trúng. */
  warn = 0;
  warnTotal = LEAP_WARN;
  mirror = 0;
  mirrorCd = 0;
  pin = 0;
  private wait = 2.2;
  private goal: Vec2;
  private held = true;
  private done = false;

  constructor(private box: { minX: number; maxX: number; minZ: number; maxZ: number }, private rng: () => number) {
    this.pos = this.edge();
    this.goal = this.edge();
  }

  get dark(): boolean { return this.needles >= 2; }

  /** Một điểm trên chân tường. */
  private edge(): Vec2 {
    const b = this.box;
    const u = this.rng();
    const side = Math.min(3, Math.floor(this.rng() * 4));
    const x = b.minX + (b.maxX - b.minX) * u;
    const z = b.minZ + (b.maxZ - b.minZ) * u;
    return side === 0 ? { x, z: b.minZ } : side === 1 ? { x, z: b.maxZ } : side === 2 ? { x: b.minX, z } : { x: b.maxX, z };
  }

  step(dt: number, i: { player: Vec2; attack: boolean; capture: boolean; interact: boolean }): MirrorEvent[] {
    if (this.done) return [];
    const out: MirrorEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.mirror = Math.max(0, this.mirror - dt);
    this.mirrorCd = Math.max(0, this.mirrorCd - dt);
    // Phải nhấn từng lần, giữ phím không tính
    if (i.attack && !this.held && this.mirrorCd <= 0 && this.state !== 'pinned') {
      this.mirror = MIRROR_WINDOW;
      this.mirrorCd = MIRROR_CD;
      out.push({ type: 'mirrorUp' });
    }
    this.held = i.attack;
    if (this.state === 'crawl') this.crawl(dt, i.player, out);
    else if (this.state === 'leap') this.leap(dt, i.player, out);
    else {
      this.pin -= dt;
      if ((i.capture || i.interact) && dist(i.player, this.pos) <= NEEDLE_RANGE) {
        this.needles++;
        out.push({ type: 'needleIn', at: { ...this.pos }, count: this.needles });
        if (this.needles >= NEEDLES) { this.done = true; out.push({ type: 'success' }); return out; }
        if (this.needles === 2) out.push({ type: 'lightsOut' });
        this.free();
      } else if (this.pin <= 0) { out.push({ type: 'impFreed' }); this.free(); }
    }
    if (this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private free(): void { this.state = 'crawl'; this.wait = 1.5 + this.rng() * 1.3; this.goal = this.edge(); this.mirrorCd = 0; }

  private crawl(dt: number, player: Vec2, out: MirrorEvent[]): void {
    const d = dist(this.pos, this.goal);
    const go = SPEED * dt;
    if (d <= go) this.goal = this.edge();
    else {
      this.yaw = Math.atan2(this.goal.x - this.pos.x, this.goal.z - this.pos.z);
      this.pos = { x: this.pos.x + ((this.goal.x - this.pos.x) * go) / d, z: this.pos.z + ((this.goal.z - this.pos.z) * go) / d };
    }
    if ((this.wait -= dt) > 0) return;
    this.state = 'leap';
    this.warn = this.warnTotal = this.dark ? LEAP_WARN_DARK : LEAP_WARN;
    this.yaw = Math.atan2(player.x - this.pos.x, player.z - this.pos.z);
    out.push({ type: 'impLeap', seconds: this.warn });
  }

  private leap(dt: number, player: Vec2, out: MirrorEvent[]): void {
    this.yaw = Math.atan2(player.x - this.pos.x, player.z - this.pos.z);
    if ((this.warn -= dt) > 0) return;
    const d = dist(player, this.pos) || 1;
    const b = this.box;
    const near = Math.min(d, 1.4);
    this.pos = {
      x: Math.min(b.maxX, Math.max(b.minX, player.x + ((this.pos.x - player.x) / d) * near)),
      z: Math.min(b.maxZ, Math.max(b.minZ, player.z + ((this.pos.z - player.z) / d) * near)),
    };
    if (this.mirror > 0) {
      this.state = 'pinned';
      this.pin = PIN_TIME;
      out.push({ type: 'impPinned', at: { ...this.pos } });
      return;
    }
    this.timeLeft = Math.max(0, this.timeLeft - BITE_COST);
    out.push({ type: 'impBit' });
    this.free();
  }
}
