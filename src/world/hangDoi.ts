import * as THREE from 'three';
import type { GlassRitual } from '../core/glassRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, sittingBones, taperTube, v3 } from './props';
import * as tex from './textures';

const PILLARS: Vec2[] = [{ x: -2.5, z: -2.9 }, { x: 2.5, z: -2.9 }, { x: -2.6, z: -6.7 }, { x: 2.6, z: -6.7 }];
const PERCHES: Vec2[] = [{ x: -4.6, z: -8.0 }, { x: 4.6, z: -8.0 }, { x: -4.7, z: -2.2 }, { x: 4.7, z: -2.2 }, { x: 0, z: -4.9 }];

/** Đồng cổ xanh gỉ, khắc mây. */
const bronze = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => {
  g.fillStyle = '#4c5a42'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = rnd() * w; const y = rnd() * h; const r = 6 + rnd() * 46; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, ['rgba(70,130,104,.45)', 'rgba(110,78,36,.45)', 'rgba(20,24,18,.4)'][Math.floor(rnd() * 3)]!); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.strokeStyle = 'rgba(16,20,14,.75)'; g.lineWidth = 5; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const u = x * 128 + 20; const v = y * 128 + 20; g.beginPath(); g.moveTo(u, v + 88); g.lineTo(u, v); g.lineTo(u + 88, v); g.lineTo(u + 88, v + 66); g.lineTo(u + 24, v + 66); g.lineTo(u + 24, v + 26); g.lineTo(u + 62, v + 26); g.stroke(); }
});
/** Lưng gương: năm con dơi quanh chữ thọ. */
const mirrorBack = () => tex.canvasTexture(512, 512, (g) => {
  g.fillStyle = '#7a6434'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#2e2410'; g.lineWidth = 7; for (const r of [240, 214, 86]) { g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); }
  g.fillStyle = '#2e2410'; g.font = '700 120px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('壽', 256, 262);
});

/** Mộ cổ trong hang dơi: đường hầm trộm mộ, vòng xương canh quanh bệ gương; trong hang tám quan tài đồng, bốn cột đá. */
export function createHangDoi(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x05070a);
  scene.fog = new THREE.FogExp2(0x0a1014, 0.03);
  b.mats.rock.color.setHex(0x9aa0a0); b.mats.dirt.color.setHex(0xa09a90);
  const map = bronze(); b.mats.ceramic.map = map; b.mats.ceramic.color.setHex(map ? 0xffffff : 0x4c5a42); b.mats.ceramic.metalness = 0.45; b.mats.ceramic.roughness = 0.5;
  b.block('dirt', 0, -0.12, -1.5, 24, 0.12, 24, { solid: false, tile: 3 });

  // ----- Vách hang: đá tảng chồng, trần vòm, thạch nhũ -----
  const boulder = (x: number, y: number, z: number, r: number, k: number, sy = 1) => { const g = new THREE.IcosahedronGeometry(r, 3); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const q = v3(p.getX(i), p.getY(i), p.getZ(i)); const n = 1 + 0.16 * Math.sin(q.x * 3.1 / r + k) * Math.sin(q.y * 2.7 / r + k * 2) + 0.07 * Math.sin(q.z * 7 / r + k * 3) * Math.cos(q.x * 6 / r); p.setXYZ(i, q.x * n, q.y * n * sy, q.z * n); } g.computeVertexNormals(); g.translate(x, y, z); b.add('rock', g); };
  for (let i = 0; i < 9; i++) { const z = 1.2 - i * 1.55; for (const s of [-1, 1]) { boulder(s * 7.3, 0.8, z, 1.35, i + s, 1.15); boulder(s * 7.4, 2.7, z + 0.6, 1.5, i * 2 + s, 1.1); } }
  for (let i = 0; i < 9; i++) { const x = -6.4 + i * 1.6; boulder(x, 0.8, -11.5, 1.3, i * 1.7, 1.15); boulder(x + 0.5, 2.7, -11.6, 1.45, i * 2.3, 1.1); }
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { boulder(s * (2.1 + i * 1.35), 0.8, 1.1, 0.88, i + s * 5, 1.3); boulder(s * (1.9 + i * 1.4), 2.5, 1.1, 1.0, i * 3 + s, 1.1); } for (let i = 0; i < 5; i++) { boulder(s * 6.3, 0.9, 2.2 + i * 1.4, 1.15, i * 1.3 + s, 1.3); boulder(s * 6.2, 2.7, 2.6 + i * 1.4, 1.2, i * 2.1 + s); } }
  for (let i = 0; i < 9; i++) boulder(-6 + i * 1.5, 1.4, 8.5, 1.3, i * 1.1, 1.4);
  b.walls.push({ minX: -7.6, maxX: -6.05, minZ: -11.5, maxZ: 1.6, low: false }, { minX: 6.05, maxX: 7.6, minZ: -11.5, maxZ: 1.6, low: false }, { minX: -7.6, maxX: 7.6, minZ: -11.8, maxZ: -10.25, low: false }, { minX: -7.6, maxX: -1.05, minZ: 0.55, maxZ: 1.75, low: false }, { minX: 1.05, maxX: 7.6, minZ: 0.55, maxZ: 1.75, low: false }, { minX: -7.6, maxX: -5.15, minZ: 1.6, maxZ: 9, low: false }, { minX: 5.15, maxX: 7.6, minZ: 1.6, maxZ: 9, low: false }, { minX: -7.6, maxX: 7.6, minZ: 7.3, maxZ: 9, low: false });
  { const g = new THREE.SphereGeometry(1, 60, 26, 0, Math.PI * 2, 0, Math.PI / 2); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 11; const z = p.getZ(i) * 13; p.setXYZ(i, x, 2.7 + p.getY(i) * 3.1 + 0.3 * Math.sin(x * 1.9) * Math.sin(z * 1.4), z - 1.6); } g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x31363a, roughness: 1, side: THREE.BackSide })); scene.add(m); }
  { const list: THREE.BufferGeometry[] = []; for (let i = 0; i < 46; i++) { const x = Math.sin(i * 2.4) * (1.5 + (i % 7) * 0.8); const z = -5 + Math.cos(i * 2.4) * (1 + (i % 6) * 1.1); const h = 0.5 + (i % 5) * 0.24; const g = new THREE.ConeGeometry(0.1 + (i % 4) * 0.045, h, 9); g.rotateX(Math.PI); g.translate(x, 5 - h / 2, z); list.push(g); } for (const g of list) b.add('rock', g); }

  // ----- Bốn cột đá nấp được -----
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x84888a, roughness: 0.95, ...(b.mats.rock.map ? { map: b.mats.rock.map } : {}) });
  const pillars = PILLARS.map((c, i) => {
    const g = loft([[0, 0.62, 0.58], [0.25, 0.5, 0.48], [0.9, 0.42, 0.4], [1.8, 0.4, 0.42], [2.8, 0.52, 0.5], [3.9, 0.8, 0.8], [4.6, 1.1, 1.1]], { rows: 60, seg: 44, fold: (q, y) => 0.045 * Math.sin(q * 5 + i) * Math.sin(y * 2.3 + i) + 0.02 * Math.sin(q * 11 + y * 7) });
    const whole = new THREE.Mesh(g, pillarMat); whole.position.set(c.x, 0, c.z); whole.castShadow = whole.receiveShadow = true; scene.add(whole);
    const cracks = new THREE.Mesh(merged(Array.from({ length: 9 }, (_, k) => { const a = k * 0.7; const pts = Array.from({ length: 6 }, (_, j) => { const q = a + Math.sin(k * 5 + j * 2.1) * 0.22; return v3(Math.sin(q) * 0.462, 0.45 + j * 0.27 + (k % 3) * 0.1, Math.cos(q) * 0.458); }); return taperTube(pts, (t) => 0.014 * Math.sin(Math.PI * Math.min(0.97, t + 0.05)) + 0.002, 26, 5); })), b.mats.black); cracks.position.copy(whole.position); cracks.visible = false; scene.add(cracks);
    const rubble = new THREE.Mesh(merged(Array.from({ length: 22 }, (_, k) => { const s = 0.09 + (k % 5) * 0.045; const h = new THREE.DodecahedronGeometry(s, 0); h.rotateX(k); h.rotateY(k * 2); const r = 0.15 + (k % 7) * 0.09; h.translate(Math.sin(k * 2.4) * r, s * 0.6 + (r < 0.4 ? 0.16 : 0), Math.cos(k * 2.4) * r); return h; })), pillarMat); rubble.position.copy(whole.position); rubble.castShadow = true; rubble.visible = false; scene.add(rubble);
    const box = { minX: c.x - 0.42, maxX: c.x + 0.42, minZ: c.z - 0.42, maxZ: c.z + 0.42, low: false }; b.walls.push(box);
    return { whole, cracks, rubble, box, home: { ...box }, shade: mark(scene, new THREE.CircleGeometry(0.5, 30), 0x70c0ff, c), left: 9, fall: 0 };
  });

  // ----- Tám cỗ quan tài đồng -----
  const coffin = (x: number, z: number, rot: number, ajar = false) => {
    const put = (g: THREE.BufferGeometry, m: 'ceramic' | 'brass' | 'black') => { g.rotateY(rot); g.translate(x, 0, z); b.add(m, g); };
    const base = loft([[-1.05, 0.33, 0.27], [0, 0.39, 0.31], [1.05, 0.44, 0.35]], { rows: 20, seg: 44, square: 6 }); base.rotateX(Math.PI / 2); base.translate(0, 0.45, 0); put(base, 'ceramic');
    const lid = loft([[-1.12, 0.36, 0.08], [0, 0.42, 0.13], [1.12, 0.48, 0.1]], { rows: 20, seg: 44, square: 3.4 }); lid.rotateX(Math.PI / 2); if (ajar) { lid.rotateY(0.28); lid.translate(0.3, 0.82, 0.06); } else lid.translate(0, 0.8, 0); put(lid, 'ceramic');
    for (const s of [-1, 1]) for (const k of [-0.6, 0.6]) { const r = new THREE.TorusGeometry(0.07, 0.013, 8, 24); r.rotateY(Math.PI / 2); r.translate(s * 0.44, 0.42, k); put(r, 'brass'); }
    for (const k of [-0.75, 0.75]) { const f = new THREE.BoxGeometry(0.9, 0.14, 0.2); f.translate(0, 0.07, k); put(f, 'black'); }
    const c = Math.abs(Math.cos(rot)); const s = Math.abs(Math.sin(rot)); const w = 0.46 * c + 1.08 * s; const d = 0.46 * s + 1.08 * c; b.walls.push({ minX: x - w, maxX: x + w, minZ: z - d, maxZ: z + d, low: true });
  };
  for (const s of [-1, 1]) { coffin(s * 5.5, -8.0, 0); coffin(s * 5.5, -5.1, 0); coffin(s * 5.5, -2.2, 0); } coffin(-2.6, -9.7, Math.PI / 2); coffin(2.6, -9.7, Math.PI / 2, true);
  // Đá lở lấp các khe giữa quan tài và vách, để không ai lùi vào mà kẹt
  for (const s of [-1, 1]) { for (const z of [-9.6, -6.55, -3.65]) { boulder(s * 5.75, 0.15, z, 0.5, z + s, 0.8); boulder(s * 5.35, 0.08, z + 0.1, 0.33, z * 2 + s, 0.8); } b.walls.push({ minX: s > 0 ? 5.04 : -6.1, maxX: s > 0 ? 6.1 : -5.04, minZ: -10.3, maxZ: -1.12, low: true }); }
  for (const s of [-1, 1]) { boulder(s * 4.35, 0.12, -9.95, 0.5, s * 3, 0.8); b.walls.push({ minX: s > 0 ? 3.6 : -5.1, maxX: s > 0 ? 5.1 : -3.6, minZ: -10.3, maxZ: -9.24, low: true }); }
  boulder(0, 0.1, -9.95, 0.55, 2, 0.7); b.walls.push({ minX: -1.6, maxX: 1.6, minZ: -10.3, maxZ: -9.24, low: true });

  // ----- Vòng xương canh và bệ gương ngoài hang -----
  const bones = sittingBones(); const ivory = new THREE.MeshStandardMaterial({ color: 0xb8ae94, roughness: 0.75 });
  const ring = new THREE.InstancedMesh(bones, ivory, 7); { const o = new THREE.Object3D(); for (let i = 0; i < 7; i++) { const a = 2.3 + (i / 7) * 4.9; const x = 3.35 + Math.sin(a) * 1.02; const z = 3.5 + Math.cos(a) * 1.02; o.position.set(x, 0, z); o.rotation.set(0, a, 0); o.updateMatrix(); ring.setMatrixAt(i, o.matrix); b.cylinder('darkWood', x - Math.cos(a) * 0.2 + Math.sin(a) * 0.27, 0, z + Math.sin(a) * 0.2 + Math.cos(a) * 0.27, 0.014, 0.016, 1.5, false, 8); const g = new THREE.ConeGeometry(0.035, 0.2, 4); g.scale(1, 1, 0.3); g.translate(x - Math.cos(a) * 0.2 + Math.sin(a) * 0.27, 1.6, z + Math.sin(a) * 0.2 + Math.cos(a) * 0.27); b.add('steel', g); } } ring.castShadow = true; scene.add(ring);
  b.walls.push({ minX: 2.2, maxX: 4.5, minZ: 2.35, maxZ: 4.35, low: true });
  b.cylinder('rock', 3.35, 0, 3.5, 0.34, 0.42, 0.72, false, 9); b.cylinder('rock', 3.35, 0.72, 3.5, 0.44, 0.4, 0.08, false, 9);
  const makeMirror = () => { const o = new THREE.Group(); const brass = new THREE.MeshStandardMaterial({ color: 0x9a7c3c, metalness: 0.75, roughness: 0.32 }); const back = mirrorBack(); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.014, 10, 50), brass); const front = new THREE.Mesh(new THREE.CircleGeometry(0.168, 44), new THREE.MeshStandardMaterial({ color: 0xd8dccc, metalness: 0.95, roughness: 0.12, emissive: 0x20241c })); front.position.z = 0.006; const rear = new THREE.Mesh(new THREE.CircleGeometry(0.168, 44), new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.5, ...(back ? { map: back } : { color: 0x7a6434 }) })); rear.rotation.y = Math.PI; rear.position.z = -0.006; o.add(rim, front, rear);
    const bats = Array.from({ length: 5 }, (_, i) => { const s = new THREE.Shape(); s.moveTo(0, 0.014); for (const q of [1, -1]) { s.quadraticCurveTo(q * 0.02, 0.03, q * 0.038, 0.012); s.quadraticCurveTo(q * 0.03, 0.004, q * 0.024, -0.006); s.quadraticCurveTo(q * 0.012, 0, 0, q > 0 ? -0.02 : 0.014); } const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0x201808, metalness: 0.5, roughness: 0.4, emissive: 0x3a2404 })); const a = (i / 5) * Math.PI * 2; m.position.set(Math.sin(a) * 0.115, Math.cos(a) * 0.115, -0.008); m.rotation.set(0, Math.PI, a); o.add(m); return m; }); return { o, bats, front: front.material as THREE.MeshStandardMaterial }; };
  const shown = makeMirror(); shown.o.position.set(3.35, 0.98, 3.5); shown.o.rotation.y = 0.5; scene.add(shown.o); const held = makeMirror(); held.o.visible = false; held.o.scale.setScalar(1.35); scene.add(held.o);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.1, 1, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); beam.visible = false; scene.add(beam);

  // ----- Đường hầm trộm mộ, đồ nghề, đèn bão -----
  { const g = new THREE.CircleGeometry(0.82, 40); g.scale(1, 1.15, 1); g.rotateY(Math.PI / 2); g.translate(-5.12, 0.95, 4.4); b.add('black', g); const t = new THREE.TorusGeometry(0.86, 0.17, 10, 36); t.scale(1, 1.15, 1); t.rotateY(Math.PI / 2); t.translate(-5.16, 0.95, 4.4); b.add('dirt', t); for (let i = 0; i < 26; i++) { const s = 0.08 + (i % 4) * 0.05; const d = new THREE.DodecahedronGeometry(s, 0); d.rotateY(i); d.translate(-4.75 + (i % 5) * 0.12, s * 0.5, 4.4 + Math.sin(i * 2.4) * 0.8); b.add('dirt', d); } b.walls.push({ minX: -5.3, maxX: -4.55, minZ: 3.6, maxZ: 5.2, low: true }); const h = new THREE.CylinderGeometry(0.018, 0.018, 1.2, 8); h.rotateZ(0.5); h.translate(-4.35, 0.52, 5.5); b.add('darkWood', h); const s = new THREE.BoxGeometry(0.24, 0.32, 0.02); s.rotateZ(0.5); s.translate(-4.05, 0.05, 5.5); b.add('steel', s); }
  { b.block('redWood', -2.0, 0, 6.35, 0.62, 0.42, 0.4, { solid: true, low: true }); b.block('redCloth', -2.0, 0.42, 6.35, 0.4, 0.012, 0.28, { solid: false }); const g = merged(Array.from({ length: 40 }, (_, i) => taperTube([v3(-2.12, 0.44 + (i % 5) * 0.003, 6.3 + (i % 8) * 0.008), v3(-2.0, 0.45, 6.33 + (i % 8) * 0.01), v3(-1.86, 0.44, 6.29 + (i % 8) * 0.012)], () => 0.0018, 8, 4))); b.add('white', g); }
  for (const [x, z] of [[-3.6, 6.4], [1.3, 2.4]] as const) { b.cylinder('steel', x, 0, z, 0.075, 0.09, 0.08, false, 16); b.cylinder('flame', x, 0.08, z, 0.03, 0.035, 0.14, false, 10); b.cylinder('steel', x, 0.24, z, 0.03, 0.085, 0.07, false, 16); }
  const slab = loft([[0, 1.15, 0.13], [1.2, 1.1, 0.15], [2.3, 0.85, 0.12], [2.55, 0.5, 0.09]], { rows: 26, seg: 40, square: 3, fold: (q, y) => 0.03 * Math.sin(q * 4 + y * 5) }); const gate = new THREE.Mesh(slab, pillarMat); gate.position.set(0, 0, 0.8); gate.castShadow = true; gate.visible = false; scene.add(gate);
  // Bầy dơi con treo trên trần
  const small = new THREE.InstancedMesh(merged([(() => { const g = new THREE.SphereGeometry(0.035, 10, 8); g.scale(0.9, 1.5, 0.9); return g; })(), ...[-1, 1].map((s) => { const g = new THREE.ConeGeometry(0.03, 0.15, 5); g.scale(1, 1, 0.3); g.rotateX(Math.PI); g.translate(s * 0.03, -0.01, 0.015); return g; })]), b.mats.black, 70); scene.add(small);
  const seats = Array.from({ length: 70 }, (_, i) => ({ x: Math.sin(i * 2.4) * (1 + (i % 9) * 0.55), y: 3.75 + (i % 5) * 0.12, z: -5 + Math.cos(i * 2.4) * (1 + (i % 7) * 0.65), k: i }));

  // ----- Dấu móng trên trần, phân dơi dưới Âm Nhãn -----
  const claws = mark(scene, merged(Array.from({ length: 12 }, (_, n) => { const list: THREE.BufferGeometry[] = []; for (let i = 0; i < 4; i++) { const g = new THREE.CircleGeometry(0.03, 12); g.scale(0.55, 3.6, 1); g.translate((i - 1.5) * 0.075, 0, 0); list.push(g); } const g = merged(list); const a = n * 2.4; g.rotateZ(a); g.translate(Math.sin(a) * (0.35 + (n % 4) * 0.32), 4.4 + Math.cos(a) * (0.3 + (n % 5) * 0.28), 0); return g; })), 0x90ffd0, { x: 0, z: 0 }, 0.018);
  scene.add(new THREE.HemisphereLight(0x9ab0c0, 0x2a2622, 1.6));
  const lights = [b.light(0x8ac0d8, 30, 15, 0, 4, -5.2), b.light(0x60d0a0, 13, 9, -4.4, 2.4, -7.4), b.light(0x60d0a0, 13, 9, 4.4, 2.4, -7.2), b.light(0xffb060, 20, 10, -2.6, 1.9, 5.2), b.light(0xffb870, 12, 9, 2.7, 2.4, 4.1)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'toc-bac', pos: { x: -1.9, z: 5.7 }, radius: 0.65, label: 'Lọn tóc bạc trong hộp' },
    { id: 'vong-xuong', pos: { x: 2.0, z: 4.9 }, radius: 0.65, label: 'Vòng xương khô ngồi canh' },
    { id: 'be-da', pos: { x: 3.4, z: 4.9 }, radius: 0.6, label: 'Gương đồng trên bệ đá' },
    { id: 'dau-trom', pos: { x: -4.1, z: 4.4 }, radius: 0.65, label: 'Đường hầm mới đào' },
    { id: 'tam-quan', pos: { x: -2.6, z: -8.8 }, radius: 0.75, label: 'Tám cỗ quan tài đồng' },
    { id: 'vet-mang', pos: { x: 0, z: -4.4 }, radius: 0.9, label: 'Dấu móc ngược trên trần', needsAmNhan: true },
    { id: 'quan-tai-tam', pos: { x: 2.4, z: -8.7 }, radius: 0.75, label: 'Đẩy nắp cỗ quan tài thứ tám' },
    { id: 'la-hung-phat', pos: { x: -0.9, z: 3.2 }, radius: 0.6, label: 'Nói chuyện với La Hưng Phát' },
    { id: 'huong-dai-su', pos: { x: 0.7, z: 2.9 }, radius: 0.6, label: 'Nói chuyện với Hướng đại sư' },
    { id: 'ho-tu', pos: { x: -2.6, z: 3.0 }, radius: 0.6, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 0.5, z: 6.6 }, radius: 0.65, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let ritual: GlassRitual | null = null; let me: Vec2 = { x: 0, z: 0 }; let yaw = 0; let up = 0; let stir = 0; const o3 = new THREE.Object3D();
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.4, z: 5.6 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -6.05, maxX: 6.05, minZ: -10.25, maxZ: 0.55 },
    door: { minX: -1.05, maxX: 1.05, minZ: 0.6, maxZ: 1.0 }, lair: { x: 0, z: -8.6 },
    enemySpawn: { x: 0, z: -8.0 }, fightStart: { x: 0, z: -1.2 },
    glass: { perches: PERCHES }, cover: PILLARS,
    patrols: [],
    people: [
      { id: 'la-hung-phat', outfit: 'la-hung-phat', pos: { x: -1.3, z: 2.45 }, yaw: 0.3 },
      { id: 'huong-dai-su', outfit: 'huong-dai-su', pos: { x: 1.35, z: 2.2 }, yaw: -0.3 },
      { id: 'ho-tu', outfit: 'ho-tu', pos: { x: -3.0, z: 2.4 }, yaw: 0.5 },
    ],
    theme: 'hang-doi', dust: 0x9ab8c0, warm: 0.25,
    intro: 'Đường hầm đào vội dẫn xuống một ngôi mộ cổ. Vòng xương khô ngồi im, giáo chĩa vào trong. Trên trần, mấy trăm đôi mắt nhỏ mở ra cùng lúc rồi nhắm lại.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; if (closed) stir = 3; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'be-da') shown.o.visible = false; },
    setDread(v) { dread = v; },
    setGlass(r, at, y) { ritual = r; me = at; yaw = y; },
    setCovers(list) {
      pillars.forEach((p, i) => { const left = list[i]?.left ?? 9; if (left === p.left) return; if (left <= 0 && p.left > 0) p.fall = 1; p.left = left; Object.assign(p.box, left <= 0 ? { minX: 900, maxX: 901, minZ: 900, maxZ: 901 } : p.home); });
    },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt; stir = Math.max(0, stir - dt); eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      claws.material.opacity = ritual || broken ? 0 : eye * 0.8;
      for (const p of pillars) { const gone = p.left <= 0; p.fall = Math.max(0, p.fall - dt * 2.2); p.whole.visible = !gone || p.fall > 0; p.whole.position.y = gone ? -(1 - p.fall) * 2.6 : 0; p.whole.scale.y = gone ? 0.4 + p.fall * 0.6 : 1; p.cracks.visible = p.left === 1; p.rubble.visible = gone; p.shade.material.opacity = 0; }
      seats.forEach((s, i) => { const f = stir > 0 || broken ? 1 : 0; o3.position.set(s.x + f * Math.sin(t * 6 + i) * 0.8, s.y + f * Math.sin(t * 9 + i * 2) * 0.3, s.z + f * Math.cos(t * 5 + i) * 0.8); o3.rotation.set(0, i, Math.sin(t * 0.8 + i) * 0.1); o3.updateMatrix(); small.setMatrixAt(i, o3.matrix); }); small.instanceMatrix.needsUpdate = true;
      shown.o.rotation.y = 0.5 + Math.sin(t * 0.7) * 0.25;
      const r = ritual; held.o.visible = !!r; beam.visible = !!r && r.raised;
      if (r) {
        up += ((r.raised ? 1 : 0) - up) * Math.min(1, dt * 14); const s = Math.sin(yaw); const c = Math.cos(yaw);
        held.o.position.set(me.x + s * (0.3 + up * 0.2) + c * -0.14, 0.95 + up * 0.5, me.z + c * (0.3 + up * 0.2) - s * -0.14); held.o.rotation.set((1 - up) * 1.2, yaw, 0, 'YXZ'); held.bats.forEach((q, i) => { q.visible = i < r.bats; });
        const hit = r.raised && r.catches(me, yaw); const len = hit ? Math.hypot(r.at.x - held.o.position.x, r.at.z - held.o.position.z) : 2.2; const from = held.o.position; const to = hit ? v3(r.at.x, 1.45, r.at.z) : v3(from.x + s * len, 1.35, from.z + c * len); const d = to.clone().sub(from); beam.scale.set(1, d.length(), 1); beam.position.copy(from).addScaledVector(d, 0.5); beam.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize());
        (beam.material as THREE.MeshBasicMaterial).opacity = hit ? 0.3 + 0.2 * (r.gaze / 2.4) + 0.05 * Math.sin(t * 20) : 0.1; held.front.emissive.setHex(hit ? 0xc0a040 : 0x20241c);
      }
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i > 2 ? 0.88 + 0.12 * Math.sin(t * 11 + i) : 1) * (1 - 0.18 * dread);
    },
    dispose: () => { pillarMat.dispose(); b.dispose(); },
  };
}
