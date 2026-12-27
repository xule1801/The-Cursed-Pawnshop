import * as THREE from 'three';
import type { Vec2 } from '../core/types';
import { createCat, createRooster, taperTube, v3 } from './animals';
import { loft } from './body';
import { disposeTree, WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

/** Lầu trên biệt thự họ Tô, nửa đêm: hành lang, phòng sách và phòng ngủ của Tô Minh Hiên. */
export function createToGiaLau(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x05070c);
  scene.fog = new THREE.FogExp2(0x070a10, 0.055);

  b.block('floorWood', 0, -0.1, 0, 16, 0.1, 12, { solid: false });
  b.block('ceiling', 0, 3, 0, 16, 0.1, 12, { solid: false });
  b.wall('wallWarm', 'x', -6, -8, 8);
  b.wall('wallWarm', 'x', 5, -8, 8);
  b.wall('wallWarm', 'z', -8, -6, 5);
  b.wall('wallWarm', 'z', 8, -6, 5);
  b.wall('wallWarm', 'x', 1.6, -8, 8, [[-5.4, 1.3], [2.8, 1.5]]);
  b.wall('wallWarm', 'z', -2.6, -6, 1.6);
  for (const [x, z, w, d] of [[-6.95, 1.74, 1.7, 0.05], [-1.35, 1.74, 6.6, 0.05], [5.75, 1.74, 4.3, 0.05], [0, 4.86, 15.8, 0.05], [2.7, -5.86, 10.4, 0.05], [7.86, -2.2, 0.05, 7.4]] as const) {
    b.block('darkWood', x, 0, z, w, 0.9, d, { solid: false });
    b.block('redWood', x, 0.9, z, w + 0.01, 0.035, d + 0.02, { solid: false });
  }
  // Thảm dài hành lang và cầu thang ở đầu tây
  b.plane(tex.rug(), 0, 0.012, 3.25, 13.5, 1.5, { rotX: -Math.PI / 2 });
  for (let i = 0; i < 5; i++) b.block('redWood', -7.82 + i * 0.05, 0, 3.4, 0.12, 0.95 - i * 0.02, 2.2 - i * 0.4, { solid: false });
  b.block('black', -7.86, 0, 3.4, 0.06, 2.2, 1.5, { solid: false });

  // Bàn thờ tổ
  const altar = { x: -4.6, z: 4.55 };
  b.block('redWood', altar.x, 0, altar.z, 1.7, 0.95, 0.55);
  b.block('darkWood', altar.x, 0.95, altar.z, 1.8, 0.05, 0.62, { solid: false });
  b.cylinder('brass', altar.x, 1, altar.z - 0.1, 0.13, 0.085, 0.14);
  for (const o of [-0.035, 0, 0.035]) b.cylinder('redCloth', altar.x + o, 1.12, altar.z - 0.1, 0.004, 0.004, 0.28, false, 5);
  for (const s of [-1, 1]) { b.cylinder('brass', altar.x + s * 0.6, 1, altar.z, 0.025, 0.06, 0.2); b.cylinder('flame', altar.x + s * 0.6, 1.2, altar.z, 0.006, 0.02, 0.08); }
  b.plane(tex.familyPhoto(), altar.x, 1.75, 4.87, 0.9, 0.62, { rotY: Math.PI });

  // Lồng tạm của gà và mèo
  const cage = (x: number, z: number) => {
    b.block('darkWood', x, 0, z, 0.8, 0.05, 0.7, { solid: false });
    b.block('darkWood', x, 0.72, z, 0.8, 0.04, 0.7, { solid: false });
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) b.cylinder('steel', x - 0.37 + i * 0.105, 0.05, z + s * 0.33, 0.006, 0.006, 0.68, false, 5);
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) b.cylinder('steel', x + s * 0.38, 0.05, z - 0.33 + i * 0.11, 0.006, 0.006, 0.68, false, 5);
    b.walls.push({ minX: x - 0.42, maxX: x + 0.42, minZ: z - 0.37, maxZ: z + 0.37, low: true });
  };
  cage(0, 4.45);
  cage(1, 4.45);

  // Phòng sách: bàn, kệ
  b.block('redWood', -6, 0, -4.9, 1.9, 0.76, 0.85);
  b.block('darkWood', -6, 0.76, -4.9, 2, 0.04, 0.95, { solid: false });
  b.block('paper', -5.9, 0.8, -4.75, 0.42, 0.025, 0.3, { solid: false, rotY: 0.2 });
  b.block('redCloth', -5.9, 0.795, -4.75, 0.46, 0.012, 0.34, { solid: false, rotY: 0.2 });
  b.cylinder('brass', -6.6, 0.8, -5.0, 0.06, 0.09, 0.03);
  b.cylinder('brass', -6.6, 0.83, -5.0, 0.012, 0.012, 0.3);
  b.cylinder('paper', -6.6, 1.1, -5.0, 0.07, 0.14, 0.17);
  b.block('darkWood', -6, 0, -3.95, 0.5, 0.46, 0.48);
  b.block('darkWood', -7.65, 0, -1.6, 0.45, 2.3, 3.4);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 12; j++) b.block((['redCloth', 'cloth', 'paper', 'black', 'leaf'] as const)[(i * 3 + j * 2) % 5]!, -7.42, 0.2 + i * 0.52, -3.1 + j * 0.27, 0.08, 0.28 + ((i + j) % 3) * 0.05, 0.16, { solid: false });

  // Phòng ngủ: giường lớn, đầu giường sát tường bắc
  const bed = { x: 2.8, z: -4.55 };
  b.block('redWood', bed.x, 0.12, bed.z, 2.1, 0.22, 2.5, { low: true });
  for (const [x, z] of [[-0.95, 1.15], [0.95, 1.15], [-0.95, -1.15], [0.95, -1.15]] as const) b.block('darkWood', bed.x + x, 0, bed.z + z, 0.12, 0.13, 0.12, { solid: false });
  b.block('white', bed.x, 0.34, bed.z, 2.0, 0.17, 2.4, { solid: false });
  b.block('redWood', bed.x, 0, -5.8, 2.3, 1.35, 0.1, { solid: false });
  for (const s of [-1, 1]) {
    const g = new THREE.SphereGeometry(1, 20, 12);
    g.scale(0.40, 0.09, 0.24);
    g.translate(bed.x + s * 0.48, 0.57, -5.4);
    b.add('white', g);
  }
  // Chăn đạp xuống cuối giường
  const quilt = loft([[-0.95, 0.10, 0.05, 0], [-0.7, 0.26, 0.11, 0.02], [0, 0.32, 0.15, 0], [0.6, 0.28, 0.12, -0.03], [0.95, 0.10, 0.05, 0]], { rows: 40, seg: 50, fold: (q, y) => 0.028 * Math.sin(q * 5 + y * 7) + 0.014 * Math.sin(y * 23 + q * 2) });
  quilt.rotateZ(Math.PI / 2);
  quilt.rotateX(Math.PI / 2);
  quilt.scale(1, 0.85, 1.1);
  quilt.translate(bed.x, 0.54, -3.62);
  b.add('cloth', quilt);
  for (const s of [-1, 1]) {
    b.block('redWood', bed.x + s * 1.42, 0, -5.55, 0.5, 0.5, 0.45);
    b.cylinder('brass', bed.x + s * 1.42, 0.5, -5.6, 0.02, 0.07, 0.24);
    b.cylinder('paper', bed.x + s * 1.42, 0.72, -5.6, 0.08, 0.15, 0.2);
  }
  // Tủ áo, bàn học, ghế bành
  b.block('redWood', 7.5, 0, -3.4, 0.75, 2.35, 2.2);
  b.block('black', 7.11, 0.1, -3.4, 0.02, 2.15, 0.07, { solid: false });
  for (const s of [-1, 1]) { b.block('darkWood', 7.115, 0.15, -3.4 + s * 0.54, 0.02, 2.05, 0.9, { solid: false }); b.cylinder('brass', 7.09, 1.1, -3.4 + s * 0.11, 0.016, 0.016, 0.16); }
  b.block('redWood', -2.05, 0, -1.6, 0.85, 0.76, 1.7);
  b.block('darkWood', -2.05, 0.76, -1.6, 0.92, 0.04, 1.8, { solid: false });
  b.block('black', -2.25, 0.8, -1.6, 0.05, 0.42, 0.7, { solid: false });
  b.plane(null, -2.215, 1.02, -1.6, 0.64, 0.36, { rotY: Math.PI / 2, unlit: true, color: 0x24485a });
  b.block('redCloth', 6.8, 0, 0.7, 1.1, 0.42, 1.0);
  b.block('redCloth', 6.8, 0.42, 1.12, 1.1, 0.6, 0.2, { solid: false });
  for (const s of [-1, 1]) b.block('redCloth', 6.8 + s * 0.48, 0.42, 0.65, 0.16, 0.22, 0.85, { solid: false });
  b.plane(tex.rug(), 2.8, 0.012, -1.5, 3.6, 2.4, { rotX: -Math.PI / 2 });

  // Cửa sổ: rèm bay, trăng rọi vào
  b.plane(null, -0.9, 1.6, -5.88, 1.7, 2.0, { unlit: true, color: 0x31486c });
  for (const o of [-0.85, 0, 0.85]) b.block('white', -0.9 + o, 0.58, -5.86, 0.06, 2.05, 0.05, { solid: false });
  for (const y of [0.58, 1.6, 2.6]) b.block('white', -0.9, y, -5.86, 1.76, 0.05, 0.05, { solid: false });
  b.block('darkWood', -0.9, 2.72, -5.78, 2.9, 0.05, 0.06, { solid: false });
  const curtains = [-1, 1].map((s) => {
    const g = new THREE.PlaneGeometry(0.85, 2.6, 22, 14);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x5f6a76, roughness: 0.95, side: THREE.DoubleSide }));
    m.position.set(-0.9 + s * 1.0, 1.42, -5.66);
    m.castShadow = true;
    scene.add(m);
    return { m, base: (g.attributes.position!.array as Float32Array).slice(), s };
  });
  for (const x of [-3, 3.5]) {
    b.plane(null, x, 1.75, 4.88, 1.2, 1.4, { rotY: Math.PI, unlit: true, color: 0x223148 });
    for (const o of [-0.6, 0, 0.6]) b.block('white', x + o, 1.05, 4.86, 0.05, 1.4, 0.05, { solid: false });
  }

  // Vệt trườn, chỉ thấy bằng Âm Nhãn
  const trailMat = new THREE.MeshBasicMaterial({ color: 0x4dff9a, transparent: true, opacity: 0, depthWrite: false });
  const trail = [
    [v3(-0.9, 0.65, -5.8), v3(-0.85, 0.02, -5.55), v3(-0.2, 0.02, -4.9), v3(0.5, 0.02, -5.2), v3(1.2, 0.02, -4.5), v3(1.9, 0.02, -4.2)],
    [v3(3.9, 0.02, -4.3), v3(4.35, 0.02, -4.9), v3(4.5, 0.02, -5.7), v3(4.4, 0.7, -5.84), v3(3.6, 1.25, -5.84), v3(2.9, 1.5, -5.84), v3(2.6, 1.05, -5.7)],
  ].map((p) => { const m = new THREE.Mesh(taperTube(p, () => 0.045, 60, 6), trailMat); scene.add(m); return m; });

  // Cửa phòng sập lại
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.25, 0.09), b.mats.redWood);
  door.position.set(2.8, 1.125, 1.6);
  door.visible = false;
  scene.add(door);

  const rooster = createRooster();
  rooster.object.position.set(1, 0.05, 4.45);
  rooster.object.rotation.y = 2.8;
  const cat = createCat();
  cat.object.position.set(0, 0.05, 4.45);
  cat.object.rotation.y = 2.75;
  scene.add(rooster.object, cat.object);

  // Bụi tro lấp lánh ở chỗ nó vừa chui vào
  const spots: Vec2[] = [{ x: 1.35, z: -4.3 }, { x: 6.7, z: -3.4 }, { x: -0.9, z: -5.2 }, { x: -1.2, z: -1.6 }, { x: 5.9, z: 0.4 }];
  const names = ['gầm giường', 'tủ áo', 'rèm cửa', 'bàn học', 'ghế bành'];
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x7dff5a, transparent: true, opacity: 0 });
  const eyes = new THREE.Group();
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), eyeMat); m.position.x = s * 0.055; m.scale.y = 0.6; eyes.add(m); }
  eyes.visible = false;
  scene.add(eyes);

  scene.add(new THREE.HemisphereLight(0x7d8aa6, 0x15110f, 1.15));
  const lights = [
    b.light(0xffb878, 7, 8, -4.6, 2.2, 3.4),
    b.light(0xffb070, 4.5, 7, 2.4, 2.3, 3.4),
    b.light(0xffc080, 5, 6, -6.4, 1.5, -4.2),
    b.light(0xffa868, 6, 7, 4.2, 1.3, -5),
    b.light(0x7fa4e0, 9, 9, -0.9, 2.2, -4.4),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.1 }));

  b.interactables.push(
    { id: 'meo-ga', pos: { x: 0.5, z: 3.8 }, radius: 1.1, label: 'Lồng mèo và gà' },
    { id: 'lu-huong', pos: { x: altar.x, z: 3.95 }, radius: 1.1, label: 'Xúc tro nhang trong lư hương' },
    { id: 'nhat-ky', pos: { x: -5.4, z: -4.1 }, radius: 1.1, label: 'Cuốn nhật ký trên bàn' },
    { id: 'vay-goi', pos: { x: 4.2, z: -4.7 }, radius: 0.85, label: 'Gối của Tô Minh Hiên' },
    { id: 'vet-truon', pos: { x: -0.3, z: -4.5 }, radius: 1.1, label: 'Chân cửa sổ lạnh buốt', needsAmNhan: true },
    { id: 'mat-xanh', pos: { x: 1.4, z: -4.1 }, radius: 0.85, label: 'Vạch mí mắt Tô Minh Hiên' },
    { id: 'goi-minh-hien', pos: { x: 2.8, z: -2.6 }, radius: 0.85, label: 'Gọi tên cậu ta: bắt nó lộ mặt' },
    { id: 'to-lap-quoc-lau', pos: { x: 5.4, z: 3.6 }, radius: 1.2, label: 'Nói chuyện với Tô Lập Quốc' },
    { id: 'lao-truong-lau', pos: { x: -2.2, z: 3.2 }, radius: 1.1, label: 'Nói chuyện với quản gia Trương' },
    { id: 'cua-ra', pos: { x: -7.2, z: 3.3 }, radius: 0.9, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: -6.4, z: 3.2 }, spawnYaw: Math.PI / 2,
    lamps: [], arena: { minX: -2.5, maxX: 7.9, minZ: -5.9, maxZ: 1.5 },
    door: { minX: 2.05, maxX: 3.55, minZ: 1.5, maxZ: 1.7 }, lair: { x: 2.8, z: -4.2 },
    enemySpawn: { x: 0.4, z: -2.9 }, fightStart: { x: 3.4, z: -0.6 },
    hunt: { spots, names },
    patrols: [],
    people: [
      { id: 'minh-hien', outfit: 'to-minh-hien', pos: { x: 2.8, z: -3.72 }, yaw: 0, pose: 'down', y: 0.5, thrall: { x: 4.45, z: -3.3 }, fight: 'down' },
      { id: 'to-lap-quoc-lau', outfit: 'to-lap-quoc', pos: { x: 5.9, z: 3.9 }, yaw: -1.9 },
      { id: 'lao-truong-lau', outfit: 'lao-truong', pos: { x: -2.2, z: 3.95 }, yaw: Math.PI },
    ],
    theme: 'lau-dem', dust: 0x8aa0c0, warm: 0.35,
    intro: 'Phòng Tô Minh Hiên ở cuối hành lang, cửa mở hé. Xúc sẵn tro nhang ở bàn thờ tổ.',
    setSun() { /* vụ này không dùng nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { door.visible = closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
    },
    setDread(v) { dread = v; },
    setHunt(r) {
      // Lúc nó nấp chỉ còn đôi mắt hắt sáng rất mờ, tắt dần
      const on = r?.state === 'hide';
      eyes.visible = !!on;
      if (!on) return;
      const s = spots[r.at]!;
      eyes.position.set(s.x, 0.24, s.z);
      eyeMat.opacity = Math.max(0, 0.2 + 0.6 * Math.sin(t * 2.3)) * (r.strikeAt ? 1 : 0.75);
    },
    update(dt) {
      t += dt;
      rooster.animate(dt, Math.sin(t * 0.8) > 0.2 ? 'hurt' : 'idle');
      rooster.object.position.y = 0.05;
      cat.animate(dt, 'idle');
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      trailMat.opacity = eye * (0.5 + 0.2 * Math.sin(t * 2));
      trail.forEach((m) => { m.visible = eye > 0.02; });
      for (const { m, base, s } of curtains) {
        const p = m.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < p.count; i++) {
          const x = base[i * 3]!;
          const y = base[i * 3 + 1]!;
          const loose = (1.3 - y) / 2.6;
          p.setZ(i, Math.sin(x * 24) * 0.045 + loose * loose * (0.22 + 0.2 * Math.sin(t * 0.9 + s)) * (0.6 + 0.4 * Math.sin(x * 3 + t * 1.7)));
        }
        p.needsUpdate = true;
        m.geometry.computeVertexNormals();
      }
      for (const x of lights) x.l.intensity = x.p * (1 - (0.05 + 0.45 * dread) * Math.max(0, Math.sin(t * 9 + x.k) * Math.sin(t * 5.3 + x.k * 3) * 1.4)) * (1 - 0.25 * dread);
      if (door.visible) {
        // Đấu trong phòng ngủ thì ba đèn ngoài kia không ai thấy: mượn vào soi phòng
        ([[0, 6.4, -0.9], [1, 2.8, 0.7], [2, -1.6, -0.7]] as const).forEach(([n, x, z]) => { const { l } = lights[n]!; l.position.set(x, 2.1, z); l.color.setHex(n === 1 ? 0x8fb0e8 : 0xffa868); l.intensity = 4.4; });
      }
    },
    dispose: () => { door.geometry.dispose(); rooster.dispose(); cat.dispose(); disposeTree(eyes); b.dispose(); },
  };
}
