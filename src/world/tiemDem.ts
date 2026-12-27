import * as THREE from 'three';
import type { MirrorRitual } from '../core/mirrorRitual';
import { createCrow } from './animals';
import { loft } from './body';
import { disposeTree, WorldBuilder, type CaseWorld } from './kit';
import { furnishShop } from './shop';
import * as tex from './textures';

/** Tà Tự Hào lúc nửa đêm: gian trước tắt đèn, sân sau có cây, giếng và cửa kho dán bùa. */
export function createTiemDem(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x070b14);
  scene.fog = new THREE.FogExp2(0x080c15, 0.04);
  furnishShop(b, true);

  // Cửa trước cài then
  for (const s of [-1, 1]) b.block('redWood', s * 0.5, 0, 4.5, 0.98, 2.25, 0.08, { solid: false });
  b.block('darkWood', 0, 1.05, 4.42, 1.7, 0.12, 0.08, { solid: false });
  b.block('ceiling', 0, 3.1, 0, 12.6, 0.12, 9.6, { solid: false });
  // Hộp kim và tấm thiệp trên quầy
  b.block('redWood', 1.35, 1.22, -1.72, 0.3, 0.07, 0.16, { solid: false });
  for (let i = 0; i < 5; i++) b.block('steel', 1.27 + i * 0.04, 1.29, -1.72, 0.004, 0.004, 0.12, { solid: false });
  b.block('black', -0.2, 1.222, -1.66, 0.2, 0.006, 0.12, { solid: false, rotY: 0.3 });

  // Sân sau
  const [W, N, S] = [6, -12, -4.5];
  b.block('stone', 0, -0.1, (N + S) / 2, 12, 0.1, S - N, { solid: false });
  b.wall('wallCold', 'z', -W, N, S);
  b.wall('wallCold', 'z', W, N, S);
  b.wall('wallCold', 'x', N, -W, W);
  // Mái ngói viền đầu tường
  for (let i = 0; i < 38; i++) for (const s of [-1, 1]) b.cylinder('black', s * W, 2.98, S - 0.15 - i * 0.2, 0.1, 0.13, 0.12, false, 6);
  for (let i = 0; i < 60; i++) b.cylinder('black', -W + 0.1 + i * 0.2, 2.98, N, 0.1, 0.13, 0.12, false, 6);
  b.block('ceiling', 0, 2.9, S - 0.55, 12, 0.1, 1.1, { solid: false });
  for (const x of [-4.2, 4.2]) b.cylinder('redWood', x, 0, S - 1.0, 0.09, 0.1, 2.9, true);
  // Nhà kho: cửa hai cánh, dán kín bùa, gương bát quái trên lanh tô
  b.block('mud', 0, 0, N + 0.32, 4.4, 3.2, 0.4);
  b.block('black', 0, 3.2, N + 0.35, 4.9, 0.14, 0.9, { solid: false });
  for (const s of [-1, 1]) {
    b.block('redWood', s * 0.68, 0, N + 0.56, 1.32, 2.3, 0.07, { solid: false });
    b.cylinder('brass', s * 0.16, 1.1, N + 0.62, 0.05, 0.05, 0.02);
    b.block('darkWood', s * 1.42, 0, N + 0.56, 0.14, 2.45, 0.12, { solid: false });
  }
  b.block('darkWood', 0, 2.3, N + 0.56, 3, 0.16, 0.12, { solid: false });
  const bua = tex.talisman();
  for (let i = 0; i < 8; i++) { const m = b.plane(bua, -1.05 + (i % 4) * 0.7, i < 4 ? 1.75 : 0.95, N + 0.61, 0.2, 0.4); m.rotation.z = ((i * 7) % 5 - 2) * 0.04; if (i === 6) (m.material as THREE.MeshStandardMaterial).color.setHex(0x3a2a18); }
  const hands = b.plane(tex.handPrints('rgba(8,5,4,.95)', true), 0.95, 0.62, N + 0.615, 0.62, 0.31, { transparent: true });
  hands.rotation.z = 0.9;
  const gold = new THREE.MeshStandardMaterial({ color: 0xb08a3e, metalness: 0.7, roughness: 0.3, emissive: 0x6a5010, emissiveIntensity: 0.3 });
  const octagon = (r: number) => {
    const g = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.04, 8), gold);
    rim.rotation.x = Math.PI / 2;
    const glass = new THREE.Mesh(new THREE.CircleGeometry(r * 0.55, 28), new THREE.MeshStandardMaterial({ color: 0xcfe8f0, metalness: 0.9, roughness: 0.08, emissive: 0x9adcf0, emissiveIntensity: 0.35 }));
    glass.position.z = 0.023;
    g.add(rim, glass);
    for (let i = 0; i < 8; i++) for (let k = 0; k < 3; k++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const bar = new THREE.Mesh(new THREE.BoxGeometry((i >> k) & 1 ? r * 0.3 : r * 0.12, r * 0.045, 0.006), b.mats.black);
      const d = r * (0.66 + k * 0.09);
      bar.position.set(Math.cos(a) * d, Math.sin(a) * d, 0.023);
      bar.rotation.z = a + Math.PI / 2;
      g.add(bar);
    }
    return g;
  };
  const sign = octagon(0.24);
  sign.position.set(0, 2.72, N + 0.55);
  scene.add(sign);

  // Giếng, chum nước, bụi cây, bàn đá
  b.cylinder('rock', -4.1, 0, -8.6, 0.62, 0.68, 0.62, true, 20);
  b.cylinder('black', -4.1, 0.625, -8.6, 0.48, 0.48, 0.005, false, 20);
  for (const s of [-1, 1]) b.cylinder('bark', -4.1 + s * 0.68, 0, -8.6, 0.05, 0.06, 1.7);
  b.block('bark', -4.1, 1.66, -8.6, 1.6, 0.08, 0.1, { solid: false });
  const jar = loft([[0, 0.2, 0.2], [0.25, 0.34, 0.34], [0.55, 0.36, 0.36], [0.72, 0.27, 0.27], [0.76, 0.30, 0.30]], { rows: 24, seg: 30 });
  jar.translate(5.25, 0, -8.9);
  b.add('ceramic', jar);
  b.walls.push({ minX: 4.95, maxX: 5.55, minZ: -9.2, maxZ: -8.6, low: true });
  const bush = { x: 4.9, z: -6.7 };
  for (let i = 0; i < 150; i++) {
    const g = new THREE.SphereGeometry(1, 6, 4);
    g.scale(0.05 + ((i * 7) % 5) * 0.008, 0.008, 0.11);
    const a = i * 2.4;
    const r = 0.08 + ((i * 13) % 11) * 0.042;
    g.rotateX(0.5 + (i % 7) * 0.2);
    g.rotateY(-a);
    g.translate(bush.x + Math.cos(a) * r, 0.08 + ((i * 11) % 23) * 0.04, bush.z + Math.sin(a) * r);
    b.add('leaf', g);
  }
  b.walls.push({ minX: 4.5, maxX: 5.4, minZ: -7.1, maxZ: -6.3, low: true });
  // Bình sữa lăn cạnh bụi
  const bottle = loft([[0, 0.035, 0.035], [0.12, 0.036, 0.036], [0.15, 0.022, 0.022], [0.165, 0.024, 0.024], [0.19, 0.008, 0.008]], { rows: 18, seg: 18 });
  bottle.rotateZ(Math.PI / 2);
  bottle.rotateY(0.6);
  bottle.translate(4.45, 0.037, -7.25);
  b.add('pink', bottle);
  // Cây hòe chìa cành vào sân, nơi lũ quạ đậu
  b.cylinder('bark', -6.5, 0, -12.5, 0.16, 0.3, 3.9, false, 10);
  const boughs = [[-6.5, 3.6, -12.5, -3.2, 3.9, -10.2], [-6.5, 3.4, -12.5, -4.6, 4.0, -8.8], [-6.5, 3.7, -12.5, -2.6, 4.6, -11.4]] as const;
  for (const [x0, y0, z0, x1, y1, z1] of boughs) {
    const from = new THREE.Vector3(x0, y0, z0);
    const to = new THREE.Vector3(x1, y1, z1);
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([from, from.clone().lerp(to, 0.5).add(new THREE.Vector3(0, -0.12, 0.1)), to]), 12, 0.055, 6);
    b.add('bark', g);
  }
  // Lông quạ rơi
  for (let i = 0; i < 6; i++) { const g = new THREE.SphereGeometry(1, 8, 5); g.scale(0.018, 0.004, 0.10); g.rotateY(i * 1.3); g.translate(-2.9 + ((i * 5) % 7) * 0.09, 0.012, -10.3 + ((i * 3) % 5) * 0.09); b.add('black', g); }
  const crows = [[-3.4, 3.88, -10.3], [-4.7, 3.93, -8.95], [-3.0, 4.5, -11.35], [5.6, 3.1, -9.6], [2.6, 3.36, -11.6]].map(([x, y, z], i) => {
    const c = createCrow();
    c.object.position.set(x!, y!, z!);
    c.object.rotation.y = Math.atan2(-x!, -7 - z!) + (i - 2) * 0.2;
    c.object.scale.setScalar(1.5);
    scene.add(c.object);
    return { c, home: c.object.position.clone(), k: i };
  });

  // Vết bò, chỉ thấy bằng Âm Nhãn
  const crawl = [
    b.plane(tex.handPrints('rgba(150,220,255,.95)', true), -5.87, 1.5, -6.9, 2.6, 1.0, { rotY: Math.PI / 2, transparent: true, unlit: true, opacity: 0 }),
    b.plane(tex.handPrints('rgba(150,220,255,.95)', true), -5.87, 2.1, -9.3, 2.6, 1.0, { rotY: Math.PI / 2, transparent: true, unlit: true, opacity: 0 }),
  ];

  // Cửa ra sân sập lại
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.25, 0.08), b.mats.redWood);
  door.position.set(1.8, 1.125, S);
  door.visible = false;
  scene.add(door);

  // Gương cầm tay của nghi thức
  const mirror = octagon(0.2);
  const flare = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, ...(() => { const m = tex.glow(); return m ? { map: m } : {}; })() }));
  flare.position.z = 0.05;
  mirror.add(flare);
  mirror.visible = false;
  scene.add(mirror);

  const moonDisc = b.plane(tex.glow(), 9, 13, -30, 2.8, 2.8, { transparent: true, unlit: true, color: 0x8a9ab8 });
  moonDisc.lookAt(0, 1.5, -7);
  (moonDisc.material as THREE.MeshBasicMaterial).fog = false;
  scene.add(new THREE.HemisphereLight(0x7f90b4, 0x17130f, 1.1));
  const moon = new THREE.DirectionalLight(0x93aede, 1.25);
  moon.position.set(5, 8, -13);
  moon.target.position.set(0, 0, -7);
  scene.add(moon, moon.target);
  for (const [x, z] of [[-1.9, N + 0.75], [1.9, N + 0.75]] as const) { b.cylinder('flame', x, 1.9, z, 0.09, 0.09, 0.2, false, 10); b.cylinder('redWood', x, 2.1, z, 0.05, 0.13, 0.05, false, 10); b.cylinder('redWood', x, 1.86, z, 0.12, 0.08, 0.04, false, 10); }
  const lights = [
    b.light(0xffa45a, 9, 8, -2.9, 2.2, -0.6),
    b.light(0xffa45a, 6, 7, 2.6, 2.1, 1.2),
    b.light(0xff9a50, 8, 7.5, -1.9, 1.95, N + 1.2),
    b.light(0xff9a50, 8, 7.5, 1.9, 1.95, N + 1.2),
    b.light(0xffb070, 6, 7, 1.8, 2.3, S - 0.8),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 1.9 }));

  b.interactables.push(
    { id: 'danh-thiep', pos: { x: -0.4, z: -1.15 }, radius: 0.9, label: 'Tấm thiệp đen trên quầy' },
    { id: 'hop-kim', pos: { x: 1.6, z: -1.15 }, radius: 0.9, label: 'Hộp kim bạc của ông' },
    { id: 'dau-tay-den', pos: { x: 1.3, z: -10.9 }, radius: 0.75, label: 'Lá bùa cháy sém trên cửa kho' },
    { id: 'vet-bo-tuong', pos: { x: -5.1, z: -6.8 }, radius: 1.1, label: 'Vách tường lạnh ngắt', needsAmNhan: true },
    { id: 'long-qua', pos: { x: -2.7, z: -10.0 }, radius: 0.95, label: 'Mấy cọng lông đen' },
    { id: 'binh-sua', pos: { x: 4.1, z: -7.4 }, radius: 0.95, label: 'Vật tròn lăn cạnh bụi cây' },
    { id: 'cua-kho', pos: { x: -0.3, z: -10.9 }, radius: 0.8, label: 'Tựa lưng vào cửa kho: nhử nó' },
    { id: 'ho-tu-kho', pos: { x: 3.2, z: -5.7 }, radius: 1.0, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 0, z: 3.9 }, radius: 0.9, label: 'Để đêm khác' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  let dark = 0;
  let wantDark = false;
  let flash = 0;
  let pinnedBefore = false;
  let ritual: MirrorRitual | null = null;
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0, z: 1 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.9, maxX: 5.9, minZ: -11.4, maxZ: -4.6 },
    door: { minX: 1.25, maxX: 2.35, minZ: -4.6, maxZ: -4.4 }, lair: { x: 0, z: -9 },
    enemySpawn: { x: 0.4, z: -6.4 }, fightStart: { x: 0, z: -9.9 },
    mirror: { box: { minX: -5.3, maxX: 5.3, minZ: -11, maxZ: -5.1 } },
    patrols: [],
    people: [{ id: 'ho-tu-kho', outfit: 'ho-tu', pos: { x: 3.9, z: -5.4 }, yaw: -2.2 }],
    theme: 'tiem-dem', dust: 0x9ab0d0, warm: 0.4,
    intro: 'Hai đêm yên tĩnh, đêm nay thì không. Có thứ gì vừa trèo tường vào sân sau.',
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
    setMirror(r, at, yaw) {
      ritual = r;
      wantDark = !!r?.dark;
      mirror.visible = !!r;
      if (!r) return;
      const up = r.mirror > 0;
      if (r.state === 'pinned' && !pinnedBefore) flash = 1;
      pinnedBefore = r.state === 'pinned';
      const y = up || r.state === 'pinned' ? 1.2 : 0.95;
      mirror.position.set(at.x + Math.sin(yaw) * 0.44, mirror.position.y + (y - mirror.position.y) * 0.4, at.z + Math.cos(yaw) * 0.44);
      mirror.rotation.set(up ? 0 : 0.5, yaw, 0);
      (flare.material as THREE.Material).opacity = Math.max(up ? 0.55 : 0, flash);
    },
    setBroken() { wantDark = false; mirror.visible = false; ritual = null; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      dark += ((wantDark ? 1 : 0) - dark) * Math.min(1, dt * 4);
      flash = Math.max(0, flash - dt * 2);
      for (const m of crawl) (m.material as THREE.Material).opacity = eye * 0.8;
      for (const { c, home, k } of crows) {
        // Đèn tắt thì cả bầy bay vòng trên sân
        const a = t * 1.5 + k * 1.26;
        const to = ritual?.dark ? new THREE.Vector3(Math.cos(a) * (2.6 + k * 0.3), 2.5 + Math.sin(a * 1.7) * 0.35, -8 + Math.sin(a) * 2.3) : home;
        c.object.position.lerp(to, Math.min(1, dt * 2.5));
        if (ritual?.dark) c.object.rotation.y = -a;
        c.animate(dt, ritual?.dark ? 'attack' : 'idle');
      }
      for (const x of lights) x.l.intensity = x.p * (0.93 + 0.07 * Math.sin(t * 7 + x.k) * Math.sin(t * 3.1 + x.k * 2)) * (1 - 0.25 * dread) * (1 - 0.85 * dark);
      if (door.visible) ([[0, -3.8, -6.4], [1, 3.9, -8.2]] as const).forEach(([n, x, z]) => { const { l } = lights[n]!; l.position.set(x, 2.1, z); l.intensity = 5 * (1 - 0.85 * dark); });
    },
    dispose: () => { door.geometry.dispose(); crows.forEach(({ c }) => c.dispose()); disposeTree(mirror); b.dispose(); },
  };
}
