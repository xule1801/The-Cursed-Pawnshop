import * as THREE from 'three';
import { PEEK, STIR, type HoleRitual } from '../core/holeRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

const HOLES: Vec2[] = [-2.6, -7.0].flatMap((z) => [-4.1, 0, 4.1].map((x) => ({ x, z })));
const BEG: Vec2 = { x: 0, z: -4.4 };
const FROM: Vec2 = { x: -5.4, z: -8.9 };

/** Phủ chuột giữa làng hoang: sân gạch vỡ, tường đổ khoác lụa đỏ, đèn lồng treo ngang gối, kiệu hoa, mười mâm cỗ đất. */
export function createPhuChuot(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x0b0810);
  scene.fog = new THREE.FogExp2(0x150e12, 0.03);
  b.mats.stone.roughness = 0.95;
  b.block('dirt', 0, -0.14, 0, 32, 0.12, 34, { solid: false, tile: 3 }); b.block('stone', 0, -0.05, -4.6, 13, 0.05, 10.9, { solid: false, tile: 1.7 });
  const clean = (g: THREE.BufferGeometry) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; };

  // ----- Tường đổ quanh sân, mái cổng cong -----
  const ruin = (x: number, z: number, w: number, d: number, i: number) => b.block('mud', x, 0, z, w, 1.75 + Math.sin(i * 2.7) * 0.55, d, { solid: false });
  for (let i = 0; i < 13; i++) ruin(-6.0 + i * 1.0, -10.15, 1.0, 0.4, i); for (const s of [-1, 1]) for (let i = 0; i < 11; i++) ruin(s * 6.6, -9.6 + i * 1.0, 0.4, 1.0, i + s); b.walls.push({ minX: -7, maxX: 7, minZ: -10.4, maxZ: -9.95, low: false }, { minX: -6.9, maxX: -6.4, minZ: -10.2, maxZ: 1, low: false }, { minX: 6.4, maxX: 6.9, minZ: -10.2, maxZ: 1, low: false });
  for (const s of [-1, 1]) { b.block('mud', s * 4.05, 0, 0.85, 5.1, 1.55, 0.35); b.block('redWood', s * 1.35, 0, 0.85, 0.3, 2.6, 0.4, { solid: false }); }
  const roof = (x: number, y: number, z: number, w: number, d: number) => { const g = loft([[-w / 2, 0.02, d * 0.62], [-w * 0.42, 0.05, d * 0.52], [0, 0.05, d * 0.46], [w * 0.42, 0.05, d * 0.52], [w / 2, 0.02, d * 0.62]], { rows: 30, seg: 28, square: 4 }); g.rotateZ(Math.PI / 2); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 0.42 * (Math.abs(p.getX(i)) / (w / 2)) ** 3 - Math.abs(p.getZ(i)) * 0.45); g.computeVertexNormals(); g.translate(x, y, z); b.add('ceramic', g); };
  roof(0, 2.95, 0.85, 4.0, 1.4); b.plane(tex.sign('THỬ PHỦ', '#5a1410', '#e8c060', 384, 128), 0, 2.45, 1.1, 1.5, 0.48);
  // Lụa đỏ vắt trên tường
  for (const [x, z, r] of [[-4.4, -9.88, 0], [-1.6, -9.88, 0], [1.6, -9.88, 0], [4.4, -9.88, 0], [-6.36, -6.4, 1.571], [-6.36, -2.6, 1.571], [6.36, -6.4, 1.571], [6.36, -2.6, 1.571]] as const) { const g = new THREE.TorusGeometry(1.25, 0.075, 10, 34, Math.PI); g.scale(1, 0.38, 0.5); g.rotateX(Math.PI); g.rotateY(r); g.translate(x, 1.62, z); b.add('redCloth', g); for (const s of [-1, 1]) { const k = clean(loft([[-0.62, 0.075, 0.03], [-0.2, 0.055, 0.03], [0.05, 0.03, 0.03]], { rows: 14, seg: 20 })); k.rotateY(r); k.translate(x + (r ? 0 : s * 1.25), 1.6, z + (r ? s * 1.25 : 0)); b.add('redCloth', k); } }
  b.plane(tex.glyph('song-hy', '#e0b048'), 0, 1.5, -9.9, 1.15, 1.15, { transparent: true });

  // ----- Đèn lồng đỏ treo ngang gối -----
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xb01c14, roughness: 0.6, emissive: 0xff2c10, emissiveIntensity: 0.9 });
  const lampGeo: THREE.BufferGeometry[] = []; const ribs: THREE.BufferGeometry[] = [];
  const lantern = (x: number, z: number) => { const g = clean(loft([[-0.12, 0.05, 0.05], [-0.09, 0.105, 0.105], [0, 0.14, 0.14], [0.09, 0.105, 0.105], [0.12, 0.05, 0.05]], { rows: 22, seg: 32, fold: (q) => 0.004 * Math.cos(q * 12) })); g.translate(x, 0.52, z); lampGeo.push(g); for (const y of [0.39, 0.65]) { const c = new THREE.CylinderGeometry(0.055, 0.055, 0.025, 18); c.translate(x, y, z); ribs.push(c); } const t = new THREE.ConeGeometry(0.025, 0.13, 8); t.translate(x, 0.31, z); ribs.push(t); b.cylinder('bark', x, 0, z - 0.16, 0.014, 0.018, 0.85, false, 7); const a = new THREE.CylinderGeometry(0.01, 0.01, 0.2, 6); a.rotateX(Math.PI / 2); a.translate(x, 0.84, z - 0.07); b.add('bark', a); };
  for (const s of [-1, 1]) { for (const z of [2.0, 3.3, 4.6, 5.9]) lantern(s * 1.75, z); for (const z of [-0.6, -4.8, -9.0]) lantern(s * 6.05, z); lantern(s * 2.2, -9.45); }
  scene.add(new THREE.Mesh(merged(lampGeo), lampMat), new THREE.Mesh(merged(ribs), b.mats.brass));

  // ----- Kiệu hoa giữa sân, sát tường bắc -----
  const chair = new THREE.Group(); chair.position.set(0, 0, -8.95); scene.add(chair);
  { const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; chair.add(q); return q; };
    add(new THREE.BoxGeometry(1.2, 0.16, 0.95), b.mats.redWood, 0, 0.3, 0); add(new THREE.BoxGeometry(1.1, 1.25, 0.05), b.mats.redCloth, 0, 1.0, -0.44); for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.05, 1.25, 0.85), b.mats.redCloth, s * 0.55, 1.0, 0); add(new THREE.CylinderGeometry(0.035, 0.035, 1.45, 12), b.mats.brass, s * 0.57, 1.05, 0.45); const pole = add(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 12), b.mats.darkWood, s * 0.68, 0.42, 0.1); pole.rotation.x = Math.PI / 2; }
    const top = add(new THREE.ConeGeometry(0.98, 0.5, 4), b.mats.redWood, 0, 1.92, 0); top.rotation.y = Math.PI / 4; top.scale.z = 0.85; add(new THREE.SphereGeometry(0.09, 20, 14), b.mats.brass, 0, 2.2, 0); for (let i = 0; i < 13; i++) add(new THREE.ConeGeometry(0.022, 0.13, 6), b.mats.brass, -0.6 + i * 0.1, 1.6, 0.53).rotation.x = Math.PI; }
  const veil = new THREE.Mesh(loft([[-1.15, 0.52, 0.04], [-0.5, 0.5, 0.03], [0, 0.5, 0.02]], { rows: 30, seg: 60, fold: (q, y) => 0.02 * Math.sin(q * 16) * (0.3 - y) }), b.mats.redCloth); veil.position.set(0, 1.62, 0.48); veil.castShadow = true; chair.add(veil); b.walls.push({ minX: -0.85, maxX: 0.85, minZ: -10, maxZ: -8.4, low: true });

  // ----- Cỗ cưới và bếp ở sân ngoài -----
  const feast = (x: number, z: number) => { b.cylinder('redWood', x, 0.62, z, 0.62, 0.6, 0.05, false, 34); b.cylinder('darkWood', x, 0, z, 0.07, 0.2, 0.62, false, 14); b.walls.push({ minX: x - 0.6, maxX: x + 0.6, minZ: z - 0.6, maxZ: z + 0.6, low: true }); for (let i = 0; i < 6; i++) { const a = i * 1.047; const px = x + Math.sin(a) * 0.36; const pz = z + Math.cos(a) * 0.36; b.cylinder('white', px, 0.67, pz, 0.13, 0.08, 0.03, false, 22); const g = new THREE.IcosahedronGeometry(0.075, 1); g.scale(1.15, 0.7, 1); g.rotateY(i); g.translate(px, 0.73, pz); b.add(i % 2 ? 'dirt' : 'mud', g); } b.cylinder('ceramic', x, 0.67, z, 0.03, 0.055, 0.17, false, 16); };
  feast(-4.4, 2.7); feast(-4.6, 5.0); feast(4.5, 2.7);
  b.block('mud', 4.9, 0, 5.3, 1.7, 0.7, 0.9, { solid: true, low: true }); for (const x of [4.5, 5.3]) { b.cylinder('black', x, 0.7, 5.3, 0.27, 0.2, 0.16, false, 26); const g = new THREE.CircleGeometry(0.16, 20); g.translate(x, 0.32, 5.752 - 0.9 - 0.004); g.rotateY(0); b.add('flame', g); }
  const oil = new THREE.Group(); oil.position.set(4.9, 0.7, 5.08); scene.add(oil); { const m = new THREE.Mesh(loft([[0, 0.07, 0.07], [0.05, 0.12, 0.12], [0.16, 0.13, 0.13], [0.24, 0.07, 0.07], [0.29, 0.05, 0.05], [0.32, 0.065, 0.065]], { rows: 30, seg: 34 }), new THREE.MeshStandardMaterial({ color: 0x6a4020, roughness: 0.3 })); m.castShadow = true; oil.add(m); const c = new THREE.Mesh(new THREE.SphereGeometry(0.062, 18, 12), b.mats.redCloth); c.scale.y = 0.5; c.position.y = 0.325; oil.add(c); }
  // Thiệp hồng trên bệ, gói vàng
  b.block('stone', -2.5, 0, 6.6, 0.6, 0.75, 0.45, { solid: true, low: true }); b.block('redCloth', -2.5, 0.75, 6.6, 0.24, 0.012, 0.32, { solid: false, rotY: 0.3 }); { const m = b.plane(tex.glyph('hy', '#e8c050'), -2.5, 0.767, 6.6, 0.15, 0.15, { rotX: -Math.PI / 2, rotY: 0.3, transparent: true }); m.receiveShadow = false; }
  b.block('stone', 3.0, 0, 6.7, 0.5, 0.5, 0.4, { solid: true, low: true }); { const g = clean(loft([[0, 0.09, 0.07], [0.05, 0.13, 0.1], [0.12, 0.09, 0.075], [0.16, 0.035, 0.03], [0.21, 0.07, 0.055]], { rows: 20, seg: 32, fold: (q, y) => 0.006 * Math.sin(q * 8 + y * 30) })); g.translate(3.0, 0.5, 6.7); b.add('brass', g); const r = new THREE.TorusGeometry(0.045, 0.009, 8, 24); r.rotateX(Math.PI / 2); r.translate(3.0, 0.655, 6.7); b.add('redCloth', r); }
  // Bờ rào đổ, nhà hoang phía xa, cỏ dại
  for (const [x0, x1, z0, z1] of [[-6.8, 6.8, 7.7, 8.0], [-6.9, -6.5, 0.9, 7.9], [6.5, 6.9, 0.9, 7.9]] as const) { b.block('mud', (x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, 0.6, z1 - z0, { solid: false }); b.walls.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1, low: true }); }
  for (const [x, z, r] of [[-11, -6, 0.3], [11.5, -4, -0.4], [-10.5, 5, 0.1], [10.8, 7, 0.5], [-5, -15.5, 0.1], [5.5, -15.5, -0.2]] as const) { b.block('mud', x, 0, z, 4.2, 2.3, 3.2, { solid: false, rotY: r }); const g = new THREE.CylinderGeometry(0.1, 2.5, 1.5, 4); g.rotateY(Math.PI / 4 + r); g.scale(1.15, 1, 0.95); g.translate(x, 3.0, z); b.add('thatch', g); b.block('black', x - Math.sign(x) * 2.0, 0.7, z, 0.6, 0.9, 0.9, { solid: false, rotY: r }); }
  { const list: THREE.BufferGeometry[] = []; for (let i = 0; i < 420; i++) { const s = i % 2 ? 1 : -1; const side = i % 3; const x = side ? s * (5.6 + ((i * 0.37) % 0.75)) : -6.2 + ((i * 1.7) % 12.4); const z = side ? -9.8 + ((i * 2.9) % 17) : 7.3 + ((i * 0.13) % 0.35); const h = 0.18 + ((i * 13) % 9) * 0.035; const g = new THREE.ConeGeometry(0.011, h, 4); g.rotateZ(Math.sin(i * 3.3) * 0.35); g.translate(x, h / 2, z); list.push(g); } const m = new THREE.Mesh(merged(list), new THREE.MeshStandardMaterial({ color: 0x3a4424, roughness: 1 })); scene.add(m); }

  // ----- Sáu miệng hang -----
  const rimGeo = merged(Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 6.283; const g = new THREE.IcosahedronGeometry(0.13 + (i % 4) * 0.025, 1); g.scale(1.2, 0.6, 1); g.rotateY(i); g.translate(Math.sin(a) * 0.5, 0.03, Math.cos(a) * 0.5); return g; })); const rimMat = new THREE.MeshStandardMaterial({ color: 0x4a3626, roughness: 1 });
  const furMat = new THREE.MeshStandardMaterial({ color: 0x7a7066, roughness: 0.95 }); const pinkMat = new THREE.MeshStandardMaterial({ color: 0xb87a70, roughness: 0.6 }); const eyeMat = new THREE.MeshStandardMaterial({ color: 0x140404, roughness: 0.1 }); const oilLamp = new THREE.MeshBasicMaterial({ color: 0xffc040 });
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0x8a8480, transparent: true, opacity: 0.16, depthWrite: false }); const puff = new THREE.IcosahedronGeometry(0.2, 2);
  /** Đầu chuột ló khỏi hang: big là lão chuột đội mũ chú rể, tay giơ đèn. */
  const headOf = (big: boolean) => { const g = new THREE.Group(); const add = (q: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const k = new THREE.Mesh(q, m); k.position.set(x, y, z); k.castShadow = true; g.add(k); return k; }; const s = loft([[-0.12, 0.08, 0.08], [-0.05, 0.13, 0.125], [0.05, 0.125, 0.115], [0.16, 0.07, 0.065], [0.25, 0.03, 0.028], [0.27, 0.006, 0.006]], { rows: 34, seg: 36 }); s.rotateX(Math.PI / 2 - 0.1); add(s, furMat, 0, 0.14, 0); add(loft([[-0.35, 0.13, 0.12], [0, 0.11, 0.1], [0.12, 0.08, 0.08]], { rows: 14, seg: 26 }), big ? b.mats.redCloth : furMat, 0, 0, -0.05); add(new THREE.SphereGeometry(0.02, 12, 10), pinkMat, 0, 0.12, 0.27); for (const e of [-1, 1]) { const o = add(new THREE.SphereGeometry(0.07, 20, 14), pinkMat, e * 0.1, 0.25, -0.03); o.scale.set(1, 1, 0.25); o.rotation.y = e * 0.4; add(new THREE.SphereGeometry(0.019, 12, 10), eyeMat, e * 0.066, 0.18, 0.115); } if (big) { add(new THREE.CylinderGeometry(0.08, 0.1, 0.09, 26), b.mats.black, 0, 0.3, -0.02); add(new THREE.TorusGeometry(0.1, 0.01, 8, 30), b.mats.brass, 0, 0.262, -0.02).rotation.x = Math.PI / 2; const l = add(new THREE.SphereGeometry(0.05, 16, 12), oilLamp, 0.24, 0.2, 0.12); l.scale.y = 1.25; g.scale.setScalar(1.7); } else g.scale.setScalar(1.05); return g; };
  const holes = HOLES.map((p, i) => {
    const g = new THREE.Group(); g.position.set(p.x, 0, p.z); scene.add(g);
    const pit = new THREE.Mesh(new THREE.CircleGeometry(0.44, 40), new THREE.MeshBasicMaterial({ color: 0x030202 })); pit.rotation.x = -Math.PI / 2; pit.position.y = 0.012; const rim = new THREE.Mesh(rimGeo, rimMat); rim.rotation.y = i * 1.3; rim.castShadow = rim.receiveShadow = true; const light = new THREE.Mesh(new THREE.CircleGeometry(0.4, 36), new THREE.MeshBasicMaterial({ color: 0xffc040, transparent: true, opacity: 0, depthWrite: false })); light.rotation.x = -Math.PI / 2; light.position.y = 0.02; const heap = new THREE.Mesh(merged(Array.from({ length: 16 }, (_, k) => { const q = new THREE.IcosahedronGeometry(0.16 + (k % 3) * 0.05, 1); q.scale(1.2, 0.7, 1); const r = 0.36 * Math.sqrt(k / 16); q.translate(Math.sin(k * 2.4) * r, 0.05 + (0.36 - r) * 0.5, Math.cos(k * 2.4) * r); return q; })), rimMat); heap.visible = false; heap.castShadow = true;
    const fume = new THREE.Group(); for (let k = 0; k < 4; k++) fume.add(new THREE.Mesh(puff, smokeMat)); fume.visible = false; g.add(pit, rim, light, heap, fume);
    return { g, rim, light, heap, fume, kid: null as THREE.Group | null, ring: mark(scene, new THREE.RingGeometry(0.72, 0.8, 44), 0xffc040, p) };
  });
  const old = headOf(true); old.visible = false; scene.add(old); const kid = headOf(false); kid.visible = false; scene.add(kid);
  const prints = mark(scene, merged(HOLES.flatMap((h, n) => Array.from({ length: 5 }, (_, i) => { const k = 0.75 + i * 0.32; const a = Math.atan2(-h.x, BEG.z - h.z) + Math.sin(i + n) * 0.1; const x = h.x + Math.sin(a) * k; const z = h.z + Math.cos(a) * k; const pad = [new THREE.CircleGeometry(0.035, 12)]; for (let c = 0; c < 4; c++) { const q = new THREE.CircleGeometry(0.014, 8); q.translate(-0.045 + c * 0.03, 0.055, 0); pad.push(q); } const g = merged(pad); g.rotateZ(a + Math.PI); g.translate(x, -z, 0); return g; }))), 0x90ffd0, { x: 0, z: 0 }, 0.02);

  // ----- Cây đèn công đức và cái bóng còng -----
  const lamp = new THREE.Group(); lamp.position.set(BEG.x, 0, BEG.z); lamp.visible = false; scene.add(lamp);
  { const m = new THREE.Mesh(loft([[0, 0.12, 0.12], [0.03, 0.13, 0.13], [0.06, 0.05, 0.05], [0.24, 0.03, 0.03], [0.3, 0.06, 0.06], [0.33, 0.12, 0.12], [0.36, 0.125, 0.125]], { rows: 40, seg: 34 }), new THREE.MeshStandardMaterial({ color: 0x9a7a3a, metalness: 0.7, roughness: 0.35 })); m.castShadow = true; lamp.add(m); for (let i = 0; i < 10; i++) { const g = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), b.mats.brass); g.scale.set(0.6, 1.1, 0.3); const a = i * 0.628; g.position.set(Math.sin(a) * 0.12, 0.38, Math.cos(a) * 0.12); g.rotation.y = a; lamp.add(g); } }
  const wick = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), oilLamp); wick.scale.y = 2; wick.position.y = 0.44; lamp.add(wick); const lampRing = mark(scene, new THREE.RingGeometry(0.55, 0.63, 44), 0xffd060, BEG);
  const shadeMat = new THREE.MeshBasicMaterial({ color: 0x050306, transparent: true, opacity: 0.88, depthWrite: false }); const shade = new THREE.Group(); shade.visible = false; scene.add(shade);
  { const s = new THREE.Shape(); s.moveTo(-0.3, -0.75); s.quadraticCurveTo(-0.42, 0.1, -0.24, 0.35); s.quadraticCurveTo(-0.2, 0.75, 0.05, 0.72); s.quadraticCurveTo(0.24, 0.7, 0.2, 0.42); s.quadraticCurveTo(0.42, 0.1, 0.34, -0.72); s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), shadeMat); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI; m.position.y = 0.04; shade.add(m); for (const k of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.03, 14), new THREE.MeshBasicMaterial({ color: 0xff2a18 })); e.rotation.x = -Math.PI / 2; e.scale.x = 1.5; e.position.set(k * 0.075, 0.05, 0.56); shade.add(e); }
    // Hai cánh tay bóng vươn khỏi nền
    for (const k of [-1, 1]) { const a = new THREE.Mesh(taperTube([v3(k * 0.26, 0.03, 0.3), v3(k * 0.34, 0.3, 0.62), v3(k * 0.22, 0.34, 0.95), v3(k * 0.14, 0.12, 1.15)], (q) => 0.045 * (1 - q * 0.6), 26, 8), shadeMat); a.name = 'tay'; shade.add(a); } }
  const shadeRing = mark(scene, new THREE.RingGeometry(0.85, 0.94, 48), 0xff4030);
  const gate = new THREE.Group(); gate.position.set(0, 0, 0.85); gate.visible = false; scene.add(gate); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 0.07), b.mats.redWood); m.position.set(s * 0.6, 1.1, 0); m.castShadow = true; gate.add(m); for (let i = 0; i < 9; i++) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), b.mats.brass); k.position.set(s * 0.6 + ((i % 3) - 1) * 0.3, 0.6 + Math.floor(i / 3) * 0.5, -0.04); gate.add(k); } }

  scene.add(new THREE.HemisphereLight(0xb8a0b8, 0x2c1c18, 1.8));
  const lights = [b.light(0xff6038, 24, 13, -3.6, 2.6, -7.4), b.light(0xff6a40, 24, 13, 3.6, 2.6, -7.2), b.light(0xffa060, 20, 12, 0, 3.0, -2.6), b.light(0xa8b0e8, 24, 14, -2, 4.4, 4.6), b.light(0xff8048, 15, 10, 3.4, 2.0, 4.0)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'thiep-hong', pos: { x: -2.4, z: 5.95 }, radius: 0.65, label: 'Thiệp hồng' },
    { id: 'mam-co', pos: { x: -3.5, z: 3.5 }, radius: 0.7, label: 'Mâm cỗ cưới' },
    { id: 'den-long', pos: { x: 1.3, z: 3.9 }, radius: 0.6, label: 'Hàng đèn lồng đỏ' },
    { id: 'goi-vang', pos: { x: 3.0, z: 6.1 }, radius: 0.6, label: 'Gói vàng buộc chỉ đỏ' },
    { id: 'hang-ngam', pos: { x: 0, z: -3.6 }, radius: 0.85, label: 'Sáu miệng hang', needsAmNhan: true },
    { id: 'bep-co', pos: { x: 4.9, z: 4.35 }, radius: 0.7, label: 'Bếp cỗ cưới' },
    { id: 'kieu-hoa', pos: { x: 0, z: -7.95 }, radius: 0.75, label: 'Vén rèm kiệu hoa' },
    { id: 'ho-tu', pos: { x: -1.0, z: 2.5 }, radius: 0.6, label: 'Nói chuyện với cô dâu Hổ Tử' },
    { id: 'ton-mach', pos: { x: 2.9, z: 2.0 }, radius: 0.62, label: 'Nói chuyện với Tôn Mạch' },
    { id: 'truong-mac-lan', pos: { x: -2.9, z: 1.9 }, radius: 0.6, label: 'Nói chuyện với Trương Mặc Lân' },
    { id: 'cua-ra', pos: { x: 0.3, z: 6.9 }, radius: 0.65, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let shut = false; let ritual: HoleRitual | null = null;
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.3, z: 5.4 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -6.4, maxX: 6.4, minZ: -9.95, maxZ: 0.65 },
    door: { minX: -1.5, maxX: 1.5, minZ: 0.65, maxZ: 1.0 }, lair: { x: 0, z: BEG.z - 1.15 },
    enemySpawn: { x: 0, z: -6.2 }, fightStart: { x: 0, z: -0.9 },
    holes: { holes: HOLES, beg: BEG, from: FROM },
    patrols: [],
    people: [
      { id: 'ho-tu', outfit: 'ho-tu-cuoi', pos: { x: -1.2, z: 1.9 }, yaw: 0.3 },
      { id: 'ton-mach', outfit: 'ton-mach', pos: { x: 3.3, z: 1.6 }, yaw: -0.8 },
      { id: 'truong-mac-lan', outfit: 'truong-mac-lan', pos: { x: -3.3, z: 1.5 }, yaw: 0.8 },
    ],
    theme: 'phu-chuot', dust: 0xe09078, warm: 0.7,
    intro: 'Giữa làng hoang tự dưng có một phủ lớn đèn đuốc sáng trưng. Đèn lồng treo thấp ngang gối, kèn trống thổi sai nhịp, khách khứa chắp tay cúi chào, tay nào cũng chỉ có bốn ngón.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; if (closed) shut = true; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'bep-co') oil.visible = false; },
    setDread(v) { dread = v; },
    setHoles(r) { ritual = r; },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const r = ritual; prints.material.opacity = r || broken ? 0 : eye * 0.85; const smoking = r?.state === 'smoke';
      veil.rotation.y = shut ? 0.25 : Math.sin(t * 1.2) * 0.03; veil.scale.x = shut ? 0.35 : 1; veil.position.x = shut ? -0.38 : 0;
      old.visible = kid.visible = false;
      holes.forEach((h, i) => {
        const s = r?.stirs.find((q) => q.hole === i); const caved = !!r?.caved.has(i) || broken; h.heap.visible = caved; h.rim.visible = !caved; h.fume.visible = !!smoking && !caved;
        h.g.position.y = s && !s.up ? Math.sin(t * 46 + i) * 0.018 : 0; h.rim.scale.y = s && !s.up ? 1 + 0.35 * Math.abs(Math.sin(t * 23)) : 1;
        const k = s ? (s.up ? 1 : 1 - s.left / STIR) : 0; const lm = h.light.material as THREE.MeshBasicMaterial; lm.color.setHex(s?.old ? 0xffc040 : 0x708898); lm.opacity = s ? (s.old ? 0.35 + 0.55 * k : 0.25) : 0;
        h.ring.material.color.setHex(s?.up ? (s.old ? 0xffe060 : 0xff4030) : 0xb09070); h.ring.material.opacity = s ? (s.up ? 0.95 : 0.4) : 0;
        if (h.fume.visible) h.fume.children.forEach((m, j) => { const q = (t * 0.45 + j / 4 + i * 0.17) % 1; m.position.set(Math.sin(j * 2 + t) * 0.12, q * 1.3, Math.cos(j * 2.3 + t) * 0.12); m.scale.setScalar(0.5 + q * 1.1); });
        if (s?.up) { const m = s.old ? old : kid; const e = 1 - s.left / PEEK; m.visible = true; m.position.set(HOLES[i]!.x, -0.45 + 0.75 * Math.min(1, Math.min(e, 1 - e) * 9), HOLES[i]!.z); m.rotation.y = Math.atan2(-HOLES[i]!.x, 1.5) + Math.sin(t * 7) * 0.3; }
      });
      const offer = r?.state === 'offer'; lamp.visible = !!offer || broken; wick.scale.setScalar(1 + 0.12 * Math.sin(t * 11)); wick.scale.y *= 2; lampRing.material.opacity = offer ? 0.35 + 0.2 * Math.sin(t * 4) : 0;
      const q = r?.shade; shade.visible = !!q; shadeRing.material.opacity = q ? 0.6 + 0.3 * Math.sin(t * 8) : 0; if (q) { shade.position.set(q.x, 0, q.z); shade.rotation.y = Math.atan2(BEG.x - q.x, BEG.z - q.z); shade.children.forEach((m, i) => { if (m.name === 'tay') m.position.z = Math.sin(t * 4 + i * 3) * 0.12; }); shadeRing.position.x = q.x; shadeRing.position.z = q.z; shadeRing.scale.setScalar(0.7 + 0.1 * r!.shadeHits); }
      lampMat.emissiveIntensity = broken ? 0.12 : 0.85 + 0.12 * Math.sin(t * 5);
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (broken && i < 2 ? 0.6 : 1) * (1 + (i < 2 ? 0.08 * Math.sin(t * 7 + i * 2) : 0)) * (1 - 0.18 * dread);
    },
    dispose: () => { b.dispose(); },
  };
}
