export type DrumNote = 'cac' | 'tung';
export type DrumEvent =
  | { type: 'drumNote'; note: DrumNote } | { type: 'drumTurn'; length: number } | { type: 'drumRight'; note: DrumNote; left: number } | { type: 'drumWrong'; left: number } | { type: 'phraseDone'; count: number }
  | { type: 'success' } | { type: 'fail' };

export const DRUM_TIME = 95;
export const PHRASES = 3;
const LENGTHS = [3, 4, 5];
const BEAT = { hear: 0.75, lead: 1, rest: 0.18, patience: 6 };
const LIVES = 3;

/** Trống chân voi đánh xuôi thì ếm người, đánh ngược thì gỡ: nghe một câu, rồi gõ lại từ tiếng cuối lên tiếng đầu. */
export class DrumRitual {
  timeLeft = DRUM_TIME;
  state: 'hear' | 'answer' = 'hear';
  phrase: DrumNote[] = [];
  /** Đang nghe tới tiếng thứ mấy; đã gõ ngược được mấy tiếng. */
  heard = 0;
  done = 0;
  count = 0;
  lives = LIVES;
  /** Vừa gõ xong một tiếng, tay còn đang nảy lên. */
  rest = 0;
  private wait = BEAT.lead;
  private over = false;

  constructor(private rng: () => number) { this.compose(); }

  step(dt: number, { attack, interact }: { attack: boolean; interact: boolean }): DrumEvent[] {
    if (this.over) return [];
    const out: DrumEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.wait -= dt;
    if (this.state === 'hear') this.listen(out); else this.answer(dt, attack, interact, out);
    if (this.count >= PHRASES) { this.over = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.over = true; out.push({ type: 'fail' }); }
    return out;
  }

  /** Câu nào cũng có cả hai thứ tiếng, và đọc ngược phải khác đọc xuôi. */
  private compose(): void {
    const n = LENGTHS[this.count] ?? 5;
    do this.phrase = Array.from({ length: n }, () => (this.rng() < 0.5 ? 'cac' : 'tung')); while (this.phrase.every((x, i) => x === this.phrase[n - 1 - i]));
    this.replay();
  }

  private replay(): void { this.state = 'hear'; this.heard = this.done = 0; this.wait = BEAT.lead; }

  private listen(out: DrumEvent[]): void {
    if (this.wait > 0) return;
    if (this.heard < this.phrase.length) { out.push({ type: 'drumNote', note: this.phrase[this.heard++]! }); this.wait = BEAT.hear; return; }
    this.state = 'answer'; this.rest = 0; this.wait = BEAT.patience;
    out.push({ type: 'drumTurn', length: this.phrase.length });
  }

  private answer(dt: number, attack: boolean, interact: boolean, out: DrumEvent[]): void {
    this.rest = Math.max(0, this.rest - dt);
    if (this.wait <= 0) return this.slip(out);
    if (this.rest > 0 || attack === interact) return;
    const note: DrumNote = attack ? 'cac' : 'tung';
    if (note !== this.phrase[this.phrase.length - 1 - this.done]) return this.slip(out);
    this.done++; this.rest = BEAT.rest; this.wait = BEAT.patience;
    out.push({ type: 'drumRight', note, left: this.phrase.length - this.done });
    if (this.done < this.phrase.length) return;
    this.count++;
    out.push({ type: 'phraseDone', count: this.count });
    if (this.count < PHRASES) this.compose();
  }

  private slip(out: DrumEvent[]): void { this.lives--; out.push({ type: 'drumWrong', left: this.lives }); this.replay(); }
}
