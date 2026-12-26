import * as THREE from 'three';
import type { Vec2 } from '../core/types';
import type { Box } from '../engine/collision';
import { WorldBuilder, type World } from './kit';
import * as tex from './textures';

export interface TaDaoHouse extends World {
  lamps: Vec2[]; arena: Box; bedroomDoor: Box; mirror: Vec2;
  setAmNhan(on: boolean): void;
  setFound(id: string): void;
  setDoor(closed: boolean): void;
  setLamp(i: number, state: 'off' | 'lit' | 'sealed'): void;
  setRiceTaken(): void;
  /** 0–1: đèn trong nhà chập chờn mạnh dần. */
  setDread(v: number): void;
}

export function createTaDaoHouse(): TaDaoHouse {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x05080b);
  scene.fog = new THREE.FogExp2(0x070c10, 0.085);

  // Sàn, trần
  b.block('floorWood', 0, -0.1, 0, 18, 0.1, 12, { solid: false });
  b.block('tile', 6.5, -0.005, -3, 4.8, 0.015, 5.8, { solid: false });
  b.block('tile', 4.5, -0.005, 4, 8.8, 0.015, 3.8, { solid: false });
  b.block('ceiling', 0, 3, 0, 18, 0.1, 12, { solid: false });

  // Tường bao
  b.wall('wallCold', 'x', -6, -9, 9);
  b.wall('wallCold', 'x', 6, -9, 9);
  b.wall('wallCold', 'z', -9, -6, 6);
  b.wall('wallCold', 'z', 9, -6, 6);
  // Tường trong
  b.wall('wallCold', 'x', 0, -9, 9, [[-6.5, 1.5], [0, 1.6], [6.5, 1.5]]);
  b.wall('wallCold', 'x', 2, -9, 9, [[-4.5, 2.2], [4.5, 1.6]]);
  b.wall('wallCold', 'z', -4, -6, 0);
  b.wall('wallCold', 'z', 4, -6, 0);
  b.wall('wallCold', 'z', 0, 2, 6);

  // Cửa ra vào
  b.block('redWood', -4.5, 0, 5.86, 1.5, 2.25, 0.08, { solid: false });
  b.block('brass', -4, 1.05, 5.8, 0.06, 0.14, 0.05, { solid: false });

  // Phòng khách: chiếc ghế trống dưới đèn
  b.plane(tex.rug(), -6.9, 0.014, 4, 2.6, 2.4, { rotX: -Math.PI / 2 });
  b.block('darkWood', -7, 0.45, 4.4, 0.55, 0.06, 0.55, { solid: false });
  b.block('darkWood', -7, 0, 4.4, 0.42, 0.45, 0.42);
  b.block('darkWood', -7, 0.5, 4.66, 0.55, 0.7, 0.06, { solid: false });
  b.block('cloth', -8.3, 0, 3.6, 0.9, 0.45, 2.4);
  b.block('cloth', -8.68, 0.45, 3.6, 0.22, 0.5, 2.4, { solid: false });
  b.block('darkWood', -1, 0, 5.55, 1.6, 0.6, 0.5);
  b.block('black', -1, 0.6, 5.6, 1.1, 0.7, 0.08, { solid: false });

  // Bếp
  b.block('darkWood', 4.6, 0, 5.6, 6, 0.9, 0.6);
  b.block('ceramic', 4.6, 0.9, 5.6, 6.1, 0.06, 0.66, { solid: false });
  b.block('darkWood', 3.4, 0, 3.7, 1.6, 0.75, 0.9);
  b.cylinder('ceramic', 8.3, 0, 3.4, 0.3, 0.24, 0.62, true);
  b.cylinder('darkWood', 8.3, 0.62, 3.4, 0.31, 0.31, 0.05);
  b.cylinder('black', 6, 0.96, 5.6, 0.2, 0.16, 0.18);

  // Phòng làm việc
  b.block('darkWood', -7.6, 0, -5.1, 1.9, 0.76, 0.8);
  b.block('redWood', -7.6, 0.76, -5.1, 2, 0.05, 0.9, { solid: false });
  b.block('darkWood', -8.65, 0, -2.2, 0.45, 2.3, 2.6);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) {
    b.block((['redCloth', 'cloth', 'paper', 'black'] as const)[(i * 3 + j) % 4]!, -8.41, 0.2 + i * 0.52, -3.3 + j * 0.27, 0.08, 0.3 + ((i + j) % 3) * 0.05, 0.16, { solid: false });
  }
  b.block('paper', -7.45, 0.815, -4.95, 0.3, 0.01, 0.42, { solid: false, rotY: 0.25 });
  b.block('cloth', -5, 0, -5.4, 0.8, 0.5, 0.7);

  // Phòng ngủ: giường, bàn trang điểm, gương lớn
  b.block('darkWood', 2.95, 0, -1.75, 1.7, 0.4, 2.3);
  b.block('cloth', 2.95, 0.4, -1.75, 1.6, 0.16, 2.2, { solid: false });
  b.block('redCloth', 2.95, 0.56, -2.15, 1.64, 0.05, 1.3, { solid: false });
  b.block('darkWood', 3.75, 0, -1.75, 0.12, 1.2, 2.3, { solid: false });
  b.block('redWood', -3.65, 0, -2.85, 0.45, 0.78, 1);
  b.block('black', -3.6, 0.78, -2.85, 0.24, 0.1, 0.34, { solid: false });
  b.block('redCloth', -3.6, 0.88, -2.85, 0.2, 0.015, 0.3, { solid: false });
  b.block('redWood', 0, 0, -5.82, 1.7, 2.45, 0.12, { solid: false });
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0x18262a, metalness: 0.9, roughness: 0.18, emissive: 0x061616 });
  const mirrorMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.1), mirrorMat);
  mirrorMesh.position.set(0, 1.25, -5.74);
  scene.add(mirrorMesh);

  // Phòng tắm
  b.block('ceramic', 8.2, 0, -2.6, 1.2, 0.6, 2.4);
  b.block('ceramic', 6.4, 0, -5.6, 1.1, 0.85, 0.5);
  const clothMat = new THREE.MeshStandardMaterial({ color: 0x4d1613, roughness: 1, side: THREE.DoubleSide });
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.35, 6, 6), clothMat);
  const vp = veil.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < vp.count; i++) vp.setZ(i, Math.sin(vp.getX(i) * 14) * 0.03);
  veil.geometry.computeVertexNormals();
  veil.position.set(6.4, 1.75, -5.8);
  scene.add(veil);

  // Dấu mũi chân trong hành lang: thấy được bằng mắt thường
  const prints = b.plane(tex.toePrints(), 2.6, 0.016, 1, 0.5, 2.6, { rotX: -Math.PI / 2, rotY: Math.PI / 2, transparent: true, opacity: 0.5 });

  // Bóng ẩn, chỉ hiện khi bật Âm Nhãn
  const hidden: THREE.Mesh[] = [];
  const shade = tex.silhouette();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const m = b.plane(shade, -7 + Math.sin(a) * 1.0, 0.02 + i * 0.001, 4.4 + Math.cos(a) * 1.0, 0.8, 1.9, { rotX: -Math.PI / 2, rotY: a, transparent: true, unlit: true, color: 0x010303, opacity: 0 });
    hidden.push(m);
  }
  for (let i = 0; i < 5; i++) {
    hidden.push(b.plane(shade, 5.9 + i * 0.26, 1.35 + (i % 2) * 0.05, -5.77 + i * 0.005, 0.5, 1.1, { transparent: true, unlit: true, color: 0x9fe8d8, opacity: 0 }));
  }

  // Cửa phòng ngủ sập lại khi đấu
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.25, 0.1), b.mats.redWood);
  door.position.set(0, 1.125, 0);
  door.visible = false;
  scene.add(door);

  // Ba đèn cây của nghi thức
  const lamps: Vec2[] = [{ x: -3.1, z: -4.8 }, { x: 3.1, z: -4.8 }, { x: -3.1, z: -0.95 }];
  const flames = lamps.map(({ x, z }) => {
    b.cylinder('darkWood', x, 0, z, 0.16, 0.22, 0.06);
    b.cylinder('brass', x, 0.06, z, 0.025, 0.03, 1.2);
    b.cylinder('brass', x, 1.26, z, 0.13, 0.05, 0.07);
    b.cylinder('paper', x, 1.33, z, 0.035, 0.035, 0.16);
    b.walls.push({ minX: x - 0.1, maxX: x + 0.1, minZ: z - 0.1, maxZ: z + 0.1, low: true });
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 7), new THREE.MeshBasicMaterial({ color: 0xffb65c }));
    m.position.set(x, 1.57, z);
    m.visible = false;
    scene.add(m);
    return { m, x, z, on: false, color: 0xffa04a };
  });

  // Ánh trăng qua cửa sổ
  const win = (x: number, z: number, rotY: number) => {
    b.plane(null, x, 1.7, z, 1.2, 1.2, { rotY, unlit: true, color: 0x35506b });
    const [sx, sz] = [Math.sin(rotY), Math.cos(rotY)];
    for (const o of [-0.4, 0, 0.4]) {
      b.block('darkWood', x + sz * o + sx * 0.02, 1.1, z - sx * o + sz * 0.02, 0.05, 1.2, 0.05, { solid: false });
    }
    b.block('darkWood', x + sx * 0.02, 1.68, z + sz * 0.02, Math.abs(sz) * 1.25 + 0.05, 0.05, Math.abs(sx) * 1.25 + 0.05, { solid: false });
  };
  win(-8.88, 2.9, Math.PI / 2);
  win(-5.6, -5.88, 0);
  win(2.3, -5.88, 0);
  win(8.88, -4.8, -Math.PI / 2);
  win(8.88, 4.6, -Math.PI / 2);

  scene.add(new THREE.HemisphereLight(0x54707a, 0x0d1010, 0.95));
  const bulbs = [
    b.light(0xffc27a, 7, 6.5, -7, 2.4, 4.4),
    b.light(0x7fa8c4, 6, 7, 0, 2.4, -3.4),
    b.light(0x8fb0a0, 5, 6, 6.6, 2.4, -3.2),
    b.light(0xd8a468, 5, 6, 5, 2.4, 3.8),
    b.light(0x7fa8c4, 4, 6, -6.6, 2.4, -3.4),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.3 }));
  b.cylinder('flame', -7, 2.45, 4.4, 0.05, 0.12, 0.14);

  b.interactables.push(
    { id: 'bong-thua', pos: { x: -7, z: 3.9 }, radius: 1.5, label: 'Chiếc ghế trống dưới đèn', needsAmNhan: true },
    { id: 'dau-got', pos: { x: 2.6, z: 1 }, radius: 1.3, label: 'Dấu chân trên bụi' },
    { id: 'hop-trang-suc', pos: { x: -3.2, z: -2.85 }, radius: 1.1, label: 'Hộp trang sức' },
    { id: 'bang-bien-nhan', pos: { x: -7.5, z: -4.5 }, radius: 1.2, label: 'Tờ biên nhận' },
    { id: 'guong-phu-vai', pos: { x: 6.4, z: -5.1 }, radius: 1.2, label: 'Tấm gương phủ vải', needsAmNhan: true },
    { id: 'hu-gao', pos: { x: 8.1, z: 3.3 }, radius: 1.3, label: 'Hũ gạo nếp' },
    { id: 'guong-lon', pos: { x: 0, z: -5.2 }, radius: 1.3, label: 'Gương lớn: gọi nó ra' },
    { id: 'cua-ra', pos: { x: -4.5, z: 5.6 }, radius: 1.1, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: -3, z: 4 }, spawnYaw: -Math.PI / 2,
    lamps, arena: { minX: -3.9, maxX: 3.9, minZ: -5.9, maxZ: -0.1 },
    bedroomDoor: { minX: -0.8, maxX: 0.8, minZ: -0.1, maxZ: 0.1 }, mirror: { x: 0, z: -5.2 },
    setAmNhan(on) { eyeOn = on; },
    setFound(id) {
      if (id === 'guong-phu-vai') { veil.position.y = 0.75; veil.scale.set(0.9, 0.5, 1); }
      if (id === 'dau-got') (prints.material as THREE.Material).opacity = 0.25;
    },
    setDoor(closed) { door.visible = closed; },
    setLamp(i, state) {
      const f = flames[i]!;
      f.on = state !== 'off';
      f.m.visible = f.on;
      const c = state === 'sealed' ? 0xffe2a0 : 0xffa04a;
      f.m.material.color.setHex(c);
      f.color = c;
    },
    setRiceTaken() { const i = b.interactables.findIndex((x) => x.id === 'hu-gao'); if (i >= 0) b.interactables.splice(i, 1); },
    setDread(v) { dread = v; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      hidden.forEach((m, i) => { (m.material as THREE.Material).opacity = eye * (0.75 + 0.2 * Math.sin(t * 1.5 + i)); });
      for (const { l, p, k } of bulbs) {
        const n = Math.sin(t * 9 + k) * Math.sin(t * 5.3 + k * 3) * Math.sin(t * 2.1 + k);
        l.intensity = p * (1 - (0.12 + 0.6 * dread) * Math.max(0, n * 1.6)) * (1 - 0.35 * dread);
      }
      // Cửa phòng ngủ đã đóng thì đèn ba phòng khác không ai thấy: mượn chúng cho ba ngọn nến,
      // đỡ phải tính thêm ba nguồn sáng trên mọi điểm ảnh.
      flames.forEach((f, i) => {
        if (door.visible) {
          const { l } = bulbs[[0, 3, 4][i]!]!;
          l.position.set(f.x, 1.65, f.z);
          l.color.setHex(f.color);
          l.intensity = f.on ? 9 + Math.sin(t * 11 + i) * 1.2 : 0;
        }
        f.m.scale.y = 1 + Math.sin(t * 13 + i) * 0.15;
      });
      mirrorMat.emissiveIntensity = 1 + Math.sin(t * 1.2) * 0.4 + dread * 2;
    },
    dispose: () => { door.geometry.dispose(); b.dispose(); },
  };
}
