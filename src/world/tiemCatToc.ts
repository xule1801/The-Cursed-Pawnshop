import * as THREE from 'three';
import type { FogRitual } from '../core/fogRitual';
import { WIPE_GLASS } from '../core/fogRitual';
import type { Vec2 } from '../core/types';
import { createHuman, type Actor, type Outfit } from './actors';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { candle, mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

const XS = [-4.3, -2.15, 0, 2.15, 4.3];
const CHAIRS: Vec2[] = XS.map((x) => ({ x, z: -6.75 }));
const GUESTS: Outfit[] = ['tieu-quan', 'ba-lai', 'vuong-phong', 'luu-kiet', 'chi-hoang-mao'];

/** Bóng người trong gương; blank: trên cổ áo không có gì. */
const reflection = (i: number, blank: boolean) => tex.canvasTexture(256, 320, (g, w, h) => {
  g.filter = 'blur(1.6px)'; g.fillStyle = '#2c3638'; g.fillRect(0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(150,176,170,.35)'); v.addColorStop(1, 'rgba(10,14,16,.55)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  // Khăn choàng trắng của thợ cạo
  g.fillStyle = '#cfcac0'; g.beginPath(); g.moveTo(6, h); g.quadraticCurveTo(18, 214, 96, 196); g.lineTo(160, 196); g.quadraticCurveTo(238, 214, 250, h); g.fill(); g.strokeStyle = 'rgba(90,84,76,.5)'; g.lineWidth = 3; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(90 + k * 15, 204); g.lineTo(26 + k * 41, h); g.stroke(); }
  g.fillStyle = '#5a5650'; g.beginPath(); g.ellipse(128, 198, 34, 10, 0, 0, 7); g.fill();
  if (blank) { g.fillStyle = '#0c0a0c'; g.beginPath(); g.ellipse(128, 198, 27, 7, 0, 0, 7); g.fill(); return; }
  const skin = ['#d8b496', '#c89a7c', '#dcbca4', '#c8a284', '#e0bca0'][i]!; g.fillStyle = skin; g.fillRect(108, 158, 40, 42); g.beginPath(); g.ellipse(128, 116, 45, 58, 0, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 45, 120, 8, 14, 0, 0, 7); g.fill(); }
  g.fillStyle = ['#1c1a1c', '#6e665c', '#16161a', '#241c18', '#2a1a16'][i]!; g.beginPath(); g.ellipse(128, 88, 50, 44, 0, Math.PI, 0); g.quadraticCurveTo(172, 74, 128, 72); g.quadraticCurveTo(84, 74, 78, 96); g.fill(); if (i === 1 || i === 4) { g.fillRect(74, 86, 13, i === 4 ? 104 : 56); g.fillRect(169, 86, 13, i === 4 ? 104 : 56); }
  g.strokeStyle = '#2a1c16'; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 10, 99); g.lineTo(128 + s * 30, 96); g.stroke(); g.fillStyle = '#f0ece4'; g.beginPath(); g.ellipse(128 + s * 19, 111, 9, 5, 0, 0, 7); g.fill(); g.fillStyle = '#1a1210'; g.beginPath(); g.arc(128 + s * 19, 111, 4.4, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(90,50,36,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(130, 112); g.lineTo(136, 134); g.lineTo(125, 137); g.stroke(); g.strokeStyle = '#8a3c34'; g.lineWidth = 4; g.beginPath(); g.moveTo(113, 151); g.quadraticCurveTo(128, 157, 143, 151); g.stroke();
  // Bóng đổ một bên mặt và tối dần ra rìa cho ra mặt kính cũ
  const side = g.createLinearGradient(80, 0, 180, 0); side.addColorStop(0, 'rgba(20,14,16,0)'); side.addColorStop(0.55, 'rgba(20,14,16,.12)'); side.addColorStop(1, 'rgba(20,14,16,.6)'); g.fillStyle = side; g.beginPath(); g.ellipse(128, 120, 47, 62, 0, 0, 7); g.fill(); const rim = g.createRadialGradient(128, 130, 50, 128, 150, 190); rim.addColorStop(0, 'rgba(12,16,18,0.1)'); rim.addColorStop(1, 'rgba(8,10,12,.75)'); g.fillStyle = rim; g.fillRect(0, 0, w, h);
}, false);
const checker = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#847c70' : '#36433e'; g.fillRect(x * 64, y * 64, 64, 64); g.strokeStyle = 'rgba(20,18,16,.4)'; g.strokeRect(x * 64, y * 64, 64, 64); } for (let i = 0; i < 60; i++) { const x = rnd() * w; const y = rnd() * h; const r = 10 + rnd() * 60; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, 'rgba(40,28,18,.35)'); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); } });

/** Tiệm cắt tóc cũ ngoại ô: phòng chờ có quầy thu tiền phía trước; trong tiệm năm ghế, năm gương mờ, tủ tóc, giá mặt nạ, ban thờ ba học trò. */
export function createTiemCatToc(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x0c0a10);
  scene.fog = new THREE.FogExp2(0x24161e, 0.024);
  { const m = checker(); if (m) { b.mats.tile.map?.dispose(); b.mats.tile.map = m; } } b.mats.wallCold.color.setHex(0xc4d0c4);
  b.block('stone', 0, -0.13, 3, 30, 0.12, 26, { solid: false, tile: 3 }); b.block('tile', 0, -0.02, -1.0, 12, 0.03, 18, { solid: false, tile: 3.2 });

  // ----- Vỏ nhà -----
  b.wall('wallCold', 'x', -9.9, -5.95, 5.95); for (const s of [-1, 1]) b.wall('wallCold', 'z', s * 5.95, -9.9, 7.4); b.wall('wallCold', 'x', 0.75, -5.95, 5.95, [[0, 1.9]]); b.wall('wallWarm', 'x', 7.4, -5.95, 5.95, [[0.4, 1.5]]);
  b.walls.push({ minX: -0.5, maxX: 1.3, minZ: 7.4, maxZ: 7.9, low: false }); b.block('ceiling', 0, 3.0, -1.2, 12, 0.12, 17.4, { solid: false }); for (const z of [-9.78, 0.62]) b.block('darkWood', 0, 0, z, 11.6, 0.14, 0.06, { solid: false }); for (const s of [-1, 1]) b.block('darkWood', s * 5.83, 0, -4.6, 0.06, 0.95, 10, { solid: false });

  // ----- Năm ghế cắt tóc, bàn dài, năm tấm gương -----
  b.block('darkWood', 0, 0.62, -9.5, 11.2, 0.07, 0.62, { solid: true, low: true }); for (const x of [-5.4, -3.2, -1.05, 1.05, 3.2, 5.4]) b.block('darkWood', x, 0, -9.5, 0.08, 0.62, 0.55, { solid: false });
  const leather = new THREE.MeshStandardMaterial({ color: 0x6a1c1a, roughness: 0.38 }); const parts: THREE.BufferGeometry[] = [];
  const mirrors = XS.map((x, i) => {
    b.cylinder('steel', x, 0, -7.75, 0.3, 0.33, 0.06, false, 26); b.cylinder('steel', x, 0.06, -7.75, 0.07, 0.09, 0.34, false, 16); for (const s of [-1, 1]) { b.block('steel', x + s * 0.32, 0.62, -7.72, 0.05, 0.04, 0.46, { solid: false }); b.cylinder('steel', x + s * 0.32, 0.44, -7.55, 0.015, 0.015, 0.2, false, 8); } b.block('steel', x, 0.16, -8.28, 0.42, 0.03, 0.2, { solid: false });
    const seat = loft([[0, 0.28, 0.27], [0.06, 0.31, 0.3], [0.12, 0.28, 0.27]], { rows: 10, seg: 40, square: 5 }); seat.translate(x, 0.4, -7.75); const back = loft([[0, 0.25, 0.05], [0.3, 0.28, 0.065], [0.6, 0.24, 0.05]], { rows: 14, seg: 40, square: 4 }); back.rotateX(0.12); back.translate(x, 0.56, -7.44); parts.push(seat, back); b.walls.push({ minX: x - 0.38, maxX: x + 0.38, minZ: -8.15, maxZ: -7.4, low: true });
    // Khung gương
    for (const [dx, dy, w, h] of [[-0.62, 0, 0.09, 1.55], [0.62, 0, 0.09, 1.55], [0, 0.75, 1.33, 0.09], [0, -0.75, 1.33, 0.09]] as const) b.block('brass', x + dx, 1.62 + dy - h / 2, -9.76, w, h, 0.07, { solid: false });
    const face = b.plane(reflection(i, false), x, 1.62, -9.775, 1.18, 1.46, { unlit: true, color: 0xb8c0bc }); const none = b.plane(reflection(i, true), x, 1.62, -9.772, 1.18, 1.46, { unlit: true, color: 0xb8c0bc }); none.visible = false;
    const fog = b.plane(null, x, 1.62, -9.766, 1.18, 1.46, { unlit: true, transparent: true, opacity: 0.94, color: 0x8a6872 }); const glow = b.plane(tex.glow(), x, 1.62, -9.76, 1.9, 2.1, { unlit: true, transparent: true, opacity: 0, color: 0xff4a50 });
    for (let k = 0; k < 4; k++) b.cylinder(k % 2 ? 'ceramic' : 'pink', x - 0.42 + k * 0.12, 0.69, -9.55, 0.03, 0.035, 0.14 + (k % 3) * 0.04, false, 14); b.block('white', x + 0.3, 0.69, -9.45, 0.26, 0.03, 0.18, { solid: false, rotY: 0.2 });
    return { face, none, fog, glow, ring: mark(scene, new THREE.RingGeometry(0.42, 0.5, 40), 0xffd0a0, CHAIRS[i]!), rub: mark(scene, new THREE.RingGeometry(0.54, 0.62, 44), 0x90ffc0, CHAIRS[i]!) };
  });
  { const m = new THREE.Mesh(merged(parts), leather); m.castShadow = m.receiveShadow = true; scene.add(m); }

  // ----- Tủ ngăn kéo tóc (trái), giá mặt nạ (góc trước), ban thờ (phải) -----
  b.block('redWood', -5.55, 0, -3.3, 0.55, 2.0, 2.2, { solid: true }); for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { b.block('darkWood', -5.262, 0.16 + r * 0.3, -4.18 + c * 0.352, 0.025, 0.25, 0.31, { solid: false }); b.block('paper', -5.245, 0.29 + r * 0.3, -4.18 + c * 0.352, 0.006, 0.07, 0.15, { solid: false }); const g = new THREE.SphereGeometry(0.014, 8, 6); g.translate(-5.238, 0.225 + r * 0.3, -4.18 + c * 0.352); b.add('brass', g); }
  { b.block('darkWood', -5.1, 0.76, -3.12, 0.4, 0.24, 0.31, { solid: false }); for (let i = 0; i < 5; i++) b.add('black', taperTube([v3(-5.0 + i * 0.016, 1.0, -3.2), v3(-4.96 + i * 0.016, 1.03, -3.1), v3(-4.9, 0.95, -3.02 + i * 0.01)], () => 0.009, 10, 5)); }
  b.block('redWood', 5.5, 0, -3.0, 0.62, 1.0, 1.9, { solid: true, low: true }); b.block('redCloth', 5.18, 0.42, -3.0, 0.02, 0.58, 1.6, { solid: false }); for (let i = 0; i < 3; i++) { const p = b.plane(tex.deadPortrait(), 5.78, 1.62, -3.55 + i * 0.55, 0.4, 0.52, { rotY: -Math.PI / 2 }); p.receiveShadow = false; b.block('black', 5.82, 1.33, -3.55 + i * 0.55, 0.03, 0.58, 0.46, { solid: false }); candle(b, 5.35, 1.0, -3.7 + i * 0.7, 0.13); } b.cylinder('brass', 5.4, 1.0, -3.0, 0.11, 0.08, 0.1, false, 20); for (let i = 0; i < 3; i++) b.cylinder('redCloth', 5.38 + i * 0.02, 1.08, -3.03 + i * 0.03, 0.004, 0.004, 0.26, false, 5); b.block('darkWood', 4.75, 0.18, -2.0, 0.4, 0.04, 0.4, { solid: true, low: true }); b.cylinder('darkWood', 4.75, 0, -2.0, 0.03, 0.03, 0.18, false, 8);
  const curtain = new THREE.Mesh(loft([[0, 0.05, 0.62], [2.3, 0.03, 0.55]], { rows: 20, seg: 90, fold: (q) => 0.02 * Math.sin(q * 14) }), new THREE.MeshStandardMaterial({ color: 0x5a1c28, roughness: 1, side: THREE.DoubleSide })); curtain.position.set(5.35, 0.25, -4.6); scene.add(curtain);
  { b.block('darkWood', -3.6, 1.78, 0.52, 2.6, 0.06, 0.1, { solid: false }); const skins = ['pink', 'cloth', 'white'] as const; for (let i = 0; i < 6; i++) { const g = loft([[-0.13, 0.03, 0.03], [-0.07, 0.066, 0.06], [0.02, 0.085, 0.07], [0.12, 0.07, 0.05], [0.155, 0.03, 0.02]], { rows: 18, seg: 26, from: -1.35, to: 1.35 }); g.rotateY(Math.PI); g.translate(-4.7 + i * 0.44, 1.53, 0.56); b.add(skins[i % 3]!, g); for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(0.014, 10, 6); e.scale(1.5, 0.55, 0.5); e.translate(-4.7 + i * 0.44 + s * 0.034, 1.56, 0.494); b.add('black', e); } b.cylinder('steel', -4.7 + i * 0.44, 1.68, 0.53, 0.003, 0.003, 0.1, false, 4); } }

  // ----- Phòng chờ -----
  b.block('redWood', 3.6, 0, 3.0, 2.4, 1.0, 0.6, { solid: true, low: true }); b.block('darkWood', 3.6, 1.0, 3.0, 2.55, 0.05, 0.72, { solid: false }); for (let i = 0; i < 9; i++) { b.cylinder((['ceramic', 'pink', 'brass'] as const)[i % 3]!, 3.55 + i * 0.13, 1.05, 2.86, 0.035, 0.042, 0.15 + (i % 3) * 0.05, false, 14); b.cylinder('brass', 3.55 + i * 0.13, 1.2 + (i % 3) * 0.05, 2.86, 0.013, 0.015, 0.04, false, 8); }
  const lamp = new THREE.Group(); lamp.position.set(2.85, 1.05, 3.1); scene.add(lamp); const makeLamp = (o: THREE.Object3D) => { const brass = new THREE.MeshStandardMaterial({ color: 0xa8803a, metalness: 0.7, roughness: 0.35 }); const base = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.085, 0], [0.09, 0.02], [0.05, 0.05], [0.07, 0.09], [0.06, 0.13], [0.03, 0.15], [0, 0.15]].map(([x, y]) => new THREE.Vector2(x, y)), 30), brass); const glass = new THREE.Mesh(new THREE.LatheGeometry([[0.035, 0.15], [0.06, 0.2], [0.05, 0.27], [0.026, 0.34], [0.024, 0.4]].map(([x, y]) => new THREE.Vector2(x, y)), 26), new THREE.MeshStandardMaterial({ color: 0xffe8c0, transparent: true, opacity: 0.3, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false })); const f = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 9), new THREE.MeshBasicMaterial({ color: 0xffb040 })); f.scale.y = 2; f.position.y = 0.2; o.add(base, glass, f); return f; }; const flame = makeLamp(lamp); const held = new THREE.Group(); const heldFlame = makeLamp(held); held.visible = false; scene.add(held); const heldLight = new THREE.PointLight(0xffb860, 0, 6, 1.7); heldLight.position.y = 0.3; held.add(heldLight);
  for (const [z, w] of [[4.9, 2.2]] as const) { b.block('redCloth', -5.2, 0.12, z, 0.8, 0.32, w, { solid: true, low: true }); b.block('redCloth', -5.6, 0.12, z, 0.2, 0.85, w, { solid: false }); } b.block('darkWood', -3.7, 0.34, 4.9, 0.62, 0.05, 1.1, { solid: true, low: true }); for (const dz of [-0.45, 0.45]) b.block('darkWood', -3.7, 0, 4.9 + dz, 0.5, 0.34, 0.05, { solid: false }); b.block('paper', -3.62, 0.392, 4.9, 0.11, 0.004, 0.19, { solid: false, rotY: 0.3 }); for (let i = 0; i < 4; i++) b.block(i % 2 ? 'pink' : 'ceramic', -3.78, 0.39 + i * 0.01, 5.25, 0.24, 0.01, 0.32, { solid: false, rotY: i * 0.25 });
  b.plane(tex.sign('TIỆM CẮT TÓC', '#2a1016', '#e8b0a8', 512, 128), 0, 2.62, 0.87, 2.0, 0.5); b.plane(tex.sign('HÔM NAY NGHỈ', '#e4dcc8', '#7a2018', 384, 128), 3.6, 2.0, 0.87, 0.9, 0.3);
  // Cột đèn thợ cạo xoay
  const stripes = tex.canvasTexture(128, 256, (g, w, h) => { g.fillStyle = '#e8e4da'; g.fillRect(0, 0, w, h); for (let i = -3; i < 6; i++) { g.fillStyle = i % 2 ? '#a82020' : '#24408a'; g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64 + 64); g.lineTo(w, i * 64 + 92); g.lineTo(0, i * 64 + 28); g.fill(); } }); const poles = [-1.35, 1.35].map((x) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.75, 24), new THREE.MeshStandardMaterial({ roughness: 0.3, emissive: 0x2a1c1c, ...(stripes ? { map: stripes } : { color: 0xa82020 }) })); m.position.set(x, 1.65, 1.0); scene.add(m); for (const y of [1.24, 2.02]) b.cylinder('brass', x, y, 1.0, 0.11, 0.11, 0.06, false, 20); return m; });
  const gate = new THREE.Mesh(new THREE.BoxGeometry(1.88, 2.25, 0.07), b.mats.redWood); gate.position.set(0, 1.12, 0.75); gate.castShadow = true; gate.visible = false; scene.add(gate);

  // ----- Sương hồng bò trên nền; dấu chân dưới Âm Nhãn -----
  const haze = tex.glow(); const mist = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ color: 0xe07890, transparent: true, opacity: 0, depthWrite: false, ...(haze ? { map: haze } : {}) })); m.rotation.x = -Math.PI / 2; m.position.set(-4.2 + (i % 4) * 2.8, 0.1 + i * 0.012, -8 + Math.floor(i / 4) * 3); scene.add(m); return m; });
  const trail = mark(scene, merged(Array.from({ length: 15 }, (_, i) => { const g = new THREE.CircleGeometry(0.07, 16); g.scale(0.7, 1.7, 1); g.rotateZ(0.6); g.translate(-3.2 + i * 0.22 + (i % 2) * 0.16, 1.2 + i * 0.28, 0); return g; })), 0xff90b0, { x: 0, z: 0 }, 0.02);
  scene.add(new THREE.HemisphereLight(0xb8a8b4, 0x2e2224, 1.35));
  const lights = [b.light(0xffa8b0, 15, 13, 0, 2.7, -5.6), b.light(0xf0d0b8, 14, 12, 0, 2.6, -8.0), b.light(0xffc078, 11, 8, 4.8, 1.7, -2.8), b.light(0xffc890, 13, 11, 0.6, 2.6, 4.2)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'danh-thiep', pos: { x: -3.0, z: 4.9 }, radius: 0.65, label: 'Danh thiếp trên bàn' },
    { id: 'quay-thu', pos: { x: 2.9, z: 3.8 }, radius: 0.6, label: 'Đèn dầu trên quầy' },
    { id: 'guong-mo', pos: { x: -4.3, z: -6.7 }, radius: 0.7, label: 'Dãy gương phủ hơi' },
    { id: 'tu-toc', pos: { x: -4.7, z: -3.3 }, radius: 0.65, label: 'Tủ ngăn kéo dán nhãn' },
    { id: 'linh-duong', pos: { x: 4.6, z: -3.1 }, radius: 0.65, label: 'Ban thờ sau tấm rèm' },
    { id: 'khuon-mat', pos: { x: -3.5, z: -0.3 }, radius: 0.8, label: 'Hơi lạnh trên giá mặt nạ', needsAmNhan: true },
    { id: 'ghe-giua', pos: { x: 0, z: -6.7 }, radius: 0.7, label: 'Ngồi xuống ghế giữa' },
    { id: 'hong-ty', pos: { x: -1.3, z: 5.4 }, radius: 0.6, label: 'Nói chuyện với Hồng tỷ' },
    { id: 'kinh-kiem', pos: { x: 1.7, z: 2.2 }, radius: 0.6, label: 'Nói chuyện với Kinh Kiếm' },
    { id: 'ho-tu', pos: { x: -1.6, z: 2.3 }, radius: 0.6, label: 'Nói chuyện với Hổ Tử' },
    { id: 'tho-cao', pos: { x: 3.4, z: -1.5 }, radius: 0.6, label: 'Nói chuyện với ông thợ cạo' },
    { id: 'cua-ra', pos: { x: 0.4, z: 6.6 }, radius: 0.65, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let ritual: FogRitual | null = null; let me: Vec2 = { x: 0, z: 0 }; let yaw = 0; let guests: Actor[] = []; let shut = false; let tread = 0;
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.4, z: 5.6 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.85, maxX: 5.85, minZ: -9.8, maxZ: 0.65 },
    door: { minX: -0.95, maxX: 0.95, minZ: 0.6, maxZ: 0.95 }, lair: { x: 0, z: -7.4 },
    enemySpawn: { x: 0, z: -5.6 }, fightStart: { x: 0, z: -1.0 },
    fog: { chairs: CHAIRS },
    patrols: [],
    people: [
      { id: 'hong-ty', outfit: 'hong-ty', pos: { x: -1.7, z: 5.95 }, yaw: 0.8 },
      { id: 'kinh-kiem', outfit: 'kinh-kiem', pos: { x: 2.15, z: 1.6 }, yaw: -0.5 },
      { id: 'ho-tu', outfit: 'ho-tu', pos: { x: -2.1, z: 1.65 }, yaw: 0.5 },
      { id: 'tho-cao', outfit: 'tho-cao', pos: { x: 4.05, z: -1.4 }, yaw: -1.4 },
    ],
    theme: 'tiem-cat-toc', dust: 0xe0a0b0, warm: 0.5,
    intro: 'Biển ghi hôm nay nghỉ, cột đèn thợ cạo vẫn xoay. Tiếng kéo lách cách đều đều phía trong mà năm chiếc ghế đều trống. Gương nào cũng mờ, dù phòng lạnh ngắt.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; if (closed) shut = true; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'quay-thu') lamp.visible = false; },
    setDread(v) { dread = v; },
    setFog(r, at, y) {
      ritual = r; me = at; yaw = y;
      if (r && !guests.length) guests = GUESTS.map((o, i) => { const a = createHuman(o); a.object.position.set(XS[i]!, 0.62, -7.95); a.object.rotation.y = Math.PI; scene.add(a.object); const cape = new THREE.Mesh(loft([[-0.42, 0.33, 0.3], [-0.1, 0.27, 0.22], [0.1, 0.19, 0.15], [0.17, 0.09, 0.09]], { rows: 26, seg: 60, fold: (q, v) => 0.012 * Math.sin(q * 9) * Math.max(0, 0.12 - v) * 3 }), b.mats.white); cape.position.set(XS[i]!, 1.14, -7.86); scene.add(cape); (a as Actor & { cape?: THREE.Mesh }).cape = cape; return a; });
    },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6); const r = ritual;
      trail.material.opacity = r || broken ? 0 : eye * 0.75; for (const p of poles) p.rotation.y = t * 1.4;
      mist.forEach((m, i) => { (m.material as THREE.MeshBasicMaterial).opacity = broken ? 0 : (0.12 + 0.1 * dread + (shut ? 0.1 : 0)) * (0.7 + 0.3 * Math.sin(t * 0.7 + i)); m.position.x = -4.2 + (i % 4) * 2.8 + Math.sin(t * 0.3 + i) * 0.7; m.rotation.z = t * 0.06 * (i % 2 ? 1 : -1); });
      mirrors.forEach((m, i) => {
        const c = r ? r.clear[i]! : 0; const rub = r ? r.rub[i]! / WIPE_GLASS : 0; const isReal = !!r && r.real === i; const f = m.fog.material as THREE.MeshBasicMaterial; const want = broken ? 0.7 : c > 0 ? 0 : 0.94 - rub * 0.45; if (broken) f.color.setHex(0x3c4a50); f.opacity += (want - f.opacity) * Math.min(1, dt * 9);
        // Lúc chưa vào nghi thức gương chỉ phản chiếu gian phòng trống
        m.none.visible = isReal; m.face.visible = !!r && !isReal; const g = m.glow.material as THREE.MeshBasicMaterial; g.opacity = c > 0 && isReal ? 0.35 + 0.2 * Math.sin(t * 9) : 0;
        m.ring.material.opacity = r ? (c > 0 ? (isReal ? 0.8 : 0.12) : 0.4) : 0; m.ring.material.color.setHex(c > 0 && isReal ? 0xff4040 : 0xffd0a0); m.rub.material.opacity = rub > 0 ? 0.8 : 0; m.rub.scale.setScalar(1.2 - rub * 0.4);
      });
      for (const a of guests) { a.object.visible = !!r; const cape = (a as Actor & { cape?: THREE.Mesh }).cape; if (cape) cape.visible = !!r; if (r) a.animate(dt, { speed: 0, state: 'tied' }); }
      held.visible = !!r; heldLight.intensity = r ? 2.4 : 0; if (r) { tread += dt; held.position.set(me.x + Math.sin(yaw) * 0.36 + Math.cos(yaw) * 0.26, 1.02 + Math.sin(tread * 3) * 0.01, me.z + Math.cos(yaw) * 0.36 - Math.sin(yaw) * 0.26); }
      flame.scale.y = heldFlame.scale.y = 1.9 + 0.3 * Math.sin(t * 13); curtain.rotation.y = Math.sin(t * 0.8) * 0.03;
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 0 ? 0.92 + 0.08 * Math.sin(t * 1.3) - (Math.sin(t * 17) > 0.97 ? 0.4 : 0) : i === 2 ? 0.9 + 0.1 * Math.sin(t * 9) : 1) * (1 - 0.18 * dread);
    },
    dispose: () => { for (const a of guests) a.dispose(); leather.dispose(); b.dispose(); },
  };
}
