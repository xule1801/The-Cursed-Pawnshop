import * as THREE from 'three';
import type { HerdRitual } from '../core/herdRitual';
import type { Vec2 } from '../core/types';
import { taperTube, v3 } from './animals';
import { loft } from './body';
import { disposeTree, WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

/** Căn hộ tầng 14 của Lộ Lộ: bếp, phòng tắm mù hơi nước và phòng livestream có bàn thờ âm bài. */
export function createChungCu(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x07060b);
  scene.fog = new THREE.FogExp2(0x0a0810, 0.05);

  b.block('floorWood', 0, -0.1, -2.35, 12, 0.1, 6.3, { solid: false });
  b.block('marble', -1.8, -0.1, 3.15, 8.4, 0.1, 4.7, { solid: false, tile: 1.6 });
  b.block('tile', 4.2, -0.1, 3.15, 3.6, 0.1, 4.7, { solid: false, tile: 0.8 });
  b.block('wallCold', 0, 3, 0, 12, 0.1, 11, { solid: false });
  b.wall('wallCold', 'x', -5.5, -6, 6);
  b.wall('wallCold', 'x', 5.5, -6, 6);
  b.wall('wallCold', 'z', -6, -5.5, 5.5);
  b.wall('wallCold', 'z', 6, -5.5, 5.5);
  b.wall('wallCold', 'x', 0.8, -6, 6, [[-1, 1.5]]);
  b.wall('wallCold', 'z', 2.4, 0.8, 5.5, [[2.6, 1.1]]);

  // Cửa sổ kính nhìn xuống thành phố, bị dán báo kín một nửa
  b.plane(tex.cityNight(), -5.88, 1.6, -2.4, 3.6, 1.8, { rotY: Math.PI / 2, unlit: true, color: 0x9a94a8 });
  for (const z of [-4.25, -3.0, -1.8, -0.55]) b.block('steel', -5.86, 0.68, z, 0.05, 1.86, 0.05, { solid: false });
  for (const y of [0.68, 2.5]) b.block('steel', -5.86, y, -2.4, 0.06, 0.05, 3.75, { solid: false });
  for (const [y, z, r] of [[1.95, -3.7, 0.05], [1.3, -3.5, -0.08], [1.9, -2.7, -0.04], [1.25, -2.55, 0.1], [2.05, -1.5, 0.06]] as const) { const m = b.plane(null, -5.83, y, z, 0.85, 0.62, { rotY: Math.PI / 2, color: 0x8d8674 }); m.rotation.z = r; }

  // Góc livestream: bàn, hai màn hình, đèn vòng, ghế, phông hồng
  b.block('white', -2.2, 0, -4.95, 2.4, 0.74, 0.75);
  b.block('steel', -2.55, 0.74, -5.1, 0.24, 0.06, 0.18, { solid: false });
  b.block('black', -2.55, 0.86, -5.12, 1.08, 0.62, 0.05, { solid: false });
  b.plane(tex.deadStream(), -2.55, 1.17, -5.09, 1.0, 0.56, { unlit: true, color: 0xb0a8b0 });
  b.block('paper', -1.45, 0.745, -4.85, 0.3, 0.01, 0.42, { solid: false, rotY: -0.25 });
  b.block('black', -2.5, 0.745, -4.75, 0.6, 0.025, 0.18, { solid: false });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 10, 40), new THREE.MeshBasicMaterial({ color: 0xffe4ea }));
  ring.position.set(-1.1, 1.62, -4.75);
  ring.rotation.y = 0.35;
  scene.add(ring);
  b.cylinder('steel', -1.1, 0, -4.78, 0.014, 0.014, 1.38);
  b.cylinder('steel', -1.1, 0, -4.78, 0.02, 0.2, 0.03);
  b.block('pink', -2.4, 0.40, -3.85, 0.62, 0.1, 0.6, { solid: false });
  b.cylinder('steel', -2.4, 0.05, -3.85, 0.03, 0.03, 0.36);
  b.cylinder('steel', -2.4, 0, -3.85, 0.04, 0.28, 0.05);
  b.block('pink', -2.4, 0.5, -3.56, 0.56, 0.72, 0.09, { solid: false });
  b.walls.push({ minX: -2.68, maxX: -2.12, minZ: -4.1, maxZ: -3.5, low: true });
  for (let i = 0; i < 9; i++) b.block('pink', 1.0 + i * 0.1, 0.0, -5.36 + (i % 2) * 0.035, 0.1, 2.5, 0.05, { solid: false });

  // Bàn thờ tỷ tỷ: ảnh, son phấn, trái cây úa, nến đỏ
  const altar = { x: 3.9, z: -5.05 };
  b.block('redWood', altar.x, 0, altar.z, 1.7, 0.85, 0.6);
  b.block('redCloth', altar.x, 0.85, altar.z, 1.76, 0.02, 0.66, { solid: false });
  b.block('redCloth', altar.x, 0.45, altar.z + 0.32, 1.76, 0.4, 0.015, { solid: false });
  b.block('darkWood', altar.x, 0.87, altar.z - 0.16, 0.52, 0.66, 0.04, { solid: false });
  b.plane(tex.deadPortrait(), altar.x, 1.2, altar.z - 0.135, 0.44, 0.58, {});
  b.cylinder('brass', altar.x, 0.87, altar.z + 0.12, 0.09, 0.06, 0.1);
  for (const s of [-1, 0, 1]) b.cylinder('redCloth', altar.x + s * 0.025, 0.95, altar.z + 0.12, 0.0035, 0.0035, 0.24, false, 5);
  for (const s of [-1, 1]) {
    b.cylinder('redCloth', altar.x + s * 0.66, 0.87, altar.z + 0.05, 0.03, 0.034, 0.2);
    b.cylinder('flame', altar.x + s * 0.66, 1.07, altar.z + 0.05, 0.005, 0.018, 0.07);
    for (let i = 0; i < 5; i++) b.cylinder((['pink', 'brass', 'white', 'redCloth', 'ceramic'] as const)[i]!, altar.x + s * (0.32 + (i % 3) * 0.09), 0.87, altar.z + (i < 3 ? 0.16 : 0.02), 0.018, 0.024, 0.07 + (i % 3) * 0.035, false, 8);
  }

  // Bàn trang điểm và hơn chục chai nước hoa
  const van = { x: 5.55, z: -1.5 };
  b.block('white', van.x, 0, van.z, 0.65, 0.74, 1.6);
  b.block('steel', 5.86, 0.95, van.z, 0.04, 1.15, 1.0, { solid: false });
  b.plane(null, 5.83, 1.52, van.z, 0.92, 1.05, { rotY: -Math.PI / 2, color: 0x2a3038 });
  for (let i = 0; i < 13; i++) b.cylinder((['pink', 'brass', 'ceramic', 'white'] as const)[i % 4]!, 5.42 + (i % 3) * 0.12, 0.74, van.z - 0.66 + i * 0.108, 0.018 + (i % 2) * 0.006, 0.026, 0.08 + ((i * 5) % 4) * 0.022, false, 8);

  // Nệm trải sàn, quần áo vứt bừa
  const mat = { x: -4.3, z: -2.0 };
  b.block('white', mat.x, 0, mat.z, 1.5, 0.16, 2.2, { solid: false });
  const throwOver = loft([[-0.5, 0.05, 0.03], [-0.2, 0.24, 0.07], [0.25, 0.26, 0.08], [0.55, 0.06, 0.03]], { rows: 24, seg: 36, fold: (q, y) => 0.025 * Math.sin(q * 5 + y * 9) });
  throwOver.rotateX(Math.PI / 2);
  throwOver.translate(-5.0, 0.2, -1.25);
  b.add('pink', throwOver);
  for (let i = 0; i < 9; i++) {
    const g = loft([[-0.17, 0.02, 0.01], [-0.05, 0.13, 0.03], [0.08, 0.12, 0.035], [0.18, 0.02, 0.01]], { rows: 12, seg: 22, fold: (q, y) => 0.022 * Math.sin(q * 4 + y * 25 + i) });
    g.rotateX(Math.PI / 2);
    g.rotateY(i * 1.7);
    g.translate(-3 + ((i * 37) % 70) / 10, 0.02, -3.2 + ((i * 23) % 34) / 10);
    b.add((['pink', 'black', 'cloth', 'redCloth'] as const)[i % 4]!, g);
  }

  // Bếp và ghế dài
  b.block('white', -5.1, 0, 3.6, 0.65, 0.88, 3.4);
  b.block('marble', -5.1, 0.88, 3.6, 0.7, 0.04, 3.45, { solid: false });
  b.block('steel', -5.5, 0, 1.45, 0.8, 1.9, 0.75);
  for (let i = 0; i < 6; i++) b.cylinder(i % 2 ? 'white' : 'ceramic', -5.15 + (i % 3) * 0.13, 0.92, 4.4 - i * 0.17, 0.07, 0.05, 0.1 + (i % 2) * 0.05);
  const bag = loft([[0, 0.17, 0.13], [0.2, 0.19, 0.15], [0.34, 0.16, 0.11], [0.4, 0.13, 0.08]], { rows: 16, seg: 30, fold: (q, y) => 0.012 * Math.sin(q * 6 + y * 20) });
  bag.translate(-5.05, 0.92, 3.0);
  b.add('thatch', bag);
  b.block('pink', -1.3, 0, 4.95, 2.2, 0.42, 0.8);
  b.block('pink', -1.3, 0.42, 5.25, 2.2, 0.45, 0.2, { solid: false });
  b.block('white', -1.3, 0, 3.75, 1.0, 0.36, 0.5);
  b.block('black', -1.15, 0.36, 3.75, 0.08, 0.012, 0.16, { solid: false, rotY: 0.4 });
  const phone = b.plane(null, -1.15, 0.374, 3.75, 0.068, 0.14, { rotX: -Math.PI / 2, unlit: true, color: 0x9ad0ff });
  phone.rotation.set(-Math.PI / 2, 0, 0.4);
  b.block('steel', 1.6, 0, 5.36, 1.1, 2.2, 0.08, { solid: false });
  b.cylinder('brass', 1.2, 1.05, 5.3, 0.03, 0.03, 0.03);

  // Phòng tắm
  b.block('white', 5.4, 0, 4.4, 1.0, 0.55, 1.9);
  b.block('tile', 5.4, 0.551, 4.4, 0.78, 0.005, 1.66, { solid: false });
  b.block('white', 5.6, 0.62, 1.9, 0.6, 0.18, 0.75);
  b.block('white', 5.65, 0, 1.9, 0.3, 0.62, 0.3, { solid: false });
  b.plane(null, 5.86, 1.6, 1.9, 0.9, 0.9, { rotY: -Math.PI / 2, color: 0x4a5a62 });
  const prints = b.plane(tex.handPrints('rgba(190,240,255,.95)'), 4.2, 2.985, 2.9, 3.0, 1.5, { rotX: Math.PI / 2, transparent: true, unlit: true, opacity: 0 });
  const prints2 = b.plane(tex.handPrints('rgba(190,240,255,.95)'), 5.88, 2.2, 3.2, 2.2, 1.0, { rotY: -Math.PI / 2, transparent: true, unlit: true, opacity: 0 });
  const puff = tex.glow();
  const steam = Array.from({ length: 10 }, (_, i) => b.plane(puff, 3.2 + ((i * 7) % 24) / 10, 0.8, 1.6 + ((i * 11) % 33) / 10, 1.5, 1.5, { transparent: true, unlit: true, color: 0x9fb4bc, opacity: 0.1 }));

  // Hũ âm trầm trên ghế thấp
  const urnAt = { x: 3.9, z: -2.7 };
  b.cylinder('darkWood', urnAt.x, 0, urnAt.z, 0.24, 0.2, 0.3, false, 20);
  b.walls.push({ minX: urnAt.x - 0.2, maxX: urnAt.x + 0.2, minZ: urnAt.z - 0.2, maxZ: urnAt.z + 0.2, low: true });
  const urnMat = new THREE.MeshStandardMaterial({ color: 0x1d1210, roughness: 0.35, emissive: 0x2a6a58, emissiveIntensity: 0 });
  const urn = new THREE.Mesh(loft([[0, 0.09, 0.09], [0.06, 0.135, 0.135], [0.16, 0.155, 0.155], [0.25, 0.115, 0.115], [0.28, 0.085, 0.085], [0.31, 0.10, 0.10]], { rows: 30, seg: 36 }), urnMat);
  urn.position.set(urnAt.x, 0.3, urnAt.z);
  urn.castShadow = true;
  const lid = new THREE.Mesh(loft([[0, 0.11, 0.11], [0.025, 0.105, 0.105], [0.05, 0.05, 0.05], [0.075, 0.022, 0.022], [0.09, 0.002, 0.002]], { rows: 16, seg: 28 }), urnMat);
  lid.position.set(urnAt.x, 0.61, urnAt.z);
  lid.castShadow = true;
  scene.add(urn, lid);

  // Bù nhìn rơm và sợi chỉ đỏ nối về Lộ Lộ
  const straw = new THREE.MeshStandardMaterial({ color: 0xa88a48, roughness: 1 });
  const redThread = new THREE.MeshStandardMaterial({ color: 0xc01018, roughness: 0.8, emissive: 0x500408 });
  const doll = new THREE.Group();
  const stem = (g: THREE.BufferGeometry, x: number, y: number, rz = 0) => { const m = new THREE.Mesh(g, straw); m.position.set(x, y, 0); m.rotation.z = rz; m.castShadow = true; doll.add(m); return m; };
  const bundle = (len: number, r: number) => loft([[-len / 2, r * 1.5, r * 1.5], [-len * 0.3, r, r], [len * 0.3, r, r], [len / 2, r * 1.4, r * 1.4]], { rows: 14, seg: 26, fold: (q) => r * 0.12 * Math.sin(q * 13) });
  stem(bundle(0.62, 0.085), 0, 0.72);
  stem(bundle(0.9, 0.042), 0, 0.90, Math.PI / 2);
  for (const s of [-1, 1]) stem(bundle(0.46, 0.05), s * 0.07, 0.24, s * 0.1);
  stem(new THREE.SphereGeometry(0.115, 18, 14), 0, 1.13);
  for (const y of [0.62, 0.82, 1.02]) { const m = new THREE.Mesh(new THREE.TorusGeometry(y === 1.02 ? 0.066 : 0.092, 0.008, 6, 22), redThread); m.position.y = y; m.rotation.x = Math.PI / 2; doll.add(m); }
  const slip = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.24), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9, ...(() => { const m = tex.talisman(); return m ? { map: m } : { color: 0xe8bd48 }; })() }));
  slip.position.set(0, 0.78, 0.10);
  doll.add(slip);
  doll.position.set(urnAt.x - 1.3, 0, urnAt.z);
  doll.visible = false;
  scene.add(doll);
  const cordGeo = new THREE.BufferGeometry();
  const CORD = 24;
  cordGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(CORD * 3), 3));
  const cord = new THREE.Line(cordGeo, new THREE.LineBasicMaterial({ color: 0xff2a30 }));
  cord.frustumCulled = false;
  cord.visible = false;
  scene.add(cord);
  // Vòng tro quanh hũ, chỗ phải lùa hồn vào
  const ash = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.75, 48), new THREE.MeshBasicMaterial({ color: 0x7fe8c8, transparent: true, opacity: 0, depthWrite: false }));
  ash.rotation.x = -Math.PI / 2;
  ash.position.set(urnAt.x, 0.03, urnAt.z);
  scene.add(ash);
  // Tóc thò xuống từ góc trần, chỉ thấy bằng Âm Nhãn
  const hairMat = new THREE.MeshBasicMaterial({ color: 0x050508, transparent: true, opacity: 0 });
  const hairs = Array.from({ length: 12 }, (_, i) => { const x = 2.4 + (i % 4) * 0.1; const z = -4.9 + Math.floor(i / 4) * 0.12; const m = new THREE.Mesh(taperTube([v3(x, 3, z), v3(x + 0.03, 2.5, z), v3(x - 0.02, 2.0 - (i % 3) * 0.15, z + 0.05)], (k) => 0.022 * (1 - k) + 0.003, 14, 5), hairMat); scene.add(m); return m; });

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.25, 0.08), b.mats.white);
  door.position.set(-1, 1.125, 0.8);
  door.visible = false;
  scene.add(door);

  scene.add(new THREE.HemisphereLight(0x8d84a4, 0x1a1218, 1.15));
  const lights = [
    b.light(0xffd0dc, 7, 8, -1.6, 1.9, -4.0),
    b.light(0xff5a48, 6, 6.5, 3.9, 1.7, -4.4),
    b.light(0xdfe6ff, 6, 8, -1.6, 2.6, 3.2),
    b.light(0xa8d0d8, 5, 6, 4.2, 2.4, 3),
    b.light(0x8a80c8, 5, 7, -4.6, 2.0, -1.6),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.7 }));

  const body: Vec2 = { x: mat.x, z: mat.z };
  b.interactables.push(
    { id: 'nuoc-hoa', pos: { x: 5.0, z: -1.5 }, radius: 1.1, label: 'Bàn trang điểm, chai lọ ngổn ngang' },
    { id: 'am-bai', pos: { x: -3.4, z: -2.0 }, radius: 1.0, label: 'Hỏi Lộ Lộ về mặt dây chuyền' },
    { id: 'hoa-don-hu', pos: { x: -1.4, z: -4.1 }, radius: 0.95, label: 'Tờ hóa đơn trên bàn livestream' },
    { id: 'tin-nhan', pos: { x: -1.2, z: 3.2 }, radius: 0.95, label: 'Điện thoại sáng màn hình' },
    { id: 'dau-tay-tran', pos: { x: 4.0, z: 2.8 }, radius: 1.2, label: 'Phòng tắm mù hơi nước', needsAmNhan: true },
    { id: 'tui-rom', pos: { x: -4.4, z: 3.0 }, radius: 1.0, label: 'Lấy bù nhìn rơm trong túi' },
    { id: 'ban-tho-bai', pos: { x: 3.9, z: -4.1 }, radius: 0.95, label: 'Dựng bù nhìn: nhử nó ra' },
    { id: 'ho-tu-cc', pos: { x: 0.2, z: 4.1 }, radius: 1.0, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 1.6, z: 4.7 }, radius: 0.8, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  let herd: HerdRitual | null = null;
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 1.4, z: 3.6 }, spawnYaw: -Math.PI / 2 - 0.5,
    lamps: [], arena: { minX: -5.9, maxX: 5.9, minZ: -5.4, maxZ: 0.7 },
    door: { minX: -1.75, maxX: -0.25, minZ: 0.7, maxZ: 0.9 }, lair: { ...altar },
    enemySpawn: { x: 2.4, z: -3.4 }, fightStart: { x: 0.6, z: -0.8 },
    herd: { body, urn: urnAt, box: { minX: -5.2, maxX: 4.9, minZ: -4.4, maxZ: 0.2 } },
    patrols: [],
    people: [
      { id: 'am-bai', outfit: 'lo-lo', pos: { x: -4.2, z: -1.9 }, yaw: 1.5, pose: 'tied', y: 0.12, fight: 'down' },
      { id: 'ho-tu-cc', outfit: 'ho-tu', pos: { x: 0.3, z: 4.9 }, yaw: Math.PI },
    ],
    theme: 'chung-cu', dust: 0xc0a8c8, warm: 0.25,
    intro: 'Tầng 14, không mở cửa sổ. Bàn thờ của nó ở phòng trong, cạnh góc livestream.',
    setSun() { /* vụ này không dùng nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { door.visible = closed; if (closed) doll.visible = true; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
    },
    setDread(v) { dread = v; },
    setHerd(r) {
      herd = r;
      cord.visible = !!r;
      lid.visible = !r;
      if (!r) return;
      doll.position.set(r.soul.x, 0.05 + Math.abs(Math.sin(t * 9)) * 0.05, r.soul.z);
      doll.rotation.set(Math.sin(t * 7) * 0.12, Math.atan2(body.x - r.soul.x, body.z - r.soul.z), Math.sin(t * 5.3) * 0.12);
      const p = cordGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < CORD; i++) { const k = i / (CORD - 1); p.setXYZ(i, body.x + (r.soul.x - body.x) * k, 0.25 + 0.45 * k - Math.sin(k * Math.PI) * 0.16 + Math.sin(k * 14 + t * 8) * 0.02, body.z + (r.soul.z - body.z) * k); }
      p.needsUpdate = true;
    },
    setBroken() { doll.visible = cord.visible = false; lid.visible = true; urnMat.emissiveIntensity = 0.5; herd = null; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      for (const m of [prints, prints2]) (m.material as THREE.Material).opacity = eye * 0.85;
      hairMat.opacity = eye * 0.9;
      hairs.forEach((m, i) => { m.visible = eye > 0.02; m.rotation.z = Math.sin(t * 0.8 + i) * 0.004; });
      steam.forEach((m, i) => { const k = (t * 0.09 + i * 0.1) % 1; m.position.y = 0.3 + k * 2.4; (m.material as THREE.Material).opacity = 0.14 * Math.sin(k * Math.PI); m.rotation.y = i; });
      (ash.material as THREE.Material).opacity = herd ? 0.45 + 0.25 * Math.sin(t * 4) : 0;
      if (herd) urnMat.emissiveIntensity = herd.caught * 0.35 + 0.15 + 0.1 * Math.sin(t * 5);
      ring.rotation.z = t * 0.1;
      for (const x of lights) x.l.intensity = x.p * (1 - (0.06 + 0.55 * dread) * Math.max(0, Math.sin(t * 11 + x.k) * Math.sin(t * 6.1 + x.k * 3) * 1.4)) * (1 - 0.2 * dread);
      if (door.visible) ([[2, 0.4, -1.2, 0xffc8d4], [3, 5.0, -1.2, 0xffd8c0]] as const).forEach(([n, x, z, c]) => { const { l } = lights[n]!; l.position.set(x, 2.3, z); l.color.setHex(c); l.intensity = 4.6; });
    },
    dispose: () => { door.geometry.dispose(); disposeTree(doll); b.dispose(); },
  };
}
