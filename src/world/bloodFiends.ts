import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Ghost } from './actors';
import { taperTube, v3 } from './animals';
import { arm, fabric, footwear, hand, leg, loft, pivot } from './body';
import { createHead } from './head';
import { redShoe } from './hoangMieu';
import { disposeTree } from './kit';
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
function fade(mats: THREE.Material[], presence: number, full = 1): void {
  const solid = presence * full > 0.995;
  for (const m of mats) { m.opacity = presence * full; if (m.transparent === solid) { m.transparent = !solid; m.needsUpdate = true; } }
}
const merged = (list: THREE.BufferGeometry[]) => { const g = mergeGeometries(list); list.forEach((x) => x.dispose()); return g; };

/** Huyết Nhục Linh Chi: quán chủ mặt trẻ mắt già, dưới vạt áo không có chân mà là rễ đỏ, vai và lưng mọc tai nấm thịt. */
export function createFleshAbbot(): Ghost {
  const object = new THREE.Group();
  object.name = 'linh-chi';
  const body = pivot(object, 0, 0.1);
  body.scale.set(1.06, 1.1, 1.06);
  const robe = fabric(0x6d8684, { side: THREE.DoubleSide });
  const trim = fabric(0x2c484c, { side: THREE.DoubleSide });
  const meat = std(0x6e1a16, 0.32, { emissive: 0x4a0606, emissiveIntensity: 0.4 });
  const pale = std(0x9a564a, 0.38, { emissive: 0x300808, emissiveIntensity: 0.4 });
  const skin = std(0xd8b0a0, 0.5);
  const ink = std(0x120e0e, 0.45);
  const eye = std(0x1c0404, 0.15, { emissive: 0xff2412, emissiveIntensity: 1.3 });
  const heart = std(0xe02018, 0.2, { emissive: 0xff1c10, emissiveIntensity: 1.6 });
  const rag = (q: number, y: number) => 0.012 * Math.sin(q * 9 + y * 5) + (y < 0.45 ? 0.05 * Math.sin(q * 15 + 1) * (0.45 - y) : 0);
  // Áo đạo bào hở ngực, chỗ hở là thịt đỏ và quả tim
  put(body, loft([[0.22, 0.34, 0.31, -0.02], [0.5, 0.27, 0.235, -0.01], [0.86, 0.19, 0.15, 0], [1.02, 0.172, 0.132, 0], [1.22, 0.2, 0.136, 0], [1.36, 0.205, 0.114, -0.008], [1.44, 0.12, 0.085, -0.012], [1.48, 0.075, 0.07, -0.012]], { rows: 80, seg: 100, from: 0.3, to: Math.PI * 2 - 0.3, fold: rag }), robe);
  put(body, loft([[0.92, 0.182, 0.142, 0], [0.98, 0.18, 0.14, 0], [1.03, 0.178, 0.138, 0]], { rows: 8, seg: 60 }), trim);
  put(body, loft([[0.2, 0.2, 0.18, 0], [0.6, 0.17, 0.15, 0], [0.95, 0.14, 0.11, 0], [1.2, 0.155, 0.112, 0], [1.38, 0.12, 0.08, -0.01], [1.46, 0.05, 0.05, -0.01], [1.53, 0.046, 0.048, -0.006]], { rows: 60, seg: 60, fold: (q, y) => 0.01 * Math.sin(q * 7 + y * 21) + 0.006 * Math.sin(q * 13 - y * 34) }), meat);
  const pump = put(body, new THREE.SphereGeometry(0.058, 26, 18), heart, 0.022, 1.2, 0.106, false);
  put(body, merged(Array.from({ length: 6 }, (_, i) => { const a = i * 1.047 + 0.3; return taperTube([v3(0.022, 1.2, 0.12), v3(0.022 + Math.cos(a) * 0.055, 1.2 + Math.sin(a) * 0.07, 0.126), v3(0.022 + Math.cos(a + 0.2) * 0.1, 1.2 + Math.sin(a + 0.2) * 0.15, 0.096)], (k) => 0.009 * (1 - k * 0.7), 14, 6); })), pale);
  // Tai nấm mọc thành bậc trên vai và lưng
  const cap = (r: number) => { const g = loft([[0, r * 0.45, r * 0.4], [r * 0.12, r * 0.96, r * 0.8], [r * 0.2, r, r * 0.84], [r * 0.32, r * 0.5, r * 0.42], [r * 0.34, 0.002, 0.002]], { rows: 18, seg: 46, fold: (q, y) => r * (0.05 * Math.sin(q * 5) + 0.02 * Math.sin(q * 19 + y * 60)) }); return g; };
  const shelf = (list: [number, number, number, number, number, number][], m: THREE.Material) => put(body, merged(list.map(([x, y, z, r, rx, rz]) => { const g = cap(r); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return g; })), m);
  shelf([[-0.2, 1.34, -0.03, 0.15, -0.1, 0.5], [-0.27, 1.24, -0.05, 0.11, 0, 0.75], [0.05, 1.3, -0.15, 0.17, -0.8, 0], [-0.1, 1.06, -0.16, 0.13, -0.9, 0.1], [0.14, 0.9, -0.17, 0.11, -0.9, -0.2]], meat);
  shelf([[-0.17, 1.42, -0.06, 0.1, -0.2, 0.3], [0.0, 1.17, -0.17, 0.14, -0.85, 0.1], [0.18, 1.38, -0.06, 0.09, -0.2, -0.5]], pale);
  // Rễ thay cho chân
  const roots = Array.from({ length: 9 }, (_, i) => {
    const p = pivot(body, 0, 0.34); p.rotation.y = (i / 9) * 6.283 + 0.2; const r = 0.42 + (i % 3) * 0.14;
    put(p, taperTube([v3(0, 0.1, 0.05), v3(0.02, -0.12, 0.2), v3(-0.03, -0.38, r * 0.8), v3(0.05, -0.41, r), v3(0.0, -0.42, r + 0.2)], (k) => 0.062 * (1 - k * 0.88), 34, 10), i % 3 ? meat : pale); return p;
  });
  const neck = pivot(body, 0, 1.515, 0.004);
  const face = createHead('luc-phi');
  neck.scale.set(0.9, 1.02, 0.95); neck.add(face.group);
  face.materials[0]!.color.setRGB(1.24, 1.02, 0.98);
  for (const e of face.eyes) { put(face.group, new THREE.SphereGeometry(0.0121, 14, 10), eye, e.x, e.y, e.z - 0.0035, false).scale.set(1.2, 0.72, 0.8); }
  // Búi tóc đạo sĩ
  put(neck, new THREE.SphereGeometry(0.036, 18, 14), ink, 0, 0.29, -0.035).scale.set(1, 1.1, 1);
  { const p = put(neck, new THREE.CylinderGeometry(0.004, 0.004, 0.16, 8), pale, 0, 0.29, -0.035); p.rotation.z = Math.PI / 2 - 0.12; }
  // Mạch đỏ bò từ cổ lên má
  put(neck, merged([-1, 1].flatMap((s) => [0, 1, 2].map((i) => taperTube([v3(s * 0.045, -0.02, 0.03), v3(s * (0.06 + i * 0.003), 0.03 + i * 0.01, 0.055 - i * 0.012), v3(s * (0.066 - i * 0.004), 0.075 + i * 0.016, 0.06 - i * 0.014)], (k) => 0.0035 * (1 - k * 0.7), 16, 5)))), heart, 0, 0, 0, false);

  const arms = [1, -1].map((s) => {
    const a = arm(body, meat, s, 0.72, 0.185); a.a.position.y = 1.31;
    hand(a.tip, s > 0 ? skin : meat, s, 0.2, 1.1, s > 0 ? 0 : 0.05);
    put(a.a, loft([[-0.31, 0.072, 0.082], [-0.12, 0.07, 0.076], [0, 0.076, 0.08], [0.045, 0.054, 0.054], [0.065, 0.004, 0.004]], { rows: 26, seg: 36, fold: (q, y) => 0.005 * Math.sin(q * 5 + y * 28) }), robe);
    put(a.b, loft([[-0.3, 0.13, 0.2, -0.05], [-0.18, 0.11, 0.15, -0.025], [-0.05, 0.078, 0.09, 0], [0.03, 0.062, 0.068, 0]], { rows: 30, seg: 54, fold: (q, y) => 0.01 * Math.sin(q * 7 + y * 20) }), robe);
    // Rễ thòng ra khỏi ống tay
    const w = pivot(a.b, 0, -0.24);
    put(w, merged(Array.from({ length: 4 }, (_, i) => { const x = (i - 1.5) * 0.045; return taperTube([v3(x, 0.05, 0), v3(x * 1.5, -0.14, 0.03), v3(x * 1.2 + 0.03, -0.32, -0.02), v3(x * 2.2, -0.52, 0.05)], (k) => 0.017 * (1 - k * 0.85), 24, 7); })), meat);
    return { ...a, w };
  });
  const map = tex.glow();
  const mistMat = new THREE.SpriteMaterial({ color: 0x9a0c0c, transparent: true, opacity: 0, depthWrite: false, ...(map ? { map } : {}) });
  const mist = Array.from({ length: 5 }, (_, i) => { const s = new THREE.Sprite(mistMat); s.scale.setScalar(1.7); s.position.set(Math.cos(i * 1.26) * 0.5, 0.8 + (i % 3) * 0.4, Math.sin(i * 1.26) * 0.5); object.add(s); return s; });
  const mats = [robe, trim, meat, pale, skin, ink, eye, heart, ...face.materials];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = '';
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    animate(dt) {
      t += dt * (mood.stunned ? 0.06 : 1);
      hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const mend = mode === 'lanh';
      const beat = Math.max(0, Math.sin(t * (mend ? 9 : 5))) ** 4;
      body.position.y = approach(body.position.y, 0.1 + 0.02 * Math.sin(t * 1.5) - (mood.open ? 0.14 : 0), dt * 8);
      body.rotation.x = approach(body.rotation.x, mood.open ? 0.32 : w * -0.12 + 0.03, dt * 7);
      roots.forEach((r, i) => { r.rotation.x = Math.sin(t * 2.6 + i * 1.7) * 0.09; r.scale.setScalar(1 + 0.07 * Math.sin(t * 3 + i * 2) + w * 0.14); });
      neck.rotation.set(-w * 0.2, Math.sin(t * 0.7) * 0.13, Math.sin(t * 0.9) * 0.08 + (Math.sin(t * 4.7) > 0.98 ? 0.3 : 0));
      pump.scale.setScalar(1 + beat * 0.3);
      arms.forEach((a, i) => {
        const s = i ? -1 : 1;
        a.a.rotation.x = approach(a.a.rotation.x, mood.open ? -0.2 : -0.35 - w * 1.5 * (i ? 1 : 0.75) + Math.sin(t * 1.4 + i * 2) * 0.05, dt * 12);
        a.a.rotation.z = approach(a.a.rotation.z, s * (0.16 + w * 0.32), dt * 9);
        a.b.rotation.x = approach(a.b.rotation.x, -0.75 + w * 0.65, dt * 11);
        a.w.rotation.x = Math.sin(t * 2.4 + i) * 0.2; a.w.scale.y = 1 + w * 0.7 + 0.08 * Math.sin(t * 3 + i);
      });
      heart.emissiveIntensity = 0.7 + beat * 1.3 + (mend ? 1.5 : 0);
      meat.emissive.setHex(mood.angry ? 0x7a0c06 : 0x4a0606).lerp(FLASH, hit * 0.4); meat.emissiveIntensity = 0.32 + beat * 0.3 + (mend ? 0.9 : 0);
      robe.emissive.setHex(0x000000).lerp(FLASH, hit * 0.3);
      eye.emissiveIntensity = 1.2 + w * 2.6;
      mistMat.opacity = presence * (0.03 + w * 0.3); mist.forEach((m, i) => { m.scale.setScalar(1.3 + w * 1.1 + 0.1 * Math.sin(t + i)); });
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Hồn Giày Uyên Ương: áo múa đỏ trong mờ, không thấy mặt, chỉ có đôi giày thêu là thật. */
export function createShoeDancer(): Ghost {
  const object = new THREE.Group();
  object.name = 'uyen-uong';
  const body = pivot(object, 0, 0.12);
  const silk = std(0x86100e, 0.75, { side: THREE.DoubleSide, emissive: 0x5a0806, emissiveIntensity: 0.22 });
  const gauze = std(0xb8443a, 0.8, { side: THREE.DoubleSide, emissive: 0x6a100a, emissiveIntensity: 0.22 });
  const shadow = std(0x3a4446, 0.9, { side: THREE.DoubleSide, emissive: 0x14302c, emissiveIntensity: 0.8 });
  const gold = std(0xc08a34, 0.4, { metalness: 0.5, emissive: 0x3a2408, emissiveIntensity: 0.5 });
  const skin = std(0xb0a8a0, 0.55, { emissive: 0x201c1c });
  const hairMat = std(0x0d090b, 0.45);
  const swirl = (q: number, y: number) => 0.02 * Math.sin(q * 11 + y * 7) * (1.1 - y) * 1.6 + (y < 0.4 ? 0.09 * Math.sin(q * 7 + y * 5) * (0.4 - y) * 2 : 0);
  // Váy múa nhiều lớp, hở gấu cho thấy giày
  const skirt = put(body, loft([[0.16, 0.44, 0.42, 0], [0.4, 0.33, 0.31, 0], [0.75, 0.19, 0.165, 0], [0.98, 0.128, 0.098, 0], [1.02, 0.126, 0.096, 0]], { rows: 70, seg: 120, fold: swirl }), silk);
  const veil = put(body, loft([[0.3, 0.47, 0.45, 0], [0.6, 0.29, 0.27, 0], [0.98, 0.136, 0.106, 0]], { rows: 50, seg: 100, fold: (q, y) => swirl(q * 1 + 1, y) * 1.2 }), gauze);
  put(body, loft([[0.96, 0.138, 0.106, 0], [1.0, 0.13, 0.1, 0], [1.16, 0.148, 0.116, 0.008], [1.28, 0.162, 0.108, 0.002], [1.36, 0.15, 0.086, -0.008], [1.42, 0.08, 0.066, -0.012], [1.47, 0.05, 0.052, -0.01]], { rows: 50, seg: 60, fold: (q, y) => 0.003 * Math.sin(q * 6 + y * 26) }), silk);
  put(body, loft([[0.97, 0.143, 0.111, 0], [1.0, 0.144, 0.112, 0], [1.03, 0.139, 0.107, 0]], { rows: 6, seg: 50 }), gold);
  const neck = pivot(body, 0, 1.49, 0.004);
  put(neck, loft([[-0.05, 0.036, 0.037, 0], [0.04, 0.035, 0.037, 0], [0.07, 0.05, 0.055, 0.006], [0.14, 0.069, 0.08, 0.004], [0.2, 0.072, 0.086, 0], [0.25, 0.05, 0.062, -0.006], [0.272, 0.002, 0.002, -0.008]], { rows: 30, seg: 40 }), skin);
  // Tóc đen rủ kín mặt
  const curtain = put(neck, merged(Array.from({ length: 58 }, (_, i) => { const a = (i / 58) * 6.283; const front = Math.cos(a) > 0.5; const r = 0.09; const l = front ? 0.34 + (i % 4) * 0.03 : 0.55 + (i % 5) * 0.04; return taperTube([v3(Math.sin(a) * 0.025, 0.285, Math.cos(a) * 0.03 - 0.01), v3(Math.sin(a) * r * 0.9, 0.225, Math.cos(a) * r), v3(Math.sin(a) * r * 1.05, 0.06, Math.cos(a) * r * 1.08), v3(Math.sin(a) * r * 1.2, 0.22 - l, Math.cos(a) * r * 1.15 + (front ? 0.02 : -0.03))], (k) => 0.0092 * (1 - k * 0.75), 22, 5); })), hairMat);
  put(neck, new THREE.SphereGeometry(0.05, 20, 14), hairMat, 0, 0.29, -0.05); for (let i = 0; i < 5; i++) put(neck, new THREE.SphereGeometry(0.008, 10, 8), gold, Math.cos(i * 0.75 + 0.1) * 0.056, 0.31, -0.05 + Math.sin(i * 0.75) * 0.03, false);
  const arms = [1, -1].map((s) => {
    const a = arm(body, skin, s, 0.6, 0.155); a.a.position.y = 1.3; hand(a.tip, skin, s, 0.12, 0.95, 0.02);
    put(a.a, loft([[-0.3, 0.052, 0.058], [-0.1, 0.054, 0.06], [0, 0.06, 0.066], [0.045, 0.044, 0.046], [0.06, 0.003, 0.003]], { rows: 22, seg: 32 }), silk);
    put(a.b, loft([[-0.12, 0.064, 0.075], [0.03, 0.046, 0.052]], { rows: 14, seg: 36, fold: (q, y) => 0.005 * Math.sin(q * 7 + y * 30) }), silk);
    // Tay áo nước dài quét đất
    const ribbon: THREE.Group[] = []; let at: THREE.Object3D = a.b;
    for (let i = 0; i < 9; i++) { const g = pivot(at, 0, i ? -0.13 : -0.1); const p = new THREE.CylinderGeometry(0.066 + i * 0.006, 0.072 + i * 0.006, 0.14, 18, 2, true); p.scale(0.35, 1, 1); p.translate(0, -0.065, 0); put(g, p, i > 6 ? gauze : silk); ribbon.push(g); at = g; }
    return { ...a, ribbon };
  });
  // Người thứ hai: bóng đàn ông áo sơ mi đứng sát sau lưng, hiện rõ ở pha sau
  const twin = pivot(object, 0, 0.05, -0.32);
  put(twin, merged([loft([[0.75, 0.16, 0.115, 0], [1.0, 0.165, 0.115, 0], [1.3, 0.2, 0.112, 0], [1.4, 0.13, 0.08, 0], [1.46, 0.055, 0.055, 0], [1.54, 0.052, 0.054, 0]], { rows: 40, seg: 40, fold: (q, y) => 0.004 * Math.sin(q * 5 + y * 20) }), loft([[1.52, 0.03, 0.03, 0.01], [1.57, 0.066, 0.075, 0.006], [1.68, 0.076, 0.092, 0], [1.76, 0.05, 0.065, 0], [1.78, 0.002, 0.002, 0]], { rows: 24, seg: 32 })]), shadow);
  for (const s of [1, -1]) { const l = leg(twin, shadow, s); footwear(l.tip, 0x101414, false); const a = arm(twin, shadow, s, 1, 0.185); a.a.position.y = 1.3; a.a.rotation.x = -0.45; a.b.rotation.x = -0.9; hand(a.tip, shadow, s, 0.5); }
  const shoes = [redShoe(1), redShoe(-1)].map((q, i) => { q.object.scale.setScalar(1.05); object.add(q.object); q.object.position.set(i ? -0.09 : 0.09, 0, 0); return q; });
  const mats = [silk, skin, hairMat, gold];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = ''; let pair = 0; let spin = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    animate(dt) {
      t += dt * (mood.stunned ? 0.06 : 1);
      hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const two = mode === 'doi';
      pair = approach(pair, two ? 1 : 0, dt * 2.5);
      spin += dt * (mood.stunned || mood.open ? 0 : 1.1);
      body.position.y = 0.12 + 0.03 * Math.sin(t * 1.9) - (mood.open ? 0.1 : 0);
      body.rotation.set(approach(body.rotation.x, mood.open ? 0.35 : w * -0.14, dt * 7), Math.sin(spin) * 0.35, Math.sin(t * 1.2) * 0.07);
      skirt.rotation.y = Math.sin(t * 1.1) * 0.25; veil.rotation.y = -Math.sin(t * 0.9) * 0.3; const flare = 1 + 0.06 * Math.sin(t * 2.2) + w * 0.18; skirt.scale.set(flare, 1, flare); veil.scale.set(flare, 1, flare);
      neck.rotation.set(0.12 - w * 0.35, Math.sin(t * 0.8) * 0.2, Math.sin(t * 0.65) * 0.22); curtain.rotation.x = Math.sin(t * 1.5) * 0.04;
      arms.forEach((a, i) => {
        const s = i ? -1 : 1; const lift = Math.sin(t * 1.3 + i * Math.PI) * 0.5;
        a.a.rotation.x = approach(a.a.rotation.x, mood.open ? 0.1 : -0.5 + lift * 0.5 - w * 1.2, dt * 9);
        a.a.rotation.z = approach(a.a.rotation.z, s * (0.55 + lift * 0.5 + w * 0.5), dt * 8);
        a.b.rotation.x = approach(a.b.rotation.x, -0.5 + w * 0.4, dt * 9);
        a.ribbon.forEach((g, k) => { g.rotation.x = Math.sin(t * 2.4 - k * 0.55 + i * 2) * 0.17 - (k ? 0 : a.a.rotation.x * 0.45) - w * 0.1; g.rotation.z = -s * (k ? 0.045 : 0.3) + Math.sin(t * 1.8 - k * 0.5) * 0.06; });
      });
      // Giày bước nhịp múa, chạm đất thật
      shoes.forEach((q, i) => { const p = t * 4.2 + i * Math.PI; const up = mood.stunned || mood.open ? 0 : Math.max(0, Math.sin(p)); q.object.position.set((i ? -1 : 1) * (0.1 + 0.03 * Math.cos(p)), up * 0.09 + w * (i ? 0 : 0.22), Math.cos(p) * 0.08 + w * (i ? 0 : 0.2)); q.object.rotation.x = -up * 0.35; q.glow(presence * (0.12 + w * 0.8)); q.object.visible = presence > 0.05; });
      silk.emissive.setHex(mood.angry ? 0xa01008 : 0x5a0806).lerp(FLASH, hit * 0.4); gauze.emissive.copy(silk.emissive);
      // Áo mờ dần về phía gấu, cả người luôn hơi trong
      fade(mats, presence, 0.93); fade([gauze], presence, 0.4); fade([shadow], presence, 0.1 + pair * 0.45);
      twin.visible = pair > 0.03; twin.rotation.y = Math.sin(spin + 1.2) * 0.3; twin.position.x = Math.sin(t * 0.9) * 0.12;
    },
    dispose: () => disposeTree(object),
  };
}

/** Tỉnh Sát: cột nước đen xoáy lên từ giếng, quanh nó là vòng gạch thành giếng và những cánh tay nhợt. */
export function createWellWraith(): Ghost {
  const object = new THREE.Group();
  object.name = 'tinh-sat';
  const body = pivot(object, 0, 0);
  const water = std(0x05090d, 0.05, { metalness: 0.55, emissive: 0x081a22, emissiveIntensity: 0.6, side: THREE.DoubleSide });
  const film = std(0x18303a, 0.08, { metalness: 0.4, side: THREE.DoubleSide });
  const brickMap = tex.plaster('#5e5850', '#191713');
  const brick = std(brickMap ? 0xffffff : 0x54504a, 0.95, brickMap ? { map: brickMap } : {});
  const limb = std(0x8a9a98, 0.38, { emissive: 0x0c1a1c });
  const red = std(0xa81c10, 0.5, { emissive: 0xff2410, emissiveIntensity: 1.4 });
  const pit = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const flow = (n: number, d: number) => (q: number, y: number) => d * (Math.sin(q * n + y * 5.5) + 0.5 * Math.sin(q * (n + 3) - y * 9));
  const column = put(body, loft([[0, 0.62, 0.62], [0.08, 0.5, 0.5], [0.3, 0.33, 0.33], [0.8, 0.26, 0.25], [1.2, 0.31, 0.28], [1.5, 0.33, 0.28], [1.72, 0.2, 0.18], [1.86, 0.17, 0.17], [2.05, 0.17, 0.18], [2.2, 0.09, 0.1], [2.24, 0.003, 0.003]], { rows: 130, seg: 110, fold: flow(4, 0.022) }), water);
  const skinFilm = put(body, loft([[0.02, 0.66, 0.66], [0.3, 0.37, 0.37], [0.8, 0.3, 0.29], [1.5, 0.37, 0.32], [1.75, 0.22, 0.2]], { rows: 90, seg: 90, fold: flow(3, 0.035) }), film);
  // Chỗ lẽ ra là mặt: một miệng giếng tròn sâu hoắm
  const neck = pivot(body, 0, 1.96, 0.1);
  put(neck, loft([[0, 0.1, 0.115], [0.03, 0.118, 0.133], [0.06, 0.1, 0.115]], { rows: 10, seg: 50, fold: (q) => 0.005 * Math.sin(q * 9) }), brick, 0, 0, 0.05).rotation.x = Math.PI / 2;
  put(neck, new THREE.CircleGeometry(0.108, 40), pit, 0, 0, 0.085, false).scale.y = 1.12;
  const spark = put(neck, new THREE.SphereGeometry(0.014, 14, 10), red, 0, 0, 0.09, false);
  // Vòng gạch quay quanh người
  const rings = [[0.62, 0.62, 16], [1.32, 0.56, 14], [1.02, 0.78, 11]].map(([y, r, n], k) => { const p = pivot(body, 0, y!); put(p, merged(Array.from({ length: n! }, (_, i) => { const g = new THREE.BoxGeometry(0.21, 0.095, 0.13); g.rotateZ(Math.sin(i * 3.1 + k) * 0.3); g.rotateX(Math.cos(i * 2.3) * 0.25); g.translate(0, Math.sin(i * 1.9 + k) * 0.07, r!); g.rotateY((i / n!) * 6.283); return g; })), brick); return p; });
  const rune = tex.wellRune(); const runeMat = new THREE.MeshBasicMaterial({ color: rune ? 0xffffff : 0xa02418, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, ...(rune ? { map: rune } : {}) });
  for (let i = 0; i < 5; i++) { const g = new THREE.PlaneGeometry(0.11, 0.16); g.translate(0, 0, 0.7); g.rotateY(i * 1.257); put(rings[0]!, g, runeMat, 0, 0, 0, false); }
  // Sáu cánh tay nhợt chìa ra từ nước
  const arms = Array.from({ length: 6 }, (_, i) => {
    const s = i % 2 ? -1 : 1; const row = Math.floor(i / 2); const p = pivot(body, s * (0.2 - row * 0.02), 1.48 - row * 0.34, 0.08 - row * 0.05); const a = arm(p, limb, s, 0.82 - row * 0.06, 0); a.a.position.y = 0; hand(a.tip, limb, s, 0.1, 1.15, 0.03); return { ...a, s, row };
  });
  // Vũng nước đen loang dưới chân
  const pool = put(object, new THREE.CircleGeometry(0.95, 60), water, 0, 0.012, 0, false); pool.rotation.x = -Math.PI / 2;
  const drops = Array.from({ length: 16 }, (_, i) => put(object, new THREE.SphereGeometry(0.018 + (i % 3) * 0.008, 10, 8), water, 0, 0, 0, false));
  // Vòng hút trên nền, thấy rõ lúc giếng hút
  const suckMat = new THREE.MeshBasicMaterial({ color: 0x4ab8d8, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const suck = [0, 1, 2].map(() => { const m = put(object, new THREE.RingGeometry(0.95, 1, 60), suckMat, 0, 0.05, 0, false); m.rotation.x = -Math.PI / 2; return m; });
  const mats = [water, brick, limb, red];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = '';
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    animate(dt) {
      t += dt * (mood.stunned ? 0.06 : 1);
      hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const pull = mode === 'hut';
      body.scale.set(1 + 0.03 * Math.sin(t * 2), (mood.open ? 0.72 : 1) + 0.025 * Math.sin(t * 1.7) + w * 0.06, 1 + 0.03 * Math.cos(t * 2));
      column.rotation.y = t * (pull ? 5 : 1.3); skinFilm.rotation.y = -t * (pull ? 3.4 : 0.8);
      neck.rotation.set(w * -0.2, Math.sin(t * 0.8) * 0.18, Math.sin(t * 1.1) * 0.1);
      spark.scale.setScalar(1 + w * 1.6 + 0.2 * Math.sin(t * 7));
      rings.forEach((r, i) => { r.rotation.y += dt * (i % 2 ? -1 : 1) * (0.5 + i * 0.2 + (pull ? 5 : w * 2)); r.position.y = [0.62, 1.32, 1.02][i]! + 0.05 * Math.sin(t * 1.3 + i * 2) - (mood.open ? 0.35 : 0); const k = pull ? 0.8 : 1 + w * 0.12; r.scale.set(k, 1, k); });
      arms.forEach((a, i) => {
        const go = a.row === 0 ? 1 : 0.6;
        a.a.rotation.x = approach(a.a.rotation.x, mood.open ? -0.2 : -0.9 - w * 0.9 * go + Math.sin(t * 1.8 + i * 1.3) * 0.22, dt * 11);
        a.a.rotation.z = approach(a.a.rotation.z, a.s * (0.5 + a.row * 0.25 + Math.sin(t * 1.3 + i) * 0.12 - w * 0.2), dt * 9);
        a.b.rotation.x = approach(a.b.rotation.x, -0.7 + w * 0.55 + Math.sin(t * 2.1 + i * 2) * 0.15, dt * 11);
      });
      pool.scale.setScalar(1 + 0.05 * Math.sin(t * 1.4) + w * 0.4);
      drops.forEach((d, i) => { const k = (t * (0.35 + (i % 4) * 0.08) + i * 0.13) % 1; const a = i * 2.4 + t * 0.7; const r = pull ? 2.4 * (1 - k) + 0.3 : 0.45 + 0.25 * Math.sin(i); d.position.set(Math.cos(a) * r, 0.1 + k * 1.9, Math.sin(a) * r); d.scale.setScalar(presence * (1 - k * 0.6)); });
      suck.forEach((m, i) => { const k = 1 - ((t * 1.1 + i / 3) % 1); m.scale.setScalar(0.6 + k * 4.4); }); suckMat.opacity = pull ? 0.5 * presence : 0;
      water.emissive.setHex(mood.angry ? 0x4a1208 : 0x081a22).lerp(FLASH, hit * 0.4); limb.emissive.setHex(0x0c1a1c).lerp(FLASH, hit * 0.3);
      red.emissiveIntensity = 1.2 + w * 3; runeMat.opacity = presence * (0.55 + 0.35 * Math.sin(t * 3) + w * 0.2);
      fade(mats, presence); fade([film], presence, 0.38);
      pit.opacity = presence; pit.transparent = presence < 0.995;
    },
    dispose: () => disposeTree(object),
  };
}
