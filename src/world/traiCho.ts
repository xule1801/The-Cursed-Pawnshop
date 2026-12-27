import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { PackRitual } from '../core/packRitual';
import type { Vec2 } from '../core/types';
import { createDog, type Beast } from './animals';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

const N = -10.4;
const CENTER: Vec2 = { x: 0, z: -5 };

function bars(w: number, h: number, d: number): THREE.BufferGeometry {
  const out: THREE.BufferGeometry[] = [];
  const rod = (x: number, z: number) => { const g = new THREE.CylinderGeometry(0.013, 0.013, h, 5); g.translate(x, h / 2, z); out.push(g); };
  for (let i = 0; i <= 10; i++) { const x = -w / 2 + (w * i) / 10; rod(x, -d / 2); }
  for (let i = 1; i <= 8; i++) { const z = -d / 2 + (d * i) / 8; rod(-w / 2, z); rod(w / 2, z); }
  for (const y of [0.03, h]) {
    for (const s of [-1, 1]) { const a = new THREE.BoxGeometry(w + 0.05, 0.045, 0.045); a.translate(0, y, (s * d) / 2); const c = new THREE.BoxGeometry(0.045, 0.045, d + 0.05); c.translate((s * w) / 2, y, 0); out.push(a, c); }
  }
  for (let i = 1; i < 7; i++) { const g = new THREE.BoxGeometry(0.02, 0.02, d); g.translate(-w / 2 + (w * i) / 7, h, 0); out.push(g); }
  const m = mergeGeometries(out);
  out.forEach((g) => g.dispose());
  return m;
}
/** Cánh cửa lồng, bản lề bên trái. */
function gateBars(w: number, h: number): THREE.BufferGeometry {
  const out: THREE.BufferGeometry[] = [];
  for (let i = 0; i <= 8; i++) { const g = new THREE.CylinderGeometry(0.013, 0.013, h, 5); g.translate((w * i) / 8, h / 2, 0); out.push(g); }
  for (const y of [0.04, h * 0.5, h - 0.02]) { const g = new THREE.BoxGeometry(w, 0.035, 0.035); g.translate(w / 2, y, 0); out.push(g); }
  const m = mergeGeometries(out);
  out.forEach((g) => g.dispose());
  return m;
}

/** Trại chó ngoại ô: sân xe tải và chòi canh phía trước, dãy lồng quanh cái cột treo còi sắt phía sau. */
export function createTraiCho(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x07070a);
  scene.fog = new THREE.FogExp2(0x0c0b0d, 0.045);

  b.block('dirt', 0, -0.1, 3.1, 13, 0.1, 5.2, { solid: false, tile: 3 });
  b.block('rock', 0, -0.1, (N + 0.5) / 2, 13, 0.1, 0.5 - N, { solid: false, tile: 2.6 });
  b.block('dirt', 0, -0.16, -2, 40, 0.05, 40, { solid: false, tile: 4 });
  b.wall('mud', 'x', 5.7, -6.2, 6.2);
  b.wall('mud', 'z', -6.2, 0.5, 5.7);
  b.wall('mud', 'z', 6.2, 0.5, 5.7);
  b.wall('mud', 'x', 0.5, -6.2, 6.2, [[0.5, 1.7]]);
  b.wall('mud', 'x', N, -6.2, 6.2);
  b.wall('mud', 'z', -6.2, N, 0.5);
  b.wall('mud', 'z', 6.2, N, 0.5);
  // Tôn múi ốp tường, dây thép gai trên đầu tường
  for (let i = 0; i < 40; i++) { const x = -6 + i * 0.308; b.block('steel', x, 0, N + 0.13, 0.12, 2.6, 0.05, { solid: false }); }
  for (const s of [-1, 1]) for (let i = 0; i < 17; i++) b.block('steel', s * 6.07, 0, N + 0.4 + i * 0.62, 0.05, 2.6, 0.14, { solid: false });
  for (const [x0, z0, x1, z1] of [[-6.2, N, 6.2, N], [-6.2, N, -6.2, 5.7], [6.2, N, 6.2, 5.7], [-6.2, 0.5, 6.2, 0.5]] as const) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.round(len * 5);
    const c = new THREE.CatmullRomCurve3(Array.from({ length: n }, (_, i) => { const k = i / (n - 1); const a = i * 1.25; const o = Math.sin(a) * 0.14; return new THREE.Vector3(x0 + (x1 - x0) * k + (z1 !== z0 ? o : 0), 3.15 + Math.cos(a) * 0.14, z0 + (z1 - z0) * k + (x1 !== x0 ? o : 0)); }));
    b.add('steel', new THREE.TubeGeometry(c, n * 4, 0.007, 4));
  }
  // Mái tôn che dãy lồng hai bên
  for (const s of [-1, 1]) {
    b.block('ceramic', s * 5.1, 2.75, -5, 2.2, 0.06, 10.6, { solid: false });
    for (const z of [-9.4, -5, -0.7]) b.block('darkWood', s * 4.15, 2.62, z, 0.1, 0.14, 0.1, { solid: false });
  }

  // Sân trước: xe tải thùng lồng, đống vòng cổ, chòi canh có bàn lẩu
  b.block('ceramic', -4.7, 0.5, 4.55, 1.3, 1.25, 1.55, { solid: false });
  b.block('black', -4.04, 1.1, 4.55, 0.03, 0.5, 1.3, { solid: false });
  b.block('steel', -5.5, 0.55, 2.7, 1.2, 0.1, 2.1, { solid: false });
  b.walls.push({ minX: -6.2, maxX: -4.0, minZ: 3.7, maxZ: 5.7, low: true }, { minX: -6.2, maxX: -4.85, minZ: 1.6, maxZ: 3.8, low: true });
  for (const [x, z] of [[-4.95, 1.95], [-4.4, 3.85]] as const) { const g = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 22); g.rotateZ(Math.PI / 2); g.translate(x, 0.32, z); b.add('black', g); }
  const crate = bars(1.05, 0.6, 0.6);
  for (let i = 0; i < 6; i++) { const g = crate.clone(); g.translate(-5.5, 0.65 + Math.floor(i / 3) * 0.64, 2.0 + (i % 3) * 0.66); b.add('steel', g); }
  crate.dispose();
  b.plane(tex.sign('G·4417', '#d8d8cc', '#1c2a5a', 256, 96), -4.02, 0.72, 4.55, 0.5, 0.18, { rotY: Math.PI / 2 });
  for (let i = 0; i < 26; i++) {
    const g = new THREE.TorusGeometry(0.075 + (i % 3) * 0.012, 0.012, 6, 20);
    g.rotateX(Math.PI / 2 + Math.sin(i * 2.7) * 0.7);
    g.rotateY(i);
    g.translate(-2.4 + Math.sin(i * 2.4) * 0.28 * Math.sqrt((i % 9) / 9), 0.03 + (i % 5) * 0.035, 5.05 + Math.cos(i * 2.4) * 0.22 * Math.sqrt((i % 9) / 9));
    b.add((['redCloth', 'darkWood', 'ceramic', 'black'] as const)[i % 4]!, g);
    if (i % 3 === 0) { const c = new THREE.SphereGeometry(0.02, 10, 8); c.translate(-2.4 + Math.sin(i * 2.4) * 0.3, 0.08 + (i % 5) * 0.03, 5.05 + Math.cos(i * 2.4) * 0.24); b.add('brass', c); }
  }
  b.block('floorWood', 4.2, 0, 3.6, 1.5, 0.06, 1.2, { solid: false });
  b.cylinder('darkWood', 4.2, 0.66, 3.6, 0.72, 0.72, 0.05, false, 34);
  b.cylinder('darkWood', 4.2, 0, 3.6, 0.09, 0.2, 0.66, false, 14);
  b.walls.push({ minX: 3.6, maxX: 4.8, minZ: 3.0, maxZ: 4.2, low: true });
  const pot = loft([[0, 0.18, 0.18], [0.04, 0.24, 0.24], [0.14, 0.25, 0.25], [0.15, 0.235, 0.235]], { rows: 10, seg: 32 });
  pot.translate(4.2, 0.76, 3.6);
  b.add('brass', pot);
  b.cylinder('black', 4.2, 0.71, 3.6, 0.15, 0.17, 0.06, false, 20);
  const soup = new THREE.Mesh(new THREE.CircleGeometry(0.23, 30), new THREE.MeshStandardMaterial({ color: 0x6a1a08, roughness: 0.15, emissive: 0x240800 }));
  soup.rotation.x = -Math.PI / 2;
  soup.position.set(4.2, 0.895, 3.6);
  scene.add(soup);
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.5; b.cylinder('white', 4.2 + Math.sin(a) * 0.5, 0.71, 3.6 + Math.cos(a) * 0.5, 0.075, 0.045, 0.05, false, 18); b.cylinder('leaf', 4.2 + Math.sin(a + 0.6) * 0.55, 0.71, 3.6 + Math.cos(a + 0.6) * 0.55, 0.028, 0.032, 0.24, false, 12); }
  for (const x of [3.86, 3.95]) { b.cylinder('steel', x, 0.71, 3.32, 0.026, 0.026, 0.09, false, 14); b.cylinder('black', x, 0.8, 3.32, 0.027, 0.027, 0.02, false, 14); }
  for (const [x, z] of [[5.35, 3.4], [4.6, 4.75]] as const) b.cylinder('redCloth', x, 0, z, 0.17, 0.15, 0.4, true, 18);

  // ----- Bốn lồng chó, mỗi góc một cái -----
  const cageAt: { at: Vec2; ry: number; stand: Vec2 }[] = [
    { at: { x: -5.1, z: -8.6 }, ry: Math.PI / 2, stand: { x: -3.7, z: -8.6 } },
    { at: { x: 5.1, z: -8.6 }, ry: -Math.PI / 2, stand: { x: 3.7, z: -8.6 } },
    { at: { x: 5.1, z: -1.9 }, ry: -Math.PI / 2, stand: { x: 3.7, z: -1.9 } },
    { at: { x: -5.1, z: -1.9 }, ry: Math.PI / 2, stand: { x: -3.7, z: -1.9 } },
  ];
  const frameGeo = bars(1.7, 1.15, 1.5);
  const leafGeo = gateBars(1.7, 1.13);
  const dogs: { d: Beast; home: THREE.Vector3; ry: number; cage: number }[] = [];
  const cages = cageAt.map((c, i) => {
    const g = new THREE.Group();
    g.position.set(c.at.x, 0, c.at.z);
    g.rotation.y = c.ry;
    const f = new THREE.Mesh(frameGeo, b.mats.steel);
    f.castShadow = true;
    const hinge = new THREE.Group();
    hinge.position.set(-0.85, 0, 0.75);
    const l = new THREE.Mesh(leafGeo, b.mats.steel);
    l.castShadow = true;
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.05), b.mats.brass);
    lock.position.set(1.62, 0.6, 0.04);
    hinge.add(l, lock);
    const straw = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 1.4), b.mats.thatch);
    straw.position.y = 0.03;
    g.add(f, hinge, straw);
    scene.add(g);
    b.walls.push({ minX: c.at.x < 0 ? -6.2 : c.at.x - 0.78, maxX: c.at.x < 0 ? c.at.x + 0.78 : 6.2, minZ: c.at.z < -5 ? N : c.at.z - 0.88, maxZ: c.at.z < -5 ? c.at.z + 0.88 : c.at.z + 0.88, low: true });
    const d = createDog();
    d.object.scale.setScalar(i === 0 ? 0.98 : 0.68 + i * 0.05);
    // Chó thường: lông vàng, xám, nâu; con sói gầy ở lồng đầu
    const coat = [0x4a4a50, 0x8a6238, 0x9a948a, 0x4a3222][i]!;
    d.object.traverse((o) => { if (o instanceof THREE.Mesh && (o.material as THREE.MeshStandardMaterial).color.getHex() === 0x111013) (o.material as THREE.MeshStandardMaterial).color.setHex(coat); if (o instanceof THREE.Mesh && (o.material as THREE.MeshStandardMaterial).emissiveIntensity > 1) (o.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.15; });
    if (i === 0) d.object.scale.x *= 0.72;
    const home = new THREE.Vector3(c.at.x, 0.05, c.at.z);
    d.object.position.copy(home);
    d.object.rotation.y = c.ry;
    scene.add(d.object);
    dogs.push({ d, home, ry: c.ry, cage: i });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.67, 44), new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: 0, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(c.stand.x, 0.03, c.stand.z);
    scene.add(ring);
    return { hinge, ring, open: 0 };
  });
  // Ba đốm sáng nép bên con sói, chỉ thấy bằng Âm Nhãn
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xa8e0ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, ...(tex.glow() ? { map: tex.glow()! } : {}) });
  const sparks = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), sparkMat); m.position.set(-4.75 + (i % 2) * 0.15, 0.3 + i * 0.03, -8.95 + i * 0.35); m.rotation.y = Math.PI / 2; scene.add(m); return m; });

  // Cột còi giữa sân: chỉ là cọc sắt thấp cắm trong nền, còi treo ngang tầm tay
  const post = new THREE.Group();
  post.position.set(CENTER.x, 0, CENTER.z);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.25, 12), b.mats.steel);
  pole.position.y = 0.62;
  const whistle = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.075, 6, 14), b.mats.brass);
  whistle.position.set(0.06, 1.02, 0.05);
  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.005, 6, 24), b.mats.redCloth);
  cord.position.set(0.02, 1.15, 0.03);
  for (const m of [pole, whistle, cord]) { m.castShadow = true; post.add(m); }
  scene.add(post);
  // Vòng dấu chân cháy xém quanh cột
  const paw = new THREE.MeshBasicMaterial({ color: 0x050303, transparent: true, opacity: 0.85, depthWrite: false });
  const pads: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = 1.75 + (i % 2) * 0.22;
    const flat = (x: number, z: number, s: number) => { const g = new THREE.CircleGeometry(s, 14); g.rotateX(-Math.PI / 2); g.translate(x, 0, z); g.rotateY(-a + Math.PI); g.translate(CENTER.x + Math.cos(a) * r, 0.012, CENTER.z + Math.sin(a) * r); pads.push(g); };
    flat(0, 0, 0.075);
    for (let k = 0; k < 4; k++) flat((k - 1.5) * 0.05, 0.1 - Math.abs(k - 1.5) * 0.022, 0.027);
  }
  const prints = new THREE.Mesh(mergeGeometries(pads), paw);
  pads.forEach((g) => g.dispose());
  scene.add(prints);
  // Chuồng kín cuối sân
  b.block('darkWood', 0, 0, N + 0.75, 2.3, 2.0, 1.1);
  for (let i = 0; i < 6; i++) b.block('bark', -0.95 + i * 0.38, 0.05, N + 1.32, 0.33, 1.85, 0.04, { solid: false });
  b.block('steel', 0, 1.0, N + 1.36, 2.2, 0.09, 0.03, { solid: false });
  const claw = tex.handPrints('#1a0a06', true);
  if (claw) b.plane(claw, 0, 0.7, N + 1.35, 1.7, 0.8, { transparent: true, opacity: 0.7 });
  for (let i = 0; i < 5; i++) b.cylinder('steel', -2.1 + i * 0.24, 0, N + 0.55 + (i % 2) * 0.12, 0.13, 0.09, 0.08, false, 18);

  // Gã buôn chó đứng sau tường rào, chỉ thấy bóng và đốm lửa thuốc trong nghi thức
  const shade = tex.silhouette();
  const trader = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.75), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false, ...(shade ? { map: shade } : {}) }));
  trader.position.set(2.6, 2.05, N + 0.55);
  scene.add(trader);
  const platform = { x: 2.6, z: N + 0.5 };
  b.block('bark', platform.x, 0, platform.z, 1.4, 1.2, 0.7);

  // Ba bóng chó
  const shadowDogs = [0, 1, 2].map(() => {
    const d = createDog();
    d.object.scale.setScalar(1.05);
    const mats: THREE.MeshStandardMaterial[] = [];
    d.object.traverse((o) => { if (!(o instanceof THREE.Mesh)) return; o.castShadow = false; const m = o.material as THREE.MeshStandardMaterial; if (!mats.includes(m)) mats.push(m); });
    for (const m of mats) { m.transparent = true; m.depthWrite = false; if (m.emissiveIntensity > 1) { m.emissive.setHex(0x58ff90); m.emissiveIntensity = 2.6; } else { m.color.setHex(0x020304); m.emissive.setHex(0x0a1a16); } }
    d.object.visible = false;
    scene.add(d.object);
    const lane = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 5.2), new THREE.MeshBasicMaterial({ color: 0xff3a1c, transparent: true, opacity: 0, depthWrite: false }));
    lane.geometry.rotateX(-Math.PI / 2);
    lane.geometry.translate(0, 0, 2.6);
    lane.position.y = 0.03;
    scene.add(lane);
    return { d, mats, lane, show: 0 };
  });
  const noseMark = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.58, 40, 1, 0, Math.PI * 2), new THREE.MeshBasicMaterial({ color: 0xffe070, transparent: true, opacity: 0, depthWrite: false }));
  noseMark.rotation.x = -Math.PI / 2;
  scene.add(noseMark);

  const door = new THREE.Group();
  door.position.set(0.5, 0, 0.5);
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.25, 0.05), b.mats.steel);
  sheet.position.y = 1.125;
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.2, 0.08), b.mats.black); m.position.set(-0.77 + i * 0.22, 1.12, 0); door.add(m); }
  door.add(sheet);
  door.visible = false;
  scene.add(door);

  scene.add(new THREE.HemisphereLight(0x8a90a0, 0x1a1512, 1.0));
  const moon = new THREE.DirectionalLight(0x90a0c0, 0.5);
  moon.position.set(5, 11, -3);
  scene.add(moon);
  const lights = [
    b.light(0xffc070, 9, 8, 4.2, 2.3, 3.5),
    b.light(0xffd090, 9, 9, -3.6, 2.5, -7.4),
    b.light(0xffd090, 9, 9, 3.7, 2.5, -2.6),
    b.light(0xff7040, 4, 6, 0, 2.2, N + 2.4),
    b.light(0xa8c0e0, 4, 7, -2.6, 2.6, 3.4),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.1 }));

  b.interactables.push(
    { id: 'xe-tai', pos: { x: -3.4, z: 3.9 }, radius: 0.85, label: 'Xe tải chở chó' },
    { id: 'vong-co', pos: { x: -2.2, z: 4.5 }, radius: 0.65, label: 'Đống vòng cổ' },
    { id: 'noi-lau', pos: { x: 3.6, z: 2.5 }, radius: 0.85, label: 'Bàn lẩu ăn dở: lấy hai lọ bột tiêu' },
    { id: 'chuong-kin', pos: { x: 0, z: -8.5 }, radius: 0.8, label: 'Chuồng kín cuối sân' },
    { id: 'dau-chan', pos: { x: 1.9, z: -4.6 }, radius: 0.7, label: 'Dấu chân cháy xém' },
    { id: 'cho-soi', pos: { x: -3.7, z: -8.3 }, radius: 0.85, label: 'Con chó sói gầy', needsAmNhan: true },
    { id: 'cai-coi', pos: { x: 0, z: -4.1 }, radius: 0.7, label: 'Thổi chiếc còi sắt: gọi con đầu đàn' },
    { id: 'kinh-kiem', pos: { x: -0.9, z: 2.3 }, radius: 0.75, label: 'Nói chuyện với Kinh Kiếm' },
    { id: 'ho-tu-trai', pos: { x: 1.7, z: 1.8 }, radius: 0.75, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 0.6, z: 5.0 }, radius: 0.8, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  let ritual: PackRitual | null = null;
  let freed = false;
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.6, z: 4.2 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -6.1, maxX: 6.1, minZ: N + 0.1, maxZ: 0.4 },
    door: { minX: -0.35, maxX: 1.35, minZ: 0.4, maxZ: 0.6 }, lair: { x: 0, z: -7 },
    enemySpawn: { x: 0, z: -7.4 }, fightStart: { x: 0.5, z: -1.6 },
    pack: { cages: cageAt.map((c) => c.stand), center: CENTER, box: { minX: -4, maxX: 4, minZ: -8.6, maxZ: -0.6 } },
    patrols: [],
    people: [
      { id: 'kinh-kiem', outfit: 'kinh-kiem', pos: { x: -1.3, z: 1.5 }, yaw: 0.5 },
      { id: 'ho-tu-trai', outfit: 'ho-tu', pos: { x: 2.1, z: 1.2 }, yaw: -0.4 },
    ],
    theme: 'trai-cho', dust: 0xa89880, warm: 0.3,
    intro: 'Ngoại ô, quá nửa đêm. Hai con chó canh cổng đã ngủ vì thịt tẩm thuốc. Đám coi trại bị trói trong chòi.',
    setSun() { /* vụ này không dùng nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { door.visible = closed; post.visible = !closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
    },
    setDread(v) { dread = v; },
    setPack(r) { ritual = r; },
    setBroken() { ritual = null; freed = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      sparkMat.opacity = eye * (0.7 + 0.2 * Math.sin(t * 3));
      sparks.forEach((m, i) => { m.position.y = 0.3 + i * 0.03 + Math.sin(t * 2 + i * 2) * 0.03; });
      cages.forEach((c, i) => {
        const open = freed || !!ritual?.cages[i]?.open;
        c.open += ((open ? 1 : 0) - c.open) * Math.min(1, dt * 5);
        c.hinge.rotation.y = -c.open * 1.9;
        const busy = ritual?.state === 'pack' && !open;
        const mine = ritual?.opening === i;
        c.ring.material.opacity = busy ? (mine ? 0.95 : 0.35 + 0.12 * Math.sin(t * 5)) : 0;
        c.ring.scale.setScalar(mine ? 1.4 - ritual!.open * 0.6 : 1);
        // Lồng mở thì con chó chạy ra cửa rồi biến khỏi sân
        const { d, home, ry } = dogs[i]!;
        const gone = open ? Math.min(1, c.open * 1.02) : 0;
        d.object.position.set(home.x + Math.sin(ry) * gone * 1.5, home.y, home.z + Math.cos(ry) * gone * 1.5);
        d.object.visible = gone < 0.97;
        d.object.rotation.y = ry + (open ? 0 : Math.sin(t * 0.6 + i * 2) * 0.35);
        d.animate(dt, 'idle', open ? 5 : 0);
      });
      const pack = ritual?.state === 'pack' ? ritual : null;
      shadowDogs.forEach((s, i) => {
        const h = pack?.hounds[i];
        const alive = !!h && h.state !== 'gone';
        s.show += ((alive ? 1 : 0) - s.show) * Math.min(1, dt * 9);
        s.d.object.visible = s.show > 0.03;
        const low = h?.state === 'crouch';
        const jump = h?.state === 'leap';
        if (h && alive) {
          const o = s.d.object;
          const yaw = low || jump ? Math.atan2(h.dir.x, h.dir.z) : Math.atan2(h.pos.x - o.position.x, h.pos.z - o.position.z + 1e-6);
          if (low || jump || Math.hypot(h.pos.x - o.position.x, h.pos.z - o.position.z) > 0.004) o.rotation.y = yaw;
          o.position.set(h.pos.x, low ? -0.14 : jump ? 0.28 : 0, h.pos.z);
          o.rotation.x = jump ? -0.18 : 0;
          s.lane.position.set(h.pos.x, 0.03, h.pos.z);
          s.lane.rotation.y = yaw;
          s.d.animate(dt, low || jump ? 'attack' : 'idle', jump ? 9 : low ? 0 : 4);
        }
        s.lane.material.opacity = low ? 0.18 + 0.4 * (1 - h!.t / 0.85) : jump ? 0.25 : 0;
        for (const m of s.mats) m.opacity = s.show * (m.emissiveIntensity > 1 ? 1 : 0.86);
      });
      const calm = ritual?.state === 'calm';
      noseMark.material.opacity = calm ? 0.75 + 0.2 * Math.sin(t * 9) : 0;
      if (calm) noseMark.position.set(CENTER.x + Math.sin(ritual!.nose) * 1.45, 0.035, CENTER.z + Math.cos(ritual!.nose) * 1.45);
      trader.material.opacity += ((pack ? 0.95 : 0) - trader.material.opacity) * Math.min(1, dt * 4);
      trader.rotation.z = Math.sin(t * 3) * 0.02;
      soup.position.y = 0.895 + Math.sin(t * 9) * 0.004;
      for (const x of lights) x.l.intensity = x.p * (0.95 + 0.05 * Math.sin(t * 6 + x.k)) * (1 - 0.25 * dread);
      if (door.visible) { const { l } = lights[0]!; l.position.set(-3.6, 2.5, -2.4); l.intensity = 7; const m = lights[4]!.l; m.position.set(3.4, 2.5, -7.6); m.intensity = 6; }
    },
    dispose: () => { dogs.forEach((x) => x.d.dispose()); shadowDogs.forEach((x) => x.d.dispose()); frameGeo.dispose(); leafGeo.dispose(); b.dispose(); },
  };
}
