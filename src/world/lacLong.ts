import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Vec2 } from '../core/types';
import { CRACK_REACH, PILLAR_REACH, type WyrmRitual } from '../core/wyrmRitual';
import { scales, taperTube, v3 } from './animals';
import { loft, pivot } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

const N = -9.7;
const HORN: Vec2 = { x: 0, z: -6.3 };
const CRACKS: Vec2[] = [{ x: -4.5, z: -7.9 }, { x: 4.5, z: -7.9 }, { x: -4.6, z: -2.4 }, { x: 4.6, z: -2.4 }, { x: 0, z: -2.7 }];
const PILLARS: Vec2[] = [{ x: -2.7, z: -5.0 }, { x: 2.7, z: -5.0 }];

const merged = (list: THREE.BufferGeometry[]) => { const g = mergeGeometries(list); list.forEach((x) => x.dispose()); return g; };
const flat = (g: THREE.BufferGeometry) => { g.setIndex(Array.from({ length: g.attributes.position!.count }, (_, i) => i)); return g; };
/** Tảng đá xù xì, đáy phẳng. */
const boulder = (x: number, y: number, z: number, rx: number, ry: number, rz: number, seed = 0, detail = 3) => {
  const g = flat(new THREE.IcosahedronGeometry(1, detail)); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i); const b = p.getY(i); const c = p.getZ(i); const k = 1 + 0.13 * Math.sin(a * 4.1 + seed) * Math.cos(c * 3.7 + seed) + 0.07 * Math.sin(b * 8.3 + a * 5 + seed * 2) + 0.035 * Math.sin(a * 17 + c * 13 + b * 11); p.setXYZ(i, a * k * rx, b * k * ry, c * k * rz); }
  g.computeVertexNormals(); g.translate(x, y, z); return g;
};

/** Lạc Long động: Trấn Long Thạch đè lên mạch rồng, nền nứt rỉ khí vàng, hai cột đá chống nóc. */
export function createLacLong(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x060b10);
  scene.fog = new THREE.FogExp2(0x0b141a, 0.042);
  b.block('rock', 0, -0.13, -2.2, 26, 0.1, 24, { solid: false, tile: 3.4 });
  b.walls.push(
    { minX: -6.8, maxX: 6.8, minZ: -10.6, maxZ: N, low: false }, { minX: -6.8, maxX: -5.95, minZ: -10.6, maxZ: 6.4, low: false }, { minX: 5.95, maxX: 6.8, minZ: -10.6, maxZ: 6.4, low: false }, { minX: -6.8, maxX: 6.8, minZ: 5.6, maxZ: 6.4, low: true },
    { minX: -6.1, maxX: -0.35, minZ: 0.58, maxZ: 0.82, low: false }, { minX: 1.35, maxX: 6.1, minZ: 0.58, maxZ: 0.82, low: false },
  );
  // Vách hang gồ ghề, chỉ dựng hình phía ngoài đường đi
  for (let i = 0; i < 11; i++) { const z = -10 + i * 1.6; const w = 1.0 + 0.25 * Math.sin(i * 2.1); b.add('rock', boulder(-6.95, 1.6, z, w, 2.6 + (i % 3) * 0.4, 1.25, i)); b.add('rock', boulder(6.95, 1.5, z, w, 2.7 + ((i + 1) % 3) * 0.4, 1.25, i + 20)); }
  for (let i = 0; i < 9; i++) b.add('rock', boulder(-6.4 + i * 1.6, 1.7, -10.75, 1.2, 2.9 + (i % 2) * 0.5, 1.0, i + 40));
  for (const [x, r] of [[-5.4, 1.0], [-4.0, 0.95], [-2.55, 0.95], [-1.3, 0.78], [2.3, 0.78], [3.6, 0.95], [5.1, 1.0]] as const) b.add('rock', boulder(x, 0.7, 0.72, r, 1.9 + 0.35 * Math.sin(x * 3), 0.42, x + 60, 3));
  // Nóc hang, thạch nhũ
  for (let i = 0; i < 26; i++) { const x = -6 + ((i * 2.71) % 12); const z = -10 + ((i * 4.37) % 16); const l = 0.5 + (i % 5) * 0.28; const g = loft([[-l, 0.004, 0.004], [-l * 0.5, 0.06, 0.06], [-0.1, 0.15, 0.14], [0.35, 0.3, 0.28]], { rows: 14, seg: 14, fold: (q, y) => 0.02 * Math.sin(q * 3 + y * 9 + i) }); g.translate(x, 4.7, z); b.add('rock', g); }
  b.block('rock', 0, 4.95, -2.4, 16, 0.4, 18, { solid: false, tile: 3 });
  // Hai cột đá chống nóc, chân có vết nước xoáy mài
  for (const [i, p] of PILLARS.entries()) {
    const g = loft([[0, 0.5, 0.48], [0.35, 0.4, 0.38], [1.1, 0.34, 0.33], [2.2, 0.31, 0.33], [3.6, 0.42, 0.4], [4.9, 0.8, 0.76]], { rows: 70, seg: 40, fold: (q, y) => 0.035 * Math.sin(q * 4 + y * 3 + i) + 0.015 * Math.sin(q * 11 - y * 14) }); g.translate(p.x, 0, p.z); b.add('rock', g);
    b.walls.push({ minX: p.x - 0.4, maxX: p.x + 0.4, minZ: p.z - 0.4, maxZ: p.z + 0.4, low: false });
  }

  // ----- Trấn Long Thạch -----
  b.add('stone', boulder(0, 0.95, -8.55, 1.75, 1.75, 1.15, 3.2, 5));
  b.walls.push({ minX: -1.75, maxX: 1.75, minZ: N, maxZ: -7.45, low: false });
  const rune = tex.wellRune(); const seals = [-0.72, 0, 0.72].map((x) => { const q = b.plane(rune, x, 1.35 - Math.abs(x) * 0.25, -7.33 - Math.abs(x) * 0.28, 0.5, 0.75, { rotY: x * 0.45, transparent: true, opacity: 0.8, color: 0xffd070 }); q.renderOrder = 1; return q.material as THREE.MeshStandardMaterial; });
  // Vết lõm hình cái bát mẻ
  const notch = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 10, 40, 5.5), b.mats.brass); notch.position.set(0, 0.86, -7.28); notch.rotation.z = 0.7; scene.add(notch);
  { const d = new THREE.Mesh(new THREE.CircleGeometry(0.15, 30), new THREE.MeshBasicMaterial({ color: 0x030303 })); d.position.set(0, 0.86, -7.285); scene.add(d); }
  // Xích đồng buộc ngang tảng đá
  b.add('brass', merged(Array.from({ length: 34 }, (_, i) => { const a = -1.45 + (i / 33) * 2.9; const g = new THREE.TorusGeometry(0.075, 0.019, 7, 14); g.scale(1.35, 0.85, 1); if (i % 2) g.rotateX(Math.PI / 2); g.rotateY(a); g.translate(Math.sin(a) * 1.92, 1.72 - Math.abs(a) * 0.32, -8.55 + Math.cos(a) * 1.25); return g; })));

  // ----- Khe long khí -----
  const gold = new THREE.MeshBasicMaterial({ color: 0xffc040, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });
  const glowMap = tex.glow();
  const vents = CRACKS.map((p, i) => {
    const o = pivot(scene, p.x, 0, p.z); o.rotation.y = i * 1.1;
    const line: THREE.Vector3[] = Array.from({ length: 9 }, (_, k) => v3(-0.62 + k * 0.155, 0.012, 0.11 * Math.sin(k * 2.3 + i)));
    const slit = new THREE.Mesh(taperTube(line, (k) => 0.006 + 0.05 * Math.sin(k * Math.PI), 60, 8), gold.clone()); slit.scale.y = 0.25; o.add(slit);
    o.add(new THREE.Mesh(merged(Array.from({ length: 14 }, (_, k) => { const g = flat(new THREE.IcosahedronGeometry(0.075 + (k % 3) * 0.025, 1)); g.scale(1.3, 0.5, 1); g.translate(-0.62 + (k >> 1) * 0.2, 0.02, (k % 2 ? 1 : -1) * (0.13 + 0.04 * Math.sin(k * 3))); return g; })), b.mats.rock));
    const breath = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.7), new THREE.MeshBasicMaterial({ color: 0xffb030, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, ...(glowMap ? { map: glowMap } : {}) })); breath.position.y = 0.5; o.add(breath);
    // Vàng giả: đống thỏi vàng rải quanh khe
    const lure = new THREE.Mesh(merged(Array.from({ length: 16 }, (_, k) => { const g = new THREE.BoxGeometry(0.13, 0.05, 0.065); g.rotateY(k * 1.7); g.translate(Math.sin(k * 2.4) * 0.36, 0.05 + (k % 3) * 0.045, Math.cos(k * 3.1) * 0.26); return g; })), new THREE.MeshStandardMaterial({ color: 0xffc848, metalness: 0.75, roughness: 0.2, emissive: 0xb87808, emissiveIntensity: 0.9 })); lure.visible = false; lure.castShadow = true; o.add(lure);
    const plug = new THREE.Group(); plug.visible = false; o.add(plug);
    { const m = new THREE.Mesh(boulder(0, 0.05, 0, 0.72, 0.17, 0.34, i, 3), b.mats.stone); m.castShadow = m.receiveShadow = true; plug.add(m); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.44), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...(rune ? { map: rune } : { color: 0xa02418 }) })); s.rotation.x = -Math.PI / 2; s.position.y = 0.245; plug.add(s); }
    const ring = new THREE.Mesh(new THREE.RingGeometry(CRACK_REACH - 0.07, CRACK_REACH, 60), new THREE.MeshBasicMaterial({ color: 0xffd070, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.035; o.add(ring);
    const bar = new THREE.Mesh(new THREE.RingGeometry(0.0, 1, 60), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide })); bar.rotation.x = -Math.PI / 2; bar.position.y = 0.03; bar.visible = false; o.add(bar);
    return { o, slit: slit.material, breath, lure, plug, ring: ring.material, bar };
  });
  const haven = PILLARS.map((p) => { const m = new THREE.Mesh(new THREE.RingGeometry(PILLAR_REACH - 0.09, PILLAR_REACH, 60), new THREE.MeshBasicMaterial({ color: 0x70e0c0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(p.x, 0.036, p.z); scene.add(m); return m.material; });
  // Luồng nước bị hút về phía đá
  const streamMat = new THREE.MeshBasicMaterial({ color: 0x8cc8d8, transparent: true, opacity: 0, depthWrite: false });
  const streaks = Array.from({ length: 46 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.7), streamMat); m.userData.k = (i * 0.137) % 1; m.userData.a = (i * 2.399) % 6.283; m.userData.y = 0.15 + ((i * 0.53) % 1) * 2; scene.add(m); return m; });

  // Vũng nước hai góc trong, da nước lấp loáng
  const water = new THREE.MeshStandardMaterial({ color: 0x0a1a20, roughness: 0.06, metalness: 0.5 });
  for (const [x, z, r] of [[-3.1, -9.0, 0.95], [3.2, -9.1, 0.85], [-5.4, -5.2, 0.7], [5.4, -5.4, 0.75], [3.6, 3.6, 0.6]] as const) { const g = new THREE.CircleGeometry(r, 40); g.rotateX(-Math.PI / 2); g.scale(1.3, 1, 0.85); const m = new THREE.Mesh(g, water); m.position.set(x, 0.008, z); m.receiveShadow = true; scene.add(m); }

  // ----- Manh mối -----
  // Bàn lễ: xương thú thiếu đầu, vải đỏ, nến
  b.block('stone', 4.8, 0, 2.6, 1.5, 0.72, 0.9, { solid: false }); b.block('redCloth', 4.8, 0.72, 2.6, 1.3, 0.02, 0.96, { solid: false }); b.walls.push({ minX: 4.0, maxX: 6.1, minZ: 2.1, maxZ: 3.1, low: true });
  for (let k = 0; k < 3; k++) { const x = 4.35 + k * 0.45; b.add('white', taperTube([v3(x, 0.78, 2.35), v3(x + 0.02, 0.86, 2.55), v3(x, 0.78, 2.9)], () => 0.014, 14, 7)); for (let i = 0; i < 6; i++) { const g = new THREE.TorusGeometry(0.075 - Math.abs(i - 2) * 0.008, 0.007, 6, 18, 4.6); g.translate(x, 0.82, 2.4 + i * 0.075); b.add('white', g); } }
  for (const x of [4.2, 5.45]) { b.cylinder('redCloth', x, 0.74, 2.95, 0.026, 0.03, 0.18, false, 12); const g = new THREE.SphereGeometry(0.018, 10, 8); g.scale(1, 2, 1); g.translate(x, 0.95, 2.95); b.add('coldFlame', g); }
  // Mảng vảy lột vắt trên đá
  const skinMap = scales('#1c2430', '#05070a', '#36465a');
  { const g = loft([[0, 0.34, 0.1, 0], [0.4, 0.42, 0.13, 0.06], [0.9, 0.38, 0.1, 0.0], [1.4, 0.24, 0.07, 0.12]], { rows: 46, seg: 60, fold: (q, y) => 0.035 * Math.sin(q * 5 + y * 8) }); g.rotateX(-1.25); g.translate(-5.2, 0.16, -0.35); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.3, side: THREE.DoubleSide, ...(skinMap ? { map: skinMap } : { color: 0x1c2430 }) })); m.castShadow = true; scene.add(m); }
  // Đồ của người đi trước
  { const g = loft([[0, 0.2, 0.13], [0.12, 0.23, 0.16], [0.34, 0.2, 0.14], [0.46, 0.1, 0.07], [0.48, 0.002, 0.002]], { rows: 22, seg: 34, fold: (q, y) => 0.012 * Math.sin(q * 5 + y * 20) }); g.rotateZ(0.25); g.translate(-5.0, 0.02, 3.2); b.add('thatch', g); }
  b.add('steel', taperTube([v3(-4.4, 0.03, 3.6), v3(-4.95, 0.05, 4.4)], () => 0.018, 8, 8)); { const g = new THREE.BoxGeometry(0.2, 0.015, 0.26); g.rotateY(0.6); g.translate(-4.32, 0.04, 3.46); b.add('steel', g); }
  { const g = new THREE.SphereGeometry(0.13, 26, 12, 0, 6.283, 0, 1.5); g.scale(1, 0.5, 1.25); g.translate(-4.35, 0.01, 2.95); b.add('bark', g); }
  // Đống vàng hiện nguyên hình dưới Âm Nhãn
  const pile = new THREE.Group(); pile.position.set(-2.55, 0, -8.7); scene.add(pile);
  const loot = new THREE.Mesh(merged(Array.from({ length: 46 }, (_, k) => { const r = 0.55 * Math.sqrt((k * 0.618) % 1); const a = k * 2.4; const g = new THREE.BoxGeometry(0.15, 0.06, 0.075); g.rotateY(k); g.rotateZ(Math.sin(k) * 0.3); g.translate(Math.cos(a) * r, 0.05 + (0.55 - r) * 0.55 * ((k % 5) / 4 + 0.3), Math.sin(a) * r * 0.7); return g; })), new THREE.MeshStandardMaterial({ color: 0xffc848, metalness: 0.8, roughness: 0.22, emissive: 0x7a4c04, emissiveIntensity: 0.6 })); loot.castShadow = true; pile.add(loot);
  const bones = new THREE.Mesh(merged(Array.from({ length: 22 }, (_, k) => { const a = k * 2.4; const r = 0.5 * Math.sqrt((k * 0.618) % 1); const g = taperTube([v3(-0.17, 0, 0), v3(0, 0.015, 0), v3(0.17, 0, 0)], (u) => 0.017 + 0.02 * Math.abs(u - 0.5) ** 2 * 4, 12, 7); g.rotateY(a); g.translate(Math.cos(a) * r, 0.05 + (0.5 - r) * 0.5 * ((k % 4) / 3), Math.sin(a) * r * 0.7); return g; })), new THREE.MeshStandardMaterial({ color: 0xa8d8b8, roughness: 0.6, emissive: 0x2a8a58, emissiveIntensity: 0.6 })); bones.visible = false; pile.add(bones);
  // Bát mẻ trước mặt ông Vu
  const bowl = new THREE.Mesh(loft([[0, 0.04, 0.04], [0.02, 0.075, 0.075], [0.07, 0.115, 0.115], [0.1, 0.125, 0.125], [0.095, 0.112, 0.112], [0.03, 0.06, 0.06], [0.028, 0.002, 0.002]].map((r) => r), { rows: 30, seg: 40, from: 0.35, to: 6.1 }), new THREE.MeshStandardMaterial({ color: 0x6a665c, roughness: 0.7, side: THREE.DoubleSide })); bowl.position.set(-3.15, 0.02, 1.95); bowl.castShadow = true; scene.add(bowl);
  // Cửa hang: ánh trăng, dây leo rủ
  for (let i = 0; i < 16; i++) { const x = -3.8 + i * 0.52; if (x > -0.6 && x < 2) continue; b.add('leaf', taperTube([v3(x, 4.4, 5.75), v3(x + 0.1 * Math.sin(i), 2.8, 5.8), v3(x + 0.16 * Math.sin(i * 2), 1.4 - (i % 3) * 0.4, 5.75)], (k) => 0.035 * (1 - k * 0.6), 22, 6)); }
  for (const x of [-5.0, -3.6, 4.0, 5.4]) b.add('rock', boulder(x, 0.6, 6.35, 1.0, 1.7, 0.6, x + 90));

  // Cửa khép: đá sập chặn lối
  const slab = new THREE.Group(); slab.visible = false; scene.add(slab);
  for (const [x, y, r] of [[-0.05, 0.5, 0.62], [0.95, 0.55, 0.6], [0.42, 1.3, 0.58], [1.15, 1.6, 0.42], [-0.12, 1.65, 0.42]] as const) { const m = new THREE.Mesh(boulder(x, y, 0.72, r, r * 0.9, 0.42, x * 7), b.mats.rock); m.castShadow = true; slab.add(m); }

  scene.add(new THREE.HemisphereLight(0x8fb4c4, 0x3a3428, 2.7));
  const lights = [
    b.light(0xffc060, 26, 12, 0, 3.0, -5.4), b.light(0x78b8d0, 22, 11, -4.0, 3.2, -4.6), b.light(0x78b8d0, 20, 11, 4.2, 3.2, -4.4),
    b.light(0xffb068, 12, 8, 2.4, 2.4, 2.8), b.light(0xa8c8e0, 20, 11, -2.2, 3.4, 4.2),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 1.7 }));

  b.interactables.push(
    { id: 'le-vat', pos: { x: 3.55, z: 2.55 }, radius: 0.7, label: 'Bàn lễ vật' },
    { id: 'vay-den', pos: { x: -4.7, z: -0.9 }, radius: 0.75, label: 'Mảng vảy lột vắt trên đá' },
    { id: 'vet-lom', pos: { x: 1.55, z: -6.85 }, radius: 0.65, label: 'Vết lõm trên Trấn Long Thạch' },
    { id: 'gay-ruou', pos: { x: -4.1, z: 3.5 }, radius: 0.7, label: 'Đồ của người đi trước' },
    { id: 'vang-gia', pos: { x: -2.5, z: -7.75 }, radius: 0.7, label: 'Đống vàng sau đá', needsAmNhan: true },
    { id: 'ong-vu-bat', pos: { x: -2.6, z: 1.7 }, radius: 0.65, label: 'Rót nước vào bát của ông Vu' },
    { id: 'tran-long-thach', pos: { x: -0.2, z: -6.75 }, radius: 0.7, label: 'Áp bát mẻ vào vết lõm' },
    { id: 'ha-van-tung', pos: { x: 2.6, z: 3.7 }, radius: 0.65, label: 'Nói chuyện với Hạ Vân Tùng' },
    { id: 'kinh-kiem', pos: { x: 1.9, z: 1.7 }, radius: 0.65, label: 'Nói chuyện với Kinh Kiếm' },
    { id: 'doan-linh-nguyet', pos: { x: -0.9, z: 3.3 }, radius: 0.65, label: 'Nói chuyện với Đoạn Linh Nguyệt' },
    { id: 'chu-tan', pos: { x: -2.4, z: 4.7 }, radius: 0.65, label: 'Hỏi chuyện chú Tần' },
    { id: 'cua-ra', pos: { x: 0.9, z: 5.0 }, radius: 0.7, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let ritual: WyrmRitual | null = null;
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.5, z: 4.4 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.95, maxX: 5.95, minZ: N, maxZ: 0.6 },
    door: { minX: -0.4, maxX: 1.4, minZ: 0.6, maxZ: 0.8 }, lair: { x: 0, z: -7.5 },
    enemySpawn: { x: 0, z: -5.4 }, fightStart: { x: 0.5, z: -1.4 },
    wyrm: { cracks: CRACKS, pillars: PILLARS, horn: HORN },
    patrols: [],
    people: [
      { id: 'ha-van-tung', outfit: 'ha-van-tung', pos: { x: 3.1, z: 4.2 }, yaw: -2.4 },
      { id: 'kinh-kiem', outfit: 'kinh-kiem', pos: { x: 2.3, z: 1.35 }, yaw: -0.6 },
      { id: 'doan-linh-nguyet', outfit: 'doan-linh-nguyet', pos: { x: -1.3, z: 2.85 }, yaw: 0.6 },
      { id: 'chu-tan', outfit: 'chu-tan', pos: { x: -2.9, z: 5.1 }, yaw: 2.3 },
      { id: 'ong-vu', outfit: 'ong-vu', pos: { x: -3.5, z: 1.75 }, yaw: 1.4, pose: 'tied', extra: true },
    ],
    theme: 'lac-long', dust: 0xb0a070, warm: 0.35,
    intro: 'Hang sâu hơn vẻ ngoài. Từ dưới nền có tiếng thở rất chậm, cách rất lâu mới nghe một lần. Ngọn nến trong đèn ngả sang màu xanh.',
    setSun() { /* vụ này không phơi nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { slab.visible = closed; },
    setTaken(id) {
      const i = b.interactables.findIndex((x) => x.id === id);
      if (i >= 0) b.interactables.splice(i, 1);
      if (id === 'ong-vu-bat') bowl.visible = false;
    },
    setDread(v) { dread = v; },
    setWyrm(r) { ritual = r; },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const r = ritual;
      // Rồng già thở: sáng lên rất chậm rồi tắt
      const pulse = broken ? 1 : 0.5 + 0.5 * Math.sin(t * 1.5);
      vents.forEach((v, i) => {
        const fake = r?.state === 'seal' && r.fake === i; const shut = !!r?.shut[i];
        v.plug.visible = shut; v.lure.visible = fake;
        v.slit.opacity = shut ? 0 : fake ? 0.35 : (r ? 0.45 : 0.25) + 0.5 * pulse;
        v.breath.material.opacity = shut || fake ? 0 : (r ? 0.5 : 0.16 + eye * 0.2) * pulse * (broken ? 1.6 : 1);
        v.breath.scale.set(1, 0.7 + pulse * 0.6, 1); v.breath.position.y = 0.35 + pulse * 0.3; v.breath.rotation.y = -v.o.rotation.y;
        v.ring.opacity = r?.state === 'seal' && !shut ? (r.sealing === i ? 0.85 : 0.35) : 0;
        const k = r ? r.work[i]! : 0; v.bar.visible = k > 0.01; v.bar.scale.setScalar(Math.max(0.01, k * CRACK_REACH));
        if (fake) (v.lure.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.9 + 0.5 * Math.abs(Math.sin(t * 9));
      });
      const danger = r?.state === 'seal' && r.breath !== 'calm';
      haven.forEach((m) => { m.opacity = danger ? 0.6 + 0.3 * Math.sin(t * 10) : r?.state === 'seal' ? 0.12 : 0; });
      const pull = r?.breath === 'suck' ? 1 : r?.breath === 'warn' ? 0.35 : 0;
      streamMat.opacity += (pull * 0.6 - streamMat.opacity) * Math.min(1, dt * 7);
      if (streamMat.opacity > 0.01) for (const m of streaks) { m.userData.k = (m.userData.k + dt * (0.35 + pull * 1.5)) % 1; const d = 7.5 * (1 - m.userData.k) + 0.5; const a = m.userData.a + m.userData.k * 1.3; m.position.set(Math.sin(a) * d, m.userData.y * (0.4 + 0.6 * m.userData.k) + 0.2, HORN.z + Math.abs(Math.cos(a)) * d); m.lookAt(HORN.x, 1.3, HORN.z); m.visible = m.position.z < 0.3 && Math.abs(m.position.x) < 5.8; } else for (const m of streaks) m.visible = false;
      loot.visible = eye < 0.5; bones.visible = eye >= 0.5;
      seals.forEach((m, i) => { m.opacity = 0.55 + 0.3 * Math.sin(t * 1.4 + i); m.emissive.setHex(0xffb040); m.emissiveIntensity = broken ? 0 : 0.25 + 0.25 * eye; });
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 0 ? 0.65 + 0.45 * pulse + (broken ? 0.7 : 0) : 1) * (1 - 0.22 * dread);
    },
    dispose: () => b.dispose(),
  };
}
