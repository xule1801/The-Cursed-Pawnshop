import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Vec2 } from '../core/types';
import { DAWN, type VigilRitual } from '../core/vigilRitual';
import { taperTube, v3 } from './animals';
import { loft, pivot } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { createPaperMen } from './paperMen';
import * as tex from './textures';

const N = -9.7;
const TOP = 3.5;
const LANES: Vec2[] = [-3.15, -1.05, 1.05, 3.15].map((x) => ({ x, z: -2.4 }));
/** Lửa bắt đầu tràn từ đây. */
const FROM = -7.7;
const RED = new THREE.Color(0xff3a18);
const WHITE = new THREE.Color(0xcfe0ff);
/** Lửa trắng cộng sáng rất gắt nên vẽ tối hơn màu thật. */
const PALE_FIRE = new THREE.Color(0x5c7296);

const merged = (list: THREE.BufferGeometry[]) => { const g = mergeGeometries(list); list.forEach((x) => x.dispose()); return g; };

/** Một bức tường lửa rộng một lối: hai lớp lưỡi lửa, đổi màu được. */
function fireWall(): { object: THREE.Group; set(c: THREE.Color): void; animate(t: number): void } {
  const object = new THREE.Group();
  const layer = (n: number, h: number, r: number, z: number, opacity: number) => {
    const m = new THREE.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const parts = Array.from({ length: n }, (_, i) => {
      const x = -0.85 + (1.7 * i) / (n - 1); const k = h * (0.7 + 0.3 * Math.sin(i * 2.4));
      const g = loft([[0, r * 0.6, r * 0.5, 0], [k * 0.22, r, r * 0.7, 0], [k * 0.6, r * 0.5, r * 0.4, 0.04], [k, 0.002, 0.002, 0.1]], { rows: 12, seg: 9 });
      g.translate(x, 0, z + 0.12 * Math.sin(i * 3)); return g;
    });
    const q = new THREE.Mesh(merged(parts), m); q.frustumCulled = false; object.add(q); return { q, m };
  };
  const out = layer(8, 1.5, 0.21, 0, 0.5);
  const core = layer(7, 0.95, 0.13, 0.08, 0.75);
  const map = tex.glow();
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.4), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, ...(map ? { map } : {}) }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = 0.03; object.add(pool);
  return {
    object,
    set(c) { out.m.color.copy(c); core.m.color.copy(c).lerp(new THREE.Color(c.b > c.r ? 0xa8bce0 : 0xffe8b0), 0.35); (pool.material as THREE.MeshBasicMaterial).color.copy(c); },
    animate(t) { out.q.scale.set(1, 0.9 + 0.2 * Math.sin(t * 13), 1); core.q.scale.set(1 + 0.05 * Math.sin(t * 17), 0.85 + 0.25 * Math.sin(t * 19 + 1), 1); out.q.position.x = 0.04 * Math.sin(t * 9); },
  };
}

/** Sảnh tiệc cháy của Hồng Ngọc đại hạ: nửa đám cưới nửa đám tang, quan tài đen dán chữ hỉ ngay chỗ sân khấu. */
export function createHongNgoc(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x070506);
  scene.fog = new THREE.FogExp2(0x0c0808, 0.038);
  b.block('stone', 0, -0.1, 3.3, 14, 0.1, 5.2, { solid: false, tile: 2 });
  b.block('darkWood', 0, -0.1, -4.6, 13, 0.1, 10.8, { solid: false, tile: 2.4 });
  b.block('mud', 0, -0.13, 9, 44, 0.1, 14, { solid: false, tile: 3 });

  // ----- Tường: gạch ám khói, chỗ vỡ trơ thép -----
  const soot = tex.plaster('#40352f', '#0b0706');
  const sootMat = new THREE.MeshStandardMaterial({ roughness: 0.96, ...(soot ? { map: soot } : { color: 0x3a302b }) });
  const slab = (x: number, y: number, z: number, w: number, h: number, d: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), sootMat); m.position.set(x, y + h / 2, z); m.receiveShadow = true; scene.add(m); };
  slab(0, 0, N - 0.12, 12.4, TOP + 0.7, 0.24);
  for (const s of [-1, 1]) {
    // Cửa sổ bên hông đã bay kính, chừa ba ô để trời sáng lọt vào
    slab(s * 6.1, 0, -4.5, 0.22, 1.0, 10.6); slab(s * 6.1, 2.75, -4.5, 0.22, TOP - 2.75, 10.6);
    for (const [z, d] of [[-9.2, 1.1], [-6.05, 1.5], [-2.95, 1.5], [0.05, 1.5]] as const) slab(s * 6.1, 1.0, z, 0.22, 1.75, d);
    slab(s * 6.1, 0, 3.2, 0.22, TOP, 4.9);
    for (const z of [-7.6, -4.5, -1.5]) for (const dz of [-0.35, 0.05, 0.42]) b.block('black', s * 6.1, 1.0, z + dz, 0.03, 1.75, 0.03, { solid: false });
  }
  slab(-3.2, 0, 0.7, 5.7, TOP, 0.24); slab(3.72, 0, 0.7, 4.75, TOP, 0.24); slab(0.5, 2.5, 0.7, 1.75, TOP - 2.5, 0.24);
  for (const x of [-0.4, 1.4]) b.block('redWood', x, 0, 0.7, 0.14, 2.5, 0.34, { solid: false });
  b.walls.push(
    { minX: -6.8, maxX: 6.8, minZ: -10.6, maxZ: N, low: false }, { minX: -6.8, maxX: -5.95, minZ: -10.6, maxZ: 5.8, low: false }, { minX: 5.95, maxX: 6.8, minZ: -10.6, maxZ: 5.8, low: false }, { minX: -6.8, maxX: -5.95, minZ: 5.6, maxZ: 6.4, low: true }, { minX: 5.95, maxX: 6.8, minZ: 5.6, maxZ: 6.4, low: true }, { minX: -6.8, maxX: 6.8, minZ: 5.6, maxZ: 6.4, low: true },
    { minX: -6.1, maxX: -0.35, minZ: 0.58, maxZ: 0.82, low: false }, { minX: 1.35, maxX: 6.1, minZ: 0.58, maxZ: 0.82, low: false },
  );
  for (const s of [-1, 1]) for (const z of [-9.3, -0.2]) b.block('stone', s * 5.75, 0, z, 0.42, TOP, 0.42, { solid: false });
  // Thép trần sụp
  for (let i = 0; i < 9; i++) b.add('steel', taperTube([v3(-5.8 + i * 1.45, TOP + 0.5, -9.4), v3(-5.6 + i * 1.45, TOP + 0.3 - (i % 3) * 0.25, -7.6), v3(-5.7 + i * 1.45 + Math.sin(i) * 0.3, TOP + 0.35, -6.2)], () => 0.018, 18, 5));

  // ----- Sân khấu: quan tài đen dán chữ hỉ -----
  b.block('redWood', 0, 0, -8.75, 4.4, 0.16, 1.7, { solid: false });
  b.walls.push({ minX: -1.6, maxX: 1.6, minZ: N, maxZ: -7.98, low: true });
  for (const x of [-0.85, 0.85]) b.block('darkWood', x, 0.16, -8.75, 0.16, 0.42, 0.8, { solid: false });
  const lacquer = new THREE.MeshStandardMaterial({ color: 0x0d0a0b, roughness: 0.22, metalness: 0.15 });
  const coffin = pivot(scene, 0, 0.58, -8.75);
  { const g = loft([[-1.25, 0.36, 0.34], [1.25, 0.46, 0.42]], { rows: 6, seg: 40, square: 6 }); g.rotateZ(Math.PI / 2); g.translate(0, 0.38, 0); const m = new THREE.Mesh(g, lacquer); m.castShadow = true; coffin.add(m); }
  { const g = loft([[-1.32, 0.13, 0.4], [1.32, 0.17, 0.5]], { rows: 6, seg: 40, square: 4 }); g.rotateZ(Math.PI / 2); g.translate(0, 0.84, 0); const m = new THREE.Mesh(g, lacquer); m.castShadow = true; coffin.add(m); }
  const front = tex.glyph('song-hy', '#d8281a', 0.15);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.9, emissive: 0x801008, emissiveIntensity: 0.5, ...(front ? { map: front } : { color: 0xd8281a, opacity: 0.6 }) })); m.position.set(0, 0.42, 0.455); coffin.add(m); }
  // Chữ lớn trên tường sau: hỉ và điện thay nhau
  const wallSign = (kind: tex.Glyph, color: string) => b.plane(tex.glyph(kind, color, 0.3), 0, 2.45, N + 0.03, 1.9, 1.9, { transparent: true, unlit: true });
  const hy = wallSign('song-hy', '#c02a18').material as THREE.MeshBasicMaterial;
  const dien = wallSign('dien', '#d4d8dc').material as THREE.MeshBasicMaterial;

  // Lồng đèn và rèm, đổi đỏ trắng theo mặt của nó
  const silk = new THREE.MeshStandardMaterial({ color: RED, roughness: 0.6, emissive: RED, emissiveIntensity: 0.55 });
  const drape = new THREE.MeshStandardMaterial({ color: 0x8a1c14, roughness: 0.95, side: THREE.DoubleSide });
  const globes: THREE.BufferGeometry[] = [];
  for (const [x, z] of [[-5.3, -8.6], [-5.4, -5.9], [-5.4, -3.3], [-5.4, -0.8], [5.3, -8.6], [5.4, -5.9], [5.4, -3.3], [5.4, -0.8], [-2.6, -9.3], [2.6, -9.3]] as const) {
    const g = loft([[0, 0.09, 0.09], [0.05, 0.17, 0.17], [0.17, 0.225, 0.225], [0.29, 0.17, 0.17], [0.34, 0.09, 0.09]], { rows: 16, seg: 24, fold: (q) => 0.006 * Math.sin(q * 12) });
    g.translate(x, 2.55, z); globes.push(g);
    b.cylinder('brass', x, 2.52, z, 0.095, 0.095, 0.04, false, 16); b.cylinder('brass', x, 2.88, z, 0.095, 0.095, 0.04, false, 16); b.cylinder('black', x, 2.92, z, 0.006, 0.006, 0.6, false, 5); b.cylinder('thatch', x, 2.26, z, 0.012, 0.028, 0.26, false, 8);
  }
  scene.add(new THREE.Mesh(merged(globes), silk));
  const cloths: THREE.BufferGeometry[] = [];
  const swag = (x0: number, z0: number, x1: number, z1: number) => {
    const g = new THREE.PlaneGeometry(1, 1, 24, 6); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5; const v = 0.5 - p.getY(i); const sag = Math.sin(u * Math.PI); const f = Math.sin(u * 34) * 0.03 * (0.3 + v); p.setXYZ(i, x0 + (x1 - x0) * u + (z1 !== z0 ? f : 0), 3.25 - sag * 0.42 - v * (0.32 + 0.25 * sag), z0 + (z1 - z0) * u + (x1 !== x0 ? f : 0)); }
    g.computeVertexNormals(); cloths.push(g);
  };
  for (const s of [-1, 1]) for (const z of [-8.6, -5.9, -3.3]) swag(s * 5.85, z, s * 5.85, z + 2.6);
  swag(-5.3, N + 0.12, -2.6, N + 0.12); swag(-2.6, N + 0.12, -0.9, N + 0.12); swag(0.9, N + 0.12, 2.6, N + 0.12); swag(2.6, N + 0.12, 5.3, N + 0.12);
  scene.add(new THREE.Mesh(merged(cloths), drape));

  // ----- Bàn tiệc: bàn vuông đen, bát úp, đũa cắm đứng, khách giấy -----
  const coats: [THREE.BufferGeometry[], THREE.BufferGeometry[], THREE.BufferGeometry[], THREE.BufferGeometry[]] = [[], [], [], []];
  const guest = (x: number, z: number, yaw: number, side: 0 | 1) => {
    const at = (g: THREE.BufferGeometry) => { g.rotateY(yaw); g.translate(x, 0, z); return g; };
    coats[side].push(at(loft([[0.42, 0.24, 0.15, 0], [0.7, 0.18, 0.11, 0], [1.05, 0.2, 0.1, 0], [1.12, 0.06, 0.05, 0]], { rows: 10, seg: 10, square: 3 })));
    { const g = new THREE.BoxGeometry(0.36, 0.16, 0.42); g.translate(0, 0.44, 0.2); coats[side].push(at(g)); }
    { const g = new THREE.BoxGeometry(0.21, 0.25, 0.12); g.translate(0, 1.25, 0); coats[2].push(at(g)); }
    { const g = new THREE.PlaneGeometry(0.21, 0.25); g.translate(0, 1.25, 0.063); coats[3].push(at(g)); }
    { const g = new THREE.PlaneGeometry(0.14, 0.34); g.rotateY(Math.PI); g.translate(0, 0.84, -0.13); coats[2].push(at(g)); }
    b.block('black', x, 0, z, 0.36, 0.42, 0.36, { solid: false, rotY: yaw });
  };
  for (const s of [-1, 1]) for (const [i, z] of [-7.2, -4.7, -2.2].entries()) {
    const x = s * 5.0;
    b.block('black', x, 0.66, z, 0.86, 0.07, 0.86, { solid: false });
    for (const dx of [-0.36, 0.36]) for (const dz of [-0.36, 0.36]) b.block('black', x + dx, 0, z + dz, 0.07, 0.66, 0.07, { solid: false });
    b.walls.push({ minX: s < 0 ? -6.1 : x - 0.45, maxX: s < 0 ? x + 0.45 : 6.1, minZ: z - 0.95, maxZ: z + 0.95, low: true });
    for (const dz of [-0.26, 0.26]) { b.cylinder('ceramic', x - 0.14, 0.73, z + dz, 0.03, 0.062, 0.045, false, 16); for (const d of [0.14, 0.17]) b.cylinder('redWood', x + d, 0.73, z + dz, 0.004, 0.004, 0.2, false, 5); b.cylinder('ceramic', x + 0.155, 0.73, z + dz, 0.06, 0.035, 0.05, false, 16); }
    b.cylinder((i + (s > 0 ? 1 : 0)) % 2 ? 'white' : 'redCloth', x, 0.73, z, 0.024, 0.026, 0.16, false, 12); b.cylinder('flame', x, 0.89, z, 0.003, 0.013, 0.05, false, 8);
    guest(x, z - 0.72, 0, s < 0 ? 0 : 1); guest(x, z + 0.72, Math.PI, s < 0 ? 0 : 1);
  }
  const paperMap = tex.paperFace(false);
  const papersMat = [0x9c1f18, 0x8f918c, 0xe0dac8, 0xffffff].map((c, i) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, side: THREE.DoubleSide, flatShading: i < 2, ...(i === 3 && paperMap ? { map: paperMap } : {}) }));
  coats.forEach((list, i) => { const m = new THREE.Mesh(merged(list), papersMat[i]!); m.castShadow = true; scene.add(m); });
  // Tro và giấy tiền vương trên sàn
  for (let i = 0; i < 90; i++) { const x = -5.6 + ((i * 2.37) % 11.2); const z = -9.2 + ((i * 3.91) % 14.4); b.block(i % 3 ? 'paper' : 'black', x, 0.002 + (i % 4) * 0.001, z, 0.09, 0.003, 0.06, { solid: false, rotY: i * 1.7 }); }

  // ----- Sảnh dưới: cầu thang có bóng người, bảng tin, đồng hồ, chậu than -----
  for (let i = 0; i < 9; i++) b.block('stone', -1.95 - i * 0.44, 0, 1.38, 0.45, 0.17 * (i + 1), 1.05, { solid: false });
  b.walls.push({ minX: -5.95, maxX: -1.72, minZ: 0.82, maxZ: 1.95, low: true });
  for (let i = 0; i < 6; i++) b.block('steel', -2.1 - i * 0.72, 0.17 + i * 0.28, 1.88, 0.04, 0.85, 0.04, { solid: false });
  { const g = new THREE.BoxGeometry(4.0, 0.06, 0.07); g.rotateZ(-0.369); g.translate(-3.9, 1.82, 1.88); b.add('steel', g); }
  b.plane(tex.scorchedCrowd(), -3.5, 1.95, 0.835, 4.2, 3.0, { transparent: true });
  b.block('darkWood', -5.93, 0.95, 3.0, 0.06, 1.15, 1.5, { solid: false });
  b.plane(tex.twoNotices(), -5.88, 1.52, 3.0, 1.25, 1.0, { rotY: Math.PI / 2, transparent: true });
  b.block('stone', 3.6, 0, 1.55, 2.5, 1.02, 0.6, { solid: false }); b.block('darkWood', 3.6, 1.02, 1.55, 2.62, 0.05, 0.72, { solid: false });
  b.walls.push({ minX: 2.3, maxX: 4.9, minZ: 1.2, maxZ: 1.9, low: true });
  b.block('black', 3.1, 1.07, 1.5, 0.34, 0.26, 0.05, { solid: false, rotY: 0.4 }); b.block('paper', 4.0, 1.07, 1.6, 0.32, 0.02, 0.24, { solid: false, rotY: -0.2 });
  b.plane(tex.sign('HỒNG NGỌC ĐẠI HẠ', '#1d1210', '#a8853f', 640, 128), 3.6, 2.3, 0.835, 2.6, 0.52);
  b.plane(tex.meltedClock(), 5.97, 2.0, 3.3, 0.9, 1.12, { rotY: -Math.PI / 2, transparent: true });
  // Cửa kính mặt tiền chỉ còn khung
  for (const x of [-5.9, -3.6, -1.2, 1.2, 3.6, 5.9]) b.block('darkWood', x, 0, 5.85, 0.08, 2.7, 0.08, { solid: false });
  b.block('darkWood', 0, 2.7, 5.85, 11.9, 0.1, 0.1, { solid: false });
  // Chậu than của bà cụ
  const coal = new THREE.MeshStandardMaterial({ color: 0x2a0c06, roughness: 0.9, emissive: 0xd83a0c, emissiveIntensity: 0.6 });
  { const g = loft([[0, 0.17, 0.17], [0.05, 0.25, 0.25], [0.2, 0.3, 0.3], [0.22, 0.31, 0.31]], { rows: 10, seg: 26 }); g.translate(-3.9, 0, 4.3); b.add('black', g); for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.045 + (i % 4) * 0.012, 0), i % 3 ? coal : b.mats.black); const r = 0.055 * Math.sqrt(i); m.position.set(-3.9 + Math.cos(i * 2.4) * r, 0.2 - r * 0.12, 4.3 + Math.sin(i * 2.4) * r); m.rotation.set(i, i * 2, 0); scene.add(m); } }
  b.walls.push({ minX: -5.3, maxX: -3.6, minZ: 4.05, maxZ: 4.95, low: true });
  const bundle = new THREE.Group(); bundle.position.set(-3.55, 0, 3.86);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 0.12), b.mats.paper); m.position.y = 0.01 + i * 0.019; m.rotation.y = i * 0.12; bundle.add(m); }
  scene.add(bundle);

  // Cửa sảnh đóng bằng dây tơ hồng cháy dở lúc đấu
  const gate = pivot(scene, 0.5, 0, 0.7);
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(taperTube([v3(-0.85, 0.25 + i * 0.33, 0), v3(-0.2, 0.05 + i * 0.33, 0.08), v3(0.4, 0.4 + i * 0.3, -0.05), v3(0.85, 0.2 + i * 0.35, 0)], () => 0.022, 26, 6), i % 2 ? b.mats.redCloth : b.mats.cloth); gate.add(m); }
  gate.visible = false;

  // Âm Nhãn: một cỗ quan tài mà đổ hai cái bóng
  const shades = ([[-1, 0xff2a18], [1, 0xe4ecff]] as const).map(([s, c]) => { const g = new THREE.Shape(); g.moveTo(-1.2, 0); g.lineTo(1.2, 0); g.lineTo(1.6 + s * 1.3, 2.6); g.lineTo(-1.6 + s * 1.3, 2.6); const m = new THREE.Mesh(new THREE.ShapeGeometry(g), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = Math.PI / 2; m.position.set(0, 0.03, -7.9); scene.add(m); return m; });

  // ----- Nghi thức giữ cửa -----
  const walls = Array.from({ length: 4 }, () => { const w = fireWall(); w.object.visible = false; scene.add(w.object); return w; });
  const marks = LANES.map((l) => {
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 0.95, 48), m); ring.rotation.x = -Math.PI / 2; ring.position.set(l.x, 0.04, l.z); scene.add(ring);
    const timer = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), m); timer.rotation.x = -Math.PI / 2; timer.position.set(l.x, 0.05, l.z); scene.add(timer);
    return { m, timer };
  });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x0c0b0f, roughness: 0.55, side: THREE.DoubleSide, emissive: 0xff4010, emissiveIntensity: 0 });
  const umbrella = new THREE.Group();
  const canopy = new THREE.Group(); umbrella.add(canopy);
  { const g = new THREE.SphereGeometry(0.95, 32, 10, 0, Math.PI * 2, 0, 1.05); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); const k = 1 - 0.045 * Math.abs(Math.sin(a * 4)); p.setXYZ(i, p.getX(i) * k, (p.getY(i) - 0.95) * 0.75, p.getZ(i) * k); } g.computeVertexNormals(); const m = new THREE.Mesh(g, canopyMat); m.castShadow = true; canopy.add(m); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; canopy.add(new THREE.Mesh(taperTube([v3(0, -0.02, 0), v3(Math.cos(a) * 0.45, -0.11, Math.sin(a) * 0.45), v3(Math.cos(a) * 0.8, -0.35, Math.sin(a) * 0.8)], () => 0.007, 10, 5), b.mats.thatch)); }
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.0, 10), b.mats.darkWood); m.position.y = -0.48; umbrella.add(m); }
  umbrella.visible = false; scene.add(umbrella);

  const papers = createPaperMen();
  scene.add(papers.object);

  // Trời sáng ngoài cửa sổ phía đông
  const dawnMat = new THREE.MeshBasicMaterial({ color: 0xffb070, transparent: true, opacity: 0, fog: false });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), dawnMat); sky.rotation.y = -Math.PI / 2; sky.position.set(9, 2, -4.5); scene.add(sky);
  const beams = [-7.6, -4.5, -1.5].map((z) => { const g = new THREE.PlaneGeometry(6.6, 1.5); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffc890, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.position.set(3.1, 1.0, z); m.rotation.set(Math.PI / 2 - 0.5, 0.28, 0); scene.add(m); return m; });

  const hemi = new THREE.HemisphereLight(0xa89088, 0x2a1a14, 1.5); scene.add(hemi);
  const lights = [
    b.light(0xff5a38, 12, 9, 0, 2.6, -6.9), b.light(0xff5a38, 9, 8, -3.9, 2.4, -3.2), b.light(0xff5a38, 9, 8, 3.9, 2.4, -3.2),
    b.light(0xff9050, 9, 7, -3.6, 1.2, 3.7), b.light(0xb8c8dc, 10, 8.5, 2.6, 2.6, 3.4),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.3 }));

  b.interactables.push(
    { id: 'hai-to-giay', pos: { x: -5.2, z: 3.0 }, radius: 0.8, label: 'Bảng tin cháy dở' },
    { id: 'vet-nguoi', pos: { x: -2.6, z: 2.5 }, radius: 0.8, label: 'Vệt cháy trên tường cầu thang' },
    { id: 'dong-ho-chay', pos: { x: 5.2, z: 3.2 }, radius: 0.75, label: 'Đồng hồ chảy trên tường' },
    { id: 'chau-than', pos: { x: -3.4, z: 3.6 }, radius: 0.7, label: 'Xin bà cụ xấp tiền giấy chưa cháy' },
    { id: 'khach-giay', pos: { x: -3.9, z: -4.7 }, radius: 0.85, label: 'Bàn tiệc khách giấy' },
    { id: 'hai-chu', pos: { x: 2.3, z: -7.6 }, radius: 0.8, label: 'Khăn trùm trên nắp quan tài', needsAmNhan: true },
    { id: 'quan-tai-hy', pos: { x: 0, z: -7.4 }, radius: 0.8, label: 'Gõ vào quan tài dán chữ hỉ' },
    { id: 'tu-bac', pos: { x: 1.3, z: 2.9 }, radius: 0.8, label: 'Nói chuyện với Từ Bắc' },
    { id: 'ho-tu-cua', pos: { x: -2.4, z: -0.6 }, radius: 0.65, label: 'Nói chuyện với Hổ Tử' },
    { id: 'kinh-kiem-cua', pos: { x: -1.0, z: -0.6 }, radius: 0.6, label: 'Nói chuyện với Kinh Kiếm' },
    { id: 'thiet-thinh-lan', pos: { x: 2.2, z: -0.6 }, radius: 0.6, label: 'Nói chuyện với Thiết Thịnh Lan' },
    { id: 'kho-dang-cua', pos: { x: 3.6, z: -0.6 }, radius: 0.65, label: 'Nói chuyện với Khổ Đăng' },
    { id: 'cua-ra', pos: { x: 5.1, z: 4.9 }, radius: 0.8, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let phase = 0; let pale = 0; let dawn = 0; let broken = false;
  let ritual: VigilRitual | null = null;
  const tint = new THREE.Color();
  const you = { x: 0, z: 0, yaw: Math.PI };
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 3.4, z: 4.7 }, spawnYaw: -2.6,
    lamps: [], arena: { minX: -5.95, maxX: 5.95, minZ: N, maxZ: 0.6 },
    door: { minX: -0.4, maxX: 1.4, minZ: 0.6, maxZ: 0.8 }, lair: { x: 0, z: -7.4 },
    enemySpawn: { x: 0, z: -6.4 }, fightStart: { x: 0.5, z: -2.2 },
    vigil: { lanes: LANES },
    papers: [{ x: -3.7, z: -5.9 }, { x: 0, z: -7.2 }, { x: 3.7, z: -5.9 }], papersFrom: 1,
    patrols: [],
    people: [
      { id: 'tu-bac', outfit: 'tu-bac', pos: { x: 1.9, z: 2.6 }, yaw: 0.5 },
      { id: 'ba-cu', outfit: 'ba-cu', pos: { x: -4.75, z: 4.4 }, yaw: Math.PI / 2, pose: 'tied', extra: true },
      { id: 'ho-tu-cua', outfit: 'ho-tu', pos: { x: -2.6, z: 0.05 }, yaw: Math.PI, fight: 'guard' },
      { id: 'kinh-kiem-cua', outfit: 'kinh-kiem', pos: { x: -1.2, z: 0.05 }, yaw: Math.PI, fight: 'guard' },
      { id: 'thiet-thinh-lan', outfit: 'thiet-thinh-lan', pos: { x: 2.4, z: 0.05 }, yaw: Math.PI, fight: 'guard' },
      { id: 'kho-dang-cua', outfit: 'kho-dang', pos: { x: 3.8, z: 0.05 }, yaw: Math.PI, fight: 'guard' },
    ],
    theme: 'hong-ngoc', dust: 0xc89080, warm: 0.4,
    intro: 'Mười sáu tầng, tầng nào cũng cháy một lần rồi. Đêm nay tròn mười tám năm. Từ Bắc bảo chỉ cần ở lại tới sáng.',
    setSun() { /* vụ này trời tự sáng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { gate.visible = closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
      if (spot === 'chau-than') bundle.visible = false;
    },
    setDread(v) { dread = v; },
    setPhase(n) { phase = n; },
    setPapers(list) { papers.set(list); },
    setVigil(r, at, yaw) { ritual = r; you.x = at.x; you.z = at.z; you.yaw = yaw; },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const want = phase === 1 ? 1 : phase === 2 ? 0.5 + 0.5 * Math.sign(Math.sin(t * 2.6)) : 0;
      pale += (want - pale) * Math.min(1, dt * 5);
      const r = ritual;
      dawn += ((broken ? 1 : r ? 0.55 * (1 - r.timeLeft / DAWN) ** 2 : 0) - dawn) * Math.min(1, dt * 1.4);
      tint.copy(RED).lerp(WHITE, pale);
      silk.color.copy(tint); silk.emissive.copy(tint); silk.emissiveIntensity = broken ? 0.03 : 0.5 + 0.08 * Math.sin(t * 7);
      drape.color.setHex(0x8a1c14).lerp(new THREE.Color(0xaaa8a0), pale);
      hy.opacity = (1 - pale) * (broken ? 0.25 : 0.9); dien.opacity = pale * (broken ? 0.25 : 0.9);
      for (const [i, x] of lights.entries()) {
        x.l.intensity = x.p * (0.92 + 0.08 * Math.sin(t * 8 + x.k) * Math.sin(t * 3.3 + x.k * 2)) * (1 - 0.2 * dread) * (broken && i < 3 ? 0.7 : 1);
        if (i < 3) x.l.color.copy(tint).lerp(WHITE, 0.15);
      }
      if (broken) for (const x of lights.slice(0, 3)) x.l.color.setHex(0xffc088);
      hemi.intensity = 1.5 + dawn * 1.5;
      dawnMat.opacity = dawn; beams.forEach((m) => { (m.material as THREE.Material).opacity = dawn * 0.16; });
      coal.emissiveIntensity = 0.5 + 0.25 * Math.sin(t * 4.3) * Math.sin(t * 2.1);
      shades.forEach((m, i) => { (m.material as THREE.Material).opacity = eye * (0.3 + 0.1 * Math.sin(t * 2 + i * 3)); });
      papers.animate(dt);
      walls.forEach((w, i) => {
        const f = r?.waves[i];
        w.object.visible = !!f;
        if (!f) return;
        const k = 1 - Math.max(0, f.left / f.total);
        w.object.position.set(LANES[f.lane]!.x, 0, FROM + (LANES[f.lane]!.z - 0.55 - FROM) * k);
        w.set(f.kind === 'hy' ? RED : PALE_FIRE); w.object.scale.setScalar(0.55 + 0.45 * Math.min(1, k * 2.5)); w.animate(t + i * 2);
      });
      marks.forEach((q, i) => {
        const f = r?.waves.filter((x) => x.lane === i).sort((a, c) => a.left - c.left)[0];
        q.m.opacity = r ? (f ? 0.9 : 0.22) : 0; q.m.color.copy(f ? (f.kind === 'hy' ? RED : WHITE) : WHITE);
        q.timer.visible = !!f; if (f) q.timer.scale.setScalar(0.95 + 1.1 * Math.max(0, f.left / f.total));
      });
      umbrella.visible = !!r;
      if (r) {
        const open = r.open ? 1 : 0;
        const s = canopy.scale.x + ((open ? 1 : 0.13) - canopy.scale.x) * Math.min(1, dt * 16);
        canopy.scale.set(s, open ? 1 : 1.9, s);
        // Mở thì chĩa về phía lửa, khép thì cầm xuôi bên người
        umbrella.rotation.set(open ? 1.12 : 0.25, you.yaw, 0, 'YXZ');
        const d = open ? 0.72 : 0.1; const side = open ? 0 : 0.34;
        umbrella.position.set(you.x + Math.sin(you.yaw) * d - Math.cos(you.yaw) * side, open ? 1.42 : 1.25, you.z + Math.cos(you.yaw) * d + Math.sin(you.yaw) * side);
        canopyMat.emissiveIntensity = r.jam > 0 ? 0.9 + 0.3 * Math.sin(t * 20) : r.heat ** 2 * 0.9;
      }
    },
    dispose: () => { papers.dispose(); b.dispose(); },
  };
}
