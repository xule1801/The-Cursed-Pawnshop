import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { HairRitual } from '../core/hairRitual';
import type { Vec2 } from '../core/types';
import { taperTube, v3 } from './animals';
import { hand, loft, pivot } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

const N = -9.5;
const CENTER: Vec2 = { x: 0, z: -4.6 };
const STRANDS: Vec2[] = [
  { x: -4.7, z: -8.5 }, { x: -1.9, z: -8.5 }, { x: 1.9, z: -8.5 }, { x: 4.7, z: -8.5 },
  { x: 4.7, z: -4.75 }, { x: 3.6, z: -0.6 }, { x: -3.0, z: -0.6 }, { x: -4.7, z: -4.75 },
];

/** Một chùm tóc rủ từ trần: gốc chụm, ngọn xòe và cong. */
function lock(n: number, len: number, seed: number, spread = 0.2): THREE.BufferGeometry {
  const list = Array.from({ length: n }, (_, i) => {
    const a = i * 2.4 + seed;
    const r = spread * Math.sqrt((i + 0.5) / n);
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    const l = len * (0.78 + 0.22 * Math.sin(i * 5.1 + seed));
    return taperTube([v3(x * 0.3, 0, z * 0.3), v3(x * 0.7 + Math.sin(i + seed) * 0.03, -l * 0.33, z * 0.7), v3(x + Math.sin(i * 1.7) * 0.05, -l * 0.7, z + Math.cos(i * 2.3) * 0.05), v3(x * 1.3 + Math.sin(i * 3.1) * 0.09, -l, z * 1.3)], (k) => 0.011 - 0.009 * k, 16, 5);
  });
  const g = mergeGeometries(list);
  list.forEach((x) => x.dispose());
  return g;
}

/** Tầng bốn ký túc xá bỏ hoang: hành lang tróc sơn bên ngoài, phòng 404 giường tầng rỉ, mảng tường phồng chính giữa. */
export function createKyTucXa(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x04070a);
  scene.fog = new THREE.FogExp2(0x070b0e, 0.05);

  b.block('rock', 0, -0.1, 3.1, 12, 0.1, 4.9, { solid: false, tile: 2.4 });
  b.block('tile', 0, -0.1, (N + 0.65) / 2, 12, 0.1, 0.65 - N, { solid: false, tile: 2 });
  b.block('rock', 0, 3, (N + 5.5) / 2, 12.2, 0.1, 5.7 - N, { solid: false });
  b.wall('wallCold', 'x', 5.5, -6, 6);
  b.wall('wallCold', 'z', -6, 0.7, 5.5);
  b.wall('wallCold', 'z', 6, 0.7, 5.5);
  b.wall('wallCold', 'x', 0.7, -6, 6, [[0.6, 1.3]]);
  b.wall('wallCold', 'x', N, -6, 6);
  b.wall('wallCold', 'z', -6, N, 0.7);
  b.wall('wallCold', 'z', 6, N, 0.7);
  // Chân tường sơn xanh cũ
  b.block('ceramic', -3.05, 0, 0.82, 5.85, 1.05, 0.03, { solid: false });
  b.block('ceramic', 3.62, 0, 0.82, 4.75, 1.05, 0.03, { solid: false });
  b.block('ceramic', 0, 0, 5.38, 11.8, 1.05, 0.03, { solid: false });

  // Hành lang: cửa các phòng khác dán niêm phong, bảng tin, cầu thang tối, ghế hỏng
  for (const [x, n] of [[-2.2, '403'], [2.6, '405']] as const) {
    b.block('darkWood', x, 0, 5.36, 0.98, 2.1, 0.08, { solid: false });
    b.plane(tex.sign(n, '#d8d2c0', '#5a1a14', 128, 64), x, 2.32, 5.33, 0.3, 0.15, { rotY: Math.PI });
    b.block('paper', x, 1.15, 5.31, 1.0, 0.13, 0.006, { solid: false, rotY: 0 });
  }
  b.plane(tex.sign('404', '#d8d2c0', '#5a1a14', 128, 64), 0.6, 2.42, 0.82, 0.34, 0.17);
  b.block('darkWood', -5.86, 0.85, 3.3, 0.05, 1.25, 1.9, { solid: false });
  b.block('mud', -5.83, 0.9, 3.3, 0.03, 1.15, 1.8, { solid: false });
  b.plane(tex.missingPoster('TÌM NGƯỜI'), -5.8, 1.5, 3.3, 0.5, 0.66, { rotY: Math.PI / 2 });
  for (const [y, z, r] of [[1.62, 2.72, 0.06], [1.25, 2.68, -0.05], [1.6, 3.9, -0.08], [1.2, 3.95, 0.05]] as const) b.plane(tex.sign('CẤM VÀO', '#cfc6ae', '#7a1c14', 128, 64), -5.8, y, z, 0.44, 0.24, { rotY: Math.PI / 2 }).rotation.z = r;
  b.block('black', 5.86, 0, 3.4, 0.06, 2.3, 1.5, { solid: false });
  for (const z of [2.6, 4.2]) b.block('steel', 5.84, 0, z, 0.1, 2.35, 0.08, { solid: false });
  for (let i = 0; i < 3; i++) b.block('steel', 5.8, 0.55 + i * 0.35, 4.75, 0.05, 0.05, 0.9, { solid: false });
  b.block('darkWood', -4.3, 0.42, 1.35, 0.42, 0.04, 0.4, { solid: false, rotY: 0.4 });
  for (const [x, z] of [[-4.45, 1.2], [-4.15, 1.2], [-4.45, 1.5]] as const) b.block('steel', x, 0, z, 0.03, 0.42, 0.03, { solid: false });
  b.walls.push({ minX: -4.55, maxX: -4.05, minZ: 1.1, maxZ: 1.6, low: true });
  // Giấy vụn và vữa rơi
  for (let i = 0; i < 26; i++) b.block(i % 3 ? 'paper' : 'rock', -5.4 + ((i * 3.71) % 10.8), 0.002 + i * 0.0002, i % 2 ? 1.1 + ((i * 1.9) % 4) : -8.9 + ((i * 2.3) % 9), 0.12 + (i % 4) * 0.04, 0.006, 0.16, { solid: false, rotY: i * 1.3 });

  // Giường tầng sắt hai bên phòng
  const bunk = (x: number, z: number) => {
    const s = Math.sign(x);
    for (const dx of [-0.42, 0.42]) for (const dz of [-0.95, 0.95]) b.block('steel', x + dx, 0, z + dz, 0.05, 1.95, 0.05, { solid: false });
    for (const y of [0.42, 1.42]) {
      b.block('steel', x, y, z, 0.88, 0.05, 1.94, { solid: false });
      const pad = new THREE.BoxGeometry(0.8, 0.1, 1.84, 4, 1, 8);
      const p = pad.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, 0.05 + 0.022 * Math.sin(p.getZ(i) * 5 + x) + 0.012 * Math.cos(p.getX(i) * 11));
      pad.computeVertexNormals();
      pad.translate(x, y + 0.1, z);
      b.add('cloth', pad);
    }
    for (let i = 0; i < 4; i++) b.block('steel', x - s * 0.42, 0.55 + i * 0.27, z + 0.72, 0.03, 0.03, 0.4, { solid: false });
    b.block('steel', x - s * 0.42, 1.68, z - 0.25, 0.03, 0.03, 1.35, { solid: false });
    b.walls.push({ minX: x - 0.46, maxX: x + 0.46, minZ: z - 1, maxZ: z + 1, low: false });
  };
  bunk(-5.42, -6.7); bunk(-5.42, -2.7); bunk(5.42, -6.7); bunk(5.42, -2.7);
  // Màn rách phủ một giường
  const net = loft([[0, 0.5, 1.02], [0.6, 0.47, 1.0], [1.15, 0.45, 0.98]], { rows: 12, seg: 90, square: 6, fold: (q, y) => 0.02 * Math.sin(q * 22) * (1.2 - y) });
  net.translate(-5.42, 0.52, -2.7);
  const netMat = new THREE.MeshStandardMaterial({ color: 0x9aa39c, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false, roughness: 1 });
  scene.add(new THREE.Mesh(net, netMat));

  // Hai cửa sổ hai bên mảng tường, nhìn xuống hồ
  for (const x of [-3.3, 3.3]) {
    b.plane(tex.sickleLake(), x, 1.7, N + 0.115, 1.7, 1.25, { unlit: true, color: tex.sickleLake() ? 0xc8d4e0 : 0x14202c });
    for (const dx of [-0.86, 0, 0.86]) b.block('steel', x + dx, 1.06, N + 0.15, 0.05, 1.3, 0.06, { solid: false });
    for (const y of [1.04, 2.32]) b.block('steel', x, y, N + 0.15, 1.78, 0.06, 0.07, { solid: false });
    b.block('rock', x, 0.94, N + 0.2, 1.9, 0.07, 0.22, { solid: false });
  }
  // Mảng tường phồng nứt vữa
  const bulge = new THREE.PlaneGeometry(2.3, 2.75, 64, 76);
  {
    const p = bulge.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const [x, y] = [p.getX(i), p.getY(i)];
      const r = Math.hypot(x / 1.08, y / 1.3);
      const k = Math.max(0, 1 - r * r);
      // Dưới lớp vữa lờ mờ dáng một người co gối
      const curl = 0.09 * Math.exp(-((x - 0.05) ** 2 + (y - 0.5) ** 2) / 0.05) + 0.08 * Math.exp(-((x + 0.18) ** 2 / 0.09 + (y + 0.25) ** 2 / 0.05));
      p.setZ(i, k <= 0 ? -0.05 : 0.34 * k ** 1.3 + curl * Math.min(1, k * 3) + 0.012 * k * Math.sin(x * 23 + y * 9) * Math.sin(y * 17 - x * 6));
    }
    bulge.computeVertexNormals();
  }
  const swell = new THREE.Mesh(bulge, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, ...(tex.plaster('#6d7470', '#1d2a26') ? { map: tex.plaster('#6d7470', '#1d2a26')! } : {}) }));
  swell.position.set(0, 1.35, N + 0.1);
  swell.castShadow = swell.receiveShadow = true;
  scene.add(swell);

  // Rễ dây thường xuân mảnh như tóc bò khắp tường sau, chụm về mảng phồng
  const rootMat = new THREE.MeshStandardMaterial({ color: 0x0b0a09, roughness: 0.8, emissive: 0xc01810, emissiveIntensity: 0 });
  const roots = Array.from({ length: 64 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2;
    const out = 2.1 + ((i * 7) % 11) * 0.28;
    const end = (k: number, j: number) => v3(Math.max(-5.8, Math.min(5.8, Math.cos(a + j) * (0.75 + (out - 0.75) * k))), Math.max(0.03, Math.min(2.95, 1.35 + Math.sin(a + j) * (0.95 + (out - 0.95) * k * 0.72))), N + 0.13 + 0.03 * Math.sin(i + k * 9) + (k < 0.2 ? 0.16 : 0));
    return taperTube([end(0, 0), end(0.35, 0.09 * Math.sin(i * 3)), end(0.7, 0.14 * Math.sin(i * 1.7)), end(1, 0.2 * Math.sin(i * 2.9))], (k) => 0.013 - 0.0095 * k, 26, 5);
  });
  const rootMesh = new THREE.Mesh(mergeGeometries(roots), rootMat);
  roots.forEach((x) => x.dispose());
  scene.add(rootMesh);

  // Bàn học cạnh cửa: laptop còn chạy đoạn phim
  b.block('darkWood', -1.55, 0.7, 0.28, 1.2, 0.05, 0.55, { solid: false });
  for (const x of [-2.1, -1.0]) b.block('steel', x, 0, 0.28, 0.05, 0.7, 0.5, { solid: false });
  b.walls.push({ minX: -2.18, maxX: -0.92, minZ: -0.02, maxZ: 0.6, low: true });
  b.block('black', -1.55, 0.75, 0.22, 0.42, 0.02, 0.28, { solid: false });
  b.block('black', -1.55, 0.77, 0.4, 0.44, 0.29, 0.02, { solid: false });
  b.plane(tex.nightFilm(), -1.55, 0.918, 0.387, 0.4, 0.25, { rotY: Math.PI, unlit: true });
  // Máy quay trên giường tầng gần cửa
  const cam = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.11, 0.09), b.mats.black);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.09, 24), b.mats.steel);
  lens.rotation.x = Math.PI / 2; lens.position.z = 0.08;
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3020 }));
  led.position.set(0.06, 0.03, 0.05);
  cam.add(shell, lens, led);
  cam.position.set(5.18, 0.64, -2.0); cam.rotation.y = -1.2;
  scene.add(cam);

  // Bốn vòng dấu giày và một vòng mũi chân trần
  const chalk = new THREE.MeshStandardMaterial({ color: 0x1c2322, transparent: true, opacity: 0.75, roughness: 1, depthWrite: false });
  const feet: THREE.BufferGeometry[] = [];
  for (const [cx, cz] of [[-2.7, -6.9], [2.7, -6.9], [2.7, -2.2], [-2.7, -2.2]] as const) for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const g = new THREE.CircleGeometry(0.5, 14); g.scale(0.1, 0.26, 1); g.rotateX(-Math.PI / 2); g.rotateY(-a); g.translate(cx + Math.cos(a) * 0.42, 0.006, cz + Math.sin(a) * 0.42); feet.push(g);
  }
  scene.add(new THREE.Mesh(mergeGeometries(feet), chalk));
  const toes: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2; for (let k = 0; k < 5; k++) { const g = new THREE.CircleGeometry(0.017 - k * 0.0016, 8); g.rotateX(-Math.PI / 2); g.translate((k - 2) * 0.026, 0, -0.04 + Math.abs(k - 1.2) * 0.012); g.rotateY(-a); g.translate(Math.cos(a) * 1.3, 0.009, CENTER.z + Math.sin(a) * 1.3); toes.push(g); } const g = new THREE.CircleGeometry(0.05, 12); g.scale(1.1, 0.55, 1); g.rotateX(-Math.PI / 2); g.rotateY(-a); g.translate(Math.cos(a) * 1.3, 0.008, CENTER.z + Math.sin(a) * 1.3); toes.push(g); }
  scene.add(new THREE.Mesh(mergeGeometries(toes), chalk));
  [...feet, ...toes].forEach((g) => g.dispose());

  // ----- Nghi thức: tám chùm tóc, sợi dẫn chạy dọc trần, cái kén -----
  const ritualG = new THREE.Group();
  ritualG.visible = false;
  scene.add(ritualG);
  const locks = STRANDS.map((s, i) => {
    const m = new THREE.MeshStandardMaterial({ color: 0x0c0a0b, roughness: 0.42, emissive: 0x000000 });
    const g = new THREE.Group();
    g.position.set(s.x, 2.98, s.z);
    const mesh = new THREE.Mesh(lock(34, 2.55, i * 1.7), m);
    mesh.castShadow = true;
    const feed = new THREE.Mesh(taperTube([v3(0, -0.02, 0), v3((CENTER.x - s.x) * 0.35 + Math.sin(i) * 0.4, -0.05, (CENTER.z - s.z) * 0.35), v3((CENTER.x - s.x) * 0.7, -0.04, (CENTER.z - s.z) * 0.7 + Math.cos(i) * 0.3), v3(CENTER.x - s.x, -0.1, CENTER.z - s.z)], () => 0.016, 44, 6), m);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.6, 40), new THREE.MeshBasicMaterial({ color: 0xff4030, transparent: true, opacity: 0, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = -2.95;
    g.add(mesh, feed, ring);
    ritualG.add(g);
    return { g, m, mesh, ring };
  });
  const cocoon = pivot(ritualG, CENTER.x, 0, CENTER.z);
  const silk = new THREE.MeshStandardMaterial({ color: 0x090708, roughness: 0.38, emissive: 0x500806, emissiveIntensity: 0.25, side: THREE.DoubleSide });
  const shellGeo = (from: number, to: number) => loft([[0.18, 0.04, 0.04], [0.4, 0.34, 0.32], [0.9, 0.56, 0.52], [1.45, 0.52, 0.49], [1.95, 0.27, 0.26], [2.4, 0.1, 0.1], [2.98, 0.07, 0.07]], { rows: 90, seg: 70, from, to, fold: (q, y) => 0.02 * Math.sin(q * 13 + y * 9) + 0.012 * Math.sin(q * 31 - y * 16) });
  const halves = [pivot(cocoon, 0, 0), pivot(cocoon, 0, 0)];
  halves[0]!.add(new THREE.Mesh(shellGeo(0, Math.PI), silk));
  halves[1]!.add(new THREE.Mesh(shellGeo(Math.PI, Math.PI * 2), silk));
  const wraps = Array.from({ length: 22 }, (_, i) => taperTube(Array.from({ length: 9 }, (_, k) => { const y = 0.35 + (k / 8) * 1.75; const r = 0.6 * Math.sin(Math.min(1, (y - 0.15) / 1.0) * 1.57) * (y > 1.4 ? 1 - (y - 1.4) * 0.72 : 1) + 0.02; const a = i * 0.9 + k * (i % 2 ? 0.75 : -0.75); return v3(Math.cos(a) * r, y, Math.sin(a) * r); }), (k) => 0.017 - 0.007 * k, 50, 5));
  const wrap = new THREE.Mesh(mergeGeometries(wraps), silk);
  wraps.forEach((x) => x.dispose());
  wrap.castShadow = true;
  cocoon.add(wrap);
  // Bên trong chỉ thấy ánh sáng ấm và một bàn tay chờ nhẫn
  const glow = tex.glow();
  const heart = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xffb070, transparent: true, opacity: 0, depthWrite: false, ...(glow ? { map: glow } : {}) }));
  heart.position.set(0, 1.2, 0); heart.scale.setScalar(1.7);
  cocoon.add(heart);
  const palm = pivot(cocoon, 0, 1.12, 0.1);
  const pale = new THREE.MeshStandardMaterial({ color: 0xc8bdb2, roughness: 0.6, emissive: 0x2a1a12 });
  const fore = new THREE.Mesh(loft([[-0.02, 0.026, 0.021], [0.14, 0.034, 0.031], [0.34, 0.042, 0.04]], { rows: 16, seg: 24 }), pale);
  palm.add(fore);
  hand(palm, pale, 1, 0.12, 0.95);
  palm.rotation.x = -1.25;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.0035, 10, 30), new THREE.MeshStandardMaterial({ color: 0xe8d08a, metalness: 0.8, roughness: 0.2, emissive: 0x6a4a10 }));
  band.position.set(0.012, -0.135, 0.005); band.rotation.x = Math.PI / 2; band.visible = false;
  palm.add(band);
  palm.visible = false;

  // Lọn tóc buông sau gáy người chơi
  const nape = new THREE.Group();
  const napeMat = new THREE.MeshStandardMaterial({ color: 0x070506, roughness: 0.35, emissive: 0x240404 });
  const napeMesh = new THREE.Mesh(lock(46, 1.9, 4.4, 0.3), napeMat);
  nape.add(napeMesh);
  nape.visible = false;
  scene.add(nape);

  // Cửa phòng bị tóc bện kín lúc đấu
  const shut = new THREE.Group();
  shut.position.set(0.6, 2.3, 0.7);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(lock(18, 2.35, i * 2.2, 0.15), silk); m.position.x = -0.55 + i * 0.22; shut.add(m); }
  shut.visible = false;
  scene.add(shut);

  scene.add(new THREE.HemisphereLight(0x7f94a0, 0x1a1c1a, 1.35));
  const lights = [
    b.light(0xbfe0d0, 9, 9, -2.2, 2.7, 3.2),
    b.light(0xbfe0d0, 7, 8, 3.6, 2.7, 3.2),
    b.light(0x9ac4ff, 8, 8, -3.0, 2.1, -7.6),
    b.light(0x9ac4ff, 8, 8, 3.0, 2.1, -7.6),
    b.light(0x8af0a8, 5, 6, -1.5, 1.3, -0.7),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.1 }));

  b.interactables.push(
    { id: 'bang-tin', pos: { x: -5.1, z: 3.3 }, radius: 0.85, label: 'Bảng tin cũ' },
    { id: 'ho-liem', pos: { x: 3.3, z: -8.7 }, radius: 0.8, label: 'Nhìn xuống hồ nhân tạo' },
    { id: 'goc-phong', pos: { x: -2.7, z: -2.6 }, radius: 0.8, label: 'Dấu chân trong bụi' },
    { id: 'doan-phim', pos: { x: -1.6, z: -0.55 }, radius: 0.75, label: 'Đoạn phim trên máy tính' },
    { id: 'may-quay', pos: { x: 4.6, z: -2.3 }, radius: 0.75, label: 'Máy ảnh quay đêm: cầm theo' },
    { id: 're-tuong', pos: { x: -1.7, z: -8.7 }, radius: 0.8, label: 'Rễ cây trong tường', needsAmNhan: true },
    { id: 'buc-tuong', pos: { x: 0.2, z: -8.3 }, radius: 0.85, label: 'Mảng tường phồng: mở hộp nhẫn' },
    { id: 'kho-dang', pos: { x: -1.6, z: 3.3 }, radius: 0.8, label: 'Nói chuyện với đại sư Khổ Đăng' },
    { id: 'doan-linh-nguyet', pos: { x: 2.4, z: 3.5 }, radius: 0.8, label: 'Nói chuyện với Đoạn Linh Nguyệt' },
    { id: 'ho-tu-lau', pos: { x: 3.6, z: 1.8 }, radius: 0.75, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 5.2, z: 3.6 }, radius: 0.8, label: 'Xuống cầu thang, về tiệm' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  let ritual: HairRitual | null = null;
  let broken = false;
  let open = 0;
  let drop = 0;
  const back = new THREE.Vector3();
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 4.6, z: 4.4 }, spawnYaw: -2.1,
    lamps: [], arena: { minX: -5.9, maxX: 5.9, minZ: N + 0.1, maxZ: 0.6 },
    door: { minX: -0.1, maxX: 1.3, minZ: 0.6, maxZ: 0.8 }, lair: { x: 0, z: -8.8 },
    enemySpawn: { x: 0, z: -6.9 }, fightStart: { x: 0.4, z: -2.4 },
    hair: { strands: STRANDS, center: CENTER },
    patrols: [],
    people: [
      { id: 'kho-dang', outfit: 'kho-dang', pos: { x: -1.6, z: 4.3 }, yaw: Math.PI },
      { id: 'doan-linh-nguyet', outfit: 'doan-linh-nguyet', pos: { x: 2.0, z: 4.5 }, yaw: 2.9 },
      { id: 'ho-tu-lau', outfit: 'ho-tu', pos: { x: 3.7, z: 1.2 }, yaw: 0.1 },
    ],
    theme: 'ky-tuc-xa', dust: 0x8a9a94, warm: 0.12,
    intro: 'Tầng bốn, ký túc xá cũ. Cả tòa nhà không có gió mà mấy tờ giấy trên bảng tin cứ lật.',
    setSun() { /* vụ này không dùng nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { shut.visible = closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
      if (spot === 'may-quay') cam.visible = false;
    },
    setDread(v) { dread = v; },
    setHair(r, at, yaw) {
      ritual = r;
      if (r) { back.set(at.x - Math.sin(yaw) * 0.42, 0, at.z - Math.cos(yaw) * 0.42); nape.rotation.y = yaw; }
    },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const beat = Math.max(0, Math.sin(t * 2.4)) ** 6;
      rootMat.emissiveIntensity = eye * (0.5 + 0.9 * beat) + dread * 0.12 * beat;
      swell.scale.setScalar(broken ? 0.9 : 1 + 0.02 * beat * (0.4 + dread));
      led.visible = Math.sin(t * 4) > 0;
      const r = ritual;
      const ring = r?.state === 'ring' || broken;
      ritualG.visible = !!r || broken;
      open += ((ring ? 1 : 0) - open) * Math.min(1, dt * 1.6);
      halves[0]!.position.x = open * 0.42; halves[1]!.position.x = -open * 0.42;
      halves[0]!.rotation.z = -open * 0.16; halves[1]!.rotation.z = open * 0.16;
      wrap.visible = open < 0.35;
      cocoon.scale.set(1 + 0.035 * beat, 1, 1 + 0.035 * beat);
      silk.emissiveIntensity = 0.2 + beat * 0.5;
      palm.visible = open > 0.45;
      heart.material.opacity = open * 0.6;
      band.visible = broken || (r?.giving ?? 0) > 0.5;
      locks.forEach(({ g, m, mesh, ring: mark }, i) => {
        g.visible = !broken;
        mesh.rotation.set(Math.sin(t * 0.9 + i) * 0.03, Math.sin(t * 0.4 + i) * 0.2, Math.cos(t * 0.8 + i * 1.4) * 0.03);
        const lit = r ? r.seen[i]! : 0;
        const real = lit > 0 && r!.real === i && r!.state === 'seek';
        m.emissive.setHex(real ? 0xff2a14 : 0x4a8a5c);
        m.emissiveIntensity = lit > 0 ? (real ? 1.1 + 0.5 * Math.sin(t * 13) : 0.35) * Math.min(1, lit * 2) : 0;
        mark.material.opacity = real ? 0.75 : 0;
      });
      const want = r && r.creep !== 'away' ? (r.creep === 'hold' ? 1 : 0.62) : 0;
      drop += (want - drop) * Math.min(1, dt * 5);
      nape.visible = !!r && drop > 0.03;
      nape.position.set(back.x, 4.25 - drop * 1.25, back.z);
      napeMesh.rotation.set(Math.sin(t * 2.1) * 0.06, 0, Math.sin(t * 1.7) * 0.09);
      for (const x of lights) x.l.intensity = x.p * (0.94 + 0.06 * Math.sin(t * 9 + x.k)) * (1 - 0.35 * dread);
      lights[0]!.l.intensity *= Math.sin(t * 13) * Math.sin(t * 3.1) > -0.55 ? 1 : 0.15;
      if (r || broken) { const { l } = lights[4]!; l.color.setHex(ring ? 0xffb070 : 0xd06050); l.position.set(CENTER.x, 1.6, CENTER.z + 0.7); l.intensity = 3.5 + beat * 2; }
    },
    dispose: () => { netMat.dispose(); b.dispose(); },
  };
}
