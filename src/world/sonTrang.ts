import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SaltRitual } from '../core/saltRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { disposeTree, WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

const bend = (g: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => { g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); return g; };
const merge = (list: THREE.BufferGeometry[]) => { const flat = list.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }); const m = mergeGeometries(flat); flat.forEach((g) => g.dispose()); return m; };

/** Cừu non nằm gập chân: thân lông xù và đầu, chân sẫm. */
function lamb(wool: THREE.Material, dark: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const curls: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4;
    const h = (i % 9) / 8;
    const r = 0.055 + (i % 3) * 0.012;
    curls.push(bend(new THREE.SphereGeometry(r, 9, 7), Math.cos(a) * 0.135 * Math.sqrt(1 - (h * 0.8) ** 2), 0.13 + h * 0.14, Math.sin(a) * 0.23 * Math.sqrt(1 - (h * 0.7) ** 2)));
  }
  curls.push(bend(new THREE.SphereGeometry(0.17, 16, 12).scale(0.95, 0.85, 1.5), 0, 0.17, 0), bend(new THREE.SphereGeometry(0.065, 10, 8), 0, 0.42, 0.245));
  const darks = [
    bend(new THREE.SphereGeometry(0.07, 16, 12).scale(0.85, 0.95, 1.35), 0, 0.36, 0.32, 0.35),
    ...[-1, 1].flatMap((s) => [bend(new THREE.SphereGeometry(0.035, 10, 8).scale(1.7, 0.5, 0.8), s * 0.095, 0.39, 0.26, 0, 0, s * -0.3), bend(new THREE.CapsuleGeometry(0.024, 0.16, 4, 8), s * 0.09, 0.035, 0.26, Math.PI / 2), bend(new THREE.CapsuleGeometry(0.026, 0.13, 4, 8), s * 0.15, 0.035, -0.12, Math.PI / 2, s * 0.3)]),
  ];
  for (const [list, m] of [[curls, wool], [darks, dark]] as const) { const q = new THREE.Mesh(merge(list), m); q.castShadow = true; g.add(q); }
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), new THREE.MeshBasicMaterial({ color: 0xbfae7a })); e.position.set(s * 0.05, 0.385, 0.365); g.add(e); }
  return g;
}

/** Lồng sắt có mái nan, mở phía trước. */
function cageBars(w: number, h: number, d: number): THREE.BufferGeometry {
  const out: THREE.BufferGeometry[] = [];
  const bar = (x: number, z: number) => out.push(bend(new THREE.CylinderGeometry(0.012, 0.012, h, 5), x, h / 2, z));
  for (let i = 0; i <= 11; i++) { const x = -w / 2 + (w * i) / 11; bar(x, d / 2); bar(x, -d / 2); }
  for (let i = 1; i < 7; i++) { const z = -d / 2 + (d * i) / 7; bar(-w / 2, z); bar(w / 2, z); }
  for (const y of [0.02, h]) {
    for (const s of [-1, 1]) { out.push(bend(new THREE.BoxGeometry(w + 0.05, 0.04, 0.04), 0, y, (s * d) / 2)); out.push(bend(new THREE.BoxGeometry(0.04, 0.04, d + 0.05), (s * w) / 2, y, 0)); }
  }
  for (let i = 1; i < 8; i++) out.push(bend(new THREE.BoxGeometry(0.02, 0.02, d), -w / 2 + (w * i) / 8, h, 0));
  return merge(out);
}

/** Vọng Nguyệt Sơn Trang nửa đêm: phòng khách thơm mùi hương mê, bếp có hũ muối, kho sau nhốt hai dãy lồng cừu non. */
export function createSonTrang(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x07090a);
  scene.fog = new THREE.FogExp2(0x090d0c, 0.048);
  const N = -9.5;

  b.block('floorWood', 0, -0.1, 3.1, 12, 0.1, 4.9, { solid: false });
  b.block('rock', 0, -0.1, (N + 0.65) / 2, 12, 0.1, 0.65 - N, { solid: false, tile: 3 });
  b.block('ceiling', 0, 3, 3.1, 12.2, 0.1, 5, { solid: false });
  b.block('ceiling', 0, 3.3, (N + 0.65) / 2, 12.2, 0.1, 0.8 - N, { solid: false });
  b.wall('wallWarm', 'x', 5.5, -6, 6);
  b.wall('wallWarm', 'z', -6, 0.7, 5.5);
  b.wall('wallWarm', 'z', 6, 0.7, 5.5);
  b.wall('wallWarm', 'x', 0.7, -6, 6, [[0.6, 1.5]]);
  b.wall('wallWarm', 'z', -1.6, 0.7, 5.5, [[2.2, 1.2]]);
  b.wall('mud', 'x', N, -6, 6);
  b.wall('mud', 'z', -6, N, 0.7);
  b.wall('mud', 'z', 6, N, 0.7);
  for (let i = 0; i < 5; i++) b.block('darkWood', 0, 3.05, -0.6 - i * 2.1, 12, 0.22, 0.2, { solid: false });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.block('darkWood', s * 5.86, 0, -0.6 - i * 2.1, 0.12, 3.1, 0.2, { solid: false });

  // Phòng khách: sập gụ, bàn trà với lư hương, cóc vàng ba chân, cửa tròn nhìn ra trăng
  b.block('redWood', 4.55, 0, 3.6, 1.1, 0.42, 2.3);
  b.block('cloth', 4.55, 0.42, 3.6, 1.0, 0.07, 2.2, { solid: false });
  b.block('redWood', 5.12, 0.42, 3.6, 0.07, 0.5, 2.3, { solid: false });
  b.block('redWood', 2.2, 0, 4.7, 1.3, 0.62, 0.7);
  const urn = loft([[0, 0.05, 0.05], [0.03, 0.09, 0.09], [0.1, 0.105, 0.105], [0.15, 0.075, 0.075], [0.18, 0.095, 0.095]], { rows: 20, seg: 26 });
  urn.translate(2.2, 0.62, 4.65);
  b.add('brass', urn);
  for (const x of [1.8, 2.62]) b.cylinder('ceramic', x, 0.62, 4.6, 0.04, 0.028, 0.05, false, 14);
  // Cóc vàng: chỉ là đồ trang trí
  b.block('darkWood', -0.9, 0, 4.95, 0.7, 0.8, 0.6);
  const toad = [bend(new THREE.SphereGeometry(0.17, 24, 16).scale(1.1, 0.72, 1.15), -0.9, 0.93, 4.95), bend(new THREE.SphereGeometry(0.11, 20, 14).scale(1.15, 0.75, 1), -0.9, 1.05, 4.79)];
  for (const s of [-1, 1]) { toad.push(bend(new THREE.SphereGeometry(0.034, 12, 10), -0.9 + s * 0.065, 1.13, 4.77), bend(new THREE.CapsuleGeometry(0.035, 0.11, 4, 8), -0.9 + s * 0.14, 0.86, 4.83, 0.5)); }
  for (let i = 0; i < 12; i++) toad.push(bend(new THREE.SphereGeometry(0.018, 8, 6), -0.9 + Math.sin(i * 2.1) * 0.13, 1.03 + Math.cos(i * 1.3) * 0.025, 4.98 + Math.cos(i * 2.1) * 0.12));
  for (const g of toad) b.add('brass', g);
  for (let i = 0; i < 12; i++) b.cylinder('brass', -0.9 + Math.sin(i * 1.9) * 0.24, 0.8 + (i % 2) * 0.008, 4.95 + Math.cos(i * 1.9) * 0.2, 0.026, 0.026, 0.008, false, 12);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), new THREE.MeshBasicMaterial({ color: 0x1c2c40 }));
  disc.position.set(5.88, 1.75, 2.0); disc.rotation.y = -Math.PI / 2;
  const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(0.23, 32), new THREE.MeshBasicMaterial({ color: 0xf2e6c0 }));
  moonDisc.position.set(5.87, 1.95, 2.15); moonDisc.rotation.y = -Math.PI / 2;
  const frame = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.05, 10, 44), b.mats.redWood);
  frame.position.set(5.87, 1.75, 2.0); frame.rotation.y = Math.PI / 2;
  scene.add(disc, moonDisc, frame);
  const board = b.plane(tex.sign('VỌNG NGUYỆT', '#241008', '#d0a24a'), 2.3, 2.55, 5.38, 2.0, 0.42, { rotY: Math.PI });
  board.receiveShadow = false;
  b.block('steel', 0.7, 0, 5.4, 1.1, 2.15, 0.06, { solid: false });

  // Bếp: bệ lò, hũ muối, thớt, thùng rác
  b.block('white', -5.55, 0, 3.2, 0.8, 0.85, 3.6);
  b.block('marble', -5.55, 0.85, 3.2, 0.86, 0.05, 3.7, { solid: false });
  b.cylinder('black', -5.55, 0.9, 4.3, 0.24, 0.17, 0.11, false, 22);
  b.block('floorWood', -5.5, 0.9, 3.4, 0.42, 0.04, 0.6, { solid: false });
  b.block('steel', -5.42, 0.945, 3.4, 0.09, 0.012, 0.28, { solid: false, rotY: 0.4 });
  const jar = loft([[0, 0.1, 0.1], [0.05, 0.14, 0.14], [0.2, 0.15, 0.15], [0.27, 0.09, 0.09], [0.31, 0.11, 0.11]], { rows: 20, seg: 26 });
  jar.translate(-5.5, 0.9, 2.3);
  b.add('ceramic', jar);
  for (let i = 0; i < 3; i++) { const s = loft([[0, 0.07, 0.05], [0.05, 0.085, 0.06], [0.11, 0.06, 0.045], [0.14, 0.03, 0.025]], { rows: 8, seg: 16 }); s.translate(-5.3, 0.9, 2.5 + i * 0.17); b.add('white', s); }
  b.cylinder('steel', -2.4, 0, 4.9, 0.24, 0.19, 0.6, true, 20);
  const poster = b.plane(tex.missingPoster('TÌM TRẺ LẠC'), -2.42, 0.64, 4.85, 0.3, 0.4, { rotX: -1.1 });
  poster.rotation.z = 0.25;
  for (let i = 0; i < 4; i++) b.block('bark', -3.7 + i * 0.32, 1.9, 5.34, 0.04, 0.42, 0.04, { solid: false });
  b.block('darkWood', -3.2, 2.3, 5.34, 1.5, 0.05, 0.08, { solid: false });

  // Hai bể lươn sát vách kho
  const skin = tex.eelSkin();
  const eelMat = new THREE.MeshStandardMaterial({ color: skin ? 0xfff0d0 : 0x5a4a2a, roughness: 0.2, ...(skin ? { map: skin } : {}) });
  const tankWater = new THREE.MeshStandardMaterial({ color: 0x2c4a38, roughness: 0.08, transparent: true, opacity: 0.6, emissive: 0x0a1c12 });
  const eels: { m: THREE.Mesh; y: number; k: number }[] = [];
  const tanks = new THREE.Group();
  for (const s of [-1, 1]) {
    b.block('rock', s * 5.5, 0, -4.6, 0.12, 0.7, 2.6, { solid: false, tile: 1.2 });
    b.block('rock', s * 5.06, 0, -4.6, 0.12, 0.7, 2.6, { solid: false, tile: 1.2 });
    for (const z of [-5.9, -3.3]) b.block('rock', s * 5.45, 0, z, 0.9, 0.7, 0.12, { solid: false, tile: 1.2 });
    b.walls.push({ minX: s < 0 ? -6 : 5.0, maxX: s < 0 ? -5.0 : 6, minZ: -5.96, maxZ: -3.24, low: true });
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 2.5), tankWater);
    w.rotation.x = -Math.PI / 2;
    w.position.set(s * 5.48, 0.6, -4.6);
    tanks.add(w);
    for (let i = 0; i < 9; i++) {
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 1, 2, 3, 4].map((k) => new THREE.Vector3(Math.sin(k * 1.5 + i) * 0.13, k === 4 ? 0.13 : 0, -0.3 + k * 0.15))), 24, 0.042, 9);
      const m = new THREE.Mesh(g, eelMat);
      m.position.set(s * 5.5 + Math.sin(i * 2.3) * 0.18, 0.6, -5.5 + i * 0.22);
      m.rotation.y = i * 1.9;
      tanks.add(m);
      eels.push({ m, y: 0.585, k: i * 1.3 + s });
    }
  }
  scene.add(tanks);

  // Sáu lồng, hai dãy; lối giữa để trống
  const cageAt: Vec2[] = [{ x: -3.4, z: -8.2 }, { x: 0, z: -8.2 }, { x: 3.4, z: -8.2 }, { x: -3.4, z: -1.3 }, { x: 0.05, z: -1.75 }, { x: 3.4, z: -1.3 }];
  const spots: Vec2[] = cageAt.map((c) => ({ x: c.x, z: c.z < -5 ? c.z + 1.25 : c.z - 1.25 }));
  const bars = cageBars(1.5, 0.95, 0.95);
  const wool = new THREE.MeshStandardMaterial({ color: 0xa8a294, roughness: 1 });
  const face = new THREE.MeshStandardMaterial({ color: 0x2c2622, roughness: 0.8 });
  const childMat = new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const shade = tex.silhouette();
  if (shade) childMat.map = shade;
  const child = new THREE.PlaneGeometry(0.34, 0.6);
  const ringGeo = new THREE.RingGeometry(0.62, 0.74, 44);
  const cages = cageAt.map((c, i) => {
    const g = new THREE.Group();
    g.position.set(c.x, 0, c.z);
    if (c.z > -5) g.rotation.y = Math.PI;
    const m = new THREE.Mesh(bars, b.mats.steel);
    m.castShadow = true;
    const straw = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.05, 0.9), b.mats.thatch);
    straw.position.y = 0.03;
    g.add(m, straw);
    const flock = [0, 1].slice(0, i === 1 || i === 4 ? 1 : 2).map((k) => {
      const l = lamb(wool, face);
      l.position.set(flockX(i, k), 0.05, -0.08);
      l.rotation.y = (k ? -0.5 : 0.4) + i * 0.13;
      l.scale.setScalar(0.92 + ((i + k) % 3) * 0.07);
      for (let q = 0; q < 2; q++) { const s = new THREE.Mesh(child, childMat); s.position.set(0, 0.36, 0); s.rotation.y = q * 1.57; s.renderOrder = 3; l.add(s); }
      g.add(l);
      return l;
    });
    scene.add(g);
    b.walls.push({ minX: c.x - 0.8, maxX: c.x + 0.8, minZ: c.z < -5 ? N : c.z - 0.52, maxZ: c.z + 0.52, low: true });
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xff3a1c, transparent: true, opacity: 0, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(spots[i]!.x, 0.035, spots[i]!.z);
    scene.add(ring);
    return { g, flock, ring };
  });
  function flockX(i: number, k: number): number { return i === 1 || i === 4 ? 0.1 : -0.34 + k * 0.68; }

  // Thau nước ngải cứu, huy hiệu kẹt khe cửa
  const basin = new THREE.Group();
  basin.position.set(0, 0, -4.9);
  scene.add(basin);
  const pot = new THREE.Mesh(loft([[0, 0.2, 0.2], [0.1, 0.27, 0.27], [0.13, 0.29, 0.29]], { rows: 8, seg: 30 }), b.mats.brass);
  const brew = new THREE.Mesh(new THREE.CircleGeometry(0.255, 28), new THREE.MeshStandardMaterial({ color: 0x3a4a22, roughness: 0.12 }));
  brew.rotation.x = -Math.PI / 2;
  brew.position.y = 0.1;
  pot.castShadow = true;
  basin.add(pot, brew);
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.006, 0.03), b.mats.leaf); m.position.set(Math.sin(i * 2.2) * 0.15, 0.105, Math.cos(i * 2.2) * 0.15); m.rotation.y = i; basin.add(m); }
  b.cylinder('redCloth', 1.72, 0.004, 0.42, 0.055, 0.055, 0.01, false, 18);
  for (let i = 0; i < 5; i++) b.add('white', bend(new THREE.SphereGeometry(0.03, 8, 6), 1.8 + (i % 3) * 0.035, 0.02, 0.36 + (i % 2) * 0.05));

  // Vệt nhớt và gò nền cộm lên theo con lươn
  const slime = new THREE.MeshStandardMaterial({ color: 0x2c3a1c, roughness: 0.05, transparent: true, opacity: 0.5, depthWrite: false });
  const blots = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.27, 20), slime); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; });
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.5, 26, 14, 0, Math.PI * 2, 0, Math.PI / 2), b.mats.stone);
  hump.scale.set(1, 0.34, 1);
  hump.castShadow = true;
  hump.visible = false;
  scene.add(hump);
  const puffMap = tex.glow();
  const smoke = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ color: 0xc8a8c0, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, ...(puffMap ? { map: puffMap } : {}) })); scene.add(m); return m; });

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.25, 0.08), b.mats.darkWood);
  door.position.set(0.6, 1.125, 0.7);
  door.visible = false;
  scene.add(door);

  scene.add(new THREE.HemisphereLight(0x8c9a92, 0x1c1812, 1.05));
  const lights = [
    b.light(0xffb870, 8, 8, 2.4, 2.4, 3.2),
    b.light(0xffd8a0, 7, 7, -3.9, 2.4, 3.2),
    b.light(0xb8d8b0, 8, 9, -2.6, 2.7, -5.0),
    b.light(0xffc890, 7, 9, 2.6, 2.7, -5.0),
    b.light(0x9ab8d8, 4, 6, 5.0, 2.0, 1.9),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.7 }));

  b.interactables.push(
    { id: 'lu-huong', pos: { x: 2.2, z: 3.9 }, radius: 0.9, label: 'Lư hương còn nghi ngút khói' },
    { id: 'to-tim-nguoi', pos: { x: -2.6, z: 4.2 }, radius: 0.85, label: 'Tờ giấy vò nát trong thùng rác' },
    { id: 'hu-muoi', pos: { x: -4.7, z: 2.5 }, radius: 0.95, label: 'Hũ muối trong bếp: lấy ba gói' },
    { id: 'be-luon', pos: { x: -4.4, z: -4.6 }, radius: 1.0, label: 'Bể nuôi lươn vọng nguyệt' },
    { id: 'huy-hieu', pos: { x: 1.9, z: 0.0 }, radius: 0.75, label: 'Thứ gì kẹt ở khe cửa kho' },
    { id: 'cuu-non', pos: { x: 3.2, z: -2.6 }, radius: 0.95, label: 'Con cừu non nhìn bạn chằm chằm', needsAmNhan: true },
    { id: 'nuoc-ngai', pos: { x: 0, z: -5.3 }, radius: 0.95, label: 'Rưới nước ngải cứu trước lồng: gọi nó ra' },
    { id: 'hoa-tong', pos: { x: 3.5, z: 3.0 }, radius: 0.8, label: 'Nhìn ông chủ trang đang ngủ' },
    { id: 'ho-tu-trang', pos: { x: -0.4, z: 1.8 }, radius: 0.8, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 0.7, z: 4.8 }, radius: 0.75, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  let ritual: SaltRitual | null = null;
  let hurt = 0;
  let lastAt = 0;
  const bump = Array.from({ length: 6 }, () => 0);
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.7, z: 3.9 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.9, maxX: 5.9, minZ: -9.4, maxZ: 0.6 },
    door: { minX: -0.15, maxX: 1.35, minZ: 0.6, maxZ: 0.8 }, lair: { x: 0, z: -5 },
    enemySpawn: { x: 0, z: -6.4 }, fightStart: { x: 0, z: -3.4 },
    salt: { spots },
    patrols: [],
    people: [
      { id: 'hoa-tong', outfit: 'hoa-tong', pos: { x: 4.5, z: 4.45 }, yaw: 0, pose: 'down', y: 0.52 },
      { id: 'ho-tu-trang', outfit: 'ho-tu', pos: { x: -1.1, z: 1.4 }, yaw: 1.0 },
    ],
    theme: 'son-trang', dust: 0xa8b090, warm: 0.35,
    intro: 'Nửa đêm, chủ trang ngủ say vì lá bùa bạn đưa. Ngoài kho sau có tiếng trẻ khóc rất nhỏ.',
    setSun() { /* vụ này không dùng nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { door.visible = closed; basin.visible = !closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
    },
    setDread(v) { dread = v; },
    setSalt(r) {
      if (r && r.broken > hurt) { hurt = r.broken; bump[lastAt] = 1; }
      if (r && r.state === 'rise') lastAt = r.at;
      if (!r) hurt = 0;
      ritual = r;
    },
    setBroken() { ritual = null; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      childMat.opacity = eye * (0.6 + 0.12 * Math.sin(t * 2));
      eels.forEach((e) => { e.m.position.y = e.y + Math.sin(t * 1.3 + e.k) * 0.03; e.m.rotation.y += dt * 0.12 * Math.sin(e.k); });
      smoke.forEach((m, i) => { const k = (t * 0.16 + i / 7) % 1; m.position.set(2.2 + Math.sin(t + i) * 0.07 * (1 + k), 0.82 + k * 1.1, 4.65); m.scale.setScalar(0.5 + k * 1.6); m.material.opacity = 0.16 * (1 - k); m.rotation.y = i; });
      cages.forEach((c, i) => {
        bump[i] = Math.max(0, bump[i]! - dt * 1.4);
        const near = ritual && ritual.at === i && ritual.state !== 'creep';
        const danger = near && ritual!.state === 'rise';
        c.g.rotation.z = Math.sin(t * 40) * 0.05 * bump[i]!;
        c.g.position.y = 0.06 * bump[i]!;
        // Lồng bị nhắm tới thì cừu co lại run rẩy
        c.flock.forEach((l, k) => { l.position.z += ((near ? -0.2 : -0.08) - l.position.z) * Math.min(1, dt * 7); l.position.x = flockX(i, k) + (near ? Math.sin(t * 44 + k) * 0.006 : 0); l.rotation.x = Math.sin(t * 1.1 + i + k * 2) * 0.03; });
        c.ring.material.opacity = danger ? 0.8 + 0.2 * Math.sin(t * 18) : 0;
        c.ring.scale.setScalar(danger ? 0.7 + ritual!.rise / ritual!.riseTotal : 1);
      });
      blots.forEach((m, i) => { const p = ritual?.trail[i]; m.visible = !!p; if (p) { m.position.set(p.x, 0.015 + i * 0.0006, p.z); m.scale.set(0.6 + ((i * 7) % 5) * 0.12, 0.6 + ((i * 3) % 4) * 0.15, 1); } });
      hump.visible = !!ritual && (ritual.state === 'creep' || ritual.state === 'pause');
      if (ritual) { hump.position.set(ritual.pos.x, -0.02, ritual.pos.z); hump.scale.y = 0.34 + 0.05 * Math.sin(t * 16); }
      for (const x of lights) x.l.intensity = x.p * (0.95 + 0.05 * Math.sin(t * 7 + x.k)) * (1 - 0.3 * dread);
      if (door.visible) ([[0, -4.0, -8.0], [1, 4.0, -1.6]] as const).forEach(([n, x, z]) => { const { l } = lights[n]!; l.position.set(x, 2.5, z); l.intensity = 5; });
    },
    dispose: () => { door.geometry.dispose(); disposeTree(tanks); b.dispose(); },
  };
}
