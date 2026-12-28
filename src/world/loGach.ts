import * as THREE from 'three';
import type { KnotRitual } from '../core/knotRitual';
import type { Vec2 } from '../core/types';
import { createHuman, type Actor } from './actors';
import { createRooster } from './animals';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { candle, mark, merged, quiet, rope, v3 } from './props';
import * as tex from './textures';

const MID: Vec2 = { x: 0, z: -4.3 };
const PEGS: Vec2[] = Array.from({ length: 6 }, (_, i) => { const a = ((i * 60 + 30) * Math.PI) / 180; return { x: MID.x + Math.sin(a) * 3.35, z: MID.z + Math.cos(a) * 3.35 }; });
const BED: Vec2 = { x: -4.6, z: -8.5 };

/** Gạch nung ám khói, mạch vữa lệch. */
const bricks = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => {
  g.fillStyle = '#2a1c14'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { const k = rnd(); g.fillStyle = `rgb(${96 + k * 62},${46 + k * 30},${30 + k * 18})`; g.fillRect(x * 64 + (y % 2) * 32 + 2 + rnd() * 2, y * 32 + 2 + rnd() * 2, 59, 27); if (rnd() > 0.72) { g.fillStyle = 'rgba(10,8,8,.45)'; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 59, 27); } }
  for (let i = 0; i < 22; i++) { const x = rnd() * w; const y = rnd() * h; const r = 40 + rnd() * 90; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, 'rgba(8,6,6,.5)'); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }
});

/** Lò gạch hoang sau rừng dâu: sân trước có quầy nhang, quan tài giấy, sào gà; trong lò là vòm gạch ám khói, cửa lò đỏ than, sáu cọc gỗ. */
export function createLoGach(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x0a0708);
  scene.fog = new THREE.FogExp2(0x140d0b, 0.03);
  const map = bricks(); if (map) { b.mats.mud.map?.dispose(); b.mats.mud.map = map; } b.mats.mud.color.setHex(map ? 0xffffff : 0x7a4630); b.mats.mud.roughness = 0.95;
  b.block('dirt', 0, -0.12, 0, 30, 0.12, 30, { solid: false, tile: 3 });

  // ----- Lòng lò: tường dày, trụ, vòm cuốn -----
  b.block('mud', 0, 0, -9.95, 13, 3.4, 0.5); for (const s of [-1, 1]) { b.block('mud', s * 6.2, 0, -4.6, 0.5, 3.4, 10.8); b.block('mud', s * 3.75, 0, 0.75, 5.4, 3.4, 0.4); }
  b.block('mud', 0, 2.35, 0.75, 2.1, 1.05, 0.4, { solid: false });
  for (const z of [-8.2, -5.4, -2.6, 0.3]) { for (const s of [-1, 1]) b.block('mud', s * 5.8, 0, z, 0.36, 2.3, 0.5); const list: THREE.BufferGeometry[] = []; for (let i = 0; i < 15; i++) { const a = (i / 14) * Math.PI; const g = new THREE.BoxGeometry(0.38, 1.35, 0.5); g.rotateZ(a - Math.PI / 2); g.translate(Math.cos(a) * 5.85, 2.25 + Math.sin(a) * 1.35, z); list.push(g); } for (const g of list) b.add('mud', g); }
  { const g = new THREE.CylinderGeometry(6.2, 6.2, 10.8, 40, 1, true, 0, Math.PI); g.rotateZ(Math.PI / 2); g.rotateY(Math.PI / 2); g.scale(1, 0.24, 1); g.translate(0, 2.3, -4.6); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x3c2a20, roughness: 1, side: THREE.DoubleSide })); scene.add(m); }
  for (let i = 0; i < 40; i++) { const g = new THREE.BoxGeometry(0.22, 0.1, 0.11); g.rotateY(i * 1.7); const s = i % 2 ? 1 : -1; g.translate(s * (4.9 + (i % 5) * 0.13), 0.05 + (i % 3) * 0.09, -1.6 - (i % 7) * 0.12); b.add('mud', g); } b.walls.push({ minX: 4.7, maxX: 6, minZ: -2.5, maxZ: -1.4, low: true }, { minX: -6, maxX: -4.7, minZ: -2.5, maxZ: -1.4, low: true });

  // ----- Cửa lò: vòm sắt, than hồng bên trong -----
  { const arch = new THREE.TorusGeometry(0.95, 0.17, 10, 34, Math.PI); arch.translate(0, 1.05, -9.66); b.add('mud', arch); for (const s of [-1, 1]) b.block('mud', s * 0.95, 0, -9.66, 0.34, 1.05, 0.34, { solid: false }); }
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xff5a18 }); { const s = new THREE.Shape(); s.moveTo(-0.8, 0); s.lineTo(0.8, 0); s.lineTo(0.8, 1.05); s.absarc(0, 1.05, 0.8, 0, Math.PI, false); const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), glowMat); m.position.set(0, 0, -9.68); scene.add(m); }
  const irons = new THREE.Group(); irons.position.set(-0.82, 0, -9.6); scene.add(irons); { const s = new THREE.Shape(); s.moveTo(0, 0.02); s.lineTo(1.64, 0.02); s.lineTo(1.64, 1.05); s.absarc(0.82, 1.05, 0.82, 0, Math.PI, false); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 20 }), new THREE.MeshStandardMaterial({ color: 0x2a221e, metalness: 0.6, roughness: 0.6 })); m.castShadow = true; irons.add(m); for (const y of [0.45, 1.15]) { const q = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.07, 0.03), b.mats.steel); q.position.set(0.82, y, 0.065); irons.add(q); } const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.013, 8, 26), b.mats.steel); ring.position.set(1.4, 0.85, 0.1); irons.add(ring); }
  const coals = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.09, 0), new THREE.MeshStandardMaterial({ color: 0x2a1008, emissive: 0xff4a10, emissiveIntensity: 1.2, roughness: 1 }), 34); { const o = new THREE.Object3D(); for (let i = 0; i < 34; i++) { o.position.set(-0.72 + (i % 9) * 0.18, 0.05 + (i % 3) * 0.05, -9.5 + (i % 4) * 0.05); o.rotation.set(i, i * 2, 0); o.scale.setScalar(0.6 + (i % 4) * 0.18); o.updateMatrix(); coals.setMatrixAt(i, o.matrix); } } coals.visible = false; scene.add(coals);
  // Chữ hỷ và giấy đỏ dán tường, nến đỏ
  for (const s of [-1, 1]) { b.plane(tex.glyph('song-hy', '#d8362a'), s * 2.6, 1.7, -9.68, 1.0, 1.0, { transparent: true }); b.block('redWood', s * 2.6, 0, -9.3, 0.9, 0.75, 0.5, { solid: true, low: true }); for (const x of [-0.25, 0.25]) { b.cylinder('redCloth', s * 2.6 + x, 0.75, -9.3, 0.035, 0.04, 0.3, false, 14); const g = new THREE.SphereGeometry(0.02, 10, 8); g.scale(1, 2, 1); g.translate(s * 2.6 + x, 1.1, -9.3); b.add('flame', g); } }

  // ----- Đống rơm nơi Tôn Mạch nằm, sáu cọc -----
  { const straw: THREE.BufferGeometry[] = []; for (let i = 0; i < 240; i++) { const g = new THREE.CylinderGeometry(0.006, 0.006, 0.5, 4); g.rotateZ(1.5 + Math.sin(i * 3) * 0.2); g.rotateY(i * 1.9); const a = i * 2.4; const r = Math.sqrt((i + 0.5) / 240); g.translate(BED.x + Math.sin(a) * r * 1.0, 0.04 + (1 - r) * 0.24, BED.z + Math.cos(a) * r * 0.75); straw.push(g); } scene.add(new THREE.Mesh(merged(straw), new THREE.MeshStandardMaterial({ color: 0xa88a44, roughness: 1 }))); b.walls.push({ minX: BED.x - 1.05, maxX: BED.x + 0.95, minZ: BED.z - 0.8, maxZ: BED.z + 0.7, low: true }); }
  const red = new THREE.MeshStandardMaterial({ color: 0xd0201a, roughness: 0.6, emissive: 0x5a0806 });
  const pegs = PEGS.map((p, i) => {
    b.cylinder('bark', p.x, 0, p.z, 0.055, 0.075, 1.15, false, 12); b.cylinder('mud', p.x, 0, p.z, 0.13, 0.17, 0.12, false, 14); b.walls.push({ minX: p.x - 0.12, maxX: p.x + 0.12, minZ: p.z - 0.12, maxZ: p.z + 0.12, low: true });
    const knot = new THREE.Mesh(merged([0, 0.045, 0.09, 0.135].map((y, k) => { const g = new THREE.TorusGeometry(0.08, 0.015, 8, 26); g.rotateX(Math.PI / 2 + (k % 2 ? 0.14 : -0.14)); g.translate(0, 0.86 + y, 0); return g; }).concat([-1, 1].map((s) => { const g = new THREE.TorusGeometry(0.075, 0.013, 8, 22); g.scale(1, 0.62, 1); g.rotateZ(s * 0.5); g.translate(s * 0.085, 0.95, 0.085); return g; }))), red); knot.position.set(p.x, 0, p.z); knot.visible = false; scene.add(knot);
    return { knot, ring: mark(scene, new THREE.RingGeometry(0.42, 0.52, 40), 0xff4030, p), flash: 0, was: false, i };
  });
  const threads = Array.from({ length: 6 }, () => rope(scene, red, 0.011));
  const charm = new THREE.Group(); charm.position.set(BED.x, 1.5, BED.z); charm.visible = false; scene.add(charm); { const gold = new THREE.MeshStandardMaterial({ color: 0xe0b040, metalness: 0.8, roughness: 0.28, emissive: 0x3a2806 }); const m = new THREE.Mesh(loft([[-0.13, 0.05, 0.035], [-0.09, 0.13, 0.045], [0.02, 0.15, 0.05], [0.07, 0.12, 0.045]], { rows: 20, seg: 40, square: 3 }), gold); const u = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 10, 30, Math.PI), gold); u.position.y = 0.07; charm.add(m, u); }
  // Giấy tiền cháy: bóng báo trước rồi rơi xuống
  const warn = mark(scene, new THREE.CircleGeometry(0.95, 48), 0xff5a20); const burning = new THREE.Group(); burning.visible = false; scene.add(burning); { const paper = new THREE.MeshStandardMaterial({ color: 0x8a5a20, side: THREE.DoubleSide, emissive: 0xff5a10, emissiveIntensity: 1.1 }); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.22), paper); m.position.set(Math.sin(i * 2.4) * 0.45, (i % 3) * 0.12, Math.cos(i * 2.4) * 0.45); m.rotation.set(i, i * 2, i); burning.add(m); } }

  // ----- Sân trước -----
  // Quầy nhang
  b.block('redWood', -4.4, 0, 3.0, 2.3, 0.88, 0.8, { solid: true, low: true }); b.block('darkWood', -4.4, 0.88, 3.0, 2.45, 0.05, 0.92, { solid: false }); for (const x of [-5.5, -3.3]) b.block('darkWood', x, 0, 2.65, 0.08, 2.3, 0.08, { solid: false }); { const g = new THREE.BoxGeometry(2.9, 0.05, 1.5); g.rotateX(0.22); g.translate(-4.4, 2.35, 3.05); b.add('thatch', g); } b.plane(tex.sign('NHANG ĐÈN', '#3a120c', '#e0b050', 384, 96), -4.4, 2.02, 3.5, 1.5, 0.36);
  for (let i = 0; i < 7; i++) { const list: THREE.BufferGeometry[] = []; for (let k = 0; k < 9; k++) { const g = new THREE.CylinderGeometry(0.0045, 0.0045, 0.36, 5); g.translate(Math.sin(k * 2.4) * 0.03, 0.18, Math.cos(k * 2.4) * 0.03); list.push(g); } const g = merged(list); g.rotateX(-0.2); g.translate(-5.35 + i * 0.24, 0.92, 2.78); b.add('redCloth', g); } for (let i = 0; i < 6; i++) b.block('paper', -4.0 + (i % 2) * 0.06, 0.931 + i * 0.006, 3.18, 0.2, 0.006, 0.28, { solid: false, rotY: i * 0.2 });
  const tray = new THREE.Group(); tray.position.set(-3.55, 0.93, 3.15); scene.add(tray); { const box = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.13, 0.2), b.mats.redWood); box.position.y = 0.065; const lid = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.2), b.mats.redWood); lid.position.set(0, 0.2, -0.12); lid.rotation.x = -1.1; tray.add(box, lid); for (let i = 0; i < 4; i++) { const g = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 8, 22), b.mats.brass); g.position.set(-0.08 + i * 0.05, 0.14, 0.02); g.rotation.x = 1.2 + i * 0.2; tray.add(g); } }
  // Quan tài giấy hé nắp
  { const g = loft([[-1.0, 0.27, 0.26], [0, 0.31, 0.3], [1.0, 0.35, 0.34]], { rows: 20, seg: 40, square: 7 }); g.rotateX(Math.PI / 2); g.translate(4.6, 0.38, 3.0); b.add('redWood', g); const l = loft([[-1.05, 0.3, 0.05], [0, 0.34, 0.09], [1.05, 0.38, 0.06]], { rows: 20, seg: 40, square: 5 }); l.rotateX(Math.PI / 2); l.rotateZ(-0.5); l.translate(4.95, 0.78, 3.0); b.add('darkWood', l); b.walls.push({ minX: 4.15, maxX: 5.4, minZ: 1.9, maxZ: 4.1, low: true }); const f = b.plane(tex.paperFace(false), 4.38, 0.73, 2.35, 0.24, 0.28, { rotX: -Math.PI / 2 + 0.25, rotY: Math.PI }); f.name = 'giay'; b.block('redCloth', 4.36, 0.66, 3.1, 0.3, 0.05, 1.1, { solid: false }); for (let i = 0; i < 4; i++) b.cylinder('black', 4.3 + (i % 2) * 0.1, 0.705, 2.85 + Math.floor(i / 2) * 0.12, 0.012, 0.012, 0.008, false, 8); }
  // Sào gà đậu im
  for (const x of [1.95, 3.85]) b.cylinder('bark', x, 0, 6.2, 0.04, 0.05, 0.95, false, 10); { const g = new THREE.CylinderGeometry(0.028, 0.028, 2.2, 10); g.rotateZ(Math.PI / 2); g.translate(2.9, 0.95, 6.2); b.add('bark', g); } b.walls.push({ minX: 1.8, maxX: 4.0, minZ: 6.0, maxZ: 6.45, low: true });
  const flock = [2.2, 2.9, 3.6].map((x, i) => { const c = createRooster(); c.object.position.set(x, 0.97, 6.2); c.object.rotation.y = Math.PI + (i - 1) * 0.2; c.object.scale.setScalar(0.62); scene.add(c.object); return c; });
  // Tráp nữ trang của Nhị Đản đổ trên chiếu
  { const mat = new THREE.CircleGeometry(0.5, 30); mat.rotateX(-Math.PI / 2); mat.translate(-1.9, 0.008, 5.6); b.add('thatch', mat); for (let i = 0; i < 14; i++) { const g = new THREE.TorusGeometry(0.03 + (i % 3) * 0.012, 0.006, 6, 20); g.rotateX(1.4 + (i % 4) * 0.1); g.translate(-1.9 + Math.sin(i * 2.4) * 0.28, 0.025, 5.6 + Math.cos(i * 2.4) * 0.24); b.add(i % 3 ? 'brass' : 'white', g); } }
  // Rừng dâu, tường gạch thấp, đường mòn
  for (const [x0, x1, z0, z1] of [[-6.6, 6.6, 7.6, 7.9], [-6.75, -6.45, 0.8, 7.8], [6.45, 6.75, 0.8, 7.8]] as const) { b.block('mud', (x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, 0.75, z1 - z0, { solid: false }); b.walls.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1, low: true }); }
  for (let k = 0; k < 13; k++) { const a = -1.7 + k * 0.283; const x = Math.sin(a) * (9.6 + (k % 3) * 1.1); const z = 4 + Math.cos(a) * (6 + (k % 2) * 1.3); b.cylinder('bark', x, 0, z, 0.07, 0.15, 2.4, false, 9); for (let i = 0; i < 6; i++) { const g = new THREE.CylinderGeometry(0.014, 0.045, 1.7, 5); g.translate(0, 0.85, 0); g.rotateZ(0.65); g.rotateY(i * 1.05 + k); g.translate(x, 1.7 + (i % 3) * 0.24, z); b.add('bark', g); const l = new THREE.IcosahedronGeometry(0.55, 1); l.scale(1, 0.6, 1); l.translate(x + Math.sin(i * 1.05 + k) * 0.95, 3.0 + (i % 3) * 0.22, z + Math.cos(i * 1.05 + k) * 0.95); b.add('leaf', l); } }
  candle(b, -5.4, 0.93, 3.25); candle(b, -4.75, 0.93, 3.28);
  const gate = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.36, 0.09), b.mats.darkWood); gate.position.set(0, 1.18, 0.72); gate.castShadow = true; gate.visible = false; scene.add(gate);

  // ----- Dấu giày thêu dưới Âm Nhãn: ba đôi có bóng, một đôi không -----
  const step = (x: number, z: number, a: number) => [-0.09, 0.09].map((s, i) => { const g = new THREE.CircleGeometry(0.05, 16); g.scale(0.75, 1.9, 1); g.translate(s, i * 0.22, 0); g.rotateZ(a); g.translate(x, -z, 0); return g; });
  const prints: THREE.BufferGeometry[] = []; const shades: THREE.BufferGeometry[] = [];
  for (let n = 0; n < 4; n++) for (let i = 0; i < 4; i++) { const a = n * 1.57 + i * 0.3; const x = 1.0 + Math.sin(a) * 1.5; const z = -3.4 - Math.cos(a) * 1.4; prints.push(...step(x, z, -a - 1.57)); if (n) { const g = new THREE.CircleGeometry(0.17, 20); g.scale(1, 0.55, 1); g.translate(x + 0.2, -z - 0.14, 0); shades.push(g); } }
  const feet = mark(scene, merged(prints), 0x90ffd0, { x: 0, z: 0 }, 0.016); const dim = mark(scene, merged(shades), 0x000000, { x: 0, z: 0 }, 0.012);

  scene.add(new THREE.HemisphereLight(0xc0a898, 0x2c1e16, 1.7));
  const lights = [b.light(0xff6a28, 34, 13, 0, 1.3, -8.6), b.light(0xffb070, 16, 11, -3.4, 2.6, -4.2), b.light(0xffa868, 16, 11, 3.6, 2.6, -3.6), b.light(0x9cb0e0, 24, 14, 1.5, 4.2, 4.4), b.light(0xffc078, 13, 8, -4.3, 1.8, 3.9)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'quay-nhang', pos: { x: -4.6, z: 3.8 }, radius: 0.65, label: 'Quầy nhang của Phùng nhị bà' },
    { id: 'hop-trang-suc', pos: { x: -3.2, z: 3.8 }, radius: 0.55, label: 'Hộp trang sức' },
    { id: 'quan-tai-giay', pos: { x: 3.7, z: 3.0 }, radius: 0.7, label: 'Cỗ quan tài hé nắp' },
    { id: 'sao-ga', pos: { x: 2.9, z: 5.5 }, radius: 0.7, label: 'Sào gà im phăng phắc' },
    { id: 'nu-trang', pos: { x: -1.9, z: 5.6 }, radius: 0.65, label: 'Nữ trang của Nhị Đản' },
    { id: 'cai-bong', pos: { x: 1.0, z: -3.4 }, radius: 0.9, label: 'Dấu giày thêu quanh lò', needsAmNhan: true },
    { id: 'cua-lo', pos: { x: 0, z: -8.7 }, radius: 0.75, label: 'Gõ ba tiếng vào cửa lò' },
    { id: 'truong-mac-lan', pos: { x: 1.5, z: 2.4 }, radius: 0.62, label: 'Nói chuyện với Trương Mặc Lân' },
    { id: 'nhi-dan', pos: { x: -3.2, z: 5.9 }, radius: 0.62, label: 'Nói chuyện với Nhị Đản' },
    { id: 'ho-tu', pos: { x: -1.5, z: 2.4 }, radius: 0.62, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 0.4, z: 6.9 }, radius: 0.65, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let shut = false; let ritual: KnotRitual | null = null; let bride: Actor | null = null; let fell = 9; let pit: { x: number; z: number } | null = null; let had = false;
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.4, z: 5.4 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.95, maxX: 5.95, minZ: -9.7, maxZ: 0.55 },
    door: { minX: -1.05, maxX: 1.05, minZ: 0.55, maxZ: 0.95 }, lair: { x: 0, z: -8.7 },
    enemySpawn: { x: 0, z: -7.4 }, fightStart: { x: 0, z: -2.2 },
    knots: { pegs: PEGS },
    patrols: [],
    people: [
      { id: 'truong-mac-lan', outfit: 'truong-mac-lan', pos: { x: 2.0, z: 1.9 }, yaw: -0.5 },
      { id: 'nhi-dan', outfit: 'nhi-dan', pos: { x: -3.8, z: 6.2 }, yaw: 1.2 },
      { id: 'ho-tu', outfit: 'ho-tu', pos: { x: -2.0, z: 1.9 }, yaw: 0.6 },
    ],
    theme: 'lo-gach', dust: 0xe0a070, warm: 0.8,
    intro: 'Lò gạch bỏ hoang mấy chục năm mà cửa lò vẫn đỏ. Một hàng gà đậu im trên sào, không con nào quay đầu. Trên quầy nhang, xấp canh thiếp còn chưa ráo mực.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; if (closed) shut = true; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'hop-trang-suc') tray.visible = false; },
    setDread(v) { dread = v; },
    setKnots(r) { ritual = r; if (r && !bride) { bride = createHuman('ton-mach'); bride.object.position.set(BED.x, 0.18, BED.z + 0.85); bride.object.rotation.y = 0; scene.add(bride.object); } },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt; fell += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const r = ritual; const lit = r || broken ? 0 : eye;
      feet.material.opacity = lit * 0.85; dim.material.opacity = lit * 0.7;
      irons.rotation.y += ((shut ? -1.9 : 0) - irons.rotation.y) * Math.min(1, dt * 3); coals.visible = shut; glowMat.color.setHex(0xff5a18).multiplyScalar(0.55 + 0.12 * Math.sin(t * 6) + 0.1 * Math.sin(t * 13));
      if (bride) { bride.object.visible = !!r || broken; bride.animate(dt, { speed: 0, state: broken ? 'tied' : 'down' }); }
      charm.visible = !!r; charm.rotation.y = t * 0.9; charm.position.y = 1.35 + Math.sin(t * 1.6) * 0.06;
      pegs.forEach((p) => {
        const on = !!r && r.tied(p.i); if (on !== p.was) { p.flash = 1; p.was = on; } p.flash = Math.max(0, p.flash - dt * 1.9);
        p.knot.visible = on; p.knot.scale.setScalar(1 + p.flash * 0.7); p.ring.material.opacity = r ? (on ? 0.35 : 0.08) + p.flash * 0.65 : 0; p.ring.material.color.setHex(on ? 0xff4030 : p.flash > 0 ? 0x80ff90 : 0x907060); p.ring.scale.setScalar(1 + p.flash * 0.5);
      });
      // Chỉ căng từ ổ khóa vàng tới nút đầu, rồi lần lượt qua các cọc
      const tied = r ? r.knots.filter((k) => r.tied(k)) : [];
      threads.forEach((q, i) => { const k = tied[i]; if (k === undefined) { q.set(null); return; } const to = v3(PEGS[k]!.x, 0.95, PEGS[k]!.z); const prev = tied[i - 1]; const from = i && prev !== undefined ? v3(PEGS[prev]!.x, 0.95, PEGS[prev]!.z) : v3(BED.x, 1.35, BED.z); const mid = from.clone().lerp(to, 0.5); mid.y = 0.72 + Math.sin(t * 2 + i) * 0.03; q.set([from, mid, to]); });
      const e = r?.ember; if (e) { pit = { ...e.at }; had = true; } else if (had) { had = false; fell = 0; }
      const k = e ? 1 - e.left / 1.1 : 1; warn.material.opacity = e ? 0.2 + k * 0.4 : Math.max(0, 0.6 - fell * 1.4); if (pit) { warn.position.x = pit.x; warn.position.z = pit.z; burning.position.set(pit.x, e ? 3 * (1 - k * k) + 0.05 : 0.04, pit.z); }
      burning.visible = !!pit && (!!e || fell < 0.8) && !broken; burning.rotation.y = t * 3; burning.scale.setScalar(e ? 1 : Math.max(0.1, 1 - fell));
      flock.forEach((c, i) => c.animate(broken ? dt : dt * 0.02, broken && Math.sin(t * 2 + i) > 0 ? 'attack' : 'idle'));
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 0 ? (shut ? 1.15 : 0.8) + 0.14 * Math.sin(t * 9) + 0.08 * Math.sin(t * 23) : i === 4 ? 0.9 + 0.1 * Math.sin(t * 11) : 1) * (1 - 0.18 * dread);
    },
    dispose: () => { bride?.dispose(); flock.forEach((c) => c.dispose()); b.dispose(); },
  };
}
