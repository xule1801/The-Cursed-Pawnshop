import * as THREE from 'three';
import type { BladeRitual } from '../core/bladeRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { disposeTree, WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

/** Đa Bảo Hiên giữa trưa: tiệm đồ cổ, phòng đứa bé và sân sau bị sát khí che kín mặt trời. */
export function createDaBaoHien(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  const gloom = new THREE.Color(0x15161a);
  const noon = new THREE.Color(0xb9a071);
  const sky = gloom.clone();
  scene.background = sky;
  const fog = new THREE.FogExp2(0x15161a, 0.055);
  scene.fog = fog;

  const [W, N, S] = [6, -12, -4.5];
  b.block('floorWood', 0, -0.1, 0, 12, 0.1, 9, { solid: false });
  b.block('stone', 0, -0.1, (N + S) / 2, 12, 0.1, S - N, { solid: false });
  b.block('ceiling', 0, 3, 0, 12.4, 0.1, 9.2, { solid: false });
  b.wall('wallWarm', 'x', 4.5, -W, W);
  b.wall('wallWarm', 'z', -W, S, 4.5);
  b.wall('wallWarm', 'z', W, S, 4.5);
  b.wall('wallWarm', 'x', S, -W, W, [[-1.5, 1.4]]);
  b.wall('wallWarm', 'x', -1, 1.6, W, [[3.2, 1.1]]);
  b.wall('wallWarm', 'z', 1.6, S, -1);
  b.wall('rock', 'z', -W, N, S);
  b.wall('rock', 'z', W, N, S);
  b.wall('rock', 'x', N, -W, W);
  for (let i = 0; i < 60; i++) b.cylinder('black', -W + 0.1 + i * 0.2, 2.98, N, 0.1, 0.13, 0.12, false, 6);
  for (let i = 0; i < 37; i++) for (const s of [-1, 1]) b.cylinder('black', s * W, 2.98, S - 0.2 - i * 0.2, 0.1, 0.13, 0.12, false, 6);

  // Gian trước: cửa đóng, quầy, kệ bày đồ cổ
  for (const s of [-1, 1]) b.block('redWood', s * 0.62, 0, 4.42, 1.2, 2.4, 0.08, { solid: false });
  const board = b.plane(tex.sign('ĐA BẢO HIÊN', '#2a0f08', '#d8a94a'), 0, 2.72, 4.36, 2.2, 0.42, { rotY: Math.PI });
  board.receiveShadow = false;
  b.block('redWood', 3.6, 0, 0.7, 2.6, 1.0, 0.65);
  b.block('darkWood', 3.6, 1.0, 0.7, 2.75, 0.05, 0.75, { solid: false });
  b.block('paper', 3.35, 1.05, 0.72, 0.46, 0.035, 0.32, { solid: false, rotY: 0.12 });
  b.block('black', 4.2, 1.05, 0.65, 0.3, 0.05, 0.16, { solid: false });
  const vase = (x: number, y: number, z: number, k: number, m: 'ceramic' | 'white' | 'brass' | 'redCloth') => {
    const g = loft([[0, 0.05, 0.05], [0.05, 0.085, 0.085], [0.16, 0.10, 0.10], [0.24, 0.045, 0.045], [0.3, 0.06, 0.06]], { rows: 20, seg: 22 });
    g.scale(k, k, k);
    g.translate(x, y, z);
    b.add(m, g);
  };
  for (const side of [-1, 1]) {
    const x = side * 5.65;
    const z0 = side < 0 ? 1.4 : 2.9;
    b.block('darkWood', x, 0, z0, 0.42, 2.2, 2.6);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) if ((i * 3 + r * 5) % 7) vase(x - side * 0.27, 0.28 + r * 0.5, z0 - 1.05 + i * 0.42, 0.7 + ((i + r) % 3) * 0.2, (['ceramic', 'white', 'brass', 'redCloth'] as const)[(i + r * 2) % 4]!);
    for (let r = 0; r < 4; r++) b.block('redWood', x - side * 0.27, 0.24 + r * 0.5, z0, 0.32, 0.035, 2.6, { solid: false });
  }
  // Bình lớn vỡ, ghế đổ
  vase(-2.4, 0, 3.9, 3.0, 'ceramic');
  vase(2.3, 0, 3.9, 3.0, 'white');
  for (const x of [-2.4, 2.3]) b.walls.push({ minX: x - 0.3, maxX: x + 0.3, minZ: 3.6, maxZ: 4.2, low: true });
  for (let i = 0; i < 14; i++) b.block('ceramic', -1.6 + ((i * 17) % 20) / 11, 0, 1.6 + ((i * 11) % 13) / 12, 0.05 + (i % 3) * 0.04, 0.02, 0.09, { solid: false, rotY: i });
  // Hai cột nhà chi chít vết chém
  for (const x of [-2.6, 1.2]) b.cylinder('redWood', x, 0, -0.4, 0.15, 0.16, 3, true, 16);
  for (let i = 0; i < 13; i++) b.block('black', -2.6 + Math.sin(i * 0.33) * 0.155, 0.7 + ((i * 7) % 13) * 0.09, -0.4 + Math.cos(i * 0.33) * 0.155, 0.17, 0.018, 0.03, { solid: false, rotY: i * 0.33 });
  // Két sắt trong hốc tường, cửa mở
  b.block('steel', -5.55, 0.5, -2.7, 0.6, 1.1, 0.9);
  b.block('black', -5.24, 0.58, -2.7, 0.02, 0.94, 0.74, { solid: false });
  b.block('steel', -5.0, 0.5, -2.2, 0.5, 1.1, 0.06, { solid: false, rotY: 0.5 });
  b.block('darkWood', -5.55, 0, -2.7, 0.7, 0.5, 1.0);
  for (let i = 0; i < 3; i++) { const p = b.plane(tex.talisman(), -5.0 + i * 0.16, 0.012, -2.95 + i * 0.4, 0.13, 0.26, { rotX: -Math.PI / 2, color: 0x6a5638 }); p.rotation.z = i * 0.9; }

  // Phòng Cường Cường: giường nhỏ, ngựa gỗ, đồ chơi
  b.block('floorWood', 4.9, 0, -3.5, 1.5, 0.42, 1.9);
  b.block('cloth', 4.9, 0.42, -3.5, 1.4, 0.16, 1.8, { solid: false });
  b.block('ceramic', 4.9, 0.58, -3.15, 1.42, 0.05, 1.1, { solid: false });
  b.block('white', 4.9, 0.58, -4.15, 0.7, 0.12, 0.36, { solid: false });
  for (let i = 0; i < 7; i++) b.block((['redCloth', 'brass', 'ceramic'] as const)[i % 3]!, 2.2 + ((i * 5) % 8) * 0.12, 0, -1.6 - ((i * 3) % 5) * 0.12, 0.1, 0.1, 0.1, { solid: false, rotY: i });
  const horse = new THREE.Group();
  const part = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.x = rx; q.castShadow = true; horse.add(q); };
  const bodyG = new THREE.CapsuleGeometry(0.12, 0.34, 6, 14);
  part(bodyG, b.mats.redWood, 0, 0.46, 0, Math.PI / 2);
  part(new THREE.CapsuleGeometry(0.065, 0.22, 5, 12), b.mats.redWood, 0, 0.68, 0.24, 0.5);
  part(new THREE.CapsuleGeometry(0.058, 0.14, 5, 12), b.mats.redWood, 0, 0.82, 0.36, 1.35);
  for (const s of [-1, 1]) for (const z of [-0.16, 0.18]) part(new THREE.CylinderGeometry(0.022, 0.026, 0.38, 8), b.mats.darkWood, s * 0.09, 0.24, z);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.022, 6, 24, 1.1), b.mats.darkWood); r.position.set(s * 0.1, 0.78, 0); r.rotation.set(0, Math.PI / 2, -Math.PI / 2 - 0.55); horse.add(r); }
  horse.position.set(3.0, 0, -3.3);
  horse.rotation.y = 0.7;
  scene.add(horse);
  // Nhúm sáng ngồi ôm gối, chỉ thấy bằng Âm Nhãn
  const childMat = new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const child = new THREE.Group();
  const shade = tex.silhouette();
  if (shade) childMat.map = shade;
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.95), childMat); m.position.y = 0.5; m.rotation.y = (i * Math.PI) / 4; child.add(m); }
  child.position.set(2.35, 0, -4.0);
  child.rotation.y = 0.6;
  scene.add(child);

  // Sân: tấm vải vàng, vòng tro nhang, bọc vải đen, bốn gương đồng
  const center: Vec2 = { x: 0, z: -8.3 };
  const mirrors: Vec2[] = [{ x: -3.3, z: -10.4 }, { x: 3.3, z: -10.4 }, { x: 3.3, z: -6.2 }, { x: -3.3, z: -6.2 }];
  const cloth = b.plane(null, center.x, 0.008, center.z, 1.7, 1.7, { rotX: -Math.PI / 2, color: 0xa8842e });
  cloth.rotation.z = 0.12;
  const ash = new THREE.Mesh(new THREE.RingGeometry(1.32, 1.46, 60), new THREE.MeshStandardMaterial({ color: 0x9d968a, roughness: 1 }));
  ash.rotation.x = -Math.PI / 2;
  ash.position.set(center.x, 0.012, center.z);
  scene.add(ash);
  const bundle = new THREE.Group();
  const wrap = new THREE.Mesh(loft([[-0.62, 0.05, 0.04], [-0.45, 0.12, 0.06], [0.2, 0.14, 0.07], [0.5, 0.06, 0.05], [0.72, 0.09, 0.06]], { rows: 34, seg: 36, fold: (q, y) => 0.012 * Math.sin(q * 5 + y * 22) }), b.mats.black);
  wrap.rotation.set(Math.PI / 2, 0, 0.5);
  wrap.position.y = 0.08;
  wrap.castShadow = true;
  bundle.add(wrap);
  bundle.position.set(center.x, 0, center.z);
  scene.add(bundle);
  const bronze = new THREE.MeshStandardMaterial({ color: 0xc08a3a, metalness: 0.75, roughness: 0.25, emissive: 0x3a2408, emissiveIntensity: 0.4 });
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xffdc8a, transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const plates = mirrors.map((m) => {
    b.cylinder('darkWood', m.x, 0, m.z, 0.05, 0.16, 0.8);
    b.walls.push({ minX: m.x - 0.14, maxX: m.x + 0.14, minZ: m.z - 0.14, maxZ: m.z + 0.14, low: true });
    const turn = new THREE.Group();
    turn.position.set(m.x, 1.02, m.z);
    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.03, 32), bronze);
    face.rotation.x = Math.PI / 2;
    face.castShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.018, 8, 36), b.mats.brass);
    const shine = new THREE.Mesh(new THREE.CircleGeometry(0.21, 28), new THREE.MeshBasicMaterial({ color: 0xffe6a0, transparent: true, opacity: 0 }));
    shine.position.z = 0.02;
    turn.add(face, rim, shine);
    scene.add(turn);
    const aim = Math.atan2(center.x - m.x, center.z - m.z);
    // Tia nắng từ gương tới lưỡi đao
    const from = new THREE.Vector3(m.x, 1.05, m.z);
    const to = new THREE.Vector3(center.x, 0.95, center.z);
    const g = new THREE.CylinderGeometry(0.05, 0.17, from.distanceTo(to), 14, 1, true);
    g.rotateX(Math.PI / 2);
    const beam = new THREE.Mesh(g, beamMat);
    beam.position.copy(from).lerp(to, 0.5);
    beam.lookAt(to);
    beam.visible = false;
    const down = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 6, 14, 1, true), beamMat);
    down.position.set(m.x, 4.0, m.z);
    down.visible = false;
    scene.add(beam, down);
    return { turn, aim, shine: shine.material, beam, down };
  });
  // Bàn đá, chén máu, chum nước, đống củi
  b.cylinder('rock', -4.8, 0, -8.0, 0.42, 0.34, 0.72, true, 18);
  b.cylinder('white', -4.75, 0.72, -7.9, 0.075, 0.045, 0.06, false, 16);
  b.cylinder('redCloth', -4.75, 0.768, -7.9, 0.06, 0.06, 0.004, false, 16);
  for (let i = 0; i < 16; i++) { const g = new THREE.CylinderGeometry(0.06, 0.06, 1.1, 7); g.rotateZ(Math.PI / 2); g.translate(4.9 + (i % 2) * 0.05, 0.07 + Math.floor(i / 5) * 0.12, -9.1 + (i % 5) * 0.13 + Math.floor(i / 5) * 0.06); b.add('bark', g); }
  b.walls.push({ minX: 4.35, maxX: 5.5, minZ: -9.2, maxZ: -8.5, low: true });
  vase(-5.2, 0, -11.2, 3.0, 'ceramic');
  b.walls.push({ minX: -5.5, maxX: -4.9, minZ: -11.5, maxZ: -10.9, low: true });

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.25, 0.08), b.mats.redWood);
  door.position.set(-1.5, 1.125, S);
  door.visible = false;
  scene.add(door);

  const hemi = new THREE.HemisphereLight(0x9aa0ac, 0x221c16, 1.15);
  const sun = new THREE.DirectionalLight(0xffdf9e, 0.35);
  sun.position.set(2, 12, -6);
  sun.target.position.set(0, 0, -8.3);
  scene.add(hemi, sun, sun.target);
  const lights = [
    b.light(0xffa050, 8, 8, -2.6, 2.4, 2),
    b.light(0xffb060, 7, 7, 3.4, 2.3, 1.7),
    b.light(0x9ac0e8, 5, 6, 3.8, 2.2, -2.8),
    b.light(0xc8c0b0, 5, 7, -2.6, 2.4, -2.7),
    b.light(0xd8d0b8, 6, 8, 0, 3.2, -8.3),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.1 }));

  b.interactables.push(
    { id: 'so-nhap', pos: { x: 3.3, z: 1.4 }, radius: 0.95, label: 'Sổ nhập hàng trên quầy' },
    { id: 'vet-chem', pos: { x: -2.5, z: 0.15 }, radius: 0.95, label: 'Cây cột đầy vết chém' },
    { id: 'phong-cuong', pos: { x: 2.8, z: -3.0 }, radius: 1.0, label: 'Con ngựa gỗ tự lắc', needsAmNhan: true },
    { id: 'ket-sat', pos: { x: -4.4, z: -2.8 }, radius: 1.0, label: 'Két sắt mở toang' },
    { id: 'lao-nong', pos: { x: -4.2, z: -6.4 }, radius: 0.9, label: 'Hỏi lão nông về thanh đao' },
    { id: 'chen-mau', pos: { x: -4.2, z: -8.1 }, radius: 0.85, label: 'Lấy chén máu trên bàn đá' },
    { id: 'boc-vai-den', pos: { x: 0, z: -7.2 }, radius: 0.95, label: 'Mở bọc vải đen: gọi nó ra' },
    { id: 'ho-tu-dao', pos: { x: 4.3, z: -5.5 }, radius: 1.0, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 0, z: 3.9 }, radius: 0.9, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  let bright = 0;
  let want = 0;
  let ritual: BladeRitual | null = null;
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0, z: 2.9 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.9, maxX: 5.9, minZ: -11.9, maxZ: -4.6 },
    door: { minX: -2.2, maxX: -0.8, minZ: -4.6, maxZ: -4.4 }, lair: { ...center },
    enemySpawn: { x: 0, z: -8.9 }, fightStart: { x: 0, z: -5.8 },
    blade: { center, mirrors },
    patrols: [],
    people: [
      { id: 'lao-nong', outfit: 'lao-nong', pos: { x: -4.9, z: -5.9 }, yaw: 2.2 },
      { id: 'ho-tu-dao', outfit: 'ho-tu', pos: { x: 5.0, z: -5.2 }, yaw: -2.3 },
    ],
    theme: 'da-bao-hien', dust: 0xb0a890, warm: 0.35,
    intro: 'Mười hai giờ trưa mà tối như chạng vạng. Sát khí từ sân sau che kín cả mặt trời.',
    setSun() { /* nắng của vụ này đi qua gương */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { door.visible = closed; bundle.visible = !closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
    },
    setDread(v) { dread = v; },
    setBlade(r) { ritual = r; want = r ? 0.12 + r.progress * 0.88 : 0; },
    setBroken() { want = 1; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      bright += (want - bright) * Math.min(1, dt * 2);
      horse.rotation.x = Math.sin(t * 1.9) * 0.09;
      childMat.opacity = eye * (0.42 + 0.1 * Math.sin(t * 2));
      child.visible = eye > 0.02;
      sky.copy(gloom).lerp(noon, bright);
      fog.color.copy(sky);
      fog.density = 0.055 - 0.035 * bright;
      sun.intensity = 0.35 + bright * 2.6;
      hemi.intensity = 1.15 + bright * 0.7;
      plates.forEach((p, i) => {
        const m = ritual?.mirrors[i];
        const on = !!m?.aligned;
        const jitter = m && m.shake !== null ? Math.sin(t * 46 + i) * 0.16 : 0;
        p.turn.rotation.y += (p.aim + (on || !ritual ? 0 : 0.95) + jitter - p.turn.rotation.y) * Math.min(1, dt * 12);
        p.turn.rotation.x = (on ? 0 : 0.35) + jitter * 0.6;
        p.beam.visible = p.down.visible = on;
        p.shine.opacity = on ? 0.9 : ritual ? 0.22 + 0.18 * Math.sin(t * 6) : 0;
      });
      beamMat.opacity = 0.09 + bright * 0.06 + 0.03 * Math.sin(t * 9);
      for (const x of lights) x.l.intensity = x.p * (0.94 + 0.06 * Math.sin(t * 7 + x.k)) * (1 - 0.3 * dread);
      if (door.visible) ([[0, -4.2, -6.4], [1, 4.2, -10]] as const).forEach(([n, x, z]) => { const { l } = lights[n]!; l.position.set(x, 2.4, z); l.intensity = 5; });
    },
    dispose: () => { door.geometry.dispose(); disposeTree(horse); disposeTree(child); b.dispose(); },
  };
}
