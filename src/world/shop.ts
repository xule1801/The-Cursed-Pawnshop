import * as THREE from 'three';
import { WorldBuilder, type World } from './kit';
import * as tex from './textures';

export interface Shop extends World { taDaoSpot: { x: number; z: number }; setRelicShown(on: boolean): void }

/** Tường, quầy, tủ thuốc, kệ, bàn vẽ bùa: dùng chung cho tiệm ban ngày và màn đêm. back: chừa cửa thông ra sân sau. */
export function furnishShop(b: WorldBuilder, back: boolean): void {
  b.block('floorWood', 0, -0.1, 0, 12, 0.1, 9, { solid: false });
  b.block('ceiling', 0, 3, 0, 12, 0.1, 9, { solid: false });
  b.wall('wallWarm', 'x', -4.5, -6, 6, back ? [[1.8, 1.1]] : []);
  b.wall('wallWarm', 'z', -6, -4.5, 4.5);
  b.wall('wallWarm', 'z', 6, -4.5, 4.5);
  b.wall('wallWarm', 'x', 4.5, -6, 6, [[0, 2]]);
  b.walls.push({ minX: -1, maxX: 1, minZ: 4.6, maxZ: 5 }); // ngưỡng cửa: thấy phố nhưng người và máy quay không ra
  for (const x of back ? [-5.85, -2, 5.85] : [-5.85, -2, 2, 5.85]) b.block('redWood', x, 0, -4.36, 0.22, 3, 0.2, { solid: false });
  for (const z of [-3, 0, 3]) b.block('darkWood', 0, 2.8, z, 12, 0.18, 0.2, { solid: false });

  // Quầy gỗ cao
  b.block('darkWood', 0, 0, -1.9, 5, 1.15, 0.7);
  b.block('redWood', 0, 1.15, -1.9, 5.2, 0.07, 0.85, { solid: false });
  for (let x = -2.4; x <= 2.41; x += 0.4) b.cylinder('brass', x, 1.22, -2.2, 0.015, 0.015, 0.9);
  b.block('darkWood', 0, 2.1, -2.2, 5, 0.08, 0.1, { solid: false });
  b.block('paper', 0.7, 1.22, -1.8, 0.42, 0.04, 0.3, { solid: false, rotY: 0.2 });
  b.block('black', -0.8, 1.22, -1.75, 0.46, 0.05, 0.2, { solid: false });
  b.cylinder('brass', 1.7, 1.22, -1.8, 0.1, 0.14, 0.1);

  // Tủ thuốc sau quầy
  for (const x of [-3.6, 0, 3.6]) {
    b.block('darkWood', x, 0, -4.15, 2.4, 2.3, 0.45);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
      b.block('redWood', x - 0.92 + i * 0.46, 0.25 + j * 0.5, -3.91, 0.4, 0.42, 0.03, { solid: false });
      b.block('brass', x - 0.92 + i * 0.46, 0.44 + j * 0.5, -3.88, 0.05, 0.05, 0.03, { solid: false });
    }
  }

  // Kệ tà vật bên phải
  b.block('darkWood', 5.65, 0, 0.6, 0.45, 2.4, 2.8);
  for (const y of [0.5, 1.1, 1.7]) b.block('redWood', 5.4, y, 0.6, 0.35, 0.05, 2.6, { solid: false });
  b.cylinder('ceramic', 5.35, 0.55, 1.4, 0.07, 0.12, 0.32);
  b.block('black', 5.35, 0.55, 0.5, 0.2, 0.16, 0.34, { solid: false });
  b.cylinder('ceramic', 5.35, 1.75, 0.1, 0.1, 0.05, 0.22);
  b.block('redCloth', 5.36, 1.15, 0.6, 0.24, 0.05, 0.4, { solid: false });

  // Bàn vẽ bùa bên trái phía trước
  b.block('redWood', -4.7, 0.72, 2.2, 1.6, 0.07, 0.85, { solid: false });
  b.block('darkWood', -4.7, 0, 2.2, 1.4, 0.72, 0.65);
  b.cylinder('ceramic', -5.2, 0.79, 2.35, 0.05, 0.07, 0.14);
  const bua = tex.talisman();
  for (let i = 0; i < 3; i++) b.plane(bua, -4.9 + i * 0.28, 0.797 + i * 0.001, 2.2, 0.17, 0.34, { rotX: -Math.PI / 2 });
  for (let i = 0; i < 4; i++) b.plane(bua, -5.88, 1.7, 1.5 + i * 0.42, 0.2, 0.42, { rotY: Math.PI / 2 });

  // Tranh cuộn bản đồ trên tường trái
  b.plane(tex.scroll(), -5.88, 1.65, -1.6, 1.3, 1.9, { rotY: Math.PI / 2 });
  for (const y of [0.66, 2.6]) b.block('redWood', -5.85, y, -1.6, 0.07, 0.07, 1.5, { solid: false });

  // Bàn khách, ghế, thảm
  b.plane(tex.rug(), 0, 0.012, 1.6, 3.6, 2.6, { rotX: -Math.PI / 2 });
  b.block('darkWood', 3, 0.42, 3, 0.55, 0.06, 0.55, { solid: false });
  b.block('darkWood', 3, 0, 3, 0.45, 0.42, 0.45);
  b.block('darkWood', 3, 0.48, 3.25, 0.55, 0.6, 0.06, { solid: false });

  // Biển hiệu treo trong nhà, trên quầy
  b.plane(tex.sign('TÀ TỰ HÀO', '#241109', '#d8a94a'), 0, 2.55, -2.12, 2.6, 0.62);
}

export function createShop(): Shop {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x0a0f18);
  scene.fog = new THREE.FogExp2(0x0c0d12, 0.045);
  furnishShop(b, false);

  const relic = new THREE.Group();
  const bone = new THREE.MeshStandardMaterial({ color: 0xe6dcc2, roughness: 0.5, emissive: 0x3a2a12 });
  const bead = new THREE.SphereGeometry(0.026, 7, 5);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const m = new THREE.Mesh(bead, bone);
    m.position.set(Math.cos(a) * 0.1, 0, Math.sin(a) * 0.15);
    relic.add(m);
  }
  relic.position.set(5.34, 1.23, 0.6);
  relic.visible = false;
  scene.add(relic);

  // Phố ngoài cửa và cây hòe già
  b.block('stone', 0, -0.12, 9.5, 22, 0.1, 10, { solid: false });
  b.cylinder('black', 2.1, 0, 9.4, 0.22, 0.42, 3.4);
  for (const [x, y, z, r] of [[2.1, 3.9, 9.4, 1.5], [1.1, 3.4, 9.8, 1], [3.2, 3.5, 9, 1.1]] as const) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), new THREE.MeshStandardMaterial({ color: 0x141d18, flatShading: true }));
    m.position.set(x, y, z);
    scene.add(m);
  }
  b.block('wallCold', -3.5, 0, 13, 6, 4, 0.4, { solid: false });
  b.block('wallCold', 4, 0, 13.6, 7, 5, 0.4, { solid: false });

  // Đèn
  const lamps: { l: THREE.PointLight; p: number; k: number }[] = [];
  const lantern = (x: number, y: number, z: number, power: number, range = 9) => {
    b.cylinder('flame', x, y, z, 0.12, 0.12, 0.24, false, 10);
    b.cylinder('redWood', x, y + 0.24, z, 0.06, 0.16, 0.06, false, 10);
    b.cylinder('redWood', x, y - 0.05, z, 0.16, 0.1, 0.05, false, 10);
    lamps.push({ l: b.light(0xffa45a, power, range, x, y, z), p: power, k: lamps.length * 1.7 });
  };
  lantern(-2.9, 2.2, -0.9, 17);
  lantern(2.9, 2.2, -0.9, 17);
  lantern(-4.3, 1.9, 2.9, 11, 7);
  lantern(4.4, 2, 2.1, 11, 7);
  scene.add(new THREE.HemisphereLight(0x8f7a66, 0x2a1c12, 1.25));
  const moon = new THREE.DirectionalLight(0x7f9cc8, 1.1);
  moon.position.set(-3, 6, 12);
  moon.target.position.set(1, 0, 6);
  scene.add(moon, moon.target);

  b.interactables.push(
    { id: 'quay', pos: { x: 0, z: -1.2 }, radius: 1.5, label: 'Quầy: mua bán' },
    { id: 'ke', pos: { x: 5.1, z: 0.6 }, radius: 1.4, label: 'Kệ tà vật' },
    { id: 'ban-bua', pos: { x: -4.7, z: 1.6 }, radius: 1.4, label: 'Bàn vẽ bùa' },
    { id: 'ban-do', pos: { x: -5.4, z: -1.6 }, radius: 1.3, label: 'Tranh cuộn: chọn vụ' },
  );
  b.finish();

  let t = 0;
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0, z: 1 }, spawnYaw: Math.PI, taDaoSpot: { x: 1.1, z: 1 },
    setRelicShown(on) { relic.visible = on; },
    update(dt) {
      t += dt;
      for (const { l, p, k } of lamps) l.intensity = p * (0.93 + 0.07 * Math.sin(t * 7 + k) * Math.sin(t * 3.1 + k * 2));
      relic.rotation.y = Math.sin(t * 0.4) * 0.2;
    },
    dispose: () => b.dispose(),
  };
}
