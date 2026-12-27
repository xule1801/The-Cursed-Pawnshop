import { dist, type Vec2 } from './types';

export type HairEvent =
  | { type: 'filmFlash'; found: boolean } | { type: 'hairNear' } | { type: 'hairHold' } | { type: 'hairCaught' } | { type: 'hairPass' }
  | { type: 'hairCut'; index: number; count: number } | { type: 'hairWrong'; index: number }
  | { type: 'cocoonOpen' } | { type: 'ringStart' } | { type: 'ringStop' } | { type: 'hairRegrow' } | { type: 'success' } | { type: 'fail' };

export const HAIR_TIME = 90;
export const CUTS = 3;
export const CUT_RANGE = 1.3;
export const RING_RANGE = 1.7;
export const RING_TIME = 2.6;
export const FILM_RANGE = 12.5;
export const FILM_ARC = 0.62;
const FILM_CD = 1.1;
const SHOWN = 3.4;
const NEAR = 1;
const HOLD = 1.5;
const EVERY = 5.5;
const STILL = 0.35;
const CAUGHT_COST = 6;
const WRONG_COST = 4;
const OPEN = 13;
const lie = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Tóc mọc kín phòng, chỉ một sợi dẫn âm khí nuôi cái kén. Soi máy ảnh mới biết sợi nào; tóc buông sau lưng thì phải đứng yên. */
export class HairRitual {
  timeLeft = HAIR_TIME;
  state: 'seek' | 'ring' = 'seek';
  /** Sợi đang dẫn âm khí. */
  real: number;
  /** Từng chùm tóc còn hiện rõ trong bao lâu sau cú chụp. */
  seen: number[];
  /** Bao lâu nữa đèn máy ảnh sạc xong. */
  film = 0;
  cuts = 0;
  /** Lọn tóc sau lưng: chưa tới, đang buông xuống, đang rà quanh cổ. */
  creep: 'away' | 'near' | 'hold' = 'away';
  creepLeft = 4;
  /** Đang đeo nhẫn được mấy phần; null là chưa đeo. */
  giving: number | null = null;
  openLeft = 0;
  private stand: Vec2 = { x: 0, z: 0 };
  private last: Vec2 | null = null;
  private held = true;
  private done = false;

  constructor(readonly strands: Vec2[], readonly center: Vec2, private rng: () => number) {
    this.seen = strands.map(() => 0);
    this.real = Math.min(strands.length - 1, Math.floor(rng() * strands.length));
  }

  reach(p: Vec2): number {
    let best = -1;
    this.strands.forEach((s, i) => { if (dist(s, p) <= CUT_RANGE && (best < 0 || dist(s, p) < dist(this.strands[best]!, p))) best = i; });
    return best;
  }

  step(dt: number, i: { player: Vec2; facing: number; attack: boolean; interact: boolean }): HairEvent[] {
    if (this.done) return [];
    const out: HairEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.film = Math.max(0, this.film - dt);
    this.seen = this.seen.map((t) => Math.max(0, t - dt));
    const tap = i.attack && !this.held;
    this.held = i.attack;
    const speed = this.last && dt > 0 ? dist(this.last, i.player) / dt : 0;
    this.last = { ...i.player };
    this.creepOn(dt, speed, out);
    if (this.state === 'seek') this.seek(i, tap, out);
    else this.ring(dt, i, out);
    if (!this.done && this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private creepOn(dt: number, speed: number, out: HairEvent[]): void {
    if (this.creep === 'hold' && speed > STILL) {
      this.timeLeft = Math.max(0, this.timeLeft - CAUGHT_COST);
      this.giving = null;
      this.seen = this.seen.map(() => 0);
      this.away();
      out.push({ type: 'hairCaught' });
      return;
    }
    if ((this.creepLeft -= dt) > 0) return;
    if (this.creep === 'away') { this.creep = 'near'; this.creepLeft = NEAR; out.push({ type: 'hairNear' }); }
    else if (this.creep === 'near') { this.creep = 'hold'; this.creepLeft = HOLD; out.push({ type: 'hairHold' }); }
    else { this.away(); out.push({ type: 'hairPass' }); }
  }
  private away(): void { this.creep = 'away'; this.creepLeft = EVERY + this.rng() * 2; }

  private seek(i: { player: Vec2; facing: number; interact: boolean }, tap: boolean, out: HairEvent[]): void {
    if (tap && this.film <= 0) {
      this.film = FILM_CD;
      let found = false;
      this.strands.forEach((s, k) => {
        const d = dist(s, i.player);
        if (d > FILM_RANGE || (d > 0.8 && Math.abs(lie(Math.atan2(s.x - i.player.x, s.z - i.player.z) - i.facing)) > FILM_ARC)) return;
        this.seen[k] = SHOWN;
        if (k === this.real) found = true;
      });
      out.push({ type: 'filmFlash', found });
    }
    const k = i.interact ? this.reach(i.player) : -1;
    if (k < 0) return;
    if (k !== this.real) {
      this.timeLeft = Math.max(0, this.timeLeft - WRONG_COST);
      this.move(k);
      out.push({ type: 'hairWrong', index: k });
      return;
    }
    this.cuts++;
    out.push({ type: 'hairCut', index: k, count: this.cuts });
    this.move();
    if (this.cuts < CUTS) return;
    this.state = 'ring';
    this.openLeft = OPEN;
    out.push({ type: 'cocoonOpen' });
  }
  /** Đổi sang chùm khác; không bao giờ là chùm vừa bị động vào, nên đứng một chỗ mà cắt bừa thì vô ích. */
  private move(near = -1): void {
    const free = this.strands.map((_, k) => k).filter((k) => k !== this.real && k !== near);
    this.real = free[Math.min(free.length - 1, Math.floor(this.rng() * free.length))]!;
    this.seen = this.seen.map(() => 0);
  }

  private ring(dt: number, i: { player: Vec2; interact: boolean }, out: HairEvent[]): void {
    if (this.giving === null) {
      if (i.interact && dist(i.player, this.center) <= RING_RANGE) { this.giving = 0; this.stand = { ...i.player }; out.push({ type: 'ringStart' }); }
      else if ((this.openLeft -= dt) <= 0) { this.state = 'seek'; this.cuts = CUTS - 1; out.push({ type: 'hairRegrow' }); }
      return;
    }
    if (dist(i.player, this.stand) > 0.45) { this.giving = null; out.push({ type: 'ringStop' }); return; }
    this.giving += dt / RING_TIME;
    if (this.giving >= 1) { this.done = true; out.push({ type: 'success' }); }
  }
}
