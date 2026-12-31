import * as THREE from 'three';
import type { PeekRitual } from '../core/peekRitual';
import type { Vec2 } from '../core/types';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import { createHerd } from './swineFiends';
import * as tex from './textures';

const PIGS: Vec2[] = [-3, 0, 3].flatMap((x, i) => [{ x: x + 0.3, z: -3.4 + 0.2 * i }, { x: x - 0.3, z: -6.0 - 0.2 * i }, { x: x + 0.15, z: -8.7 + 0.15 * i }]);
const SIDE = 5.0;

const straw = () => tex.canvasTexture(1024, 1024, (g, w, h, rnd) => { g.fillStyle = '#5a5348'; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const x = rnd() * w; const y = rnd() * h; const r = 10 + rnd() ** 2 * 80; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, ['rgba(26,20,14,.45)', 'rgba(120,108,84,.3)', 'rgba(60,44,28,.4)'][Math.floor(rnd() * 3)]!); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 2600; i++) { const x = rnd() * w; const y = rnd() * h; const a = rnd() * 7; const l = 10 + rnd() * 26; g.strokeStyle = ['rgba(196,164,92,.5)', 'rgba(150,120,62,.55)', 'rgba(90,70,38,.5)'][Math.floor(rnd() * 3)]!; g.lineWidth = 1 + rnd() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
const block = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => { g.fillStyle = '#7e7a70'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { const v = 118 + rnd() * 26; g.fillStyle = `rgb(${v},${v * 0.97},${v * 0.9})`; g.fillRect(x * 128 + (y % 2) * 64 + 3, y * 64 + 3, 122, 58); } const c = g.createLinearGradient(0, h, 0, h * 0.45); c.addColorStop(0, 'rgba(40,28,14,.75)'); c.addColorStop(1, 'rgba(40,28,14,0)'); g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) { g.fillStyle = 'rgba(30,26,18,.2)'; g.fillRect(rnd() * w, 0, 3 + rnd() * 9, h * rnd()); } });

/** Trại heo giữa đêm: phòng trực đầu trại, dãy chuồng xây gạch, máng cám dài, bàn mổ cạnh cửa, chuồng con nái cuối dãy. */
export function createTraiHeo(): CaseWorld {
  const b = new WorldBuilder(); const { scene } = b;
  scene.background = new THREE.Color(0x100e0a); scene.fog = new THREE.FogExp2(0x1a1610, 0.03);
  { const m = straw(); if (m) { b.mats.dirt.map?.dispose(); b.mats.dirt.map = m; b.mats.dirt.color.setHex(0xffffff); } } { const m = block(); if (m) { b.mats.wallCold.map?.dispose(); b.mats.wallCold.map = m; b.mats.wallCold.color.setHex(0xffffff); } } b.mats.leaf.color.setHex(0x3c6a5a); b.mats.leaf.roughness = 0.5;
  b.block('dirt', 0, -0.12, -1.6, 14.4, 0.12, 19.6, { solid: false, tile: 5 });
  for (const s of [-1, 1]) { b.block('wallCold', s * 7.0, 0, -1.6, 0.24, 3.4, 19.4, { solid: false, tile: 1.8 }); b.walls.push({ minX: s * 6.75 - 0.35, maxX: s * 6.75 + 0.35, minZ: 0.6, maxZ: 8 }, { minX: s > 0 ? SIDE : -7, maxX: s > 0 ? 7 : -SIDE, minZ: -11.4, maxZ: 0.7 }); b.block('wallCold', s * 4.05, 0, 0.86, 5.6, 3.4, 0.24, { solid: false, tile: 1.8 }); b.walls.push({ minX: s > 0 ? 1.15 : -6.9, maxX: s > 0 ? 6.9 : -1.15, minZ: 0.66, maxZ: 1.06 }); }
  b.block('wallCold', 0, 2.5, 0.86, 2.6, 0.9, 0.24, { solid: false, tile: 1.8 });
  for (const [z, d] of [[-11.1, -1], [7.95, 1]] as const) { b.block('wallCold', 0, 0, z, 14.2, 3.4, 0.24, { solid: false, tile: 1.8 }); b.walls.push({ minX: -7, maxX: 7, minZ: z - 0.2, maxZ: z + (d < 0 ? 0.35 : 0.2) }); }
  // Mái tôn, kèo thép
  { const g = new THREE.PlaneGeometry(14.4, 19.6, 180, 1); const p = g.attributes.position!; for (let i = 0; i < p.count; i++) p.setZ(i, 0.04 * Math.sin(p.getX(i) * 22)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x4a4e50, roughness: 0.85, metalness: 0.1, side: THREE.DoubleSide })); m.rotation.x = Math.PI / 2; m.position.set(0, 3.75, -1.6); scene.add(m); } for (let i = 0; i < 6; i++) { const z = -10 + i * 3.4; b.block('steel', 0, 3.3, z, 14, 0.1, 0.09, { solid: false }); for (let k = 0; k < 8; k++) b.add('steel', taperTube([v3(-6.6 + k * 1.75, 3.35, z), v3(-5.75 + k * 1.75, 3.72, z), v3(-4.9 + k * 1.75, 3.35, z)], () => 0.02, 8, 5)); }

  // ----- Hai dãy chuồng hai bên: tường lửng, song sắt, heo thường nằm trong -----
  for (const s of [-1, 1]) { b.block('wallCold', s * (SIDE + 0.1), 0, -5.1, 0.2, 0.85, 11.6, { solid: false, tile: 1.8 }); b.block('steel', s * (SIDE + 0.1), 1.05, -5.1, 0.05, 0.05, 11.6, { solid: false }); for (let i = 0; i < 24; i++) b.cylinder('steel', s * (SIDE + 0.1), 0.85, -10.7 + i * 0.49, 0.012, 0.012, 0.22); for (let i = 0; i < 4; i++) { b.block('wallCold', s * 6.0, 0, -10.6 + i * 3.7, 1.9, 0.95, 0.16, { solid: false, tile: 1.8 }); } }
  const penned = createHerd(8); scene.add(penned.object); Array.from({ length: 8 }, (_, i) => penned.set(i, { x: (i % 2 ? 1 : -1) * 6.0, z: -8.9 + Math.floor(i / 2) * 2.9 }, i * 2.1, 0, 0, i < 6));
  // Máng cám giữa trại (thấp, bước qua được)
  for (const p of PIGS) { b.block('rock', p.x, 0, p.z + 0.78, 0.9, 0.14, 0.3, { solid: false }); b.block('thatch', p.x, 0.12, p.z + 0.78, 0.78, 0.03, 0.18, { solid: false }); }
  // Bàn mổ inox
  b.block('steel', -3.9, 0.78, -0.35, 1.7, 0.05, 0.75, { solid: false }); for (const [x, z] of [[-0.75, -0.3], [0.75, -0.3], [-0.75, 0.3], [0.75, 0.3]] as const) b.cylinder('steel', -3.9 + x, 0, -0.35 + z, 0.025, 0.025, 0.78); b.walls.push({ minX: -4.8, maxX: -3.0, minZ: -0.75, maxZ: 0.7, low: true }); for (const x of [-4.5, -4.2, -3.5, -3.25]) { const g = new THREE.TorusGeometry(0.1, 0.017, 8, 24); g.scale(1.3, 1, 0.8); g.rotateX(Math.PI / 2 - 0.2); g.translate(x, 0.85, -0.3 + 0.1 * Math.sin(x * 9)); b.add('thatch', g); } b.add('thatch', taperTube([v3(-4.2, 0.85, -0.3), v3(-3.9, 0.84, 0.0), v3(-3.6, 0.8, 0.04), v3(-3.5, 0.3, 0.08), v3(-3.3, 0.02, -0.1)], () => 0.016, 40, 6));
  for (let i = 0; i < 5; i++) { const x = -4.5 + i * 0.3; b.add('steel', taperTube([v3(x, 2.2, 0.66), v3(x, 2.05, 0.6), v3(x, 1.98, 0.52), v3(x, 2.04, 0.46)], () => 0.011, 16, 6)); } b.block('steel', -3.9, 2.18, 0.68, 1.7, 0.05, 0.04, { solid: false });
  // Chuồng con nái: ổ rơm, cửa gỗ
  { const g = merged(Array.from({ length: 260 }, (_, i) => { const a = i * 2.4; const r = 1.0 * Math.sqrt((i % 97) / 97); const q = new THREE.CylinderGeometry(0.006, 0.006, 0.4, 4); q.rotateZ(Math.PI / 2 + 0.2 * Math.sin(i)); q.rotateY(i * 1.7); q.translate(Math.sin(a) * r, 0.03 + 0.16 * (1 - r) + (i % 5) * 0.015, -10.1 + Math.cos(a) * r * 0.55); return q; })); b.add('thatch', g); } b.block('paper', 0.55, 0.12, -9.75, 0.12, 0.012, 0.08, { solid: false, rotY: 0.5 });
  const pen = new THREE.Group(); scene.add(pen); { const m = new THREE.Mesh(merged([...Array.from({ length: 7 }, (_, i) => { const g = new THREE.BoxGeometry(0.3, 1.2, 0.05); g.translate(-1.02 + i * 0.34, 0.68, 0); return g; }), ...[0.35, 1.05].map((y) => { const g = new THREE.BoxGeometry(2.4, 0.1, 0.07); g.translate(0, y, 0.05); return g; })]), b.mats.floorWood); m.castShadow = true; pen.add(m); pen.position.set(0, 0, -9.35); }

  // ----- Phòng trực: bàn, màn hình camera nhiễu, sổ, hộp bùa, ủng, áo mưa -----
  b.block('floorWood', -4.4, 0.74, 4.2, 1.9, 0.05, 0.8); for (const [x, z] of [[-0.85, -0.32], [0.85, -0.32], [-0.85, 0.32], [0.85, 0.32]] as const) b.block('steel', -4.4 + x, 0, 4.2 + z, 0.05, 0.74, 0.05, { solid: false }); b.block('black', -4.9, 0.8, 4.05, 0.62, 0.44, 0.07, { solid: false, rotY: 0.25 }); const snow = tex.staticFace(); const scr = b.plane(snow, -4.86, 1.03, 4.1, 0.55, 0.36, { rotY: 0.25, unlit: true, color: snow ? 0xc8d8d0 : 0x405048 }); b.block('paper', -4.15, 0.795, 4.25, 0.36, 0.03, 0.27, { solid: false, rotY: -0.2 }); b.block('redWood', -4.15, 0.79, 4.25, 0.38, 0.012, 0.29, { solid: false, rotY: -0.2 });
  const tin = new THREE.Group(); tin.position.set(-3.7, 0.79, 4.1); scene.add(tin); { const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.2), b.mats.steel); m.position.y = 0.05; tin.add(m); const c = tex.talisman(); const pm = new THREE.MeshStandardMaterial(c ? { map: c } : { color: 0xe0c040 }); for (let i = 0; i < 3; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.2), pm); q.rotation.set(-Math.PI / 2, 0, 0.2 * i - 0.2); q.position.set(-0.05 + i * 0.05, 0.105 + i * 0.003, 0); tin.add(q); } }
  for (let i = 0; i < 6; i++) { const x = 6.2; const z = 2.2 + i * 0.32; b.cylinder('leaf', x, 0, z, 0.06, 0.055, 0.34, false, 16); const g = new THREE.SphereGeometry(0.065, 14, 10); g.scale(1.7, 0.7, 0.95); g.translate(x - 0.07, 0.045, z); b.add('leaf', g); } for (let i = 0; i < 3; i++) { b.add('leaf', taperTube([v3(6.6, 1.85, 4.6 + i * 0.6), v3(6.56, 1.4, 4.6 + i * 0.6), v3(6.55, 0.8, 4.6 + i * 0.6)], (k) => 0.1 + 0.13 * k, 24, 16)); }
  for (let i = 0; i < 9; i++) { const g = new THREE.CapsuleGeometry(0.21, 0.42, 6, 18); g.rotateZ(Math.PI / 2); g.scale(1, 0.75, 1); g.rotateY(0.1 * Math.sin(i * 3)); g.translate(4.6 + (i % 3) * 0.05 + (Math.floor(i / 3) % 2) * 0.1, 0.16 + Math.floor(i / 3) * 0.3, 6.3 + (i % 3) * 0.45); b.add('cloth', g); } b.walls.push({ minX: 4.0, maxX: 5.2, minZ: 6.0, maxZ: 7.6, low: true });
  b.block('floorWood', 0.3, 0, 7.8, 1.8, 2.4, 0.08, { solid: false }); b.plane(tex.sign('TRẠI HEO CHU TÚ QUÂN', '#28402c', '#e8e0b0', 768, 120), 0.3, 2.7, 7.8, 2.4, 0.38, { rotY: Math.PI });
  const bulb = new THREE.MeshBasicMaterial({ color: 0xffd890 }); for (const [x, z] of [[-2.4, -3.6], [2.4, -3.6], [0, -8], [0, 3.6]] as const) { b.add('black', taperTube([v3(x, 3.7, z), v3(x, 3.3, z), v3(x, 2.95, z)], () => 0.008, 4, 5)); const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), bulb); m.position.set(x, 2.88, z); scene.add(m); const c = new THREE.ConeGeometry(0.2, 0.14, 24, 1, true); c.translate(x, 2.98, z); b.add('leaf', c); }

  const herd = createHerd(PIGS.length); scene.add(herd.object); const rings = PIGS.map((p) => mark(scene, new THREE.RingGeometry(0.75, 0.82, 44), 0xffe0a0, p));
  const gate = new THREE.Group(); { const m = new THREE.Mesh(merged([...Array.from({ length: 13 }, (_, i) => { const g = new THREE.CylinderGeometry(0.018, 0.018, 2.3, 8); g.translate(-1.14 + i * 0.19, 1.15, 0); return g; }), ...[0.1, 1.2, 2.25].map((y) => { const g = new THREE.BoxGeometry(2.4, 0.06, 0.05); g.translate(0, y, 0); return g; })]), b.mats.steel); gate.add(m); gate.position.set(0, 0, 0.86); gate.visible = false; scene.add(gate); }
  scene.add(new THREE.HemisphereLight(0xd8c8a8, 0x3a3020, 0.95)); const top = new THREE.DirectionalLight(0xffe8c8, 0.5); top.position.set(2, 9, 3); scene.add(top);
  const lights = [b.light(0xffc880, 13, 12, -2.4, 2.2, -3.6), b.light(0xffc880, 13, 12, 2.4, 2.2, -3.6), b.light(0xffb870, 14, 12, 0, 2.2, -8), b.light(0xffd8a0, 13, 12, 0, 2.2, 3.7), b.light(0x90c8b8, 4, 5, -4.4, 1.5, 4.8)].map((l) => ({ l, p: l.intensity }));
  b.interactables.push(
    { id: 'chu-tu-quan', pos: { x: 2.2, z: 5.0 }, radius: 0.6, label: 'Hỏi chuyện Chu Tú Quân' },
    { id: 'so-cong', pos: { x: -4.9, z: 5.05 }, radius: 0.55, label: 'Sổ chấm công trên bàn trực' },
    { id: 'hop-bua-trai', pos: { x: -3.5, z: 5.0 }, radius: 0.55, label: 'Hộp thiếc đựng bùa' },
    { id: 'do-su-phu-trai', pos: { x: 3.9, z: 2.6 }, radius: 0.6, label: 'Hỏi chuyện Đồ sư phụ' },
    { id: 'ban-mo', pos: { x: -3.6, z: -1.2 }, radius: 0.65, label: 'Dây trói trên bàn mổ' },
    { id: 'mat-trong-chuong', pos: { x: 1.9, z: -8.6 }, radius: 0.65, label: 'Ánh mắt cuối dãy chuồng', needsAmNhan: true },
    { id: 'chuong-nai', pos: { x: -0.4, z: -8.7 }, radius: 0.6, label: 'Đẩy cửa chuồng con nái' },
    { id: 'cua-ra', pos: { x: 0.3, z: 6.95 }, radius: 0.6, label: 'Ra khỏi trại, về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let shut = false; let r: PeekRitual | null = null; let done = false; const me = { x: 0, z: 0 };
  return {
    ...quiet, scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.3, z: 6.0 }, spawnYaw: Math.PI, lamps: [], arena: { minX: -SIDE, maxX: SIDE, minZ: -10.7, maxZ: 0.6 },
    door: { minX: -1.2, maxX: 1.2, minZ: 0.62, maxZ: 1.05 }, lair: { x: 0, z: -10 }, enemySpawn: { x: 0, z: -8.0 }, fightStart: { x: 0, z: -1.2 },
    peek: { pigs: PIGS }, patrols: [],
    people: [
      { id: 'chu-tu-quan', outfit: 'chu-tu-quan', pos: { x: 2.9, z: 5.2 }, yaw: -1.8 },
      { id: 'do-su-phu-trai', outfit: 'do-su-phu', pos: { x: 4.6, z: 2.3 }, yaw: -1.3 },
      { id: 'mat-ro', outfit: 'mat-ro', pos: { x: -6.0, z: 6.6 }, yaw: 2.2, extra: true, awake: true },
    ],
    theme: 'trai-heo', dust: 0xd8c090, warm: 0.4,
    intro: 'Trại heo nằm giữa đồng, bóng đèn vàng treo lủng lẳng. Heo ăn trong máng, tiếng nhai đều đều. Mỗi lần quay lưng lại thì tiếng nhai bớt đi một chút, như có con vừa ngừng ăn để nhìn.',
    setAmNhan(on) { eyeOn = on; }, setDoor(closed) { gate.visible = shut = closed; pen.visible = !closed; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'hop-bua-trai') tin.visible = false; },
    setDread(v) { dread = v; }, setPeek(q, at) { r = q; me.x = at.x; me.z = at.z; }, setBroken() { r = null; done = true; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      PIGS.forEach((p, i) => { const g = r?.pigs[i]; const show = !done && (!shut || !!r); if (!show || g?.fled) { herd.set(i, null, 0, 0, 0, false); rings[i]!.material.opacity = 0; return; } const up = g ? g.up : 0; const toMe = Math.atan2(me.x - p.x, me.z - p.z); herd.set(i, p, up > 0.05 ? toMe * up : 0.12 * Math.sin(i * 2.7), up, g?.sealed ? 1 : g?.seal ?? 0, false); rings[i]!.material.opacity = g && !g.sealed && Math.hypot(p.x - me.x, p.z - me.z) < 1.9 ? 0.45 + 0.3 * Math.sin(t * 7) + g.seal * 0.3 : 0; });
      herd.animate(dt); penned.animate(dt); pen.rotation.y = 0.02 * Math.sin(t * 0.8) * (1 + dread * 2); (scr.material as THREE.MeshBasicMaterial).color.setScalar(0.6 + 0.35 * Math.abs(Math.sin(t * 23)) * Math.sin(t * 3) ** 2);
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 4 ? 0.7 + 0.4 * Math.abs(Math.sin(t * 17)) : (Math.sin(t * (6 + i)) > 0.96 - 0.1 * dread ? 0.45 : 1) + (i === 2 ? eye * 0.25 : 0)) * (1 - 0.15 * dread);
    },
    dispose: () => { herd.dispose(); penned.dispose(); snow?.dispose(); bulb.dispose(); b.dispose(); },
  };
}
