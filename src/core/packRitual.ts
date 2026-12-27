import { dist, type Vec2 } from './types';

export type PackEvent =
  | { type: 'houndCrouch'; at: Vec2 } | { type: 'houndLeap'; at: Vec2 } | { type: 'houndBite' } | { type: 'peppered'; at: Vec2 } | { type: 'pepperWasted' }
  | { type: 'cageStart'; index: number } | { type: 'cageStop' } | { type: 'cageOpen'; index: number; left: number }
  | { type: 'whistleCut' } | { type: 'whistleBack' } | { type: 'noseStruck'; count: number } | { type: 'noseMissed' } | { type: 'success' } | { type: 'fail' };
export interface Hound { pos: Vec2; a: number; state: 'circle' | 'crouch' | 'leap' | 'gone'; t: number; dir: Vec2 }

export const PACK_TIME = 85;
export const NOSE_HITS = 3;
export const PEPPER_RANGE = 4.2;
export const CAGE_RANGE = 1.4;
export const OPEN_TIME = 3;
export const CROUCH = 0.85;
export const NOSE_REACH = 2.1;
const RING = 3.6;
const LEAP_SPEED = 7.5;
const LEAP_TIME = 0.75;
const BITE = 0.75;
const BITE_COST = 5;
const SNEEZE = 3.2;
const WINDOW = 0.35;
const PEPPER_CD = 0.9;
const EVERY = 1.1;
const CALM = 9;
const WILD = 6;
const NOSE_ARC = 0.8;

/** Bầy bóng chó nghe tiếng còi mà vồ. Tung bột tiêu đúng lúc nó lao, mở hết lồng thì còi tắt, lúc ấy đánh vào mũi con đầu đàn. */
export class PackRitual {
  timeLeft = PACK_TIME;
  state: 'pack' | 'calm' = 'pack';
  cages: { at: Vec2; open: boolean }[];
  hounds: Hound[];
  opening: number | null = null;
  open = 0;
  hits = 0;
  /** Hướng mõm con đầu đàn. */
  nose = 0;
  /** Còn bao lâu nữa còi mới nổi hoặc mới tắt. */
  phase = 0;
  private stand: Vec2 = { x: 0, z: 0 };
  private next = 1.4;
  private pepper = 0;
  private lash = 0;
  private held = true;
  private done = false;

  constructor(cages: Vec2[], readonly center: Vec2, private box: { minX: number; maxX: number; minZ: number; maxZ: number }, private rng: () => number) {
    this.cages = cages.map((at) => ({ at, open: false }));
    this.hounds = [0, 1, 2].map((k) => ({ pos: { ...center }, a: (k * Math.PI * 2) / 3, state: 'circle', t: 0, dir: { x: 0, z: 1 } }));
  }

  get left(): number { return this.cages.filter((c) => !c.open).length; }
  /** Lồng còn khóa trong tầm tay. */
  reach(p: Vec2): number { return this.cages.findIndex((c) => !c.open && dist(c.at, p) <= CAGE_RANGE); }
  /** Con chó đang lao, tung tiêu là trúng. */
  sneezable(p: Vec2): number {
    return this.hounds.findIndex((h) => (h.state === 'leap' || (h.state === 'crouch' && h.t <= WINDOW)) && dist(h.pos, p) <= PEPPER_RANGE);
  }
  /** Đứng ngay trước mũi con đầu đàn. */
  front(p: Vec2): boolean {
    const [dx, dz] = [p.x - this.center.x, p.z - this.center.z];
    if (Math.hypot(dx, dz) > NOSE_REACH) return false;
    const a = Math.atan2(dx, dz) - this.nose;
    return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < NOSE_ARC;
  }

  step(dt: number, i: { player: Vec2; attack: boolean; interact: boolean }): PackEvent[] {
    if (this.done) return [];
    const out: PackEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.pepper = Math.max(0, this.pepper - dt);
    this.lash = Math.max(0, this.lash - dt);
    const tap = i.attack && !this.held;
    this.held = i.attack;
    if (this.state === 'calm') this.calm(dt, i.player, tap, out);
    else this.wild(dt, i, tap, out);
    if (!this.done && this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private calm(dt: number, player: Vec2, tap: boolean, out: PackEvent[]): void {
    if (tap && this.lash <= 0 && dist(player, this.center) <= NOSE_REACH) {
      this.lash = 0.45;
      if (this.front(player)) {
        this.hits++;
        out.push({ type: 'noseStruck', count: this.hits });
        if (this.hits >= NOSE_HITS) { this.done = true; out.push({ type: 'success' }); return; }
        // Đau thì quay phắt đi, phải vòng ra trước mà đánh tiếp
        this.nose += (this.rng() < 0.5 ? -1 : 1) * (1.7 + this.rng() * 0.9);
      } else out.push({ type: 'noseMissed' });
    }
    if ((this.phase -= dt) <= 0) { this.state = 'pack'; this.phase = WILD; this.next = 0.6; out.push({ type: 'whistleBack' }); }
  }

  private wild(dt: number, i: { player: Vec2; attack: boolean; interact: boolean }, tap: boolean, out: PackEvent[]): void {
    this.prowl(dt, i.player, out);
    if (tap && this.pepper <= 0) {
      this.pepper = PEPPER_CD;
      const h = this.hounds[this.sneezable(i.player)];
      if (h) { out.push({ type: 'peppered', at: { ...h.pos } }); h.state = 'gone'; h.t = SNEEZE; }
      else out.push({ type: 'pepperWasted' });
    }
    if (!this.left) {
      if ((this.phase -= dt) <= 0) this.hush(i.player, out);
      return;
    }
    if (this.opening === null) {
      const k = i.interact ? this.reach(i.player) : -1;
      if (k >= 0) { this.opening = k; this.open = 0; this.stand = { ...i.player }; out.push({ type: 'cageStart', index: k }); }
      return;
    }
    if (dist(i.player, this.stand) > 0.45) { this.opening = null; this.open = 0; out.push({ type: 'cageStop' }); return; }
    this.open += dt / OPEN_TIME;
    if (this.open < 1) return;
    const k = this.opening;
    this.cages[k]!.open = true;
    this.opening = null;
    this.open = 0;
    out.push({ type: 'cageOpen', index: k, left: this.left });
    if (!this.left) this.hush(i.player, out);
  }

  private hush(player: Vec2, out: PackEvent[]): void {
    this.state = 'calm';
    this.phase = CALM;
    for (const h of this.hounds) { h.state = 'gone'; h.t = 0.6; }
    this.nose = Math.atan2(player.x - this.center.x, player.z - this.center.z);
    out.push({ type: 'whistleCut' });
  }

  private prowl(dt: number, player: Vec2, out: PackEvent[]): void {
    const { box } = this;
    for (const h of this.hounds) {
      h.t = Math.max(0, h.t - dt);
      if (h.state === 'gone') { if (h.t <= 0) { h.state = 'circle'; h.a = this.rng() * Math.PI * 2; h.pos = this.ring(player, h.a); } continue; }
      if (h.state === 'circle') {
        h.a += dt * 0.7;
        const to = this.ring(player, h.a);
        const d = dist(h.pos, to);
        const k = d > 0 ? Math.min(1, (4.2 * dt) / d) : 0;
        h.pos = { x: h.pos.x + (to.x - h.pos.x) * k, z: h.pos.z + (to.z - h.pos.z) * k };
      } else if (h.state === 'crouch') {
        // Ngắm theo người chơi tới sát lúc bật đi
        if (h.t > 0.2) { const d = Math.max(1e-6, dist(h.pos, player)); h.dir = { x: (player.x - h.pos.x) / d, z: (player.z - h.pos.z) / d }; }
        if (h.t <= 0) { h.state = 'leap'; h.t = LEAP_TIME; out.push({ type: 'houndLeap', at: { ...h.pos } }); }
      } else {
        h.pos = { x: h.pos.x + h.dir.x * LEAP_SPEED * dt, z: h.pos.z + h.dir.z * LEAP_SPEED * dt };
        if (dist(h.pos, player) < BITE) {
          this.timeLeft = Math.max(0, this.timeLeft - BITE_COST);
          this.opening = null;
          this.open = 0;
          h.state = 'gone';
          h.t = 1.2;
          out.push({ type: 'houndBite' });
        } else if (h.t <= 0 || h.pos.x < box.minX - 1 || h.pos.x > box.maxX + 1 || h.pos.z < box.minZ - 1 || h.pos.z > box.maxZ + 1) { h.state = 'gone'; h.t = 0.8; }
      }
    }
    if ((this.next -= dt) > 0) return;
    this.next = EVERY + this.rng() * 0.5;
    const ready = this.hounds.filter((h) => h.state === 'circle' && dist(h.pos, player) > 1.6);
    const h = ready[Math.min(ready.length - 1, Math.floor(this.rng() * ready.length))];
    if (h) { h.state = 'crouch'; h.t = CROUCH; out.push({ type: 'houndCrouch', at: { ...h.pos } }); }
  }

  private ring(p: Vec2, a: number): Vec2 {
    const { box } = this;
    return { x: Math.max(box.minX, Math.min(box.maxX, p.x + Math.sin(a) * RING)), z: Math.max(box.minZ, Math.min(box.maxZ, p.z + Math.cos(a) * RING)) };
  }
}
