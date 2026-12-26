export const STEP = 1 / 60;
const STEP_MS = 1000 / 60;
const MAX_STEPS = 5;

/** Mô phỏng bước cố định 60 Hz. Máy khựng thì bỏ phần thời gian dư thay vì chạy dồn. */
export class FixedLoop {
  private acc = 0;
  private last: number | null = null;

  constructor(private step: (dt: number) => void, private render: () => void) {}

  advance(ms: number): void {
    this.acc += ms;
    let n = 0;
    while (this.acc >= STEP_MS - 1e-6 && n < MAX_STEPS) {
      this.step(STEP);
      this.acc -= STEP_MS;
      n++;
    }
    if (n === MAX_STEPS) this.acc = 0;
    this.render();
  }

  start(): void {
    const frame = (now: number) => {
      if (this.last !== null) this.advance(now - this.last);
      this.last = now;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
}
