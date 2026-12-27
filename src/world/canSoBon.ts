import * as THREE from 'three';
import type { HeadRitual } from '../core/headRitual';
import { AIM_TIME } from '../core/headRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

/** Căn số bốn, chung cư ngoại ô: phòng khách, phòng tắm kính mờ, bếp và phòng ngủ có ngăn kéo khăn lụa. */
export function createCanSoBon(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x070709);
  scene.fog = new THREE.FogExp2(0x0a090b, 0.05);

  b.block('floorWood', 0, -0.1, 0, 12, 0.1, 11, { solid: false });
  b.block('tile', 4.2, -0.095, -3.0, 3.6, 0.1, 5, { solid: false, tile: 0.8 });
  b.block('wallCold', 0, 3, 0, 12, 0.1, 11, { solid: false });
  b.wall('wallCold', 'x', -5.5, -6, 6);
  b.wall('wallCold', 'x', 5.5, -6, 6);
  b.wall('wallCold', 'z', -6, -5.5, 5.5);
  b.wall('wallCold', 'z', 6, -5.5, 5.5);
  b.wall('wallWarm', 'x', 0.8, -6, 6, [[-0.2, 1.5]]);
  b.wall('wallWarm', 'z', 1.6, 0.8, 5.5, [[3.2, 1.1]]);
  // Vách phòng tắm: nửa dưới tường, hai ô kính mờ
  b.wall('wallWarm', 'z', 2.4, -1.9, 0.8);
  b.block('darkWood', 2.4, 0, -3.65, 0.14, 0.12, 3.6);
  b.walls.push({ minX: 2.3, maxX: 2.5, minZ: -5.5, maxZ: -1.8, low: false });
  b.block('darkWood', 2.4, 2.4, -3.65, 0.14, 0.12, 3.7, { solid: false });
  b.block('wallWarm', 2.4, 2.52, -3.65, 0.2, 0.48, 3.7, { solid: false });
  for (const z of [-5.4, -3.85, -3.75, -1.9]) b.block('darkWood', 2.4, 0, z, 0.12, 2.4, 0.09, { solid: false });
  const glass = new THREE.MeshStandardMaterial({ color: 0xa9bcc0, transparent: true, opacity: 0.62, roughness: 0.9, emissive: 0x7f9a98, emissiveIntensity: 0.35, side: THREE.DoubleSide, depthWrite: false });
  for (const [z, d] of [[-4.6, 1.5], [-2.85, 1.8]] as const) { const m = new THREE.Mesh(new THREE.PlaneGeometry(d, 2.28), glass); m.rotation.y = -Math.PI / 2; m.position.set(2.36, 1.26, z); m.renderOrder = 2; scene.add(m); }
  b.cylinder('brass', 2.28, 1.02, -2.15, 0.03, 0.03, 0.05);
  // Bóng mờ sau kính: thân đứng, cái đầu nằm trên tay
  const shade = tex.silhouette();
  const bodyMat = new THREE.MeshBasicMaterial({ color: 0x1a2426, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, ...(shade ? { map: shade } : {}) });
  const shadow = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.5), bodyMat);
  trunk.position.y = 0.75;
  const uv = trunk.geometry.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 0.76);
  const blob = tex.glow();
  const loose = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.62), new THREE.MeshBasicMaterial({ color: 0x141c1e, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide, ...(blob ? { map: blob } : {}) }));
  loose.position.set(0.32, 1.12, 0.01);
  shadow.add(trunk, loose);
  shadow.rotation.y = -Math.PI / 2;
  // Bóng in lên mặt kính nên vẽ sau tấm kính
  trunk.renderOrder = loose.renderOrder = 3;
  shadow.position.set(2.33, 0.12, -4.6);
  scene.add(shadow);
  b.block('white', 5.4, 0, -3.6, 1.0, 0.55, 1.9);
  b.block('white', 5.6, 0.62, -1.4, 0.6, 0.18, 0.75);

  // Cửa sổ có gió, rèm mỏng
  const city = tex.cityNight();
  const win = (x: number, z: number, side: boolean) => {
    b.plane(city, x, 1.6, z, 1.5, 1.5, { rotY: side ? Math.PI / 2 : 0, unlit: true, color: 0x8a8698 });
    for (const s of [-1, 0, 1]) b.block('white', side ? x + 0.02 : x + s * 0.75, 0.82, side ? z + s * 0.75 : z + 0.02, 0.06, 1.56, 0.06, { solid: false });
    for (const y of [0.82, 2.32]) b.block('white', x, y, z, side ? 0.08 : 1.6, 0.07, side ? 1.6 : 0.08, { solid: false });
  };
  win(-3.2, -5.38, false);
  win(-5.88, -2.2, true);
  const curtains = [[-4.05, -5.25, 0], [-2.35, -5.25, 0], [-5.75, -3.05, 1], [-5.75, -1.35, 1]].map(([x, z, side]) => {
    const g = new THREE.PlaneGeometry(0.55, 2.3, 10, 12);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x7a6a66, roughness: 1, side: THREE.DoubleSide }));
    m.position.set(x!, 1.35, z!);
    if (side) m.rotation.y = Math.PI / 2;
    scene.add(m);
    return m;
  });

  // Phòng khách: ghế dài, bàn trà với lọ dầu, tivi
  b.block('redCloth', -3.3, 0, 0.15, 2.7, 0.42, 0.95);
  b.block('redCloth', -3.3, 0.42, 0.55, 2.7, 0.42, 0.2, { solid: false });
  for (const x of [-4.62, -1.98]) b.block('redCloth', x, 0.42, 0.15, 0.16, 0.18, 0.95, { solid: false });
  b.block('darkWood', -3.5, 0.3, -1.45, 1.1, 0.05, 0.5, { solid: false });
  for (const x of [-3.95, -3.05]) b.block('darkWood', x, 0, -1.45, 0.06, 0.3, 0.42, { solid: false });
  b.walls.push({ minX: -4.05, maxX: -2.95, minZ: -1.7, maxZ: -1.2, low: true });
  const oil = new THREE.MeshStandardMaterial({ color: 0xd8a83a, transparent: true, opacity: 0.85, roughness: 0.1, emissive: 0x6a4a08, emissiveIntensity: 0.6 });
  const vial = new THREE.Mesh(loft([[0, 0.034, 0.034], [0.1, 0.04, 0.04], [0.15, 0.014, 0.014], [0.2, 0.017, 0.017]], { rows: 18, seg: 20 }), oil);
  vial.position.set(-3.35, 0.35, -1.42);
  scene.add(vial);
  for (const x of [-3.7, -3.6]) b.cylinder('ceramic', x, 0.35, -1.55, 0.032, 0.026, 0.05, false, 12);
  b.block('black', -0.6, 0, -5.15, 1.6, 0.45, 0.4);
  b.block('black', -0.6, 0.5, -5.25, 1.25, 0.72, 0.05, { solid: false });
  b.plane(null, -0.6, 0.86, -5.22, 1.18, 0.65, { unlit: true, color: 0x0c1016 });

  // Bếp và lối vào: tủ lạnh, móc áo
  b.block('white', -5.2, 0, 2.4, 0.75, 1.85, 0.75);
  b.block('steel', -4.62, 0.05, 2.05, 0.7, 1.75, 0.06, { solid: false, rotY: 0.65 });
  b.block('ceramic', -4.83, 0.3, 2.42, 0.03, 1.3, 0.55, { solid: false });
  b.block('white', -5.2, 0, 4.2, 0.7, 0.88, 2.2);
  b.block('marble', -5.2, 0.88, 4.2, 0.74, 0.04, 2.25, { solid: false });
  b.block('darkWood', 0.9, 1.7, 5.36, 1.0, 0.09, 0.05, { solid: false });
  const coat = loft([[-0.8, 0.24, 0.07], [-0.35, 0.22, 0.09], [-0.08, 0.2, 0.07], [0, 0.05, 0.03]], { rows: 28, seg: 40, fold: (q, y) => 0.012 * Math.sin(q * 6 + y * 5) });
  coat.translate(0.9, 1.68, 5.24);
  b.add('redCloth', coat);
  b.block('steel', -1.4, 0, 5.38, 1.05, 2.15, 0.06, { solid: false });
  b.cylinder('brass', -1.05, 1.0, 5.32, 0.03, 0.03, 0.03);

  // Phòng ngủ: giường, tủ ngăn kéo khăn
  b.block('darkWood', 4.5, 0, 4.3, 1.9, 0.35, 2.1);
  b.block('white', 4.5, 0.35, 4.3, 1.84, 0.18, 2.04, { solid: false });
  for (const x of [4.05, 4.95]) b.block('cloth', x, 0.53, 5.05, 0.6, 0.12, 0.36, { solid: false });
  b.block('darkWood', 5.6, 0, 1.6, 0.6, 0.95, 1.1);
  b.block('redWood', 5.18, 0.62, 1.6, 0.4, 0.16, 0.95, { solid: false });
  (['pink', 'paper', 'ceramic', 'white'] as const).forEach((m, i) => b.block(m, 5.16, 0.77, 1.28 + i * 0.21, 0.28, 0.04, 0.17, { solid: false, rotY: i * 0.05 }));
  const stain = b.plane(shade, 4.5, 0.545, 4.2, 0.95, 1.9, { rotX: -Math.PI / 2, transparent: true, unlit: true, color: 0x0c1a12, opacity: 0 });

  // Áo quần sụp xuống lúc cái đầu rời thân
  const husk = new THREE.Mesh(loft([[-0.6, 0.12, 0.04], [-0.3, 0.3, 0.09], [0.1, 0.27, 0.1], [0.5, 0.18, 0.07], [0.62, 0.05, 0.03]], { rows: 40, seg: 60, fold: (q, y) => 0.02 * Math.sin(q * 7 + y * 12) }), new THREE.MeshStandardMaterial({ color: 0x3b2a3c, roughness: 1 }));
  husk.rotation.x = Math.PI / 2;
  husk.position.set(0.9, 0.09, -4.55);
  husk.castShadow = true;
  husk.visible = false;
  scene.add(husk);

  const exits: Vec2[] = [{ x: -3.2, z: -4.9 }, { x: -5.4, z: -2.2 }, { x: -0.2, z: 0.35 }];
  const marks = exits.map((e) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.74, 44), new THREE.MeshBasicMaterial({ color: 0xff3a1c, transparent: true, opacity: 0, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(e.x, 0.035, e.z);
    scene.add(m);
    return m;
  });

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.25, 0.08), b.mats.white);
  door.position.set(-0.2, 1.125, 0.8);
  door.visible = false;
  scene.add(door);

  scene.add(new THREE.HemisphereLight(0x928c98, 0x1a1412, 1.1));
  const lights = [
    b.light(0xffc890, 8, 8, -2.6, 2.5, -2.6),
    b.light(0xb8e0e0, 8, 6, 4.0, 2.1, -4.2),
    b.light(0xffd0a0, 6, 7, -2.6, 2.6, 3.2),
    b.light(0xff9a78, 5, 6.5, 4.0, 2.3, 3.0),
    b.light(0x8898c8, 4, 6, -4.8, 2.0, -4.2),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.9 }));

  b.interactables.push(
    { id: 'lo-dau', pos: { x: -3.4, z: -2.0 }, radius: 0.9, label: 'Lọ dầu vàng trên bàn trà' },
    { id: 'khan-lua', pos: { x: 4.7, z: 1.7 }, radius: 0.95, label: 'Ngăn kéo khăn lụa' },
    { id: 'bong-kinh', pos: { x: 1.6, z: -4.7 }, radius: 0.85, label: 'Nhìn qua ô kính mờ' },
    { id: 'tu-lanh', pos: { x: -4.2, z: 2.9 }, radius: 0.95, label: 'Tủ lạnh hé cửa' },
    { id: 'vay-do', pos: { x: 3.1, z: 4.2 }, radius: 0.9, label: 'Chiếc giường lạnh ngắt', needsAmNhan: true },
    { id: 'ao-khoac', pos: { x: 0.9, z: 4.6 }, radius: 0.85, label: 'Lục túi áo Lưu Phú Quý lấy bùa' },
    { id: 'cua-tam', pos: { x: 1.6, z: -2.5 }, radius: 0.85, label: 'Gõ cửa phòng tắm: gọi Tiểu Mỹ' },
    { id: 'luu-say', pos: { x: -2.2, z: -0.8 }, radius: 0.75, label: 'Lay Lưu Phú Quý dậy' },
    { id: 'ho-tu-can', pos: { x: -2.5, z: 4.0 }, radius: 0.85, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: -1.2, z: 4.7 }, radius: 0.8, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  let ritual: HeadRitual | null = null;
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: -1.0, z: 3.7 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.9, maxX: 2.3, minZ: -5.4, maxZ: 0.7 },
    door: { minX: -0.95, maxX: 0.55, minZ: 0.7, maxZ: 0.9 }, lair: { x: 2.6, z: -3.6 },
    enemySpawn: { x: 1.2, z: -3.9 }, fightStart: { x: -1.6, z: -2.4 },
    head: { exits, box: { minX: -4.6, maxX: 1.5, minZ: -4.5, maxZ: -0.7 } },
    patrols: [],
    people: [
      { id: 'luu-say', outfit: 'luu-phu-quy', pos: { x: -2.25, z: 0.05 }, yaw: Math.PI / 2, pose: 'down', y: 0.44, fight: 'down' },
      { id: 'ho-tu-can', outfit: 'ho-tu', pos: { x: -2.9, z: 4.8 }, yaw: 2.6 },
    ],
    theme: 'tieu-my', dust: 0xc8b8a8, warm: 0.3,
    intro: 'Cả nhà thơm mùi dầu ngọt. Trong phòng tắm nước chảy mãi không thôi.',
    setSun() { /* vụ này không dùng nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound(id) { if (id === 'lo-dau') vial.visible = false; },
    setDoor(closed) { door.visible = closed; shadow.visible = !closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
    },
    setDread(v) { dread = v; },
    setHead(r) { ritual = r; husk.visible = !!r; },
    setBroken() { ritual = null; husk.visible = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      (stain.material as THREE.Material).opacity = eye * 0.9;
      loose.position.y = 1.12 + Math.sin(t * 5) * 0.025;
      loose.rotation.z = Math.sin(t * 2.5) * 0.12;
      curtains.forEach((m, i) => { m.rotation.x = Math.sin(t * 1.4 + i) * 0.05; });
      marks.forEach((m, i) => {
        const on = ritual && ritual.exit === i && (ritual.state === 'aim' || ritual.state === 'dash');
        (m.material as THREE.MeshBasicMaterial).opacity = on ? 0.75 + 0.2 * Math.sin(t * 16) : ritual ? 0.14 : 0;
        m.scale.setScalar(on ? 1 + (ritual!.state === 'aim' ? ritual!.aim / AIM_TIME : 0) * 0.9 : 1);
      });
      for (const x of lights) x.l.intensity = x.p * (1 - (0.05 + 0.45 * dread) * Math.max(0, Math.sin(t * 10 + x.k) * Math.sin(t * 5.7 + x.k * 3) * 1.4)) * (1 - 0.15 * dread);
      if (door.visible) ([[2, 0.6, -1.0, 0xffd0a0], [3, -4.6, -1.0, 0xffb890]] as const).forEach(([n, x, z, c]) => { const { l } = lights[n]!; l.position.set(x, 2.3, z); l.color.setHex(c); l.intensity = 4.6; });
    },
    dispose: () => { door.geometry.dispose(); b.dispose(); },
  };
}
