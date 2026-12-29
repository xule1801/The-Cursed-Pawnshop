import * as THREE from 'three';
import type { TrailRitual } from '../core/trailRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

const EYES: Vec2[] = [{ x: -3.8, z: -2.4 }, { x: 3.8, z: -2.4 }, { x: 4, z: -7.6 }, { x: 0, z: -5 }, { x: -4, z: -7.6 }];

const slab = () => tex.canvasTexture(1024, 1024, (g, w, h, rnd) => {
  g.fillStyle = '#6a6462'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) { const x = rnd() * w; const y = rnd() * h; const r = 4 + rnd() ** 2 * 90; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, ['rgba(38,34,34,.3)', 'rgba(140,134,130,.22)', 'rgba(96,22,20,.3)'][Math.floor(rnd() * 3)]!); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.strokeStyle = 'rgba(24,18,18,.6)'; for (let i = 0; i < 22; i++) { let x = rnd() * w; let y = rnd() * h; g.lineWidth = 1 + rnd() * 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += rnd() * 90 - 45; y += rnd() * 90 - 45; g.lineTo(x, y); } g.stroke(); }
});
/** Vết máu loang quanh ao, có rãnh tỏa ra năm phía. */
const stain = () => tex.canvasTexture(1024, 1024, (g, w) => {
  g.clearRect(0, 0, w, w); const at = (p: Vec2) => [w / 2 + (p.x / 12) * w, w / 2 + ((p.z + 5) / 12) * w] as const; g.lineCap = 'round';
  const c = g.createRadialGradient(w / 2, w / 2, 40, w / 2, w / 2, 170); c.addColorStop(0, 'rgba(120,6,10,.95)'); c.addColorStop(0.75, 'rgba(90,6,10,.85)'); c.addColorStop(1, 'rgba(60,4,6,0)'); g.fillStyle = c; g.fillRect(0, 0, w, w);
  for (const e of EYES) { const [x, y] = at(e); for (const [l, s] of [[34, 'rgba(50,4,6,.55)'], [17, 'rgba(130,10,12,.9)'], [5, 'rgba(230,50,40,.7)']] as const) { g.strokeStyle = s; g.lineWidth = l; g.beginPath(); g.moveTo(w / 2, w / 2); g.quadraticCurveTo((w / 2 + x) / 2 + (y - w / 2) * 0.16, (w / 2 + y) / 2 - (x - w / 2) * 0.16, x, y); g.stroke(); } }
}, false);

/** Sân thượng tòa nhà bỏ dở: khu vật liệu phía trước, phía sau là sàn trận máu với năm chậu đồng chôn ngập miệng. */
export function createHuyetTri(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x120a12); scene.fog = new THREE.FogExp2(0x24101a, 0.02);
  { const m = slab(); if (m) { b.mats.stone.map?.dispose(); b.mats.stone.map = m; b.mats.stone.color.setHex(0xffffff); } } b.mats.steel.color.setHex(0x8a5a3a);
  b.block('stone', 0, -0.4, -1.3, 14.6, 0.4, 19.4, { solid: false, tile: 6 });
  const city = tex.cityNight(); for (const [x, z, y] of [[0, -40, 0], [-40, -2, Math.PI / 2], [40, -2, -Math.PI / 2], [0, 38, Math.PI]] as const) b.plane(city, x, -1, z, 84, 26, { rotY: y, unlit: true, color: 0x9a7a8a });
  { const g = new THREE.CircleGeometry(3.2, 48); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xd8503a, fog: false })); m.position.set(-12, 17, -38); scene.add(m); }

  // ----- Lan can, cột chờ cốt thép, dây an toàn -----
  for (const s of [-1, 1]) b.block('stone', s * 6.55, 0, -1.3, 0.3, 0.95, 19, { solid: true, low: true, tile: 3 }); b.block('stone', 0, 0, -10.75, 13.4, 0.95, 0.3, { solid: true, low: true, tile: 3 }); b.block('stone', 0, 0, 7.9, 13.4, 0.95, 0.3, { solid: true, low: true, tile: 3 });
  const rebar: THREE.BufferGeometry[] = []; for (const [x, z] of [[-6.0, -10.2], [6.0, -10.2], [-6.0, -4.9], [6.0, -4.9], [-6.0, 0.8], [6.0, 0.8]] as const) { b.block('stone', x, 0, z, 0.5, 2.1, 0.5, { solid: true, tile: 2 }); for (let i = 0; i < 8; i++) { const a = i * 0.785; rebar.push(taperTube([v3(x + Math.sin(a) * 0.17, 2.05, z + Math.cos(a) * 0.17), v3(x + Math.sin(a) * 0.18, 2.6, z + Math.cos(a) * 0.18), v3(x + Math.sin(a) * (0.22 + (i % 3) * 0.05), 3.0 + (i % 3) * 0.12, z + Math.cos(a) * (0.22 + (i % 3) * 0.05))], () => 0.011, 8, 5)); } } for (const g of rebar) b.add('steel', g);
  for (const s of [-1, 1]) b.block('stone', s * 3.7, 0, 0.8, 4.2, 1.0, 0.24, { solid: true, low: true, tile: 3 });
  for (const y of [1.3, 1.65]) for (const s of [-1, 1]) b.add('redCloth', taperTube([v3(s * 6.0, y, 0.8), v3(s * 6.05, y - 0.12, -2), v3(s * 6.0, y, -4.9), v3(s * 6.05, y - 0.12, -7.6), v3(s * 6.0, y, -10.2)], () => 0.012, 40, 5));

  // ----- Trận máu -----
  const map = stain(); const flow = b.plane(map, 0, 0.012, -5, 12, 12, { rotX: -Math.PI / 2, transparent: true }); const fm = flow.material as THREE.MeshStandardMaterial; fm.roughness = 0.4; fm.emissive.setHex(0x3a0204); fm.color.setHex(map ? 0xffffff : 0x5a0a0c);
  const bronze = new THREE.MeshStandardMaterial({ color: 0x6a5430, metalness: 0.7, roughness: 0.42, emissive: 0x0c0804 }); const blood = new THREE.MeshStandardMaterial({ color: 0x9a080c, roughness: 0.06, emissive: 0x5a0406 });
  const eyes = EYES.map((p) => {
    const o = new THREE.Group(); o.position.set(p.x, 0, p.z); scene.add(o); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.055, 12, 60), bronze); rim.rotation.x = Math.PI / 2; rim.position.y = 0.025; rim.receiveShadow = true; o.add(rim);
    const teeth = new THREE.Mesh(merged(Array.from({ length: 12 }, (_, i) => { const g = new THREE.SphereGeometry(0.036, 10, 8); g.translate(Math.sin(i * 0.5236) * 0.73, 0.02, Math.cos(i * 0.5236) * 0.73); return g; })), bronze); o.add(teeth);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(0.62, 44), blood.clone()); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.022; o.add(pool);
    const lids = [-1, 1].map((s) => { const g = new THREE.CylinderGeometry(0.61, 0.61, 0.03, 36, 1, false, s > 0 ? 0 : Math.PI, Math.PI); const l = new THREE.Mesh(g, bronze); l.position.y = 0.042; o.add(l); const n = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 20), bronze); n.position.set(s * 0.28, 0.06, 0); n.rotation.x = Math.PI / 2; l.add(n); n.position.y = 0.02; return { l, s }; });
    const ring = mark(scene, new THREE.RingGeometry(0.82, 0.92, 56), 0xff5040, p, 0.04); const crack = new THREE.Mesh(merged(Array.from({ length: 9 }, (_, i) => { const a = i * 0.7; const g = new THREE.BoxGeometry(0.025, 0.006, 0.7 + (i % 3) * 0.25); g.translate(0, 0.05, 0.42); g.rotateY(a); return g; })), b.mats.black); crack.visible = false; o.add(crack);
    return { o, pool, lids, ring, crack };
  });
  const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 14, 10), blood, 26); bubbles.frustumCulled = false; scene.add(bubbles);

  // ----- Bậc đứng của trưởng lão, áo đen trên cột gỗ -----
  b.cylinder('stone', 0, 0, -9.75, 0.95, 1.05, 0.14, false, 40); const coat = new THREE.Group(); coat.position.set(2.1, 0, -9.7); scene.add(coat); { const pole = new THREE.Mesh(merged([(() => { const g = new THREE.CylinderGeometry(0.035, 0.045, 1.95, 10); g.translate(0, 0.98, 0); return g; })(), (() => { const g = new THREE.CylinderGeometry(0.025, 0.025, 1.0, 8); g.rotateZ(Math.PI / 2); g.translate(0, 1.55, 0); return g; })()]), b.mats.darkWood); const robe = new THREE.Mesh(loft([[0.35, 0.36, 0.14], [0.8, 0.29, 0.12], [1.2, 0.25, 0.11], [1.45, 0.3, 0.1], [1.56, 0.24, 0.07], [1.62, 0.1, 0.06]], { rows: 60, seg: 70, fold: (q, y) => 0.022 * Math.sin(q * 8 + y * 3) * Math.max(0.1, 1.4 - y) }), new THREE.MeshStandardMaterial({ color: 0x17131a, roughness: 0.95, side: THREE.DoubleSide })); robe.castShadow = true; coat.add(pole, robe); }

  // ----- Khu vật liệu phía trước -----
  for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) { const g = loft([[-0.36, 0.2, 0.07], [0, 0.23, 0.095], [0.36, 0.2, 0.07]], { rows: 18, seg: 26, square: 3, fold: (q, y) => 0.008 * Math.sin(q * 5 + y * 20 + i) }); g.rotateX(Math.PI / 2); g.rotateY(Math.PI / 2 + (r % 2) * 0.12); g.translate(-5.5 + (r % 2) * 0.08, 0.09 + r * 0.16, 5.2 + i * 0.48); b.add('white', g); } b.walls.push({ minX: -5.95, maxX: -5.05, minZ: 4.9, maxZ: 6.5, low: true });
  { // Giàn giáo và thùng gỗ
    for (const x of [3.7, 5.7]) for (const z of [1.6, 2.7]) b.cylinder('steel', x, 0, z, 0.03, 0.03, 2.7, false, 8); for (const y of [1.25, 2.4]) { b.block('floorWood', 4.7, y, 2.15, 2.3, 0.05, 1.0, { solid: false }); for (const z of [1.6, 2.7]) { const g = new THREE.CylinderGeometry(0.024, 0.024, 2.2, 8); g.rotateZ(Math.PI / 2); g.translate(4.7, y - 0.05, z); b.add('steel', g); } } for (const z of [1.6, 2.7]) b.add('steel', taperTube([v3(3.7, 0.1, z), v3(4.7, 0.65, z), v3(5.7, 1.2, z)], () => 0.02, 6, 6)); b.walls.push({ minX: 3.6, maxX: 5.85, minZ: 1.5, maxZ: 2.8, low: true });
    b.block('floorWood', 3.0, 0, 3.7, 0.75, 0.5, 0.55, { solid: true, low: true });
  }
  const lotus = new THREE.Group(); lotus.position.set(3.0, 0.52, 3.7); scene.add(lotus); { const cloth = new THREE.Mesh(loft([[0, 0.26, 0.2], [0.03, 0.2, 0.15], [0.04, 0.02, 0.02]], { rows: 8, seg: 50, fold: (q) => 0.025 * Math.sin(q * 6) }), new THREE.MeshStandardMaterial({ color: 0xc89a30, roughness: 0.9 })); const wood = new THREE.MeshStandardMaterial({ color: 0x9a8a78, roughness: 0.6, emissive: 0x100c0a, side: THREE.DoubleSide }); const list: THREE.BufferGeometry[] = []; for (const [n, r, tilt] of [[8, 0.085, 0.95], [7, 0.06, 0.55], [5, 0.03, 0.2]] as const) for (let i = 0; i < n; i++) { const g = new THREE.SphereGeometry(0.06, 14, 10); g.scale(0.55, 1.15, 0.2); g.translate(0, 0.055, 0); g.rotateX(tilt); g.translate(0, 0.035, r); g.rotateY((i / n) * Math.PI * 2 + n); list.push(g); } const m = new THREE.Mesh(merged(list), wood); m.castShadow = true; lotus.add(cloth, m); }
  // Thùng phuy lật, thư đen trên tấm ván, khăn tay rách
  b.cylinder('steel', -2.6, 0, 6.6, 0.3, 0.3, 0.85, true, 24); { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.19), new THREE.MeshStandardMaterial({ color: 0x0e0c10, roughness: 0.5, emissive: 0x0a0204 })); m.position.set(-2.6, 0.862, 6.55); m.rotation.y = 0.4; scene.add(m); const s = new THREE.Mesh(new THREE.CircleGeometry(0.03, 20), new THREE.MeshStandardMaterial({ color: 0xb01818, roughness: 0.3, emissive: 0x3a0404 })); s.rotation.x = -Math.PI / 2; s.position.set(-2.6, 0.87, 6.55); scene.add(s); }
  b.block('floorWood', 2.9, 0, 6.5, 1.3, 0.42, 0.5, { solid: true, low: true }); { const g = loft([[0, 0.17, 0.12], [0.02, 0.15, 0.1], [0.03, 0.01, 0.01]], { rows: 8, seg: 40, fold: (q) => 0.02 * Math.sin(q * 5) }); g.translate(2.9, 0.42, 6.45); b.add('redCloth', g); }
  { const g = new THREE.CircleGeometry(1.05, 40); g.rotateX(-Math.PI / 2); g.scale(1.3, 1, 0.8); g.translate(-3.9, 0.012, 2.6); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x6a1c18, roughness: 0.35, emissive: 0x140202 })); scene.add(m); const s = new THREE.BoxGeometry(0.28, 0.03, 0.34); s.rotateY(0.6); s.translate(-3.5, 0.04, 2.4); b.add('steel', s); b.add('darkWood', taperTube([v3(-3.6, 0.05, 2.55), v3(-4.1, 0.09, 3.0), v3(-4.7, 0.06, 3.5)], () => 0.017, 10, 7)); }

  const gate = new THREE.Mesh(merged(Array.from({ length: 9 }, (_, i) => taperTube([v3(-1.5 + i * 0.04, 0.2 + i * 0.22, 0), v3(0, 0.1 + i * 0.24 + Math.sin(i) * 0.1, 0.05), v3(1.5, 0.25 + i * 0.2, 0)], () => 0.012, 12, 5))), new THREE.MeshBasicMaterial({ color: 0xd01818 })); gate.position.set(0, 0, 0.8); gate.visible = false; scene.add(gate);
  scene.add(new THREE.HemisphereLight(0xb8a0b8, 0x40201c, 1.55)); const moon = new THREE.DirectionalLight(0xff9a80, 1.25); moon.position.set(-6, 12, -8); scene.add(moon);
  const lights = [b.light(0xff5a40, 11, 12, 0, 3.4, -7.4), b.light(0xffb890, 17, 14, 0, 4.0, -1.6), b.light(0xffd8a0, 13, 11, 0.6, 3.6, 4.4), b.light(0xffb888, 11, 9, -4.2, 2.6, 3.6)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'thu-den', pos: { x: -2.0, z: 6.0 }, radius: 0.65, label: 'Phong thư đen' },
    { id: 'hang-xom', pos: { x: 2.8, z: 5.7 }, radius: 0.65, label: 'Mảnh tay áo thêu sen đỏ' },
    { id: 'xi-mang', pos: { x: -3.3, z: 3.2 }, radius: 0.7, label: 'Mẻ xi măng đỏ' },
    { id: 'thung-go', pos: { x: 2.35, z: 3.4 }, radius: 0.5, label: 'Tịnh Tâm Liên trong thùng gỗ' },
    { id: 'nam-chau', pos: { x: -2.9, z: -2.5 }, radius: 0.75, label: 'Năm chậu đồng tự mở tự đóng' },
    { id: 'ao-den', pos: { x: 2.0, z: -8.8 }, radius: 0.8, label: 'Tấm áo đen trên cột', needsAmNhan: true },
    { id: 'ao-huyet', pos: { x: 0, z: -3.7 }, radius: 0.65, label: 'Thả phong thư xuống ao máu' },
    { id: 'lam-thi-thi', pos: { x: 1.4, z: 4.7 }, radius: 0.55, label: 'Nói chuyện với Lâm Thi Thi' },
    { id: 'tu-bac', pos: { x: -4.4, z: 4.5 }, radius: 0.55, label: 'Nói chuyện với Từ Bắc' },
    { id: 'ho-tu', pos: { x: -1.3, z: 2.4 }, radius: 0.6, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 0.4, z: 6.9 }, radius: 0.65, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let r: TrailRitual | null = null; let broken = false; let fighting = false; const o3 = new THREE.Object3D(); let sink = 1;
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.4, z: 5.8 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -6.1, maxX: 6.1, minZ: -10.4, maxZ: 0.55 },
    door: { minX: -1.6, maxX: 1.6, minZ: 0.62, maxZ: 0.95 }, lair: { x: 0, z: -6.5 },
    enemySpawn: { x: 0, z: -8.2 }, fightStart: { x: 0, z: -1.0 },
    trail: { eyes: EYES },
    patrols: [],
    people: [
      { id: 'lam-thi-thi', outfit: 'lam-thi-thi', pos: { x: 1.6, z: 5.3 }, yaw: -2.6 },
      { id: 'tu-bac', outfit: 'tu-bac', pos: { x: -4.8, z: 3.95 }, yaw: 0.6 },
      { id: 'ho-tu', outfit: 'ho-tu', pos: { x: -1.8, z: 1.85 }, yaw: 0.6 },
    ],
    theme: 'san-thuong', dust: 0xd87a70, warm: 0.5,
    intro: 'Tầng thượng đổ bê tông nửa chừng rồi bỏ. Đèn thành phố ở dưới xa, trên này chỉ có gió. Sàn dưới chân mềm hơn bê tông, và ấm.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; if (closed) { fighting = true; coat.visible = false; } },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'thung-go') lotus.visible = false; },
    setDread(v) { dread = v; },
    setTrail(q) { r = q; },
    setBroken() { r = null; broken = true; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6); if (broken) sink = Math.max(0, sink - dt * 0.6); if (!fighting) { coat.position.y = eye * 0.14; coat.rotation.y = Math.sin(t * 0.7) * (0.06 + eye * 0.3); }
      eyes.forEach((e, i) => { const q = r?.eyes[i]; const gone = broken || !!q?.broken; const open = gone ? 1 : r ? r.open(i) : 0.5 + 0.5 * Math.sin(t * 1.2 + i * 1.3); for (const { l, s } of e.lids) { l.visible = !gone; l.position.x = s * open * 0.55; l.scale.x = 1 - open * 0.55; } const m = e.pool.material as THREE.MeshStandardMaterial; m.emissive.setHex(gone ? 0x000000 : 0xa01008).multiplyScalar(gone ? 0 : 0.35 + open * 0.9); m.color.setHex(gone ? 0x1a1414 : 0x9a080c); e.crack.visible = gone; e.ring.material.opacity = q && !gone ? 0.2 + open * 0.7 : 0; e.ring.material.color.setHex(open > 0.3 ? 0x60ff90 : 0xff5040); });
      fm.emissive.setHex(0x3a0204).multiplyScalar((0.8 + 0.4 * Math.sin(t * 1.7) + eye) * sink); fm.opacity = 0.25 + 0.75 * sink;
      for (let i = 0; i < 26; i++) { const k = (t * 0.5 + i * 0.137) % 1; const a = i * 2.4; const d = 1.35 * Math.sqrt((i % 13) / 13); o3.position.set(Math.sin(a) * d, 0.01 + k * 0.05, -5 + Math.cos(a) * d); o3.scale.setScalar(sink * Math.sin(k * Math.PI) * (0.6 + (i % 3) * 0.35)); if (o3.scale.x < 0.001) o3.scale.setScalar(0.001); o3.updateMatrix(); bubbles.setMatrixAt(i, o3.matrix); } bubbles.instanceMatrix.needsUpdate = true;
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 0 ? (0.85 + 0.2 * Math.sin(t * 1.7)) * (0.35 + 0.65 * sink) : 1) * (1 - 0.18 * dread);
    },
    dispose: () => { bronze.dispose(); blood.dispose(); b.dispose(); },
  };
}
