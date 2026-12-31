import * as THREE from 'three';
import type { Ghost } from './actors';
import { taperTube, v3 } from './animals';
import { arm, hand, leg, loft, pivot } from './body';
import { elephantDrum } from './congVienTaySon';
import { createHead } from './head';
import { disposeTree } from './kit';
import { merged } from './props';
import { CALM, FLASH, approach, blotches, drape, fade, put, std, stride, type Mood } from './soulFiends';
import * as tex from './textures';

export interface Pose { mood: Mood; mode: string; hit: number; presence: number; t: number }
export function puppet(object: THREE.Group, move: (dt: number, speed: number, p: Pose) => void): Ghost {
  const p: Pose = { mood: CALM, mode: '', hit: 0, presence: 0, t: 0 };
  return {
    object, setShadows() { /* không có bóng thừa */ }, flash() { p.hit = 1; }, setPresence(v) { p.presence = v; }, setMood(q) { p.mood = q; }, setMode(q) { p.mode = q; },
    animate(dt, { speed }) { p.t += dt * (p.mood.stunned ? 0.08 : 1); p.hit = Math.max(0, p.hit - dt * 6); move(dt, speed, p); },
    dispose: () => disposeTree(object),
  };
}
export const ball = (r: number, x: number, y: number, z: number, a = 24, b = 18) => { const g = new THREE.SphereGeometry(r, a, b); g.scale(x, y, z); return g; };

/** Sa La: tóc vàng dài, áo cánh ngắn màu mận thêu vàng, váy quấn hoa văn phương Nam dài chấm gót, khăn vắt vai, trống chân voi đeo ngang hông. Mặt hướng +z. */
export function createDrummer(): Ghost {
  const object = new THREE.Group(); object.name = 'giang-dau';
  const ikat = tex.canvasTexture(512, 512, (g, w, h) => { g.fillStyle = '#4a1030'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) { g.fillStyle = ['#c8942c', '#1a2c4c', '#8a1c2c', '#d8b050'][y % 4]!; for (let x = 0; x < 8; x++) { const cx = x * 64 + 32; const cy = y * 64 + 32; g.beginPath(); g.moveTo(cx, cy - 25); g.lineTo(cx + 27, cy); g.lineTo(cx, cy + 25); g.lineTo(cx - 27, cy); g.closePath(); g.fill(); g.fillStyle = '#2a0a1c'; g.fillRect(cx - 7, cy - 7, 14, 14); g.fillStyle = ['#c8942c', '#1a2c4c', '#8a1c2c', '#d8b050'][y % 4]!; } g.fillStyle = 'rgba(216,176,80,.85)'; g.fillRect(0, y * 64 - 2, w, 4); } }); if (ikat) ikat.repeat.set(3, 2);
  const skirt = std(ikat ? 0xffffff : 0x5a1838, 0.8, { side: THREE.DoubleSide, ...(ikat ? { map: ikat } : {}) }); const top = std(0x4c1434, 0.6, { side: THREE.DoubleSide }); const gold = std(0xd8a840, 0.3, { metalness: 0.75 }); const hair = std(0xd8b468, 0.4, { side: THREE.DoubleSide, emissive: 0x1c1204 }); const skin = std(0xb08468, 0.5); const scarf = std(0xb0862c, 0.85, { side: THREE.DoubleSide }); const eye = std(0x1a0c04, 0.1, { emissive: 0x7a2a08 }); const strap = std(0x5a1410, 0.8);
  const face = createHead('ta-dao'); face.materials[0]!.color.setRGB(0.92, 0.8, 0.7); face.hair.visible = false;
  const body = pivot(object, 0, 0); const hips = pivot(body, 0, 0.94); const torso = pivot(hips, 0, 0);
  put(hips, loft([[-0.87, 0.225, 0.205], [-0.6, 0.205, 0.185], [-0.3, 0.198, 0.172], [-0.08, 0.186, 0.152], [0.06, 0.158, 0.118], [0.09, 0.15, 0.11]], { rows: 60, seg: 72, fold: drape(8, 0.016, 0, -0.85) }), skirt); put(hips, loft([[0.03, 0.166, 0.126], [0.06, 0.168, 0.128], [0.095, 0.16, 0.12]], { rows: 8, seg: 48 }), gold);
  put(torso, loft([[0.04, 0.162, 0.122], [0.1, 0.156, 0.116], [0.24, 0.166, 0.126], [0.36, 0.178, 0.112], [0.44, 0.15, 0.086], [0.48, 0.076, 0.068], [0.53, 0.058, 0.056]], { rows: 50, seg: 70, fold: (q, y) => 0.004 * Math.sin(q * 9 + y * 24) }), top); for (let i = 0; i < 6; i++) put(torso, new THREE.SphereGeometry(0.009, 12, 9), gold, 0, 0.12 + i * 0.058, 0.128 - Math.max(0, i - 3) * 0.012, false); put(torso, new THREE.CylinderGeometry(0.046, 0.05, 0.09, 20), skin, 0, 0.545, -0.004);
  put(torso, merged([0.5, 0.47].map((y, k) => { const g = new THREE.TorusGeometry(0.075 + k * 0.03, 0.007, 8, 40); g.rotateX(Math.PI / 2 + 0.25); g.translate(0, y, 0.012); return g; })), gold);
  const legs = [0.8, -0.8].map((s) => { const l = leg(body, skirt, s); put(l.tip, ball(1, 0.036, 0.028, 0.1, 16, 12), skin, 0, -0.03, 0.045); return l; });
  const armL = arm(torso, top, 1, 0.82, 0.162); const armR = arm(torso, top, -1, 0.82, 0.162); hand(armL.tip, skin, 1, 0.25, 0.95, 0.02); hand(armR.tip, skin, -1, 0.25, 0.95, 0.02); for (const a of [armL, armR]) put(a.tip, merged([0, 1, 2].map((i) => { const g = new THREE.TorusGeometry(0.036, 0.005, 7, 24); g.rotateX(Math.PI / 2); g.translate(0, 0.04 + i * 0.016, 0); return g; })), gold);
  const head = pivot(torso, 0, 0.578, 0.006); head.scale.setScalar(0.95); head.add(face.group); for (const e of face.eyes) put(face.group, new THREE.SphereGeometry(0.0098, 16, 12), eye, e.x, e.y, e.z + 0.0016, false);
  put(head, loft([[0.02, 0.09, 0.1, -0.034], [0.15, 0.1, 0.12, -0.02], [0.21, 0.094, 0.113, -0.02], [0.25, 0.067, 0.081, -0.022], [0.274, 0.002, 0.002, -0.024]], { rows: 34, seg: 80, from: 0.72, to: Math.PI * 2 - 0.72, fold: (q) => 0.003 * Math.sin(q * 34) }), hair); put(head, loft([[0.185, 0.1, 0.119, -0.018], [0.225, 0.088, 0.106, -0.02], [0.255, 0.06, 0.074, -0.022], [0.275, 0.002, 0.002, -0.024]], { rows: 18, seg: 70, fold: (q) => 0.003 * Math.sin(q * 34) }), hair);
  // Tóc mái rẽ hai bên, phủ kín chân tóc
  put(head, merged(Array.from({ length: 16 }, (_, i) => { const a = -0.86 + (i / 15) * 1.72; const s = a < 0 ? -1 : 1; const e = a + s * 0.3; return taperTube([v3(Math.sin(a) * 0.05, 0.25, Math.cos(a) * 0.062 - 0.022), v3(Math.sin(a) * 0.082, 0.224, Math.cos(a) * 0.1 - 0.02), v3(Math.sin(a) * 0.098, 0.187, Math.cos(a) * 0.118 - 0.016), v3(Math.sin(e) * 0.102, 0.152 - Math.abs(a) * 0.02, Math.cos(e) * 0.122 - 0.013), v3(Math.sin(e + s * 0.12) * 0.1, 0.13 - Math.abs(a) * 0.05, Math.cos(e + s * 0.12) * 0.12 - 0.014)], (k) => 0.0125 * (1 - k * 0.65), 30, 8); })), hair);
  const locks = Array.from({ length: 22 }, (_, i) => { const a = 0.8 + (i / 21) * 4.68; const l = 0.52 + (i % 5) * 0.05; const o = pivot(head, 0, 0.16, -0.012); put(o, taperTube([v3(Math.sin(a) * 0.075, 0.07, Math.cos(a) * 0.09), v3(Math.sin(a) * 0.107, -0.04, Math.cos(a) * 0.12), v3(Math.sin(a) * 0.12, -0.25, Math.cos(a) * 0.13 - 0.02), v3(Math.sin(a + 0.1) * 0.125, -l, Math.cos(a) * 0.12 - 0.03)], (k) => 0.021 * (1 - k * 0.72), 26, 8), hair); return o; });
  // Khăn vắt chéo vai, đuôi khăn rủ sau lưng
  put(torso, taperTube([v3(-0.13, 0.1, 0.15), v3(-0.02, 0.27, 0.155), v3(0.11, 0.42, 0.11), v3(0.15, 0.47, -0.01), v3(0.09, 0.36, -0.13), v3(-0.06, 0.14, -0.15)], () => 0.028, 60, 12), scarf); const tails = [0, 1].map((i) => { const o = pivot(torso, 0.13 + i * 0.03, 0.45, -0.08); put(o, loft([[-0.62, 0.05, 0.006], [-0.3, 0.052, 0.008], [0, 0.03, 0.02]], { rows: 24, seg: 20, fold: (q, y) => 0.006 * Math.sin(y * 22 + q * 2) }), scarf); return o; });
  const drum = elephantDrum(); const kit = pivot(torso, 0.24, -0.06, 0.2); kit.add(drum.object); drum.object.scale.setScalar(0.78); drum.object.position.set(0, -0.68, 0); kit.rotation.set(0.42, 0, -0.32);
  put(torso, taperTube([v3(0.24, 0.12, 0.28), v3(0.06, 0.34, 0.16), v3(-0.13, 0.46, 0.04), v3(-0.12, 0.3, -0.14), v3(0.12, 0.05, -0.12), v3(0.24, 0.0, 0.1)], () => 0.014, 60, 8), strap);
  const soft = tex.glow(); const pulse = new THREE.SpriteMaterial({ color: 0xff6030, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, ...(soft ? { map: soft } : {}) }); const glow = new THREE.Sprite(pulse); glow.position.set(0.3, 0.2, 0.38); torso.add(glow);
  const mats: THREE.Material[] = [skirt, top, gold, hair, skin, scarf, eye, strap, drum.skin, ...face.materials];
  return puppet(object, (dt, speed, p) => {
    const { t, mood, mode } = p; const w = mood.windup; const beat = mode === 'danh'; const sit = mode === 'nguc'; const open = !!mood.open; const hitR = beat ? Math.max(0, Math.sin(t * 7.2)) : 0; const hitL = beat ? Math.max(0, -Math.sin(t * 7.2)) : 0;
    body.position.y = sit ? -0.46 : open ? -0.12 : 0.012 * Math.sin(t * 2); stride(legs, t * 0.95, Math.min(speed, 1.6), dt, sit ? 1.2 : open ? 0.35 : 0.06);
    torso.rotation.x = approach(torso.rotation.x, sit ? 0.55 : open ? 0.5 : beat ? 0.12 : 0.06, dt * 8); torso.rotation.y = approach(torso.rotation.y, beat || sit ? 0 : -w * 0.7, dt * 9); head.rotation.x = approach(head.rotation.x, sit ? 0.35 : open ? 0.3 : -0.05, dt * 6); head.rotation.z = Math.sin(t * 1.4) * 0.05;
    armR.a.rotation.x = approach(armR.a.rotation.x, sit ? -0.4 : beat || mode === 'len' ? -0.95 - hitR * 0.55 : -0.35 - w * 2.0, dt * 14); armR.b.rotation.x = approach(armR.b.rotation.x, beat || mode === 'len' ? -0.95 : -0.55, dt * 9); armR.a.rotation.z = approach(armR.a.rotation.z, beat ? 0.42 : -0.16, dt * 9); armL.a.rotation.x = approach(armL.a.rotation.x, sit ? -0.4 : -0.72 - hitL * 0.5, dt * 14); armL.b.rotation.x = -0.95; armL.a.rotation.z = 0.12;
    drum.skin.emissive.setHex(0x301408).multiplyScalar(1 + (hitR + hitL) * 5 + (mode === 'len' ? w * 6 : 0)); pulse.opacity = (soft ? 0.6 : 0.1) * (hitR + hitL) * p.presence; glow.scale.setScalar(0.5 + (hitR + hitL) * 0.4);
    locks.forEach((o, i) => { o.rotation.x = Math.sin(t * 1.5 + i) * 0.03 + torso.rotation.x * 0.5; o.rotation.z = Math.sin(t * 1.1 + i * 0.7) * 0.025; }); tails.forEach((o, i) => { o.rotation.x = 0.12 + 0.08 * Math.sin(t * 2 + i) + Math.min(0.5, speed * 0.2); });
    eye.emissive.setHex(mood.angry || beat ? 0x8a2c08 : 0x4a1804); top.emissive.setHex(0x000000).lerp(FLASH, p.hit * 0.35); skirt.emissive.copy(top.emissive); fade(mats, p.presence);
  });
}

/** Phi đầu Tụng Mạt: cái đầu trọc xăm chữ bùa, khăn đen quấn cổ, kéo theo chùm dây đỏ phát sáng lẫn sương máu, một sợi tơ vàng quấn quanh. Bay ngang tầm mặt. */
export function createFlyingHead(): Ghost {
  const object = new THREE.Group(); object.name = 'phi-dau'; const body = pivot(object, 0, 1.5);
  const skin = std(0x74624f, 0.5); const ink = std(0x120c10, 0.8, { emissive: 0x200408 }); const cord = std(0x9a1418, 0.3, { emissive: 0x6a0608 }); const gold = std(0xffd050, 0.25, { metalness: 0.6, emissive: 0x9a6408 }); const eye = new THREE.MeshBasicMaterial({ color: 0xff5028 }); const cloth = std(0x16121a, 0.95, { side: THREE.DoubleSide }); const maw = std(0x1c0406, 0.6); const fang = std(0xe8dcc0, 0.4);
  const face = createHead('luc-phi', 'gia'); face.materials[0]!.color.setRGB(0.62, 0.56, 0.52); face.hair.visible = false; const head = pivot(body, 0, 0); head.scale.setScalar(1.35); face.group.position.y = -0.06; head.add(face.group);
  for (const e of face.eyes) put(face.group, new THREE.SphereGeometry(0.0092, 16, 12), eye, e.x, e.y, e.z + 0.0015, false);
  put(face.group, loft([[0.135, 0.088, 0.103, -0.02], [0.16, 0.0965, 0.115, -0.018], [0.19, 0.0975, 0.117, -0.018], [0.225, 0.086, 0.104, -0.02], [0.255, 0.058, 0.072, -0.022], [0.275, 0.002, 0.002, -0.024]], { rows: 34, seg: 60 }), skin); put(face.group, loft([[0.03, 0.082, 0.095, -0.034], [0.09, 0.092, 0.108, -0.026], [0.15, 0.0955, 0.113, -0.019], [0.19, 0.096, 0.115, -0.018]], { rows: 26, seg: 60, from: 1.25, to: Math.PI * 2 - 1.25 }), skin);
  // Chữ bùa xăm quanh sọ và sợi tơ vàng
  put(face.group, merged(Array.from({ length: 16 }, (_, i) => { const a = 0.9 + (i / 15) * 4.5; const r = [0.0985, 0.119]; const pts = Array.from({ length: 6 }, (_, k) => { const y = 0.1 + k * 0.024; const f = 1 - Math.max(0, y - 0.195) * 4.2; return v3(Math.sin(a + 0.09 * Math.sin(k * 2.4 + i)) * r[0]! * f, y, Math.cos(a + 0.09 * Math.sin(k * 2.4 + i)) * r[1]! * f - 0.016); }); return taperTube(pts, () => 0.0026, 24, 5); })), ink);
  const crown = put(face.group, (() => { const g = new THREE.TorusGeometry(0.111, 0.0028, 6, 60); g.rotateX(Math.PI / 2 + 0.1); g.translate(0, 0.165, -0.017); return g; })(), gold);
  const mouth = pivot(face.group, 0, (face.eyes[0]?.y ?? 0.055) - 0.069, (face.eyes[0]?.z ?? 0.085) + 0.014); put(mouth, ball(0.026, 1, 0.75, 0.4), maw, 0, 0, 0, false); for (const [x, y, s] of [[-0.013, 0.011, 1], [0.013, 0.011, 1], [-0.01, -0.012, -1], [0.01, -0.012, -1]] as const) { const g = new THREE.ConeGeometry(0.0038, 0.02, 7); if (s > 0) g.rotateX(Math.PI); put(mouth, g, fang, x, y, 0.009, false); }
  // Tai dài nhọn như tai dơi
  for (const s of [-1, 1]) { const g = loft([[0, 0.022, 0.007], [0.06, 0.03, 0.006], [0.13, 0.014, 0.004], [0.17, 0.002, 0.002]], { rows: 18, seg: 16 }); put(face.group, g, skin, s * 0.084, 0.07, -0.02).rotation.set(-0.35, 0, -s * 0.5); }
  put(head, loft([[-0.2, 0.05, 0.05], [-0.16, 0.074, 0.076], [-0.12, 0.066, 0.07], [-0.08, 0.06, 0.064]], { rows: 20, seg: 40, fold: (q, y) => 0.008 * Math.sin(q * 5 + y * 60) }), cloth);
  // Chùm dây đỏ kéo lê: mỗi dây một chuỗi khớp
  const tails = Array.from({ length: 7 }, (_, k) => { const a = k * 0.9; let node: THREE.Object3D = pivot(head, Math.sin(a) * 0.03, -0.17, Math.cos(a) * 0.03); const n = 6 + (k % 3); return Array.from({ length: n }, (_, i) => { const r = (k % 3 === 0 ? 0.021 : 0.013) * (1 - (i / n) * 0.55); const o = i ? pivot(node, 0, -0.12, 0) : node; put(o, taperTube([v3(0, 0.012, 0), v3(0.012 * Math.sin(k + i * 2), -0.06, 0.01), v3(0, -0.132, 0)], (q) => r * (1 + 0.22 * Math.sin(q * 12 + i)), 12, 9), cord); node = o; return o; }); });
  const silk = put(head, taperTube(Array.from({ length: 30 }, (_, i) => v3(Math.sin(i * 0.7) * (0.075 - i * 0.0012), -0.16 - i * 0.026, Math.cos(i * 0.7) * (0.075 - i * 0.0012))), () => 0.0032, 150, 5), gold);
  const soft = tex.glow(); const mist = new THREE.SpriteMaterial({ color: 0x8a1018, transparent: true, opacity: soft ? 0.4 : 0.06, depthWrite: false, ...(soft ? { map: soft } : {}) }); const puffs = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(mist); body.add(s); return s; });
  const mats: THREE.Material[] = [skin, ink, cord, gold, cloth, maw, fang, ...face.materials]; let gape = 0; let lean = 0;
  return puppet(object, (dt, speed, p) => {
    const { t, mood, mode } = p; const w = mood.windup; const chase = mode === 'duoi'; const stuck = !!mood.open; const back = mode === 've';
    body.position.y = approach(body.position.y, stuck ? 1.05 : chase || back ? 1.35 : 1.5 + 0.09 * Math.sin(t * 2.1) + w * 0.18, dt * 6); body.position.z = approach(body.position.z, stuck ? 0 : -w * 0.35, dt * 9); lean = approach(lean, chase || back ? 0.85 : stuck ? 0.1 : 0.12 + Math.min(0.35, speed * 0.1), dt * 6); head.rotation.x = stuck ? 0.25 : lean * 0.2 - w * 0.3; head.rotation.z = stuck ? 0.5 * Math.sin(t * 13) * 0.4 : 0.1 * Math.sin(t * 1.7);
    gape = approach(gape, chase || back ? 0.8 + 0.4 * Math.sin(t * 17) : 0.35 + w * 1.1, dt * 12); mouth.scale.set(0.8 + gape * 0.25, 0.35 + gape * 1.05, 1);
    tails.forEach((c, k) => c.forEach((o, i) => { o.rotation.x = (i === 0 ? lean * 1.1 : lean * 0.12) + (stuck ? 0.24 : 0.11) * Math.sin(t * (stuck ? 9 : 3.2) - i * 0.7 + k); o.rotation.z = 0.1 * Math.sin(t * 2.6 - i * 0.6 + k * 1.7); })); silk.rotation.y = t * 1.5; silk.rotation.x = lean * 0.9; crown.rotation.y = -t;
    puffs.forEach((s, i) => { const k = (t * 0.5 + i / 10) % 1; s.position.set(0.16 * Math.sin(i * 2.4 + t), -0.35 - k * 0.55, -k * (0.25 + lean)); s.scale.setScalar(0.22 + k * 0.4); }); mist.opacity = (soft ? 0.42 : 0.06) * p.presence; eye.color.setHex(mood.angry || chase ? 0xffa040 : 0xff5028); cord.emissive.setHex(0x6a0608).multiplyScalar(1 + 0.4 * Math.sin(t * 5)).lerp(FLASH, p.hit * 0.4); skin.emissive.setHex(0).lerp(FLASH, p.hit * 0.3); fade(mats, p.presence);
  });
}

/** Người ngồi xếp bằng không đầu: áo đen rộng, khăn kín cổ, sợi tơ vàng chạy vòng quanh vai. */
export function createHeadless(): { object: THREE.Group; animate(dt: number, alarm: number): void; dispose(): void } {
  const object = new THREE.Group(); const robe = std(0x18141c, 0.95, { side: THREE.DoubleSide, emissive: 0x040306 }); const trim = std(0x6a1a1c, 0.8); const skin = std(0x7a6c60, 0.6); const gold = std(0xffd050, 0.25, { metalness: 0.5, emissive: 0xb07408 });
  put(object, loft([[0, 0.46, 0.4], [0.1, 0.47, 0.41], [0.22, 0.35, 0.3], [0.4, 0.22, 0.18], [0.62, 0.235, 0.165], [0.76, 0.2, 0.13], [0.82, 0.1, 0.09], [0.88, 0.075, 0.075]], { rows: 70, seg: 80, fold: (q, y) => 0.014 * Math.sin(q * 7 + y * 16) * (1 - y * 0.7) }), robe);
  for (const s of [-1, 1]) { put(object, taperTube([v3(s * 0.1, 0.13, 0.12), v3(s * 0.4, 0.16, 0.18), v3(s * 0.3, 0.12, 0.42), v3(-s * 0.08, 0.1, 0.42)], (k) => 0.115 - 0.035 * k, 40, 18), robe); put(object, taperTube([v3(s * 0.2, 0.72, 0), v3(s * 0.31, 0.5, 0.05), v3(s * 0.3, 0.33, 0.24), v3(s * 0.27, 0.29, 0.34)], (k) => 0.075 - 0.02 * k, 34, 16), robe); put(object, ball(0.04, 1, 0.6, 1.4), skin, s * 0.27, 0.28, 0.4); put(object, taperTube([v3(s * 0.07, 0.86, 0.06), v3(s * 0.045, 0.6, 0.165), v3(0, 0.34, 0.2)], () => 0.014, 24, 6), trim); }
  put(object, loft([[0.8, 0.12, 0.11], [0.85, 0.105, 0.1], [0.92, 0.09, 0.088], [0.95, 0.07, 0.07], [0.955, 0.002, 0.002]], { rows: 20, seg: 44, fold: (q, y) => 0.008 * Math.sin(q * 4 + y * 50) }), robe);
  const rings = [0, 1, 2].map((i) => { const g = new THREE.TorusGeometry(0.3 + i * 0.06, 0.004, 6, 80); return put(object, g, gold, 0, 0.72 + i * 0.09, 0, false); }); let t = 0;
  return { object, animate(dt, alarm) { t += dt; rings.forEach((m, i) => { m.rotation.set(Math.PI / 2 + 0.22 * Math.sin(t * 1.3 + i), 0.22 * Math.cos(t + i * 2), t); }); gold.emissiveIntensity = 0.8 + 0.5 * Math.sin(t * (3 + alarm * 5)); object.rotation.z = alarm * 0.012 * Math.sin(t * 11); }, dispose: () => disposeTree(object) };
}

/** Cái đầu heo dùng chung: sọ, mõm có lỗ mũi, hàm dưới, tai cụp, nanh, mắt. big: phóng to cho tà vật. */
function pigHead(parent: THREE.Object3D, m: { hide: THREE.Material; nose: THREE.Material; dark: THREE.Material; eye: THREE.Material; tusk: THREE.Material }, tusks: boolean): { group: THREE.Group; jaw: THREE.Group; ears: THREE.Group[] } {
  const group = pivot(parent, 0, 0);
  const wrink = (q: number, y: number) => 0.005 * Math.sin(y * 70) * Math.max(0, Math.cos(q)) + 0.002 * Math.sin(q * 9 + y * 30);
  const skull = loft([[-0.17, 0.05, 0.05], [-0.12, 0.13, 0.135], [0, 0.165, 0.17], [0.1, 0.145, 0.142], [0.18, 0.105, 0.098], [0.27, 0.082, 0.072], [0.335, 0.08, 0.068], [0.36, 0.084, 0.073]], { rows: 60, seg: 46, fold: wrink }); skull.rotateX(Math.PI / 2 + 0.1); put(group, skull, m.hide, 0, 0, 0);
  const disc = loft([[0, 0.078, 0.066], [0.012, 0.087, 0.075], [0.03, 0.083, 0.071], [0.037, 0.05, 0.04], [0.038, 0.001, 0.001]], { rows: 16, seg: 34 }); disc.rotateX(Math.PI / 2 + 0.1); put(group, disc, m.nose, 0, -0.037, 0.352);
  for (const s of [-1, 1]) {
    put(group, ball(0.017, 0.8, 1.15, 0.45, 14, 10), m.dark, s * 0.031, -0.04, 0.392, false);
    put(group, ball(0.03, 1.1, 0.95, 0.8, 18, 14), m.hide, s * 0.083, 0.072, 0.115); put(group, ball(0.019, 1, 1, 0.8, 18, 14), m.eye, s * 0.09, 0.07, 0.135, false); const lid = new THREE.TorusGeometry(0.021, 0.006, 8, 20, Math.PI); put(group, lid, m.hide, s * 0.09, 0.073, 0.142).rotation.z = -s * 0.25;
    if (tusks) put(group, taperTube([v3(s * 0.062, -0.085, 0.25), v3(s * 0.092, -0.06, 0.29), v3(s * 0.098, 0.0, 0.3)], (k) => 0.012 * (1 - k * 0.8), 14, 8), m.tusk);
  }
  const ears = [-1, 1].map((s) => { const e = pivot(group, s * 0.1, 0.13, -0.02); put(e, loft([[0, 0.032, 0.012], [0.06, 0.066, 0.01, 0.016], [0.13, 0.052, 0.008, 0.045], [0.2, 0.004, 0.004, 0.09]].map((k) => [k[0]!, k[1]!, k[2]!, k[3] ?? 0]), { rows: 24, seg: 22 }), m.hide); e.rotation.set(0.75, 0, -s * 0.55); return e; });
  const jaw = pivot(group, 0, -0.09, 0.05); const j = loft([[0, 0.085, 0.05], [0.12, 0.066, 0.038], [0.22, 0.045, 0.026], [0.25, 0.01, 0.01]], { rows: 20, seg: 24 }); j.rotateX(Math.PI / 2); put(jaw, j, m.hide); return { group, jaw, ears };
}
const pigSkin = (base: string, spots: string[]) => blotches(base, spots, 420, 40);

/** Heo nái khai trí: đứng thẳng bằng hai chân sau, bụng sệ, hai chân trước co trước ngực như tay người, mắt có tròng trắng như mắt người. Mặt hướng +z. */
export function createPeepingSow(): Ghost {
  const object = new THREE.Group(); object.name = 'heo-nai'; const map = pigSkin('#a8786a', ['rgba(60,34,30,.35)', 'rgba(206,164,146,.3)', 'rgba(34,24,22,.55)']);
  const hide = std(map ? 0xffffff : 0xa8786a, 0.7, { emissive: 0x0c0504, ...(map ? { map } : {}) }); const nose = std(0x96605a, 0.4); const dark = std(0x120a08, 0.3); const white = std(0xe8e0d0, 0.2, { emissive: 0x2c2820 }); const iris = std(0x3a1c08, 0.1, { emissive: 0x502004 }); const hoof = std(0x33261f, 0.5); const bristle = std(0x2a1c16, 0.9); const tusk = std(0xd8c8a0, 0.4); const mud = std(0x3a2c1c, 0.95);
  const body = pivot(object, 0, 0); const trunk = pivot(body, 0, 0.62); const sag = (q: number, y: number) => 0.014 * Math.sin(y * 26) * Math.max(0, Math.cos(q)) + 0.005 * Math.sin(q * 7 + y * 17);
  put(trunk, loft([[-0.12, 0.17, 0.17, 0.0], [0, 0.33, 0.34, 0.03], [0.22, 0.375, 0.42, 0.07], [0.5, 0.345, 0.37, 0.04], [0.78, 0.3, 0.29, 0], [0.98, 0.24, 0.22, 0], [1.1, 0.16, 0.16, 0.01]], { rows: 80, seg: 70, fold: sag }), hide);
  put(trunk, merged(Array.from({ length: 6 }, (_, i) => { const g = ball(0.024, 1, 0.8, 1.2, 12, 9); const y = 0.12 + Math.floor(i / 2) * 0.18; g.translate((i % 2 ? 1 : -1) * 0.12, y, 0.47 - Math.abs(y - 0.24) * 0.22); return g; })), nose);
  put(trunk, merged(Array.from({ length: 70 }, (_, i) => { const g = new THREE.ConeGeometry(0.0045, 0.12 + (i % 4) * 0.02, 4); g.rotateX(-1.9); const y = 0.1 + (i / 70) * 1.05; g.translate(0.05 * Math.sin(i * 2.4), y, -0.29 + 0.03 * Math.abs(y - 0.4) + (y > 0.8 ? (y - 0.8) * 0.4 : 0)); return g; })), bristle); put(trunk, loft([[-0.1, 0.18, 0.18], [0.02, 0.335, 0.345, 0.03], [0.1, 0.352, 0.375, 0.045]].map((k) => [k[0]!, k[1]!, k[2]!, k[3] ?? 0]), { rows: 14, seg: 60, fold: (q, y) => 0.008 * Math.sin(q * 11 + y * 40) }), mud);
  const legs = [1, -1].map((s) => { const o = pivot(body, s * 0.2, 0.62); put(o, loft([[-0.6, 0.065, 0.075], [-0.5, 0.06, 0.066], [-0.34, 0.08, 0.09, -0.03], [-0.14, 0.14, 0.17], [0.05, 0.13, 0.16]].map((k) => [k[0]!, k[1]!, k[2]!, k[3] ?? 0]), { rows: 30, seg: 28 }), hide); for (const d of [-1, 1]) put(o, ball(0.04, 0.75, 0.75, 1.5, 14, 10), hoof, d * 0.032, -0.6, 0.05); return o; });
  const arms = [1, -1].map((s) => { const a = pivot(trunk, s * 0.27, 0.86, 0.08); put(a, loft([[-0.32, 0.055, 0.06], [-0.16, 0.07, 0.08], [0.03, 0.1, 0.11], [0.09, 0.05, 0.06]], { rows: 22, seg: 24 }), hide); const f = pivot(a, 0, -0.3); put(f, loft([[-0.3, 0.04, 0.045], [-0.15, 0.046, 0.05], [0.02, 0.058, 0.062]], { rows: 18, seg: 20 }), hide); for (const d of [-1, 1]) put(f, ball(0.032, 0.7, 1.25, 0.8, 14, 10), hoof, d * 0.024, -0.33, 0.01); return { a, f }; });
  const neck = pivot(trunk, 0, 1.12, 0.06); const h = pigHead(neck, { hide, nose, dark, eye: white, tusk }, true); h.group.scale.setScalar(1.25); h.group.position.set(0, 0.08, 0.05); const pupils = [-1, 1].map((s) => put(h.group, new THREE.SphereGeometry(0.0095, 14, 10), iris, s * 0.092, 0.07, 0.146, false));
  const mats: THREE.Material[] = [hide, nose, dark, white, iris, hoof, bristle, tusk, mud]; let down = 0;
  return puppet(object, (dt, speed, p) => {
    const { t, mood, mode } = p; const w = mood.windup; const run = mode === 'huc'; const dazed = !!mood.open; down = approach(down, run ? 1 : mode === 'lay' ? 0.8 * w : 0, dt * 7);
    trunk.rotation.x = down * 1.35 + (dazed ? 0.35 : 0.04 + w * -0.12 * (1 - down)); trunk.position.y = 0.62 - down * 0.02; const s = Math.sin(t * (run ? 17 : 5)) * Math.min(run ? 0.9 : 0.5, 0.2 + speed * 0.22) * (speed > 0.1 || run ? 1 : 0); legs.forEach((l, i) => { l.rotation.x = i ? -s : s; }); body.position.y = Math.abs(s) * 0.05 - (dazed ? 0.06 : 0); body.rotation.z = dazed ? 0.08 * Math.sin(t * 3) : 0.03 * Math.sin(t * 5) * Math.min(1, speed);
    arms.forEach(({ a, f }, i) => { a.rotation.x = approach(a.rotation.x, run ? -1.5 + (i ? s : -s) : dazed ? -0.3 : -0.75 - (i ? w * 0.9 : 0) + 0.06 * Math.sin(t * 1.7 + i), dt * 10); f.rotation.x = approach(f.rotation.x, run ? 0.2 : -1.15, dt * 9); a.rotation.z = (i ? -1 : 1) * 0.12; });
    neck.rotation.x = -down * 1.25 + (dazed ? 0.3 : 0.12) - (mode === 'rong' ? w * 0.7 : 0); neck.rotation.z = dazed ? 0.25 * Math.sin(t * 4) : mode === 'hat' ? -w * 0.5 : 0.09 * Math.sin(t * 0.7); neck.rotation.y = 0.14 * Math.sin(t * 0.5); h.jaw.rotation.x = mode === 'rong' ? 0.25 + w * 0.5 : run ? 0.22 : 0.06 + 0.05 * Math.sin(t * 6); h.ears.forEach((e, i) => { e.rotation.x = 0.75 + 0.1 * Math.sin(t * 2.3 + i * 2) + down * 0.4; });
    pupils.forEach((m, i) => { m.position.x = (i ? 1 : -1) * 0.092 + 0.007 * Math.sin(t * 0.9); }); iris.emissive.setHex(mood.angry || run ? 0xc03008 : 0x502004); hide.emissive.setHex(0x0c0504).lerp(FLASH, p.hit * 0.35); fade(mats, p.presence);
  });
}

/** Người đầu heo: thân đồ tể mặc áo vải thô, tạp dề da, ủng; trên vai là cái đầu heo rừng đen lông dựng, tay cầm dao bầu. Mặt hướng +z. */
export function createPigMan(): Ghost {
  const object = new THREE.Group(); object.name = 'heo-dau-nguoi'; const map = pigSkin('#3c3230', ['rgba(16,12,12,.5)', 'rgba(110,86,74,.3)', 'rgba(80,40,34,.35)']); const stain = blotches('#4a3a2c', ['rgba(20,14,10,.5)', 'rgba(96,72,50,.35)', 'rgba(64,22,18,.4)'], 260, 60);
  const hide = std(map ? 0xffffff : 0x3c3230, 0.8, { emissive: 0x080404, ...(map ? { map } : {}) }); const shirt = std(0x4c5048, 0.95, { side: THREE.DoubleSide }); const apron = std(stain ? 0xffffff : 0x4a3a2c, 0.55, { side: THREE.DoubleSide, ...(stain ? { map: stain } : {}) }); const pants = std(0x2c2c30, 0.95); const skin = std(0x8c8478, 0.6); const boot = std(0x141416, 0.35); const nose = std(0x6a4440, 0.4); const dark = std(0x0a0606, 0.3); const eye = new THREE.MeshBasicMaterial({ color: 0xffb040 }); const tusk = std(0xd8c8a0, 0.4); const steel = std(0x9aa0a4, 0.25, { metalness: 0.85 }); const wood = std(0x4a2c18, 0.7); const bristle = std(0x0e0a0a, 0.9);
  const body = pivot(object, 0, 0); const hips = pivot(body, 0, 0.93); const torso = pivot(hips, 0, 0); const legs = [1.1, -1.1].map((s) => { const l = leg(body, pants, s); put(l.tip, loft([[-0.05, 0.06, 0.066, 0.006], [0.05, 0.062, 0.066], [0.22, 0.078, 0.08], [0.26, 0.082, 0.084]].map((k) => [k[0]!, k[1]!, k[2]!, k[3] ?? 0]), { rows: 14, seg: 26 }), boot); put(l.tip, ball(1, 0.058, 0.045, 0.135, 20, 14), boot, 0, -0.03, 0.055); return l; });
  put(torso, loft([[-0.1, 0.19, 0.155], [0.05, 0.2, 0.175, 0.015], [0.2, 0.215, 0.18, 0.012], [0.36, 0.225, 0.155], [0.46, 0.185, 0.115], [0.52, 0.11, 0.1], [0.57, 0.09, 0.09]].map((k) => [k[0]!, k[1]!, k[2]!, k[3] ?? 0]), { rows: 60, seg: 70, fold: (q, y) => 0.006 * Math.sin(q * 8 + y * 22) }), shirt);
  put(torso, loft([[-0.52, 0.225, 0.2], [-0.25, 0.215, 0.19], [0, 0.212, 0.19, 0.01], [0.2, 0.22, 0.192, 0.012], [0.36, 0.2, 0.162]].map((k) => [k[0]!, k[1]!, k[2]!, k[3] ?? 0]), { rows: 50, seg: 40, from: -1.05, to: 1.05, fold: (q, y) => 0.008 * Math.sin(q * 6 + y * 11) * Math.max(0, 0.2 - y) }), apron); for (const s of [-1, 1]) put(torso, taperTube([v3(s * 0.13, 0.36, 0.14), v3(s * 0.12, 0.5, 0.05), v3(s * 0.05, 0.55, -0.07)], () => 0.012, 20, 7), apron); put(torso, loft([[-0.01, 0.216, 0.193, 0.008], [0.02, 0.219, 0.197, 0.008], [0.05, 0.214, 0.19, 0.008]], { rows: 6, seg: 50 }), wood);
  const armL = arm(torso, shirt, 1, 1.22, 0.215); const armR = arm(torso, shirt, -1, 1.22, 0.215); hand(armL.tip, skin, 1, 0.5, 1.15); hand(armR.tip, skin, -1, 1, 1.15);
  const knife = pivot(armR.tip, 0, -0.06, 0.03); { const s = new THREE.Shape(); s.moveTo(-0.03, 0); s.lineTo(0.035, 0); s.quadraticCurveTo(0.075, 0.14, 0.05, 0.3); s.lineTo(0, 0.37); s.quadraticCurveTo(-0.03, 0.2, -0.03, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.005, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1 }); g.rotateY(Math.PI / 2); put(knife, g, steel, 0, 0.06, 0); const h = new THREE.CylinderGeometry(0.014, 0.017, 0.14, 12); put(knife, h, wood, 0, 0, 0); knife.rotation.x = 1.75; }
  const neck = pivot(torso, 0, 0.58, 0.01); const h = pigHead(neck, { hide, nose, dark, eye, tusk }, true); h.group.scale.setScalar(1.12); h.group.position.set(0, 0.14, 0.03); put(neck, loft([[-0.09, 0.13, 0.13], [0, 0.125, 0.13], [0.1, 0.13, 0.135]], { rows: 14, seg: 36, fold: (q, y) => 0.01 * Math.sin(q * 5 + y * 40) }), hide);
  put(h.group, merged(Array.from({ length: 90 }, (_, i) => { const g = new THREE.ConeGeometry(0.0042, 0.11 + (i % 5) * 0.018, 4); g.translate(0, 0.05, 0); const k = (i % 30) / 30; const s = (Math.floor(i / 30) - 1) * 0.35 + 0.1 * Math.sin(i * 2.4); g.rotateX(-0.5 - k * 0.9); g.rotateZ(-s); g.translate(s * 0.13, 0.145 - k * k * 0.18, 0.06 - k * 0.24); return g; })), bristle);
  const mats: THREE.Material[] = [hide, shirt, apron, pants, skin, boot, nose, dark, tusk, steel, wood, bristle];
  const soft = tex.glow(); const gazeM = new THREE.SpriteMaterial({ color: 0xffb050, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, ...(soft ? { map: soft } : {}) }); const gaze = [-1, 1].map((s) => { const q = new THREE.Sprite(gazeM); q.position.set(s * 0.1, 0.08, 0.17); q.scale.setScalar(0.2); h.group.add(q); return q; });
  return puppet(object, (dt, speed, p) => {
    const { t, mood, mode } = p; const w = mood.windup; const stare = mode === 'nhin'; const dazed = !!mood.open; const out = mode === 'dung';
    body.position.y = dazed ? -0.14 : 0; stride(legs, t * 0.8, Math.min(speed, 1.7), dt, dazed ? 0.4 : 0.05); torso.rotation.x = approach(torso.rotation.x, dazed ? 0.4 : stare ? 0.14 : 0.08, dt * 7); torso.rotation.y = approach(torso.rotation.y, stare || out || dazed ? 0 : -w * 0.75, dt * 9);
    neck.rotation.x = approach(neck.rotation.x, dazed ? 0.35 : stare ? -0.12 : 0.05, dt * 6); neck.rotation.z = approach(neck.rotation.z, stare ? 0.42 * w : dazed ? 0.25 * Math.sin(t * 5) : 0.1 * Math.sin(t * 0.6), dt * 6); h.jaw.rotation.x = 0.08 + 0.08 * Math.sin(t * 4) + (stare ? w * 0.3 : 0); h.ears.forEach((e, i) => { e.rotation.x = 0.35 + 0.1 * Math.sin(t * 2 + i * 2); });
    armR.a.rotation.x = approach(armR.a.rotation.x, dazed ? -0.2 : stare || out ? -0.15 : -0.35 - w * 2.3, dt * 10); armR.b.rotation.x = approach(armR.b.rotation.x, -0.5, dt * 8); armL.a.rotation.x = approach(armL.a.rotation.x, dazed ? -2.0 : -0.25, dt * 8); armL.b.rotation.x = approach(armL.b.rotation.x, dazed ? -1.9 : -0.4, dt * 8);
    gazeM.opacity = (soft ? 0.9 : 0.15) * p.presence * (stare ? 0.3 + 0.7 * w : mood.angry ? 0.35 : 0.15); gaze.forEach((q) => q.scale.setScalar(0.16 + (stare ? w * 0.34 : 0))); eye.color.setHex(dazed ? 0x6a4020 : 0xffb040); hide.emissive.setHex(0x080404).lerp(FLASH, p.hit * 0.35); shirt.emissive.setHex(0).lerp(FLASH, p.hit * 0.3); fade(mats, p.presence);
  });
}

/** Bầy heo trong trại: đứng ăn cúi đầu, con khai trí thì ngẩng cổ, bùa định thân dán ở gáy. */
export function createHerd(n: number): { object: THREE.Group; set(i: number, at: { x: number; z: number } | null, yaw: number, up: number, seal: number, lying: boolean): void; animate(dt: number): void; dispose(): void } {
  const object = new THREE.Group(); const map = pigSkin('#bc8c80', ['rgba(90,56,50,.25)', 'rgba(224,186,170,.35)', 'rgba(50,38,34,.3)']); const nose = std(0xa87068, 0.45); const dark = std(0x140c0a, 0.25); const eye = std(0x18100c, 0.15, { emissive: 0x080402 }); const hoof = std(0x3a2c26, 0.5); const charm = tex.talisman(); const paper = std(charm ? 0xffffff : 0xe0c040, 0.9, { side: THREE.DoubleSide, emissive: 0x3a2c08, ...(charm ? { map: charm } : {}) }); const spark = new THREE.MeshBasicMaterial({ color: 0xffd070 });
  const hides = [0xffffff, 0xd8b8b0, 0xf0dcd4].map((c) => std(map ? c : 0xbc8c80, 0.72, { emissive: 0x100806, ...(map ? { map } : {}) }));
  const trunkG = loft([[-0.6, 0.05, 0.05], [-0.5, 0.19, 0.2], [-0.25, 0.25, 0.265], [0.05, 0.26, 0.28], [0.3, 0.235, 0.25], [0.48, 0.17, 0.18], [0.58, 0.1, 0.11]], { rows: 50, seg: 44, fold: (q, y) => 0.009 * Math.sin(y * 30) * Math.max(0, Math.cos(q)) }); trunkG.rotateX(Math.PI / 2); const legG = loft([[-0.32, 0.04, 0.045], [-0.2, 0.045, 0.05], [0, 0.08, 0.095], [0.08, 0.055, 0.065]], { rows: 18, seg: 18 }); const tailG = taperTube(Array.from({ length: 14 }, (_, i) => v3(Math.sin(i * 0.85) * 0.03, Math.cos(i * 0.85) * 0.03, -i * 0.009)), (k) => 0.011 - 0.007 * k, 50, 6);
  const all = Array.from({ length: n }, (_, i) => {
    const o = pivot(object, 0, 0); o.visible = false; const hide = hides[i % 3]!; const b = pivot(o, 0, 0.52); const k = 0.94 + (i % 4) * 0.045; o.scale.setScalar(k); put(b, trunkG, hide); put(b, tailG, hide, 0, 0.12, -0.58);
    const legs = [[-1, 0.32], [1, 0.32], [-1, -0.34], [1, -0.34]].map(([s, z]) => { const l = pivot(b, s! * 0.14, -0.17, z!); put(l, legG, hide); put(l, ball(0.045, 0.85, 0.6, 1.25, 12, 9), hoof, 0, -0.33, 0.015); return l; });
    const neck = pivot(b, 0, 0.08, 0.5); const h = pigHead(neck, { hide, nose, dark, eye, tusk: nose }, false); h.group.position.z = 0.08; const tag = put(neck, new THREE.PlaneGeometry(0.13, 0.3), paper, 0, 0.17, 0.0); tag.rotation.x = -1.0; tag.visible = false; const bar = put(o, new THREE.BoxGeometry(0.5, 0.045, 0.045), spark, 0, 1.35, 0, false); bar.visible = false;
    return { o, b, legs, neck, h, tag, bar, up: 0, seal: 0, lying: false, live: false };
  }); let t = 0;
  return {
    object,
    set(i, at, yaw, up, seal, lying) { const p = all[i]!; p.o.visible = !!at; if (!at) return; p.o.position.set(at.x, 0, at.z); p.o.rotation.y = yaw; p.up = up; p.seal = seal; p.lying = lying; },
    animate(dt) {
      t += dt; all.forEach((p, i) => { if (!p.o.visible) return; const still = p.seal >= 1; p.b.position.y = p.lying ? 0.24 : 0.52; p.legs.forEach((l, k) => { l.rotation.x = p.lying ? (k < 2 ? -1.35 : 1.35) : 0; }); const chew = Math.sin(t * 7 + i * 1.9); p.neck.rotation.x = p.lying ? 0.25 : (1 - p.up) * (0.78 + (still ? 0 : 0.05 * chew)) - p.up * 0.28; p.neck.rotation.y = still ? 0 : (1 - p.up) * 0.12 * Math.sin(t * 0.7 + i); p.h.jaw.rotation.x = still ? 0 : (1 - p.up) * 0.1 * (1 + chew); p.h.ears.forEach((e, k) => { e.rotation.x = 0.75 - p.up * 0.5 + (still ? 0 : 0.07 * Math.sin(t * 2.4 + k + i)); }); p.tag.visible = still; p.bar.visible = p.seal > 0.02 && !still; p.bar.scale.x = Math.max(0.02, p.seal); });
      eye.emissive.setHex(0x080402);
    },
    dispose: () => disposeTree(object),
  };
}

/** Bóng người đầu heo đứng ngoài cửa sổ, chỉ thấy dáng đen và hai đốm mắt; càng căng càng tới gần. */
export function createWatchers(n: number): { object: THREE.Group; animate(dt: number, dread: number, me: { x: number; z: number }): void; dispose(): void } {
  const object = new THREE.Group(); const black = std(0x0c0a10, 1, { emissive: 0x020204 }); const eye = new THREE.MeshBasicMaterial({ color: 0xffb040 }); const soft = tex.glow(); if (soft) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: 0x7088b0, transparent: true, opacity: 0.75, depthWrite: false })); m.position.set(0, 1.7, -1.6); m.scale.set(6, 3.6, 1); object.add(m); }
  const all = Array.from({ length: n }, (_, i) => { const o = pivot(object, (i - (n - 1) / 2) * 1.05, 0, (i % 2) * -0.7); put(o, loft([[0, 0.17, 0.13], [0.6, 0.19, 0.14], [0.95, 0.2, 0.15], [1.3, 0.24, 0.15], [1.46, 0.16, 0.11], [1.54, 0.1, 0.1]], { rows: 40, seg: 36 }), black); const neck = pivot(o, 0, 1.62, 0.02); const h = pigHead(neck, { hide: black, nose: black, dark: black, eye, tusk: black }, false); h.group.scale.setScalar(1.1); return { o, neck }; }); let t = 0;
  return { object, animate(dt, dread) { t += dt; all.forEach((p, i) => { p.neck.rotation.z = 0.16 * Math.sin(t * 0.4 + i * 2) + dread * 0.25 * (i % 2 ? 1 : -1); p.o.position.z = (i % 2) * -0.7 + dread * 0.55; }); }, dispose: () => disposeTree(object) };
}
