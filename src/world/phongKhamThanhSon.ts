import * as THREE from 'three';
import { PAIR_REACH, type PairRitual } from '../core/pairRitual';
import type { Vec2 } from '../core/types';
import { canopy, oldTree } from './congVienTaySon';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';
import { createHound } from './wardFiends';
import { bounds, doubleDoor, poster, shell, waitingChairs, wardBed } from './wardKit';

const BODY: Vec2 = { x: 0, z: -6.2 };

/** Phòng khám bệnh viện Thanh Sơn: ngoài là sân cỏ dại trước mặt tiền bịt ván, trong là sảnh khám bụi phủ, xe thuốc nằm chình ình giữa lối. */
export function createPhongKhamThanhSon(): CaseWorld {
  const b = new WorldBuilder(); const { scene } = b; scene.background = new THREE.Color(0x0e141c); scene.fog = new THREE.FogExp2(0x141c24, 0.034); b.mats.leaf.color.setHex(0x3e4c30); b.mats.leaf.side = THREE.DoubleSide; b.mats.dirt.color.setHex(0xb8b4a0); b.mats.ceramic.color.setHex(0x4a6e74); b.mats.paper.color.setHex(0x8a8470); b.mats.wallCold.color.setHex(0xd8e0d8);
  b.block('dirt', 0, -0.14, 6, 46, 0.12, 34, { solid: false, tile: 5 }); b.block('tile', 0, -0.1, -5.0, 13.2, 0.1, 11.8, { solid: false, tile: 2 }); b.block('stone', 0, -0.07, 2.3, 4.6, 0.09, 2.7, { solid: false, tile: 2 });
  bounds(b); shell(b, { wall: 'wallCold', frame: 'steel', height: 3.2, roof: 'wallCold' });
  // Tầng trên của tòa nhà nhìn từ ngoài, băng sơn xanh chân tường
  b.block('rock', 0, 3.3, 0.7, 15, 4.6, 0.5, { solid: false }); for (let i = 0; i < 6; i++) { b.block('black', -5.6 + i * 2.24, 4.3, 0.98, 1.2, 1.6, 0.06, { solid: false }); for (let k = 0; k < 5; k++) b.cylinder('steel', -6.08 + i * 2.24 + k * 0.24, 4.3, 1.03, 0.012, 0.012, 1.6, false, 6); } for (const s of [-1, 1]) { b.block('ceramic', s * 6.43, 0, -5, 0.04, 1.15, 11.5, { solid: false }); b.block('ceramic', s * 3.85, 0, 0.74, 5.1, 1.15, 0.04, { solid: false }); } b.block('ceramic', 0, 0, -10.73, 13, 1.15, 0.04, { solid: false });
  b.plane(tex.sign('BỆNH VIỆN THANH SƠN', '#d8dcd4', '#24443c', 1024, 160), 0, 3.0, 1.0, 5.2, 0.62); b.plane(tex.sign('PHÒNG KHÁM', '#24443c', '#d8dcd4', 512, 128), 0, 2.62, 0.72, 1.7, 0.36, { rotY: Math.PI });
  // Cửa sổ bịt ván, đinh đóng từ ngoài vào
  for (const x of [-4.1, 4.1]) { b.block('black', x, 0.95, 0.97, 1.9, 1.5, 0.03, { solid: false }); for (let i = 0; i < 5; i++) { const g = new THREE.BoxGeometry(2.15, 0.24, 0.045); g.rotateZ(((i * 7) % 5 - 2) * 0.035); g.translate(x, 1.08 + i * 0.3, 1.01 + (i % 2) * 0.02); b.add('floorWood', g); for (const s of [-1, 1]) { const n = new THREE.SphereGeometry(0.017, 8, 6); n.translate(x + s * 0.98, 1.08 + i * 0.3, 1.05); b.add('steel', n); } } } b.plane(tex.talisman(), -4.45, 1.65, 1.075, 0.24, 0.52);
  // Sân: ghế đá, cổng sắt đổ, cây khô, cỏ dại
  b.block('rock', 3.9, 0, 4.7, 1.9, 0.1, 0.6, { solid: false }); b.block('rock', 3.9, 0.4, 4.7, 1.9, 0.09, 0.55, { solid: false }); for (const s of [-1, 1]) b.block('rock', 3.9 + s * 0.7, 0.08, 4.7, 0.18, 0.34, 0.45, { solid: false }); b.walls.push({ minX: 2.95, maxX: 4.85, minZ: 4.4, maxZ: 5.0, low: true }); b.plane(poster('THANH SƠN', ['Đóng cửa: ba năm', 'Mất tích: 4 người', 'Cố Chi Viễn: ???']), 3.65, 0.5, 4.72, 0.3, 0.4, { rotX: -Math.PI / 2, rotY: 0.3 });
  for (const s of [-1, 1]) { b.block('rock', s * 1.75, 0, 8.0, 0.5, 2.6, 0.5, { solid: false }); for (let i = 0; i < 11; i++) b.cylinder('steel', s * (2.2 + i * 0.44), 0, 8.0, 0.018, 0.018, 1.9, false, 7); for (const y of [0.3, 1.7]) b.block('steel', s * 4.5, y, 8.0, 5.0, 0.05, 0.04, { solid: false }); }
  const tips = [...oldTree(b, -5.2, 5.4, 5.6, 1.4, 1)]; b.walls.push({ minX: -5.6, maxX: -4.8, minZ: 5.0, maxZ: 5.8 }); for (let i = 0; i < 6; i++) tips.push(...oldTree(b, (i - 2.5) * 4.4, 11.5 + (i % 2) * 1.6, 5 + (i % 3) * 0.5, i * 2.1)); const leaves = canopy(scene, tips, 0x4a5a38, 26, 1.4); for (let i = 0; i < 170; i++) { const x = (i % 2 ? 1 : -1) * (2.6 + ((i * 37) % 100) / 26); const z = 1.35 + ((i * 53) % 62) / 10; const h = 0.16 + (i % 7) * 0.06; const g = new THREE.ConeGeometry(0.013, h, 4); g.rotateZ(((i % 7) - 3) * 0.11); g.translate(x, h / 2 - 0.02, z); b.add('leaf', g); }

  // ----- Sảnh khám: quầy, ghế chờ, giường đẩy, tủ hồ sơ -----
  b.block('floorWood', 3.9, 0, -10.05, 3.6, 1.02, 0.6, { solid: false }); b.block('stone', 3.9, 1.02, -10.05, 3.75, 0.05, 0.72, { solid: false }); b.walls.push({ minX: 2.0, maxX: 6.5, minZ: -10.7, maxZ: -9.65 }); b.plane(tex.sign('TIẾP NHẬN', '#d8dcd4', '#24443c', 512, 128), 3.9, 2.15, -10.7, 1.5, 0.36); { const g = new THREE.CylinderGeometry(0.07, 0.09, 0.04, 24); g.translate(3.1, 1.09, -10); b.add('brass', g); } for (let i = 0; i < 5; i++) b.block('paper', 4.3 + (i % 3) * 0.32, 1.07, -10.05 + (i % 2) * 0.12, 0.22, 0.012 + i * 0.004, 0.3, { solid: false, rotY: i * 0.5 });
  waitingChairs(b, -5.3, -0.02, 4); waitingChairs(b, 5.3, -0.02, 4); wardBed(b, -5.85, -9.55, true); wardBed(b, -4.75, -9.55); b.walls.push({ minX: -6.4, maxX: -4.2, minZ: -10.7, maxZ: -8.5, low: true });
  { const o = new THREE.Group(); o.position.set(-5.0, 0.42, -0.02); scene.add(o); const cloth = b.mats.bark; const g = new THREE.SphereGeometry(0.2, 26, 18); g.scale(0.95, 1.15, 0.62); g.translate(0, 0.21, 0); o.add(new THREE.Mesh(g, cloth)); const p = new THREE.SphereGeometry(0.11, 20, 14); p.scale(1.1, 0.8, 0.6); p.translate(0, 0.14, 0.11); o.add(new THREE.Mesh(p, cloth)); o.add(new THREE.Mesh(merged([-1, 1].map((s) => taperTube([v3(s * 0.09, 0.38, 0.05), v3(s * 0.15, 0.25, 0.16), v3(s * 0.12, 0.05, 0.1)], () => 0.014, 16, 7))), b.mats.black)); }
  const bag = scene.children[scene.children.length - 1]!;
  for (const x of [-1, 0, 1]) { b.block('steel', 6.2, 0, -5.2 + x * 0.62, 0.45, 1.75, 0.6, { solid: false }); for (let k = 0; k < 4; k++) { b.block('black', 5.965, 0.12 + k * 0.42, -5.2 + x * 0.62, 0.012, 0.36, 0.54, { solid: false }); b.block('brass', 5.955, 0.32 + k * 0.42, -5.2 + x * 0.62, 0.02, 0.025, 0.13, { solid: false }); } } b.walls.push({ minX: 5.95, maxX: 6.5, minZ: -6.15, maxZ: -4.25 });
  // Bảng phân ca, áp phích, chữ cào trên tường
  b.plane(tex.canvasTexture(512, 384, (g, w, h) => { g.fillStyle = '#d0d2c4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a5450'; g.lineWidth = 2; for (let i = 0; i <= 7; i++) { g.beginPath(); g.moveTo(20, 70 + i * 40); g.lineTo(w - 20, 70 + i * 40); g.stroke(); } for (let i = 0; i <= 5; i++) { g.beginPath(); g.moveTo(20 + i * 94, 70); g.lineTo(20 + i * 94, 350); g.stroke(); } g.fillStyle = '#24443c'; g.font = 'bold 34px serif'; g.fillText('BẢNG PHÂN CA', 140, 48); g.font = '20px serif'; for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if ((r * 5 + c) % 4 !== 1) g.fillText(['Lưu', 'Tạ', 'Hứa', 'Mạnh'][(r + c) % 4]!, 46 + c * 94, 97 + r * 40); else { g.fillStyle = '#5a4030'; for (let k = 0; k < 7; k++) g.fillRect(34 + c * 94, 78 + r * 40 + k * 4, 60 + (k % 3) * 8, 2); g.fillStyle = '#24443c'; } }), -6.42, 1.75, -4.2, 1.5, 1.12, { rotY: Math.PI / 2 });
  b.plane(poster('GIỮ IM LẶNG', ['Không chạy trong hành lang', 'Không nhìn gương', 'Uống thuốc đúng giờ', 'Không gọi tên nhau']), -6.42, 1.75, -6.4, 0.72, 0.96, { rotY: Math.PI / 2 }); b.plane(poster('SÁU BƯỚC RỬA TAY', ['1. Lòng bàn tay', '2. Kẽ ngón', '3. Mu bàn tay', '4. Rửa cho hết máu', '5. Rửa nữa'], '#7a1c14'), 6.42, 1.85, -2.5, 0.72, 0.96, { rotY: -Math.PI / 2 }); b.plane(tex.handPrints('#4a0c08'), 6.42, 1.4, -7.8, 1.5, 1.5, { rotY: -Math.PI / 2, transparent: true, opacity: 0.8 }); b.plane(tex.handPrints('#4a0c08'), -1.2, 1.4, -10.72, 1.6, 1.6, { transparent: true, opacity: 0.7 });
  // Vệt bánh xe và vết lê chân trên nền bụi
  for (const s of [-1, 1]) { const m = mark(scene, new THREE.PlaneGeometry(0.05, 6.4), 0x1c1410, { x: s * 0.24, z: -3 }, 0.012); m.material.opacity = 0.35; } for (let i = 0; i < 34; i++) b.block('paper', -5.4 + ((i * 47) % 108) / 10, 0.002, -9.2 + ((i * 31) % 90) / 10, 0.2, 0.004, 0.28, { solid: false, rotY: i });

  // ----- Xe thuốc: có thể đẩy đi khi vào trận -----
  const cart = new THREE.Group(); cart.position.set(0, 0, -8.9); scene.add(cart); { const parts: THREE.BufferGeometry[] = []; for (const y of [0.22, 0.56, 0.9]) { const g = new THREE.BoxGeometry(0.8, 0.025, 0.46); g.translate(0, y, 0); parts.push(g); for (const s of [-1, 1]) { const q = new THREE.BoxGeometry(0.8, 0.07, 0.012); q.translate(0, y + 0.04, s * 0.23); parts.push(q); } } for (const x of [-0.39, 0.39]) for (const z of [-0.22, 0.22]) { const g = new THREE.CylinderGeometry(0.013, 0.013, 0.92, 9); g.translate(x, 0.53, z); parts.push(g); const w = new THREE.TorusGeometry(0.045, 0.014, 8, 20); w.rotateY(Math.PI / 2); w.translate(x, 0.06, z); parts.push(w); } parts.push(taperTube([v3(0.39, 0.95, -0.22), v3(0.55, 1.03, -0.15), v3(0.55, 1.03, 0.15), v3(0.39, 0.95, 0.22)], () => 0.013, 20, 8)); const m = new THREE.Mesh(merged(parts), b.mats.steel); m.castShadow = true; cart.add(m); }
  const glass = new THREE.MeshStandardMaterial({ color: 0x7a4a1c, roughness: 0.15, transparent: true, opacity: 0.82 }); const clear = new THREE.MeshStandardMaterial({ color: 0xb8d0c8, roughness: 0.1, transparent: true, opacity: 0.5 }); const bottle = (k: number) => merged(Array.from({ length: 7 }, (_, i) => { const h = 0.1 + ((i + k) % 3) * 0.03; const g = new THREE.LatheGeometry([[0.001, 0], [0.032, 0], [0.034, h * 0.7], [0.013, h * 0.85], [0.013, h], [0.001, h]].map(([x, y]) => new THREE.Vector2(x!, y!)), 18); g.translate(-0.3 + i * 0.1, k ? 0.575 : 0.915, ((i * 5) % 3 - 1) * 0.1); return g; })); cart.add(new THREE.Mesh(bottle(0), glass), new THREE.Mesh(bottle(1), clear)); const cap = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 30), b.mats.steel); cap.rotation.x = Math.PI / 2; cap.position.set(0.2, 0.93, 0.05); cart.add(cap);
  // Bóng đèn tuýp hỏng nhấp nháy
  const tube = new THREE.MeshBasicMaterial({ color: 0xd8f0e8 }); for (const [x, z] of [[-3, -3], [3, -3], [0, -7.8]] as const) { b.block('steel', x, 3.12, z, 1.5, 0.05, 0.2, { solid: false }); const g = new THREE.CylinderGeometry(0.022, 0.022, 1.36, 12); g.rotateZ(Math.PI / 2); const m = new THREE.Mesh(g, tube); m.position.set(x, 3.08, z); scene.add(m); }
  const leaf = doubleDoor(b, b.mats.white, b.mats.steel);

  // ----- Nghi thức: hai trái tim sáng tắt -----
  const dog = createHound(); dog.object.visible = false; dog.object.position.set(BODY.x + 1.05, 0, BODY.z + 0.1); dog.object.rotation.y = -0.7; scene.add(dog.object);
  const heart = () => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.75, 0.05, -0.5, 0.62, 0, 0.24); s.bezierCurveTo(0.5, 0.62, 0.75, 0.05, 0, -0.5); const o = new THREE.Group(); const back = new THREE.Mesh(new THREE.ShapeGeometry(s, 20), new THREE.MeshBasicMaterial({ color: 0x2a0606, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthTest: false })); const fill = new THREE.Mesh(new THREE.ShapeGeometry(s, 20), new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, side: THREE.DoubleSide, depthTest: false })); back.renderOrder = 8; fill.renderOrder = 9; back.scale.setScalar(0.46); o.add(back, fill); o.visible = false; scene.add(o); return { o, fill }; };
  const hearts = [heart(), heart()]; hearts[0]!.o.position.set(BODY.x - 0.45, 2.25, BODY.z); hearts[1]!.o.position.set(BODY.x + 1.05, 2.25, BODY.z + 0.1); const ring = mark(scene, new THREE.RingGeometry(PAIR_REACH - 0.06, PAIR_REACH, 70), 0xffe0a0, BODY);
  // Dưới Âm Nhãn: hai chấm đỏ lơ lửng quanh xe thuốc
  const soft = tex.glow(); const dotM = [0, 1].map(() => new THREE.SpriteMaterial({ color: 0xff2818, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, ...(soft ? { map: soft } : {}) })); dotM.forEach((m, i) => { const s = new THREE.Sprite(m); s.position.set(2.5 + i * 0.28, 1.25 + i * 0.14, -7.3); s.scale.setScalar(0.4); scene.add(s); });

  scene.add(new THREE.HemisphereLight(0xb0c8d0, 0x283028, 1.0)); const moon = new THREE.DirectionalLight(0xb8d0ff, 1.1); moon.position.set(-4, 11, 9); scene.add(moon);
  const lights = [b.light(0xd0f0e4, 13, 9, -3, 2.7, -3), b.light(0xd0f0e4, 13, 9, 3, 2.7, -3), b.light(0xc8e8e0, 15, 10, 0, 2.7, -7.8), b.light(0xa8c0f0, 13, 11, 0, 3.0, 5.4), b.light(0xff5038, 0, 6, BODY.x, 2.0, BODY.z)].map((l) => ({ l, p: l.intensity }));
  b.interactables.push(
    { id: 'ho-so-thanh-son', pos: { x: 3.7, z: 5.6 }, radius: 0.65, label: 'Tập hồ sơ của Lương ca' }, { id: 'cua-bit', pos: { x: -4.2, z: 1.7 }, radius: 0.65, label: 'Cửa sổ bịt ván' },
    { id: 'so-bon', pos: { x: 4.4, z: -7.2 }, radius: 0.7, label: 'Hỏi chuyện người nấp trong góc' }, { id: 'bang-phan-ca', pos: { x: -5.6, z: -4.2 }, radius: 0.65, label: 'Bảng phân ca trên tường' },
    { id: 'hai-trai-tim', pos: { x: 2.0, z: -7.4 }, radius: 0.65, label: 'Hai chấm đỏ thay nhau sáng', needsAmNhan: true }, { id: 'ba-lo-ghe', pos: { x: -4.9, z: -0.95 }, radius: 0.65, label: 'Ba lô của Hổ Tử' },
    { id: 'xe-thuoc', pos: { x: 0, z: -8.0 }, radius: 0.65, label: 'Chiếc xe đẩy thuốc' }, { id: 'cua-ra', pos: { x: 0.4, z: 6.95 }, radius: 0.6, label: 'Ra cổng, về tiệm' },
  );
  b.finish(); b.walls.push({ minX: -0.45, maxX: 0.45, minZ: -9.2, maxZ: -8.6, low: true });

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let shut = false; let r: PairRitual | null = null; let roll = 0; const me = { x: 0, z: 0 };
  return {
    ...quiet, scene, walls: b.walls, interactables: b.interactables, spawn: { x: 0.2, z: 6.0 }, spawnYaw: Math.PI, lamps: [], arena: { minX: -6.2, maxX: 6.2, minZ: -10.4, maxZ: 0.6 },
    door: { minX: -1.2, maxX: 1.2, minZ: 0.62, maxZ: 1.05 }, lair: { x: 0, z: -9.6 }, enemySpawn: { x: 0, z: -7.2 }, fightStart: { x: 0, z: -1.2 }, pair: { body: BODY }, patrols: [],
    people: [{ id: 'so-bon', outfit: 'so-bon', pos: { x: 5.2, z: -7.9 }, yaw: -0.8 }, { id: 'ho-tu', outfit: 'ho-tu', pos: { x: -2.6, z: -1.6 }, yaw: 2.4, extra: true, awake: true }],
    theme: 'thanh-son', dust: 0xc0d0c8, warm: 0.12, intro: 'Cánh cổng sắt đã đổ, cỏ mọc ngang ống chân. Cửa sổ tầng trệt đều bịt ván. Đẩy cửa vào sảnh khám, bụi dày một lớp, vậy mà giữa sảnh có hai vệt bánh xe còn mới, và ở đâu đó sau quầy có tiếng bánh xe rít lên một cái rồi thôi.',
    setAmNhan(on) { eyeOn = on; }, setDoor(closed) { leaf.visible = shut = closed; }, setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'ba-lo-ghe') bag.visible = false; }, setDread(v) { dread = v; },
    setPair(q, at) { r = q; me.x = at.x; me.z = at.z; }, setBroken() { r = null; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6); roll += ((shut ? 1 : 0) - roll) * Math.min(1, dt * 2); cart.position.x = 0.02 * Math.sin(t * 0.7) * dread * (1 - roll); cart.position.y = 0.004 * Math.abs(Math.sin(t * 30)) * dread * (1 - roll); dog.object.visible = !!r; if (r) dog.animate(dt, 0, 1 - 0.3 * Math.max(...r.glow));
      const g = r?.glow ?? [0, 0]; hearts.forEach((h, i) => { h.o.visible = !!r; if (!r) return; h.o.rotation.y = Math.atan2(me.x - h.o.position.x, me.z - h.o.position.z); const k = g[i]!; const on = k >= 1; h.fill.scale.setScalar(0.06 + k * 0.4 * (on ? 1 + 0.1 * Math.sin(t * 34) : 1)); h.fill.material.color.setHex(on ? (g[0]! >= 1 && g[1]! >= 1 ? 0xffe060 : 0xff5038) : 0xb01c14); }); ring.material.opacity = r ? (r.near(me) ? 0.6 : 0.25 + 0.2 * Math.sin(t * 6)) : 0;
      dotM.forEach((m, i) => { m.opacity = (soft ? 0.9 : 0.1) * eye * (shut ? 0 : 1) * Math.max(0, Math.sin(t * (i ? 3.1 : 2.3) + i * 2)); }); const flick = Math.sin(t * 2.3) + Math.sin(t * 5.1) > 1.55 ? 0.35 : 1; tube.color.setHex(0xd8f0e8).multiplyScalar(0.35 + 0.65 * flick * (1 - 0.4 * dread)); leaves.mesh.rotation.z = 0.003 * Math.sin(t * 0.8);
      lights.forEach((x, i) => { x.l.intensity = i < 3 ? x.p * (i === 1 ? flick : 1) * (1 - 0.3 * dread) : i === 4 ? 9 * Math.max(g[0]!, g[1]!) : x.p; });
    },
    dispose: () => { leaves.dispose(); dog.dispose(); glass.dispose(); clear.dispose(); tube.dispose(); dotM.forEach((m) => m.dispose()); b.dispose(); },
  };
}
