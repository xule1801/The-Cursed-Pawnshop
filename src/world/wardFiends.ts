import * as THREE from 'three';
import type { Ghost } from './actors';
import { taperTube, v3 } from './animals';
import { arm, hand, leg, loft, pivot, type Limb } from './body';
import { createHead, type Head } from './head';
import { merged } from './props';
import { FLASH, approach, blotches, drape, fade, put, std, stride } from './soulFiends';
import { ball, puppet } from './swineFiends';
import * as tex from './textures';

/** Vải kẻ sọc của người bệnh Thanh Sơn, loang bẩn. */
const stripes = (base = '#b8c0c0', line = '#4a6a92') => tex.canvasTexture(256, 256, (g, w, h, rnd) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = line; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 13, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(60,48,36,${0.05 + rnd() * 0.12})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 6 + rnd() * 26, 0, 7); g.fill(); } });
/** Vải trắng loang máu khô. */
const bloodied = (base: string, n: number) => blotches(base, ['rgba(96,14,10,.55)', 'rgba(60,8,6,.5)', 'rgba(120,110,90,.18)'], n, 120);
/** Mái tóc ôm sọ, hở mặt. */
const cap = (head: THREE.Object3D, m: THREE.Material, grow = 1): void => {
  put(head, loft([[0.04, 0.086 * grow, 0.098 * grow, -0.034], [0.15, 0.099 * grow, 0.118 * grow, -0.021], [0.21, 0.093 * grow, 0.112 * grow, -0.02], [0.25, 0.067, 0.081, -0.022], [0.274, 0.002, 0.002, -0.024]], { rows: 30, seg: 70, from: 0.86, to: Math.PI * 2 - 0.86, fold: (q) => 0.003 * Math.sin(q * 30) }), m);
  put(head, loft([[0.19, 0.099 * grow, 0.118 * grow, -0.018], [0.225, 0.088, 0.106, -0.02], [0.255, 0.06, 0.074, -0.022], [0.275, 0.002, 0.002, -0.024]], { rows: 16, seg: 64, fold: (q) => 0.003 * Math.sin(q * 34) }), m);
};
const fringe = (head: THREE.Object3D, m: THREE.Material, len = 0.05): void => { put(head, merged(Array.from({ length: 18 }, (_, i) => { const a = -0.92 + (i / 17) * 1.84; const e = a + 0.16; return taperTube([v3(Math.sin(a) * 0.05, 0.25, Math.cos(a) * 0.062 - 0.022), v3(Math.sin(a) * 0.086, 0.224, Math.cos(a) * 0.104 - 0.02), v3(Math.sin(e) * 0.102, 0.19, Math.cos(e) * 0.121 - 0.016), v3(Math.sin(e) * 0.104, 0.19 - len * (0.7 + 0.3 * Math.sin(i * 2.7)), Math.cos(e) * 0.123 - 0.014)], (k) => 0.012 * (1 - k * 0.7), 18, 7); })), m); };
const eyeballs = (face: Head, m: THREE.Material, r = 0.0104): void => { for (const e of face.eyes) put(face.group, new THREE.SphereGeometry(r, 16, 12), m, e.x, e.y, e.z + 0.0016, false); };
const halo = (color: number): THREE.SpriteMaterial => { const map = tex.glow(); return new THREE.SpriteMaterial({ color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, ...(map ? { map } : {}) }); };

/** Y tá phòng khám: váy trắng loang máu, mũ y tá, một chân cà nhắc; người bệnh kẻ sọc bám sau lưng, tách ra là thành chó điên. */
export function createNurse(): Ghost {
  const object = new THREE.Group(); object.name = 'y-ta-dam-mau';
  const map = bloodied('#a4a69c', 16); const pj = stripes(); if (pj) pj.repeat.set(4, 2);
  const dress = std(map ? 0xffffff : 0xb4b6ae, 0.92, { side: THREE.DoubleSide, ...(map ? { map } : {}) }); const skin = std(0x8a9490, 0.55); const hair = std(0x14100e, 0.5, { side: THREE.DoubleSide }); const white = std(0xc4c6be, 0.8, { side: THREE.DoubleSide }); const red = std(0x8a1410, 0.6); const eye = std(0x0c0808, 0.1, { emissive: 0x601008 }); const steel = std(0x9aa0a4, 0.25, { metalness: 0.8 }); const pajama = std(pj ? 0xffffff : 0x8a98a8, 0.95, { side: THREE.DoubleSide, ...(pj ? { map: pj } : {}) }); const shoe = std(0xa8a8a0, 0.7);
  const face = createHead('ta-dao'); face.materials[0]!.color.setRGB(0.72, 0.9, 1.05); face.hair.visible = false;
  const body = pivot(object, 0, 0); const hips = pivot(body, 0, 0.92); const torso = pivot(hips, 0, 0);
  put(hips, loft([[-0.5, 0.215, 0.19], [-0.3, 0.205, 0.178], [-0.08, 0.186, 0.152], [0.06, 0.156, 0.118], [0.1, 0.15, 0.11]], { rows: 44, seg: 72, fold: drape(9, 0.014, 0, -0.5) }), dress);
  put(torso, loft([[0.05, 0.158, 0.12], [0.12, 0.152, 0.114], [0.25, 0.166, 0.126], [0.37, 0.176, 0.112], [0.44, 0.15, 0.086], [0.485, 0.074, 0.066], [0.515, 0.06, 0.058]], { rows: 50, seg: 70, fold: (q, y) => 0.004 * Math.sin(q * 9 + y * 24) }), dress); put(torso, loft([[0.07, 0.16, 0.123], [0.1, 0.158, 0.121], [0.125, 0.156, 0.118]], { rows: 8, seg: 50 }), white); for (let i = 0; i < 4; i++) put(torso, new THREE.SphereGeometry(0.0085, 12, 9), steel, 0, 0.17 + i * 0.07, 0.128 - i * 0.006, false); put(torso, new THREE.CylinderGeometry(0.044, 0.05, 0.1, 20), skin, 0, 0.535, -0.004);
  for (const s of [-1, 1]) put(torso, new THREE.BoxGeometry(0.075, 0.03, 0.008), white, s * 0.042, 0.49, 0.066).rotation.set(-0.5, 0, s * 0.42);
  const legs = [0.85, -0.85].map((s) => { const l = leg(body, skin, s, true); const f = ball(1, 0.042, 0.034, 0.112, 18, 12); put(l.tip, f, shoe, 0, -0.026, 0.045); return l; });
  const armL = arm(torso, dress, 1, 0.84, 0.162); const armR = arm(torso, dress, -1, 0.84, 0.162); hand(armL.tip, skin, 1, 0.5, 1, 0.02); hand(armR.tip, skin, -1, 0.95, 1, 0.02);
  // Ống tiêm to bằng bàn tay
  const needle = pivot(armR.tip, 0, -0.06, 0.03); needle.rotation.x = 1.5; { const g = new THREE.CylinderGeometry(0.02, 0.02, 0.16, 22); g.translate(0, 0.1, 0); put(needle, g, std(0xc8d4d0, 0.12, { transparent: true, opacity: 0.55 })); const q = new THREE.CylinderGeometry(0.015, 0.015, 0.08, 18); q.translate(0, 0.13, 0); put(needle, q, red); const n = new THREE.CylinderGeometry(0.0012, 0.0024, 0.15, 8); n.translate(0, 0.25, 0); put(needle, n, steel); const h = new THREE.CylinderGeometry(0.024, 0.024, 0.008, 22); h.translate(0, -0.02, 0); put(needle, h, steel); }
  const head = pivot(torso, 0, 0.57, 0.006); head.scale.setScalar(0.96); head.add(face.group); eyeballs(face, eye); cap(head, hair); fringe(head, hair, 0.035);
  // Búi tóc thấp, mũ y tá có chữ thập
  put(head, ball(0.05, 1.05, 0.9, 0.8), hair, 0, 0.1, -0.15); { const g = loft([[0, 0.096, 0.07], [0.05, 0.104, 0.075], [0.075, 0.1, 0.07], [0.078, 0.002, 0.002]], { rows: 12, seg: 40, square: 0.5 }); put(head, g, white, 0, 0.232, -0.03).rotation.x = -0.18; put(head, merged([new THREE.BoxGeometry(0.034, 0.011, 0.004), new THREE.BoxGeometry(0.011, 0.034, 0.004)]), red, 0, 0.276, 0.053, false).rotation.x = -0.18; }
  // Tay và đầu người bệnh kẻ sọc quàng qua vai
  const rider = pivot(torso, 0, 0.2, -0.17); put(rider, loft([[-0.3, 0.1, 0.07, 0.02], [-0.1, 0.15, 0.1], [0.12, 0.17, 0.11], [0.24, 0.12, 0.09, 0.02], [0.29, 0.03, 0.03, 0.03]], { rows: 40, seg: 50, fold: (q, y) => 0.007 * Math.sin(q * 7 + y * 28) }), pajama); for (const s of [-1, 1]) { put(rider, taperTube([v3(s * 0.15, 0.19, 0), v3(s * 0.21, 0.26, 0.12), v3(s * 0.12, 0.16, 0.28), v3(s * 0.02, 0.08, 0.31)], (k) => 0.042 * (1 - k * 0.45), 26, 14), pajama); put(rider, ball(0.03, 1.2, 0.7, 0.8), skin, s * 0.005, 0.075, 0.315); }
  const mane = pivot(rider, 0.1, 0.36, 0.03); put(mane, ball(0.095, 0.92, 1.12, 1), hair); put(mane, merged(Array.from({ length: 26 }, (_, i) => { const a = i * 0.9; return taperTube([v3(Math.sin(a) * 0.05, 0.07, Math.cos(a) * 0.05), v3(Math.sin(a) * 0.1, 0, Math.cos(a) * 0.1), v3(Math.sin(a + 0.3) * 0.105, -0.13 - (i % 4) * 0.02, Math.cos(a + 0.3) * 0.105)], (k) => 0.009 * (1 - k * 0.7), 10, 5); })), hair);
  const mats: THREE.Material[] = [dress, skin, hair, white, red, eye, steel, pajama, shoe, ...face.materials];
  return puppet(object, (dt, speed, p) => {
    const { t, mood, mode } = p; const w = mood.windup; const free = mode === 'tha'; const kneel = mode === 'quy'; const open = !!mood.open; const limp = Math.max(0, Math.sin(t * 6)) * Math.min(1, speed * 0.6);
    rider.visible = !free; mane.rotation.set(0.3 + 0.12 * Math.sin(t * 1.7), 0, -0.4 + 0.15 * Math.sin(t * 1.1));
    body.position.y = kneel ? -0.4 : open ? -0.13 : -0.05 * limp; body.rotation.z = 0.07 * limp; stride(legs, t * 0.8, Math.min(speed, 1.5), dt, kneel ? 1.15 : open ? 0.4 : 0.05);
    torso.rotation.x = approach(torso.rotation.x, kneel ? 0.4 : open ? 0.55 : free ? -0.12 : 0.14, dt * 7); torso.rotation.y = approach(torso.rotation.y, free || kneel ? 0 : -w * 0.6, dt * 9); head.rotation.z = approach(head.rotation.z, free ? 0.26 : 0.18 * Math.sin(t * 0.8), dt * 5); head.rotation.x = kneel ? 0.3 : -0.04;
    armR.a.rotation.x = approach(armR.a.rotation.x, free ? -1.5 : kneel ? -0.3 : -0.45 - w * 2.1, dt * 11); armR.b.rotation.x = approach(armR.b.rotation.x, free ? -0.1 : -0.8 + w * 0.4, dt * 9); armL.a.rotation.x = approach(armL.a.rotation.x, open ? -1.6 : free ? 0.1 : -0.5, dt * 8); armL.b.rotation.x = -0.6; armL.a.rotation.z = 0.12;
    eye.emissive.setHex(mood.angry || free ? 0xc01808 : 0x601008); dress.emissive.setHex(0).lerp(FLASH, p.hit * 0.35); fade(mats, p.presence);
  });
}

export interface Hound { object: THREE.Group; animate(dt: number, speed: number, crouch: number): void; dispose(): void }
/** Người bệnh tưởng mình là chó: áo kẻ sọc rách, bò bốn chân, tóc rũ che mặt, chỉ thấy hàm răng. Mặt hướng +z. */
export function createHound(): Hound {
  const object = new THREE.Group(); object.name = 'cho-dien'; const pj = stripes('#a8b0b0', '#3c5880'); if (pj) pj.repeat.set(4, 2);
  const cloth = std(pj ? 0xffffff : 0x8a98a8, 0.95, { side: THREE.DoubleSide, ...(pj ? { map: pj } : {}) }); const skin = std(0x98a09a, 0.55); const hair = std(0x100c0a, 0.6, { side: THREE.DoubleSide }); const tooth = std(0xd8ccb0, 0.35); const maw = std(0x2a0806, 0.5); const eye = new THREE.MeshBasicMaterial({ color: 0xff3018 });
  const spine = pivot(object, 0, 0.62); { const g = loft([[-0.42, 0.11, 0.1], [-0.34, 0.16, 0.14], [-0.1, 0.14, 0.12], [0.16, 0.18, 0.15], [0.32, 0.15, 0.13], [0.4, 0.06, 0.07]], { rows: 50, seg: 56, fold: (q, y) => 0.008 * Math.sin(q * 8 + y * 26) }); g.rotateX(Math.PI / 2); put(spine, g, cloth); }
  const limb = (x: number, z: number, front: boolean) => { const a = pivot(spine, x, -0.02, z); put(a, loft([[-0.32, 0.045, 0.045], [-0.16, 0.055, 0.058], [0, 0.07, 0.075]], { rows: 18, seg: 24, fold: (q, y) => 0.004 * Math.sin(q * 5 + y * 50) }), cloth); const b = pivot(a, 0, -0.31, 0); put(b, loft([[-0.28, 0.024, 0.024], [-0.12, 0.033, 0.034], [0, 0.042, 0.043]], { rows: 16, seg: 22 }), skin); const f = pivot(b, 0, -0.28, 0); put(f, ball(1, 0.034, 0.02, front ? 0.05 : 0.085, 16, 10), skin, 0, 0, 0.03); put(f, merged([-1.5, -0.5, 0.5, 1.5].map((k) => taperTube([v3(k * 0.013, 0, 0.06), v3(k * 0.02, 0.008, 0.095), v3(k * 0.023, -0.012, 0.125)], (q) => 0.0072 * (1 - q * 0.6), 8, 6))), skin); return { a, b, f }; };
  const limbs = [limb(0.15, 0.27, true), limb(-0.15, 0.27, true), limb(0.11, -0.32, false), limb(-0.11, -0.32, false)];
  const neck = pivot(spine, 0, 0.04, 0.4); put(neck, loft([[-0.08, 0.06, 0.06], [0.06, 0.055, 0.055]], { rows: 6, seg: 20 }), skin).rotation.x = 0.8; const skull = pivot(neck, 0, 0.06, 0.1); put(skull, ball(0.1, 0.86, 1.05, 1), skin); put(skull, ball(0.108, 0.9, 1, 1), hair, 0, 0.024, -0.028);
  put(skull, merged(Array.from({ length: 34 }, (_, i) => { const a = -1.5 + (i / 33) * 3; const l = 0.12 + (i % 5) * 0.022; return taperTube([v3(Math.sin(a) * 0.03, 0.115, Math.cos(a) * 0.03), v3(Math.sin(a) * 0.085, 0.07, Math.cos(a) * 0.09), v3(Math.sin(a) * 0.1, 0.07 - l * 0.6, Math.cos(a) * 0.104), v3(Math.sin(a) * 0.096, 0.07 - l * (Math.abs(a) < 0.5 ? 0.55 : 1.1), Math.cos(a) * 0.1)], (k) => 0.0085 * (1 - k * 0.7), 14, 6); })), hair);
  for (const s of [-1, 1]) put(skull, new THREE.SphereGeometry(0.0115, 14, 10), eye, s * 0.034, 0.012, 0.094, false); put(skull, ball(0.04, 1, 0.55, 0.7), maw, 0, -0.045, 0.072); const jaw = pivot(skull, 0, -0.045, 0.03); put(jaw, ball(0.05, 0.9, 0.42, 1.05), skin, 0, -0.022, 0.03); const teeth = (up: number) => merged(Array.from({ length: 9 }, (_, i) => { const a = -0.95 + (i / 8) * 1.9; const g = new THREE.ConeGeometry(0.0052, 0.02 + (i === 1 || i === 7 ? 0.012 : 0), 7); if (up > 0) g.rotateX(Math.PI); g.translate(Math.sin(a) * 0.037, up * 0.004, Math.cos(a) * 0.036); return g; })); put(skull, teeth(1), tooth, 0, -0.04, 0.066); put(jaw, teeth(-1), tooth, 0, -0.004, 0.036);
  const mats = [cloth, skin, hair, tooth, maw]; let t = 0; let low = 0;
  return {
    object,
    animate(dt, speed, crouch) {
      t += dt * (1 + speed * 0.12); low = approach(low, crouch, dt * 9); const run = Math.min(1, speed / 6); spine.position.y = 0.62 - 0.16 * low + 0.07 * run * Math.abs(Math.sin(t * 13)); spine.rotation.x = 0.16 * low + 0.14 * run * Math.sin(t * 13);
      limbs.forEach((l, i) => { const front = i < 2; const ph = t * 13 + (front ? 0 : Math.PI * 0.8) + (i % 2) * 0.5; l.a.rotation.x = run * 0.95 * Math.sin(ph) + (front ? -0.3 : 0.35) * low - (front ? 0 : 0.35); l.b.rotation.x = (front ? -0.1 : 0.6) + low * (front ? -0.55 : 0.5) + run * 0.5 * Math.max(0, Math.cos(ph)); l.f.rotation.x = -l.a.rotation.x - l.b.rotation.x - spine.rotation.x; });
      neck.rotation.x = -0.35 * low + 0.07 * Math.sin(t * 5); neck.rotation.z = 0.1 * Math.sin(t * 7) * (1 - run); jaw.rotation.x = 0.25 + 0.35 * run + 0.12 * Math.abs(Math.sin(t * 9));
    },
    dispose() { object.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); mats.forEach((m) => m.dispose()); eye.dispose(); pj?.dispose(); },
  };
}

/** Áo blouse mở cúc, tà dài tới gối, dùng chung cho Số Chín và ba bác sĩ giả. */
function coat(hips: THREE.Object3D, torso: THREE.Object3D, m: THREE.Material, inner: THREE.Material): void {
  put(hips, loft([[-0.5, 0.235, 0.2], [-0.25, 0.212, 0.17], [0, 0.178, 0.136], [0.08, 0.168, 0.126]], { rows: 40, seg: 70, from: 0.2, to: Math.PI * 2 - 0.2, fold: drape(8, 0.016, 0, -0.5) }), m);
  put(torso, loft([[0.04, 0.17, 0.13], [0.24, 0.186, 0.138], [0.38, 0.196, 0.124], [0.455, 0.16, 0.094], [0.5, 0.08, 0.074]], { rows: 44, seg: 70, from: 0.2, to: Math.PI * 2 - 0.2, fold: (q, y) => 0.005 * Math.sin(q * 8 + y * 22) }), m); put(torso, loft([[-0.1, 0.156, 0.116], [0.2, 0.17, 0.124], [0.4, 0.168, 0.106], [0.47, 0.08, 0.066], [0.52, 0.06, 0.058]], { rows: 40, seg: 60 }), inner);
  for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(0.05, 0.2, 0.008); put(torso, g, m, s * 0.052, 0.37, 0.126).rotation.set(-0.16, s * 0.3, s * 0.26); put(torso, new THREE.BoxGeometry(0.075, 0.006, 0.006), inner, s * 0.105, 0.27, 0.117, false); }
}

/** Số Chín đội lốt bác sĩ Lâm: áo blouse máu, quần kẻ sọc, sẹo mổ dưới chân tóc, nhựa đen vươn sau lưng như vòi. */
export function createNumberNine(): Ghost {
  const object = new THREE.Group(); object.name = 'so-chin'; const map = bloodied('#aeb0a6', 14); const pj = stripes(); if (pj) pj.repeat.set(5, 2);
  const white = std(map ? 0xffffff : 0xc2c4bc, 0.88, { side: THREE.DoubleSide, ...(map ? { map } : {}) }); const pajama = std(pj ? 0xffffff : 0x8a98a8, 0.95, { side: THREE.DoubleSide, ...(pj ? { map: pj } : {}) }); const skin = std(0xa8aca4, 0.5); const hair = std(0x16120f, 0.55, { side: THREE.DoubleSide }); const scar = std(0x8a4a44, 0.5); const eye = std(0x080606, 0.08, { emissive: 0x200404 }); const tar = std(0x050506, 0.12, { metalness: 0.35 }); const steel = std(0xaab0b4, 0.2, { metalness: 0.85 }); const shoe = std(0x1a1816, 0.5);
  const face = createHead('luc-phi', 'gia'); face.materials[0]!.color.setRGB(0.82, 0.98, 1.12); face.hair.visible = false; face.group.scale.set(0.94, 1.02, 0.96);
  const body = pivot(object, 0, 0); const hips = pivot(body, 0, 0.94); const torso = pivot(hips, 0, 0); coat(hips, torso, white, pajama); put(hips, loft([[-0.1, 0.16, 0.12], [0.08, 0.156, 0.116]], { rows: 8, seg: 40 }), pajama);
  const legs = [1, -1].map((s) => { const l = leg(body, pajama, s); put(l.tip, ball(1, 0.047, 0.036, 0.125, 18, 12), shoe, 0, -0.024, 0.045); return l; });
  const armL = arm(torso, white, 1, 1, 0.182); const armR = arm(torso, white, -1, 1, 0.182); hand(armL.tip, skin, 1, 0.3, 1.02); hand(armR.tip, skin, -1, 0.9, 1.02);
  const blade = pivot(armR.tip, 0, -0.05, 0.03); blade.rotation.x = 1.7; put(blade, new THREE.BoxGeometry(0.007, 0.15, 0.014), steel, 0, 0.02, 0); { const s = new THREE.Shape(); s.moveTo(-0.007, 0); s.lineTo(0.007, 0); s.quadraticCurveTo(0.02, 0.04, -0.004, 0.08); s.lineTo(-0.007, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.0016, bevelEnabled: false }); g.rotateY(Math.PI / 2); put(blade, g, steel, 0, 0.095, 0); }
  const head = pivot(torso, 0, 0.575, 0.004); head.add(face.group); eyeballs(face, eye, 0.0108); cap(head, hair, 0.985); fringe(head, hair, 0.018);
  for (const [a, y] of [[-0.6, 0.205], [0.15, 0.212], [0.75, 0.2]] as const) { put(head, taperTube([v3(Math.sin(a - 0.16) * 0.104, y - 0.012, Math.cos(a - 0.16) * 0.122 - 0.018), v3(Math.sin(a) * 0.106, y, Math.cos(a) * 0.124 - 0.018), v3(Math.sin(a + 0.16) * 0.104, y + 0.006, Math.cos(a + 0.16) * 0.122 - 0.018)], () => 0.0026, 12, 6), scar); }
  put(torso, new THREE.BoxGeometry(0.05, 0.034, 0.004), std(0xd8dcd8, 0.4), 0.1, 0.33, 0.13);
  // Vòi nhựa đen nối đốt, vươn từ gáy
  const arms = Array.from({ length: 6 }, (_, k) => { let node: THREE.Object3D = pivot(torso, (k % 2 ? -1 : 1) * (0.05 + (k >> 1) * 0.05), 0.4 - (k >> 1) * 0.12, -0.12); return Array.from({ length: 9 }, (_, i) => { const q = pivot(node, 0, i ? 0.13 : 0); const r = 0.036 * (1 - i / 10.5); const g = new THREE.CylinderGeometry(r * 0.88, r, 0.14, 14, 3); g.translate(0, 0.07, 0); put(q, g, tar); node = q; return q; }); });
  const mats: THREE.Material[] = [white, pajama, skin, hair, scar, eye, tar, steel, shoe, ...face.materials]; let rise = 0;
  return puppet(object, (dt, speed, p) => {
    const { t, mood, mode } = p; const w = mood.windup; const flood = mode === 'nhua'; const laugh = mode === 'cuoi'; const open = !!mood.open; rise = approach(rise, flood ? 1 : laugh ? 0.6 : 0.25 + w * 0.3, dt * 5);
    body.position.y = open ? -0.13 : flood ? 0.14 + 0.03 * Math.sin(t * 2) : 0.008 * Math.sin(t * 1.8); stride(legs, t * 0.85, flood ? 0 : Math.min(speed, 1.6), dt, open ? 0.4 : 0.03); torso.rotation.x = approach(torso.rotation.x, open ? 0.5 : flood ? -0.16 : 0.04, dt * 7); torso.rotation.y = approach(torso.rotation.y, flood || laugh ? 0 : -w * 0.6, dt * 9); head.rotation.x = approach(head.rotation.x, open ? 0.35 : flood || laugh ? -0.25 : 0, dt * 6); head.rotation.z = approach(head.rotation.z, laugh ? 0.3 * Math.sin(t * 13) * w : 0.13, dt * 7);
    const up = flood ? 1 : 0; armR.a.rotation.x = approach(armR.a.rotation.x, up ? -0.9 : -0.3 - w * (laugh ? 0.3 : 2), dt * 10); armL.a.rotation.x = approach(armL.a.rotation.x, up ? -0.9 : open ? -1.5 : -0.1, dt * 8); armR.a.rotation.z = approach(armR.a.rotation.z, up || laugh ? -1.0 : -0.1, dt * 7); armL.a.rotation.z = approach(armL.a.rotation.z, up || laugh ? 1.0 : 0.1, dt * 7); armR.b.rotation.x = approach(armR.b.rotation.x, up ? -0.2 : -0.7, dt * 8); armL.b.rotation.x = approach(armL.b.rotation.x, up ? -0.2 : -0.3, dt * 8);
    arms.forEach((c, k) => { const s = k % 2 ? 1 : -1; c.forEach((q, i) => { q.rotation.x = (i ? 0.02 : -0.7) + (open ? -0.22 : 0.13 * rise) + 0.09 * Math.sin(t * 1.9 - i * 0.55 + k * 1.7); q.rotation.z = (i ? 0.05 : 0.75 + (k >> 1) * 0.35) * s + 0.08 * Math.sin(t * 1.4 - i * 0.5 + k); q.scale.y = 0.55 + rise * 0.6; }); });
    eye.emissive.setHex(flood || mood.angry ? 0x901008 : 0x200404); white.emissive.setHex(0).lerp(FLASH, p.hit * 0.35); fade(mats, p.presence);
  });
}

/** Người đứng làm nền, không dùng khuôn mặt chi tiết: ba bác sĩ đeo khẩu trang, hoặc dân làng đã thành cương thi. */
function extra(kind: 'bac-si' | 'xac', m: { cloth: THREE.Material; inner: THREE.Material; skin: THREE.Material; hair: THREE.Material; mask: THREE.Material; dark: THREE.Material }): { object: THREE.Group; hips: THREE.Group; head: THREE.Group; arms: Limb[] } {
  const object = new THREE.Group(); const doctor = kind === 'bac-si'; for (const s of [1, -1]) { const l = leg(object, m.inner, s); put(l.tip, ball(1, 0.045, 0.034, 0.115, 14, 10), m.dark, 0, -0.024, 0.04); }
  const hips = pivot(object, 0, 0.94); const torso = pivot(hips, 0, 0);
  if (doctor) coat(hips, torso, m.cloth, m.inner); else { put(torso, loft([[-0.24, 0.2, 0.16], [0.05, 0.17, 0.13], [0.24, 0.182, 0.136], [0.38, 0.19, 0.12], [0.455, 0.15, 0.092], [0.51, 0.06, 0.06]], { rows: 44, seg: 56, fold: (q, y) => 0.008 * Math.sin(q * 7 + y * 21) }), m.cloth); }
  const arms = [arm(torso, m.cloth, 1, 0.98, 0.18), arm(torso, m.cloth, -1, 0.98, 0.18)]; hand(arms[0]!.tip, m.skin, 1, 0.25, 1, doctor ? 0 : 0.05); hand(arms[1]!.tip, m.skin, -1, 0.25, 1, doctor ? 0 : 0.05);
  const head = pivot(torso, 0, 0.58, 0.004); put(head, loft([[-0.08, 0.046, 0.05, -0.01], [-0.01, 0.054, 0.062, 0.008], [0.03, 0.072, 0.086, 0.004], [0.09, 0.083, 0.1, -0.006], [0.17, 0.088, 0.106, -0.014], [0.235, 0.066, 0.08, -0.018], [0.262, 0.002, 0.002, -0.02]], { rows: 34, seg: 44 }), m.skin); put(head, loft([[-0.004, 0.012, 0.009], [0.03, 0.009, 0.01], [0.055, 0.004, 0.004]], { rows: 8, seg: 14 }), m.skin, 0, 0.062, 0.096); cap(head, m.hair, 0.99); fringe(head, m.hair, 0.02);
  for (const s of [-1, 1]) { put(head, ball(0.014, 1.25, 0.72, 0.6, 16, 12), m.dark, s * 0.032, 0.118, 0.083, false); put(head, ball(0.018, 0.4, 1, 0.7, 14, 10), m.skin, s * 0.086, 0.09, -0.012); }
  if (doctor) { put(head, loft([[0.0, 0.058, 0.066, 0.006], [0.03, 0.078, 0.095, 0.006], [0.07, 0.085, 0.108, 0.002], [0.093, 0.085, 0.104, -0.002]], { rows: 14, seg: 40, from: -1.1, to: 1.1, fold: (_q, y) => 0.0025 * Math.sin(y * 260) }), m.mask); } else put(head, ball(0.02, 1.2, 0.6, 0.5, 16, 10), m.dark, 0, 0.034, 0.081, false);
  return { object, hips, head, arms };
}

export interface Doctors { object: THREE.Group; set(i: number, at: { x: number; z: number }, yaw: number, blur: number, near: boolean): void; animate(dt: number): void; dispose(): void }
export function createDoctors(): Doctors {
  const map = bloodied('#aeb0a6', 14); const pj = stripes(); if (pj) pj.repeat.set(5, 2); const m = { cloth: std(map ? 0xffffff : 0xc4c6be, 0.88, { side: THREE.DoubleSide, ...(map ? { map } : {}) }), inner: std(pj ? 0xffffff : 0x8a98a8, 0.95, { side: THREE.DoubleSide, ...(pj ? { map: pj } : {}) }), skin: std(0xa8a8a0, 0.55), hair: std(0x16120f, 0.55, { side: THREE.DoubleSide }), mask: std(0x7aa0a8, 0.9, { side: THREE.DoubleSide }), dark: std(0x080606, 0.2) };
  const object = new THREE.Group(); const men = [0, 1, 2].map(() => { const q = extra('bac-si', m); object.add(q.object); return { ...q, blur: 0, near: 0, want: 0 }; }); let t = 0;
  return {
    object, set(i, at, yaw, blur, near) { const q = men[i]!; q.object.position.set(at.x, 0, at.z); q.object.rotation.y = yaw; q.blur = blur; q.want = near ? 1 : 0; },
    animate(dt) { t += dt; men.forEach((q, i) => { q.near = approach(q.near, q.want, dt * 6); q.object.position.x += q.blur * 0.5 * Math.sin(t * 38 + i * 2); q.object.scale.set(1 - q.blur * 0.25, 1, 1 - q.blur * 0.25); q.head.rotation.z = 0.12 * Math.sin(t * 0.8 + i * 2.1); q.head.rotation.x = -0.1 * q.near; q.arms.forEach((a, k) => { const s = k ? -1 : 1; a.a.rotation.x = -0.05 - 0.04 * Math.sin(t * 1.3 + i); a.a.rotation.z = s * 0.1; a.b.rotation.x = -0.25; }); }); },
    dispose() { object.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); Object.values(m).forEach((x) => x.dispose()); map?.dispose(); pj?.dispose(); },
  };
}

/** Cả làng cương thi đứng quanh cây: hai tay duỗi thẳng, cúi lạy trăng. bow 0 là đứng thẳng, 1 là gập người. */
export function createBowers(spots: readonly { x: number; z: number }[], to: { x: number; z: number }): { object: THREE.Group; animate(dt: number, bow: number, shake: number, look: { x: number; z: number } | null): void; dispose(): void } {
  const map = blotches('#4a5448', ['rgba(30,24,16,.5)', 'rgba(90,100,80,.3)', 'rgba(20,28,24,.4)'], 260, 40); const m = { cloth: std(map ? 0xffffff : 0x4a5448, 1, { side: THREE.DoubleSide, ...(map ? { map } : {}) }), inner: std(0x2c3030, 1), skin: std(0x5a8a58, 0.6, { emissive: 0x081408 }), hair: std(0x3a3a34, 0.9, { side: THREE.DoubleSide }), mask: std(0, 1), dark: std(0x0a0c08, 0.4) }; const object = new THREE.Group();
  const men = spots.map((p, i) => { const q = extra('xac', m); q.object.position.set(p.x, 0, p.z); q.object.rotation.y = Math.atan2(to.x - p.x, to.z - p.z); q.object.scale.setScalar(0.92 + (i % 4) * 0.04); object.add(q.object); return q; }); let t = 0; let b = 0;
  return {
    object,
    animate(dt, bow, shake, look) { t += dt; b = approach(b, bow, dt * 5); men.forEach((q, i) => { const own = Math.min(1, Math.max(0, b * 1.15 - (i % 5) * 0.03)); q.hips.rotation.x = own * (0.95 + 0.1 * Math.sin(t * 1.6 + i)); q.hips.rotation.z = shake * 0.05 * Math.sin(t * 34 + i); let turn = 0; if (look) { const o = q.object; turn = Math.atan2(look.x - o.position.x, look.z - o.position.z) - o.rotation.y; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); } q.head.rotation.y = approach(q.head.rotation.y, Math.max(-1.3, Math.min(1.3, turn)) * (1 - b), dt * 8); q.head.rotation.x = own * 0.3; for (const a of q.arms) { a.a.rotation.x = -1.5 + own * 0.4; a.b.rotation.x = -0.05; } }); },
    dispose() { object.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); Object.values(m).forEach((x) => x.dispose()); map?.dispose(); },
  };
}

/** Cương thi trắng xanh: áo liệm lam thêu chữ thọ, mặt trắng bệch, móng dài, hai tay duỗi thẳng, nhảy chứ không đi. */
export function createStiff(): Ghost {
  const object = new THREE.Group(); object.name = 'cuong-thi-xanh';
  const silk = tex.canvasTexture(512, 512, (g, w, h) => { g.fillStyle = '#1c2c4a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(150,130,70,.75)'; g.lineWidth = 5; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 128 + (y % 2 ? 64 : 0) + 32; const cy = y * 128 + 64; g.beginPath(); g.arc(cx, cy, 34, 0, 7); g.stroke(); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(cx - 22, cy + i * 10); g.lineTo(cx + 22, cy + i * 10); g.stroke(); } g.beginPath(); g.moveTo(cx, cy - 26); g.lineTo(cx, cy + 26); g.stroke(); } }); if (silk) silk.repeat.set(2, 1);
  const robe = std(silk ? 0xffffff : 0x1c2c4a, 0.55, { side: THREE.DoubleSide, ...(silk ? { map: silk } : {}) }); const trim = std(0x8a7a44, 0.6, { side: THREE.DoubleSide }); const skin = std(0xa4b8aa, 0.55, { emissive: 0x060a08 }); const nail = std(0x20282a, 0.3); const hair = std(0x14120f, 0.7, { side: THREE.DoubleSide }); const eye = new THREE.MeshBasicMaterial({ color: 0xb8ffd0, transparent: true }); const fang = std(0xd8d0b4, 0.3); const ink = std(0x0a0808, 0.5); const boot = std(0x101012, 0.7);
  const face = createHead('luc-phi', 'gia'); face.materials[0]!.color.setRGB(0.76, 1.12, 1.3); face.hair.visible = false;
  const body = pivot(object, 0, 0); const hips = pivot(body, 0, 0.94); const torso = pivot(hips, 0, 0);
  put(hips, loft([[-0.74, 0.25, 0.22], [-0.4, 0.224, 0.19], [-0.1, 0.196, 0.156], [0.08, 0.178, 0.136]], { rows: 54, seg: 76, fold: drape(8, 0.016, 0, -0.74) }), robe); put(hips, loft([[-0.755, 0.254, 0.224], [-0.7, 0.252, 0.222]], { rows: 4, seg: 60 }), trim);
  put(torso, loft([[0.04, 0.18, 0.138], [0.24, 0.194, 0.142], [0.38, 0.2, 0.124], [0.455, 0.16, 0.094], [0.52, 0.074, 0.07]], { rows: 46, seg: 70, fold: (q, y) => 0.005 * Math.sin(q * 8 + y * 22) }), robe); put(torso, taperTube([v3(0.02, 0.5, 0.085), v3(0.1, 0.42, 0.118), v3(0.13, 0.3, 0.126), v3(0.125, 0.05, 0.12)], () => 0.009, 30, 8), trim); { const g = new THREE.TorusGeometry(0.073, 0.013, 10, 40); g.rotateX(Math.PI / 2 + 0.12); put(torso, g, trim, 0, 0.515, 0.002); }
  // Dây mực còn vắt quanh ngực
  put(torso, merged([0.12, 0.22, 0.31].map((y, k) => { const g = new THREE.TorusGeometry(0.2, 0.0045, 6, 60); g.scale(1, 0.74, 1); g.rotateX(Math.PI / 2 + (k - 1) * 0.18); g.translate(0, y, 0); return g; })), ink);
  const legs = [1, -1].map((s) => { const l = leg(body, robe, s); put(l.tip, ball(1, 0.05, 0.04, 0.125, 18, 12), boot, 0, -0.02, 0.04); return l; }); const claws = (tip: THREE.Object3D) => put(tip, merged([-1.5, -0.5, 0.5, 1.5].map((k) => taperTube([v3(k * 0.017, -0.14, 0.012), v3(k * 0.02, -0.21, 0.018), v3(k * 0.022, -0.275, 0.004)], (q) => 0.0062 * (1 - q * 0.8), 10, 6))), nail);
  const armL = arm(torso, robe, 1, 1.02, 0.186); const armR = arm(torso, robe, -1, 1.02, 0.186); for (const [a, s] of [[armL, 1], [armR, -1]] as const) { hand(a.tip, skin, s, 0.12, 1.08, 0.02); claws(a.tip); put(a.b, loft([[-0.27, 0.075, 0.078], [-0.1, 0.06, 0.062], [0, 0.05, 0.052]], { rows: 14, seg: 28, fold: (q, y) => 0.005 * Math.sin(q * 6 + y * 30) }), robe); }
  const head = pivot(torso, 0, 0.58, 0.004); head.add(face.group); for (const e of face.eyes) put(face.group, new THREE.SphereGeometry(0.0108, 14, 10), eye, e.x, e.y, e.z + 0.0018, false); cap(head, hair); fringe(head, hair, 0.024); const e0 = face.eyes[0]!; for (const s of [-1, 1]) { const g = new THREE.ConeGeometry(0.0048, 0.03, 9); g.rotateX(Math.PI); put(face.group, g, fang, s * 0.0155, e0.y - 0.083, e0.z + 0.012); }
  const cold = halo(0x70d8a0); const breath = new THREE.Sprite(cold); breath.position.set(0, 0.02, 0.2); head.add(breath);
  const mats: THREE.Material[] = [robe, trim, skin, nail, hair, eye, fang, ink, boot, ...face.materials]; let hop = 0;
  return puppet(object, (dt, speed, p) => {
    const { t, mood, mode } = p; const w = mood.windup; const leap = mode === 'nhay'; const spew = mode === 'phun'; const open = !!mood.open; const air = !open && speed > 0.35; hop = air ? hop + dt : 0; const h = leap ? Math.min(1, speed / 3) * 0.34 : air ? 0.13 * Math.abs(Math.sin(t * 7.5)) : 0;
    body.position.y = approach(body.position.y, open ? -0.02 : h, dt * 16); body.rotation.x = approach(body.rotation.x, open ? 0.22 : 0, dt * 6); body.rotation.z = open ? 0.05 * Math.sin(t * 22) : 0; const bend = Math.max(0, 0.18 - body.position.y) * (air ? 0.9 : 0.05); legs.forEach((l) => { l.a.rotation.x = approach(l.a.rotation.x, -bend, dt * 12); l.b.rotation.x = approach(l.b.rotation.x, bend * 2, dt * 12); });
    torso.rotation.y = approach(torso.rotation.y, spew || leap || open ? 0 : -w * 0.8, dt * 9); torso.rotation.x = approach(torso.rotation.x, spew ? -0.25 * w : 0, dt * 8); head.rotation.x = approach(head.rotation.x, spew ? -0.2 * w : 0, dt * 8); head.rotation.z = 0.03 * Math.sin(t * 9);
    for (const [a, s] of [[armL, 1], [armR, -1]] as const) { a.a.rotation.x = approach(a.a.rotation.x, open ? -0.25 : -1.48 - (s < 0 ? w * 0.4 : 0), dt * 10); a.a.rotation.z = approach(a.a.rotation.z, open ? s * 0.05 : s * (0.02 + (s < 0 && !spew ? w * 0.5 : 0)), dt * 9); a.b.rotation.x = approach(a.b.rotation.x, -0.06, dt * 8); }
    cold.opacity = (0.12 + (spew ? w * 0.7 : 0.05 * Math.sin(t * 2))) * p.presence; breath.scale.setScalar(0.3 + (spew ? w * 0.6 : 0)); eye.color.setHex(mood.angry ? 0xff7050 : 0xb8ffd0); robe.emissive.setHex(0).lerp(FLASH, p.hit * 0.35); fade(mats, p.presence);
  });
}

/** Một đóa loa kèn: ống trắng loe ra, mép đỏ. Miệng hướng +y, cao chừng 1. */
export function trumpetParts(): { white: THREE.BufferGeometry; rim: THREE.BufferGeometry } {
  return { white: loft([[0, 0.03, 0.03], [0.3, 0.06, 0.06], [0.6, 0.13, 0.13], [0.82, 0.27, 0.27], [0.93, 0.4, 0.4]], { rows: 26, seg: 50, fold: (q, y) => 0.05 * y * y * Math.cos(q * 5) }), rim: loft([[0.92, 0.39, 0.39], [0.965, 0.455, 0.455], [0.95, 0.5, 0.5]], { rows: 6, seg: 50, fold: (q, y) => 0.05 * y * y * Math.cos(q * 5) }) };
}

/** Hoa Bái Nguyệt: cái xác xanh của dân làng, rễ đỏ quấn khắp mình, hoa loa kèn nở trên vai trên lưng. */
export function createMoonBloom(): Ghost {
  const object = new THREE.Group(); object.name = 'hoa-bai-nguyet'; const map = blotches('#4c4a3a', ['rgba(24,18,10,.5)', 'rgba(110,40,30,.35)', 'rgba(70,90,60,.35)'], 320, 44); const hide = blotches('#5c9058', ['rgba(30,60,30,.45)', 'rgba(120,150,90,.3)', 'rgba(80,30,24,.3)'], 260, 34);
  const cloth = std(map ? 0xffffff : 0x4c4a3a, 1, { side: THREE.DoubleSide, ...(map ? { map } : {}) }); const skin = std(hide ? 0xe0f0d8 : 0x5c9058, 0.6, { emissive: 0x081208, ...(hide ? { map: hide } : {}) }); const root = std(0x8a1614, 0.4, { emissive: 0x3a0404 }); const petal = std(0xaca498, 0.85, { side: THREE.DoubleSide }); const rim = std(0xb81a18, 0.5, { side: THREE.DoubleSide, emissive: 0x500606 }); const hair = std(0x4a4c40, 0.95, { side: THREE.DoubleSide }); const eye = new THREE.MeshBasicMaterial({ color: 0xffb0a0, transparent: true }); const green = std(0x3c5a2c, 0.8);
  const face = createHead('luc-phi', 'gia'); face.materials[0]!.color.setRGB(0.42, 0.95, 0.7); face.hair.visible = false;
  const body = pivot(object, 0, 0); const hips = pivot(body, 0, 0.93); const torso = pivot(hips, 0, 0); put(hips, loft([[-0.34, 0.22, 0.19], [-0.1, 0.192, 0.156], [0.08, 0.172, 0.132]], { rows: 26, seg: 64, fold: (q, y) => 0.014 * Math.sin(q * 9 + y * 14) * Math.min(1, -y * 4 + 0.2) }), cloth);
  put(torso, loft([[0.04, 0.172, 0.132], [0.24, 0.186, 0.138], [0.38, 0.194, 0.122], [0.455, 0.152, 0.092], [0.51, 0.068, 0.066]], { rows: 44, seg: 66, fold: (q, y) => 0.008 * Math.sin(q * 7 + y * 21) }), cloth); put(torso, new THREE.CylinderGeometry(0.052, 0.058, 0.1, 20), skin, 0, 0.545, -0.002);
  const legs = [1, -1].map((s) => { const l = leg(body, cloth, s); put(l.tip, ball(1, 0.045, 0.032, 0.11, 16, 12), skin, 0, -0.03, 0.045); return l; }); const armL = arm(torso, cloth, 1, 1.02, 0.182); const armR = arm(torso, cloth, -1, 1.02, 0.182); hand(armL.tip, skin, 1, 0.35, 1.1, 0.045); hand(armR.tip, skin, -1, 0.35, 1.1, 0.045);
  // Rễ quấn xoắn quanh thân, tay, chân
  const coil = (r: number, y0: number, y1: number, n: number, th: number, ph: number, squash = 0.78) => taperTube(Array.from({ length: n * 8 + 1 }, (_, i) => { const k = i / (n * 8); const a = ph + k * n * Math.PI * 2; return v3(Math.sin(a) * r * (1 + 0.06 * Math.sin(i * 1.7)), y0 + (y1 - y0) * k, Math.cos(a) * r * squash); }), (k) => th * (1 - 0.35 * k), n * 22, 8);
  put(torso, merged([coil(0.195, -0.12, 0.46, 3, 0.013, 0), coil(0.198, -0.05, 0.42, 2, 0.009, 2.2)]), root); for (const a of [armL, armR]) { put(a.a, coil(0.058, -0.28, 0, 2, 0.009, 1, 1), root); put(a.b, coil(0.05, -0.28, 0.02, 3, 0.008, 0, 1), root); } legs.forEach((l) => { put(l.a, coil(0.088, -0.4, -0.03, 2, 0.011, 2, 1), root); put(l.b, coil(0.066, -0.4, 0, 3, 0.01, 0, 1), root); });
  put(object, merged(Array.from({ length: 9 }, (_, i) => { const a = i * 0.7; const l = 0.35 + (i % 3) * 0.18; return taperTube([v3(Math.sin(a) * 0.08, 0.1, Math.cos(a) * 0.08), v3(Math.sin(a) * l * 0.5, 0.035, Math.cos(a) * l * 0.5), v3(Math.sin(a + 0.3) * l, 0.012, Math.cos(a + 0.3) * l)], (k) => 0.017 * (1 - k * 0.75), 16, 7); })), root);
  const head = pivot(torso, 0, 0.58, 0.004); head.add(face.group); for (const e of face.eyes) put(face.group, new THREE.SphereGeometry(0.0108, 14, 10), eye, e.x, e.y, e.z + 0.0018, false); cap(head, hair, 0.98); put(head, merged([0, 1, 2].map((i) => taperTube([v3((i - 1) * 0.06, 0.27, -0.02), v3((i - 1) * 0.085, 0.2, 0.1), v3((i - 1) * 0.08, 0.1, 0.112), v3((i - 1) * 0.09, -0.02, 0.07)], (k) => 0.0062 * (1 - 0.5 * k), 26, 6))), root);
  // Hoa trên lưng, trên vai: mỗi đóa một cuống
  const parts = trumpetParts(); const flowers = ([[0, 0.42, -0.12, 0.5, -0.5, 0], [0.13, 0.46, -0.08, 0.36, -0.3, -0.7], [-0.14, 0.45, -0.08, 0.4, -0.4, 0.75], [0.09, 0.28, -0.14, 0.3, -1.1, -0.5], [-0.1, 0.24, -0.14, 0.34, -1.2, 0.45]] as const).map(([x, y, z, s, rx, rz]) => { const o = pivot(torso, x, y, z); o.rotation.set(rx, 0, rz); put(o, taperTube([v3(0, 0, 0), v3(0.02, 0.1, 0.01), v3(0, 0.2, 0)], () => 0.012, 14, 8), green); const f = pivot(o, 0, 0.19); put(f, parts.white, petal); put(f, parts.rim, rim); f.scale.setScalar(s); return { o, f, s }; });
  const glow = halo(0xffa090); const aura = new THREE.Sprite(glow); aura.position.set(0, 0.7, -0.2); torso.add(aura); const mats: THREE.Material[] = [cloth, skin, root, petal, rim, hair, eye, green, ...face.materials]; let bloom = 0.3;
  return puppet(object, (dt, speed, p) => {
    const { t, mood, mode } = p; const w = mood.windup; const burst = mode === 'no'; const open = !!mood.open; bloom = approach(bloom, burst ? 1.25 + 0.1 * Math.sin(t * 6) : open ? 0.35 : 0.72 + w * 0.3, dt * 5);
    body.position.y = open ? -0.16 : burst ? -0.04 : 0; stride(legs, t * 0.75, Math.min(speed, 1.5), dt, open ? 0.5 : 0.08); torso.rotation.x = approach(torso.rotation.x, open ? 0.6 : burst ? 0.5 + 0.1 * Math.sin(t * 3) : 0.12, dt * 6); torso.rotation.y = approach(torso.rotation.y, burst || open ? 0 : -w * 0.75, dt * 9); torso.rotation.z = 0.05 * Math.sin(t * 1.3); head.rotation.z = 0.35 * Math.sin(t * 0.6); head.rotation.x = burst ? 0.3 : 0.05;
    for (const [a, s] of [[armL, 1], [armR, -1]] as const) { a.a.rotation.x = approach(a.a.rotation.x, burst ? -0.5 : open ? -0.2 : -1.0 - (s < 0 ? w * 1.5 : 0.1 * Math.sin(t)), dt * 9); a.a.rotation.z = approach(a.a.rotation.z, burst ? s * 0.8 : s * 0.1, dt * 7); a.b.rotation.x = approach(a.b.rotation.x, -0.5, dt * 8); }
    flowers.forEach(({ o, f, s }, i) => { f.scale.set(s * bloom, s * (0.75 + 0.3 * bloom), s * bloom); o.rotation.y = 0.12 * Math.sin(t * 1.2 + i); }); glow.opacity = (burst ? 0.16 : 0.06) * p.presence; aura.scale.setScalar(burst ? 1.9 : 1.1); root.emissive.setHex(0x3a0404).multiplyScalar(1 + 1.2 * Math.max(0, Math.sin(t * 3.2)) + (burst ? 1.5 : 0)); eye.color.setHex(mood.angry ? 0xff4030 : 0xffb0a0); cloth.emissive.setHex(0).lerp(FLASH, p.hit * 0.35); fade(mats, p.presence);
  });
}
