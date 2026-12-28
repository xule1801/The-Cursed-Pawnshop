import { dist, type Vec2 } from './types';

export type KilnEvent =
  | { type: 'coldKiln'; left: number } | { type: 'kilnLit'; at: Vec2 } | { type: 'woodTaken' } | { type: 'stoked'; at: Vec2 } | { type: 'overheat' } | { type: 'cooling' }
  | { type: 'armOut'; at: Vec2 } | { type: 'armCut'; at: Vec2 } | { type: 'armSmother' }
  | { type: 'success' } | { type: 'fail' };

export const KILN_TIME = 80;
/** Lửa phải nằm trong vạch này, cộng dồn đủ BURN_NEED giây. */
export const HEAT_LOW = 0.4;
export const HEAT_HIGH = 0.9;
export const BURN_NEED = 14;
export const KILN_REACH = 1.4;
export const WOOD_REACH = 1.3;
export const ARM_WARN = 3.4;
/** Đặt nhầm từng này lần thì chậu nứt. */
export const COLD_MAX = 2;
const COOL = 0.042;
const LOG = 0.25;
const SMOTHER = 0.28;
const ARM_EVERY = [5, 7] as const;
const CONE = 0.3;

/** Bưng chậu dò ba lò, lò nào làm chậu run mạnh là lò cũ. Đặt vào, thêm củi giữ lửa trong vạch, tay khói vươn ra dập lửa thì chặt. */
export class KilnRitual {
  timeLeft = KILN_TIME;
  state: 'probe' | 'fire' = 'probe';
  real: number;
  colds = COLD_MAX;
  carry = false;
  heat = 0.6;
  burn = 0;
  arm: { left: number } | null = null;
  private armIn = 4;
  private zone: 'low' | 'ok' | 'high' = 'ok';
  private done = false;

  constructor(readonly kilns: Vec2[], readonly wood: Vec2, private rng: () => number) { this.real = Math.floor(rng() * kilns.length) % kilns.length; }

  /** Lò trong tầm tay, hoặc -1. */
  kiln(p: Vec2): number { return this.kilns.findIndex((k) => dist(k, p) <= KILN_REACH); }
  /** Chậu run mạnh tới đâu khi đứng ở đây, 0 tới 1. Lò nào cũng làm nó run, chỉ lò cũ mới làm nó run hết cỡ. */
  tremble(p: Vec2): number {
    return Math.max(...this.kilns.map((k, i) => Math.max(0, 1 - Math.max(0, dist(k, p) - 1) / 3) * (i === this.real ? 1 : 0.45)));
  }

  step(dt: number, { player, facing, interact, attack }: { player: Vec2; facing: number; interact: boolean; attack: boolean }): KilnEvent[] {
    if (this.done) return [];
    const out: KilnEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    const n = this.kiln(player);
    if (this.state === 'probe') {
      if (interact && n === this.real) { this.state = 'fire'; out.push({ type: 'kilnLit', at: { ...this.kilns[n]! } }); } else if (interact && n >= 0) out.push({ type: 'coldKiln', left: --this.colds });
    } else {
      if (interact && !this.carry && dist(player, this.wood) <= WOOD_REACH) { this.carry = true; out.push({ type: 'woodTaken' }); } else if (interact && this.carry && n === this.real) { this.carry = false; this.heat = Math.min(1, this.heat + LOG); out.push({ type: 'stoked', at: { ...this.kilns[n]! } }); }
      this.reach(dt, player, facing, attack, out);
      this.bake(dt, out);
    }
    if (this.burn >= BURN_NEED) { this.done = true; out.push({ type: 'success' }); } else if (this.colds <= 0 || this.heat <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private bake(dt: number, out: KilnEvent[]): void {
    this.heat = Math.max(0, this.heat - COOL * dt);
    const zone = this.heat > HEAT_HIGH ? 'high' : this.heat < HEAT_LOW ? 'low' : 'ok';
    if (zone !== this.zone) { this.zone = zone; if (zone !== 'ok') out.push({ type: zone === 'high' ? 'overheat' : 'cooling' }); }
    if (zone === 'ok') this.burn += dt;
    else if (zone === 'high') this.burn = Math.max(0, this.burn - dt);
  }

  private reach(dt: number, p: Vec2, facing: number, attack: boolean, out: KilnEvent[]): void {
    const k = this.kilns[this.real]!;
    if (!this.arm) {
      if ((this.armIn -= dt) > 0) return;
      this.arm = { left: ARM_WARN };
      out.push({ type: 'armOut', at: { ...k } });
      return;
    }
    const d = dist(p, k);
    const cut = attack && d <= KILN_REACH + 0.4 && (d < 0.3 || ((k.x - p.x) * Math.sin(facing) + (k.z - p.z) * Math.cos(facing)) / d >= CONE);
    if (!cut && (this.arm.left -= dt) > 0) return;
    this.arm = null;
    this.armIn = ARM_EVERY[0] + (ARM_EVERY[1] - ARM_EVERY[0]) * this.rng();
    if (cut) { out.push({ type: 'armCut', at: { ...k } }); return; }
    this.heat = Math.max(0, this.heat - SMOTHER);
    out.push({ type: 'armSmother' });
  }
}
