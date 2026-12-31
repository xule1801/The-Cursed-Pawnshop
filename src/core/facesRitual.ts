import { dist, type Vec2 } from './types';

export type FacesEvent =
  | { type: 'facesShut' } | { type: 'faceFlip'; at: number; kind: number } | { type: 'facePair'; count: number; a: number; b: number } | { type: 'faceMiss'; left: number } | { type: 'faceSmile'; at: number; left: number }
  | { type: 'success' } | { type: 'fail' };

export interface Face { at: Vec2; /** 0 khóc, 1 giận, 2 sợ, 3 ngủ, 4 cười. */ kind: number; up: boolean; gone: boolean }

export const FACES_TIME = 90;
export const FACES_NEED = 4;
export const FACE_REACH = 1.25;
export const SMILE = 4;
export const FACE_NAMES = ['KHÓC', 'GIẬN', 'SỢ', 'NGỦ', 'CƯỜI'] as const;
const FACES = { show: 5, look: 1, tap: 0.35 };
const LIVES = 4;

/** Chín cái mặt nạ úp trên giá: bốn cặp giống nhau và một mặt cười. Nhớ chỗ, lật đúng cặp thì đốt được; chạm mặt cười là dính tai khí. */
export class FacesRitual {
  timeLeft = FACES_TIME;
  count = 0;
  lives = LIVES;
  faces: Face[];
  /** Còn được xem hết các mặt bao lâu. */
  show = FACES.show;
  open: number[] = [];
  private back = 0;
  private tap = 0;
  private over = false;

  constructor(stands: Vec2[], rng: () => number) {
    const kinds = [0, 0, 1, 1, 2, 2, 3, 3, SMILE];
    for (let i = kinds.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(rng() * (i + 1))); [kinds[i], kinds[j]] = [kinds[j]!, kinds[i]!]; }
    this.faces = stands.slice(0, kinds.length).map((at, i) => ({ at: { ...at }, kind: kinds[i]!, up: true, gone: false }));
  }

  /** Mặt nạ còn úp gần nhất trong tầm tay. */
  near(p: Vec2): number { let b = -1; this.faces.forEach((f, i) => { if (!f.gone && !f.up && dist(f.at, p) <= FACE_REACH && (b < 0 || dist(f.at, p) < dist(this.faces[b]!.at, p))) b = i; }); return b; }

  step(dt: number, { player, attack }: { player: Vec2; attack: boolean }): FacesEvent[] {
    if (this.over) return [];
    const out: FacesEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.tap = Math.max(0, this.tap - dt);
    if (this.show > 0) { if ((this.show -= dt) <= 0) { this.show = 0; for (const f of this.faces) f.up = false; out.push({ type: 'facesShut' }); } return out; }
    if (this.back > 0) { if ((this.back -= dt) <= 0) { for (const f of this.faces) f.up = false; this.open = []; } }
    else if (attack && this.tap <= 0) {
      const i = this.near(player); const f = this.faces[i];
      if (f) {
        this.tap = FACES.tap; f.up = true; out.push({ type: 'faceFlip', at: i, kind: f.kind });
        if (f.kind === SMILE) { this.lives--; this.back = FACES.look; out.push({ type: 'faceSmile', at: i, left: this.lives }); }
        else {
          this.open.push(i); const [a, b] = this.open;
          if (b !== undefined) {
            if (this.faces[a!]!.kind === f.kind) { this.faces[a!]!.gone = f.gone = true; this.open = []; out.push({ type: 'facePair', count: ++this.count, a: a!, b }); }
            else { this.lives--; this.back = FACES.look; out.push({ type: 'faceMiss', left: this.lives }); }
          }
        }
      }
    }
    if (this.count >= FACES_NEED) { this.over = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.over = true; out.push({ type: 'fail' }); }
    return out;
  }
}
