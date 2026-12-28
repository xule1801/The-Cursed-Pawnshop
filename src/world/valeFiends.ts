import * as THREE from 'three';
import type { Ghost } from './actors';
import { scales, taperTube, v3 } from './animals';
import { arm, fabric, hand, leg, loft, pivot } from './body';
import { createHead } from './head';
import { disposeTree } from './kit';
import { boneGeometry, merged } from './props';
import * as tex from './textures';

type Mood = Parameters<Ghost['setMood']>[0];
const CALM: Mood = { rooted: false, stunned: false, angry: false, windup: 0 };
const approach = (cur: number, to: number, k: number) => cur + (to - cur) * Math.min(1, k);
const std = (color: number, roughness: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o });
const FLASH = new THREE.Color(0xffffff);
const BLACK = new THREE.Color(0x000000);
function put(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, shadow = true): THREE.Mesh {
  const mesh = new THREE.Mesh(g, m);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = shadow;
  parent.add(mesh);
  return mesh;
}
function fade(mats: THREE.Material[], presence: number, full = 1): void {
  const solid = presence * full > 0.995;
  for (const m of mats) { m.opacity = presence * full; if (m.transparent === solid) { m.transparent = !solid; m.needsUpdate = true; } }
}

/** Men sứ trắng vẽ thủy tiên lam, rạn chân chim. */
const glaze = () => tex.canvasTexture(1024, 512, (g, w, h, rnd) => {
  g.fillStyle = '#d8ded8'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(70,84,84,.32)'; g.lineWidth = 1;
  for (let i = 0; i < 150; i++) { let x = rnd() * w; let y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += rnd() * 50 - 25; y += rnd() * 50 - 25; g.lineTo(x, y); } g.stroke(); }
  g.lineCap = 'round';
  for (let k = 0; k < 6; k++) {
    const cx = 90 + k * 170; const base = 440;
    for (let i = 0; i < 5; i++) { g.strokeStyle = i % 2 ? '#2a5486' : '#3c74a4'; g.lineWidth = 9 - i; g.beginPath(); g.moveTo(cx, base); g.quadraticCurveTo(cx + (i - 2) * 14, base - 130, cx + (i - 2) * 40, base - 180 - (i % 3) * 40); g.stroke(); }
    const fy = base - 262; g.fillStyle = '#4a86b8'; for (let i = 0; i < 6; i++) { const a = i * 1.047; g.beginPath(); g.ellipse(cx + Math.cos(a) * 25, fy + Math.sin(a) * 25, 22, 11, a, 0, 7); g.fill(); } g.fillStyle = '#c8a040'; g.beginPath(); g.arc(cx, fy, 11, 0, 7); g.fill();
  }
  for (const y of [40, 54, 470]) { g.fillStyle = '#2a5486'; g.fillRect(0, y, w, y === 54 ? 4 : 9); }
}, true);

/** Bình Nữ: đầu người trên miệng bình sứ, tóc ướt rủ quanh vai bình, bốn khúc xương bay vòng che thân. Mặt hướng +z. */
export function createVaseWoman(): Ghost {
  const object = new THREE.Group(); object.name = 'binh-nu';
  const map = glaze();
  const china = std(map ? 0xffffff : 0xd8ded8, 0.16, { metalness: 0.05, emissive: 0x0a1414, side: THREE.DoubleSide, ...(map ? { map } : {}) });
  const face = createHead('ta-dao');
  face.materials[0]!.color.setRGB(0.76, 0.92, 0.94);
  const skin = std(0x8fb0ac, 0.4, { emissive: 0x081414 });
  const hair = std(0x0a0d10, 0.32, { emissive: 0x020606 });
  const bone = std(0xd8cfb4, 0.45, { emissive: 0x2a5a50, emissiveIntensity: 0.45 });
  const wet = std(0x2c6c6c, 0.08, { metalness: 0.3, emissive: 0x0e4a46, emissiveIntensity: 0.9 });
  const crackMat = new THREE.MeshBasicMaterial({ color: 0x7affe0, transparent: true, opacity: 0, depthWrite: false });
  const vase = pivot(object, 0, 0.16);
  put(vase, loft([[0, 0.17, 0.17], [0.03, 0.2, 0.2], [0.08, 0.17, 0.17], [0.3, 0.27, 0.27], [0.58, 0.36, 0.36], [0.78, 0.34, 0.34], [0.93, 0.2, 0.2], [1.02, 0.135, 0.135], [1.09, 0.145, 0.145], [1.13, 0.2, 0.2], [1.14, 0.185, 0.185], [1.08, 0.125, 0.125]], { rows: 90, seg: 72 }), china);
  // Vết nứt sáng quanh thân bình
  put(vase, merged(Array.from({ length: 7 }, (_, i) => { const a = i * 0.9; const at = (y: number, q: number) => { const r = 0.27 + 0.1 * Math.sin(((y - 0.2) / 0.75) * Math.PI) + 0.002; return v3(Math.sin(q) * r, y, Math.cos(q) * r); }; return taperTube([at(0.34, a), at(0.44, a + 0.14), at(0.55, a - 0.04), at(0.66, a + 0.12)], (k) => 0.006 * (1 - k * 0.6), 14, 5); })), crackMat, 0, 0, 0, false);
  // Cổ và đầu nhô khỏi miệng bình
  const neck = pivot(vase, 0, 1.06);
  put(neck, loft([[-0.06, 0.095, 0.085], [0.02, 0.058, 0.056], [0.1, 0.05, 0.052], [0.16, 0.047, 0.05]], { rows: 16, seg: 30 }), skin);
  const head = pivot(neck, 0, 0.19, 0.006); head.add(face.group);
  const locks = Array.from({ length: 11 }, (_, i) => { const a = 0.95 + (i / 10) * 4.4; const o = pivot(head, 0, 0.13, -0.01); const r = 0.095; const l = 0.62 + (i % 3) * 0.13; put(o, taperTube([v3(Math.sin(a) * r * 0.7, 0.07, Math.cos(a) * r * 0.8), v3(Math.sin(a) * r * 1.15, -0.06, Math.cos(a) * r * 1.2), v3(Math.sin(a) * 0.22, -0.24, Math.cos(a) * 0.22), v3(Math.sin(a) * 0.34, -l * 0.7, Math.cos(a) * 0.34), v3(Math.sin(a) * 0.37, -l, Math.cos(a) * 0.37)], (k) => 0.034 * (1 - k * 0.82), 34, 8), hair); return o; });
  // Vũng nước dưới đáy và tia nước
  const pool = put(object, new THREE.CircleGeometry(0.62, 48), wet, 0, 0.016, 0, false); pool.rotation.x = -Math.PI / 2;
  const spout = Array.from({ length: 6 }, (_, i) => { const a = i * 1.047; return put(vase, taperTube([v3(Math.sin(a) * 0.17, 1.12, Math.cos(a) * 0.17), v3(Math.sin(a) * 0.34, 1.22, Math.cos(a) * 0.34), v3(Math.sin(a) * 0.52, 0.8, Math.cos(a) * 0.52), v3(Math.sin(a) * 0.62, -0.14, Math.cos(a) * 0.62)], (k) => 0.026 + 0.014 * k, 26, 8), wet, 0, 0, 0, false); });
  const orbit = pivot(object, 0, 0.85);
  const bones = Array.from({ length: 4 }, (_, i) => { const p = pivot(orbit, 0, 0); const m = put(p, boneGeometry(0.58, 0.034), bone); void i; return { p, m, k: 1 }; });
  const mats = [china, skin, hair, bone, wet, ...face.materials];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let plates = 4; let whirl = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { plates = /^x\d/.test(m) ? Number(m[1]) : 0; },
    animate(dt) {
      t += dt * (mood.stunned ? 0.1 : 1); hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const open = !!mood.open;
      vase.position.y = approach(vase.position.y, open ? 0.02 : 0.17 + 0.05 * Math.sin(t * 1.6), dt * 6);
      vase.rotation.z = Math.sin(t * 1.2) * (open ? 0.02 : 0.05); vase.rotation.x = approach(vase.rotation.x, open ? 0.24 : w * 0.16, dt * 7);
      neck.position.y = 1.06 + w * 0.09; head.rotation.y = Math.sin(t * 0.8) * 0.22 * (1 - w); head.rotation.x = open ? 0.35 : -w * 0.22;
      locks.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.3 + i) * 0.04; l.rotation.x = Math.cos(t * 1.1 + i * 2) * 0.04; });
      whirl += dt * (1.3 + w * 7) * (mood.stunned ? 0.1 : 1);
      bones.forEach((b, i) => { b.k = approach(b.k, i < plates ? 1 : 0, dt * 7); b.p.visible = b.k > 0.02; const a = whirl + i * 1.571; const r = 0.68 + w * 0.5; b.p.position.set(Math.sin(a) * r, 0.16 * Math.sin(t * 2 + i * 1.7), Math.cos(a) * r); b.p.rotation.set(w * 1.3, a, 0.25 * Math.sin(t + i)); b.p.scale.setScalar(Math.max(0.01, b.k)); });
      spout.forEach((s, i) => { const k = Math.max(0, w - 0.25) / 0.75; s.visible = k > 0; s.scale.set(0.5 + k * 0.5, 0.4 + 0.6 * Math.min(1, k + 0.1 * Math.sin(t * 20 + i)), 0.5 + k * 0.5); });
      pool.scale.setScalar(1 + 0.05 * Math.sin(t * 1.5) + w * 0.4);
      crackMat.opacity = presence * (open ? 0.9 : 0.15 + 0.35 * (1 - plates / 4)); crackMat.color.setHex(mood.angry ? 0xff8a60 : 0x7affe0);
      china.emissive.setHex(0x0a1414).lerp(FLASH, hit * 0.4);
      face.blink(Math.sin(t * 0.9) > 0.985 ? 1 : 0);
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Bạch Phát Quỷ: thân nhện đen tám chân, phần trên là thiếu nữ áo thợ may, tóc trắng xõa, trán thêm sáu con mắt. */
export function createSilkSpider(): Ghost {
  const object = new THREE.Group(); object.name = 'bach-phat-quy';
  const shellMap = scales('#2a2228', '#0a0708', '#4a3a3e');
  const chitin = std(shellMap ? 0xffffff : 0x2a2228, 0.3, { metalness: 0.2, emissive: 0x060304, ...(shellMap ? { map: shellMap } : {}) });
  const face = createHead('ta-dao');
  face.materials[0]!.color.setRGB(0.86, 0.88, 0.94); face.hair.visible = false;
  const skin = std(0xb0aab2, 0.5, { emissive: 0x08080c });
  const white = std(0xe4e0d8, 0.55, { emissive: 0x24221e });
  const smock = fabric(0x8a2a34, { side: THREE.DoubleSide }); const trim = fabric(0xd0c0a0);
  const gem = std(0x140204, 0.1, { emissive: 0xff2a20, emissiveIntensity: 1.8 });
  const silk = std(0xd8b860, 0.35, { metalness: 0.4, emissive: 0x5a3c08, emissiveIntensity: 0.6 });
  const root = pivot(object, 0, 0.62);
  // Bụng nhện phía sau, ngực nhện phía trước
  const belly = pivot(root, 0, 0.06, -0.25);
  { const g = loft([[-0.06, 0.09, 0.08], [0.1, 0.26, 0.23], [0.36, 0.34, 0.29], [0.62, 0.25, 0.21], [0.8, 0.07, 0.06], [0.82, 0.002, 0.002]], { rows: 44, seg: 48, fold: (q, y) => 0.006 * Math.sin(y * 50 + Math.sin(q * 3)) }); g.rotateX(-Math.PI / 2 + 0.25); put(belly, g, chitin); }
  put(belly, merged(Array.from({ length: 5 }, (_, i) => { const g = new THREE.TorusGeometry(0.27 + 0.055 * Math.sin((i / 4) * 3.14), 0.012, 6, 40, 2.6); g.scale(1, 0.9, 1); g.rotateZ(0.27); g.translate(0, 0.05 + i * 0.03, -0.15 - i * 0.13); return g; })), silk);
  put(root, new THREE.SphereGeometry(0.21, 32, 22), chitin).scale.set(1.05, 0.72, 1.15);
  // Tám chân, mỗi chân ba đốt
  const legs = Array.from({ length: 8 }, (_, i) => {
    const s = i < 4 ? 1 : -1; const n = i % 4; const yaw = s * (0.55 + n * 0.56);
    const o = pivot(root, Math.sin(yaw) * 0.16, 0, Math.cos(yaw) * 0.17); o.rotation.y = yaw;
    const a = pivot(o, 0, 0); put(a, taperTube([v3(0, 0, 0), v3(0, 0.2, 0.2), v3(0, 0.36, 0.44)], (k) => 0.042 * (1 - k * 0.3), 20, 10), chitin);
    const c = pivot(a, 0, 0.36, 0.44); put(c, new THREE.SphereGeometry(0.036, 12, 10), chitin); put(c, taperTube([v3(0, 0, 0), v3(0, -0.3, 0.27), v3(0, -0.72, 0.36), v3(0, -0.98, 0.33)], (k) => 0.032 * (1 - k * 0.88), 34, 9), chitin);
    put(c, merged(Array.from({ length: 5 }, (_, k) => { const g = new THREE.ConeGeometry(0.006, 0.07, 4); g.rotateX(1.3); g.translate(0, -0.18 - k * 0.12, 0.25 + k * 0.03); return g; })), chitin, 0, 0, 0, false);
    return { o, a, c, yaw, n, s };
  });
  // Thân người từ eo trở lên
  const torso = pivot(root, 0, 0.1, 0.1);
  put(torso, loft([[-0.14, 0.2, 0.17], [-0.04, 0.15, 0.12], [0.05, 0.13, 0.098], [0.12, 0.13, 0.097], [0.22, 0.148, 0.12], [0.36, 0.17, 0.108], [0.44, 0.146, 0.08], [0.47, 0.095, 0.07], [0.49, 0.062, 0.06]], { rows: 50, seg: 56, square: 2.2, fold: (q, y) => 0.003 * Math.sin(q * 7 + y * 28) + 0.012 * Math.sin(q * 9) * Math.max(0, -y) * 6 }), smock);
  put(torso, loft([[0.455, 0.108, 0.075], [0.485, 0.066, 0.063], [0.51, 0.06, 0.06]], { rows: 8, seg: 40 }), trim); put(torso, new THREE.CylinderGeometry(0.05, 0.052, 0.1, 20), skin, 0, 0.51, -0.004);
  const armL = arm(torso, smock, 1, 0.82, 0.158); const armR = arm(torso, smock, -1, 0.82, 0.158);
  hand(armL.tip, skin, 1, 0.5, 0.92, 0.05); hand(armR.tip, skin, -1, 0.5, 0.92, 0.05);
  const head = pivot(torso, 0, 0.545, 0.006); head.scale.setScalar(0.95); head.add(face.group);
  put(head, loft([[0.09, 0.093, 0.105, -0.026], [0.15, 0.1, 0.12, -0.02], [0.21, 0.093, 0.112, -0.02], [0.25, 0.066, 0.08, -0.022], [0.272, 0.02, 0.024, -0.024], [0.275, 0.001, 0.001, -0.024]], { rows: 34, seg: 70, from: 0.85, to: Math.PI * 2 - 0.85, fold: (q) => 0.0035 * Math.sin(q * 24) }), white);
  put(head, loft([[0.165, 0.102, 0.122, -0.016], [0.21, 0.095, 0.114, -0.018], [0.25, 0.068, 0.082, -0.022], [0.274, 0.002, 0.002, -0.024]], { rows: 24, seg: 70, fold: (q) => 0.0035 * Math.sin(q * 24) }), white);
  const strands = Array.from({ length: 13 }, (_, i) => { const a = 0.9 + (i / 12) * 4.5; const o = pivot(head, 0, 0.14, -0.02); const l = 0.75 + (i % 4) * 0.12; put(o, taperTube([v3(Math.sin(a) * 0.08, 0.06, Math.cos(a) * 0.09), v3(Math.sin(a) * 0.115, -0.08, Math.cos(a) * 0.12), v3(Math.sin(a) * 0.17, -0.34, Math.cos(a) * 0.17 - 0.03), v3(Math.sin(a) * 0.24, -l, Math.cos(a) * 0.22 - 0.07)], (k) => 0.036 * (1 - k * 0.86), 32, 8), white); return o; });
  // Sáu mắt phụ xếp trên trán và gò má
  const extra = [[0.022, 0.142, 0.094, 0.0095], [0.047, 0.132, 0.083, 0.0082], [0.063, 0.112, 0.066, 0.007]].flatMap(([x, y, z, r]) => [-1, 1].map((s) => put(face.group, new THREE.SphereGeometry(r!, 14, 10), gem, s * x!, y!, z!, false)));
  // Dây tơ treo lúc thả mình xuống
  const line = put(object, new THREE.CylinderGeometry(0.008, 0.008, 6, 6), silk, 0, 4, 0, false); line.visible = false;
  // Quầng hồn cô thợ trong sợi dây
  const mats = [chitin, skin, white, smock, trim, gem, silk, ...face.materials];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = ''; let gait = 0; let sink = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const bound = mode === 'troi' || mode === 'hon'; const hang = mode === 'nhay';
      gait += dt * (speed > 0.1 ? 11 : 0); sink = approach(sink, bound ? 1 : mood.open ? 0.5 : 0, dt * 5);
      root.position.y = 0.62 - sink * 0.26 + Math.sin(t * 2) * 0.015 + (hang ? 0.15 : 0) - w * 0.05;
      root.rotation.z = bound ? Math.sin(t * (mode === 'hon' ? 1 : 13)) * 0.05 : 0;
      for (const l of legs) {
        const ph = gait + l.n * 1.571 + (l.s > 0 ? 0 : Math.PI); const lift = speed > 0.1 ? Math.max(0, Math.sin(ph)) * 0.32 : 0; const raise = !bound && w > 0 && l.n === 0 ? w : 0;
        l.o.rotation.y = l.yaw + (speed > 0.1 ? Math.cos(ph) * 0.2 * -l.s : 0) - raise * l.s * 0.35;
        l.a.rotation.x = approach(l.a.rotation.x, -lift - raise * 0.85 + sink * 0.45 + (bound ? 0.12 * Math.sin(t * 15 + l.n * 2) : 0) + 0.03 * Math.sin(t * 2.4 + l.n), dt * 18);
        l.c.rotation.x = approach(l.c.rotation.x, raise * 0.5 + (bound ? 0.95 : sink * 0.4) + (hang ? 0.9 : 0), dt * 14);
      }
      torso.rotation.x = approach(torso.rotation.x, bound ? 0.5 : mood.open ? 0.4 : 0.08 - w * 0.3, dt * 8); torso.rotation.y = Math.sin(t * 0.9) * 0.1;
      head.rotation.x = bound ? 0.25 : -0.05 - w * 0.12; head.rotation.z = Math.sin(t * 0.7) * 0.13;
      for (const [k, s] of [[armL, 1], [armR, -1]] as const) { k.a.rotation.x = approach(k.a.rotation.x, bound ? -0.4 : -0.55 - w * 1.3, dt * 9); k.b.rotation.x = approach(k.b.rotation.x, bound ? -1.2 : -0.9 + w * 0.6, dt * 9); k.a.rotation.z = s * (bound ? 0.02 : 0.2 + w * 0.25); }
      strands.forEach((q, i) => { q.rotation.z = Math.sin(t * 1.4 + i) * 0.05; q.rotation.x = Math.cos(t * 1.1 + i * 1.7) * 0.05 - w * 0.12; });
      belly.rotation.x = Math.sin(t * 1.8) * 0.05 - w * 0.22; belly.scale.setScalar(1 + 0.02 * Math.sin(t * 2.6));
      line.visible = hang; line.position.y = 4.1;
      extra.forEach((e, i) => { e.scale.y = Math.sin(t * 1.7 + i * 1.3) > 0.96 ? 0.15 : 1; });
      gem.emissive.setHex(mode === 'hon' ? 0x80c8ff : mood.angry ? 0xff6a10 : 0xff2a20); gem.emissiveIntensity = 1.5 + w * 1.8;
      white.emissive.setHex(mode === 'hon' ? 0x5a7890 : 0x24221e); chitin.emissive.setHex(0x060304).lerp(FLASH, hit * 0.35); smock.emissive.copy(BLACK).lerp(FLASH, hit * 0.25);
      face.blink(Math.sin(t * 0.8) > 0.985 ? 1 : 0);
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Da cóc vàng: mụn tròn nổi trên nền vàng nâu. */
const toadSkin = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => {
  g.fillStyle = '#b8842a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 620; i++) { const x = rnd() * w; const y = rnd() * h; const r = 3 + rnd() * 13; const c = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r); c.addColorStop(0, i % 3 ? '#ecc460' : '#8a5a18'); c.addColorStop(0.7, '#a87424'); c.addColorStop(1, 'rgba(70,40,8,.5)'); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
});

/** Kim Thiềm: cóc vàng to bằng con bê, hai chân trước một chân sau, miệng ngậm đồng tiền. Mặt hướng +z. */
export function createGoldenToad(): Ghost {
  const object = new THREE.Group(); object.name = 'kim-thiem';
  const map = toadSkin();
  const hide = std(map ? 0xffffff : 0xb8842a, 0.42, { metalness: 0.45, emissive: 0x2a1602, ...(map ? { map } : {}) });
  const pale = std(0xe0c078, 0.5, { metalness: 0.25, emissive: 0x201404 });
  const wart = std(0xf0c050, 0.3, { metalness: 0.6, emissive: 0x4a2c04 });
  const gum = std(0xa83a3c, 0.3, { emissive: 0x30080a });
  const eye = std(0x2a1000, 0.12, { emissive: 0xff8a10, emissiveIntensity: 1.7 });
  const pupil = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const gold = std(0xe8b83c, 0.22, { metalness: 0.85, emissive: 0x6a4004, emissiveIntensity: 0.8 });
  const root = pivot(object, 0, 0.5);
  const body = pivot(root, 0, 0);
  { const g = loft([[-0.72, 0.08, 0.07], [-0.58, 0.32, 0.25], [-0.25, 0.54, 0.4], [0.12, 0.58, 0.43], [0.42, 0.45, 0.33], [0.56, 0.3, 0.22], [0.6, 0.05, 0.05]], { rows: 60, seg: 64, fold: (q, y) => 0.012 * Math.sin(q * 8 + y * 17) + 0.008 * Math.sin(q * 15 - y * 28) }); g.rotateX(Math.PI / 2 - 0.36); g.translate(0, 0.12, 0); put(body, g, hide); }
  const sac = put(body, new THREE.SphereGeometry(0.3, 36, 26), pale, 0, 0.06, 0.4); sac.scale.set(1.15, 0.72, 0.62);
  put(body, merged(Array.from({ length: 34 }, (_, i) => { const a = -1.15 + ((i * 0.618) % 1) * 2.3; const k = -0.5 + (i / 33) * 0.72; const w = 0.55 * Math.sqrt(Math.max(0.1, 1 - (k / 0.78) ** 2)); const r = 0.024 + (i % 4) * 0.011; const g = new THREE.SphereGeometry(r, 12, 9); g.translate(Math.sin(a) * w * 0.98, 0.16 + Math.cos(a) * w * 0.7 + k * 0.3, k); return g; })), wart);
  // Đầu: hàm trên, hàm dưới, mắt lồi
  const head = pivot(body, 0, 0.27, 0.48);
  { const g = loft([[-0.2, 0.36, 0.2], [0, 0.4, 0.2], [0.2, 0.34, 0.15], [0.32, 0.2, 0.08], [0.36, 0.02, 0.02]], { rows: 40, seg: 50, fold: (q, y) => 0.006 * Math.sin(q * 11 + y * 26) }); g.rotateX(Math.PI / 2); put(head, g, hide, 0, 0.1, 0); }
  const jaw = pivot(head, 0, 0.0, -0.1);
  { const g = loft([[-0.05, 0.36, 0.09], [0.15, 0.38, 0.1], [0.34, 0.29, 0.07], [0.43, 0.13, 0.04], [0.45, 0.01, 0.01]], { rows: 34, seg: 46 }); g.rotateX(Math.PI / 2); put(jaw, g, pale, 0, -0.05, 0); const q = new THREE.CircleGeometry(0.3, 40); q.rotateX(-Math.PI / 2); q.scale(1.05, 1, 1.05); put(jaw, q, gum, 0, 0.03, 0.12, false); }
  put(head, taperTube([v3(-0.37, 0.0, -0.02), v3(-0.28, 0.0, 0.2), v3(0, 0.03, 0.35), v3(0.28, 0.0, 0.2), v3(0.37, 0.0, -0.02)], () => 0.016, 50, 8), wart);
  const eyes = [-1, 1].map((s) => { const o = pivot(head, s * 0.24, 0.27, 0.04); put(o, new THREE.SphereGeometry(0.105, 26, 20), hide).scale.set(1, 0.95, 1); const e = put(o, new THREE.SphereGeometry(0.088, 26, 20), eye, s * 0.028, 0.012, 0.036, false); const p = put(o, new THREE.SphereGeometry(0.05, 18, 14), pupil, s * 0.056, 0.014, 0.082, false); p.scale.set(1, 0.36, 0.62); p.rotation.y = s * 0.55; const lid = put(o, new THREE.SphereGeometry(0.108, 24, 12, 0, 6.283, 0, 1.15), hide, s * 0.01, 0.004, 0.016); return { e, p, lid }; });
  // Đồng tiền ngậm miệng
  const coin = pivot(head, 0, -0.02, 0.36); { const g = new THREE.TorusGeometry(0.09, 0.032, 10, 40); g.scale(1, 1, 0.45); put(coin, g, gold); for (const r of [0, 1.571, 3.1416, 4.712]) { const q = new THREE.BoxGeometry(0.075, 0.012, 0.022); q.translate(0, 0.036, 0); q.rotateZ(r); put(coin, q, gold); } }
  const tongue = put(head, taperTube([v3(0, 0, 0), v3(0, 0.02, 0.33), v3(0, -0.02, 0.66), v3(0, 0, 1)], (k) => 0.045 + 0.05 * Math.max(0, k - 0.86) * 7, 44, 12), gum, 0, 0.02, 0.12); tongue.visible = false;
  // Chân trước, và một chân sau to ở giữa
  const toe = (o: THREE.Object3D, k: number) => put(o, merged([-0.62, 0, 0.62].map((a) => { const g = new THREE.SphereGeometry(0.06, 14, 10); g.scale(0.62, 0.42, 1.9); g.translate(0, 0, 0.1); g.rotateY(a); return g; })), hide, 0, 0.015, 0).scale.setScalar(k);
  const fore = [-1, 1].map((s) => { const o = pivot(root, s * 0.44, 0.04, 0.3); put(o, taperTube([v3(0, 0.06, 0), v3(s * 0.2, -0.04, 0.02), v3(s * 0.17, -0.27, 0.12), v3(s * 0.13, -0.49, 0.14)], (k) => 0.125 * (1 - k * 0.42), 34, 16), hide); toe(pivot(o, s * 0.13, -0.5, 0.14), 1.1); return o; });
  const hind = pivot(root, 0, 0.02, -0.55); put(hind, taperTube([v3(0, 0.12, 0.12), v3(0, 0.16, -0.2), v3(0, -0.05, -0.42), v3(0, -0.28, -0.22), v3(0, -0.46, -0.3)], (k) => 0.2 * (1 - k * 0.55), 44, 18), hide); toe(pivot(hind, 0, -0.485, -0.3), 1.45);
  const mats = [hide, pale, wart, gum, eye, gold];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = ''; let puff = 0; let lick = 0; let hop = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { if (m === 'liem' && mode !== m) lick = 1; mode = m; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const lane = mode === 'luoi'; const jump = mode === 'nhay'; const croak = mode === 'keu1' || mode === 'keu2'; const calm = mode === 'ngoi' || croak;
      lick = Math.max(0, lick - dt * 3.2);
      hop += dt * (speed > 0.1 ? 5.4 : 0); const up = speed > 0.1 ? Math.max(0, Math.sin(hop)) * 0.2 : 0;
      root.position.y = approach(root.position.y, 0.5 + up - (jump ? 0 : w * 0.11) - (mood.open ? 0.13 : 0), dt * 14);
      body.rotation.x = approach(body.rotation.x, jump ? -0.35 : mood.open ? 0.12 : -w * 0.17 - up * 0.6, dt * 9);
      puff = approach(puff, croak ? 0.5 + 0.5 * Math.abs(Math.sin(t * (mode === 'keu2' ? 8 : 4))) : w * 0.75 + 0.12 * (1 + Math.sin(t * 2.6)), dt * 12);
      sac.scale.set(1.15 + puff * 0.32, 0.72 + puff * 0.42, 0.62 + puff * 0.55);
      jaw.rotation.x = approach(jaw.rotation.x, lane ? 0.2 + w * 0.32 : lick > 0 ? 0.55 : croak ? 0.16 : mood.open ? 0.22 : 0.03, dt * 16);
      tongue.visible = lick > 0; tongue.scale.z = 0.1 + Math.sin(Math.min(1, lick) * Math.PI) * 7.8; coin.visible = lick <= 0 && !lane;
      fore.forEach((l, i) => { l.rotation.x = approach(l.rotation.x, jump ? -0.8 : -up * 1.6 + (w && !lane && i === 0 ? -w * 0.6 : 0), dt * 12); });
      hind.rotation.x = approach(hind.rotation.x, jump ? 0.75 : up * 1.8, dt * 12);
      for (const e of eyes) { const shut = Math.sin(t * 0.8) > 0.985 || !!mood.open; e.lid.rotation.x = approach(e.lid.rotation.x, shut ? 1.15 : mood.angry ? 0.35 : -0.1, dt * 18); }
      head.rotation.y = calm ? Math.sin(t * 0.7) * 0.1 : 0; coin.rotation.y = Math.sin(t * 1.4) * 0.3;
      eye.emissive.setHex(mood.angry ? 0xff3a08 : 0xff8a10); eye.emissiveIntensity = 1.5 + w * 1.6; gold.emissiveIntensity = mode === 'keu2' ? 2.2 : 0.8;
      hide.emissive.setHex(0x2a1602).lerp(FLASH, hit * 0.35);
      fade(mats, presence); pupil.opacity = presence; pupil.transparent = presence < 0.995;
    },
    dispose: () => disposeTree(object),
  };
}

/** Người mọc đầy móng tay: áo tang rách, da xám, từng mảng móng xếp như vảy trên vai, tay, gáy; tay dài móng quặp. Mặt hướng +z. */
export function createNailMan(): Ghost {
  const object = new THREE.Group(); object.name = 'mong-tay-quy';
  const skin = std(0x8c8478, 0.55, { emissive: 0x080604 });
  const nail = std(0xd8c49c, 0.28, { emissive: 0x181006, side: THREE.DoubleSide });
  const suit = fabric(0x24242a, { side: THREE.DoubleSide }); const shirt = fabric(0xa8a294, { side: THREE.DoubleSide });
  const face = createHead('luc-phi', 'gia'); face.materials[0]!.color.setRGB(0.66, 0.6, 0.54);
  const eyeMat = std(0xe8e0c8, 0.2, { emissive: 0xffc070, emissiveIntensity: 1.1 });
  const body = pivot(object, 0, 0); const torso = pivot(body, 0, 0.92);
  put(torso, loft([[-0.4, 0.235, 0.18], [-0.28, 0.222, 0.165], [-0.1, 0.19, 0.138], [0.05, 0.168, 0.118], [0.2, 0.182, 0.124], [0.34, 0.2, 0.126], [0.44, 0.186, 0.098], [0.475, 0.13, 0.08], [0.5, 0.075, 0.066]], { rows: 60, seg: 64, square: 2.3, from: 0.2, to: 6.083, fold: (q, y) => 0.006 * Math.sin(q * 7 + y * 14) + 0.012 * Math.sin(q * 13) * Math.max(0, -y - 0.1) }), suit);
  put(torso, loft([[-0.16, 0.175, 0.122], [0.05, 0.158, 0.108], [0.3, 0.182, 0.116], [0.44, 0.15, 0.086], [0.49, 0.068, 0.062], [0.52, 0.06, 0.06]], { rows: 36, seg: 50, square: 2.3 }), shirt);
  const legL = leg(body, suit, 1); const legR = leg(body, suit, -1);
  for (const l of [legL, legR]) put(l.tip, new THREE.SphereGeometry(0.05, 18, 12), skin, 0, -0.03, 0.05).scale.set(0.9, 0.6, 2.2);
  const armL = arm(torso, skin, 1, 0.92); const armR = arm(torso, skin, -1, 0.92);
  for (const a of [armL, armR]) { a.b.scale.y = 1.22; put(a.a, loft([[-0.12, 0.066, 0.068], [0, 0.066, 0.072], [0.05, 0.02, 0.024]], { rows: 14, seg: 28, fold: (q, y) => 0.006 * Math.sin(q * 9 + y * 40) }), suit); }
  hand(armL.tip, skin, 1, 0.42, 1.22, 0.17); hand(armR.tip, skin, -1, 0.42, 1.22, 0.17);
  // Một chiếc móng: mảnh cong, xếp lớp chĩa xuống
  const chip = (s: number) => { const g = new THREE.SphereGeometry(0.02 * s, 9, 6, -0.95, 1.9, 0.5, 1.5); g.scale(1, 1.7, 0.75); g.translate(0, -0.012 * s, -0.012 * s); g.rotateX(-0.42); return g; };
  const plate = (parent: THREE.Object3D, n: number, place: (i: number) => { p: THREE.Vector3; yaw: number; tilt?: number; s?: number }) => put(parent, merged(Array.from({ length: n }, (_, i) => { const q = place(i); const g = chip(q.s ?? 1); g.rotateX(q.tilt ?? 0); g.rotateY(q.yaw); g.translate(q.p.x, q.p.y, q.p.z); return g; })), nail);
  const plates = [
    ...[armL, armR].flatMap((a) => [
      plate(a.a, 46, (i) => { const r = Math.floor(i / 8); const q = (i % 8) * 0.785 + (r % 2) * 0.39; return { p: v3(Math.sin(q) * 0.053, -0.1 - r * 0.03, Math.cos(q) * 0.055), yaw: q, s: 1.05 }; }),
      plate(a.b, 48, (i) => { const r = Math.floor(i / 8); const q = (i % 8) * 0.785 + (r % 2) * 0.39; return { p: v3(Math.sin(q) * 0.045, -0.03 - r * 0.031, Math.cos(q) * 0.045), yaw: q }; }),
    ]),
    ...[-1, 1].map((s) => plate(torso, 34, (i) => { const r = Math.floor(i / 7); const k = (i % 7) / 6; return { p: v3(s * (0.08 + k * 0.125), 0.485 - k * 0.055 - r * 0.004, -0.075 + r * 0.032), yaw: s * 1.1, tilt: -0.5, s: 1.25 }; })),
    plate(torso, 40, (i) => { const r = Math.floor(i / 8); const q = Math.PI + ((i % 8) - 3.5) * 0.2 + (r % 2) * 0.1; return { p: v3(Math.sin(q) * 0.2, 0.42 - r * 0.045, Math.cos(q) * 0.128), yaw: q, s: 1.5 }; }),
  ];
  const head = pivot(torso, 0, 0.56, 0.006); head.scale.set(0.93, 1.03, 0.95); head.add(face.group);
  // Móng lan từ cổ lên má, thái dương; hai mắt sáng đục
  plates.push(plate(head, 44, (i) => { const s = i % 2 ? 1 : -1; const r = Math.floor(i / 2); const q = s * (1.02 + (r % 4) * 0.2); return { p: v3(Math.sin(q) * 0.079, 0.075 - Math.floor(r / 4) * 0.022, Math.cos(q) * 0.094 - 0.004), yaw: q, s: 0.72 }; }), plate(torso, 26, (i) => { const r = Math.floor(i / 13); const q = (i % 13) * 0.483 + r * 0.24; return { p: v3(Math.sin(q) * 0.058, 0.555 - r * 0.024, Math.cos(q) * 0.058), yaw: q, s: 0.8 }; }));
  for (const e of face.eyes) put(face.group, new THREE.SphereGeometry(0.0118, 14, 10), eyeMat, e.x, e.y, e.z - 0.003, false).scale.set(1.2, 0.62, 0.8);
  const mats = [skin, nail, suit, shirt, eyeMat, ...face.materials];
  let t = 0; let step = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = '';
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); step += dt * speed * 3.1; hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const dig = mode === 'cam'; const itch = mode === 'gai'; const stuck = dig || !!mood.open;
      const s = Math.sin(step) * Math.min(0.6, speed * 0.24);
      legL.a.rotation.x = approach(legL.a.rotation.x, stuck ? -1.15 : s, dt * 10); legR.a.rotation.x = approach(legR.a.rotation.x, stuck ? 0.25 : -s, dt * 10);
      legL.b.rotation.x = approach(legL.b.rotation.x, stuck ? 1.5 : 0.3 + Math.max(0, -s), dt * 10); legR.b.rotation.x = approach(legR.b.rotation.x, stuck ? 1.25 : 0.3 + Math.max(0, s), dt * 10);
      body.position.y = approach(body.position.y, stuck ? -0.3 : -0.03, dt * 9);
      torso.rotation.x = approach(torso.rotation.x, stuck ? 0.95 : itch ? 0.4 : 0.3 - w * 0.4, dt * 9); torso.rotation.z = Math.sin(t * 1.1) * 0.05;
      for (const [a, k] of [[armL, 1], [armR, -1]] as const) {
        const scr = Math.sin(t * 22 + k);
        a.a.rotation.x = approach(a.a.rotation.x, stuck ? -1.35 : itch ? -1.15 + scr * 0.12 : -0.3 - w * (k < 0 ? 2.2 : 1.5) + s * k * 0.6, dt * 13);
        a.b.rotation.x = approach(a.b.rotation.x, stuck ? -0.1 : itch ? -1.95 + scr * 0.25 : -0.55 + w * 0.2, dt * 13);
        a.a.rotation.z = k * (stuck ? 0.05 : 0.16 + w * 0.2);
      }
      head.rotation.x = stuck ? -0.55 : -0.2 - w * 0.1; head.rotation.z = Math.sin(t * 0.8) * 0.16 + (Math.sin(t * 3.7) > 0.96 ? 0.2 : 0);
      const rise = 1 + 0.015 * Math.sin(t * 5) + w * 0.05; for (const p of plates) p.scale.set(rise, 1, rise);
      nail.emissive.setHex(mood.angry ? 0x4a1608 : 0x181006).lerp(FLASH, hit * 0.35); skin.emissive.setHex(0x080604).lerp(FLASH, hit * 0.35);
      eyeMat.emissiveIntensity = 0.9 + w * 1.5; face.blink(0);
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}
