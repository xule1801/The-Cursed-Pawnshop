import * as THREE from 'three';
import type { CallRitual } from '../core/callRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { disposeTree, WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

const N = -9.5;

/** Căn hộ thuê lúc nửa đêm: hành lang chung cư đèn chập chờn, bên trong bốn cái máy tự sáng. */
export function createCanHoKhai(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x05080c);
  scene.fog = new THREE.FogExp2(0x080c12, 0.045);

  // Vỏ nhà: hành lang phía trước, căn hộ một phòng phía sau
  b.block('stone', 0, -0.1, 3.1, 12, 0.1, 4.9, { solid: false, tile: 2 });
  b.block('floorWood', 0, -0.1, (N + 0.65) / 2, 12, 0.1, 0.65 - N, { solid: false, tile: 2 });
  b.block('ceiling', 0, 3, (N + 5.5) / 2, 12.2, 0.1, 5.7 - N, { solid: false });
  b.wall('wallCold', 'x', 5.5, -6, 6);
  b.wall('wallCold', 'z', -6, 0.7, 5.5);
  b.wall('wallCold', 'z', 6, 0.7, 5.5);
  b.wall('wallWarm', 'x', 0.7, -6, 6, [[0.6, 1.3]]);
  b.wall('wallWarm', 'x', N, -6, 6);
  b.wall('wallWarm', 'z', -6, N, 0.7);
  b.wall('wallWarm', 'z', 6, N, 0.7);
  for (const z of [N + 0.13, 0.57]) b.block('darkWood', z > 0 ? -3.05 : 0, 0, z, z > 0 ? 5.9 : 11.8, 0.1, 0.05, { solid: false });

  // Hành lang: thang máy, cửa nhà bên, bình cứu hỏa, xe đẩy, bảng tin
  b.block('steel', -3.4, 0, 5.36, 1.5, 2.2, 0.08, { solid: false });
  b.block('black', -3.4, 0, 5.31, 0.03, 2.15, 0.03, { solid: false });
  b.block('black', -2.35, 1.1, 5.36, 0.16, 0.3, 0.05, { solid: false });
  for (const x of [1.4, 4.3]) { b.block('darkWood', x, 0, 5.36, 0.98, 2.15, 0.09, { solid: false }); b.block('brass', x + 0.36, 1.0, 5.3, 0.05, 0.14, 0.05, { solid: false }); b.block('redCloth', x, 0.004, 4.95, 0.8, 0.015, 0.45, { solid: false }); }
  for (const [x, n] of [[1.4, '403'], [4.3, '405']] as const) b.plane(tex.sign(n, '#1c2226', '#c8b070', 128, 64), x, 1.72, 5.3, 0.24, 0.12, { rotY: Math.PI });
  b.plane(tex.sign('402', '#1c2226', '#c8b070', 128, 64), 1.62, 1.72, 0.815, 0.24, 0.12);
  b.cylinder('redCloth', 5.55, 0, 1.3, 0.1, 0.1, 0.5, true, 18);
  b.block('steel', -5.55, 0, 2.2, 0.6, 1.0, 0.75);
  b.block('white', -5.3, 1.35, 4.2, 0.06, 0.9, 0.7, { solid: false });
  b.plane(tex.missingPoster('MẤT ĐIỆN THOẠI'), -5.88, 1.7, 3.3, 0.42, 0.56, { rotY: Math.PI / 2 });

  // Cửa sổ lớn nhìn ra thành phố, rèm kéo lệch
  const city = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.75), new THREE.MeshBasicMaterial({ color: 0x8a9ab0, ...(tex.cityNight() ? { map: tex.cityNight()! } : { color: 0x101a28 }) }));
  city.position.set(1.7, 1.72, N + 0.115);
  scene.add(city);
  for (const x of [-0.13, 1.1, 2.3, 3.53]) b.block('steel', x, 0.82, N + 0.15, 0.06, 1.8, 0.06, { solid: false });
  for (const y of [0.8, 2.6]) b.block('steel', 1.7, y, N + 0.15, 3.75, 0.07, 0.07, { solid: false });
  const drape = (x: number, w: number) => { const g = loft([[0, w, 0.05], [1.1, w * 0.94, 0.045], [2.3, w, 0.05]], { rows: 20, seg: 90, fold: (q) => 0.028 * Math.sin(q * 16) }); g.translate(x, 0.42, N + 0.24); b.add('ceramic', g); };
  drape(-0.35, 0.42);
  drape(3.75, 0.3);

  // Ghế sofa, bàn thấp giữa nhà để trống lối đi vòng
  b.block('cloth', -4.95, 0.1, -5.2, 1.0, 0.34, 2.3);
  b.block('cloth', -5.52, 0.1, -5.2, 0.32, 0.85, 2.3, { solid: false });
  b.walls.push({ minX: -6, maxX: -4.45, minZ: -6.35, maxZ: -4.05, low: true });
  for (const z of [-6.28, -4.12]) b.block('cloth', -4.98, 0.1, z, 1.05, 0.56, 0.2, { solid: false });
  for (const z of [-5.7, -4.7]) { const g = new THREE.SphereGeometry(0.24, 20, 14); g.scale(0.5, 0.95, 1); g.rotateZ(-0.3); g.translate(-5.2, 0.64, z); b.add('pink', g); }
  b.block('darkWood', 0, 0.3, -4.7, 1.15, 0.05, 0.62, { solid: false });
  for (const [x, z] of [[-0.5, -4.93], [0.5, -4.93], [-0.5, -4.47], [0.5, -4.47]] as const) b.block('darkWood', x, 0, z, 0.05, 0.3, 0.05, { solid: false });
  b.walls.push({ minX: -0.6, maxX: 0.6, minZ: -5.03, maxZ: -4.37, low: true });
  // Bàn thờ nhỏ cho bạn: ảnh, bát hương
  b.block('redWood', 5.55, 0, -4.1, 0.7, 0.86, 1.0);
  const urn = loft([[0, 0.045, 0.045], [0.04, 0.075, 0.075], [0.1, 0.08, 0.08], [0.12, 0.072, 0.072]], { rows: 12, seg: 24 });
  urn.translate(5.4, 0.86, -4.1);
  b.add('brass', urn);
  for (const [k, h] of [[-1, 0.09], [0, 0.22], [1, 0.09]] as const) b.cylinder('redCloth', 5.4, 0.97, -4.1 + k * 0.025, 0.003, 0.003, h, false, 6);
  const portrait = b.plane(tex.silhouette(), 5.84, 1.25, -4.1, 0.34, 0.44, { rotY: -Math.PI / 2, color: 0x9aa4a8 });
  portrait.receiveShadow = false;
  b.block('black', 5.87, 1.0, -4.1, 0.03, 0.52, 0.42, { solid: false });
  // Giường và tủ góc sau trái
  b.block('darkWood', -4.8, 0, -8.35, 2.2, 0.32, 1.9);
  b.block('white', -4.8, 0.32, -8.35, 2.1, 0.18, 1.8, { solid: false });
  b.block('ceramic', -4.5, 0.46, -8.35, 1.5, 0.09, 1.86, { solid: false });
  b.block('cloth', -5.62, 0.5, -8.35, 0.36, 0.13, 1.1, { solid: false });

  // Bàn ăn sát vách trước: tập phiếu của tiệm
  b.block('floorWood', -3.9, 0.72, 0.18, 1.5, 0.05, 0.7, { solid: false });
  for (const x of [-4.55, -3.25]) for (const z of [-0.1, 0.46]) b.block('floorWood', x, 0, z, 0.05, 0.72, 0.05, { solid: false });
  b.walls.push({ minX: -4.7, maxX: -3.1, minZ: -0.2, maxZ: 0.7, low: true });
  for (let i = 0; i < 4; i++) b.block('paper', -3.75, 0.77 + i * 0.006, 0.15, 0.2, 0.005, 0.3, { solid: false, rotY: i * 0.05 });
  b.block('redCloth', -3.75, 0.796, 0.22, 0.05, 0.003, 0.05, { solid: false });
  for (let i = 0; i < 3; i++) b.cylinder('redCloth', -4.35 + i * 0.13, 0.77, 0.3 - (i % 2) * 0.18, 0.05, 0.04, 0.11, false, 16);
  // Bảng ảnh trên vách sau
  b.block('bark', -2.0, 1.15, N + 0.13, 1.5, 0.95, 0.04, { solid: false });
  for (let i = 0; i < 9; i++) b.block(i % 4 === 1 ? 'black' : 'white', -2.5 + (i % 3) * 0.48, 1.24 + Math.floor(i / 3) * 0.28, N + 0.16, 0.3, 0.2, 0.012, { solid: false });

  // ----- Bốn cái máy -----
  const face = tex.staticFace();
  const chat = tex.chatScreen();
  const screens = new THREE.Group();
  scene.add(screens);
  const spotOf: Vec2[] = [{ x: -4.7, z: -2.4 }, { x: 4.6, z: -7.3 }, { x: 4.6, z: -1.3 }, { x: -1.4, z: -8.3 }];
  // Tivi trên kệ sát vách trái
  b.block('darkWood', -5.65, 0, -2.4, 0.5, 0.5, 1.7);
  b.block('black', -5.7, 0.55, -2.4, 0.07, 0.82, 1.4, { solid: false });
  // Bàn máy tính góc sau phải
  b.block('darkWood', 5.5, 0.7, -7.3, 0.8, 0.05, 1.5, { solid: false });
  for (const z of [-7.95, -6.65]) b.block('darkWood', 5.5, 0, z, 0.7, 0.7, 0.05, { solid: false });
  b.walls.push({ minX: 5.05, maxX: 6, minZ: -8.05, maxZ: -6.55, low: true });
  b.block('steel', 5.4, 0.75, -7.3, 0.34, 0.02, 0.46, { solid: false });
  b.block('steel', 5.58, 0.76, -7.3, 0.02, 0.32, 0.48, { solid: false });
  // Chuông cửa có hình gắn cột gần cửa
  b.block('white', 5.6, 0, -1.3, 0.4, 1.35, 0.5);
  b.block('black', 5.38, 0.95, -1.3, 0.05, 0.34, 0.28, { solid: false });
  // Điện thoại bàn trên kệ sách
  b.block('floorWood', -1.4, 0, -9.2, 1.0, 0.8, 0.36);
  b.block('black', -1.4, 0.8, -9.18, 0.28, 0.07, 0.22, { solid: false });
  b.block('black', -1.4, 0.88, -9.24, 0.3, 0.05, 0.07, { solid: false });
  const panels = ([[-5.655, 0.96, -2.4, 1.32, 0.74, Math.PI / 2, 0], [5.565, 0.93, -7.3, 0.44, 0.28, -Math.PI / 2, 0], [5.35, 1.12, -1.3, 0.22, 0.26, -Math.PI / 2, 0], [-1.4, 0.874, -9.13, 0.2, 0.1, 0, -1.2]] as const).map(([x, y, z, w, h, ry, rx], i) => {
    const mat = new THREE.MeshBasicMaterial({ color: 0x0c1418, ...(i === 2 ? (chat ? { map: chat } : {}) : face ? { map: face } : {}) });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.rotation.order = 'YXZ';
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0);
    screens.add(m);
    // Đèn báo to để đứng giữa phòng cũng đọc được nhịp
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 12), new THREE.MeshBasicMaterial({ color: 0x10181a }));
    const s = spotOf[i]!;
    lamp.position.set(x + Math.sin(ry) * 0.05, y + h / 2 + 0.2, z + Math.cos(ry) * 0.05);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ color: 0x7ff0e0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, ...(tex.glow() ? { map: tex.glow()! } : {}) }));
    halo.position.copy(lamp.position);
    halo.rotation.y = ry;
    const pool = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 40), new THREE.MeshBasicMaterial({ color: 0x7ff0e0, transparent: true, opacity: 0, depthWrite: false }));
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(s.x, 0.02, s.z);
    screens.add(lamp, halo, pool);
    return { mat, lamp, halo, pool };
  });
  // Chiếc điện thoại nứt trên bàn thấp
  const phone = new THREE.Group();
  phone.position.set(0, 0.36, -4.7);
  phone.rotation.y = 0.4;
  const shell = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.014, 0.25), b.mats.black);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.225), new THREE.MeshBasicMaterial({ color: 0xffffff, ...(chat ? { map: chat } : { color: 0x20303c }) }));
  glass.rotation.x = -Math.PI / 2;
  glass.position.y = 0.0085;
  phone.add(shell, glass);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.0016, 0.001, 0.06 + (i % 3) * 0.03), b.mats.white); c.position.set(-0.02 + Math.sin(i * 2) * 0.02, 0.0095, -0.03 + Math.cos(i * 2) * 0.03); c.rotation.y = i * 1.1; phone.add(c); }
  scene.add(phone);

  // Khói nối các màn hình, chỉ thấy bằng Âm Nhãn
  const threadMat = new THREE.MeshBasicMaterial({ color: 0x8fe8ff, transparent: true, opacity: 0, depthWrite: false });
  const ends = [new THREE.Vector3(-5.6, 1, -2.4), new THREE.Vector3(5.5, 1, -7.3), new THREE.Vector3(5.3, 1.1, -1.3), new THREE.Vector3(-1.4, 0.95, -9.1)];
  const web = new THREE.Group();
  for (const [i, e] of ends.entries()) {
    const from = new THREE.Vector3(0, 0.45, -4.7);
    const mid = from.clone().lerp(e, 0.5).add(new THREE.Vector3(0, 0.75 + i * 0.12, 0));
    web.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(from, mid, e), 40, 0.014, 6), threadMat));
  }
  scene.add(web);

  // Cánh cửa căn hộ, rung lên khi bị gõ
  const door = new THREE.Group();
  door.position.set(0.6, 0, 0.7);
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.28, 2.24, 0.07), b.mats.redWood);
  leaf.position.y = 1.12;
  leaf.castShadow = true;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), b.mats.brass);
  knob.position.set(0.5, 1.02, -0.07);
  const eyeHole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.09, 16), b.mats.brass);
  eyeHole.rotation.x = Math.PI / 2;
  eyeHole.position.set(0, 1.56, 0);
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.09), new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0, depthWrite: false }));
  crack.rotation.x = -Math.PI / 2;
  crack.position.set(0, 0.012, -0.12);
  door.add(leaf, knob, eyeHole, crack);
  door.visible = false;
  scene.add(door);
  const mat = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.68, 40), new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: 0, depthWrite: false }));
  mat.rotation.x = -Math.PI / 2;
  mat.position.set(0.6, 0.02, -0.4);
  scene.add(mat);

  scene.add(new THREE.HemisphereLight(0x8494a8, 0x1c1814, 1.0));
  const lights = [
    b.light(0xd8e4ff, 7, 9, 0.4, 2.6, 3.2),
    b.light(0xffc890, 8, 9, -3.4, 2.4, -3.6),
    b.light(0x8fb8d8, 7, 8, 2.6, 2.3, -7.6),
    b.light(0xffb070, 6, 7, 4.2, 2.0, -2.8),
    b.light(0x7ff0e0, 0, 7, 0, 1.4, -4.7),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.3 }));

  b.interactables.push(
    { id: 'tin-nhan', pos: { x: -4.1, z: -5.6 }, radius: 0.8, label: 'Lịch sử tin nhắn trong máy Khải' },
    { id: 'mat-meo', pos: { x: 0.6, z: 1.5 }, radius: 0.7, label: 'Mắt mèo trên cửa căn 402' },
    { id: 'nen-huong', pos: { x: 4.7, z: -4.1 }, radius: 0.85, label: 'Ba nén hương cháy dở' },
    { id: 'tam-anh', pos: { x: -2.4, z: -8.5 }, radius: 0.8, label: 'Bảng ảnh thời đại học' },
    { id: 'day-song', pos: { x: 1.6, z: -5.9 }, radius: 0.9, label: 'Sợi khói giữa các màn hình', needsAmNhan: true },
    { id: 'tap-phieu', pos: { x: -3.8, z: -0.7 }, radius: 0.85, label: 'Tập phiếu của tiệm: lấy một tờ' },
    { id: 'dien-thoai', pos: { x: 0, z: -3.9 }, radius: 0.8, label: 'Trả lời tin nhắn: gọi nó ra' },
    { id: 'phan-lam-khai', pos: { x: -3.7, z: -4.2 }, radius: 0.7, label: 'Nói chuyện với Phan Lâm Khải' },
    { id: 'ho-tu-hanh-lang', pos: { x: -1.6, z: 2.6 }, radius: 0.8, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: -3.4, z: 4.8 }, radius: 0.8, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  let ritual: CallRitual | null = null;
  let quiet = false;
  let shake = 0;
  let flick = 0;
  const on = new THREE.Color(0xd8fff8);
  const off = new THREE.Color(0x18262a);
  const lampOn = new THREE.Color(0xa8fff0);
  const lampOff = new THREE.Color(0x10181a);
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: -3.2, z: 3.9 }, spawnYaw: 2.3,
    lamps: [], arena: { minX: -5.9, maxX: 5.9, minZ: -9.4, maxZ: 0.6 },
    door: { minX: -0.05, maxX: 1.25, minZ: 0.6, maxZ: 0.8 }, lair: { x: 0, z: -4.7 },
    enemySpawn: { x: 1.6, z: -7.2 }, fightStart: { x: 0.6, z: -2.4 },
    calls: { devices: spotOf, door: { x: 0.6, z: -0.4 } },
    patrols: [],
    people: [
      { id: 'phan-lam-khai', outfit: 'phan-lam-khai', pos: { x: -4.9, z: -3.55 }, yaw: 1.2, pose: 'tied', y: 0 },
      { id: 'ho-tu-hanh-lang', outfit: 'ho-tu', pos: { x: -1.9, z: 1.6 }, yaw: 0.6 },
    ],
    theme: 'can-ho-khai', dust: 0x9ab0b8, warm: 0.25,
    intro: 'Mười hai giờ đêm, tầng bốn. Trong căn 402 có người khóc, còn ngoài cửa thì không có ai.',
    setSun() { /* vụ này không dùng nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(v) { eyeOn = v; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { door.visible = closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
    },
    setDread(v) { dread = v; },
    setCalls(r) { ritual = r; if (r) quiet = false; },
    setBroken() { ritual = null; quiet = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      threadMat.opacity = eye * (0.55 + 0.25 * Math.sin(t * 4));
      flick -= dt;
      if (flick < -0.2) flick = 1.5 + ((t * 7.3) % 4);
      panels.forEach((p, i) => {
        // Ngoài nghi thức, máy nào cũng rè nhẹ và thỉnh thoảng lóe
        const lit = ritual ? ritual.lit(i) : false;
        const idle = quiet ? 0 : ritual ? 0.12 : flick < 0 && i === Math.floor(t) % 4 ? 0.9 : 0.3 + 0.06 * Math.sin(t * 23 + i * 4);
        p.mat.color.copy(off).lerp(on, lit ? 1 : idle);
        p.lamp.material.color.copy(lampOff).lerp(lampOn, lit ? 1 : 0);
        p.halo.material.opacity = lit ? 0.85 : 0;
        p.pool.material.opacity = ritual?.state === 'listen' ? (lit ? 0.75 : 0.18) : 0;
      });
      const jump = ritual?.state === 'jump';
      const beat = lights[4]!;
      beat.l.intensity = jump ? 5 + 4 * Math.sin(t * 50) : 0;
      const pound = !!ritual?.pounding;
      shake = pound ? 1 : Math.max(0, shake - dt * 7);
      door.position.z = 0.7 - shake * 0.035;
      door.rotation.y = Math.sin(t * 60) * 0.01 * shake;
      crack.material.opacity = ritual?.state === 'door' ? 0.12 + shake * 0.65 : 0;
      mat.material.opacity = ritual?.state === 'door' ? 0.5 + 0.2 * Math.sin(t * 5) : 0;
      glass.visible = !quiet;
      for (const x of lights.slice(0, 4)) x.l.intensity = x.p * (0.94 + 0.06 * Math.sin(t * 9 + x.k)) * (1 - 0.35 * dread) * (x === lights[0] && Math.sin(t * 3.1) > 0.94 ? 0.2 : 1);
      if (door.visible) { const { l } = lights[0]!; l.position.set(0.8, 2.6, -2.2); l.intensity = 5; }
    },
    dispose: () => { disposeTree(screens); disposeTree(web); b.dispose(); },
  };
}
