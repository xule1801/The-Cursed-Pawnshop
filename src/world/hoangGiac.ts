import * as THREE from 'three';
import type { Vec2 } from '../core/types';
import { WALL_H, WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

/** Thôn Hoàng Giác giữa đêm: cổng làng ở phía +z, âm trạch không cửa sổ ở cuối thôn phía -z. */
export function createHoangGiac(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x070b12);
  scene.fog = new THREE.FogExp2(0x0a1018, 0.05);
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // Mặt đất và đường làng
  b.block('dirt', 0, -0.1, -1.5, 44, 0.1, 54, { solid: false, tile: 5 });
  for (let i = 0; i < 16; i++) b.block('rock', (rnd() - 0.5) * 1.1, -0.06, 16.4 - i * 1.72, 1.1 + rnd() * 0.7, 0.085, 0.95 + rnd() * 0.4, { solid: false, rotY: rnd() * 0.5 });

  // Rào đá bao quanh, bụi rậm phía sau
  const fence = (x: number, z: number, w: number, d: number) => {
    b.block('rock', x, 0, z, w, 1.05, d);
    b.walls.push({ minX: x - w / 2 - 0.1, maxX: x + w / 2 + 0.1, minZ: z - d / 2 - 0.1, maxZ: z + d / 2 + 0.1, low: true });
  };
  fence(-12.5, -1.5, 0.6, 38);
  fence(12.5, -1.5, 0.6, 38);
  fence(-6.9, 17.4, 10.8, 0.6);
  fence(6.9, 17.4, 10.8, 0.6);
  fence(-8.4, -20.4, 8, 0.6);
  fence(8.4, -20.4, 8, 0.6);
  b.walls.push({ minX: -1.6, maxX: 1.6, minZ: 17.3, maxZ: 17.7, low: true });
  const bush = (x: number, z: number, r: number) => {
    const g = new THREE.IcosahedronGeometry(r, 1);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const k = 0.8 + Math.abs(Math.sin(p.getX(i) * 9 + p.getY(i) * 7 + p.getZ(i) * 5)) * 0.35; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k); }
    g.computeVertexNormals();
    g.translate(x, r * 0.5, z);
    b.add('leaf', g);
  };
  for (let z = -20; z < 18; z += 2.1) { bush(-14 - rnd() * 1.4, z + rnd(), 1.1 + rnd() * 0.9); bush(14 + rnd() * 1.4, z + rnd(), 1.1 + rnd() * 0.9); }
  for (let x = -13; x < 13; x += 2.1) { bush(x, -22.3 - rnd(), 1.2 + rnd()); if (Math.abs(x) > 2.4) bush(x, 19 + rnd(), 1.1 + rnd() * 0.8); }

  // Cổng làng
  for (const s of [-1, 1]) { b.block('darkWood', s * 1.7, 0, 17.4, 0.3, 3, 0.3); }
  b.block('darkWood', 0, 3, 17.4, 4.4, 0.22, 0.34, { solid: false });
  b.block('thatch', 0, 3.22, 17.4, 4.9, 0.12, 0.9, { solid: false });
  b.plane(tex.sign('HOÀNG GIÁC', '#1c120a', '#8f7a4a'), 0, 2.72, 17.2, 1.9, 0.48, { rotY: Math.PI });

  // Cây: thân cong dần, cành trơ
  const limb = (mat: 'bark', from: THREE.Vector3, dir: THREE.Vector3, len: number, r: number, depth: number) => {
    const mid = from.clone().addScaledVector(dir, len * 0.5).add(new THREE.Vector3((rnd() - 0.5) * len * 0.25, 0, (rnd() - 0.5) * len * 0.25));
    const end = from.clone().addScaledVector(dir, len);
    const curve = new THREE.QuadraticBezierCurve3(from, mid, end);
    const g = new THREE.TubeGeometry(curve, 5, r, depth > 2 ? 9 : 5);
    const p = g.attributes.position as THREE.BufferAttribute;
    const ring = (depth > 2 ? 9 : 5) + 1;
    for (let i = 0; i < p.count; i++) {
      const u = Math.floor(i / ring) / 5;
      const c = curve.getPoint(u);
      const k = 1 - u * 0.45;
      p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k);
    }
    g.computeVertexNormals();
    b.add(mat, g);
    if (!depth) return;
    const n = depth > 2 ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const d = dir.clone().multiplyScalar(0.55).add(new THREE.Vector3(Math.sin((i / n) * 6.28 + rnd()) * 0.85, 0.25 + rnd() * 0.4, Math.cos((i / n) * 6.28 + rnd()) * 0.85)).normalize();
      limb(mat, end.clone(), d, len * (0.55 + rnd() * 0.2), r * 0.5, depth - 1);
    }
  };
  const tree = (x: number, z: number, s: number, depth: number) => {
    limb('bark', new THREE.Vector3(x, -0.1, z), new THREE.Vector3((rnd() - 0.5) * 0.25, 1, (rnd() - 0.5) * 0.25).normalize(), 2.6 * s, 0.3 * s, depth);
    const r = 0.32 * s;
    b.walls.push({ minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r, low: s < 1.5 });
  };
  tree(-5, 12.3, 2.1, 3);
  for (let i = 0; i < 6; i++) { const a = i * 1.05; limb('bark', new THREE.Vector3(-5, 0.35, 12.3), new THREE.Vector3(Math.sin(a), -0.22, Math.cos(a)), 1.5, 0.2, 0); }
  tree(10.6, 12.6, 1, 2);
  tree(-10.8, -1.4, 1.1, 2);
  tree(10.7, -14.5, 1.1, 2);
  tree(-10.6, -17.4, 1, 2);

  // Nhà dân: tường đất, mái rạ, cửa đóng
  const house = (x: number, z: number, w: number, d: number, face: 1 | -1) => {
    b.block('mud', x, 0, z, w, 2.4, d);
    b.block('rock', x, 0, z, w + 0.16, 0.35, d + 0.16, { solid: false });
    const half = w / 2 + 0.55;
    const slope = Math.atan2(1.5, half);
    for (const s of [-1, 1]) {
      const g = new THREE.BoxGeometry(half / Math.cos(slope) + 0.1, 0.22, d + 1.1, 1, 1, 1);
      g.rotateZ(-s * slope);
      g.translate(x + (s * half) / 2, 2.3 + 0.75, z);
      b.add('thatch', g);
    }
    for (const s of [-1, 1]) {
      const g = new THREE.BufferGeometry();
      const y = 2.4;
      const zz = z + (s * d) / 2;
      g.setAttribute('position', new THREE.Float32BufferAttribute([x - w / 2, y, zz, x + w / 2, y, zz, x, y + 1.35, zz], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 3, 0, 1.5, 1], 2));
      g.setIndex(s > 0 ? [0, 1, 2] : [1, 0, 2]);
      g.computeVertexNormals();
      b.add('mud', g);
    }
    // Cửa quay ra đường làng
    const fx = x + (face * w) / 2;
    b.block('darkWood', fx + face * 0.03, 0, z + d * 0.24, 0.08, 1.95, 1, { solid: false });
    b.block('darkWood', fx + face * 0.05, 1.95, z + d * 0.24, 0.14, 0.12, 1.3, { solid: false });
    return fx;
  };
  const window3 = (fx: number, z: number, face: 1 | -1, lit: boolean) => {
    b.plane(null, fx + face * 0.03, 1.4, z, 1.1, 0.8, { rotY: (face * Math.PI) / 2, unlit: true, color: lit ? 0xb8742a : 0x0a0d10 });
    for (const o of [-0.55, -0.18, 0.18, 0.55]) b.block('darkWood', fx + face * 0.06, 0.98, z + o, 0.05, 0.84, 0.05, { solid: false });
    for (const y of [0.96, 1.8]) b.block('darkWood', fx + face * 0.06, y, z, 0.07, 0.06, 1.2, { solid: false });
  };
  const chief = house(-6.8, 4.2, 5, 5.4, 1);
  window3(chief, 3.3, 1, true);
  window3(house(7.2, 8.2, 4.6, 4.8, -1), 7.4, -1, false);
  window3(house(7.4, -1.6, 4.8, 5, -1), -2.6, -1, false);
  house(-8.2, 10.2 - 0.4, 2.6, 2.8, 1);

  // Hai bóng người cúi trên chậu, in lên giấy cửa sổ nhà trưởng thôn
  const shade = tex.silhouette();
  const diners = [-0.24, 0.24].map((o) => b.plane(shade, chief + 0.036, 1.28, 3.3 + o, 0.36, 0.7, { rotY: Math.PI / 2, transparent: true, unlit: true, color: 0x140a04, opacity: 0.92 }));

  // Hiên nhà bên phải: vại dầu, củi, sọt
  b.block('darkWood', 4.45, 0, 1.7, 0.7, 0.62, 1.1);
  b.cylinder('ceramic', 4.45, 0.62, 1.95, 0.13, 0.17, 0.34);
  b.cylinder('ceramic', 4.5, 0.62, 1.45, 0.09, 0.11, 0.2);
  b.cylinder('thatch', 5.4, 0, 2.0, 0.34, 0.26, 0.5, true);
  for (let i = 0; i < 9; i++) b.block('bark', 4.6 + (i % 3) * 0.16, Math.floor(i / 3) * 0.15, 5.3, 0.14, 0.14, 1, { solid: false });
  b.walls.push({ minX: 4.5, maxX: 5.1, minZ: 4.8, maxZ: 5.8, low: true });
  // Vật che để nấp
  b.block('thatch', -1.9 - 0.7, 0, -1.2, 1.5, 1.9, 1.5, { tile: 0.8 });
  b.block('rock', 2.9, 0, -6.4, 1.7, 1.9, 0.5);
  b.cylinder('rock', 3.3, 0, 12.2, 0.7, 0.75, 0.75, true, 16);
  b.cylinder('black', 3.3, 0.74, 12.2, 0.56, 0.56, 0.02, false, 16);

  // Nghĩa địa bên trái
  const grave = (x: number, z: number, fresh: boolean) => {
    const g = new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    g.scale(0.62, fresh ? 0.55 : 0.36, 1.05);
    g.translate(x, -0.02, z);
    b.add(fresh ? 'mud' : 'dirt', g);
    b.block('rock', x, 0, z - 1.05, 0.62, fresh ? 0.95 : 0.55 + rnd() * 0.3, 0.13, { rotY: fresh ? 0 : (rnd() - 0.5) * 0.35 });
    b.walls.push({ minX: x - 0.5, maxX: x + 0.5, minZ: z - 0.9, maxZ: z + 0.8, low: true });
  };
  for (const [x, z] of [[-10.6, -5.4], [-8.7, -5.7], [-10.9, -9], [-10.4, -12.6], [-8.2, -12.9]] as const) grave(x, z, false);
  grave(-7.8, -9, true);
  b.plane(tex.sign('TRIỆU LẬP CĂN', '#4b4741', '#15110d', 128, 256), -7.8, 0.52, -9.97, 0.4, 0.7);
  for (let i = 0; i < 26; i++) b.plane(null, -7.8 + (rnd() - 0.5) * 2.6, 0.012 + i * 0.0006, -8.4 + (rnd() - 0.5) * 3, 0.13, 0.08, { rotX: -Math.PI / 2, rotY: rnd() * 6, color: 0xb8a878 });

  // Âm trạch: một cửa, không cửa sổ
  const [X, Z0, Z1] = [4, -19.2, -11];
  b.wall('mud', 'x', Z1, -X, X, [[0, 1.6]]);
  b.wall('mud', 'x', Z0, -X, X);
  b.wall('mud', 'z', -X, Z0, Z1);
  b.wall('mud', 'z', X, Z0, Z1);
  b.block('stone', 0, -0.055, (Z0 + Z1) / 2, 8, 0.075, 8.2, { solid: false });
  b.block('ceiling', 0, WALL_H, (Z0 + Z1) / 2, 8.6, 0.12, 8.8, { solid: false });
  for (const s of [-1, 1]) {
    const g = new THREE.BoxGeometry(5.2, 0.24, 9.6);
    g.rotateZ(-s * 0.36);
    g.translate(s * 2.35, 3.95, (Z0 + Z1) / 2);
    b.add('thatch', g);
  }
  for (const z of [-17.2, -15, -12.9]) b.block('darkWood', 0, 2.72, z, 8, 0.2, 0.2, { solid: false });
  // Mộ đá xanh giữa gian trong
  b.block('rock', 0, 0, -18.1, 2.5, 0.5, 1.5);
  b.block('rock', 0, 0.5, -18.1, 2.1, 0.22, 1.2, { solid: false });
  b.block('rock', 0, 0, -18.9, 1.1, 1.35, 0.18, { solid: false });
  b.block('dirt', 0, 0.72, -18.05, 1.5, 0.1, 0.8, { solid: false });
  for (const s of [-1, 1]) { b.cylinder('paper', s * 0.95, 0.72, -17.75, 0.025, 0.025, 0.2); b.cylinder('coldFlame', s * 0.95, 0.93, -17.75, 0.004, 0.018, 0.06); }
  b.cylinder('ceramic', 0, 0.82, -17.8, 0.1, 0.07, 0.09);

  // Dấu hiệu chỉ Âm Nhãn mới thấy: khí đen rỉ từ gốc cây và từ mộ đá
  const mist = tex.glow();
  const hidden = [[-5, 0.7, 13.2, 2.4], [-4.2, 0.5, 11.4, 1.8], [0, 1.1, -17.6, 3], [0, 0.4, -14.5, 3.4]].map(([x, y, z, s]) =>
    b.plane(mist, x!, y!, z!, s!, s!, { transparent: true, unlit: true, color: 0x5fd0b8, opacity: 0 }));
  const beneath = b.plane(tex.silhouette(), -7.8, 0.02, -7.1, 0.7, 1.7, { rotX: -Math.PI / 2, transparent: true, unlit: true, color: 0x8ff0dc, opacity: 0 });

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.25, 0.1), b.mats.darkWood);
  door.position.set(0, 1.125, Z1);
  door.visible = false;
  scene.add(door);

  // Vệt nắng: cột sáng và mảng nắng trên nền
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xffc777, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.3, 3, 28, 1, true), beamMat);
  beam.position.y = 1.5;
  const patchMat = new THREE.MeshBasicMaterial({ color: 0xffd08a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const patch = new THREE.Mesh(new THREE.CircleGeometry(1.3, 36), patchMat);
  patch.rotation.x = -Math.PI / 2;
  patch.position.y = 0.05;
  const shaft = new THREE.Group();
  shaft.add(beam, patch);
  shaft.visible = false;
  scene.add(shaft);

  // Trăng
  const moon = b.plane(mist, 9, 17, -40, 4.4, 4.4, { transparent: true, unlit: true, color: 0xc8d8ea });
  (moon.material as THREE.MeshBasicMaterial).fog = false;
  const sky = new THREE.HemisphereLight(0x5b7391, 0x14120e, 1.15);
  const moonLight = new THREE.DirectionalLight(0x9db8de, 0.75);
  moonLight.position.set(6, 12, -8);
  scene.add(sky, moonLight);
  const lights = [
    b.light(0xe08a35, 9, 7, chief + 0.9, 1.5, 3.3),
    b.light(0x74c7b4, 7, 6.5, 0, 1.6, -17),
    b.light(0xc98a4a, 4, 5.5, 4, 1.9, 1.2),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.1 }));

  b.interactables.push(
    { id: 'cay-chet', pos: { x: -4.4, z: 11.2 }, radius: 1.7, label: 'Cổ thụ chết khô' },
    { id: 'dong-tien', pos: { x: 0, z: 10 }, radius: 1.4, label: 'Thả đồng tiền buộc chỉ đỏ' },
    { id: 'cua-so', pos: { x: chief + 0.6, z: 3.3 }, radius: 1.2, label: 'Nhìn qua khe cửa sổ' },
    { id: 'mo-gia', pos: { x: -7.0, z: -7.6 }, radius: 1.5, label: 'Ngôi mộ mới đắp', needsAmNhan: true },
    { id: 'trieu-lao', pos: { x: -2.7, z: -17.2 }, radius: 1.5, label: 'Ông lão bị trói' },
    { id: 'vai-dau', pos: { x: 3.8, z: 1.8 }, radius: 1.2, label: 'Vại dầu ăn' },
    { id: 'ho-tu', pos: { x: 1.9, z: 15.2 }, radius: 1.4, label: 'Nói chuyện với Hổ Tử' },
    { id: 'mo-da', pos: { x: 0, z: -16.9 }, radius: 1.1, label: 'Bốc đất mộ: gọi nó ra' },
    { id: 'cua-ra', pos: { x: 0, z: 16.7 }, radius: 1.1, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  let sunK = 0;
  let sunOn = false;
  let sunFill = 0;
  const night = new THREE.Color(0x5b7391);
  const dawn = new THREE.Color(0xd8a878);
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0, z: 14.6 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -3.9, maxX: 3.9, minZ: -19.1, maxZ: -11.1 },
    door: { minX: -0.8, maxX: 0.8, minZ: -11.1, maxZ: -10.9 }, lair: { x: 0, z: -17.6 },
    enemySpawn: { x: 0, z: -16.6 }, fightStart: { x: 0, z: -13.4 },
    sun: { center: { x: 0, z: -14.2 }, spread: { x: 2.2, z: 1.6 } },
    patrols: [
      { route: [{ x: 1.2, z: 8.6 }, { x: 1.2, z: -3.6 }], speed: 1.05, wait: 1.6 },
      { route: [{ x: -7, z: -3.8 }, { x: 1.6, z: -4.6 }, { x: 1.6, z: -8.8 }, { x: -5, z: -8 }], speed: 1, wait: 1.2 },
      { route: [{ x: 9.8, z: -8.4 }, { x: -1.4, z: -9.6 }], speed: 0.95, wait: 2 },
    ],
    people: [
      { id: 'ho-tu', outfit: 'ho-tu', pos: { x: 2.4, z: 15.7 }, yaw: -2.5 },
      { id: 'trieu-lao', outfit: 'lao-trieu', pos: { x: -3.2, z: -17.9 }, yaw: 0.6, tied: true },
    ],
    theme: 'lang-hoang', dust: 0x6f8296, warm: 0,
    intro: 'Đừng để dân làng thấy. Đi khẽ, nấp sau tường, đừng chạy gần họ.',
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* cảnh này không đổi theo manh mối */ },
    setDoor(closed) { door.visible = closed; },
    setLamp() { /* nghi thức vụ này không dùng đèn */ },
    setTaken(spot) { const i = b.interactables.findIndex((x) => x.id === spot); if (i >= 0) b.interactables.splice(i, 1); },
    setDread(v) { dread = v; },
    setSun(at: Vec2 | null, progress) { sunOn = !!at; sunFill = progress; if (at) shaft.position.set(at.x, 0, at.z); },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      hidden.forEach((m, i) => { (m.material as THREE.Material).opacity = eye * (0.4 + 0.15 * Math.sin(t * 1.3 + i)); m.scale.setScalar(1 + 0.12 * Math.sin(t * 0.8 + i * 2)); });
      (beneath.material as THREE.Material).opacity = eye * 0.22;
      diners.forEach((m, i) => { m.position.y = 1.28 - Math.abs(Math.sin(t * 2.2 + i * 1.3)) * 0.07; });
      sunK += ((sunOn ? 1 : 0) - sunK) * Math.min(1, dt * 1.6);
      shaft.visible = sunK > 0.01;
      beamMat.opacity = sunK * (0.028 + sunFill * 0.03);
      patchMat.opacity = sunK * (0.16 + sunFill * 0.16);
      sky.color.copy(night).lerp(dawn, sunK * 0.7);
      sky.intensity = 1.15 + sunK * 0.9;
      for (const { l, p, k } of lights) {
        const n = Math.sin(t * 9 + k) * Math.sin(t * 5.3 + k * 3);
        l.intensity = p * (1 - (0.1 + 0.5 * dread) * Math.max(0, n));
      }
      if (sunK > 0.01) {
        // Mượn đèn mộ làm nắng, đỡ thêm một nguồn sáng
        const { l } = lights[1]!;
        l.color.setHex(0xffc27a);
        l.position.set(shaft.position.x, 2.2, shaft.position.z);
        l.intensity = 7 + sunK * 16;
      } else if (lights[1]!.l.position.z !== -17) { lights[1]!.l.position.set(0, 1.6, -17); lights[1]!.l.color.setHex(0x74c7b4); }
    },
    dispose: () => { door.geometry.dispose(); b.dispose(); },
  };
}
