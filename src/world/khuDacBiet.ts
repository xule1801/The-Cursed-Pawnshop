import * as THREE from 'three';
import { LIAR_REACH, type LiarRitual } from '../core/liarRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, quiet, taperTube, v3 } from './props';
import * as tex from './textures';
import { createDoctors } from './wardFiends';
import { bounds, doubleDoor, poster, shell, wardBed } from './wardKit';

const SPOTS: Vec2[] = [{ x: -3.3, z: -5.6 }, { x: 0, z: -6.9 }, { x: 3.3, z: -5.6 }];

/** Khu đặc biệt: hành lang tám phòng trống, nhựa đen bò trên vách; cuối hành lang là phòng số chín với cái máy to, đóa sen đỏ vẽ chìm dưới nền. */
export function createKhuDacBiet(): CaseWorld {
  const b = new WorldBuilder(); const { scene } = b; scene.background = new THREE.Color(0x0a0e10); scene.fog = new THREE.FogExp2(0x101616, 0.04); b.mats.wallCold.color.setHex(0xc4ccc0); b.mats.tile.color.setHex(0xc8d0cc);
  b.block('tile', 0, -0.1, -5.0, 13.2, 0.1, 11.8, { solid: false, tile: 2 }); b.block('stone', 0, -0.1, 4.5, 7.2, 0.1, 7.4, { solid: false, tile: 2 }); bounds(b, 3.45); shell(b, { wall: 'wallCold', frame: 'steel', height: 3.3, roof: 'rock' });
  // ----- Hành lang: tám cửa phòng, cửa chính bịt ván -----
  for (const s of [-1, 1]) b.block('wallCold', s * 3.25, 0, 4.35, 0.2, 3.3, 6.9, { solid: false }); b.block('rock', 0, 3.3, 4.4, 6.8, 0.12, 7.2, { solid: false }); b.block('wallCold', 0, 0, 7.85, 6.8, 3.3, 0.2, { solid: false }); b.walls.push({ minX: -3.6, maxX: 3.6, minZ: 7.7, maxZ: 8.2 });
  for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1; const z = 6.6 - (i >> 1) * 1.5; b.block('steel', s * 3.13, 0, z, 0.06, 2.15, 0.95, { solid: false }); b.block('black', s * 3.09, 1.45, z, 0.03, 0.26, 0.4, { solid: false }); for (let k = -2; k <= 2; k++) b.cylinder('steel', s * 3.07, 1.45, z + k * 0.08, 0.008, 0.008, 0.26, false, 6); b.block('brass', s * 3.07, 1.0, z + 0.36, 0.05, 0.05, 0.09, { solid: false }); b.plane(tex.sign(String(i + 1), '#7a1c14', '#d8d4c0', 128, 128), s * 3.08, 1.95, z, 0.26, 0.26, { rotY: -s * Math.PI / 2 }); }
  b.plane(tex.sign('9', '#d8d4c0', '#7a1c14', 128, 128), 0, 2.72, 0.99, 0.5, 0.5); b.plane(tex.sign('KHU ĐẶC BIỆT  CHỈ BÁC SĨ ĐƯỢC VÀO', '#d8dcd4', '#5a1814', 1024, 128), 0, 2.8, 7.72, 3.6, 0.45, { rotY: Math.PI });
  b.block('steel', 0.65, 0, 7.72, 2.3, 2.35, 0.07, { solid: false }); const planks = new THREE.Group(); scene.add(planks); for (let i = 0; i < 3; i++) { const g = new THREE.BoxGeometry(1.5, 0.22, 0.05); g.rotateZ((i - 1) * 0.1); const m = new THREE.Mesh(g, b.mats.floorWood); m.position.set(-1.5, 0.75 + i * 0.5, 7.62 - (i % 2) * 0.02); m.castShadow = true; planks.add(m); } for (let i = 0; i < 3; i++) b.plane(tex.talisman(), -1.95 + i * 0.42, 1.28, 7.6, 0.2, 0.44, { rotY: Math.PI });
  // Nhựa đen chảy trên vách, có mặt người chìm bên trong
  const tar = new THREE.MeshStandardMaterial({ color: 0x050607, roughness: 0.14, metalness: 0.35 }); const sunk = new THREE.MeshStandardMaterial({ color: 0x26282a, roughness: 0.38, metalness: 0.2 }); const drips: THREE.BufferGeometry[] = []; for (let i = 0; i < 46; i++) { const back = i % 3 === 0; const s = i % 2 ? 1 : -1; const l = 0.7 + ((i * 7) % 10) * 0.16; const u = ((i * 41) % 100) / 100; const x = back ? -6 + u * 12 : s * 6.42; const z = back ? -10.72 : -10.4 + u * 10.4; const q = back ? v3(0.05 * Math.sin(i), 0, 0) : v3(0, 0, 0.05 * Math.sin(i)); drips.push(taperTube([v3(x, 3.3, z), v3(x + q.x, 3.3 - l * 0.5, z + q.z), v3(x - q.x, 3.3 - l, z - q.z)], (k) => 0.05 + 0.03 * Math.sin(k * 3 + i) - 0.03 * k, 16, 8)); } drips.forEach((g) => { const m = new THREE.Mesh(g, tar); scene.add(m); });
  const faces = [[-6.4, 1.7, -3.4, Math.PI / 2], [6.4, 1.8, -7.4, -Math.PI / 2], [-3.0, 1.8, -10.7, 0]].map(([x, y, z, ry]) => { const o = new THREE.Group(); o.position.set(x!, y!, z!); o.rotation.y = ry!; scene.add(o); const head = loft([[-0.42, 0.1, 0.1, 0.06], [-0.34, 0.17, 0.17, 0.05], [-0.18, 0.225, 0.22, 0.01], [0.04, 0.27, 0.25], [0.24, 0.27, 0.24, -0.02], [0.4, 0.17, 0.16, -0.04], [0.47, 0.01, 0.01, -0.05]], { rows: 60, seg: 90, fold: (q, y) => { const X = Math.sin(q); const dip = (cx: number, cy: number, w: number, h: number) => Math.exp(-(((X - cx) / w) ** 2) - (((y - cy) / h) ** 2)); return Math.cos(q) < 0 ? 0 : -0.075 * dip(-0.42, 0.08, 0.2, 0.055) - 0.075 * dip(0.42, 0.08, 0.2, 0.055) - 0.12 * dip(0, -0.23, 0.25, 0.09) + 0.07 * dip(0, -0.01, 0.13, 0.09) + 0.02 * dip(0, 0.17, 0.7, 0.03); } }); const m = new THREE.Mesh(head, sunk); o.add(m); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 12), tar); e.scale.z = 0.5; e.position.set(s * 0.105, 0.08, 0.165); o.add(e); } const w = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), tar); w.scale.set(0.8, 1.25, 0.4); w.position.set(0, -0.23, 0.135); o.add(w); return o; });

  // ----- Phòng số chín: giường, máy, bàn mổ, tủ -----
  wardBed(b, 0, -9.65, true); b.walls.push({ minX: -0.55, maxX: 0.55, minZ: -10.7, maxZ: -8.6, low: true });
  // Cỗ máy: trụ thép, vòng đồng, đồng hồ, dây chằng chịt
  const dial = new THREE.MeshBasicMaterial({ color: 0xff5030 }); for (const s of [-1, 1]) { const x = s * 5.45; const z = -9.7; b.block('steel', x, 0, z, 1.9, 1.05, 1.7, { solid: false }); b.cylinder('steel', x, 1.05, z, 0.46, 0.52, 1.35, false, 36); b.cylinder('brass', x, 2.4, z, 0.16, 0.44, 0.28, false, 36); for (let i = 0; i < 5; i++) { const g = new THREE.TorusGeometry(0.53, 0.03, 9, 44); g.rotateX(Math.PI / 2); g.translate(x, 1.2 + i * 0.25, z); b.add('brass', g); } for (let i = 0; i < 6; i++) { const g = new THREE.CylinderGeometry(0.075, 0.075, 0.03, 22); g.rotateX(Math.PI / 2); g.translate(x - 0.6 + (i % 3) * 0.6, 0.35 + (i >> 1 > 0 && i > 2 ? 0.38 : 0), z + 0.86); b.add('black', g); const n = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.055, 0.006), dial); n.position.set(x - 0.6 + (i % 3) * 0.6, 0.36 + (i > 2 ? 0.38 : 0), z + 0.885); n.rotation.z = i * 0.9; scene.add(n); } b.add('black', taperTube([v3(x - s * 0.1, 2.55, z), v3(s * 3.6, 3.0, z - 0.3), v3(s * 1.6, 2.4, z - 0.6), v3(s * 0.5, 1.15, z - 0.75)], () => 0.028, 50, 9)); b.add('black', taperTube([v3(s * 4.5, 0.2, z + 0.5), v3(s * 3.2, 0.03, z + 0.2), v3(s * 1.6, 0.03, z - 0.5), v3(s * 0.5, 0.45, z - 0.4)], () => 0.03, 50, 9)); b.walls.push({ minX: s > 0 ? 4.45 : -6.5, maxX: s > 0 ? 6.5 : -4.45, minZ: -10.7, maxZ: -8.75 }); }
  b.block('steel', 5.65, 0, -1.0, 1.3, 0.9, 2.5, { solid: false }); b.walls.push({ minX: 4.95, maxX: 6.5, minZ: -2.3, maxZ: 0.7, low: true }); b.block('white', 5.6, 0.9, -1.0, 1.1, 0.02, 2.2, { solid: false }); b.plane(poster('HỘI CHẨN', ['A: người kia nói dối', 'B: tôi không phải hắn', 'C: ...', '', 'Chỉ một câu là thật.', '          9']), 5.5, 0.93, -1.3, 0.42, 0.56, { rotX: -Math.PI / 2, rotY: -1.2 }); for (let i = 0; i < 5; i++) b.block('steel', 5.4 + i * 0.12, 0.925, -0.5, 0.012, 0.008, 0.2, { solid: false });
  b.plane(tex.scorchedCrowd(), -5.2, 1.6, 0.73, 1.5, 1.0, { rotY: Math.PI, color: 0x909890 }); b.plane(tex.handPrints('#0a0a0c'), 4.2, 1.5, 0.74, 1.4, 1.4, { rotY: Math.PI, transparent: true, opacity: 0.9 });
  // Đóa sen đỏ dưới nền
  const lotus = tex.canvasTexture(1024, 1024, (g, w) => { g.clearRect(0, 0, w, w); g.translate(w / 2, w / 2); g.lineWidth = 7; for (const [n, r0, r1, wd] of [[8, 80, 240, 74], [12, 210, 370, 78], [16, 330, 490, 76]] as const) for (let i = 0; i < n; i++) { g.save(); g.rotate((i / n) * Math.PI * 2 + n); g.beginPath(); g.moveTo(0, -r0); g.quadraticCurveTo(-wd, -(r0 + r1) / 2, 0, -r1); g.quadraticCurveTo(wd, -(r0 + r1) / 2, 0, -r0); g.fillStyle = 'rgba(150,16,10,.35)'; g.fill(); g.strokeStyle = 'rgba(230,50,30,.95)'; g.stroke(); g.restore(); } g.strokeStyle = 'rgba(230,50,30,.9)'; for (const r of [70, 500]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } }); const flower = b.plane(lotus, 0, 0.012, -5.0, 9.2, 9.2, { rotX: -Math.PI / 2, transparent: true, opacity: lotus ? 0.25 : 0, unlit: true });
  const tube = new THREE.MeshBasicMaterial({ color: 0xd8f0e0 }); for (const [x, z] of [[0, 4.6], [-3, -3], [3, -3], [0, -7.6]] as const) { b.block('steel', x, 3.22, z, 1.3, 0.05, 0.2, { solid: false }); const g = new THREE.CylinderGeometry(0.02, 0.02, 1.2, 12); g.rotateZ(Math.PI / 2); const m = new THREE.Mesh(g, tube); m.position.set(x, 3.18, z); scene.add(m); }
  const leaf = doubleDoor(b, b.mats.steel, b.mats.brass);

  // ----- Nghi thức: ba người áo blouse -----
  const men = createDoctors(); men.object.visible = false; scene.add(men.object); const pads = SPOTS.map((p) => mark(scene, new THREE.RingGeometry(LIAR_REACH - 0.08, LIAR_REACH, 60), 0xffe0a0, p)); const tags = SPOTS.map((p, i) => { const map = tex.sign(['TRÁI', 'GIỮA', 'PHẢI'][i]!, '#3a100c', '#e8c890', 256, 96); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.27), new THREE.MeshBasicMaterial({ color: 0xb8b0a0, side: THREE.DoubleSide, ...(map ? { map } : {}) })); m.position.set(p.x, 2.2, p.z); m.visible = false; scene.add(m); return m; });

  scene.add(new THREE.HemisphereLight(0xb8d0c4, 0x242824, 1.0)); const lights = [b.light(0xd0f0e0, 14, 9, 0, 2.7, 4.6), b.light(0xd0f0e0, 13, 9, -3, 2.7, -3), b.light(0xd0f0e0, 13, 9, 3, 2.7, -3), b.light(0xc8e8d8, 14, 9, 0, 2.7, -7.6), b.light(0xff4028, 5, 9, 0, 2.3, -5)].map((l) => ({ l, p: l.intensity }));
  b.interactables.push(
    { id: 'lam-bac-si', pos: { x: -1.5, z: 2.5 }, radius: 0.65, label: 'Hỏi chuyện bác sĩ Lâm' }, { id: 'the-phong', pos: { x: 2.4, z: 3.9 }, radius: 0.65, label: 'Thẻ số trên cửa phòng' },
    { id: 'bien-ban-mo', pos: { x: 4.2, z: -1.3 }, radius: 0.65, label: 'Biên bản trên bàn mổ' }, { id: 'co-chi-vien-that', pos: { x: -2.2, z: -8.4 }, radius: 0.7, label: 'Hỏi người bị trói' },
    { id: 'sen-do-nen', pos: { x: 0, z: -4.4 }, radius: 0.7, label: 'Hình vẽ chìm dưới nền', needsAmNhan: true }, { id: 'van-cua', pos: { x: -1.6, z: 6.9 }, radius: 0.6, label: 'Tấm ván bịt cửa' },
    { id: 'giuong-so-chin', pos: { x: 0.95, z: -8.1 }, radius: 0.6, label: 'Chiếc giường có dây trói' }, { id: 'cua-ra', pos: { x: 0.9, z: 6.95 }, radius: 0.6, label: 'Ra ngoài, về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let shut = false; let r: LiarRitual | null = null; const me = { x: 0, z: 0 };
  return {
    ...quiet, scene, walls: b.walls, interactables: b.interactables, spawn: { x: 0.2, z: 5.8 }, spawnYaw: Math.PI, lamps: [], arena: { minX: -6.2, maxX: 6.2, minZ: -10.4, maxZ: 0.6 },
    door: { minX: -1.2, maxX: 1.2, minZ: 0.62, maxZ: 1.05 }, lair: { x: 0, z: -9.4 }, enemySpawn: { x: 0, z: -7.0 }, fightStart: { x: 0, z: -1.2 }, liar: { spots: SPOTS }, patrols: [],
    people: [{ id: 'lam-bac-si', outfit: 'lam-bac-si', pos: { x: -2.2, z: 1.9 }, yaw: 0.7 }, { id: 'co-chi-vien-that', outfit: 'co-chi-vien-that', pos: { x: -2.6, z: -9.5 }, yaw: Math.PI - 0.2 }, { id: 'ho-tu', outfit: 'ho-tu', pos: { x: 2.0, z: 5.6 }, yaw: -2.4, extra: true, awake: true }],
    theme: 'khu-dac-biet', dust: 0xb0c0b0, warm: 0.08, intro: 'Khu đặc biệt chỉ có một hành lang. Cửa phòng đánh số từ một tới tám, phòng nào cũng trống. Trên vách có thứ gì đen và đặc chảy ngược lên trần. Người mặc áo blouse đứng cuối hành lang mỉm cười, bảo rằng cứ yên tâm, anh ta là bác sĩ.',
    setAmNhan(on) { eyeOn = on; }, setDoor(closed) { leaf.visible = shut = closed; }, setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'van-cua') planks.visible = false; }, setDread(v) { dread = v; },
    setLiar(q, at) { r = q; me.x = at.x; me.z = at.z; }, setBroken() { r = null; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6); men.object.visible = !!r; const near = r?.near(me) ?? -1;
      if (r) { const k = Math.min(1, Math.max(0, r.rest)); SPOTS.forEach((p, i) => men.set(i, k > 0.25 ? { x: p.x + 0.7 * Math.sin(t * 9 + i * 2.1) * k, z: p.z + 0.5 * Math.cos(t * 8 + i * 2.1) * k } : p, Math.atan2(me.x - p.x, me.z - p.z), k, i === near)); men.animate(dt); }
      pads.forEach((m, i) => { m.material.opacity = !r ? 0 : r.rest > 0 ? 0.1 : i === near ? 0.9 : 0.35; m.material.color.setHex(i === near ? 0xff7040 : 0xffe0a0); tags[i]!.visible = !!r && r.rest <= 0; tags[i]!.rotation.y = Math.atan2(me.x - SPOTS[i]!.x, me.z - SPOTS[i]!.z); });
      if (lotus) (flower.material as THREE.MeshBasicMaterial).opacity = shut ? 0.3 + 0.08 * Math.sin(t * 2) : 0.1 + 0.8 * eye; faces.forEach((o, i) => { o.scale.set(1 + 0.03 * Math.sin(t * 1.3 + i), 1 + 0.05 * Math.sin(t * 0.9 + i * 2), 0.8 + 0.25 * Math.sin(t * 0.7 + i) + dread * 0.3); }); dial.color.setHex(0xff5030).multiplyScalar(0.6 + 0.4 * Math.sin(t * 7));
      const flick = Math.sin(t * 1.9) + Math.sin(t * 6.3) > 1.6 ? 0.3 : 1; tube.color.setHex(0xd8f0e0).multiplyScalar(0.4 + 0.6 * flick); lights.forEach((x, i) => { x.l.intensity = i === 4 ? x.p * (1 + eye * 2 + (shut ? 0.8 : 0) + 0.3 * Math.sin(t * 2)) : x.p * (i === 0 ? flick : 1) * (1 - 0.25 * dread); });
    },
    dispose: () => { men.dispose(); tar.dispose(); sunk.dispose(); drips.forEach((g) => g.dispose()); dial.dispose(); tube.dispose(); b.dispose(); },
  };
}
