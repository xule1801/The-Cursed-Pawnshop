import * as THREE from 'three';
import { FLIP_BEHIND, PEEK_TIME, SHUT_NEED, type TrunkRitual } from '../core/trunkRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { candle, mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

const CENTER: Vec2 = { x: 0, z: -4.6 };
/** Mặt trước rương quay về giữa sảnh. */
const CHESTS: Vec2[] = [{ x: -5.1, z: -2.6 }, { x: -5.1, z: -6.2 }, { x: -3.3, z: -9.1 }, { x: 0, z: -9.2 }, { x: 3.3, z: -9.1 }, { x: 5.1, z: -6.2 }, { x: 5.1, z: -2.6 }];
const YAWS = [Math.PI / 2, Math.PI / 2, 0, 0, 0, -Math.PI / 2, -Math.PI / 2];

const opera = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => { g.fillStyle = '#5a1a14'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(20,6,4,.5)'; for (let i = 0; i < 120; i++) { const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + rnd() * 14 - 7, w * 0.7, y + rnd() * 14 - 7, w, y); g.stroke(); } g.strokeStyle = '#b88a3a'; g.lineWidth = 7; g.strokeRect(26, 26, w - 52, h - 52); g.lineWidth = 3; g.strokeRect(42, 42, w - 84, h - 84); g.lineWidth = 5; for (let k = 0; k < 6; k++) { g.save(); g.translate(w / 2, h / 2); g.rotate(k * 1.047); g.beginPath(); g.moveTo(0, -20); g.bezierCurveTo(-60, -70, -40, -130, 0, -140); g.bezierCurveTo(40, -130, 60, -70, 0, -20); g.stroke(); g.restore(); } g.beginPath(); g.arc(w / 2, h / 2, 26, 0, 7); g.stroke(); });
const curtain = () => tex.canvasTexture(512, 512, (g, w, h) => { const c = g.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 16; i++) c.addColorStop(i / 16, i % 2 ? '#7a1814' : '#3a0a0a'); g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#b88a3a'; g.fillRect(0, h - 46, w, 14); for (let x = 0; x < w; x += 9) g.fillRect(x, h - 32, 4, 32); });
/** Tờ giấy nợ: dòng chữ tượng trưng và một mặt cười thay chữ ký. */
const smileNote = () => tex.canvasTexture(256, 320, (g, w, h) => { g.fillStyle = '#c8b48a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a12'; for (let c = 0; c < 6; c++) for (let i = 0; i < 9 - (c % 3); i++) { g.fillRect(222 - c * 32, 24 + i * 21, 13, 3); g.fillRect(227 - c * 32, 20 + i * 21, 3, 13); g.fillRect(222 - c * 32, 31 + i * 21, 13, 2); } g.strokeStyle = '#a81a14'; g.lineWidth = 5; g.beginPath(); g.arc(70, 262, 36, 0, 7); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.arc(70 + s * 14, 256, 7, Math.PI, 0); g.stroke(); } g.beginPath(); g.arc(70, 264, 18, 0.15, Math.PI - 0.15); g.stroke(); }, false);

/** Tầng năm nhà họ Liễu: gian trước bày bàn thờ, bàn tiệc, áo tuồng; sảnh sau là kho phục trang gánh hát với bảy rương long não xếp vòng. */
export function createNhaHoLieu(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x0e0808); scene.fog = new THREE.FogExp2(0x221412, 0.022);
  b.mats.wallWarm.color.setHex(0xa09a84); b.mats.wallCold.color.setHex(0x9a9c88);
  b.block('floorWood', 0, -0.13, -1.0, 12.2, 0.13, 18, { solid: false, tile: 3 });
  b.wall('wallCold', 'x', -10.1, -5.95, 5.95); for (const s of [-1, 1]) b.wall('wallCold', 'z', s * 5.95, -10.1, 7.4); b.wall('wallWarm', 'x', 0.75, -5.95, 5.95, [[0, 1.9]]); b.wall('wallWarm', 'x', 7.4, -5.95, 5.95, [[0.4, 1.5]]);
  b.walls.push({ minX: -0.5, maxX: 1.3, minZ: 7.4, maxZ: 7.9, low: false }); b.block('ceiling', 0, 3.0, -1.2, 12, 0.12, 17.6, { solid: false });
  for (const s of [-1, 1]) for (const z of [-9.9, -7.9, -4.4, -0.7]) b.block('redWood', s * 5.78, 0, z, 0.18, 3, 0.2, { solid: false }); for (const z of [-7.9, -4.4, -0.7]) b.block('redWood', 0, 2.78, z, 11.8, 0.2, 0.2, { solid: false }); for (const s of [-1, 1]) b.block('redWood', s * 5.83, 0, -4.7, 0.05, 0.9, 10.6, { solid: false });
  // Vết nứt tường: móng nhà đã hỏng
  { const list: THREE.BufferGeometry[] = []; for (const [x, z, s] of [[-3.8, -9.985, 1], [4.4, -9.985, -1], [1.7, -9.985, 1]] as const) { let u = x; let v = 3; const pts = [v3(u, v, z)]; for (let i = 0; i < 7; i++) { u += s * (0.08 + (i % 3) * 0.1) * (i % 2 ? 1 : -0.6); v -= 0.3; pts.push(v3(u, v, z)); } list.push(taperTube(pts, (k) => 0.018 * (1 - k * 0.8), 40, 5)); } for (const g of list) b.add('black', g); }
  { const c = curtain(); for (const s of [-1, 1]) b.plane(c, s * 2.0, 1.75, -9.95, 2.1, 2.5, { color: 0xb0a0a0 }); b.block('redWood', 0, 2.72, -9.9, 6.6, 0.28, 0.14, { solid: false }); }

  // ----- Bảy rương -----
  const om = opera(); const lac = new THREE.MeshStandardMaterial({ color: om ? 0xffffff : 0x5a1a14, roughness: 0.42, emissive: 0x0a0202, ...(om ? { map: om } : {}) }); const inside = new THREE.MeshStandardMaterial({ color: 0x1a0c08, roughness: 1 }); const silk = new THREE.MeshStandardMaterial({ color: 0xb8a088, roughness: 0.8 });
  const chests = CHESTS.map((p, i) => {
    const o = new THREE.Group(); o.position.set(p.x, 0, p.z); o.rotation.y = YAWS[i]!; scene.add(o); const add = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, to: THREE.Object3D = o) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; to.add(q); return q; };
    add(new THREE.BoxGeometry(1.2, 0.05, 0.7), lac, 0, 0.09, 0); for (const s of [-1, 1]) { add(new THREE.BoxGeometry(1.2, 0.56, 0.05), lac, 0, 0.36, s * 0.33); add(new THREE.BoxGeometry(0.05, 0.56, 0.62), lac, s * 0.575, 0.36, 0); add(new THREE.TorusGeometry(0.075, 0.014, 8, 20, Math.PI), b.mats.brass, s * 0.61, 0.4, 0).rotation.set(Math.PI, Math.PI / 2, 0); } add(new THREE.BoxGeometry(1.1, 0.02, 0.6), inside, 0, 0.3, 0); add(loft([[0, 0.5, 0.26], [0.1, 0.42, 0.22], [0.14, 0.05, 0.05]], { rows: 10, seg: 50, square: 3, fold: (q, y) => 0.02 * Math.sin(q * 7 + y * 20 + i) }), [silk, b.mats.redCloth, b.mats.ceramic][i % 3]!, 0, 0.31, 0);
    for (const x of [-0.5, 0.5]) for (const z of [-0.27, 0.27]) add(new THREE.BoxGeometry(0.1, 0.08, 0.1), b.mats.black, x, 0.03, z);
    const lid = new THREE.Group(); lid.position.set(0, 0.64, -0.35); o.add(lid); const dome = new THREE.CylinderGeometry(0.42, 0.42, 1.22, 34, 1, false, -0.98, 1.96); dome.rotateZ(Math.PI / 2); dome.rotateX(-Math.PI / 2); dome.translate(0, -0.22, 0.35); const box = new THREE.BoxGeometry(1.22, 0.07, 0.72); box.translate(0, 0.02, 0.36); add(merged([box, dome]), lac, 0, 0, 0, lid); add(new THREE.BoxGeometry(0.16, 0.2, 0.02), b.mats.brass, 0, -0.03, 0.73, lid); add(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 22), b.mats.brass, 0, 0.52, 0.37).rotation.x = Math.PI / 2;
    const lock = new THREE.Group(); lock.position.set(0, 0.45, 0.42); lock.visible = false; o.add(lock); add(new THREE.BoxGeometry(0.17, 0.11, 0.05), b.mats.brass, 0, -0.04, 0, lock); add(new THREE.TorusGeometry(0.05, 0.012, 8, 20, Math.PI), b.mats.brass, 0, 0.015, 0, lock); add(taperTube([v3(0, -0.1, 0.03), v3(0.03, -0.2, 0.04), v3(0, -0.28, 0.03)], () => 0.008, 10, 5), b.mats.redCloth, 0, 0, 0, lock);
    const ring = mark(scene, new THREE.RingGeometry(0.5, 0.58, 44), 0xffd080, { x: p.x + Math.sin(YAWS[i]!) * 0.95, z: p.z + Math.cos(YAWS[i]!) * 0.95 });
    const side = i < 2 || i > 4; b.walls.push({ minX: p.x - (side ? 0.36 : 0.61), maxX: p.x + (side ? 0.36 : 0.61), minZ: p.z - (side ? 0.61 : 0.36), maxZ: p.z + (side ? 0.61 : 0.36), low: true }); return { o, lid, lock, ring };
  });

  // ----- Cái đầu dưới khăn đỏ trên bục gỗ, thảm tròn giữa sảnh -----
  { const rug = tex.rug(); const m = b.plane(rug, 0, 0.012, CENTER.z, 5.2, 4.2, { rotX: -Math.PI / 2, color: 0xb0a090 }); m.receiveShadow = true; }
  const idol = new THREE.Group(); idol.position.set(CENTER.x, 0, CENTER.z); scene.add(idol); { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.5, 30), b.mats.redWood); s.position.y = 0.25; const v = new THREE.Mesh(loft([[0.42, 0.62, 0.6], [0.6, 0.56, 0.54], [1.0, 0.54, 0.52], [1.3, 0.42, 0.4], [1.46, 0.2, 0.19], [1.5, 0.01, 0.01]], { rows: 60, seg: 90, fold: (q, y) => 0.035 * Math.sin(q * 9 + y * 2) * Math.max(0, 1.05 - y) }), new THREE.MeshStandardMaterial({ color: 0xa81a16, roughness: 0.8, side: THREE.DoubleSide, emissive: 0x180202 })); s.castShadow = v.castShadow = true; idol.add(s, v); } const veil = idol.children[1]! as THREE.Mesh;
  const spot = mark(scene, new THREE.RingGeometry(1.25, 1.33, 60), 0xffd080, CENTER); const wedge = mark(scene, new THREE.RingGeometry(0.55, 1.7, 40, 1, FLIP_BEHIND - Math.PI, (Math.PI - FLIP_BEHIND) * 2), 0x70ff90, CENTER, 0.03); wedge.rotation.order = 'YXZ';

  // ----- Gian trước: bàn thờ, bàn tiệc sinh nhật, giá áo tuồng, tủ giấy tờ -----
  b.block('redWood', -4.7, 0.78, 1.45, 1.9, 0.07, 0.62, { solid: false }); for (const x of [-5.55, -3.85]) b.block('redWood', x, 0, 1.45, 0.09, 0.8, 0.55, { solid: false }); b.walls.push({ minX: -5.75, maxX: -3.7, minZ: 1.1, maxZ: 1.8, low: true }); candle(b, -5.4, 0.85, 1.5, 0.2); candle(b, -4.0, 0.85, 1.5, 0.2); { b.cylinder('brass', -4.7, 0.85, 1.38, 0.11, 0.08, 0.12, false, 24); for (let i = 0; i < 3; i++) b.cylinder('redCloth', -4.74 + i * 0.04, 0.95, 1.38, 0.004, 0.004, 0.24, false, 5); b.cylinder('white', -4.35, 0.85, 1.52, 0.17, 0.1, 0.05, false, 28); for (let i = 0; i < 5; i++) { const g = new THREE.SphereGeometry(0.055, 16, 12); g.translate(-4.35 + Math.sin(i * 1.57) * (i < 4 ? 0.07 : 0), i < 4 ? 0.94 : 1.02, 1.52 + Math.cos(i * 1.57) * (i < 4 ? 0.07 : 0)); b.add(i % 2 ? 'redCloth' : 'brass', g); } }
  const keys = new THREE.Group(); keys.position.set(-5.05, 0.87, 1.6); scene.add(keys); for (let i = 0; i < 6; i++) { const q = new THREE.Mesh(merged([(() => { const g = new THREE.BoxGeometry(0.075, 0.05, 0.028); return g; })(), (() => { const g = new THREE.TorusGeometry(0.022, 0.006, 6, 16, Math.PI); g.translate(0, 0.026, 0); return g; })()]), b.mats.brass); q.position.set((i - 2.5) * 0.055, 0.02 + (i % 2) * 0.02, Math.sin(i * 2) * 0.03); q.rotation.set(-1.2, i * 0.7, 0); keys.add(q); }
  { const top = new THREE.CylinderGeometry(0.85, 0.85, 0.06, 44); top.translate(3.6, 0.72, 3.2); b.add('redWood', top); b.cylinder('redWood', 3.6, 0, 3.2, 0.1, 0.28, 0.72, false, 20); b.walls.push({ minX: 2.8, maxX: 4.4, minZ: 2.4, maxZ: 4.0, low: true }); b.cylinder('white', 3.6, 0.75, 3.2, 0.22, 0.22, 0.15, false, 34); b.cylinder('pink', 3.6, 0.9, 3.2, 0.16, 0.16, 0.1, false, 30); for (let i = 0; i < 9; i++) b.cylinder(i % 2 ? 'redCloth' : 'paper', 3.6 + Math.sin(i * 0.7) * 0.12, 1.0, 3.2 + Math.cos(i * 0.7) * 0.12, 0.006, 0.006, 0.09, false, 6); for (let i = 0; i < 6; i++) { const a = i * 1.047; const g = new THREE.CylinderGeometry(0.12, 0.09, 0.02, 24); g.translate(3.6 + Math.sin(a) * 0.62, 0.76, 3.2 + Math.cos(a) * 0.62); b.add('white', g); } }
  { // Giá áo tuồng trắng tay dài
    for (const x of [-1.05, 0.0]) b.cylinder('darkWood', -4.4 + x, 0, 6.6, 0.028, 0.034, 1.85, false, 10); const g = new THREE.CylinderGeometry(0.022, 0.022, 1.3, 10); g.rotateZ(Math.PI / 2); g.translate(-4.92, 1.75, 6.6); b.add('darkWood', g); b.walls.push({ minX: -5.6, maxX: -4.3, minZ: 6.35, maxZ: 6.9, low: true });
  }
  const gown = new THREE.Group(); gown.position.set(-4.92, 0, 6.52); gown.rotation.y = Math.PI; scene.add(gown); { const m = new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.8, side: THREE.DoubleSide, emissive: 0x0c0c0a }); const q = new THREE.Mesh(loft([[0.35, 0.3, 0.11], [0.9, 0.22, 0.09], [1.3, 0.21, 0.09], [1.6, 0.24, 0.075], [1.72, 0.12, 0.06]], { rows: 60, seg: 70, fold: (a, y) => 0.016 * Math.sin(a * 9 + y * 2) * Math.max(0.1, 1.4 - y) }), m); q.castShadow = true; gown.add(q); for (const s of [-1, 1]) { const w = new THREE.Mesh(loft([[-1.25, 0.1, 0.012], [-0.5, 0.085, 0.02], [0, 0.07, 0.045]], { rows: 40, seg: 30, fold: (a, y) => 0.01 * Math.sin(y * 14 + a) }), m); w.position.set(s * 0.3, 1.58, 0.02); w.rotation.z = s * 0.2; w.castShadow = true; gown.add(w); } const c = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 8, 40), b.mats.ceramic); c.rotation.x = Math.PI / 2; c.position.y = 1.69; c.scale.y = 0.55; gown.add(c); }
  b.block('redWood', 5.4, 0, 6.0, 0.7, 0.9, 1.4, { solid: true, low: true }); { const p = b.plane(smileNote(), 5.3, 0.912, 5.8, 0.3, 0.38, { rotX: -Math.PI / 2, rotY: -1.3 }); p.receiveShadow = true; } candle(b, 5.5, 0.9, 6.35, 0.14); { const s = new THREE.TorusGeometry(0.05, 0.01, 6, 18); s.rotateX(Math.PI / 2); s.translate(5.2, 0.915, 6.2); b.add('brass', s); }

  const gate = new THREE.Mesh(merged([-0.48, 0.48].map((x) => { const g = new THREE.BoxGeometry(0.9, 2.2, 0.07); g.translate(x, 1.1, 0); return g; })), b.mats.redWood); gate.position.set(0, 0, 0.75); gate.castShadow = true; gate.visible = false; scene.add(gate);
  scene.add(new THREE.HemisphereLight(0xd8c8b8, 0x3a2820, 1.5)); const key = new THREE.DirectionalLight(0xffc8a0, 0.8); key.position.set(3, 9, 5); scene.add(key);
  const lights = [b.light(0xffc490, 13, 13, -3.4, 2.5, -7.4), b.light(0xffc898, 14, 13, 3.2, 2.5, -2.4), b.light(0xffcc98, 16, 10, -3.2, 2.2, 3.4), b.light(0xffc890, 15, 10, 3.4, 2.4, 4.8)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'ao-tuong', pos: { x: -4.6, z: 5.8 }, radius: 0.6, label: 'Áo tuồng trắng tay dài' },
    { id: 'giay-no', pos: { x: 4.6, z: 6.0 }, radius: 0.6, label: 'Giấy nợ chín mươi năm' },
    { id: 'tiec-sinh-nhat', pos: { x: 2.4, z: 3.4 }, radius: 0.6, label: 'Bàn tiệc sinh nhật' },
    { id: 'ban-tho', pos: { x: -4.7, z: 2.3 }, radius: 0.6, label: 'Xâu khóa đồng trên bàn thờ' },
    { id: 'bay-ruong', pos: { x: -4.2, z: -2.6 }, radius: 0.75, label: 'Bảy rương hí phục' },
    { id: 'dau-bup-be', pos: { x: 1.15, z: -5.4 }, radius: 0.7, label: 'Cái đầu cười dưới vải đỏ', needsAmNhan: true },
    { id: 'dau-hi', pos: { x: 0, z: -3.6 }, radius: 0.6, label: 'Gỡ tấm vải đỏ' },
    { id: 'lieu-sung-minh', pos: { x: 1.3, z: 2.2 }, radius: 0.55, label: 'Nói chuyện với Liễu Sùng Minh' },
    { id: 'lieu-nai-nai', pos: { x: -2.5, z: 4.5 }, radius: 0.6, label: 'Nói chuyện với Liễu nãi nãi' },
    { id: 'ho-tu', pos: { x: -1.5, z: 2.2 }, radius: 0.55, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 0.4, z: 6.7 }, radius: 0.65, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let r: TrunkRitual | null = null; let broken = false; let fighting = false; const lift = CHESTS.map(() => 0); const dust = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.03, 0), b.mats.wallWarm, 40); dust.frustumCulled = false; dust.visible = false; scene.add(dust); const o3 = new THREE.Object3D();
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.4, z: 5.6 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.75, maxX: 5.75, minZ: -9.9, maxZ: 0.6 },
    door: { minX: -1.0, maxX: 1.0, minZ: 0.62, maxZ: 0.9 }, lair: { x: 0, z: -5 },
    enemySpawn: { x: 0, z: -5.6 }, fightStart: { x: 0, z: -1.0 },
    trunks: { chests: CHESTS, center: CENTER },
    patrols: [],
    people: [
      { id: 'lieu-sung-minh', outfit: 'lieu-sung-minh', pos: { x: 1.8, z: 1.6 }, yaw: -0.6 },
      { id: 'lieu-nai-nai', outfit: 'lieu-nai-nai', pos: { x: -3.2, z: 4.6 }, yaw: 1.5 },
      { id: 'ho-tu', outfit: 'ho-tu', pos: { x: -2.0, z: 1.6 }, yaw: 0.6 },
    ],
    theme: 'nha-ho-lieu', dust: 0xe0b080, warm: 0.85,
    intro: 'Bốn tầng dưới đầy bàn ghế gỗ đỏ mà lạnh như hầm. Tầng năm khóa ngoài. Trong ấy mùi long não, mùi sáp nến, và một thứ gì trùm khăn đỏ đặt giữa sảnh, to hơn đầu người nhiều.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; if (closed) { fighting = true; idol.visible = false; } },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'ban-tho') keys.visible = false; },
    setDread(v) { dread = v; },
    setTrunks(q) { r = q; },
    setBroken() { r = null; broken = true; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      if (!fighting) { veil.scale.set(1 + eye * 0.05 * Math.sin(t * 7), 1 + 0.012 * Math.sin(t * 1.4), 1 + eye * 0.05 * Math.sin(t * 7)); (veil.material as THREE.MeshStandardMaterial).emissive.setHex(0x180202).multiplyScalar(1 + eye * 4); }
      gown.rotation.z = Math.sin(t * 0.9) * 0.02; gown.children.slice(1, 3).forEach((s, i) => { s.rotation.x = Math.sin(t * 1.1 + i) * 0.07; });
      const r0 = r; chests.forEach((c, i) => {
        const r = r0; const shut = !!r?.shut[i]; const here = !!r && r.state === 'hop' && r.at === i && !r.hop; const leave = r?.hop?.from === i; const enter = !!r?.hop && r.at === i && r.hop.left < 0.35;
        const want = !r ? (broken ? 0 : fighting ? 0.05 : 0.04 + eye * 0.05 * Math.abs(Math.sin(t * 6 + i))) : shut ? 0 : here && r.peeking > 0 ? 0.42 + 0.3 * (1 - r.peeking / PEEK_TIME) : leave || enter ? 1.25 : here ? 0.03 + 0.03 * Math.abs(Math.sin(t * 9)) : 0.1; lift[i] = lift[i]! + (want - lift[i]!) * Math.min(1, dt * 14); c.lid.rotation.x = -lift[i]!; c.lock.visible = shut || (broken && i !== 3);
        c.o.rotation.z = here && r.peeking <= 0 ? Math.sin(t * 26) * 0.006 : 0; const rub = r ? r.rub[i]! / SHUT_NEED : 0; c.ring.material.opacity = r?.state === 'hop' && !shut ? 0.28 + rub * 0.7 : 0; c.ring.scale.setScalar(1 - rub * 0.35); c.ring.material.color.setHex(here && r.peeking > 0 ? 0xff4030 : 0xffd080);
      });
      const corner = r?.state === 'corner'; spot.material.opacity = corner ? 0.35 : 0; wedge.material.opacity = corner ? 0.3 + 0.1 * Math.sin(t * 6) : 0; if (corner) wedge.rotation.y = r!.yaw + Math.PI / 2;
      dust.visible = broken; if (broken) { for (let i = 0; i < 40; i++) { const k = (t * 0.7 + i * 0.13) % 1; o3.position.set(Math.sin(i * 2.4) * 5, 2.95 - k * 2.9, -5 + Math.cos(i * 1.7) * 4.5); o3.rotation.set(t * 3 + i, i, 0); o3.scale.setScalar(0.5 + (i % 4) * 0.4); o3.updateMatrix(); dust.setMatrixAt(i, o3.matrix); } dust.instanceMatrix.needsUpdate = true; }
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (0.93 + 0.07 * Math.sin(t * 8 + i * 2)) * (1 - 0.18 * dread);
    },
    dispose: () => { lac.dispose(); inside.dispose(); silk.dispose(); b.dispose(); },
  };
}
