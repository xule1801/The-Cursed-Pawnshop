import * as THREE from 'three';
import type { SkinRitual } from '../core/skinRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { disposeTree, WorldBuilder, type CaseWorld, type Mats } from './kit';
import * as tex from './textures';

const N = -9.7;
const VICTIM: Vec2 = { x: 0, z: -5.2 };
const RIVER: Vec2 = { x: -5.2, z: -8.9 };

/** Ô tô con: thân vuốt cong, kính tối, gầm hở cho thứ khác chui vào. Đầu xe hướng +x. */
export function car(paint: THREE.Material, m: Mats, glassMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, k: THREE.Material, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(geo, k); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  const profile = (pts: readonly (readonly [number, number])[], w: number, bevel: number) => {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const e = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 10 });
    e.translate(0, 0, -w / 2);
    return e;
  };
  // Thân dưới khoét hốc bánh
  const arch = (cx: number): [number, number][] => Array.from({ length: 9 }, (_, i) => { const a = Math.PI - (i * Math.PI) / 8; return [cx + Math.cos(a) * 0.4, 0.34 + Math.sin(a) * 0.36]; });
  add(profile([[-2.05, 0.34], ...arch(-1.3), ...arch(1.32), [2.08, 0.34], [2.14, 0.55], [2.02, 0.74], [1.1, 0.86], [-1.75, 0.9], [-2.1, 0.8]], 1.56, 0.07), paint);
  add(profile([[1.02, 0.9], [0.38, 1.36], [-0.85, 1.4], [-1.6, 0.94]], 1.3, 0.05), glassMat);
  add(profile([[0.34, 1.37], [0.3, 1.43], [-0.82, 1.46], [-0.9, 1.4]], 1.28, 0.04), paint);
  for (const s of [-1, 1]) {
    for (const x of [-0.3]) add(new THREE.BoxGeometry(0.07, 0.5, 0.03), paint, x, 1.12, s * 0.7);
    for (const x of [-1.3, 1.32]) {
      const w = add(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 26), m.black, x, 0.32, s * 0.72);
      w.rotation.x = Math.PI / 2;
      const hub = add(new THREE.CylinderGeometry(0.18, 0.18, 0.21, 10), m.steel, x, 0.32, s * 0.725);
      hub.rotation.x = Math.PI / 2;
    }
    add(new THREE.BoxGeometry(0.12, 0.09, 0.2), paint, 0.72, 0.98, s * 0.9);
    add(new THREE.BoxGeometry(0.2, 0.03, 0.02), m.steel, -0.02, 0.8, s * 0.86);
    const lamp = add(new THREE.SphereGeometry(0.12, 18, 12), new THREE.MeshBasicMaterial({ color: 0xfff0d0 }), 2.08, 0.64, s * 0.58);
    lamp.scale.set(0.5, 0.7, 1.3);
    lamp.castShadow = false;
    add(new THREE.BoxGeometry(0.04, 0.1, 0.32), new THREE.MeshBasicMaterial({ color: 0x9a0c08 }), -2.14, 0.74, s * 0.56).castShadow = false;
  }
  add(new THREE.BoxGeometry(0.05, 0.12, 0.7), m.black, 2.17, 0.5, 0);
  add(new THREE.BoxGeometry(0.02, 0.12, 0.42), m.white, 2.2, 0.38, 0);
  add(new THREE.BoxGeometry(0.02, 0.12, 0.42), m.white, -2.17, 0.56, 0);
  return g;
}

/** Đường vắng ven sông: hai chiếc xe đỗ lệch, xe tải hỏng, cống thoát nước, mép cỏ dốc xuống dòng nước đen. */
export function createDuongVang(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x05070b);
  scene.fog = new THREE.FogExp2(0x080b10, 0.05);

  // Mặt đường chạy ngang, lề cỏ, sông ở xa
  b.block('rock', 0, -0.1, -3.3, 26, 0.1, 8.6, { solid: false, tile: 2.4 });
  b.block('dirt', 0, -0.12, 3.6, 26, 0.12, 5.4, { solid: false, tile: 3 });
  b.block('dirt', 0, -0.12, -9.3, 26, 0.12, 3.4, { solid: false, tile: 3 });
  for (let i = -4; i <= 4; i++) b.block('white', i * 2.8, 0.002, -3.4, 1.3, 0.008, 0.12, { solid: false });
  for (const z of [0.55, -7.35]) b.block('white', 0, 0.002, z, 26, 0.008, 0.1, { solid: false });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(60, 26), new THREE.MeshStandardMaterial({ color: 0x07131a, roughness: 0.12, metalness: 0.2, ...(tex.ripples() ? { bumpMap: tex.ripples()!, bumpScale: 4 } : {}) }));
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -0.9, -23.6);
  scene.add(water);
  b.block('dirt', 0, -1.2, -10.9, 26, 1.0, 1.2, { solid: false, tile: 3 });
  // Tường vô hình hai đầu đường: dải chắn bê tông công trình
  const jersey = (x: number, z: number, along: 'x' | 'z') => {
    const s = new THREE.Shape([[-0.3, 0], [0.3, 0], [0.28, 0.16], [0.12, 0.36], [0.09, 0.84], [-0.09, 0.84], [-0.12, 0.36], [-0.28, 0.16]].map(([a, b2]) => new THREE.Vector2(a, b2)));
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.36, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 });
    g.setIndex(Array.from({ length: g.attributes.position!.count }, (_, i) => i));
    g.translate(0, 0, -0.68);
    if (along === 'x') g.rotateY(Math.PI / 2);
    g.translate(x, 0, z);
    b.add('rock', g);
  };
  for (const s of [-1, 1]) {
    for (let i = 0; i < 11; i++) jersey(s * 6.1, 5.1 - i * 1.42, 'z');
    b.walls.push({ minX: s < 0 ? -6.8 : 5.85, maxX: s < 0 ? -5.85 : 6.8, minZ: -10.4, maxZ: 6, low: true });
  }
  for (let i = 0; i < 9; i++) jersey(-5.6 + i * 1.42, 5.75, 'x');
  b.walls.push({ minX: -6.8, maxX: 6.8, minZ: 5.5, maxZ: 6.4, low: true });
  // Hộ lan tôn dọc lề, chừa một khoảng để ra bãi đỗ
  for (const [a, z] of [[-6, -0.35], [1.35, 6]] as const) {
    b.block('steel', (a + z) / 2, 0.42, 0.7, z - a, 0.3, 0.07, { solid: false });
    b.block('black', (a + z) / 2, 0.55, 0.66, z - a, 0.03, 0.02, { solid: false });
    for (let x = a + 0.2; x < z; x += 1.35) b.block('steel', x, 0, 0.75, 0.08, 0.72, 0.1, { solid: false });
    b.walls.push({ minX: a, maxX: z, minZ: 0.6, maxZ: 0.8, low: true });
  }
  b.walls.push({ minX: -6.4, maxX: 6.4, minZ: -10.4, maxZ: N, low: true });
  // Cỏ lau mép sông
  const reeds: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 260; i++) {
    const x = -12 + ((i * 7.31) % 24);
    const z = -9.95 - ((i * 3.7) % 1.1);
    const h = 0.6 + ((i * 13) % 9) * 0.09;
    const g = new THREE.ConeGeometry(0.016, h, 4);
    g.rotateZ(Math.sin(i * 3.3) * 0.22);
    g.rotateX(Math.cos(i * 2.1) * 0.18);
    g.translate(x, h / 2 - 0.05, z);
    reeds.push(g);
  }
  for (const g of reeds) b.add('leaf', g);
  // Cây trơ hai bên bãi đỗ và bên kia đường
  for (const [x, z, h] of [[-9.2, 4.5, 5.5], [9.4, 3.2, 6.2], [-8.8, -9.2, 5], [8.6, -10.2, 6], [-3.4, 8.6, 6], [4.2, 8.4, 5.4]] as const) {
    b.cylinder('bark', x, 0, z, 0.09, 0.2, h, false, 9);
    for (let i = 0; i < 9; i++) { const g = new THREE.CylinderGeometry(0.012, 0.05, 1.7, 5); g.translate(0, 0.85, 0); g.rotateZ(0.9 - i * 0.05); g.rotateY(i * 2.4); g.translate(x, h * (0.45 + i * 0.06), z); b.add('bark', g); }
  }
  // Cột đèn đường, cái còn cái hỏng
  for (const x of [-4.6, 5.0]) { b.cylinder('steel', x, 0, -7.9, 0.05, 0.08, 4.6, false, 10); b.block('steel', x, 4.55, -7.3, 0.08, 0.07, 1.3, { solid: false }); b.block('black', x, 4.45, -6.7, 0.2, 0.1, 0.5, { solid: false }); b.walls.push({ minX: x - 0.12, maxX: x + 0.12, minZ: -8.02, maxZ: -7.78, low: true }); }
  const bulb = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.44), new THREE.MeshBasicMaterial({ color: 0xffd8a0 }));
  bulb.rotation.x = Math.PI / 2;
  bulb.position.set(5.0, 4.44, -6.7);
  scene.add(bulb);

  // ----- Xe cộ -----
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x080c10, roughness: 0.08, metalness: 0.3 });
  const maCar = car(new THREE.MeshStandardMaterial({ color: 0x3c1214, roughness: 0.3, metalness: 0.45 }), b.mats, glassMat);
  maCar.position.set(3.7, 0, -4.2);
  maCar.rotation.y = 0.0;
  const luongCar = car(new THREE.MeshStandardMaterial({ color: 0x35404a, roughness: 0.4, metalness: 0.4 }), b.mats, glassMat);
  luongCar.position.set(-3.9, 0, -2.2);
  scene.add(maCar, luongCar);
  b.walls.push({ minX: 1.55, maxX: 5.85, minZ: -5.1, maxZ: -3.3, low: true }, { minX: -5.85, maxX: -1.75, minZ: -3.1, maxZ: -1.3, low: true });
  // Cửa xe Mã lão Tam còn mở, trong xe hắt ánh đèn radio
  const flap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.75, 0.95), maCar.children[0] instanceof THREE.Mesh ? maCar.children[0].material as THREE.Material : b.mats.redCloth);
  flap.position.set(4.35, 0.75, -2.82);
  flap.rotation.y = 0.25;
  flap.castShadow = true;
  scene.add(flap);
  // Xe tải chết máy sát mép đường
  b.block('steel', 3.9, 0.75, -8.7, 3.6, 1.7, 1.7, { solid: false });
  b.block('ceramic', 1.55, 0.55, -8.7, 1.1, 1.45, 1.6, { solid: false });
  b.block('black', 1.0, 1.25, -8.7, 0.04, 0.55, 1.35, { solid: false });
  for (const x of [1.6, 3.4, 5.1]) for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(0.38, 0.38, 0.24, 24); g.rotateX(Math.PI / 2); g.translate(x, 0.38, -8.7 + s * 0.72); b.add('black', g); }
  b.walls.push({ minX: 0.95, maxX: 5.85, minZ: N, maxZ: -7.8, low: false });
  // Miệng cống dưới lề
  const pipe = new THREE.CylinderGeometry(0.5, 0.5, 0.9, 30, 1, true);
  pipe.rotateX(Math.PI / 2);
  pipe.translate(-1.9, 0.36, -9.45);
  b.add('stone', pipe);
  const maw = new THREE.Mesh(new THREE.CircleGeometry(0.48, 30), new THREE.MeshBasicMaterial({ color: 0x010203 }));
  maw.position.set(-1.9, 0.36, -9.05);
  scene.add(maw);
  b.block('stone', -1.9, 0, -9.35, 1.5, 0.95, 0.5, { solid: false });
  b.walls.push({ minX: -2.7, maxX: -1.1, minZ: N, maxZ: -8.95, low: true });
  // Biển cảnh báo, nón, bộ đồ nghề giả ma của Hổ Tử
  const tri = new THREE.CylinderGeometry(0.34, 0.34, 0.03, 3);
  tri.rotateX(Math.PI / 2);
  tri.translate(5.1, 0.32, 0.2);
  b.add('redCloth', tri);
  for (const x of [-0.75, 1.75]) { b.cylinder('redCloth', x, 0, 0.98, 0.03, 0.15, 0.48, false, 18); b.cylinder('white', x, 0.2, 0.98, 0.075, 0.1, 0.1, false, 18); }

  // Bãi đất phía trước: bàn gấp hồ sơ, vali dao giả
  b.block('steel', -3.3, 0.68, 3.4, 1.3, 0.04, 0.7, { solid: false });
  for (const [x, z] of [[-3.85, 3.12], [-2.75, 3.12], [-3.85, 3.68], [-2.75, 3.68]] as const) b.block('steel', x, 0, z, 0.04, 0.68, 0.04, { solid: false });
  b.walls.push({ minX: -3.98, maxX: -2.62, minZ: 3.02, maxZ: 3.78, low: true });
  for (let i = 0; i < 5; i++) b.block('paper', -3.5 + (i % 3) * 0.24, 0.722 + i * 0.003, 3.36 + (i % 2) * 0.12, 0.2, 0.003, 0.28, { solid: false, rotY: i * 0.5 });
  for (let i = 0; i < 9; i++) b.cylinder('white', -2.9 + Math.sin(i * 2) * 0.05, 0.725, 3.6 + Math.cos(i * 2) * 0.04, 0.005, 0.005, 0.05, false, 6);
  b.block('steel', 3.0, 0, 3.5, 0.7, 0.55, 0.5);
  b.block('black', 3.0, 0.55, 3.5, 0.5, 0.07, 0.34, { solid: false });
  b.block('steel', 3.0, 0.625, 3.5, 0.2, 0.008, 0.028, { solid: false, rotY: 0.3 });

  // Con dao thật nằm trên đường, rung lên
  const knife = new THREE.Group();
  const hide = tex.oldHide();
  const hideMat = new THREE.MeshStandardMaterial({ color: hide ? 0xffffff : 0xb08a4c, roughness: 0.6, ...(hide ? { map: hide } : {}) });
  const edge = new THREE.Shape();
  edge.moveTo(0, -0.02); edge.quadraticCurveTo(0.13, -0.035, 0.22, 0.045); edge.quadraticCurveTo(0.12, 0.022, 0, 0.022);
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(edge, { depth: 0.006, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xb8c0c4, metalness: 0.85, roughness: 0.25 }));
  blade.rotation.x = -Math.PI / 2;
  const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.12, 6, 14), hideMat);
  grip.rotation.z = Math.PI / 2;
  grip.position.set(-0.08, 0.005, 0);
  knife.add(blade, grip);
  knife.position.set(-0.2, 0.03, -6.6);
  knife.scale.setScalar(1.7);
  scene.add(knife);
  const aura = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ color: 0xff5a30, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, ...(tex.glow() ? { map: tex.glow()! } : {}) }));
  aura.rotation.x = -Math.PI / 2;
  aura.position.set(-0.3, 0.02, -6.6);
  scene.add(aura);

  // Vệt ướt uốn từ con dao vào gầm xe
  const wet = new THREE.MeshStandardMaterial({ color: 0x1c0506, roughness: 0.2, transparent: true, opacity: 0.8, depthWrite: false });
  const smear = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.3, -6.5], [0.5, -6.1], [0.75, -5.6], [1.4, -5.5], [1.7, -5.0], [2.6, -4.7]].map(([x, z]) => new THREE.Vector3(x, 0, z))), 60, 0.085, 8), wet);
  smear.scale.y = 0.02;
  smear.position.y = 0.008;
  scene.add(smear);

  // Cánh tay da: ống dẹt vươn từ gầm xe, năm ngón dài ở đầu
  const holes: Vec2[] = [{ x: 3.4, z: -5.15 }, { x: -3.7, z: -3.15 }, { x: 3.2, z: -7.9 }, { x: -1.9, z: -9.0 }];
  const armG = new THREE.Group();
  armG.visible = false;
  scene.add(armG);
  const SEGS = 26;
  const RIM = 10;
  const armGeo = new THREE.BufferGeometry();
  const pos = new Float32Array((SEGS + 1) * (RIM + 1) * 3);
  const uvs: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= SEGS; j++) for (let i = 0; i <= RIM; i++) {
    uvs.push(i / RIM, j / 6);
    if (j < SEGS && i < RIM) { const k = j * (RIM + 1) + i; idx.push(k, k + 1, k + RIM + 1, k + 1, k + RIM + 2, k + RIM + 1); }
  }
  armGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  armGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  armGeo.setIndex(idx);
  const skinMat = new THREE.MeshStandardMaterial({ color: hide ? 0xffffff : 0xb89456, roughness: 0.5, side: THREE.DoubleSide, emissive: 0x201004, ...(hide ? { map: hide } : {}) });
  const armMesh = new THREE.Mesh(armGeo, skinMat);
  armMesh.frustumCulled = false;
  armMesh.castShadow = true;
  const palm = new THREE.Group();
  const fingers = [-2, -1, 0, 1, 2].map((k) => {
    const f = new THREE.Group();
    const g = loft([[0, 0.034, 0.018], [0.16, 0.026, 0.015], [0.32, 0.022, 0.012], [0.44, 0.004, 0.004]], { rows: 14, seg: 12 });
    g.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(g, skinMat);
    m.castShadow = true;
    f.add(m);
    f.position.set(k * 0.06, 0, 0.1 - Math.abs(k) * 0.025);
    f.rotation.y = k * 0.22;
    palm.add(f);
    return f;
  });
  const flat = new THREE.SphereGeometry(0.17, 22, 14);
  flat.scale(0.95, 0.22, 1.05);
  palm.add(new THREE.Mesh(flat, skinMat));
  armG.add(armMesh, palm);
  const scrap = new THREE.Group();
  const scrapGeo = loft([[-0.2, 0.01, 0.01], [-0.14, 0.09, 0.035], [0, 0.11, 0.05], [0.14, 0.09, 0.035], [0.2, 0.01, 0.01]], { rows: 20, seg: 20 });
  scrapGeo.rotateX(Math.PI / 2);
  const scrapMesh = new THREE.Mesh(scrapGeo, skinMat);
  scrapMesh.castShadow = true;
  scrap.add(scrapMesh);
  scrap.visible = false;
  scene.add(scrap);
  const rings = [...holes, VICTIM].map((h, i) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.74, 44), new THREE.MeshBasicMaterial({ color: i === holes.length ? 0xff3a1c : 0xffa040, transparent: true, opacity: 0, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(h.x, 0.03, h.z);
    scene.add(m);
    return m;
  });
  const mark = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.5, 40), new THREE.MeshBasicMaterial({ color: 0xffe070, transparent: true, opacity: 0, depthWrite: false }));
  mark.rotation.x = -Math.PI / 2;
  scene.add(mark);

  // Thanh chắn công trình kéo ngang lối ra lúc đấu
  const gate = new THREE.Group();
  gate.position.set(0.5, 0, 0.7);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.22, 0.06), i % 2 ? b.mats.white : b.mats.redCloth); m.position.set(-0.72 + i * 0.29, 0.78, 0); gate.add(m); }
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.9, 0.4), b.mats.steel); m.position.set(s * 0.7, 0.45, 0); gate.add(m); }
  gate.visible = false;
  scene.add(gate);

  scene.add(new THREE.HemisphereLight(0x7c8ca4, 0x1c1a15, 1.5));
  const moon = new THREE.DirectionalLight(0x8aa0c8, 1.1);
  moon.position.set(-6, 10, -4);
  scene.add(moon);
  const lights = [
    b.light(0xffd8a0, 16, 12, 5.0, 4.2, -6.4),
    b.light(0xfff0d0, 9, 9, -0.6, 1.3, -2.4),
    b.light(0xffe0b0, 8, 8, -3.0, 2.4, 3.3),
    b.light(0xff5a30, 2.5, 5, -0.2, 0.7, -6.6),
    b.light(0x58c0a0, 2.5, 4, 3.6, 1.1, -3.0),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 1.9 }));

  b.interactables.push(
    { id: 'ho-so', pos: { x: -3.3, z: 2.4 }, radius: 0.85, label: 'Hồ sơ của Lương ca' },
    { id: 'dao-gia', pos: { x: 2.2, z: 3.4 }, radius: 0.85, label: 'Con dao trong vali của Hứa Tư Hiền' },
    { id: 'radio', pos: { x: 5.2, z: -2.7 }, radius: 0.8, label: 'Radio trong xe vẫn rè' },
    { id: 'hop-go', pos: { x: 3.3, z: -2.7 }, radius: 0.75, label: 'Hộp gỗ trên ghế phụ: lấy hộp' },
    { id: 'vet-keo', pos: { x: 1.0, z: -6.2 }, radius: 0.75, label: 'Vệt ướt bò vào gầm xe' },
    { id: 'bao-chuoi', pos: { x: -1.2, z: -7.1 }, radius: 0.75, label: 'Lớp da bọc chuôi dao', needsAmNhan: true },
    { id: 'con-dao', pos: { x: -0.2, z: -7.4 }, radius: 0.75, label: 'Ép con dao hiện hình: gọi nó ra' },
    { id: 'ma-lao-tam', pos: { x: 0, z: -4.3 }, radius: 0.7, label: 'Nói chuyện với Mã lão Tam' },
    { id: 'luong-ca', pos: { x: -1.6, z: 2.9 }, radius: 0.75, label: 'Nói chuyện với Lương ca' },
    { id: 'ho-tu-duong', pos: { x: 0.6, z: 2.2 }, radius: 0.75, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 4.6, z: 4.6 }, radius: 0.85, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  let ritual: SkinRitual | null = null;
  let taken = false;
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const P = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const side = new THREE.Vector3();
  const stretch = (r: SkinRitual) => {
    const h = r.hole;
    const tip = r.tip;
    const wild = r.state === 'tug' && r.jerk === 'jerk';
    const warn = r.state === 'tug' && r.jerk === 'warn';
    // Bị kéo thì cánh tay căng thẳng và lùi dần khỏi đầu nạn nhân
    p0.set(h.x, 0.18, h.z);
    p1.set(tip.x, r.state === 'tug' ? 0.55 : 0.2 + r.reach * 0.55, tip.z);
    dir.subVectors(p1, p0).setY(0);
    const len = Math.max(0.05, dir.length());
    dir.divideScalar(len);
    side.set(dir.z, 0, -dir.x);
    const slack = r.state === 'tug' ? (wild ? 0.2 : 0.05 * (1 - r.strain)) : 0.32;
    for (let j = 0; j <= SEGS; j++) {
      const k = j / SEGS;
      P.lerpVectors(p0, p1, k);
      P.addScaledVector(side, Math.sin(k * 9 - t * (wild ? 34 : 4)) * slack * Math.sin(k * Math.PI) * Math.min(1, len / 2));
      P.y += Math.sin(k * Math.PI) * (r.state === 'tug' ? 0.12 : 0.22) + (warn ? Math.sin(t * 60 + k * 20) * 0.025 : 0);
      const w = 0.1 + 0.05 * Math.sin(k * 11 + 1) * (1 - k) + (1 - k) * 0.07;
      for (let i = 0; i <= RIM; i++) {
        const a = (i / RIM) * Math.PI * 2;
        const o = (j * (RIM + 1) + i) * 3;
        const c = Math.cos(a) * w;
        pos[o] = P.x + side.x * c;
        pos[o + 1] = Math.max(0.02, P.y + Math.sin(a) * w * 0.38);
        pos[o + 2] = P.z + side.z * c;
      }
    }
    armGeo.attributes.position!.needsUpdate = true;
    armGeo.computeVertexNormals();
    palm.position.copy(P);
    palm.rotation.y = Math.atan2(dir.x, dir.z);
    palm.rotation.x = r.state === 'tug' ? -0.35 : 0.15;
    fingers.forEach((f, i) => { f.rotation.x = r.state === 'tug' ? -0.5 + Math.sin(t * 26 + i) * 0.35 : 0.15 + Math.sin(t * 5 + i * 1.3) * 0.28; });
    skinMat.emissive.setHex(warn ? 0x8a2a08 : wild ? 0xa01008 : 0x201004);
  };
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 3.9, z: 4.7 }, spawnYaw: -2.6,
    lamps: [], arena: { minX: -5.9, maxX: 5.9, minZ: N + 0.05, maxZ: 0.65 },
    door: { minX: -0.4, maxX: 1.4, minZ: 0.6, maxZ: 0.8 }, lair: { x: -0.2, z: -6.6 },
    enemySpawn: { x: -2.6, z: -7.2 }, fightStart: { x: 0.4, z: -2.0 },
    skin: { victim: VICTIM, holes, river: RIVER },
    patrols: [],
    people: [
      { id: 'ma-lao-tam', outfit: 'ma-lao-tam', pos: VICTIM, yaw: 0, pose: 'tied', fight: 'tied' },
      { id: 'luong-ca', outfit: 'luong-ca', pos: { x: -2.0, z: 3.7 }, yaw: 1.9 },
      { id: 'ho-tu-duong', outfit: 'ho-tu', pos: { x: 1.1, z: 1.5 }, yaw: 0.2 },
    ],
    theme: 'duong-vang', dust: 0x90a0a8, warm: 0.2,
    intro: 'Đường ven sông, không một bóng xe. Chiếc xe của Mã lão Tam mở toang cửa, radio còn rè.',
    setSun() { /* vụ này không dùng nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { gate.visible = closed; knife.visible = !closed && !taken; aura.visible = !closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
    },
    setDread(v) { dread = v; },
    setSkin(r) { ritual = r; },
    setBroken() { ritual = null; taken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      aura.material.opacity = 0.12 + 0.05 * Math.sin(t * 5) + eye * 0.75;
      hideMat.emissive.setRGB(eye * 0.5, eye * 0.09, 0);
      knife.rotation.y = 0.5 + (Math.sin(t * 1.7) > 0.7 ? Math.sin(t * 70) * 0.05 : 0);
      const r = ritual;
      const out = !!r && (r.state === 'reach' || r.state === 'tug');
      armG.visible = out;
      if (r && out) stretch(r);
      scrap.visible = r?.state === 'flee';
      if (r?.state === 'flee') { const to = P.set(r.pos.x, 0, r.pos.z).clone(); scrap.rotation.y = Math.atan2(to.x - scrap.position.x, to.z - scrap.position.z + 1e-6); scrap.position.set(to.x, 0.08 + Math.abs(Math.sin(t * 16)) * 0.1, to.z); scrap.scale.set(1, 1 + 0.4 * Math.sin(t * 16), 1 + 0.35 * Math.cos(t * 16)); }
      rings.forEach((m, i) => {
        const hot = r?.state === 'reach' && (i === r.at || (i === holes.length && r.reach > 0.6));
        m.material.opacity = hot ? 0.65 + 0.3 * Math.sin(t * 14) : 0;
        m.scale.setScalar(i === holes.length && r ? 1.7 - r.reach * 0.8 : 1);
      });
      if (r && r.state !== 'wait') { const q = r.tip; mark.position.set(q.x, 0.035, q.z); mark.material.opacity = r.state === 'tug' ? 0 : 0.7; } else mark.material.opacity = 0;
      water.position.y = -0.9 + Math.sin(t * 0.8) * 0.02;
      for (const x of lights) x.l.intensity = x.p * (0.95 + 0.05 * Math.sin(t * 8 + x.k)) * (1 - 0.25 * dread);
      lights[4]!.l.intensity *= Math.sin(t * 11) > 0.2 ? 1 : 0.3;
      if (gate.visible) { const { l } = lights[2]!; l.position.set(-2.6, 2.6, -6.4); l.intensity = 7; }
    },
    dispose: () => { disposeTree(maCar); disposeTree(luongCar); armGeo.dispose(); b.dispose(); },
  };
}
