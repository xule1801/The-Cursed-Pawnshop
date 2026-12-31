import { dist, type Vec2 } from './types';

export type LiarEvent =
  | { type: 'liarAsk'; round: number } | { type: 'liarRight'; at: number; count: number } | { type: 'liarWrong'; at: number; left: number } | { type: 'success' } | { type: 'fail' };

/** Một câu khai: người số who là (hay không phải là) Số Chín. */
export interface Claim { who: number; is: boolean }

export const LIAR_TIME = 110;
export const LIAR_ROUNDS = 4;
export const LIAR_REACH = 1.8;
const REST = 1.6;
const LIVES = 3;
const SIDE = ['bên trái', 'ở giữa', 'bên phải'];

/** Nếu Số Chín đứng ở chỗ guilty thì có mấy câu là thật. */
export const truths = (said: Claim[], guilty: number): number => said.filter((c) => (c.who === guilty) === c.is).length;
export const speech = (c: Claim, me: number): string => `${c.who === me ? 'Tôi' : `Người ${SIDE[c.who]}`} ${c.is ? 'là' : 'không phải'} Số Chín`;

/** Ba người áo blouse giống hệt nhau, chỉ một câu là thật. Suy ra ai là Số Chín rồi đâm vào lưng hắn. */
export class LiarRitual {
  timeLeft = LIAR_TIME;
  count = 0;
  lives = LIVES;
  said: Claim[] = [];
  guilty = 0;
  round = 0;
  /** Vừa đâm xong, ba cái bóng đang nhập nhằng đổi chỗ. */
  rest = REST;
  private held = false;
  private over = false;

  constructor(readonly spots: Vec2[], private rng: () => number) { this.deal(); }

  near(player: Vec2): number { let b = -1; this.spots.forEach((s, i) => { if (dist(s, player) <= LIAR_REACH && (b < 0 || dist(s, player) < dist(this.spots[b]!, player))) b = i; }); return b; }

  /** Bốc ba câu khai tới khi chỉ còn đúng một người khớp với luật "một câu thật". */
  deal(): void {
    const roll = (n: number) => Math.min(n - 1, Math.floor(this.rng() * n));
    for (let i = 0; i < 60; i++) {
      const said = [0, 1, 2].map(() => ({ who: roll(3), is: this.rng() < 0.45 }));
      const fit = [0, 1, 2].filter((g) => truths(said, g) === 1);
      if (fit.length === 1) { this.said = said; this.guilty = fit[0]!; this.round++; return; }
    }
    this.said = [{ who: 1, is: true }, { who: 1, is: false }, { who: 2, is: false }]; this.guilty = 2; this.round++;
  }

  step(dt: number, { player, attack }: { player: Vec2; attack: boolean }): LiarEvent[] {
    if (this.over) return [];
    const out: LiarEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    // Phải nhả phím rồi mới đâm tiếp được, kẻo giữ tay là trúng luôn lượt sau
    const jab = attack && !this.held;
    this.held = attack;
    if (this.rest > 0) { if ((this.rest -= dt) <= 0) out.push({ type: 'liarAsk', round: this.round }); }
    else if (jab) {
      const at = this.near(player);
      if (at >= 0) {
        if (at === this.guilty) out.push({ type: 'liarRight', at, count: ++this.count }); else out.push({ type: 'liarWrong', at, left: --this.lives });
        this.rest = REST;
        this.deal();
      }
    }
    if (this.count >= LIAR_ROUNDS) { this.over = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.over = true; out.push({ type: 'fail' }); }
    return out;
  }
}
