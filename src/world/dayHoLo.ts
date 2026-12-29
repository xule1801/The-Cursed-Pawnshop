import * as THREE from 'three';
import { BASE_REACH, type TowerRitual } from '../core/towerRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

/** Năm tầng đá, to trước nhỏ sau. */
const STONES: Vec2[] = [{ x: -4.2, z: -8.1 }, { x: 4.3, z: -7.4 }, { x: -4.4, z: -2.3 }, { x: 4.4, z: -2.5 }, { x: 1.9, z: -9.1 }];
const BASE: Vec2 = { x: 0, z: -5.0 };
const SIZE = [0.46, 0.39, 0.32, 0.25, 0.18];
const TALL = [0.34, 0.3, 0.27, 0.24, 0.34];
const level = (i: number) => TALL.slice(0, i).reduce((a, b) => a + b, 0.06);

const silt = () => tex.canvasTexture(1024, 1024, (g, w, h, rnd) => { g.fillStyle = '#5c5442'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1200; i++) { const x = rnd() * w; const y = rnd() * h; const r = 3 + rnd() ** 2 * 60; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, ['rgba(28,26,18,.4)', 'rgba(130,120,90,.3)', 'rgba(52,70,56,.3)'][Math.floor(rnd() * 3)]!); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); } });
/** Người nặn bằng bùn: thân liền khối, mặt chỉ ấn vài dấu tay; arm: tay giơ tới đâu. */
function mudPerson(tall: number, lift: number): THREE.BufferGeometry {
  const list = [loft([[0, 0.27, 0.24], [0.1, 0.2, 0.18], [0.5, 0.18, 0.15], [0.85, 0.17, 0.13], [1.15, 0.2, 0.13], [1.32, 0.17, 0.11], [1.39, 0.07, 0.07], [1.45, 0.08, 0.09, 0.01], [1.55, 0.095, 0.11, 0.012], [1.65, 0.08, 0.09, 0], [1.7, 0.01, 0.01, 0]], { rows: 60, seg: 40, fold: (q, y) => 0.012 * Math.sin(q * 5 + y * 13) + 0.005 * Math.sin(y * 47 + q * 9) })];
  for (const s of [-1, 1]) list.push(taperTube([v3(s * 0.19, 1.25, 0), v3(s * 0.27, 1.0, 0.08 + lift * 0.1), v3(s * 0.2, 0.9 + lift * 0.45, 0.3 + lift * 0.12)], (k) => 0.055 * (1 - k * 0.35), 18, 12));
  const g = merged(list.map((x) => (x.index ? x.toNonIndexed() : x))); g.scale(tall, tall, tall); return g;
}

/** Đáy sông Hồ Lô: phía trước là xác xe 44 phủ rong; phía sau là căn nhà bùn, bàn ghế bùn, người bùn làm mãi một việc. */
export function createDayHoLo(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x0e2224); scene.fog = new THREE.FogExp2(0x173234, 0.05);
  { const m = silt(); if (m) { b.mats.dirt.map?.dispose(); b.mats.dirt.map = m; b.mats.dirt.color.setHex(0xd8dcd0); } } b.mats.leaf.color.setHex(0x24452c); b.mats.leaf.side = THREE.DoubleSide; b.mats.mud.color.setHex(0xb8b0a0); b.mats.mud.roughness = 0.55;
  b.block('dirt', 0, -0.12, -1, 44, 0.12, 46, { solid: false, tile: 7 });
  // Vách nhà bùn: khối đắp tay, mép trên lồi lõm
  const daub = (x: number, z: number, len: number, yaw: number, h = 3) => { const g = loft([[0, len / 2 + 0.12, 0.28], [0.3, len / 2, 0.2], [h * 0.6, len / 2, 0.17], [h * 0.93, len / 2 - 0.05, 0.13], [h, len / 2 - 0.2, 0.05]], { rows: 40, seg: 120, square: 14, fold: (q, y) => 0.03 * Math.sin(q * 23 + y * 5) + 0.02 * Math.sin(y * 13 + q * 41) }); g.rotateY(yaw); g.translate(x, 0, z); b.add('mud', g); };
  for (const s of [-1, 1]) { daub(s * 6.65, -5, 11.6, Math.PI / 2); b.walls.push({ minX: s * 6.6 - 0.25, maxX: s * 6.6 + 0.25, minZ: -11, maxZ: 8 }); daub(s * 3.95, 0.86, 5.3, 0, 2.6); b.walls.push({ minX: s > 0 ? 1.25 : -6.6, maxX: s > 0 ? 6.6 : -1.25, minZ: 0.64, maxZ: 1.08 }); }
  daub(0, -10.95, 13.2, 0); b.walls.push({ minX: -6.8, maxX: 6.8, minZ: -11.2, maxZ: -10.7 }, { minX: -6.8, maxX: 6.8, minZ: 7.7, maxZ: 8.1, low: true });
  b.add('mud', taperTube([v3(-1.45, 0, 0.86), v3(-1.35, 1.9, 0.86), v3(0, 2.55, 0.86), v3(1.35, 1.9, 0.86), v3(1.45, 0, 0.86)], () => 0.2, 50, 12)); for (let i = 0; i < 6; i++) b.add('mud', taperTube([v3(-6.6, 2.85, -1 - i * 1.9), v3(-2, 3.3 + 0.1 * Math.sin(i * 2), -1.1 - i * 1.9), v3(2.2, 3.28, -0.9 - i * 1.9), v3(6.6, 2.85, -1 - i * 1.9)], () => 0.1, 34, 9));
  // Lò bùn sát vách sau
  { const g = loft([[0, 0.75, 0.42], [0.5, 0.68, 0.38], [0.82, 0.6, 0.34], [0.9, 0.42, 0.25], [1.6, 0.17, 0.14], [2.9, 0.15, 0.13]], { rows: 50, seg: 60, square: 3, fold: (q, y) => 0.015 * Math.sin(q * 7 + y * 14) }); g.translate(0, 0, -10.35); b.add('mud', g); b.walls.push({ minX: -0.75, maxX: 0.75, minZ: -10.8, maxZ: -9.95, low: true }); }
  const maw = new THREE.Mesh(new THREE.CircleGeometry(0.24, 30), new THREE.MeshBasicMaterial({ color: 0xff8a30 })); maw.scale.set(1.2, 0.85, 1); maw.position.set(0, 0.42, -9.93); scene.add(maw);
  // Bàn, ghế, giường, tủ bùn áp sát vách
  const table = (x: number, z: number) => { const g = loft([[0, 0.14, 0.14], [0.5, 0.11, 0.11], [0.62, 0.45, 0.4], [0.7, 0.52, 0.46], [0.73, 0.4, 0.36]], { rows: 30, seg: 50, fold: (q, y) => 0.012 * Math.sin(q * 6 + y * 20) }); g.translate(x, 0, z); b.add('mud', g); b.walls.push({ minX: x - 0.45, maxX: x + 0.45, minZ: z - 0.4, maxZ: z + 0.4, low: true }); };
  table(5.75, -5.0); { const g = loft([[0, 0.5, 0.95], [0.4, 0.48, 0.92], [0.47, 0.42, 0.85]], { rows: 16, seg: 60, square: 5, fold: (q) => 0.02 * Math.sin(q * 9) }); g.translate(-5.9, 0, -5.3); b.add('mud', g); b.walls.push({ minX: -6.5, maxX: -5.45, minZ: -6.25, maxZ: -4.35, low: true }); }
  // Hai cái nơ đỏ trên bàn
  for (const x of [5.6, 5.88]) for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(0.05, 14, 10); g.scale(1.3, 0.45, 0.8); g.rotateY(s * 0.35); g.translate(x + s * 0.055, 0.765, -4.9); b.add('redCloth', g); }

  // ----- Bốn người bùn làm mãi một động tác, đứng sát vách -----
  const clay = new THREE.MeshStandardMaterial({ color: 0x74674e, roughness: 0.5, emissive: 0x0c0a06 }); const people = ([[-5.6, -7.4, 1.2, 1, 0.6], [5.7, -9.6, -0.8, 0.98, 1.4], [-5.7, -1.0, 1.7, 0.95, 0.2], [5.75, -6.35, -1.57, 1, 0.3], [5.95, -5.85, -1.57, 0.64, 0.3]] as const).map(([x, z, yaw, k, lift]) => { const m = new THREE.Mesh(mudPerson(k, lift), clay); m.position.set(x, 0, z); m.rotation.y = yaw; m.castShadow = true; scene.add(m); b.walls.push({ minX: x - 0.22, maxX: x + 0.22, minZ: z - 0.22, maxZ: z + 0.22, low: true }); return m; });

  // ----- Xe 44: thân xe nghiêng, cửa kính vỡ, đèn trần còn sáng -----
  { const x = 4.35; const z = 4.1; const steel = new THREE.MeshStandardMaterial({ color: 0x4a6a5c, roughness: 0.55, metalness: 0.25, emissive: 0x040a08 }); const bus = new THREE.Group(); bus.position.set(x, 0, z); bus.rotation.set(0, 0.06, 0.1); scene.add(bus); const add = (w: number, h: number, d: number, px: number, py: number, pz: number, m: THREE.Material) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(px, py, pz); q.castShadow = true; bus.add(q); return q; };
    add(1.9, 0.95, 5.6, 0, 0.75, 0, steel); add(1.9, 0.18, 5.6, 0, 2.35, 0, steel); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) add(0.08, 1.1, 0.12, s * 0.9, 1.75, -2.72 + i * 1.09, steel); add(1.8, 1.05, 0.06, 0, 1.75, 2.75, steel); const lit = new THREE.MeshBasicMaterial({ color: 0xd8c890 }); add(0.24, 0.05, 4.4, 0, 2.22, 0, lit); const seat = new THREE.MeshStandardMaterial({ color: 0x3a5a6a, roughness: 0.8 }); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) add(0.6, 0.62, 0.12, s * 0.5, 1.5, -2 + i * 1.15, seat); const m = tex.sign('44  BẾN SÔNG', '#101a18', '#d8b048', 512, 128); const q = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), new THREE.MeshBasicMaterial({ ...(m ? { map: m } : { color: 0x8a7030 }) })); q.position.set(-0.3, 2.0, -2.84); q.rotation.y = Math.PI; bus.add(q); const side = q.clone(); side.position.set(-0.965, 0.95, -0.6); side.rotation.y = -Math.PI / 2; bus.add(side);
    for (const zz of [-1.8, 1.9]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 26), b.mats.black); w.rotation.z = Math.PI / 2; w.position.set(-0.85, 0.32, zz); bus.add(w); } b.walls.push({ minX: 3.25, maxX: 5.5, minZ: 1.25, maxZ: 6.95 }); }
  // Rong rêu, đá cuội, hòm gỗ
  for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1; const front = i < 34; const x = front ? s * (5.8 + (i % 3) * 0.2) : s * (7.2 + (i % 7) * 0.8); const z = front ? 1.6 + (i % 17) * 0.36 : -10 + (i % 23) * 0.9; if (front && s > 0) continue; const h = 1.1 + (i % 5) * 0.45; b.add('leaf', taperTube([v3(x, 0, z), v3(x + 0.12 * Math.sin(i), h * 0.45, z + 0.1), v3(x + 0.25 * Math.sin(i * 2), h, z + 0.18 * Math.cos(i))], (k) => 0.035 * (1 - k * 0.8), 16, 5)); } for (let i = 0; i < 26; i++) b.add('leaf', taperTube([v3(3.5 + (i % 6) * 0.35, 2.42 + (i % 6) * 0.035, 1.6 + (i % 13) * 0.4), v3(3.35 + (i % 6) * 0.35, 1.9, 1.62 + (i % 13) * 0.4), v3(3.3 + (i % 6) * 0.35, 1.3 - (i % 3) * 0.2, 1.6 + (i % 13) * 0.4)], (k) => 0.03 * (1 - k * 0.8), 12, 5));
  for (let i = 0; i < 40; i++) { const g = new THREE.DodecahedronGeometry(0.06 + (i % 5) * 0.035, 1); g.scale(1.3, 0.6, 1); g.translate(-6 + ((i * 7) % 31) * 0.28, 0.02, 1.4 + ((i * 11) % 29) * 0.21); b.add('rock', g); }
  b.block('floorWood', 2.1, 0, 3.0, 0.7, 0.42, 0.45); b.block('brass', 2.1, 0.2, 2.76, 0.12, 0.1, 0.03, { solid: false }); b.block('darkWood', 2.1, 0.42, 3.0, 0.74, 0.05, 0.49, { solid: false }); b.block('paper', -4.6, 0.46, 3.4, 0.3, 0.05, 0.22, { solid: false, rotY: 0.4 }); { const g = new THREE.DodecahedronGeometry(0.42, 2); g.scale(1.3, 1, 1); g.translate(-4.6, 0.08, 3.4); b.add('rock', g); b.walls.push({ minX: -5.1, maxX: -4.1, minZ: 3.0, maxZ: 3.8, low: true }); }

  // ----- Năm tầng tháp -----
  const rock = new THREE.MeshStandardMaterial({ color: 0x9aa09c, roughness: 0.75, emissive: 0x0c1010 }); const gilt = new THREE.MeshStandardMaterial({ color: 0xc89838, metalness: 0.6, roughness: 0.4, emissive: 0x1c1004 });
  const floors = STONES.map((_, i) => { const o = new THREE.Group(); const R = SIZE[i]!; const h = TALL[i]!; const body = new THREE.Mesh(merged([new THREE.CylinderGeometry(R * 0.82, R * 0.82, h * 0.6, 8).translate(0, h * 0.3, 0), new THREE.CylinderGeometry(R * 0.5, R * 1.16, h * 0.32, 8).translate(0, h * 0.72, 0), new THREE.CylinderGeometry(R * 0.7, R * 0.7, h * 0.16, 8).translate(0, h * 0.92, 0)]), rock); body.castShadow = true; o.add(body); const doors = new THREE.Mesh(merged(Array.from({ length: 4 }, (_, k) => { const g = new THREE.PlaneGeometry(R * 0.34, h * 0.36); g.translate(0, h * 0.3, R * 0.8); g.rotateY(k * Math.PI / 2 + Math.PI / 8); return g; })), gilt); o.add(doors); if (i === 4) { const g = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), gilt); g.position.y = h + 0.04; o.add(g); } scene.add(o); return o; });
  const rings = STONES.map((p, i) => mark(scene, new THREE.RingGeometry(0.62, 0.7, 46), 0xffd080, p, 0.04 + i * 0.0005)); const base = mark(scene, new THREE.RingGeometry(BASE_REACH - 0.1, BASE_REACH, 60), 0x80ffd0, BASE); const disc = mark(scene, new THREE.CircleGeometry(0.62, 44), 0x80ffd0, BASE, 0.03);

  const gate = new THREE.Mesh(loft([[0, 1.3, 0.2], [1.2, 1.25, 0.15], [2.2, 0.9, 0.1], [2.4, 0.3, 0.04]], { rows: 34, seg: 60, square: 5, fold: (q, y) => 0.03 * Math.sin(q * 11 + y * 8) }), b.mats.mud); gate.position.set(0, 0, 0.86); gate.visible = false; scene.add(gate);
  // Bong bóng và tia sáng từ mặt nước
  const bub = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshStandardMaterial({ color: 0xb8e8e8, roughness: 0.05, transparent: true, opacity: 0.45, emissive: 0x204848 }), 60); bub.frustumCulled = false; scene.add(bub); const M = new THREE.Matrix4(); const soft = tex.glow(); const ray = new THREE.MeshBasicMaterial({ color: 0x5aa8a0, transparent: true, opacity: soft ? 0.12 : 0.03, depthWrite: false, side: THREE.DoubleSide, ...(soft ? { map: soft } : {}) }); const rays = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 9), ray); m.position.set(-5 + i * 1.7, 3, 3.5 - (i % 3)); m.rotation.z = 0.2; scene.add(m); return m; });
  scene.add(new THREE.HemisphereLight(0xa8d8d4, 0x2a3a2c, 1.8)); const sun = new THREE.DirectionalLight(0xa0e0dc, 1.15); sun.position.set(-3, 12, 4); scene.add(sun);
  const lights = [b.light(0xffa050, 17, 11, 0, 1.2, -9.2), b.light(0x9ad8c0, 15, 13, 0, 2.7, -4.6), b.light(0xe8d898, 14, 9, 2.8, 2.2, 4.0), b.light(0x7accc8, 15, 11, -3.0, 2.8, 3.8)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'xe-chim', pos: { x: 2.7, z: 4.6 }, radius: 0.7, label: 'Chiếc xe dưới đáy sông' },
    { id: 'hom-mac', pos: { x: 1.6, z: 3.55 }, radius: 0.55, label: 'Hòm gỗ của Mặc đại sư' },
    { id: 'loi-hinh-tu', pos: { x: -3.7, z: 3.6 }, radius: 0.65, label: 'Sổ tay của Hình Tứ gia' },
    { id: 'hai-bim-toc', pos: { x: 4.9, z: -4.6 }, radius: 0.7, label: 'Hai cái nơ buộc tóc' },
    { id: 'tuong-bun', pos: { x: -4.9, z: -7.0 }, radius: 0.7, label: 'Những người nặn bằng bùn' },
    { id: 'con-chach', pos: { x: -3.4, z: -9.7 }, radius: 0.9, label: 'Vệt trơn trong vách', needsAmNhan: true },
    { id: 'lo-bun', pos: { x: 0, z: -9.3 }, radius: 0.65, label: 'Gõ vào cái lò bùn' },
    { id: 'kinh-kiem', pos: { x: -1.6, z: 3.9 }, radius: 0.6, label: 'Nói chuyện với Kinh Kiếm' },
    { id: 'nguoi-chong', pos: { x: 1.4, z: 5.7 }, radius: 0.6, label: 'Nói chuyện với người chồng' },
    { id: 'cua-ra', pos: { x: -0.4, z: 6.9 }, radius: 0.6, label: 'Ngoi lên bờ, về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let r: TowerRitual | null = null; let me: Vec2 = BASE; let face = 0; let built = false; let owned = false;
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0, z: 5.6 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -6.2, maxX: 6.2, minZ: -10.5, maxZ: 0.6 },
    door: { minX: -1.25, maxX: 1.25, minZ: 0.62, maxZ: 1.08 }, lair: { x: 0, z: -9.6 },
    enemySpawn: { x: 0, z: -8.4 }, fightStart: { x: 0, z: -1.0 },
    tower: { stones: STONES, base: BASE, from: { x: -1.8, z: -9.2 } },
    patrols: [],
    people: [
      { id: 'kinh-kiem', outfit: 'kinh-kiem', pos: { x: -2.2, z: 4.1 }, yaw: 1.3 },
      { id: 'nguoi-chong', outfit: 'nguoi-chong', pos: { x: 2.0, z: 5.9 }, yaw: -1.8 },
    ],
    theme: 'day-song', dust: 0xa8d8d0, warm: 0.05,
    intro: 'Nước đục khép lại trên đầu, vậy mà vẫn thở được: vảy rồng trong miệng mát lạnh. Dưới đáy có ánh đèn. Một chiếc xe buýt nằm nghiêng, và sau nó là một căn nhà không nên có ở đây.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'hom-mac') owned = true; },
    setDread(v) { dread = v; },
    setTower(q, at, yaw) { r = q; me = at; face = yaw; },
    setBroken() { r = null; built = true; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      floors.forEach((o, i) => { const s = r?.stones[i]; o.visible = !!r || built || (!owned && false); if (built || s?.set) { o.position.set(BASE.x, level(i), BASE.z); o.rotation.y = 0; } else if (r && s) { if (r.carry === i) { o.position.set(me.x + Math.sin(face) * 0.42, 0.95, me.z + Math.cos(face) * 0.42); o.rotation.y = face; } else o.position.set(s.at.x, 0.02, s.at.z); } const next = !!r && r.carry < 0 && r.count === i; rings[i]!.material.opacity = next ? 0.6 + 0.3 * Math.sin(t * 5) : 0; if (s) rings[i]!.position.set(s.at.x, 0.04, s.at.z); });
      base.material.opacity = r ? (r.carry >= 0 ? 0.65 + 0.3 * Math.sin(t * 6) : 0.3) : built ? 0.5 : 0; disc.material.opacity = r ? 0.18 : built ? 0.3 : 0;
      people.forEach((m, i) => { m.rotation.x = 0.1 * Math.max(0, Math.sin(t * (1.1 + i * 0.13) + i * 2)); m.position.y = built ? -0.02 - 1.8 * Math.min(1, Math.max(0, 0)) : 0; m.visible = !built; }); clay.emissive.setHex(0x0c0a06).multiplyScalar(1 + eye * 7);
      for (let i = 0; i < 60; i++) { const k = (t * (0.1 + (i % 5) * 0.02) + i * 0.618) % 1; M.makeScale(0.5 + (i % 4) * 0.4, 0.5 + (i % 4) * 0.4, 0.5 + (i % 4) * 0.4); M.setPosition(-6 + ((i * 7) % 25) * 0.5 + 0.1 * Math.sin(t * 2 + i), k * 4, -10 + ((i * 11) % 34) * 0.5); bub.setMatrixAt(i, M); } bub.instanceMatrix.needsUpdate = true; rays.forEach((m, i) => { m.position.x = -5 + i * 1.7 + 0.4 * Math.sin(t * 0.3 + i); });
      const hot = maw.material as THREE.MeshBasicMaterial; hot.color.setHex(0xff8a30).multiplyScalar(built ? 0.1 : 0.7 + 0.3 * Math.sin(t * 2.2));
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 0 ? (built ? 0.25 : 0.85 + 0.15 * Math.sin(t * 2.2)) : i === 2 ? (Math.sin(t * 13) > -0.92 ? 1 : 0.4) : 1) * (1 - 0.18 * dread);
    },
    dispose: () => { clay.dispose(); rock.dispose(); gilt.dispose(); soft?.dispose(); ray.dispose(); b.dispose(); },
  };
}
