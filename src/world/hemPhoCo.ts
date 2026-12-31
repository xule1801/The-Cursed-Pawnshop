import * as THREE from 'three';
import type { WardRitual } from '../core/wardRitual';
import type { Vec2 } from '../core/types';
import { createDog } from './animals';
import { canopy, oldTree } from './congVienTaySon';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import { createHeadless } from './swineFiends';
import * as tex from './textures';

const BODY: Vec2 = { x: 0, z: -7.9 };
const POSTS: Vec2[] = [{ x: -2.8, z: -2.4 }, { x: 2.8, z: -2.7 }, { x: -3.1, z: -5.2 }, { x: 3.1, z: -5.5 }];

const paving = () => tex.canvasTexture(1024, 1024, (g, w, h, rnd) => { g.fillStyle = '#26282c'; g.fillRect(0, 0, w, h); const s = 128; for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) { const v = 74 + rnd() * 26; g.fillStyle = `rgb(${v},${v * 1.01},${v * 1.06})`; g.fillRect(x * s + (y % 2) * 64 + 3, y * s + 3, s - 6, s - 6); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '12,14,16' : '150,156,166'},.12)`; g.beginPath(); g.arc(x * s + (y % 2) * 64 + rnd() * s, y * s + rnd() * s, 2 + rnd() * 9, 0, 7); g.fill(); } } for (let i = 0; i < 16; i++) { const x = rnd() * w; const y = rnd() * h; const r = 40 + rnd() * 90; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, 'rgba(10,14,20,.5)'); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); } });

/** Hẻm phố đồ cổ nửa đêm: cửa ván đóng kín, lồng đèn đỏ, cây hòe già cuối hẻm, bốn cọc quấn gai bồ kết, người áo đen ngồi xếp bằng không có đầu. */
export function createHemPhoCo(): CaseWorld {
  const b = new WorldBuilder(); const { scene } = b;
  scene.background = new THREE.Color(0x0e1220); scene.fog = new THREE.FogExp2(0x141a2a, 0.03);
  { const m = paving(); if (m) { b.mats.stone.map?.dispose(); b.mats.stone.map = m; b.mats.stone.color.setHex(0xffffff); b.mats.stone.roughness = 0.55; } } b.mats.bark.color.setHex(0xb0a494);
  b.block('stone', 0, -0.12, -1.5, 14, 0.12, 22, { solid: false, tile: 4 });
  for (const s of [-1, 1]) b.walls.push({ minX: s * 5.6 - 0.3, maxX: s * 5.6 + 0.3, minZ: -11.4, maxZ: 8.2 }, { minX: s > 0 ? 1.15 : -5.4, maxX: s > 0 ? 5.4 : -1.15, minZ: 0.66, maxZ: 1.06, low: true }); b.walls.push({ minX: -5.9, maxX: 5.9, minZ: -11.4, maxZ: -10.65 }, { minX: -5.9, maxX: 5.9, minZ: 7.7, maxZ: 8.1 });

  // ----- Hai dãy tiệm: cửa ván, bục gỗ, mái ngói hiên, bảng hiệu -----
  const names = ['CỔ NGOẠN TRAI', 'BÚT MỰC HỒ KÝ', 'NGỌC KHÍ', 'TRANH CHỮ', 'ĐỒNG CỔ', 'SÁCH CŨ', 'TIỆM CẦM ĐỒ', 'TRẦM HƯƠNG']; const tile = (x0: number, x1: number, z: number, w: number) => { const g = merged(Array.from({ length: Math.round(w / 0.17) }, (_, i) => { const q = new THREE.CylinderGeometry(0.085, 0.085, Math.hypot(x1 - x0, 0.55), 8, 1, false, 0, Math.PI); q.rotateZ(Math.PI / 2 + Math.atan2(0.55, x1 - x0) * -1); q.translate((x0 + x1) / 2, 0, z - w / 2 + 0.085 + i * 0.17); return q; })); g.translate(0, 2.72, 0); b.add('rock', g); };
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const z = 5.6 - i * 4.6; const w = 4.4; const x = s * 5.75; b.block('wallWarm', s * 6.1, 0, z, 0.7, 5.2, w, { solid: false }); b.block('darkWood', x, 0, z, 0.12, 2.5, w - 0.5, { solid: false }); for (let k = 0; k < 9; k++) b.block(k % 3 ? 'floorWood' : 'redWood', s * 5.67, 0.12, z - 1.72 + k * 0.43, 0.06, 2.2, 0.4, { solid: false });
    b.block('darkWood', s * 5.55, 0, z, 0.35, 0.12, w - 0.3, { solid: false }); tile(s * 5.75, s * 4.65, z, w); b.block('darkWood', s * 4.72, 2.36, z, 0.08, 0.1, w, { solid: false }); for (const d of [-1.9, 1.9]) b.add('darkWood', taperTube([v3(s * 5.65, 1.9, z + d), v3(s * 5.2, 2.2, z + d), v3(s * 4.75, 2.4, z + d)], () => 0.04, 10, 7));
    b.block('redWood', s * 5.62, 3.3, z, 0.1, 1.25, 1.3, { solid: false }); for (const y of [3.45, 3.85, 4.25]) b.block('black', s * 5.55, y, z, 0.04, 0.03, 1.2, { solid: false }); b.plane(tex.sign(names[i + (s > 0 ? 4 : 0)]!, '#2a1208', '#d8a848', 512, 120), s * 5.5, 2.95, z, 1.9, 0.42, { rotY: -s * Math.PI / 2 });
  }
  b.block('wallCold', 0, 0, -11.15, 12, 4.6, 0.5, { solid: false }); for (let i = 0; i < 24; i++) { const g = new THREE.CylinderGeometry(0.11, 0.11, 0.8, 8, 1, false, 0, Math.PI); g.rotateX(Math.PI / 2); g.translate(-5.8 + i * 0.5, 4.62, -11.1); b.add('rock', g); }
  b.block('rock', 0, 0, 8.1, 12, 3.4, 0.3, { solid: false }); b.block('darkWood', 0.4, 0, 7.92, 1.8, 2.5, 0.1, { solid: false }); b.plane(tex.sign('TIỆM CẦM ĐỒ TÀ VẬT', '#1c0c06', '#e0b050', 768, 130), 0.4, 2.8, 7.84, 2.4, 0.42, { rotY: Math.PI });
  // Lồng đèn đỏ
  const silk = new THREE.MeshStandardMaterial({ color: 0xb02418, emissive: 0x9a2410, roughness: 0.6 }); const lamps: THREE.Group[] = []; for (const [x, z] of [[-5.1, 5.4], [5.1, 5.0], [-5.1, 0.9], [5.1, 0.7], [-5.1, -3.9], [5.1, -4.2], [-5.1, -8.2], [5.1, -8.6]] as const) { const o = new THREE.Group(); o.position.set(x, 2.32, z); const m = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 16), silk); m.scale.y = 0.85; m.position.y = -0.3; o.add(m); for (const y of [-0.13, -0.47]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 18), b.mats.brass); c.position.y = y; o.add(c); } const f = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.24, 8), silk); f.position.y = -0.62; o.add(f); scene.add(o); lamps.push(o); }

  // ----- Cây hòe và chỗ ngồi chờ -----
  const tips = oldTree(b, -4.0, -9.6, 6.4, 0.7, 1.35); const leaves = canopy(scene, tips, 0x3e5a34, 90, 1.2); b.walls.push({ minX: -5.9, maxX: -3.5, minZ: -11.4, maxZ: -9.1 });
  b.block('rock', -2.4, 0, -9.7, 1.0, 0.42, 0.5); { const g = new THREE.CylinderGeometry(0.15, 0.15, 0.06, 30); g.rotateX(1.2); g.translate(-2.45, 0.54, -9.62); b.add('brass', g); }
  // Bốn cọc gai: cọc tre buộc cành bồ kết, gai chìa ra mọi phía
  const thorn = (x: number, z: number) => { b.cylinder('thatch', x, 0, z, 0.045, 0.06, 1.85, false, 12); const parts: THREE.BufferGeometry[] = []; for (let k = 0; k < 3; k++) parts.push(taperTube(Array.from({ length: 16 }, (_, i) => v3(Math.sin(i * 0.8 + k * 2.1) * 0.13, 0.25 + i * 0.105, Math.cos(i * 0.8 + k * 2.1) * 0.13)), () => 0.014, 50, 6)); for (let i = 0; i < 84; i++) { const a = i * 2.4; const g = new THREE.ConeGeometry(0.009, 0.2 + (i % 4) * 0.045, 5); g.translate(0, 0.1, 0); g.rotateX(Math.PI / 2 - 0.35 + (i % 3) * 0.3); g.rotateY(a); g.translate(Math.sin(a) * 0.13, 0.28 + (i / 84) * 1.5, Math.cos(a) * 0.13); parts.push(g); } const g = merged(parts); g.translate(x, 0, z); b.add('bark', g); for (const y of [0.5, 1.2]) { const c = new THREE.TorusGeometry(0.075, 0.016, 7, 20); c.rotateX(Math.PI / 2); c.translate(x, y, z); b.add('redCloth', c); } b.walls.push({ minX: x - 0.2, maxX: x + 0.2, minZ: z - 0.2, maxZ: z + 0.2, low: true }); };
  for (const p of POSTS) thorn(p.x, p.z); const rings = POSTS.map((p) => mark(scene, new THREE.RingGeometry(0.72, 0.8, 50), 0xffc060, p));

  // ----- Lối vào: thúng gai, bàn sổ, góc chó nằm -----
  const basket = new THREE.Group(); basket.position.set(-1.9, 0, 6.7); scene.add(basket); { const m = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.02], [0.24, 0.02], [0.33, 0.3], [0.35, 0.31], [0.26, 0.04]].map(([r, y]) => new THREE.Vector2(r!, y!)), 36), b.mats.thatch); basket.add(m); const g = merged(Array.from({ length: 26 }, (_, i) => { const a = i * 2.4; const c = new THREE.ConeGeometry(0.012, 0.42, 5); c.rotateX(0.5 + (i % 3) * 0.3); c.rotateY(a); c.translate(Math.sin(a) * 0.1, 0.34, Math.cos(a) * 0.1); return c; })); basket.add(new THREE.Mesh(g, b.mats.bark)); }
  b.block('floorWood', 3.7, 0.74, 5.6, 1.1, 0.05, 0.7); for (const [x, z] of [[-0.45, -0.27], [0.45, -0.27], [-0.45, 0.27], [0.45, 0.27]] as const) b.block('floorWood', 3.7 + x, 0, 5.6 + z, 0.05, 0.74, 0.05, { solid: false }); b.block('paper', 3.62, 0.79, 5.6, 0.44, 0.05, 0.32, { solid: false, rotY: 0.2 }); b.block('redWood', 3.62, 0.775, 5.6, 0.47, 0.02, 0.35, { solid: false, rotY: 0.2 });
  const dog = createDog(); dog.object.position.set(-4.4, 0, 3.6); dog.object.rotation.y = 1.4; scene.add(dog.object); { const g = new THREE.CircleGeometry(0.75, 40); g.scale(1, 0.7, 1); g.rotateX(-Math.PI / 2); g.translate(-4.35, 0.012, 3.6); b.add('cloth', g); }
  b.plane(tex.clawMarks(), -5.42, 1.9, 3.1, 1.2, 1.2, { rotY: Math.PI / 2, transparent: true, opacity: 0.8 }); const wet = new THREE.MeshStandardMaterial({ color: 0x1a0c10, roughness: 0.12, transparent: true, opacity: 0.7, depthWrite: false }); { const g = taperTube([v3(-5.0, 0.0, 2.6), v3(-3.6, 0.0, 1.9), v3(-1.4, 0, 0.9), v3(0.4, 0, -1.8), v3(0.1, 0, -5.2)], (k) => 0.09 + 0.03 * Math.sin(k * 40), 90, 8); g.scale(1, 0.12, 1); const m = new THREE.Mesh(g, wet); m.position.y = 0.012; scene.add(m); }

  // ----- Người không đầu và nghi thức canh xác -----
  const corpse = createHeadless(); corpse.object.position.set(BODY.x, 0, BODY.z); scene.add(corpse.object); corpse.object.visible = false; const keep = mark(scene, new THREE.RingGeometry(1.62, 1.7, 80), 0xffd890, BODY); const beam = mark(scene, new THREE.PlaneGeometry(1, 1), 0xff3020, BODY); const wedge = mark(scene, new THREE.RingGeometry(1.1, 2.3, 30, 1, -0.4, 0.8), 0xff5030, BODY, 0.045);
  const shadow = b.plane(tex.canvasTexture(1024, 640, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(6,2,6,.95)'; g.beginPath(); g.moveTo(w / 2, 120); g.lineTo(w / 2 + 34, 60); g.lineTo(w / 2 + 52, 150); g.quadraticCurveTo(760, 60, 1000, 110); g.quadraticCurveTo(900, 220, 930, 330); g.quadraticCurveTo(820, 290, 780, 400); g.quadraticCurveTo(690, 330, 620, 440); g.lineTo(w / 2, 560); g.lineTo(404, 440); g.quadraticCurveTo(334, 330, 244, 400); g.quadraticCurveTo(204, 290, 94, 330); g.quadraticCurveTo(124, 220, 24, 110); g.quadraticCurveTo(264, 60, w / 2 - 52, 150); g.lineTo(w / 2 - 34, 60); g.closePath(); g.fill(); g.fillStyle = '#ff3020'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w / 2 + s * 24, 170, 11, 6, s * 0.4, 0, 7); g.fill(); } }, false), 0, 2.5, -10.85, 7.4, 4.0, { transparent: true, opacity: 0, unlit: true });
  const gate = new THREE.Group(); { for (const y of [0.35, 0.8, 1.25]) { const m = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.07), b.mats.floorWood); m.position.y = y; m.rotation.z = 0.03 * Math.sin(y * 9); gate.add(m); } for (const x of [-1.1, 0, 1.1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.1), b.mats.darkWood); m.position.set(x, 0.75, 0.05); gate.add(m); } gate.position.set(0, 0, 0.86); gate.visible = false; scene.add(gate); }
  for (const s of [-1, 1]) { b.block('darkWood', s * 3.3, 0, 0.86, 4.2, 0.12, 0.5, { solid: false }); for (let i = 0; i < 5; i++) { const x = s * (1.6 + i * 0.85); b.cylinder('ceramic', x, 0.12, 0.86, 0.2, 0.15, 0.4, false, 20); b.add('leaf', merged(Array.from({ length: 16 }, (_, k) => { const g = new THREE.ConeGeometry(0.016, 0.5 + (k % 4) * 0.08, 4); g.translate(0, 0.25, 0); g.rotateX(0.25 + (k % 3) * 0.2); g.rotateY(k * 2.4); g.translate(x, 0.5, 0.86); return g; }))); } } b.mats.leaf.color.setHex(0x4a6a40);

  scene.add(new THREE.HemisphereLight(0x98a8d0, 0x2c2a30, 1.25)); const moon = new THREE.DirectionalLight(0xb8c8ff, 1.3); moon.position.set(4, 11, 4); scene.add(moon);
  const lights = [b.light(0xff7848, 15, 9, -3.9, 2.1, -4.4), b.light(0xff7848, 15, 9, 3.9, 2.1, -4.0), b.light(0xc04858, 8, 9, 0, 2.6, -9.2), b.light(0xffa060, 17, 10, 3.6, 2.3, 4.6), b.light(0xffa060, 15, 10, -3.7, 2.3, 4.8)].map((l) => ({ l, p: l.intensity }));
  b.interactables.push(
    { id: 'bo-gai', pos: { x: -1.5, z: 6.1 }, radius: 0.6, label: 'Cái thúng gai bồ kết' },
    { id: 'so-nam-duong', pos: { x: 3.4, z: 4.8 }, radius: 0.6, label: 'Trang sổ của ông nội' },
    { id: 'dau-mong', pos: { x: -3.3, z: 3.2 }, radius: 0.65, label: 'Xem Tiểu Hắc' },
    { id: 'que-hoa-gac', pos: { x: 2.4, z: 2.6 }, radius: 0.6, label: 'Hỏi chuyện hai chị em nhà họ Miêu' },
    { id: 'coc-gai-hem', pos: { x: 2.0, z: -2.4 }, radius: 0.6, label: 'Cọc gai Hổ Tử dựng' },
    { id: 'cai-xac', pos: { x: 1.5, z: -7.0 }, radius: 0.65, label: 'Người ngồi ở cuối hẻm', needsAmNhan: true },
    { id: 'dong-ho-hem', pos: { x: -2.2, z: -8.6 }, radius: 0.6, label: 'Ngồi chờ giờ Tý dưới cây hòe' },
    { id: 'cua-ra', pos: { x: 0.4, z: 6.95 }, radius: 0.6, label: 'Vào tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let shut = false; let r: WardRitual | null = null; let gone = false;
  return {
    ...quiet, scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.4, z: 6.0 }, spawnYaw: Math.PI, lamps: [], arena: { minX: -5.2, maxX: 5.2, minZ: -10.4, maxZ: 0.6 },
    door: { minX: -1.2, maxX: 1.2, minZ: 0.62, maxZ: 1.05 }, lair: BODY, enemySpawn: { x: 0, z: -6.4 }, fightStart: { x: 0, z: -1.2 },
    ward: { body: BODY }, posts: POSTS, patrols: [],
    people: [
      { id: 'que-hoa-gac', outfit: 'mieu-que-hoa', pos: { x: 3.2, z: 2.5 }, yaw: -1.5 },
      { id: 'to-to', outfit: 'mieu-to-to', pos: { x: 3.9, z: 3.3 }, yaw: -2.0, extra: true, awake: true },
      { id: 'ho-tu', outfit: 'ho-tu', pos: { x: -2.7, z: 5.6 }, yaw: 1.9, extra: true, awake: true },
    ],
    theme: 'hem-khuya', dust: 0xb0a8d0, warm: 0.2,
    intro: 'Cả hẻm phố đồ cổ tắt đèn từ sớm, cửa sổ nhà nào cũng cài chặt. Chỉ còn lồng đèn đỏ đung đưa mà không có gió. Trên mái ngói có tiếng gì kéo lê, ướt và chậm, đi từ đầu hẻm tới cuối hẻm.',
    setAmNhan(on) { eyeOn = on; }, setDoor(closed) { gate.visible = shut = closed; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'bo-gai') basket.visible = false; },
    setDread(v) { dread = v; }, setWard(q) { r = q; }, setBroken() { r = null; gone = true; },
    /** dark: cọc nào cũng còn dùng được nên chỉ cần biết đang bị đuổi hay không. */
    setPosts(_dark, on) { rings.forEach((m, i) => { m.material.opacity = on ? 0.6 + 0.35 * Math.sin(t * 8 + i) : shut ? 0.14 : 0; }); },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6); corpse.object.visible = !gone && (shut || eye > 0.15); corpse.animate(dt, r ? 1 : 0); (shadow.material as THREE.MeshBasicMaterial).opacity = gone ? 0 : Math.max(eye * 0.8, shut ? 0.35 + 0.1 * Math.sin(t) : 0) * (1 - 0.06 * Math.sin(t * 7));
      keep.material.opacity = r ? 0.4 : 0; const d = r?.dive ?? null; beam.visible = wedge.visible = !!d; if (r && d) { const a = Math.atan2(r.pos.x - BODY.x, r.pos.z - BODY.z); const len = 5.6; beam.rotation.set(-Math.PI / 2, 0, a); beam.scale.set(0.8, len, 1); beam.position.set(BODY.x + Math.sin(a) * len / 2, 0.035, BODY.z + Math.cos(a) * len / 2); beam.material.opacity = 0.24 + 0.14 * Math.sin(t * 16); wedge.rotation.set(-Math.PI / 2, 0, a - Math.PI / 2); wedge.material.opacity = 0.5 + 0.3 * Math.sin(t * 16); }
      dog.animate(dt, 'held'); lamps.forEach((o, i) => { o.rotation.z = 0.08 * Math.sin(t * 1.1 + i) * (1 + dread); o.rotation.x = 0.05 * Math.sin(t * 0.8 + i * 2); }); silk.emissiveIntensity = 0.9 + 0.1 * Math.sin(t * 5); leaves.mesh.rotation.z = 0.003 * Math.sin(t * 0.8);
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 2 ? (shut ? 1.3 : 0.6 + eye) : 0.94 + 0.06 * Math.sin(t * 7 + i * 2)) * (1 - 0.15 * dread);
    },
    dispose: () => { leaves.dispose(); silk.dispose(); wet.dispose(); dog.dispose(); corpse.dispose(); b.dispose(); },
  };
}
