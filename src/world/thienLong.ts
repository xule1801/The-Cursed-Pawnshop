import * as THREE from 'three';
import type { CandleRitual } from '../core/candleRitual';
import type { Vec2 } from '../core/types';
import { WorldBuilder, type CaseWorld } from './kit';
import { createPaperMen } from './paperMen';
import * as tex from './textures';

/** Nhà đấu giá Thiên Long nửa đêm: hành lang trưng bày, kho tranh, phòng họp treo bức tranh rước dâu. */
export function createThienLong(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x08060a);
  scene.fog = new THREE.FogExp2(0x0b070a, 0.05);

  b.block('floorWood', 0, -0.1, -2.35, 12, 0.1, 6.3, { solid: false });
  b.block('marble', 0, -0.1, 3.15, 12, 0.1, 4.7, { solid: false });
  b.block('ceiling', 0, 3, 0, 12, 0.1, 11, { solid: false });
  b.wall('wallCold', 'x', -5.5, -6, 6);
  b.wall('wallWarm', 'x', 5.5, -6, 6);
  b.wall('wallCold', 'z', -6, -5.5, 5.5);
  b.wall('wallCold', 'z', 6, -5.5, 5.5);
  b.wall('wallWarm', 'x', 0.8, -6, 6, [[-1, 1.5]]);
  b.wall('wallWarm', 'z', 2.2, 0.8, 5.5, [[3.6, 1.2]]);
  b.plane(tex.rug(), -1.9, 0.006, 3.1, 6.6, 1.5, { rotX: -Math.PI / 2 });

  // Hành lang: tủ kính, tranh nhỏ, cửa ra
  for (const [x, z] of [[-4.9, 1.7], [-4.9, 4.6], [0.9, 4.7]] as const) {
    b.block('darkWood', x, 0, z, 0.8, 0.85, 0.7);
    b.block('brass', x, 0.85, z, 0.82, 0.03, 0.72, { solid: false });
    b.cylinder((['ceramic', 'brass', 'white'] as const)[Math.abs(Math.round(x + z)) % 3]!, x, 0.88, z, 0.05, 0.11, 0.3, false, 16);
  }
  const art = tex.scroll();
  for (const x of [-4.6, -2.7]) { b.block('darkWood', x, 1.1, 0.93, 0.78, 1.22, 0.04, { solid: false }); b.plane(art, x, 1.71, 0.96, 0.66, 1.08); }
  b.plane(tex.sign('THIÊN LONG', '#180d0a', '#cfa44c'), -1.9, 2.55, 5.38, 2, 0.4, { rotY: Math.PI });
  for (const s of [-1, 1]) b.block('steel', -1.9 + s * 0.55, 0, 5.38, 1.06, 2.2, 0.06, { solid: false });
  // Xô nước cắm cành du
  const pail: Vec2 = { x: 1.6, z: 1.35 };
  b.cylinder('steel', pail.x, 0, pail.z, 0.17, 0.13, 0.3, true, 18);
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9;
    const tip = new THREE.Vector3(pail.x + Math.sin(a) * 0.32, 1.05 + (i % 3) * 0.12, pail.z + Math.cos(a) * 0.32);
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(pail.x, 0.1, pail.z), new THREE.Vector3(pail.x + Math.sin(a) * 0.1, 0.65, pail.z + Math.cos(a) * 0.1), tip]), 8, 0.012, 5);
    b.add('bark', g);
    for (let k = 0; k < 7; k++) { const l = new THREE.SphereGeometry(1, 6, 4); l.scale(0.03, 0.006, 0.055); l.rotateY(k * 2 + a); l.translate(pail.x + Math.sin(a) * (0.1 + k * 0.034), 0.6 + k * 0.08, pail.z + Math.cos(a) * (0.1 + k * 0.034)); b.add('leaf', l); }
  }

  // Kho tranh: kệ, thùng gỗ, bàn hồ sơ, vách vẽ mặt người
  b.block('darkWood', 5.6, 0, 3.4, 0.5, 2.1, 2.6);
  for (let r = 0; r < 3; r++) b.block('redWood', 5.26, 0.27 + r * 0.55, 3.4, 0.36, 0.035, 2.6, { solid: false });
  for (let i = 0; i < 12; i++) { const g = new THREE.CylinderGeometry(0.045, 0.045, 0.55, 10); g.rotateZ(Math.PI / 2); g.translate(5.3, 0.35 + Math.floor(i / 4) * 0.55, 2.5 + (i % 4) * 0.5); b.add(i % 3 ? 'paper' : 'redCloth', g); }
  b.block('thatch', 3.0, 0, 5.0, 0.9, 0.8, 0.7);
  b.block('thatch', 3.1, 0.8, 5.05, 0.6, 0.5, 0.5, { solid: false });
  b.block('white', 4.7, 0, 1.2, 1.5, 0.76, 0.6);
  b.block('paper', 4.5, 0.765, 1.22, 0.3, 0.012, 0.42, { solid: false, rotY: 0.2 });
  b.block('paper', 4.95, 0.765, 1.2, 0.3, 0.02, 0.4, { solid: false, rotY: -0.15 });
  const faces = b.plane(tex.wallFaces(), 4.05, 1.6, 5.38, 3.4, 1.7, { rotY: Math.PI, transparent: true, unlit: true, opacity: 0 });

  // Phòng họp: bàn dồn vào góc, ghế, rèm, bức tranh lớn
  b.block('redWood', -3.7, 0.68, 0.15, 2.8, 0.07, 0.85, { solid: false });
  for (const x of [-4.9, -2.5]) b.block('darkWood', x, 0, 0.15, 0.1, 0.68, 0.7, { solid: false });
  b.walls.push({ minX: -5.1, maxX: -2.3, minZ: -0.27, maxZ: 0.6, low: true });
  // Ảnh phóng to cái cổng, dựng trên bàn; cốc nước đổ
  b.block('black', -3.2, 0.75, 0.3, 0.8, 0.56, 0.03, { solid: false });
  const zoom = tex.bridePainting();
  if (zoom) { zoom.repeat.set(0.22, 0.66); zoom.offset.set(0.74, 0.14); }
  b.plane(zoom, -3.2, 1.03, 0.28, 0.74, 0.5, { rotY: Math.PI });
  for (const [x, z, r] of [[-5.4, -4.6, 0.4], [5.3, -4.7, -0.6]] as const) { b.block('black', x, 0.42, z, 0.5, 0.07, 0.5, { rotY: r }); b.block('black', x + Math.sin(r) * -0.22, 0.49, z - 0.22, 0.48, 0.55, 0.05, { solid: false, rotY: r }); b.cylinder('steel', x, 0, z, 0.03, 0.2, 0.42); }
  b.block('darkWood', 0, 0.62, -5.36, 3.3, 0.07, 0.08, { solid: false });
  b.block('darkWood', 0, 2.62, -5.36, 3.3, 0.07, 0.08, { solid: false });
  for (const x of [-1.68, 1.68]) for (const y of [0.655, 2.655]) { const g = new THREE.SphereGeometry(0.055, 14, 10); g.translate(x, y, -5.36); b.add('brass', g); }
  const paintMap = tex.bridePainting();
  const painting = b.plane(paintMap, 0, 1.65, -5.37, 3.1, 1.94, {});
  const paintMat = painting.material as THREE.MeshStandardMaterial;
  if (paintMap) { paintMat.emissiveMap = paintMap; paintMat.emissive.setHex(0xff5040); paintMat.emissiveIntensity = 0; }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.block('redCloth', s * (2.25 + i * 0.12), 0, -5.34 + (i % 2) * 0.04, 0.13, 2.8, 0.06, { solid: false });

  // Chậu đồng và ba cây nến buộc chỉ đỏ về chỗ người ngồi
  const basin: Vec2 = { x: 0, z: -3.0 };
  b.cylinder('brass', basin.x, 0, basin.z, 0.32, 0.2, 0.17, false, 28);
  b.cylinder('black', basin.x, 0.165, basin.z, 0.29, 0.29, 0.006, false, 28);
  const candles: Vec2[] = [{ x: -4.2, z: -2.4 }, { x: 4.2, z: -2.4 }, { x: 2.7, z: -0.75 }];
  const seats: Vec2[] = [{ x: -5.25, z: -2.4 }, { x: 5.25, z: -2.4 }, { x: 2.7, z: 0.3 }];
  const ringGeo = new THREE.RingGeometry(0.42, 0.5, 40);
  const lamps = candles.map((c, i) => {
    b.cylinder('brass', c.x, 0, c.z, 0.05, 0.13, 0.32);
    b.cylinder('white', c.x, 0.32, c.z, 0.038, 0.042, 0.3);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffcf80 }));
    flame.scale.set(0.8, 2.1, 0.8);
    flame.position.set(c.x, 0.69, c.z);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(c.x, 0.03, c.z);
    scene.add(flame, ring);
    const s = seats[i]!;
    b.add('redCloth', new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(c.x, 0.5, c.z), new THREE.Vector3((c.x + s.x) / 2, 0.2, (c.z + s.z) / 2), new THREE.Vector3(s.x + (c.x - s.x) * 0.25, 0.35, s.z + (c.z - s.z) * 0.25)]), 14, 0.006, 5));
    b.walls.push({ minX: s.x - 0.35, maxX: s.x + 0.35, minZ: s.z - 0.35, maxZ: s.z + 0.35, low: true });
    return { flame, ring: ring.material };
  });
  // Hồn đang lạc
  const soul = new THREE.Group();
  const shade = tex.silhouette();
  const soulMat = new THREE.MeshBasicMaterial({ color: 0x8ff0cc, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, ...(shade ? { map: shade } : {}) });
  const halo = tex.glow();
  const haloMat = new THREE.MeshBasicMaterial({ color: 0x3fc89a, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, ...(halo ? { map: halo } : {}) });
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.75), soulMat); m.position.y = 0.95; m.rotation.y = (i * Math.PI) / 3; soul.add(m); }
  for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.3), haloMat); m.position.y = 0.95; m.rotation.y = (i * Math.PI) / 2; soul.add(m); }
  soul.visible = false;
  scene.add(soul);
  // Khói cành du
  const puff = tex.glow();
  const smoke = Array.from({ length: 14 }, () => b.plane(puff, basin.x, 0.4, basin.z, 1.3, 1.3, { transparent: true, unlit: true, color: 0x8a8d8a, opacity: 0 }));
  const papers = createPaperMen();
  scene.add(papers.object);

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.25, 0.08), b.mats.redWood);
  door.position.set(-1, 1.125, 0.8);
  door.visible = false;
  scene.add(door);

  scene.add(new THREE.HemisphereLight(0x9a8c8c, 0x1c1210, 1.1));
  const lights = [
    b.light(0xff6a48, 8, 8, 0, 2.3, -4.1),
    b.light(0xffc070, 5, 6, -4.2, 1.2, -2.2),
    b.light(0xffc070, 5, 6, 4.0, 1.2, -1.8),
    b.light(0xffd8a0, 7, 8, -2.0, 2.6, 3.2),
    b.light(0xb8c8e0, 6, 6.5, 4.0, 2.5, 3.0),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.3 }));

  b.interactables.push(
    { id: 'ho-so-tranh', pos: { x: 4.6, z: 1.9 }, radius: 0.95, label: 'Hồ sơ ký gửi trên bàn kho' },
    { id: 'mat-tren-tuong', pos: { x: 4.3, z: 4.6 }, radius: 1.0, label: 'Vách kho loang lổ', needsAmNhan: true },
    { id: 'an-phai', pos: { x: -1.5, z: -4.6 }, radius: 0.85, label: 'Dấu ấn ở góc bức tranh' },
    { id: 'cong-quan-tai', pos: { x: -3.2, z: -0.75 }, radius: 0.9, label: 'Ảnh phóng to bức tranh' },
    { id: 'linh-linh', pos: { x: 1.8, z: -0.25 }, radius: 0.8, label: 'Nghe Linh Linh nói mớ' },
    { id: 'xo-canh-du', pos: { x: 1.3, z: 1.9 }, radius: 0.85, label: 'Lấy cành du trong xô nước' },
    { id: 'chau-dong', pos: { x: 0, z: -2.5 }, radius: 0.85, label: 'Nhóm chậu đồng: gọi nó ra' },
    { id: 'van-xuan-huy', pos: { x: -3.6, z: 2.6 }, radius: 0.9, label: 'Nói chuyện với Vạn Xuân Huy' },
    { id: 'ho-tu-tranh', pos: { x: -0.2, z: 4.0 }, radius: 0.8, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: -1.9, z: 4.8 }, radius: 0.8, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  let ritual: CandleRitual | null = null;
  let haze = 0;
  let done = false;
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: -1.9, z: 3.9 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.9, maxX: 5.9, minZ: -5.4, maxZ: 0.7 },
    door: { minX: -1.75, maxX: -0.25, minZ: 0.7, maxZ: 0.9 }, lair: { x: 0, z: -5 },
    enemySpawn: { x: 0, z: -4.3 }, fightStart: { x: 0, z: -0.8 },
    souls: { gate: { x: 0, z: -4.6 }, candles, box: { minX: -4.2, maxX: 4.2, minZ: -4.6, maxZ: -1 } },
    papers: [{ x: -2.4, z: -4.6 }, { x: 0, z: -4.7 }, { x: 2.4, z: -4.6 }],
    patrols: [],
    people: [
      { id: 'bao-ve-1', outfit: 'bao-ve', pos: seats[0]!, yaw: Math.PI / 2, pose: 'tied', fight: 'tied', extra: true },
      { id: 'bao-ve-2', outfit: 'bao-ve', pos: seats[1]!, yaw: -Math.PI / 2, pose: 'tied', fight: 'tied', extra: true },
      { id: 'linh-linh', outfit: 'linh-linh', pos: seats[2]!, yaw: Math.PI, pose: 'tied', fight: 'tied' },
      { id: 'van-xuan-huy', outfit: 'van-xuan-huy', pos: { x: -4.0, z: 3.4 }, yaw: 2.4 },
      { id: 'ho-tu-tranh', outfit: 'ho-tu', pos: { x: -0.1, z: 4.75 }, yaw: Math.PI },
    ],
    theme: 'thien-long', dust: 0xd8a890, warm: 0.45,
    intro: 'Cả tòa nhà đã cho nghỉ. Ba người mất hồn được đặt trong phòng họp, trước bức tranh.',
    setSun() { /* vụ này không dùng nắng */ },
    setLamp() { /* đèn của vụ này là nến buộc chỉ */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { door.visible = closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
    },
    setDread(v) { dread = v; },
    setSouls(r) { ritual = r; },
    setPapers(list) { papers.set(list); },
    setBroken() { ritual = null; done = true; paintMat.color.setHex(0x3a3028); },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      haze += ((ritual ? 1 : door.visible && !done ? 0.4 : 0) - haze) * Math.min(1, dt * 2);
      (faces.material as THREE.Material).opacity = eye * 0.85;
      papers.animate(dt);
      lamps.forEach((l, i) => {
        const c = ritual?.candles[i];
        const shaky = !!c && c.flicker !== null;
        l.flame.visible = c ? c.lit : true;
        l.flame.scale.y = shaky ? 0.7 + Math.sin(t * 40) * 0.6 : 2.1 + Math.sin(t * 8 + i) * 0.2;
        const mine = ritual && ritual.soul.candle === i;
        l.ring.opacity = shaky || (c && !c.lit) ? 0.6 + 0.3 * Math.sin(t * 14) : mine ? 0.6 + 0.2 * Math.sin(t * 4) : 0;
        l.ring.color.setHex(shaky || (c && !c.lit) ? 0xff5030 : 0xffd98a);
      });
      soul.visible = !!ritual;
      if (ritual) {
        const { pos, state } = ritual.soul;
        soul.position.set(pos.x, 0.08 + Math.sin(t * 2.2) * 0.06, pos.z);
        const pull = ritual.snatch !== null ? 0.12 * Math.sin(t * 30) : 0;
        soul.rotation.set(0, t * 0.4, pull);
        // Lúc đi theo, hồn nằm giữa camera và người chơi nên phải mờ đi
        soulMat.opacity = state === 'follow' ? 0.2 : 0.5 + 0.15 * Math.sin(t * 3);
        haloMat.opacity = state === 'follow' ? 0.07 : 0.4;
        haloMat.color.setHex(ritual.snatch !== null ? 0xff4030 : 0x3fc89a);
      }
      smoke.forEach((m, i) => {
        const k = (t * 0.11 + i / 14) % 1;
        m.position.set(basin.x + Math.sin(i * 2.4 + t * 0.3) * k * 2.6, 0.25 + k * 2.1, basin.z + Math.cos(i * 1.7) * k * 1.4);
        m.rotation.y = i;
        (m.material as THREE.Material).opacity = haze * 0.2 * Math.sin(k * Math.PI);
      });
      paintMat.emissiveIntensity = done ? 0 : 0.05 + 0.18 * dread * (0.6 + 0.4 * Math.sin(t * 3)) + (ritual?.snatch != null ? 0.4 : 0);
      for (const x of lights) x.l.intensity = x.p * (0.93 + 0.07 * Math.sin(t * 8 + x.k) * Math.sin(t * 3.3 + x.k * 2)) * (1 - 0.2 * dread);
      if (door.visible) ([[3, 0, -1.2], [4, -4.0, -4.0]] as const).forEach(([n, x, z]) => { const { l } = lights[n]!; l.position.set(x, 2.5, z); l.intensity = 4; });
    },
    dispose: () => { door.geometry.dispose(); papers.dispose(); b.dispose(); },
  };
}
