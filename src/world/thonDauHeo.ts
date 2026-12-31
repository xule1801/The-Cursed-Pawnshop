import * as THREE from 'three';
import { HEX_LIGHT } from '../core/combat';
import type { KnockRitual } from '../core/knockRitual';
import type { Vec2 } from '../core/types';
import { canopy, oldTree } from './congVienTaySon';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import { createHerd, createWatchers } from './swineFiends';
import * as tex from './textures';

const LAMPS: Vec2[] = [{ x: -3.9, z: -1.7 }, { x: 3.9, z: -1.7 }, { x: -3.9, z: -8.4 }, { x: 3.9, z: -8.4 }];
const DOORS: Vec2[] = [{ x: 0, z: -0.2 }, { x: -5.7, z: -5.1 }, { x: 5.7, z: -5.1 }];

/** Thôn của Đồ sư phụ: ngoài là sân đất có miếu nhỏ, máng cám, chuồng nhà Hoàng Vĩ, gốc cây chôn xương; trong là gian nhà ba cửa, bốn ngọn đèn công đức. */
export function createThonDauHeo(): CaseWorld {
  const b = new WorldBuilder(); const { scene } = b;
  scene.background = new THREE.Color(0x121420); scene.fog = new THREE.FogExp2(0x1a1c26, 0.03); b.mats.leaf.color.setHex(0x4a5a34); b.mats.leaf.side = THREE.DoubleSide; b.mats.dirt.color.setHex(0xd8c8a8); b.mats.bark.color.setHex(0xb0a08c);
  b.block('dirt', 0, -0.14, -1, 46, 0.12, 48, { solid: false, tile: 5 }); b.block('floorWood', 0, -0.1, -5.1, 13, 0.1, 11.8, { solid: false, tile: 3 });
  for (const s of [-1, 1]) b.walls.push({ minX: s * 6.75 - 0.35, maxX: s * 6.75 + 0.35, minZ: -11.4, maxZ: 8.2 }, { minX: s > 0 ? 1.15 : -6.6, maxX: s > 0 ? 6.6 : -1.15, minZ: 0.66, maxZ: 1.06 }); b.walls.push({ minX: -6.9, maxX: 6.9, minZ: -11.4, maxZ: -10.65 }, { minX: -6.9, maxX: 6.9, minZ: 7.7, maxZ: 8.1, low: true });

  // ----- Gian nhà: vách đất, cột gỗ, hai cửa hông, cửa sổ sau -----
  const H = 3.1; const side = (s: number) => { b.block('mud', s * 6.55, 0, -8.35, 0.2, H, 4.7, { solid: false }); b.block('mud', s * 6.55, 0, -1.7, 0.2, H, 5.0, { solid: false }); b.block('mud', s * 6.55, 2.2, -5.1, 0.2, H - 2.2, 1.8, { solid: false }); for (const z of [-6.0, -4.2]) b.block('darkWood', s * 6.48, 0, z, 0.24, 2.25, 0.12, { solid: false }); b.block('darkWood', s * 6.48, 2.2, -5.1, 0.24, 0.12, 1.92, { solid: false }); }; side(-1); side(1);
  for (const s of [-1, 1]) { b.block('mud', s * 3.9, 0, 0.86, 5.4, H, 0.2, { solid: false }); b.block('darkWood', s * 1.2, 0, 0.86, 0.13, 2.3, 0.28, { solid: false }); b.block('mud', s * 4.1, 0, -10.85, 5.0, H, 0.2, { solid: false }); } b.block('mud', 0, 2.3, 0.86, 2.6, H - 2.3, 0.2, { solid: false }); b.block('mud', 0, 0, -10.85, 3.4, 1.0, 0.2, { solid: false }); b.block('mud', 0, 2.35, -10.85, 3.4, H - 2.35, 0.2, { solid: false });
  for (const x of [-6.3, -2.1, 2.1, 6.3]) for (const z of [-10.5, 0.55]) b.cylinder('darkWood', x, 0, z, 0.1, 0.11, H, false, 14); for (const z of [-9, -6.4, -3.8, -1.2]) b.add('darkWood', taperTube([v3(-6.5, H - 0.05, z), v3(0, H + 0.02, z), v3(6.5, H - 0.05, z)], () => 0.09, 4, 10));
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(13.4, 12), b.mats.thatch); m.rotation.x = Math.PI / 2; m.position.set(0, H + 0.12, -5); scene.add(m); for (const s of [-1, 1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 12.6), b.mats.thatch); q.rotation.set(-Math.PI / 2, s * 0.32, 0); q.position.set(s * 3.4, H + 1.25, -5); scene.add(q); } }
  // Khung cửa sổ, màn vải, bóng người đầu heo đứng ngoài
  for (const x of [-1.62, 0, 1.62]) b.block('darkWood', x, 1.0, -10.78, 0.08, 1.35, 0.12, { solid: false }); for (const y of [0.98, 1.65, 2.32]) b.block('darkWood', 0, y, -10.78, 3.3, 0.06, 0.12, { solid: false });
  const cloth = new THREE.MeshStandardMaterial({ color: 0x8a5a4a, roughness: 1, side: THREE.DoubleSide }); const curtains = [-1, 1].map((s) => { const g = new THREE.PlaneGeometry(1.6, 1.45, 40, 4); const p = g.attributes.position!; for (let i = 0; i < p.count; i++) p.setZ(i, 0.045 * Math.sin(p.getX(i) * 24)); g.computeVertexNormals(); g.translate(s * -0.8, 0, 0); const m = new THREE.Mesh(g, cloth); m.position.set(s * 1.65, 1.67, -10.62); m.castShadow = true; scene.add(m); return m; });
  const watch = createWatchers(3); watch.object.position.set(0, 0, -12.6); scene.add(watch.object);
  // Bàn thờ tổ nghề, bếp, giá dao trống, giường
  b.block('darkWood', -3.6, 0, -10.35, 1.7, 0.95, 0.5, { solid: false }); b.walls.push({ minX: -4.5, maxX: -2.7, minZ: -10.7, maxZ: -10.0 }); b.cylinder('brass', -3.6, 0.95, -10.3, 0.1, 0.08, 0.13, false, 24); for (const x of [-0.03, 0, 0.03]) b.cylinder('redWood', -3.6 + x, 1.05, -10.3, 0.004, 0.004, 0.26); b.block('redWood', -3.6, 1.0, -10.5, 0.24, 0.5, 0.04, { solid: false }); for (const x of [-4.2, -3.0]) { b.cylinder('ceramic', x, 0.95, -10.35, 0.07, 0.05, 0.2, false, 18); }
  b.block('mud', 3.7, 0, -10.2, 1.7, 0.8, 0.8, { solid: false }); b.walls.push({ minX: 2.8, maxX: 4.6, minZ: -10.7, maxZ: -9.75 }); { const g = new THREE.SphereGeometry(0.36, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); g.translate(3.7, 0.93, -10.2); b.add('black', g); const f = new THREE.TorusGeometry(0.36, 0.02, 8, 36); f.rotateX(Math.PI / 2); f.translate(3.7, 0.93, -10.2); b.add('steel', f); }
  // Bốn đèn công đức trên giá gỗ
  const flame = new THREE.MeshBasicMaterial({ color: 0xffd070 }); const lamps = LAMPS.map((p) => { b.cylinder('darkWood', p.x, 0, p.z, 0.035, 0.05, 1.05, false, 14); b.cylinder('darkWood', p.x, 0, p.z, 0.2, 0.22, 0.05, false, 20); b.cylinder('brass', p.x, 1.05, p.z, 0.13, 0.06, 0.09, false, 26); b.walls.push({ minX: p.x - 0.14, maxX: p.x + 0.14, minZ: p.z - 0.14, maxZ: p.z + 0.14, low: true }); const g = new THREE.SphereGeometry(0.035, 14, 10); g.scale(1, 2.1, 1); const f = new THREE.Mesh(g, flame); f.position.set(p.x, 1.22, p.z); scene.add(f); const pool = mark(scene, new THREE.CircleGeometry(HEX_LIGHT, 50), 0xffc860, p, 0.02); const ring = mark(scene, new THREE.RingGeometry(HEX_LIGHT - 0.06, HEX_LIGHT, 60), 0xffe0a0, p, 0.03); return { f, pool, ring }; });

  // ----- Ba cánh cửa nghi thức -----
  const leaf = (w: number) => { const o = new THREE.Group(); const m = new THREE.Mesh(merged([...Array.from({ length: 6 }, (_, i) => { const g = new THREE.BoxGeometry(w / 6 - 0.012, 2.2, 0.06); g.translate(-w / 2 + w / 12 + (i * w) / 6, 1.12, 0); return g; }), ...[0.4, 1.75].map((y) => { const g = new THREE.BoxGeometry(w - 0.1, 0.12, 0.05); g.translate(0, y, -0.05); return g; })]), b.mats.floorWood); m.castShadow = true; o.add(m); const bar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.13, 0.08), b.mats.redWood); bar.position.set(0, 1.1, -0.12); bar.visible = false; o.add(bar); scene.add(o); return { o, bar }; };
  const doors = [leaf(2.25), leaf(1.7), leaf(1.7)]; doors[0]!.o.position.set(0, 0, 0.86); doors[1]!.o.position.set(-6.5, 0, -5.1); doors[1]!.o.rotation.y = -Math.PI / 2; doors[2]!.o.position.set(6.5, 0, -5.1); doors[2]!.o.rotation.y = Math.PI / 2; doors[0]!.o.visible = false;
  const pads = DOORS.map((p) => mark(scene, new THREE.RingGeometry(0.62, 0.72, 44), 0xffe0a0, p)); const knocks = DOORS.map((p) => mark(scene, new THREE.RingGeometry(0.9, 1, 50), 0xffffff, p, 0.05));
  // Dấu đếm: mỗi tiếng gõ là một chấm sáng trên cánh cửa
  const dots = DOORS.map((p, i) => { const o = new THREE.Group(); o.position.set(i ? p.x * 1.08 : 0, 2.45, i ? p.z : 0.6); o.rotation.y = i === 0 ? Math.PI : i === 1 ? Math.PI / 2 : -Math.PI / 2; scene.add(o); return Array.from({ length: 4 }, (_, k) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.075, 26), new THREE.MeshBasicMaterial({ color: 0xffe8b0, side: THREE.DoubleSide })); m.position.x = (k - 1.5) * 0.24; m.visible = false; o.add(m); return m; }); });
  const lastHeard = [0, 0, 0]; const beat = [1, 1, 1];

  // ----- Sân ngoài: miếu, máng, chuồng Hoàng Vĩ, gốc cây -----
  b.block('stone', -1.9, 0, 7.25, 0.9, 0.5, 0.55, { solid: false }); b.block('redWood', -1.9, 0.5, 7.35, 0.75, 0.6, 0.35, { solid: false }); b.block('rock', -1.9, 1.1, 7.3, 1.0, 0.1, 0.65, { solid: false }); b.walls.push({ minX: -2.4, maxX: -1.4, minZ: 6.95, maxZ: 7.7, low: true }); const shrine = new THREE.Group(); shrine.position.set(-1.9, 0.5, 7.08); scene.add(shrine); { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.05, 0.08, 24), b.mats.brass); m.position.y = 0.04; shrine.add(m); const f = new THREE.Mesh(lamps[0]!.f.geometry, flame); f.position.y = 0.16; f.scale.setScalar(0.8); shrine.add(f); }
  b.block('floorWood', 4.1, 0.05, 2.2, 1.9, 0.08, 0.42, { solid: false }); for (const s of [-1, 1]) b.block('floorWood', 4.1, 0.05, 2.2 + s * 0.22, 1.95, 0.28, 0.05, { solid: false }); b.walls.push({ minX: 3.1, maxX: 5.1, minZ: 1.93, maxZ: 2.47, low: true });
  for (let i = 0; i < 10; i++) { b.cylinder('thatch', 3.9 + i * 0.29, 0, 4.7, 0.03, 0.035, 0.95); } for (let i = 0; i < 9; i++) b.cylinder('thatch', 3.75, 0, 4.7 + i * 0.32, 0.03, 0.035, 0.95); for (const y of [0.35, 0.75]) { b.block('thatch', 5.2, y, 4.7, 2.9, 0.05, 0.05, { solid: false }); b.block('thatch', 3.75, y, 6.0, 0.05, 0.05, 2.7, { solid: false }); } b.walls.push({ minX: 3.65, maxX: 6.6, minZ: 4.6, maxZ: 7.7, low: true });
  const thin = createHerd(2); scene.add(thin.object); thin.set(0, { x: 4.7, z: 5.6 }, -2.2, 0.55, 0, false); thin.set(1, { x: 5.7, z: 6.3 }, -2.5, 0.4, 0, false); thin.object.scale.set(1, 1, 1);
  const tips = [...oldTree(b, -5.4, 3.2, 5.4, 2.1, 1.1)]; b.walls.push({ minX: -5.85, maxX: -4.95, minZ: 2.75, maxZ: 3.65 }); for (let i = 0; i < 9; i++) tips.push(...oldTree(b, (i - 4) * 3.4, i % 2 ? -14.8 : 11.4, 4.8 + (i % 3) * 0.6, i * 1.9)); const leaves = canopy(scene, tips, 0x465a30, 36, 1.4);
  const bone = new THREE.MeshStandardMaterial({ color: 0xd8ccb0, roughness: 0.8, emissive: 0x201c14 }); const bones = new THREE.Mesh(merged([...Array.from({ length: 9 }, (_, i) => taperTube([v3(-0.32 + i * 0.08, 0.05, 0), v3(-0.34 + i * 0.08, 0.2, 0.14), v3(-0.3 + i * 0.08, 0.05, 0.3)], () => 0.011, 14, 6)), taperTube([v3(-0.45, 0.06, 0), v3(0, 0.09, 0), v3(0.42, 0.07, 0)], (k) => 0.02 + 0.006 * Math.sin(k * 50), 60, 7), (() => { const g = new THREE.SphereGeometry(0.1, 20, 14); g.scale(1.7, 0.8, 0.8); g.translate(0.6, 0.09, 0.05); return g; })(), ...Array.from({ length: 4 }, (_, i) => { const g = new THREE.SphereGeometry(0.045, 14, 10); g.scale(1.8, 0.7, 0.8); g.translate(-0.2 + i * 0.17, 0.035, 0.42 + 0.05 * (i % 2)); return g; })]), bone); bones.position.set(-4.5, 0, 4.0); bones.rotation.y = 0.7; scene.add(bones);
  for (let i = 0; i < 120; i++) { const s = i % 2 ? 1 : -1; const x = s * (5.6 + ((i * 37) % 90) / 90); const z = 1.4 + ((i * 53) % 62) / 10; if (s > 0 && z > 4.4) continue; const h = 0.14 + (i % 6) * 0.05; const g = new THREE.ConeGeometry(0.012, h, 4); g.rotateZ(((i % 7) - 3) * 0.1); g.translate(x, h / 2 - 0.02, z); b.add('leaf', g); }
  for (const s of [-1, 1]) { b.block('mud', s * 4.6, 0, 9.6, 4.8, 2.4, 2.6, { solid: false }); const g = new THREE.ConeGeometry(3.7, 1.5, 4); g.rotateY(Math.PI / 4); g.scale(1, 1, 0.7); g.translate(s * 4.6, 3.1, 9.6); b.add('thatch', g); }
  b.plane(tex.sign('NGƯỜI GÕ BA  QUỶ GÕ BỐN', '#e8d8a0', '#8a1410', 768, 200), 1.95, 1.55, 0.99, 0.9, 0.3); b.block('rock', 0, 0, 7.95, 3.2, 0.3, 0.3, { solid: false });

  scene.add(new THREE.HemisphereLight(0xb0b4d8, 0x3a3224, 1.15)); const moon = new THREE.DirectionalLight(0xc8d0ff, 1.2); moon.position.set(-4, 11, 7); scene.add(moon);
  const lights = [b.light(0xffc068, 12, 9, 0, 2.3, -2.1), b.light(0xffc068, 13, 9, -3.6, 1.9, -7.6), b.light(0xffc068, 13, 9, 3.6, 1.9, -7.6), b.light(0xffd090, 16, 11, -1.4, 2.4, 5.2), b.light(0x8898d8, 9, 9, 0, 2.4, -13.4)].map((l) => ({ l, p: l.intensity }));
  b.interactables.push(
    { id: 'den-mieu', pos: { x: -1.9, z: 6.5 }, radius: 0.6, label: 'Ngọn đèn trong miếu nhỏ' },
    { id: 'chuong-hoang-vi', pos: { x: 3.2, z: 5.8 }, radius: 0.65, label: 'Chuồng nhà Hoàng Vĩ' },
    { id: 'mang-cam', pos: { x: 4.1, z: 3.1 }, radius: 0.65, label: 'Cái máng cám sạch bóng' },
    { id: 'xuong-heo-rung', pos: { x: -4.0, z: 4.6 }, radius: 0.65, label: 'Đất mới bới dưới gốc cây', needsAmNhan: true },
    { id: 'giay-dan-cua', pos: { x: 1.9, z: 1.6 }, radius: 0.55, label: 'Tờ giấy dán cạnh cửa' },
    { id: 'do-dai-tau', pos: { x: -2.3, z: -3.6 }, radius: 0.65, label: 'Hỏi chuyện Đồ đại tẩu' },
    { id: 'cua-so-nha', pos: { x: 0, z: -9.6 }, radius: 0.65, label: 'Vén tấm màn cửa sổ' },
    { id: 'cua-ra', pos: { x: 0.4, z: 6.95 }, radius: 0.6, label: 'Ra đầu thôn, về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let shut = false; let r: KnockRitual | null = null; let done = false; let dark: number[] = [0, 0, 0, 0]; let hexed = false; let part = 0; const me = { x: 0, z: 0 };
  return {
    ...quiet, scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.2, z: 6.0 }, spawnYaw: Math.PI, lamps: [], arena: { minX: -6.2, maxX: 6.2, minZ: -10.4, maxZ: 0.6 },
    door: { minX: -1.2, maxX: 1.2, minZ: 0.62, maxZ: 1.05 }, lair: { x: 0, z: -10.2 }, enemySpawn: { x: 0, z: -7.6 }, fightStart: { x: 0, z: -1.2 },
    knock: { doors: DOORS }, posts: LAMPS, patrols: [],
    people: [
      { id: 'do-dai-tau', outfit: 'do-dai-tau', pos: { x: -3.0, z: -2.7 }, yaw: 1.7 },
      { id: 'do-su-phu', outfit: 'do-su-phu', pos: { x: 1.4, z: -2.9 }, yaw: 0.4, extra: true, awake: true },
      { id: 'ba-cu', outfit: 'ba-cu', pos: { x: 2.9, z: 1.5 }, yaw: 0.6, extra: true, awake: true },
    ],
    theme: 'thon-heo', dust: 0xc8c0d0, warm: 0.35,
    intro: 'Thôn không còn nuôi con heo nào mà mùi chuồng vẫn nồng. Nhà nào cũng cài cửa, bịt cửa sổ. Trong nhà Đồ sư phụ, ngọn đèn dầu cháy thẳng đứng, còn ngoài tấm màn có bóng ai đứng im, đầu to hơn vai.',
    setAmNhan(on) { eyeOn = on; }, setDoor(closed) { doors[0]!.o.visible = shut = closed; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'den-mieu') shrine.visible = false; },
    setDread(v) { dread = v; }, setPosts(q, on) { dark = q; hexed = on; }, setKnock(q, at) { r = q; me.x = at.x; me.z = at.z; if (!q) dark = [0, 0, 0, 0]; }, setBroken() { r = null; done = true; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6); part += ((shut ? 1 : 0.12 + 0.2 * dread + 0.3 * eye) - part) * Math.min(1, dt * 3); curtains.forEach((m, i) => { m.scale.x = 1 - part * 0.68 + 0.015 * Math.sin(t * 1.4 + i); }); watch.object.visible = !done && !shut; watch.animate(dt, dread, me);
      lamps.forEach((l, i) => { const lit = !(dark[i]! > 0); l.f.visible = lit; l.f.scale.y = 0.9 + 0.12 * Math.sin(t * 9 + i * 2); l.pool.material.opacity = lit ? (hexed ? 0.3 + 0.12 * Math.sin(t * 8) : 0.1) : 0; l.ring.material.opacity = lit && hexed ? 0.75 + 0.25 * Math.sin(t * 8) : 0; });
      const c = r?.call ?? null; DOORS.forEach((_, i) => { const on = c?.door === i; const n = on ? c!.heard : 0; if (n > lastHeard[i]!) beat[i] = 0; lastHeard[i] = n; beat[i] = Math.min(1, beat[i]! + dt * 2.6); const d = doors[i]!; const shake = (1 - beat[i]!) * 0.035 * Math.sin(t * 70); d.o.position.y = Math.abs(shake); if (i) d.o.position.x = (i === 1 ? -6.5 : 6.5) + shake; else d.o.position.z = 0.86 + shake; dots[i]!.forEach((m, k) => { m.visible = k < n; }); pads[i]!.material.opacity = r ? (on ? 0.6 + 0.3 * Math.sin(t * 8) : 0.1) : 0; knocks[i]!.scale.setScalar(0.4 + beat[i]! * 2.4); knocks[i]!.material.opacity = beat[i]! < 1 ? 0.6 * (1 - beat[i]!) : 0; });
      thin.animate(dt); bone.emissive.setHex(0x201c14).multiplyScalar(1 + eye * 4); leaves.mesh.rotation.z = 0.003 * Math.sin(t * 0.8);
      for (const [i, x] of lights.entries()) { const lit = i === 1 ? !(dark[2]! > 0) : i === 2 ? !(dark[3]! > 0) : i === 0 ? !(dark[0]! > 0 && dark[1]! > 0) : true; x.l.intensity = x.p * (lit ? 0.94 + 0.06 * Math.sin(t * 8 + i * 2) : 0.3) * (1 - 0.15 * dread); }
    },
    dispose: () => { leaves.dispose(); thin.dispose(); watch.dispose(); cloth.dispose(); flame.dispose(); bone.dispose(); b.dispose(); },
  };
}
