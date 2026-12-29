import * as THREE from 'three';
import type { Ghost } from './actors';
import { createDog, taperTube, v3, type Beast } from './animals';
import { arm, fabric, footwear, hand, leg, loft, pivot, type Limb } from './body';
import { createHead } from './head';
import { disposeTree } from './kit';
import { boneGeometry, merged } from './props';
import * as tex from './textures';

type Mood = Parameters<Ghost['setMood']>[0];
const CALM: Mood = { rooted: false, stunned: false, angry: false, windup: 0 };
const approach = (cur: number, to: number, k: number) => cur + (to - cur) * Math.min(1, k);
const std = (color: number, roughness: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o });
const FLASH = new THREE.Color(0xffffff);
function put(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, shadow = true): THREE.Mesh {
  const mesh = new THREE.Mesh(g, m);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = shadow;
  parent.add(mesh);
  return mesh;
}
function fade(mats: THREE.Material[], presence: number): void {
  const solid = presence > 0.995;
  for (const m of mats) { m.opacity = presence; if (m.transparent === solid) { m.transparent = !solid; m.needsUpdate = true; } }
}
const drape = (n: number, d: number, top: number, bottom: number) => (q: number, y: number) => d * Math.min(1, Math.max(0, (top - y) / (top - bottom))) * (Math.sin(q * n + Math.sin(y * 7) * 0.5) + 0.45 * Math.sin(q * (n * 2 - 3) + 1.7));
/** Chân bước theo tốc độ. */
const stride = (legs: Limb[], t: number, speed: number, dt: number, crouch = 0) => legs.forEach((l, i) => { const s = Math.sin(t * 7 + i * Math.PI) * Math.min(0.55, speed * 0.24); l.a.rotation.x = approach(l.a.rotation.x, s - crouch, dt * 12); l.b.rotation.x = approach(l.b.rotation.x, Math.max(0, -s) * 1.2 + crouch * 1.9, dt * 12); });
const JACKET = [[-0.17, 0.202, 0.146], [0, 0.17, 0.121], [0.2, 0.179, 0.124], [0.32, 0.196, 0.127], [0.39, 0.201, 0.114], [0.44, 0.188, 0.099], [0.467, 0.152, 0.083], [0.488, 0.098, 0.071], [0.515, 0.062, 0.062]] as const;

const rusty = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => { g.fillStyle = '#5a4a40'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const x = rnd() * w; const y = rnd() * h; const r = 2 + rnd() ** 3 * 40; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, ['rgba(30,20,16,.5)', 'rgba(150,72,30,.5)', 'rgba(130,126,120,.25)'][Math.floor(rnd() * 3)]!); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); } });

/** Viện trưởng mù: áo đại cán xám đen, tóc rẽ ngôi, mắt trắng đục, hai tai phình to như cái quạt, tay kéo lê cây thước sắt dài. Mặt hướng +z. */
export function createDirector(): Ghost {
  const object = new THREE.Group(); object.name = 'vien-truong';
  const cloth = fabric(0x3a3c42); const dark = fabric(0x1a1a1e); const face = createHead('luc-phi', 'gia'); face.materials[0]!.color.setRGB(0.92, 0.86, 0.88);
  const skin = std(0xa8948a, 0.55, { emissive: 0x0c0808 }); const inner = std(0x9a4a48, 0.5, { emissive: 0x200606, side: THREE.DoubleSide }); const milk = std(0xe8e6dc, 0.12, { emissive: 0x3a3a34 }); const grey = std(0x8a867c, 0.75); const map = rusty(); const iron = std(map ? 0xffffff : 0x5a4a40, 0.6, { metalness: 0.5, emissive: 0x0a0604, ...(map ? { map } : {}) }); const badge = std(0xb02018, 0.4); const maw = std(0x140406, 0.7); const vein = std(0x6a2a30, 0.6);
  const body = pivot(object, 0, 0); body.scale.set(0.97, 1.09, 0.97); const torso = pivot(body, 0, 0.92);
  put(torso, loft(JACKET, { rows: 60, seg: 64, square: 2.4, fold: (q, y) => drape(7, 0.004, 0, -0.17)(q, y) + 0.0022 * Math.sin(y * 85 + Math.sin(q * 2) * 2) * Math.exp(-(((y - 0.03) / 0.07) ** 2)) }), cloth);
  put(torso, loft([[0.485, 0.068, 0.067, -0.004], [0.545, 0.061, 0.063, 0]], { rows: 6, seg: 40 }), dark);
  for (let i = 0; i < 5; i++) put(torso, new THREE.SphereGeometry(0.0085, 12, 8), dark, 0, 0.42 - i * 0.12, 0.112 + (i === 1 || i === 2 ? 0.016 : 0.012));
  for (const s of [-1, 1]) for (const y of [0.27, 0.02]) { const g = new THREE.BoxGeometry(0.09, y > 0.1 ? 0.045 : 0.06, 0.012); g.rotateY(s * 0.35); put(torso, g, cloth, s * 0.095, y, 0.118); } put(torso, new THREE.CircleGeometry(0.017, 20), badge, 0.095, 0.33, 0.128);
  const legs = [1, -1].map((s) => { const l = leg(body, dark, s); footwear(l.tip, 0x0c0a0a, false); return l; });
  const armL = arm(torso, cloth, 1); const armR = arm(torso, cloth, -1); hand(armL.tip, skin, 1, 0.12, 1.08); hand(armR.tip, skin, -1, 1.05, 1.05);
  const head = pivot(torso, 0, 0.56, 0.02); head.scale.set(0.9, 1.05, 0.94); head.add(face.group);
  // Tóc bạc rẽ ngôi chải sát
  put(head, loft([[0.1, 0.092, 0.11, -0.02], [0.16, 0.098, 0.118, -0.02], [0.215, 0.088, 0.108, -0.02], [0.25, 0.05, 0.065, -0.022], [0.262, 0.004, 0.004, -0.022]], { rows: 26, seg: 90, from: 0.6, to: Math.PI * 2 - 0.6, fold: (q, y) => 0.0018 * Math.sin(q * 46 + y * 6) }), grey); face.hair.visible = false;
  for (const e of face.eyes) put(face.group, new THREE.SphereGeometry(0.0128, 18, 14), milk, e.x, e.y, e.z + 0.0015, false);
  const mouth = put(head, new THREE.SphereGeometry(0.022, 18, 12), maw, 0, 0.012, 0.084, false); mouth.scale.set(1, 0.05, 0.3);
  // Tai: vành cuộn, lòng tai đỏ nổi gân
  const ears = [-1, 1].map((s) => {
    const e = pivot(head, s * 0.082, 0.075, -0.012);
    const sh = new THREE.Shape(); sh.moveTo(0, -0.09); sh.bezierCurveTo(0.05, -0.16, 0.12, -0.12, 0.13, -0.03); sh.bezierCurveTo(0.2, 0.05, 0.2, 0.2, 0.1, 0.23); sh.bezierCurveTo(0.03, 0.24, -0.005, 0.13, 0, 0.06); sh.closePath();
    const g = new THREE.ShapeGeometry(sh, 22); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setXYZ(i, x * s, p.getY(i), 0.03 * Math.sin((x / 0.19) * Math.PI * 1.1) - x * 0.12); } g.computeVertexNormals(); put(e, g, inner);
    const back = g.clone(); back.translate(0, 0, -0.007); back.scale(1.02, 1.02, 1); const bm = put(e, back, skin); bm.material = skin;
    const pts = sh.getPoints(16).map((q) => v3(q.x * s, q.y, 0.03 * Math.sin((q.x / 0.19) * Math.PI * 1.1) - q.x * 0.12)); put(e, taperTube(pts, () => 0.0105, 90, 9), skin);
    for (let i = 0; i < 4; i++) put(e, taperTube([v3(s * 0.012, 0.01, 0.012), v3(s * (0.06 + i * 0.012), -0.04 + i * 0.05, 0.024), v3(s * (0.105 + (i % 2) * 0.03), -0.06 + i * 0.075, 0.012)], (k) => 0.0028 * (1 - k * 0.7), 16, 5), vein, 0, 0, 0, false);
    e.rotation.y = -s * 0.5; return e;
  });
  // Thước sắt: có khắc vạch, mòn một đầu
  const ruler = pivot(armR.tip, 0, -0.085, 0.015); { const g = new THREE.BoxGeometry(0.055, 1.35, 0.014, 1, 20, 1); g.translate(0, -0.6, 0); put(ruler, g, iron); put(ruler, merged(Array.from({ length: 25 }, (_, i) => { const q = new THREE.BoxGeometry(i % 5 ? 0.016 : 0.03, 0.003, 0.016); q.translate(0.018, -0.05 - i * 0.047, 0); return q; })), dark).castShadow = false; }
  const waves = [0, 1, 2].map(() => put(object, new THREE.TorusGeometry(1, 0.008, 6, 60), new THREE.MeshBasicMaterial({ color: 0xff8a70, transparent: true, opacity: 0, depthWrite: false }), 0, 1.75, 0, false));
  const mats: THREE.Material[] = [cloth, dark, skin, inner, milk, grey, iron, badge, maw, vein, ...face.materials];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = ''; let wide = 1; let gape = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(q) { mood = q; },
    setMode(q) { mode = q; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const listen = mode === 'nghe'; const call = mode === 'goi'; const open = !!mood.open; const struck = mode === 'up';
      stride(legs, t, speed, dt, open || struck ? 0.35 : 0); body.position.y = open || struck ? -0.13 : Math.abs(Math.sin(t * 7)) * 0.015 * Math.min(1, speed);
      torso.rotation.x = approach(torso.rotation.x, open || struck ? 0.55 : listen ? 0.3 : 0.12 - (call ? 0.15 : 0) + w * 0.05, dt * 8); torso.rotation.y = approach(torso.rotation.y, listen ? -0.35 : -w * (call ? 0 : 0.6), dt * 9);
      head.rotation.z = approach(head.rotation.z, listen ? 0.42 : Math.sin(t * 0.9) * 0.12, dt * 6); head.rotation.x = open || struck ? 0.4 : -0.1; head.rotation.y = Math.sin(t * 0.7) * 0.22 * (listen ? 0.3 : 1);
      wide = approach(wide, listen ? 1.75 + 0.12 * Math.sin(t * 16) : open ? 0.72 : 1.25, dt * 8); ears.forEach((e, i) => { e.scale.set(wide, wide, 1); e.rotation.y = (i ? -1 : 1) * (0.5 - (listen ? 0.4 : 0)) + Math.sin(t * 3 + i * 2) * 0.06; });
      gape = approach(gape, call ? 0.5 + 0.4 * Math.sin(t * 9) : open ? 0.7 : 0.03, dt * 10); mouth.scale.y = 0.05 + Math.max(0, gape) * 0.95;
      armL.a.rotation.x = approach(armL.a.rotation.x, listen ? -2.25 : open || struck ? -2.5 : call ? -1.2 : 0.1, dt * 9); armL.a.rotation.z = approach(armL.a.rotation.z, listen ? 0.35 : 0.08, dt * 9); armL.b.rotation.x = approach(armL.b.rotation.x, listen || open || struck ? -1.75 : call ? -0.9 : -0.25, dt * 9);
      const swing = w > 0.02 && !listen && !call; armR.a.rotation.x = approach(armR.a.rotation.x, swing ? -0.4 - w * 2.4 : call ? -1.5 : 0.34, dt * 12); armR.a.rotation.z = approach(armR.a.rotation.z, swing ? -0.3 : -0.12, dt * 10); armR.b.rotation.x = approach(armR.b.rotation.x, swing ? -0.5 : -0.12, dt * 12); ruler.rotation.x = approach(ruler.rotation.x, swing ? -1.35 : call ? -1.2 : -0.6, dt * 10);
      waves.forEach((m, i) => { const k = (t * 0.8 + i / 3) % 1; m.visible = listen; m.scale.setScalar(1.5 - k * 1.3); m.rotation.x = Math.PI / 2; (m.material as THREE.MeshBasicMaterial).opacity = k * 0.5 * presence; });
      inner.emissive.setHex(listen ? 0x601410 : 0x200606); cloth.emissive.setHex(0x060608).lerp(FLASH, hit * 0.4); fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Huyền Âm Tử: trưởng lão áo đen thêu sen đỏ, mũ trùm, mặt trắng bệch, hai bàn tay máu, mười sợi chỉ đỏ quấn đầu ngón, lơ lửng trên vũng máu. Mặt hướng +z. */
export function createBloodElder(): Ghost {
  const object = new THREE.Group(); object.name = 'huyen-am';
  const lotus = tex.canvasTexture(512, 512, (g, w, h) => { g.fillStyle = '#16121a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#64201e'; for (let i = 0; i < 3; i++) { const x = 90 + i * 170; const y = i % 2 ? 300 : 40; for (let k = -3; k <= 3; k++) { g.save(); g.translate(x, y); g.rotate(k * 0.36); g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-11, 24, 0, 52); g.quadraticCurveTo(11, 24, 0, 0); g.stroke(); g.restore(); } } });
  const robe = std(lotus ? 0xffffff : 0x16121a, 0.85, { side: THREE.DoubleSide, emissive: 0x0a0608, ...(lotus ? { map: lotus } : {}) }); const hood = fabric(0x121016, { side: THREE.DoubleSide }); const sash = fabric(0x5a1212); const gore = std(0x7a1014, 0.3, { emissive: 0x100102 }); const beard = std(0xa8a49c, 0.8); const thread = new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true }); const jade = std(0x5a0a10, 0.15, { emissive: 0x400408 });
  const face = createHead('luc-phi', 'gia'); face.hair.visible = false; face.materials[0]!.color.setRGB(1.12, 1.04, 1.06);
  const body = pivot(object, 0, 0.12); const torso = pivot(body, 0, 0.92);
  put(torso, loft([[-0.96, 0.4, 0.37], [-0.6, 0.3, 0.265], [-0.25, 0.225, 0.18], [-0.02, 0.188, 0.138], [0.2, 0.192, 0.14], [0.34, 0.212, 0.142], [0.43, 0.196, 0.112], [0.48, 0.11, 0.086], [0.52, 0.068, 0.068]], { rows: 96, seg: 96, fold: drape(9, 0.02, 0.1, -0.96) }), robe);
  put(torso, loft([[-0.03, 0.194, 0.146], [0.01, 0.196, 0.148], [0.055, 0.193, 0.146]], { rows: 6, seg: 50 }), sash); put(torso, loft([[-0.6, 0.045, 0.006], [0, 0.03, 0.006]], { rows: 20, seg: 16, fold: (q, y) => 0.004 * Math.sin(y * 20 + q) }), sash, 0.03, 0, 0.2).rotation.x = -0.12; for (let i = 0; i < 15; i++) { const a = (i / 14 - 0.5) * 3.6; const f = (1 + Math.cos(a)) / 2; put(torso, new THREE.SphereGeometry(0.0125, 12, 8), jade, Math.sin(a) * 0.12, 0.47 - f * f * 0.24, 0.02 + Math.cos(a) * 0.075 + f * f * 0.075); }
  const armL = arm(torso, robe, 1, 1.02, 0.18); const armR = arm(torso, robe, -1, 1.02, 0.18);
  for (const a of [armL, armR]) { put(a.b, loft([[-0.3, 0.17, 0.15], [-0.18, 0.115, 0.105], [0.02, 0.066, 0.07]], { rows: 26, seg: 44, fold: (q, y) => 0.013 * Math.sin(q * 7) * Math.max(0, -y * 4) }), robe); }
  hand(armL.tip, gore, 1, 0.3, 1.14, 0.035); hand(armR.tip, gore, -1, 0.3, 1.14, 0.035);
  const head = pivot(torso, 0, 0.565, 0.015); head.scale.set(0.88, 1.06, 0.95); head.add(face.group);
  put(head, loft([[-0.13, 0.15, 0.14, -0.02], [0, 0.118, 0.134, -0.022], [0.1, 0.118, 0.142, -0.022], [0.2, 0.114, 0.14, -0.022], [0.28, 0.078, 0.1, -0.03], [0.33, 0.012, 0.02, -0.05]], { rows: 44, seg: 60, from: 0.68, to: Math.PI * 2 - 0.68, fold: (q, y) => 0.004 * Math.sin(q * 7 + y * 20) }), hood);
  const whisk = pivot(head, 0, 0, 0.08); put(whisk, merged(Array.from({ length: 20 }, (_, i) => taperTube([v3((i - 9.5) * 0.003, 0, 0), v3((i - 9.5) * 0.0038, -0.1, 0.018), v3((i - 9.5) * 0.002, -0.24 - (i % 3) * 0.02, 0.004)], (k) => 0.004 * (1 - k * 0.85), 12, 4))), beard);
  const eyes = face.eyes.map((e) => put(face.group, new THREE.SphereGeometry(0.0082, 12, 10), new THREE.MeshBasicMaterial({ color: 0xff2418, transparent: true }), e.x, e.y, e.z + 0.0065, false));
  // Chỉ đỏ căng giữa hai tay
  const web = pivot(torso, 0, 0.18, 0.42); put(web, merged(Array.from({ length: 9 }, (_, i) => taperTube([v3(-0.3, Math.sin(i * 1.7) * 0.1, 0), v3(0, Math.sin(i * 2.3) * 0.14, 0.05), v3(0.3, Math.cos(i * 1.9) * 0.1, 0)], () => 0.0022, 12, 4))), thread, 0, 0, 0, false);
  const pool = put(object, new THREE.CircleGeometry(0.72, 48), std(0x5a0408, 0.05, { transparent: true, opacity: 0.85, emissive: 0x200002 }), 0, 0.03, 0, false); pool.rotation.x = -Math.PI / 2; const drops = Array.from({ length: 12 }, (_, i) => put(object, new THREE.SphereGeometry(0.02 + (i % 3) * 0.008, 10, 8), gore, 0, 0, 0, false));
  const mats: THREE.Material[] = [robe, hood, sash, gore, beard, thread, jade, ...face.materials, ...eyes.map((e) => e.material as THREE.Material)];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = '';
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(q) { mood = q; },
    setMode(q) { mode = q; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const chant = mode === 'niem'; const cord = mode === 'chi'; const raise = mode === 'ao'; const open = !!mood.open;
      body.position.y = approach(body.position.y, open ? -0.05 : 0.12 + Math.sin(t * 1.7) * 0.035 + (chant ? 0.22 : 0), dt * 8); torso.rotation.x = approach(torso.rotation.x, open ? 0.6 : 0.06 + speed * 0.05 - w * 0.12, dt * 8); torso.rotation.y = approach(torso.rotation.y, chant || cord || raise ? 0 : -w * 0.5, dt * 9);
      head.rotation.x = open ? 0.4 : chant ? 0.22 : -0.05; head.rotation.z = Math.sin(t * 0.8) * 0.07; whisk.rotation.x = Math.sin(t * 1.5) * 0.07;
      const lift = raise ? -1.0 - w * 1.6 : chant ? -1.45 : cord ? -1.35 : -0.35; for (const [a, s] of [[armL, 1], [armR, -1]] as const) { const palm = s < 0 && !raise && !chant && !cord ? -w * 1.3 : 0; a.a.rotation.x = approach(a.a.rotation.x, open ? 0.3 : lift + palm + Math.sin(t * 1.9 + s) * 0.05, dt * 11); a.a.rotation.z = approach(a.a.rotation.z, chant ? -s * 0.38 : cord ? s * (0.1 + w * 0.5) : s * 0.16, dt * 10); a.b.rotation.x = approach(a.b.rotation.x, chant ? -1.2 : cord ? -0.35 : raise ? -0.2 : -0.75 + w * 0.6, dt * 10); }
      web.visible = cord || w > 0.05; web.scale.set(0.6 + w * 1.1, 1 + w * 0.6, 1); thread.opacity = presence;
      pool.scale.setScalar((chant ? 1.35 : 1) * (1 + Math.sin(t * 2.1) * 0.04)); (pool.material as THREE.MeshStandardMaterial).opacity = 0.85 * presence;
      drops.forEach((d, i) => { const k = (t * (chant ? 0.8 : 0.35) + i / 12) % 1; const a = i * 2.4 + t * (chant ? 1.6 : 0.3); d.position.set(Math.sin(a) * (0.62 - k * 0.2), 0.05 + k * (chant ? 1.7 : 0.8), Math.cos(a) * (0.62 - k * 0.2)); d.scale.setScalar(1 - k * 0.8); });
      for (const e of eyes) (e.material as THREE.MeshBasicMaterial).color.setHex(mood.angry || chant ? 0xff6030 : 0xff2418); face.blink(open ? 0.7 : 0); robe.emissive.setHex(0x0a0608).lerp(FLASH, hit * 0.4); fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

const porcelain = () => tex.canvasTexture(1024, 1024, (g, w, h, rnd) => {
  g.fillStyle = '#ece2d4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { let x = rnd() * w; let y = rnd() * h; g.strokeStyle = `rgba(80,60,48,${0.15 + rnd() * 0.3})`; g.lineWidth = 0.8 + rnd(); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += rnd() * 60 - 30; y += rnd() * 60 - 30; g.lineTo(x, y); } g.stroke(); }
});
/** Mặt cười: mắt cong, má hồng, miệng rộng. r là bán kính đầu; trả về các bộ phận cử động được. */
function smile(parent: THREE.Object3D, r: number, ink: THREE.Material, rouge: THREE.Material, lip: THREE.Material, tooth: THREE.Material) {
  const at = (x: number, y: number, k = 1.0) => { const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)); return v3(x * r * k, y * r * k, z * r * k); };
  const arc = (pts: [number, number][], thick: number, k = 1.0) => taperTube(pts.map(([x, y]) => at(x, y, k)), (q) => r * thick * (0.35 + 0.65 * Math.sin(Math.PI * q)), 40, 10);
  const lids = [-1, 1].map((s) => put(parent, arc([[s * 0.17, 0.13], [s * 0.26, 0.24], [s * 0.38, 0.26], [s * 0.5, 0.2], [s * 0.57, 0.1]], 0.036, 1.005), ink, 0, 0, 0, false));
  for (const s of [-1, 1]) put(parent, arc([[s * 0.2, 0.46], [s * 0.36, 0.54], [s * 0.54, 0.45]], 0.026, 1.0), ink, 0, 0, 0, false);
  for (const s of [-1, 1]) { const m = put(parent, new THREE.CircleGeometry(r * 0.17, 34), rouge, 0, 0, 0, false); const p = at(s * 0.56, -0.12, 1.012); m.position.copy(p); m.lookAt(parent.localToWorld(p.clone().multiplyScalar(2))); }
  const mouth = pivot(parent, 0, 0);
  // Miệng là một mảnh cong ôm theo mặt cầu
  const top: [number, number][] = Array.from({ length: 25 }, (_, i) => { const k = i / 12 - 1; return [k * 0.5, -0.27 + 0.13 * k * k]; }); const bot: [number, number][] = top.map(([x, y]) => [x, y - 0.27 * (1 - (x / 0.5) ** 2) - 0.012]);
  const sheet = (a: [number, number][], b: [number, number][], k: number) => { const pos: number[] = []; const N = 6; for (let i = 0; i < a.length - 1; i++) for (let j = 0; j < N; j++) { const f = (ii: number, jj: number) => { const q = jj / N; return at(a[ii]![0] * (1 - q) + b[ii]![0] * q, a[ii]![1] * (1 - q) + b[ii]![1] * q, k); }; const [p, q, s, u] = [f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1)]; for (const v of [p, u, s, p, s, q]) pos.push(v.x, v.y, v.z); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };
  put(mouth, sheet(top, bot, 1.008), ink, 0, 0, 0, false); put(mouth, sheet(top.slice(3, -3).map(([x, y]) => [x, y - 0.005]), top.slice(3, -3).map(([x, y]) => [x, y - 0.075]), 1.014), tooth, 0, 0, 0, false);
  put(mouth, taperTube(top.map(([x, y]) => at(x, y, 1.01)), () => r * 0.022, 60, 8), lip, 0, 0, 0, false); put(mouth, taperTube(bot.map(([x, y]) => at(x, y, 1.01)), () => r * 0.022, 60, 8), lip, 0, 0, 0, false);
  return { mouth, lids };
}

/** Đại sư huynh hỉ thần: cái đầu búp bê sứ to bằng cái chum cười toe, hai búi tóc buộc dây đỏ, trên thân áo tuồng đỏ thêu vàng bé xíu. Mặt hướng +z. */
export function createJoyIdol(): Ghost {
  const object = new THREE.Group(); object.name = 'hi-than';
  const map = porcelain(); const china = std(map ? 0xa89c90 : 0xa0968a, 0.34, { emissive: 0x0a0808, ...(map ? { map } : {}) }); const ink = std(0x140c0c, 0.5, { side: THREE.DoubleSide }); const rouge = std(0xd85a60, 0.6, { transparent: true, opacity: 0.75 }); const lip = std(0xa8141c, 0.35); const tooth = std(0xf4ecdc, 0.25, { side: THREE.DoubleSide, emissive: 0x2a2620 }); const hair = std(0x100c10, 0.4); const red = fabric(0xa81a18, { side: THREE.DoubleSide }); const gold = std(0xd8a838, 0.35, { metalness: 0.7, emissive: 0x1c1002 }); const black = fabric(0x1a1418); const skin = std(0xd8ccc0, 0.45);
  const body = pivot(object, 0, 0); const torso = pivot(body, 0, 0.72); torso.scale.setScalar(0.88);
  put(torso, loft([[-0.42, 0.33, 0.3], [-0.2, 0.25, 0.21], [0, 0.185, 0.14], [0.2, 0.19, 0.14], [0.36, 0.2, 0.125], [0.45, 0.13, 0.09], [0.5, 0.07, 0.07]], { rows: 60, seg: 84, fold: drape(10, 0.016, 0, -0.42) }), red); for (const y of [-0.41, -0.33]) { const k = y < -0.4 ? 1 : 0.915; const g = new THREE.TorusGeometry(0.334 * k, 0.012, 8, 80); g.rotateX(Math.PI / 2); g.scale(1, 1, 0.91); put(torso, g, gold, 0, y, 0); } put(torso, loft([[-0.02, 0.19, 0.146], [0.05, 0.191, 0.147]], { rows: 4, seg: 50 }), gold);
  { const g = loft([[0.36, 0.265, 0.2], [0.44, 0.19, 0.13], [0.5, 0.09, 0.085]], { rows: 18, seg: 70, fold: (q, y) => (y < 0.4 ? 0.016 * Math.sin(q * 12) : 0) }); put(torso, g, gold); }
  const legs = [1, -1].map((s) => { const l = leg(body, black, s); footwear(l.tip, 0x7a1410, false); l.a.scale.setScalar(0.78); l.a.position.y = 0.7; return l; });
  const arms = [1, -1].map((s) => { const a = arm(torso, red, s, 1.05); put(a.b, loft([[-0.34, 0.16, 0.13], [-0.2, 0.1, 0.09], [0, 0.066, 0.068]], { rows: 24, seg: 40, fold: (q, y) => 0.012 * Math.sin(q * 8) * Math.max(0, -y * 3) }), red); const cuff = new THREE.TorusGeometry(0.152, 0.012, 8, 40); cuff.rotateX(Math.PI / 2); put(a.b, cuff, gold, 0, -0.335, 0); hand(a.tip, skin, s, 0.2, 1.1); return { ...a, s }; });
  const neck = pivot(torso, 0, 0.52); const head = pivot(neck, 0, 0.46); const R = 0.52; const globe = new THREE.SphereGeometry(R, 64, 48); put(head, globe, china).scale.set(1.04, 0.97, 1); const faceO = pivot(head, 0, 0); faceO.scale.set(1.04, 0.97, 1);
  const { mouth, lids } = smile(faceO, R, ink, rouge, lip, tooth); { const g = new THREE.SphereGeometry(0.05, 18, 14); g.scale(1, 0.8, 0.8); put(faceO, g, china, 0, -0.03, R * 0.995); }
  // Tóc mái, hai búi, dây đỏ
  put(head, (() => { const g = new THREE.SphereGeometry(R * 1.03, 60, 26, 0, Math.PI * 2, 0, 1.05); g.rotateX(-0.42); return g; })(), hair).scale.set(1.04, 0.97, 1); for (const s of [-1, 1]) { put(head, new THREE.SphereGeometry(0.15, 26, 20), hair, s * 0.36, 0.45, -0.04); const g = new THREE.TorusGeometry(0.1, 0.022, 10, 30); put(head, g, red, s * 0.31, 0.375, -0.03).rotation.set(1.2, 0, s * 0.6); for (const k of [-1, 1]) put(head, loft([[-0.2, 0.024, 0.004], [0, 0.012, 0.004]], { rows: 8, seg: 10 }), red, s * 0.4 + k * 0.022, 0.38, 0.06).rotation.z = s * 0.25 + k * 0.12; }
  const glow = new THREE.MeshBasicMaterial({ color: 0xe83a20, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); const halo = put(head, new THREE.RingGeometry(R * 1.2, R * 1.28, 60), glow, 0, 0, -0.1, false);
  const mats: THREE.Material[] = [china, ink, lip, tooth, hair, red, gold, black, skin];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = ''; let swell = 1; let flat = 0; let hop = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(q) { mood = q; },
    setMode(q) { mode = q; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const laugh = mode === 'cuoi'; const jump = mode === 'nhay'; const boxed = mode === 'ruong'; const peek = mode === 'he'; const down = mode === 'up'; const open = !!mood.open;
      flat = approach(flat, down ? 1 : 0, dt * 5); hop = jump ? hop + dt : 0; stride(legs, t, speed, dt, open ? 0.3 : 0);
      body.position.y = (jump ? Math.sin(Math.min(1, mode === 'nhay' && w > 0 ? w : hop / 0.75) * Math.PI) * 1.25 : Math.abs(Math.sin(t * 5)) * 0.05 * Math.min(1, speed)) + (boxed ? -0.95 : peek ? -0.35 : 0) + flat * 0.32; body.rotation.x = flat * 1.5; const k = boxed ? 0.55 : peek ? 0.72 : 1; body.scale.setScalar(approach(body.scale.x, k, dt * 10));
      swell = approach(swell, laugh ? 1.12 + w * 0.42 : open ? 0.9 : 1, dt * 7); head.scale.setScalar(swell); head.position.y = 0.46 + (swell - 1) * 0.42; mouth.scale.y = 1; mouth.position.y = laugh ? Math.sin(t * 22) * 0.012 : 0;
      neck.rotation.z = Math.sin(t * 2.1) * (laugh ? 0.05 : 0.16); neck.rotation.x = approach(neck.rotation.x, open ? 0.5 : !laugh && !jump && w > 0.02 ? 0.25 - w * 0.9 : 0.02, dt * 9); torso.rotation.x = approach(torso.rotation.x, !laugh && !jump ? -w * 0.4 + (open ? 0.35 : 0) : 0, dt * 9); lids.forEach((l) => { l.scale.y = 1 + (laugh ? 0.08 * Math.sin(t * 22) : 0); });
      for (const a of arms) { a.a.rotation.x = approach(a.a.rotation.x, laugh ? -1.0 : jump ? -2.6 : open ? 0.3 : -0.35 + Math.sin(t * 4 + a.s) * 0.3 * Math.min(1, 0.3 + speed), dt * 9); a.a.rotation.z = approach(a.a.rotation.z, a.s * (laugh ? 0.9 : 0.35), dt * 9); a.b.rotation.x = approach(a.b.rotation.x, laugh ? -1.3 : -0.5, dt * 9); }
      halo.rotation.z = t * 0.5; glow.opacity = laugh ? (0.12 + w * 0.4) * presence : 0; halo.scale.setScalar(1 + w * 0.8); rouge.opacity = 0.75 * presence; china.emissive.setHex(mood.angry ? 0x2a100c : 0x0a0808).lerp(FLASH, Math.max(hit * 0.4, laugh ? w * 0.12 : 0)); fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Mặt cười con: đĩa sứ trắng tròn, mắt cong, miệng rộng, dùng cho đàn mặt cười trôi theo người. */
export function createLittleSmiles(): { object: THREE.Group; set(list: readonly { at: { x: number; z: number }; id: number }[], toward: { x: number; z: number }): void; animate(dt: number): void; dispose(): void } {
  const object = new THREE.Group(); const china = std(0x9a9084, 0.4, { emissive: 0x100c0a }); const ink = std(0x140c0c, 0.5, { side: THREE.DoubleSide }); const rouge = std(0xd85a60, 0.6); const lip = std(0xa8141c, 0.35); const tooth = std(0xf4ecdc, 0.25, { side: THREE.DoubleSide }); const warn = new THREE.MeshBasicMaterial({ color: 0xff3a1c, transparent: true, opacity: 0.32, depthWrite: false });
  const list = Array.from({ length: 6 }, () => { const g = new THREE.Group(); g.visible = false; object.add(g); const faces = [0, 1, 2].map((i) => { const o = pivot(g, 0, 0); put(o, new THREE.SphereGeometry(0.17, 26, 20), china).scale.set(1.04, 1, 0.9); smile(o, 0.17, ink, rouge, lip, tooth); o.scale.setScalar(1 - i * 0.22); return o; }); const r = put(g, new THREE.RingGeometry(0.42, 0.48, 32), warn, 0, 0.045, 0, false); r.rotation.x = -Math.PI / 2; return { g, faces }; });
  let t = 0;
  return {
    object,
    set(items, toward) { list.forEach((p, i) => { const b = items[i]; p.g.visible = !!b; if (!b) return; p.g.position.set(b.at.x, 0, b.at.z); p.g.rotation.y = Math.atan2(toward.x - b.at.x, toward.z - b.at.z); }); },
    animate(dt) { t += dt; list.forEach((p, k) => p.faces.forEach((f, i) => { const a = i * 2.1 + k; f.position.set(Math.sin(a) * 0.24 * (i ? 1 : 0.3), 0.55 + i * 0.28 + Math.sin(t * 3 + a) * 0.08, Math.cos(a) * 0.12); f.rotation.z = Math.sin(t * 5 + a) * 0.35; })); },
    dispose: () => disposeTree(object),
  };
}

/** Lão gù giữ ruộng: lưng còng gồ lên, áo vải thô vá, tóc râu rối bời, mắt vàng đục, tay trái như móng chim, tay phải cầm liềm xương trắng. Mặt hướng +z. */
export function createMelonKeeper(): Ghost {
  const object = new THREE.Group(); object.name = 'lao-gu';
  const patch = tex.canvasTexture(512, 512, (g, w, h, rnd) => { g.fillStyle = '#6a6450'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(40,36,26,.18)' : 'rgba(170,160,130,.14)'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 26, 1.5); } for (let i = 0; i < 9; i++) { const x = rnd() * 430; const y = rnd() * 430; const s = 40 + rnd() * 46; g.fillStyle = ['#4e5648', '#7a6a4a', '#5a4a3c'][i % 3]!; g.fillRect(x, y, s, s); g.strokeStyle = '#2a2418'; g.lineWidth = 2; g.setLineDash([6, 5]); g.strokeRect(x + 3, y + 3, s - 6, s - 6); } g.setLineDash([]); });
  const rag = std(patch ? 0xffffff : 0x6a6450, 1, { side: THREE.DoubleSide, emissive: 0x080704, ...(patch ? { map: patch } : {}) }); const pants = fabric(0x3c3a30); const skin = std(0x8a6a4c, 0.7, { emissive: 0x0a0604 }); const hair = std(0x9a968a, 0.85, { side: THREE.DoubleSide }); const bone = std(0xece4d0, 0.3, { emissive: 0x18160f }); const wood = std(0x4a3420, 0.8); const root = std(0x4a3a24, 0.9);
  const face = createHead('luc-phi', 'gia'); face.materials[0]!.color.setRGB(0.84, 0.68, 0.52); face.hair.visible = false;
  const body = pivot(object, 0, -0.06); const hips = pivot(body, 0, 0.88); const torso = pivot(hips, 0, 0); torso.rotation.x = 0.62;
  put(torso, loft([[-0.3, 0.235, 0.2], [-0.1, 0.19, 0.15], [0.06, 0.175, 0.135], [0.22, 0.192, 0.16, -0.02], [0.34, 0.21, 0.165, -0.035], [0.43, 0.185, 0.13, -0.03], [0.49, 0.1, 0.085, -0.01], [0.53, 0.062, 0.062]], { rows: 60, seg: 70, fold: (q, y) => drape(8, 0.016, 0.1, -0.3)(q, y) + 0.003 * Math.sin(y * 60 + q * 3) }), rag);
  { const g = new THREE.SphereGeometry(0.2, 34, 26); g.scale(1.05, 1, 0.8); put(torso, g, rag, 0.03, 0.31, -0.15); } put(torso, new THREE.TorusGeometry(0.182, 0.017, 8, 40), root, 0, -0.02, 0).rotation.x = Math.PI / 2;
  // Rễ cây mọc từ gấu áo: chân tướng của lão
  put(hips, merged(Array.from({ length: 9 }, (_, i) => { const a = i * 0.7; return taperTube([v3(Math.sin(a) * 0.17, -0.18, Math.cos(a) * 0.14), v3(Math.sin(a) * 0.24, -0.5, Math.cos(a) * 0.21), v3(Math.sin(a + 0.3) * 0.3, -0.78 - (i % 3) * 0.03, Math.cos(a + 0.3) * 0.27)], (k) => 0.014 * (1 - k * 0.8), 18, 6); })), root);
  const legs = [1, -1].map((s) => { const l = leg(body, pants, s); footwear(l.tip, 0x3a3020, true); return l; });
  const armL = arm(torso, rag, 1, 0.92); const armR = arm(torso, rag, -1, 0.92); hand(armL.tip, skin, 1, 0.6, 1.25, 0.075); hand(armR.tip, skin, -1, 1.05, 1.05);
  const head = pivot(torso, 0, 0.555, 0.03); head.scale.set(0.95, 1, 0.95); head.add(face.group);
  put(head, merged(Array.from({ length: 150 }, (_, i) => { const a = 0.95 + (i / 150) * 4.38; const y = 0.1 + ((i * 7) % 15) * 0.0105; const r = 0.094 * Math.sqrt(Math.max(0.15, 1 - ((y - 0.12) / 0.16) ** 2)); return taperTube([v3(Math.sin(a) * r, y, Math.cos(a) * r * 1.15 - 0.015), v3(Math.sin(a) * (r + 0.05), y + 0.02 - (i % 4) * 0.012, Math.cos(a) * (r + 0.05) - 0.015), v3(Math.sin(a + 0.2) * (r + 0.075), y - 0.07 - (i % 5) * 0.022, Math.cos(a + 0.2) * (r + 0.075) - 0.02)], (k) => 0.0065 * (1 - k * 0.75), 8, 4); })), hair); put(head, loft([[0.06, 0.09, 0.106, -0.02], [0.16, 0.098, 0.118, -0.02], [0.23, 0.076, 0.094, -0.02], [0.262, 0.004, 0.004, -0.02]], { rows: 22, seg: 60, from: 0.85, to: Math.PI * 2 - 0.85, fold: (q, y) => 0.004 * Math.sin(q * 23 + y * 40) }), hair);
  const beard = pivot(head, 0, 0.0, 0.075); put(beard, merged(Array.from({ length: 44 }, (_, i) => { const x = ((i % 22) - 10.5) * 0.0062; return taperTube([v3(x, 0.012 - Math.abs(x) * 0.2, -Math.abs(x) * 0.7), v3(x * 1.4, -0.07, 0.012 - Math.abs(x) * 0.7), v3(x * 1.5 + 0.012 * Math.sin(i * 3), -0.15 - (i % 5) * 0.018, -0.01)], (k) => 0.0055 * (1 - k * 0.8), 8, 4); })), hair);
  const eyes = face.eyes.map((e) => put(face.group, new THREE.SphereGeometry(0.0108, 14, 10), new THREE.MeshBasicMaterial({ color: 0xd8b040, transparent: true }), e.x, e.y, e.z + 0.0025, false));
  // Liềm xương
  const sickle = pivot(armR.tip, 0, -0.085, 0.015); put(sickle, new THREE.CylinderGeometry(0.015, 0.018, 0.42, 12), wood, 0, -0.08, 0); { const pts = Array.from({ length: 10 }, (_, i) => { const a = -0.3 + i * 0.27; return v3(0, -0.29 - 0.24 * Math.sin(a) - 0.03, 0.26 - 0.28 * Math.cos(a)); }); const g = taperTube(pts, (k) => 0.03 * (1 - k * 0.93), 60, 10); g.scale(0.4, 1, 1); put(sickle, g, bone); } put(sickle, boneGeometry(0.12, 0.014), bone, 0, -0.29, 0).rotation.x = 0.4;
  const melon = put(armL.tip, new THREE.SphereGeometry(0.14, 26, 20), std(0x2a4a24, 0.4, { emissive: 0x040a02 }), 0, -0.2, 0.06); melon.scale.set(1, 0.92, 1.12); melon.visible = false; const soft = tex.glow(); const mist = new THREE.SpriteMaterial({ color: 0x9aaca0, transparent: true, opacity: 0, depthWrite: false, ...(soft ? { map: soft } : {}) }); const puffs = Array.from({ length: 8 }, () => { const p = new THREE.Sprite(mist); object.add(p); return p; });
  const mats: THREE.Material[] = [rag, pants, skin, hair, bone, wood, root, melon.material as THREE.Material, ...face.materials, ...eyes.map((e) => e.material as THREE.Material)];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = '';
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(q) { mood = q; },
    setMode(q) { mode = q; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const toss = mode === 'nem'; const sweep = mode === 'gat'; const sit = mode === 'ngoi'; const open = !!mood.open; stride(legs, t, speed, dt, sit ? 1.1 : open ? 0.45 : 0.12);
      const limp = Math.sin(t * 7) * Math.min(1, speed * 0.5); body.position.y = (sit ? -0.42 : open ? -0.2 : -0.06) + Math.max(0, limp) * 0.05; body.rotation.z = limp * 0.12;
      torso.rotation.x = approach(torso.rotation.x, open ? 1.0 : sit ? 0.5 : 0.62 - w * (toss ? 0.5 : 0.22), dt * 8); torso.rotation.y = approach(torso.rotation.y, toss ? w * 0.6 : -w * (sweep ? 1.35 : 0.6), dt * 9); head.rotation.x = approach(head.rotation.x, open ? -0.1 : -0.62, dt * 7); head.rotation.z = Math.sin(t * 0.8) * 0.12; beard.rotation.x = 0.35 + Math.sin(t * 1.7) * 0.06;
      armR.a.rotation.x = approach(armR.a.rotation.x, sweep ? -1.3 : toss || open || sit ? -0.2 : -0.7 - w * 1.9, dt * 12); armR.a.rotation.z = approach(armR.a.rotation.z, sweep ? -0.35 - w * 1.1 : -0.12, dt * 11); armR.b.rotation.x = approach(armR.b.rotation.x, sweep ? -0.15 : -0.6 + w * 0.3, dt * 11);
      melon.visible = toss; armL.a.rotation.x = approach(armL.a.rotation.x, toss ? -0.8 - w * 2 : -0.95 + Math.sin(t * 2) * 0.06, dt * 10); armL.b.rotation.x = approach(armL.b.rotation.x, toss ? -0.8 : -0.85, dt * 10); sickle.rotation.x = -0.6;
      mist.opacity = 0.2 * Math.min(1, presence + 0.2); puffs.forEach((p, i) => { const k = (t * 0.2 + i / 8) % 1; const a = i * 2.4 + t * 0.2; p.position.set(Math.sin(a) * (0.3 + k * 0.8), 0.1 + k * 0.35, Math.cos(a) * (0.3 + k * 0.8)); p.scale.set(0.9 + k * 1.3, 0.5 + k * 0.5, 1); });
      for (const e of eyes) (e.material as THREE.MeshBasicMaterial).color.setHex(mood.angry || w > 0.3 ? 0xffd040 : 0xd8b040); rag.emissive.setHex(0x080704).lerp(FLASH, hit * 0.4); fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Ăn cốt khuyển: chó trắng to vạm vỡ, trán nổi cục đỏ hình đầu lâu, mắt xanh lục, không sủa. */
export function createBoneHound(): Beast {
  const dog = createDog(); dog.object.scale.set(1.75, 1.45, 1.5);
  const seen = new Set<THREE.Material>(); dog.object.traverse((o) => { if (o instanceof THREE.Mesh) seen.add(o.material as THREE.Material); });
  for (const m of seen) { const q = m as THREE.MeshStandardMaterial; if (q.emissiveIntensity > 1) { q.emissive.setHex(0x50ff70); } else if (q.color.getHex() === 0x111013) { q.color.setHex(0xd8d4c8); q.emissive.setHex(0x141412); } }
  const head = dog.object.children[0]!.children.find((o) => o.position.y > 0.7) ?? dog.object; const lump = std(0xa81c18, 0.35, { emissive: 0x380604 }); const pit = std(0x200404, 0.8);
  put(head, new THREE.SphereGeometry(0.034, 20, 16), lump, 0, 0.066, 0.036).scale.set(0.95, 0.8, 0.8); put(head, new THREE.SphereGeometry(0.02, 14, 10), lump, 0, 0.045, 0.06).scale.set(1, 0.7, 0.7); for (const s of [-1, 1]) put(head, new THREE.SphereGeometry(0.0085, 10, 8), pit, s * 0.0125, 0.068, 0.0605, false);
  return dog;
}
