import * as THREE from 'three';
import { taperTube, v3 } from './animals';
import { arm, hand, loft, pivot, type Limb } from './body';
import { createHead } from './head';
import { merged } from './props';
import { approach, blotches, put, std } from './soulFiends';
import { ball } from './swineFiends';

export const both = [1, -1] as const;
/** Vải loang màu, dùng cho áo cũ. */
export const cloth = (base: string, spots: string[], rough = 0.78, n = 200, size = 46): THREE.MeshStandardMaterial => { const map = blotches(base, spots, n, size); return std(map ? 0xffffff : new THREE.Color(base).getHex(), rough, { side: THREE.DoubleSide, ...(map ? { map } : {}) }); };
export interface Robed {
  body: THREE.Group; hips: THREE.Group; torso: THREE.Group; head: THREE.Group; arms: Limb[]; feet: THREE.Mesh[]; face: ReturnType<typeof createHead>; mats: THREE.Material[];
  /** Dáng đi, khom, ngã và vung tay phải; `raise` 0–1 giơ hai tay. */
  pose(dt: number, t: number, speed: number, o: { open: boolean; windup: number; raise?: number; lean?: number; sway?: number; stoop?: number }): void;
}
/** Người mặc áo dài tới gót: thân, hai ống tay rộng, tóc hoặc đầu trần, mặt hướng +z. */
export function robed(object: THREE.Group, o: { robe: THREE.Material; trim: THREE.Material; skin: THREE.Material; hair: THREE.Material; shoe: THREE.Material; wide?: number; girl?: boolean; old?: boolean; tint?: [number, number, number]; sleeve?: number; flare?: number; claw?: number; bun?: boolean; bald?: boolean }): Robed {
  const k = o.wide ?? 1; const fl = o.flare ?? 1; const face = createHead(o.girl ? 'ta-dao' : 'luc-phi', o.old ? 'gia' : 'thuong'); if (o.tint) face.materials[0]!.color.setRGB(...o.tint); face.hair.visible = false;
  const body = pivot(object, 0, 0); const hips = pivot(body, 0, 0.9); const torso = pivot(hips, 0, 0); const sh = o.girl ? 0.195 : 0.235;
  put(hips, loft([[-0.84, 0.29 * k * fl, 0.25 * k * fl], [-0.5, 0.25 * k * fl, 0.215 * k * fl], [-0.2, 0.215 * k, 0.18 * k], [0.06, 0.18 * k, 0.15 * k]], { rows: 64, seg: 110, fold: (q, y) => 0.019 * Math.min(1, -Math.min(0, y) * 1.3) * (Math.sin(q * 9 + 0.5 * Math.sin(y * 6)) + 0.4 * Math.sin(q * 17)) }), o.robe);
  put(torso, loft([[0.0, 0.178 * k, 0.15 * k], [0.18, 0.185 * k, 0.155 * k], [0.34, sh * k, 0.15 * k], [0.43, sh * 0.8 * k, 0.108], [0.5, 0.09, 0.078], [0.545, 0.072, 0.068]], { rows: 46, seg: 70, fold: (q, y) => 0.005 * Math.sin(q * 7 + y * 22) }), o.robe);
  put(torso, loft([[0.005, 0.184 * k, 0.156 * k], [0.05, 0.19 * k, 0.162 * k], [0.09, 0.186 * k, 0.158 * k]], { rows: 8, seg: 60 }), o.trim); put(torso, merged(both.map((s) => taperTube([v3(s * 0.075, 0.535, -0.01), v3(s * 0.06, 0.48, 0.075), v3(-s * 0.01, 0.34, 0.158 * k), v3(-s * 0.075 * k, 0.1, 0.148 * k)], () => 0.013, 30, 8))), o.trim); put(torso, new THREE.CylinderGeometry(0.05, 0.056, 0.11, 22).translate(0, 0.57, 0), o.skin);
  const w = o.sleeve ?? 0.11; const arms = both.map((s) => { const a = arm(torso, o.robe, s, 1.08, sh * 0.93 * k); hand(a.tip, o.skin, s, 0.5, o.girl ? 0.94 : 1.05, o.claw ?? 0); put(a.b, loft([[-0.2, w * 1.25, w * 0.9], [-0.08, w * 0.85, w * 0.72], [0.03, 0.06, 0.06]], { rows: 20, seg: 44, fold: (q, y) => 0.008 * Math.sin(q * 6) * Math.max(0, -y * 4) }), o.robe); return a; });
  const feet = both.map((s) => put(body, ball(1, 0.058, 0.05, 0.13, 20, 12), o.shoe, s * 0.1, 0.05, 0.08)); const head = pivot(torso, 0, 0.625, 0.012); head.add(face.group);
  if (!o.bald) { put(head, loft([[0.02, 0.09, 0.106, -0.026], [0.14, 0.101, 0.122, -0.024], [0.225, 0.082, 0.099, -0.022], [0.266, 0.004, 0.004, -0.022]], { rows: 24, seg: 70, from: 0.7, to: Math.PI * 2 - 0.7, fold: (q, y) => 0.003 * Math.sin(q * 31 + y * 9) }), o.hair); if (o.bun) put(head, ball(0.05, 1, 0.9, 1, 22, 16), o.hair, 0, 0.285, -0.045); }
  return { body, hips, torso, head, arms, feet, face, mats: [o.robe, o.trim, o.skin, o.hair, o.shoe, ...face.materials],
    pose(dt, t, speed, m) { const go = Math.min(1, speed); const ra = m.raise ?? 0; const hit = m.windup * (1 - ra); body.position.y = approach(body.position.y, m.open ? -0.3 : 0.025 * Math.abs(Math.sin(t * 7)) * go, dt * 8); hips.rotation.y = 0.12 * Math.sin(t * 7) * go; feet.forEach((f, i) => { f.position.z = 0.08 + 0.13 * go * Math.sin(t * 7 + i * Math.PI); f.visible = !m.open; }); torso.rotation.x = approach(torso.rotation.x, m.open ? 0.62 : (m.stoop ?? 0.06) + (m.lean ?? 0), dt * 7); torso.rotation.y = approach(torso.rotation.y, m.open ? 0 : hit * 0.9, dt * 9); torso.rotation.z = (m.sway ?? 0.03) * Math.sin(t * 1.6); head.rotation.x = approach(head.rotation.x, m.open ? 0.45 : -(m.stoop ?? 0) * 0.7, dt * 7); head.rotation.z = 0.06 * Math.sin(t * 1.1);
      arms.forEach((a, i) => { const right = i === 1; a.a.rotation.x = approach(a.a.rotation.x, m.open ? -0.3 : -0.35 - ra * 1.35 - (right ? hit * 2.1 : 0) + 0.25 * go * Math.sin(t * 7 + i * Math.PI), dt * 9); a.a.rotation.z = approach(a.a.rotation.z, (right ? -1 : 1) * (0.13 + 0.35 * ra), dt * 8); a.b.rotation.x = approach(a.b.rotation.x, m.open ? -0.5 : -0.75 + ra * 0.45 + (right ? hit * 0.35 : 0), dt * 9); }); } };
}
