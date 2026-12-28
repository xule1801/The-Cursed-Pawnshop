import * as THREE from 'three';
import type { JarRitual } from '../core/jarRitual';
import type { Vec2 } from '../core/types';
import { createRooster } from './animals';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';
import { roachGeometry } from './weddingFiends';

/** Vách bắc xiên: phía đông rộng, phía tây hẹp, cả phòng mang dáng cỗ quan tài. */
const wallZ = (x: number) => -9.3 - (x / 6) * 0.4;
const PANELS: Vec2[] = [-4.4, -2.2, 0, 2.2, 4.4].map((x) => ({ x, z: wallZ(x) + 0.8 }));
const CRACKS: Vec2[] = [{ x: -5.5, z: -2.3 }, { x: 5.5, z: -2.5 }, { x: -5.5, z: -5.7 }, { x: 5.5, z: -5.9 }];
const CAGE: Vec2 = { x: 3.5, z: -1.35 };

/** Căn hộ tầng mười một nhà lão Quan: hành lang bếp và phòng tắm phía trước, phòng khách dài trần thấp, bức tường ti vi giấu bọc vải gai. */
export function createNhaLaoQuan(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x07090c);
  scene.fog = new THREE.FogExp2(0x0d1010, 0.03);
  b.mats.tile.roughness = 0.55; b.mats.marble.roughness = 0.6;
  b.block('floorWood', 0, -0.12, -4.5, 12.6, 0.12, 10.6, { solid: false, tile: 2.2 }); b.block('tile', 0, -0.12, 3.6, 12.6, 0.12, 5.7, { solid: false, tile: 1.8 });

  // ----- Vỏ căn hộ -----
  { const g = new THREE.BoxGeometry(12.5, 3, 0.2); const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 7, uv.getY(i) * 1.8); g.rotateY(Math.atan2(0.4, 6)); g.translate(0, 1.5, -9.4); b.add('wallCold', g); }
  for (let i = 0; i < 24; i++) { const x = -5.75 + i * 0.5; b.walls.push({ minX: x - 0.25, maxX: x + 0.25, minZ: -10.2, maxZ: wallZ(x), low: false }); }
  b.wall('wallCold', 'z', -6.1, -9.8, 6.5); b.wall('wallCold', 'z', 6.1, -9.9, 6.5); b.wall('wallCold', 'x', 0.7, -6.1, 6.1, [[0.4, 1.75]]); b.wall('wallCold', 'x', 6.45, -6.1, 6.1, [[0.4, 1.1]]);
  b.block('ceiling', 0, 2.72, -4.5, 12.6, 0.1, 10.7, { solid: false }); b.block('ceiling', 0, 2.72, 3.6, 12.6, 0.1, 5.9, { solid: false });
  for (const s of [-1, 1]) b.block('darkWood', s * 5.97, 0, -4.4, 0.05, 0.12, 10.1, { solid: false });
  // Nẹp gỗ trên trần chạy dọc như nẹp nắp ván
  for (const x of [-4, -1.3, 1.3, 4]) b.block('darkWood', x, 2.66, -4.4, 0.16, 0.06, 10.1, { solid: false });

  // ----- Tường ti vi: năm mảng ốp -----
  const slope = Math.atan2(0.4, 6);
  const panelMat = PANELS.map((_, i) => new THREE.MeshStandardMaterial({ color: i % 2 ? 0x80786a : 0x8c8474, roughness: 0.85, emissive: 0xff9040, emissiveIntensity: 0 }));
  const slabs = PANELS.map((p, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(2.08, 2.2, 0.06), panelMat[i]); m.position.set(p.x, 1.32, wallZ(p.x) + 0.03); m.rotation.y = slope; m.receiveShadow = true; scene.add(m); return m; });
  const screen = new THREE.MeshBasicMaterial({ color: 0x0a0d10 }); const tv = new THREE.Group(); tv.position.set(0, 1.5, wallZ(0) + 0.1); tv.rotation.y = slope; scene.add(tv);
  { const f = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1, 0.06), b.mats.black); f.castShadow = true; const s = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 0.92), screen); s.position.z = 0.032; tv.add(f, s); const still = tex.staticFace(); if (still) screen.map = still; }
  b.block('darkWood', 0, 0.28, -9.12, 2.3, 0.1, 0.3, { solid: false, rotY: slope });
  // Vết nứt, sau đó là hốc tường với bọc vải gai
  const crackMat = new THREE.MeshBasicMaterial({ color: 0x050302, transparent: true, opacity: 0, depthWrite: false });
  const crackGeo = merged(Array.from({ length: 9 }, (_, i) => { const a = i * 0.7; const pts = Array.from({ length: 5 }, (_, k) => v3(Math.sin(a) * k * 0.16 + Math.sin(i * 5 + k * 3) * 0.045, Math.cos(a) * k * 0.17 + Math.cos(i * 3 + k * 4) * 0.045, 0)); return taperTube(pts, (k) => 0.013 * (1 - k * 0.8), 12, 4); })); crackGeo.scale(1, 1, 0.1);
  const crack = new THREE.Mesh(crackGeo, crackMat); scene.add(crack);
  const hole = new THREE.Group(); hole.visible = false; scene.add(hole);
  { const s = new THREE.Shape(); for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI * 2; const r = 0.46 + 0.09 * Math.sin(i * 4.1) + 0.05 * Math.cos(i * 7); const p = [Math.sin(a) * r * 1.1, Math.cos(a) * r] as const; if (i) s.lineTo(...p); else s.moveTo(...p); } hole.add(new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: 0x040302 })));
    const sack = new THREE.Mesh(loft([[-0.2, 0.05, 0.05], [-0.13, 0.17, 0.1], [0.02, 0.19, 0.11], [0.12, 0.09, 0.07], [0.16, 0.05, 0.045], [0.23, 0.1, 0.07]], { rows: 30, seg: 40, fold: (q, y) => 0.012 * Math.sin(q * 8 + y * 26) }), new THREE.MeshStandardMaterial({ color: 0x9a8a68, roughness: 1 })); sack.position.set(0, -0.06, 0.04); hole.add(sack);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 24), new THREE.MeshStandardMaterial({ color: 0x100c0a })); tie.rotation.x = Math.PI / 2; tie.position.set(0, 0.1, 0.04); hole.add(tie); }
  const rubble = new THREE.Mesh(merged(Array.from({ length: 16 }, (_, i) => { const g = new THREE.BoxGeometry(0.07 + (i % 4) * 0.03, 0.05, 0.08); g.rotateY(i); g.translate(Math.sin(i * 2.4) * 0.55, 0.025, Math.abs(Math.cos(i * 1.9)) * 0.28); return g; })), b.mats.stone); rubble.visible = false; scene.add(rubble);

  // ----- Phòng khách -----
  // Ghế dài sát vách nam, búp bê dưới gầm
  b.block('ceramic', -3.0, 0.14, 0.1, 2.5, 0.32, 0.9, { solid: true, low: true }); b.block('ceramic', -3.0, 0.46, 0.45, 2.5, 0.5, 0.22, { solid: false }); for (const x of [-4.15, -1.85]) b.block('ceramic', x, 0.14, 0.1, 0.22, 0.55, 0.9, { solid: false }); { const g = loft([[-0.2, 0.06, 0.05], [0, 0.21, 0.075], [0.2, 0.06, 0.05]], { rows: 16, seg: 28, square: 3.5 }); g.rotateX(0.35); g.translate(-3.7, 0.68, 0.18); b.add('cloth', g); }
  { const g = loft([[-0.95, 0.42, 0.04], [0, 0.45, 0.06], [0.75, 0.4, 0.04]], { rows: 30, seg: 40, square: 4, fold: (q, y) => 0.016 * Math.sin(q * 6 + y * 12) }); g.rotateX(Math.PI / 2); g.rotateY(Math.PI / 2); g.translate(-2.75, 0.5, 0.05); b.add('pink', g); }
  const doll = new THREE.Group(); doll.position.set(-2.4, 0.05, -0.62); doll.rotation.set(-1.4, 0.4, 0); scene.add(doll);
  { const cloth = new THREE.MeshStandardMaterial({ color: 0xc86a78, roughness: 0.95 }); const skin = new THREE.MeshStandardMaterial({ color: 0xe0c4a4, roughness: 0.9 }); const dark = new THREE.MeshStandardMaterial({ color: 0x14100e }); const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; doll.add(q); return q; }; add(new THREE.ConeGeometry(0.075, 0.15, 20), cloth, 0, 0, 0); add(new THREE.SphereGeometry(0.062, 20, 16), skin, 0, 0.11, 0); add(new THREE.SphereGeometry(0.066, 20, 12, 0, 6.283, 0, 1.5), dark, 0, 0.118, -0.006); for (const s of [-1, 1]) { add(new THREE.SphereGeometry(0.009, 10, 8), dark, s * 0.022, 0.11, 0.058); add(new THREE.CapsuleGeometry(0.013, 0.07, 4, 8), skin, s * 0.07, 0.02, 0).rotation.z = s * 0.8; } add(new THREE.BoxGeometry(0.014, 0.035, 0.004), new THREE.MeshStandardMaterial({ color: 0x8a1c18, roughness: 0.25 }), 0, 0.07, 0.062); }
  // Cửa kính ra ban công phía tây, rèm, đèn thành phố dưới xa
  b.plane(tex.cityNight(), -5.98, 1.3, -4.0, 2.7, 2.1, { rotY: Math.PI / 2, unlit: true }); for (const z of [-5.35, -4, -2.65]) b.block('steel', -5.96, 0.24, z, 0.06, 2.14, 0.06, { solid: false }); b.block('steel', -5.96, 2.36, -4, 0.06, 0.06, 2.8, { solid: false });
  for (const z of [-5.65, -2.35]) { const g = loft([[-1.15, 0.1, 0.36], [0, 0.07, 0.28], [1.1, 0.06, 0.32]], { rows: 40, seg: 60, fold: (q, y) => 0.02 * Math.sin(q * 11) * (1.2 - y * 0.3) }); g.translate(-5.88, 1.36, z); b.add('cloth', g); }
  // Vách đông: ảnh cưới, bàn thờ nhỏ, cửa buồng khép
  b.plane(tex.familyPhoto(), 5.96, 1.62, -4.2, 0.95, 0.72, { rotY: -Math.PI / 2 }); b.block('darkWood', 5.96, 0, -7.4, 0.08, 2.15, 1, { solid: false }); b.cylinder('brass', 5.88, 1.02, -7.05, 0.03, 0.03, 0.05, false, 12);
  // Tủ thấp, chậu cây khô ở góc
  b.block('darkWood', -5.65, 0, -8.05, 0.65, 0.7, 0.9, { solid: true, low: true }); b.cylinder('ceramic', -5.65, 0.7, -8.05, 0.13, 0.1, 0.22, false, 20); for (let i = 0; i < 7; i++) { const g = new THREE.CylinderGeometry(0.004, 0.008, 0.55, 5); g.translate(0, 0.27, 0); g.rotateZ(0.5 + (i % 3) * 0.14); g.rotateY(i * 0.9); g.translate(-5.65, 0.9, -8.05); b.add('bark', g); }
  b.plane(tex.rug(), 0, 0.007, -4.6, 5, 3.2, { rotX: -Math.PI / 2 });
  // Dây đo căng suốt phòng, cọc hai đầu, thước thủy
  const measure = new THREE.Group(); scene.add(measure);
  { const line = new THREE.MeshBasicMaterial({ color: 0xe0382c }); const q = new THREE.Mesh(taperTube([v3(-5.6, 0.12, -6.7), v3(0, 0.115, -7.1), v3(5.6, 0.12, -7.5)], () => 0.006, 30, 5), line); measure.add(q); for (const [x, z] of [[-5.6, -6.7], [5.6, -7.5]] as const) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.2, 10), b.mats.brass); p.position.set(x, 0.1, z); measure.add(p); } const l = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.06), b.mats.brass); l.position.set(-3.9, 0.03, -6.55); measure.add(l); const v = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.05, 6, 10), new THREE.MeshBasicMaterial({ color: 0x9adf50 })); v.rotation.z = Math.PI / 2; v.position.set(-3.9, 0.058, -6.55); measure.add(v); }

  // ----- Lồng gà đợi sẵn -----
  const cage = new THREE.Group(); cage.position.set(CAGE.x, 0, -0.35); scene.add(cage);
  { const bam = new THREE.MeshStandardMaterial({ color: 0x9a7a44, roughness: 0.8 }); const ribs: THREE.BufferGeometry[] = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; ribs.push(taperTube([v3(Math.sin(a) * 0.46, 0, Math.cos(a) * 0.46), v3(Math.sin(a) * 0.48, 0.42, Math.cos(a) * 0.48), v3(Math.sin(a) * 0.3, 0.78, Math.cos(a) * 0.3), v3(Math.sin(a) * 0.1, 0.88, Math.cos(a) * 0.1)], () => 0.011, 18, 5)); } for (const [y, r] of [[0.02, 0.46], [0.24, 0.475], [0.46, 0.48], [0.68, 0.38], [0.87, 0.12]] as const) { const g = new THREE.TorusGeometry(r, 0.012, 6, 44); g.rotateX(Math.PI / 2); g.translate(0, y, 0); ribs.push(g); } const m = new THREE.Mesh(merged(ribs), bam); m.castShadow = true; cage.add(m); }
  const cock = createRooster(); cock.object.position.set(CAGE.x, 0, -0.35); cock.object.rotation.y = Math.PI; cock.object.scale.setScalar(0.82); scene.add(cock.object);
  b.walls.push({ minX: CAGE.x - 0.5, maxX: CAGE.x + 0.5, minZ: -0.85, maxZ: 0.6, low: true });

  // ----- Phía trước: bếp, bàn ăn, phòng tắm -----
  b.block('white', -5.6, 0, 2.9, 0.75, 0.86, 3.4, { solid: true, low: true }); b.block('stone', -5.58, 0.86, 2.9, 0.82, 0.05, 3.5, { solid: false }); b.block('darkWood', -5.75, 1.6, 2.9, 0.45, 0.8, 3.4, { solid: false }); b.block('steel', -5.55, 0.9, 3.5, 0.5, 0.06, 0.62, { solid: false }); for (const z of [3.36, 3.64]) b.cylinder('black', -5.55, 0.96, z, 0.08, 0.09, 0.03, false, 18); b.cylinder('steel', -5.55, 0.99, 3.36, 0.13, 0.11, 0.17, false, 24); b.block('steel', -5.6, 0, 5.4, 0.75, 1.85, 0.8, { solid: true });
  const jars = new THREE.Group(); scene.add(jars); const glassMat = new THREE.MeshStandardMaterial({ color: 0xa8d0c8, transparent: true, opacity: 0.35, roughness: 0.08, metalness: 0.1, side: THREE.DoubleSide });
  const jarGeo = () => loft([[0, 0.06, 0.06], [0.01, 0.075, 0.075], [0.15, 0.077, 0.077], [0.18, 0.055, 0.055], [0.21, 0.058, 0.058]], { rows: 22, seg: 30 }); const lidGeo = () => { const g = new THREE.CylinderGeometry(0.062, 0.062, 0.03, 24); g.translate(0, 0.225, 0); return g; };
  for (const z of [1.75, 2.0]) { const j = new THREE.Mesh(jarGeo(), glassMat); j.position.set(-5.45, 0.91, z); const l = new THREE.Mesh(lidGeo(), b.mats.brass); l.position.copy(j.position); jars.add(j, l); }
  b.block('darkWood', -2.6, 0.7, 4.2, 1.5, 0.05, 0.95, { solid: false }); for (const [x, z] of [[-3.25, 3.82], [-1.95, 3.82], [-3.25, 4.58], [-1.95, 4.58]] as const) b.block('darkWood', x, 0, z, 0.06, 0.7, 0.06, { solid: false }); b.walls.push({ minX: -3.38, maxX: -1.82, minZ: 3.7, maxZ: 4.7, low: true }); b.plane(tex.twoNotices(), -2.45, 0.732, 4.1, 0.42, 0.3, { rotX: -Math.PI / 2, rotY: 0.2 }); b.cylinder('ceramic', -3.0, 0.725, 4.35, 0.045, 0.035, 0.08, false, 18);
  b.wall('wallCold', 'z', 2.9, 0.8, 6.4, [[3.6, 1.1]]);
  b.block('white', 5.45, 0, 2.6, 1.0, 0.5, 1.9, { solid: true, low: true }); b.block('ceramic', 5.45, 0.42, 2.6, 0.8, 0.09, 1.7, { solid: false }); b.block('white', 5.65, 0, 5.4, 0.65, 0.42, 0.5, { solid: true, low: true }); b.block('white', 5.88, 0.42, 5.4, 0.2, 0.42, 0.5, { solid: false }); b.plane(null, 5.97, 1.5, 4.3, 0.6, 0.8, { rotY: -Math.PI / 2, color: 0x33413f });
  // Miệng cống quấn tóc
  { const ring = new THREE.TorusGeometry(0.13, 0.014, 8, 30); ring.rotateX(Math.PI / 2); ring.translate(4.0, 0.012, 4.7); b.add('steel', ring); const hair: THREE.BufferGeometry[] = []; for (let i = 0; i < 26; i++) { const a = i * 2.4; const r = 0.12 + (i % 5) * 0.09; hair.push(taperTube([v3(0, 0.03, 0), v3(Math.sin(a) * r * 0.5, 0.035, Math.cos(a) * r * 0.5), v3(Math.sin(a + 0.6) * r, 0.012, Math.cos(a + 0.6) * r), v3(Math.sin(a + 1.2) * r * 1.25, 0.008, Math.cos(a + 1.2) * r * 1.2)], (k) => 0.007 * (1 - k * 0.7), 16, 4)); } const g = merged(hair); g.translate(4.0, 0, 4.7); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x0c0a0c, roughness: 0.25 })); scene.add(m); for (let i = -3; i <= 3; i++) b.block('black', 4.0 + i * 0.035, 0.004, 4.7, 0.012, 0.012, 0.22, { solid: false }); }
  b.block('redWood', 0.4, 0, 6.5, 1.05, 2.2, 0.06, { solid: false }); b.walls.push({ minX: -0.2, maxX: 1.0, minZ: 6.35, maxZ: 6.6, low: false }); b.plane(tex.glyph('song-hy', '#c8302a'), 0.4, 1.55, 6.46, 0.34, 0.34, { rotY: Math.PI, transparent: true });
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.74, 2.24, 0.07), b.mats.darkWood); door.position.set(0.4, 1.12, 0.7); door.castShadow = true; door.visible = false; scene.add(door);

  // ----- Đường gián bò dưới Âm Nhãn, khe tường, vòng nhắc -----
  const shell = new THREE.MeshStandardMaterial({ color: 0x6a3214, roughness: 0.2, emissive: 0x2a1004 });
  const march = new THREE.InstancedMesh(roachGeometry(1.7), new THREE.MeshBasicMaterial({ color: 0x8affc8, transparent: true, opacity: 0 }), 26); march.frustumCulled = false; scene.add(march);
  const big = new THREE.Mesh(roachGeometry(3.4), shell); big.castShadow = true; big.visible = false; scene.add(big);
  const lead = new THREE.Mesh(roachGeometry(3), shell); lead.visible = false; scene.add(lead);
  const halo = mark(scene, new THREE.RingGeometry(0.42, 0.5, 40), 0xffc050); const cageRing = mark(scene, new THREE.RingGeometry(0.75, 0.85, 48), 0xffd060, CAGE);
  const slots = CRACKS.map((c) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), new THREE.MeshBasicMaterial({ color: 0x030202 })); m.scale.y = 0.55; m.position.set(Math.sign(c.x) * 5.985, 0.09, c.z); m.rotation.y = -Math.sign(c.x) * Math.PI / 2; scene.add(m); return mark(scene, new THREE.RingGeometry(0.3, 0.36, 32), 0xff4030, c); });
  // Lọ cầm tay, gián trong lọ
  const jar = new THREE.Group(); jar.visible = false; scene.add(jar); { const j = new THREE.Mesh(jarGeo(), glassMat); const l = new THREE.Mesh(lidGeo(), b.mats.brass); jar.add(j, l); } const caught = Array.from({ length: 4 }, (_, i) => { const m = new THREE.Mesh(roachGeometry(1.5), shell); m.position.set(Math.sin(i * 1.6) * 0.03, 0.02 + i * 0.03, Math.cos(i * 1.6) * 0.03); jar.add(m); return m; });

  scene.add(new THREE.HemisphereLight(0xb8c8c4, 0x2a2620, 1.75));
  const lights = [b.light(0xffd8a0, 15, 11, 0, 2.5, -6.3), b.light(0xb0d0d8, 13, 10, -4.0, 2.3, -3.4), b.light(0xffb878, 12, 9, 3.8, 2.4, -2.8), b.light(0xf0e0c0, 17, 11, -2.2, 2.5, 3.4), b.light(0xb8e0d8, 12, 8, 4.4, 2.5, 3.9)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'day-do', pos: { x: -3.6, z: -6.0 }, radius: 0.8, label: 'Dây đo căng ngang phòng' },
    { id: 'moc-bup-be', pos: { x: -2.4, z: -0.95 }, radius: 0.7, label: 'Búp bê dưới gầm ghế' },
    { id: 'cong-tam', pos: { x: 4.0, z: 4.7 }, radius: 0.8, label: 'Miệng cống phòng tắm' },
    { id: 'hop-dong-sua', pos: { x: -2.45, z: 3.3 }, radius: 0.7, label: 'Giấy sửa nhà trên bàn ăn' },
    { id: 'vet-gian', pos: { x: 3.3, z: -5.6 }, radius: 0.85, label: 'Đường gián bò trên nền', needsAmNhan: true },
    { id: 'tu-bep', pos: { x: -4.8, z: 1.9 }, radius: 0.7, label: 'Tủ bếp' },
    { id: 'tuong-ti-vi', pos: { x: 0, z: -8.4 }, radius: 0.75, label: 'Áp tay lên tường sau ti vi' },
    { id: 'lao-quan', pos: { x: -0.7, z: 2.9 }, radius: 0.62, label: 'Nói chuyện với lão Quan' },
    { id: 'tieu-quan', pos: { x: -0.7, z: 5.2 }, radius: 0.62, label: 'Nói chuyện với Tiểu Quan' },
    { id: 'tu-bac', pos: { x: 1.8, z: 2.4 }, radius: 0.62, label: 'Nói chuyện với Từ Bắc' },
    { id: 'cua-ra', pos: { x: 0.5, z: 5.85 }, radius: 0.6, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let ritual: JarRitual | null = null; let me: Vec2 = CAGE; let yaw = 0; let real = 2; let knocks = 0; let shake = 0; let open = false; const o = new THREE.Object3D();
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.8, z: 4.4 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -6, maxX: 6, minZ: -9.75, maxZ: 0.6 },
    door: { minX: -0.5, maxX: 1.3, minZ: 0.6, maxZ: 0.8 }, lair: { x: 0, z: -8.6 },
    enemySpawn: { x: 0, z: -7.2 }, fightStart: { x: 0.4, z: -2.0 },
    jar: { panels: PANELS, cracks: CRACKS, cage: CAGE },
    patrols: [],
    people: [
      { id: 'lao-quan', outfit: 'lao-quan', pos: { x: -1.2, z: 2.4 }, yaw: 0.9 },
      { id: 'tieu-quan', outfit: 'tieu-quan', pos: { x: -1.25, z: 5.6 }, yaw: 2.2 },
      { id: 'tu-bac', outfit: 'tu-bac', pos: { x: 2.3, z: 1.9 }, yaw: -0.8 },
    ],
    theme: 'can-ho-quan', dust: 0xc8d0c0, warm: 0.45,
    intro: 'Tầng mười một, trần thấp, đầu nhà rộng cuối nhà hẹp. Bước vào có cảm giác như ai vừa đậy nắp trên đầu. Trong tường, có tiếng chân rất nhỏ, rất nhiều.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { door.visible = closed; if (closed) measure.visible = false; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'tu-bep') jars.visible = false; },
    setDread(v) { dread = v; },
    setJar(r, at, face) { ritual = r; me = at; yaw = face; if (r) real = r.real; },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt; shake = Math.max(0, shake - dt * 4);
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const r = ritual; const p = PANELS[real]!;
      const mm = march.material as THREE.MeshBasicMaterial; mm.opacity = broken || r ? 0 : eye * 0.9; march.visible = mm.opacity > 0.02;
      if (march.visible) { for (let i = 0; i < 26; i++) { const k = (i / 26 + t * 0.03) % 1; o.position.set(5.4 - k * 3.6 + Math.sin(k * 9) * 0.35, 0.02, -3.2 - k * 5.4); o.rotation.y = Math.atan2(-3.6 + Math.cos(k * 9) * 3.1, -5.4); o.updateMatrix(); march.setMatrixAt(i, o.matrix); } march.instanceMatrix.needsUpdate = true; }
      if (r && r.knocks !== knocks) { knocks = r.knocks; shake = 1; }
      if (r && r.state !== 'wall') open = true;
      crackMat.opacity = knocks ? 0.35 + knocks * 0.2 : 0; crack.scale.setScalar(0.5 + knocks * 0.33); crack.position.set(p.x, 1.15, wallZ(p.x) + 0.075);
      hole.visible = rubble.visible = open; hole.position.set(p.x, 1.15, wallZ(p.x) + 0.085); hole.rotation.y = slope; rubble.position.set(p.x, 0, wallZ(p.x) + 0.12);
      tv.visible = !(open && real === 2); tv.position.x = shake * 0.02 * Math.sin(t * 60) ; tv.rotation.z = open ? 0.12 : 0;
      const mine = r?.state === 'wall' ? r.panel(me) : -1;
      slabs.forEach((s, i) => { panelMat[i]!.emissiveIntensity = i === mine ? 0.16 : 0; s.position.z = wallZ(PANELS[i]!.x) + 0.03 + (i === real ? shake * 0.015 * Math.sin(t * 70) : 0); });
      const c = r?.crawler; lead.visible = !!c;
      if (c) { const k = Math.min(1, c.t / 1.3); const up = Math.max(0, (k - 0.72) / 0.28); const wz = wallZ(c.at.x) + 0.09; const z = Math.min(c.at.z, p.z); lead.position.set(c.at.x, 0.03 + up * 0.7, up > 0 ? wz : z); lead.rotation.set(up > 0 ? -1.57 : 0, up > 0 ? 0 : Math.atan2(p.x - c.from.x, p.z - c.from.z), 0, 'YXZ'); halo.position.set(c.at.x, 0.035, Math.max(z, wz + 0.4)); halo.material.color.setHex(0xffc050); }
      const q = r?.roach; big.visible = !!q;
      if (q) { big.position.set(q.at.x, 0.02, q.at.z); big.rotation.y = q.yaw + (q.still ? 0 : Math.sin(t * 40) * 0.08); halo.position.set(q.at.x, 0.035, q.at.z); halo.material.color.setHex(q.still ? 0x80ff90 : 0xffc050); }
      halo.material.opacity = c ? 0.6 : q ? 0.9 : 0; slots.forEach((m, i) => { m.material.opacity = q && q.to === i ? 0.55 + 0.4 * Math.sin(t * 10) : 0; });
      cageRing.material.opacity = r?.state === 'cage' ? 0.6 + 0.35 * Math.sin(t * 6) : 0;
      jar.visible = !!r; if (r) { const s = 0.24; jar.position.set(me.x + Math.sin(yaw) * 0.36 - Math.cos(yaw) * s, 0.98, me.z + Math.cos(yaw) * 0.36 + Math.sin(yaw) * s); jar.rotation.y = yaw; caught.forEach((m, i) => { m.visible = i < r.jarred; m.rotation.y = t * (2 + i) + i; }); }
      cock.animate(dt, r || broken ? 'attack' : 'idle');
      screen.color.setHex(broken ? 0x0a0d10 : dread > 0.35 && Math.sin(t * 13) * Math.sin(t * 3.7) > 0.3 ? 0x5a6a70 : 0x14181c);
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 0 && Math.sin(t * 2.1) * Math.sin(t * 9.3) > 0.86 ? 0.35 : 1) * (1 - 0.22 * dread);
    },
    dispose: () => { cock.dispose(); b.dispose(); },
  };
}
