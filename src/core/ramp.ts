import type { EnemyDef } from './types';

/** Từ màn này trở đi tà vật dùng đúng sức gốc trong data/enemies.ts. */
export const RAMP_END = 20;

/** Hệ số ở màn 1; các màn sau tiến đều về 1. */
const START = { satKhi: 0.5, damage: 0.4, telegraph: 1.5, cooldown: 1.6, speed: 0.8, ritual: 0.7 };
export type Ease = typeof START;

/** Màn đầu nhẹ tay cho người mới quen phím, gắt dần đều tới RAMP_END. */
export function easeAt(caseId: number): Ease {
  const k = Math.min(1, Math.max(0, (RAMP_END - caseId) / (RAMP_END - 1)));
  const at = (from: number): number => 1 + (from - 1) * k;
  return {
    satKhi: at(START.satKhi), damage: at(START.damage), telegraph: at(START.telegraph),
    cooldown: at(START.cooldown), speed: at(START.speed), ritual: at(START.ritual),
  };
}

export function eased(def: EnemyDef, caseId: number): EnemyDef {
  if (caseId >= RAMP_END) return def;
  const e = easeAt(caseId);
  return {
    ...def, satKhi: Math.round((def.satKhi * e.satKhi) / 10) * 10, speed: def.speed * e.speed,
    attacks: def.attacks.map((a) => ({
      ...a, telegraph: a.telegraph * e.telegraph, cooldown: a.cooldown * e.cooldown,
      duongKhi: a.duongKhi * e.damage, tamTri: a.tamTri * e.damage,
      ...(a.feed ? { feed: a.feed * e.damage } : {}),
    })),
  };
}
