import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Ghost } from './actors';
import { scales, taperTube, v3 } from './animals';
import { arm, fabric, hand, leg, loft, pivot } from './body';
import { createHead } from './head';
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

/** Hắc Giao: thân rắn lớn dựng lên từ ba vòng cuộn, ngực và đầu phủ giáp vảy, dọc lưng là dải da mềm phát sáng. Mặt hướng +z. */
export function createBlackWyrm(): Ghost {
  const object = new THREE.Group();
  object.name = 'hac-giao';
  const skinMap = scales('#1c2430', '#05070a', '#36465a');
  const hide = std(skinMap ? 0xffffff : 0x1c2430, 0.34, { metalness: 0.25, emissive: 0x05080c, ...(skinMap ? { map: skinMap } : {}) });
  const plateMap = scales('#3a4048', '#0b0d10', '#59616b');
  const plate = std(plateMap ? 0xffffff : 0x3a4048, 0.3, { metalness: 0.55, emissive: 0x04060a, ...(plateMap ? { map: plateMap } : {}) });
  const soft = std(0x8a3a34, 0.4, { emissive: 0xc03018, emissiveIntensity: 0.55 });
  const horn = std(0x15161a, 0.3, { metalness: 0.3 });
  const bone = std(0xc8bea0, 0.4);
  const gum = std(0x5a1418, 0.35, { emissive: 0x2a0408 });
  const eye = std(0x201000, 0.15, { emissive: 0xffb020, emissiveIntensity: 2 });
  const pupil = new THREE.MeshBasicMaterial({ color: 0x000000 });
  // Ba vòng cuộn dưới đất, đuôi thò ra
  const coil = pivot(object, 0, 0);
  const ring = Array.from({ length: 46 }, (_, i) => { const k = i / 45; const a = -k * 6.283 * 2.35 + 0.6; const r = 0.95 - k * 0.42; return v3(Math.sin(a) * r, 0.16 + k * 0.36, Math.cos(a) * r - 0.12); });
  put(coil, taperTube(ring, (k) => 0.09 + 0.15 * Math.min(1, k * 2.4) + 0.01 * Math.sin(k * 90), 200, 22), hide);
  const tail = pivot(coil, ring[0]!.x, 0.12, ring[0]!.z);
  put(tail, taperTube([v3(0, 0, 0), v3(0.35, 0.02, 0.22), v3(0.75, 0.1, 0.12), v3(1.05, 0.3, -0.1)], (k) => 0.092 * (1 - k * 0.9), 40, 14), hide);
  for (let i = 0; i < 3; i++) { const f = put(tail, new THREE.ConeGeometry(0.05, 0.34, 4), horn, 1.02, 0.3 + i * 0.04, -0.09); f.rotation.z = -0.6 - i * 0.45; f.scale.z = 0.3; }
  // Thân dựng: chuỗi khớp để uốn
  const joints: THREE.Group[] = [];
  let node: THREE.Object3D = pivot(object, 0, 0.42, -0.2);
  const SEG = 0.29; const rad = [0.255, 0.265, 0.26, 0.245, 0.215, 0.18];
  for (let i = 0; i < 6; i++) {
    const j = pivot(node, 0, i ? SEG : 0); joints.push(j);
    const a = rad[i]!; const b = rad[i + 1] ?? 0.15;
    put(j, loft([[-0.09, a * 0.93, a * 0.93], [0, a, a], [SEG * 0.5, (a + b) / 2 * 1.02, (a + b) / 2 * 1.02], [SEG, b, b], [SEG + 0.05, b * 0.9, b * 0.9]], { rows: 16, seg: 40, fold: (q, y) => 0.004 * Math.sin(q * 12 + y * 40) }), hide);
    // Giáp ngực: ba lớp vảy bản rộng ở phía trước
    put(j, merged([0, 1].map((n) => { const r = a - (a - b) * n * 0.5; const g = loft([[0, r * 1.09, r * 1.13], [0.1, r * 1.06, r * 1.09], [0.165, r * 1.0, r * 1.02]], { rows: 6, seg: 30, from: -1.12, to: 1.12 }); g.translate(0, n * 0.145 - 0.02, 0); return g; })), plate);
    // Lưng: dải da mềm đỏ rực và gai cụt hai bên
    put(j, loft([[-0.04, a * 1.015, a * 1.015], [SEG * 0.5, (a + b) / 2 * 1.04, (a + b) / 2 * 1.04], [SEG + 0.02, b * 1.015, b * 1.015]], { rows: 10, seg: 20, from: Math.PI - 0.42, to: Math.PI + 0.42, fold: (q, y) => 0.008 * Math.sin(y * 60) }), soft);
    put(j, merged([-1, 1].flatMap((s) => [0.06, 0.2].map((y) => { const g = new THREE.ConeGeometry(0.026, 0.13, 6); g.rotateX(-1.9); g.translate(0, y, -a * 1.03); g.rotateY(s * 0.58); return g; }))), horn);
    node = j;
  }
  // Đầu
  const neck = pivot(node, 0, SEG + 0.02);
  const head = pivot(neck, 0, 0.06, 0.03);
  const lay = (g: THREE.BufferGeometry) => { g.rotateX(Math.PI / 2); return g; };
  put(head, lay(loft([[-0.2, 0.09, 0.08], [-0.12, 0.17, 0.13], [0.02, 0.178, 0.135], [0.16, 0.145, 0.105], [0.3, 0.1, 0.07], [0.42, 0.085, 0.06], [0.475, 0.05, 0.035], [0.485, 0.003, 0.003]], { rows: 50, seg: 44, fold: (q, y) => 0.006 * Math.sin(q * 9 + y * 30) })), plate, 0, 0.055, 0.05);
  const jaw = pivot(head, 0, -0.02, 0.02);
  put(jaw, lay(loft([[-0.08, 0.12, 0.05], [0.08, 0.13, 0.055], [0.26, 0.095, 0.042], [0.4, 0.07, 0.03], [0.45, 0.003, 0.003]], { rows: 34, seg: 36 })), hide, 0, -0.045, 0.04);
  put(jaw, lay(loft([[0, 0.095, 0.02], [0.2, 0.08, 0.02], [0.4, 0.04, 0.012], [0.43, 0.002, 0.002]], { rows: 16, seg: 24 })), gum, 0, -0.012, 0.03);
  const fang = (x: number, z: number, h: number, up: number) => { const g = new THREE.ConeGeometry(0.013, h, 8); if (up < 0) g.rotateX(Math.PI); g.translate(x, up * h * 0.4, z); return g; };
  put(head, merged([-1, 1].flatMap((s) => [fang(s * 0.066, 0.44, 0.12, -1), fang(s * 0.082, 0.34, 0.07, -1), fang(s * 0.1, 0.25, 0.055, -1), fang(s * 0.115, 0.17, 0.05, -1)])), bone, 0, 0.0, 0, false);
  put(jaw, merged([-1, 1].flatMap((s) => [fang(s * 0.055, 0.41, 0.085, 1), fang(s * 0.075, 0.31, 0.05, 1), fang(s * 0.092, 0.22, 0.045, 1)])), bone, 0, 0.0, 0, false);
  for (const s of [-1, 1]) {
    const e = put(head, new THREE.SphereGeometry(0.032, 22, 16), eye, s * 0.128, 0.105, 0.2, false); e.scale.set(0.6, 0.85, 1.15);
    put(head, new THREE.SphereGeometry(0.02, 12, 10), pupil, s * 0.143, 0.106, 0.21, false).scale.set(0.35, 1.25, 0.4);
    const brow = put(head, new THREE.ConeGeometry(0.036, 0.2, 7), plate, s * 0.125, 0.15, 0.17); brow.rotation.set(-1.75, 0, s * 0.25);
    // Râu dài và mang xòe
    put(head, taperTube([v3(s * 0.07, 0.03, 0.48), v3(s * 0.22, 0.08, 0.6), v3(s * 0.36, -0.08, 0.56), v3(s * 0.44, -0.3, 0.42)], (k) => 0.011 * (1 - k * 0.85), 36, 7), horn);
    for (let i = 0; i < 3; i++) { const f = put(head, new THREE.ConeGeometry(0.06, 0.3, 5), hide, s * (0.17 + i * 0.015), 0.09 - i * 0.075, -0.08); f.rotation.set(-1.15, 0, -s * (1.05 + i * 0.25)); f.scale.z = 0.28; }
  }
  // Một chiếc sừng nguyên và một chiếc mới nhú: chưa thành rồng
  const horns = pivot(head, 0, 0.15, 0.0);
  put(horns, taperTube([v3(0.075, 0, 0.02), v3(0.12, 0.13, -0.07), v3(0.15, 0.27, -0.21), v3(0.135, 0.4, -0.3)], (k) => 0.036 * (1 - k * 0.88), 34, 12), horn);
  put(horns, taperTube([v3(0.128, 0.16, -0.09), v3(0.2, 0.22, -0.08), v3(0.25, 0.31, -0.1)], (k) => 0.02 * (1 - k * 0.85), 16, 8), horn);
  put(head, taperTube([v3(-0.075, 0.15, 0.02), v3(-0.1, 0.23, -0.04), v3(-0.108, 0.27, -0.08)], (k) => 0.034 * (1 - k * 0.5), 12, 10), horn);
  // Dòng nước xoáy lúc hút
  const flowMat = new THREE.MeshBasicMaterial({ color: 0x7ab4c8, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const flow = put(object, merged(Array.from({ length: 6 }, (_, i) => { const a = i * 1.047; return taperTube([v3(Math.cos(a) * 5.4, 0.08, Math.sin(a) * 5.4), v3(Math.cos(a + 0.5) * 3.6, 0.2, Math.sin(a + 0.5) * 3.6), v3(Math.cos(a + 1.1) * 2, 0.6, Math.sin(a + 1.1) * 2), v3(Math.cos(a + 1.7) * 0.7, 1.2, Math.sin(a + 1.7) * 0.7)], (k) => 0.035 * (1 - k * 0.6), 46, 6); })), flowMat, 0, 0, 0, false);
  const mats = [hide, plate, soft, horn, bone, gum, eye];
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
      const w = mood.windup; const suck = mode === 'hut' || mode === 'hit'; const low = mode === 'guc' || !!mood.open;
      horns.visible = mode !== 'gay';
      joints.forEach((j, i) => {
        const wave = Math.sin(t * 1.5 - i * 0.62);
        const bend = low ? [0.5, 0.45, 0.42, 0.3, 0.1, -0.2][i]! : suck ? [-0.25, -0.1, 0.12, 0.2, 0.22, 0.2][i]! : [-0.3, -0.2, 0.02, 0.18, 0.24, 0.24][i]! - w * [0.24, 0.18, 0.1, 0, -0.1, -0.12][i]!;
        j.rotation.x = approach(j.rotation.x, bend + wave * 0.03, dt * (w > 0.92 ? 16 : 6));
        j.rotation.z = approach(j.rotation.z, wave * (low ? 0.02 : 0.075), dt * 6);
      });
      neck.rotation.x = approach(neck.rotation.x, low ? -0.6 : suck ? -0.25 : -0.12 + w * 0.12, dt * 8);
      head.rotation.y = Math.sin(t * 0.9) * (low ? 0.02 : 0.12);
      jaw.rotation.x = approach(jaw.rotation.x, suck ? 0.75 : low ? 0.18 : 0.1 + w * 0.6 + 0.04 * Math.sin(t * 2.2), dt * 10);
      coil.rotation.y = Math.sin(t * 0.6) * 0.09 - w * 0.25; tail.rotation.y = Math.sin(t * 2) * 0.35 - w * 1.1;
      flow.rotation.y = -t * 2.6; flowMat.opacity = approach(flowMat.opacity, suck ? 0.42 * presence : 0, dt * 6);
      soft.emissiveIntensity = 0.45 + 0.25 * Math.sin(t * 2.4) + (mood.open ? 0.8 : 0);
      eye.emissive.setHex(mood.angry ? 0xff3a10 : 0xffb020); eye.emissiveIntensity = 1.8 + w * 2;
      hide.emissive.setHex(0x05080c).lerp(FLASH, hit * 0.35); plate.emissive.setHex(0x04060a).lerp(FLASH, hit * 0.35);
      fade(mats, presence); pupil.opacity = presence; pupil.transparent = presence < 0.995;
    },
    dispose: () => disposeTree(object),
  };
}

/** Một con quỷ mực lùn: đầu to, tai nhọn, tay giơ lên giữ đòn khiêng. */
function inkImp(ink: THREE.Material, eye: THREE.Material, wrap: THREE.Material, i: number) {
  const o = new THREE.Group();
  const body = pivot(o, 0, 0);
  const drip = (q: number, y: number) => 0.006 * Math.sin(q * 5 + y * 22 + i) + 0.004 * Math.sin(q * 11 - y * 31);
  put(body, loft([[0.36, 0.1, 0.085, 0], [0.46, 0.125, 0.105, 0.008], [0.6, 0.105, 0.085, 0], [0.7, 0.12, 0.08, -0.006], [0.77, 0.055, 0.05, 0]], { rows: 30, seg: 34, fold: drip }), ink);
  put(body, loft([[0.27, 0.135, 0.12, 0], [0.36, 0.118, 0.1, 0], [0.42, 0.122, 0.104, 0.004]], { rows: 14, seg: 40, fold: (q, y) => 0.012 * Math.sin(q * 8 + y * 12) * (0.44 - y) * 5 }), wrap);
  const head = pivot(body, 0, 0.83, 0.03);
  put(head, new THREE.SphereGeometry(0.125, 28, 20), ink).scale.set(1.05, 0.92, 0.98);
  put(head, new THREE.SphereGeometry(0.07, 18, 12), ink, 0, -0.055, 0.075).scale.set(1.2, 0.62, 0.9);
  for (const s of [-1, 1]) {
    const e = put(head, new THREE.SphereGeometry(0.026, 14, 10), eye, s * 0.05, 0.01, 0.106, false); e.scale.set(1.15, 0.6 + 0.3 * (i % 2), 0.5); e.rotation.z = s * 0.35;
    const ear = put(head, new THREE.ConeGeometry(0.036, 0.16, 6), ink, s * 0.125, 0.085, -0.01); ear.rotation.z = -s * 0.75; ear.scale.z = 0.5;
  }
  put(head, merged([-0.036, -0.012, 0.012, 0.036].map((x) => { const g = new THREE.ConeGeometry(0.0065, 0.026, 5); g.rotateX(Math.PI); g.translate(x, -0.062, 0.135); return g; })), wrap, 0, 0, 0, false);
  const legs = [-1, 1].map((s) => { const l = pivot(body, s * 0.06, 0.4); put(l, taperTube([v3(0, 0, 0), v3(s * 0.035, -0.18, 0.05), v3(s * 0.02, -0.36, 0)], (k) => 0.048 * (1 - k * 0.35), 18, 10), ink); put(l, new THREE.SphereGeometry(0.045, 12, 8), ink, s * 0.02, -0.375, 0.04).scale.set(0.9, 0.55, 1.6); return l; });
  // Tay ngoài giơ lên giữ đòn, tay trong buông
  const arms = [-1, 1].map((s) => { const a = pivot(body, s * 0.12, 0.7); put(a, taperTube([v3(0, 0, 0), v3(s * 0.09, 0.09, 0.03), v3(s * 0.06, 0.27, 0.0)], (k) => 0.034 * (1 - k * 0.3), 16, 9), ink); put(a, new THREE.SphereGeometry(0.036, 12, 8), ink, s * 0.06, 0.29, 0); return a; });
  return { o, body, head, legs, arms };
}

/** Ngũ Quỷ Khiêng Quan: năm con quỷ mực đỡ cỗ quan tài đen, nắp hé, bên trong có thứ thò tay ra. */
export function createCoffinImps(): Ghost {
  const object = new THREE.Group();
  object.name = 'ngu-quy';
  const ink = std(0x0b0d14, 0.18, { metalness: 0.35, emissive: 0x060a14 });
  const eye = std(0x1a0402, 0.2, { emissive: 0xff3a1c, emissiveIntensity: 2.2 });
  const wrap = std(0x6a1a16, 0.9, { side: THREE.DoubleSide });
  const woodMap = tex.wood('#241414', '#050203', 4);
  const wood = std(woodMap ? 0xffffff : 0x241414, 0.32, { metalness: 0.15, ...(woodMap ? { map: woodMap } : {}) });
  const gold = std(0x9a7430, 0.35, { metalness: 0.7, emissive: 0x3a2004 });
  const pale = std(0x8f9a94, 0.45, { emissive: 0x0a1210 });
  const rift = new THREE.MeshBasicMaterial({ color: 0xff4a20, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide });
  const imps = [[-0.42, 0.52], [0.42, 0.52], [-0.42, -0.02], [0.42, -0.02], [-0.42, -0.56]].map(([x, z], i) => { const m = inkImp(ink, eye, wrap, i); m.o.position.set(x!, 0, z!); object.add(m.o); return { ...m, x: x!, z: z! }; });
  const load = pivot(object, 0, 1.06);
  // Hai đòn khiêng, dây thừng, quan tài đầu to đuôi nhỏ
  put(load, merged([-1, 1].map((s) => { const g = new THREE.CylinderGeometry(0.034, 0.03, 1.75, 12); g.rotateX(Math.PI / 2); g.translate(s * 0.42, 0, 0); return g; })), wood);
  put(load, merged([0.42, -0.34].flatMap((z) => [-1, 1].map((s) => taperTube([v3(s * 0.42, 0.02, z), v3(s * 0.33, 0.1, z), v3(s * 0.24, 0.03, z)], () => 0.014, 12, 6)))), wrap);
  const box = (w0: number, w1: number, h0: number, h1: number, len: number, y: number) => { const g = new THREE.BoxGeometry(1, 1, len, 1, 1, 6); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const k = p.getZ(i) / len + 0.5; const h = h0 + (h1 - h0) * k; p.setXYZ(i, p.getX(i) * (w0 + (w1 - w0) * k) * (p.getY(i) > 0 ? 1 : 0.86), y + (p.getY(i) + 0.5) * h, p.getZ(i)); } g.computeVertexNormals(); return g; };
  put(load, box(0.36, 0.52, 0.26, 0.36, 1.5, -0.06), wood);
  { const m = put(load, new THREE.PlaneGeometry(0.4, 1.3), rift, 0, 0.27, 0, false); m.rotation.x = -Math.PI / 2 + 0.05; }
  const lid = pivot(load, -0.25, 0.23, 0); { const g = box(0.4, 0.58, 0.07, 0.11, 1.6, 0); g.rotateX(-0.06); g.translate(0.25, 0.015, 0); put(lid, g, wood); }
  put(load, merged([new THREE.TorusGeometry(0.085, 0.014, 8, 30), new THREE.BoxGeometry(0.1, 0.016, 0.012), new THREE.BoxGeometry(0.016, 0.1, 0.012)].map((g) => { g.translate(0, 0.13, 0.758); return g; })), gold, 0, 0, 0, false);
  // Hai bàn tay nhợt bám mép nắp
  const grips = [0.32, 0.02].map((z) => { const p = pivot(load, 0.24, 0.27, z); const h = hand(p, pale, 1, 0.75, 0.95, 0.02); h.rotation.set(0, 0, 1.9); return p; });
  const pool = put(object, new THREE.CircleGeometry(1.0, 56), ink, 0, 0.012, 0, false); pool.rotation.x = -Math.PI / 2;
  const drops = Array.from({ length: 14 }, (_, i) => put(object, new THREE.SphereGeometry(0.013 + (i % 3) * 0.006, 8, 6), ink, 0, 0, 0, false));
  const mats = [ink, eye, wrap, wood, gold, pale];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = '';
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    animate(dt, m) {
      t += dt * (mood.stunned ? 0.06 : 1);
      hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const sag = mood.open ? 0.3 : 0; const calm = mode === 'nghi'; void m;
      imps.forEach((q, i) => {
        const p = t * (calm ? 2.2 : 6.5) + i * 2.1; const step = mood.open ? 0 : Math.sin(p);
        q.legs[0]!.rotation.x = step * 0.45; q.legs[1]!.rotation.x = -step * 0.45;
        q.body.position.y = Math.abs(Math.cos(p)) * 0.035 - sag * 0.4; q.body.rotation.set(sag * 0.8 + w * 0.12, 0, Math.sin(p) * 0.06);
        q.head.rotation.set(-w * 0.3, Math.sin(t * 1.3 + i * 1.7) * 0.5 - q.x * 0.4, Math.sin(t * 2 + i) * 0.12);
        const out = q.x < 0 ? 0 : 1; q.arms[out]!.rotation.z = 0; q.arms[1 - out]!.rotation.z = (out ? 1 : -1) * (2.2 - w * 1.9);
      });
      load.position.y = approach(load.position.y, 1.06 - sag * 0.75 + w * 0.12 + Math.sin(t * 6.5) * 0.015, dt * 9);
      load.rotation.set(Math.sin(t * 2.1) * 0.02 - w * 0.16, 0, Math.sin(t * 1.6) * 0.035 + sag * 0.35);
      lid.rotation.z = approach(lid.rotation.z, (calm ? 0.12 : mood.angry ? 0.5 : 0.28) + w * 0.45 + 0.05 * Math.sin(t * 3), dt * 8);
      grips.forEach((g, i) => { g.rotation.z = lid.rotation.z * 0.6 + Math.sin(t * 5 + i * 2) * 0.12; g.visible = !calm; });
      rift.opacity = presence * (0.35 + w * 0.5 + (mood.angry ? 0.25 : 0) + 0.12 * Math.sin(t * 7));
      pool.scale.setScalar(1 + 0.06 * Math.sin(t * 1.4) + w * 0.35);
      drops.forEach((d, i) => { const k = (t * (0.7 + (i % 4) * 0.15) + i * 0.17) % 1; d.position.set(((i * 0.37) % 1 - 0.5) * 0.9, 1.0 * (1 - k * k), ((i * 0.61) % 1 - 0.5) * 1.4); d.scale.setScalar(presence); });
      eye.emissiveIntensity = 1.8 + w * 3 + 0.4 * Math.sin(t * 5);
      ink.emissive.setHex(mood.angry ? 0x1a0608 : 0x060a14).lerp(FLASH, hit * 0.4); wood.emissive.setHex(0).lerp(FLASH, hit * 0.25);
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Miêu Sát: thân hình phụ nữ nhỏ thó mặc áo bà ba bạc màu, bò bốn chi như mèo, tóc đen rũ, mắt lục. Sau lưng có cái bóng mèo tam thể. */
export function createCatFiend(): Ghost {
  const object = new THREE.Group();
  object.name = 'mieu-sat';
  const root = pivot(object, 0, 0);
  const shirt = fabric(0x2c3c56, { side: THREE.DoubleSide });
  const pants = fabric(0x18161a, { side: THREE.DoubleSide });
  const skin = std(0x9aa69a, 0.5, { emissive: 0x0a1410 });
  const hair = std(0x07070a, 0.45, { side: THREE.DoubleSide });
  const eye = std(0x041004, 0.12, { emissive: 0x6aff3a, emissiveIntensity: 2.4 });
  const slit = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const white = std(0xc8bca8, 0.85); const ginger = std(0xa85a20, 0.85); const cord = std(0xb01a14, 0.7);
  // Thân nằm ngang, vai thấp hông cao
  const trunk = pivot(root, 0, 0.56, -0.02);
  const cloth = (n: number, d: number) => (q: number, y: number) => d * (Math.sin(q * n + y * 16) + 0.5 * Math.sin(q * (n + 4) - y * 27));
  const lay = (g: THREE.BufferGeometry) => { g.rotateX(Math.PI / 2); return g; };
  put(trunk, lay(loft([[-0.34, 0.09, 0.09, 0], [-0.28, 0.158, 0.128, 0], [-0.16, 0.166, 0.13, 0], [0, 0.138, 0.105, -0.02], [0.14, 0.15, 0.112, -0.012], [0.27, 0.166, 0.106, 0], [0.34, 0.1, 0.08, 0.004], [0.37, 0.05, 0.05, 0.004]], { rows: 60, seg: 64, fold: cloth(7, 0.005) })), shirt);
  // Vạt áo rủ xuống hai bên hông
  put(trunk, loft([[-0.26, 0.2, 0.17, -0.18], [-0.12, 0.182, 0.17, -0.18], [0.02, 0.165, 0.165, -0.18]], { rows: 24, seg: 70, fold: (q, y) => 0.016 * Math.sin(q * 9 + y * 6) * (0.05 - y) * 4 }), shirt);
  const neck = pivot(trunk, 0, 0.02, 0.36);
  const face = createHead('ta-dao');
  const head = pivot(neck, 0, 0.0, 0.03);
  head.scale.setScalar(0.94); face.group.position.set(0, -0.06, 0.02); head.add(face.group);
  face.materials[0]!.color.setRGB(0.72, 0.84, 0.76); face.hair.visible = false;
  for (const e of face.eyes) {
    put(face.group, new THREE.SphereGeometry(0.0145, 18, 12), eye, e.x, e.y, e.z - 0.002, false).scale.set(1.2, 0.85, 0.8);
    put(face.group, new THREE.SphereGeometry(0.0085, 10, 8), slit, e.x, e.y, e.z + 0.0075, false).scale.set(0.28, 1.25, 0.5);
  }
  // Tóc: mũ tóc ôm sọ và các lọn rũ hai bên má, chừa mặt
  put(face.group, loft([[0.075, 0.09, 0.115, -0.024], [0.14, 0.098, 0.124, -0.018], [0.21, 0.095, 0.118, -0.018], [0.26, 0.07, 0.09, -0.022], [0.29, 0.03, 0.04, -0.026], [0.297, 0.002, 0.002, -0.026]], { rows: 36, seg: 60, fold: (q, y) => 0.004 * Math.sin(q * 26 + y * 9) + (Math.cos(q) > 0.55 && y < 0.2 ? -0.05 * (Math.cos(q) - 0.55) : 0) }), hair);
  const locks = Array.from({ length: 16 }, (_, i) => { const s = i % 2 ? 1 : -1; const k = Math.floor(i / 2) / 7; const a = 0.72 + k * 2.2; const p = pivot(face.group, Math.sin(a) * s * 0.094, 0.19 - k * 0.02, Math.cos(a) * 0.112 - 0.016); put(p, taperTube([v3(0, 0.03, 0), v3(s * 0.018, -0.1, 0.012), v3(s * 0.006, -0.25, 0.02), v3(s * 0.02, -0.4 - (i % 3) * 0.05, 0.03)], (u) => 0.019 * (1 - u * 0.8), 24, 7), hair); return p; });
  // Sợi chỉ đỏ và cái chuông đồng của con mèo
  put(neck, new THREE.TorusGeometry(0.062, 0.006, 8, 30), cord, 0, -0.01, -0.01, false);
  const bell = put(neck, new THREE.SphereGeometry(0.021, 16, 12), std(0xc09a3a, 0.3, { metalness: 0.8, emissive: 0x4a3008 }), 0, -0.085, 0.03);
  const arms = [1, -1].map((s) => {
    const p = pivot(trunk, s * 0.03, 0.02 - 0.396, 0.27); const a = arm(p, skin, s, 0.76, 0.12); a.a.position.y = 0;
    put(a.a, loft([[-0.25, 0.066, 0.072], [-0.1, 0.062, 0.068], [0.02, 0.066, 0.07], [0.05, 0.03, 0.03], [0.06, 0.003, 0.003]], { rows: 24, seg: 34, fold: cloth(5, 0.004) }), shirt);
    hand(a.tip, skin, s, 0.12, 1.05, 0.06); return { ...a, s };
  });
  const legs = [1, -1].map((s) => { const p = pivot(trunk, 0, -0.02 - 0.9, -0.27); const l = leg(p, pants, s * 0.95); l.a.position.y = 0; hand(l.tip, skin, s, 0.05, 1.1, 0.05).rotation.x = -0.4; return { ...l, s }; });
  // Đuôi và tai của con mèo đã chết, mờ như khói
  const ghostly = [white, ginger];
  const tailSeg: THREE.Group[] = []; { let q: THREE.Object3D = pivot(trunk, 0, 0.06, -0.33); for (let i = 0; i < 7; i++) { const j = pivot(q, 0, i ? 0.105 : 0); put(j, loft([[-0.02, 0.026 - i * 0.002, 0.026 - i * 0.002], [0.05, 0.028 - i * 0.002, 0.028 - i * 0.002], [0.115, 0.024 - i * 0.002, 0.024 - i * 0.002]], { rows: 6, seg: 14 }), i % 2 ? ginger : white); tailSeg.push(j); q = j; } }
  for (const s of [-1, 1]) { const e = put(face.group, new THREE.ConeGeometry(0.036, 0.085, 4), s > 0 ? ginger : white, s * 0.062, 0.293, -0.015); e.rotation.set(0.05, 0.78, -s * 0.28); e.scale.z = 0.55; }
  const mats = [shirt, pants, skin, hair, eye, cord, bell.material as THREE.Material, face.materials[0]!];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = '';
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.06 : 1);
      hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const air = mode === 'nhay' || mode === 'lao'; const run = mode === 'chay'; const down = !!mood.open || mode === 'uot'; void speed;
      const p = t * (run ? 13 : 4.6); const amp = air || down ? 0 : run ? 0.75 : 0.32;
      trunk.position.y = approach(trunk.position.y, down ? 0.3 : 0.56 + Math.abs(Math.sin(p)) * 0.03 - w * 0.12, dt * 10);
      trunk.rotation.x = approach(trunk.rotation.x, air ? -0.35 : down ? 0.05 : 0.16 - w * 0.42, dt * 10);
      trunk.rotation.z = Math.sin(p) * 0.05;
      neck.rotation.x = approach(neck.rotation.x, down ? 0.5 : -0.12 + w * 0.3, dt * 8);
      head.rotation.set(Math.sin(t * 0.9) * 0.06, Math.sin(t * 0.7) * 0.3, Math.sin(t * 1.15) * 0.28);
      arms.forEach((a, i) => {
        const s = Math.sin(p + i * Math.PI);
        a.a.rotation.x = approach(a.a.rotation.x, air ? -2.2 : down ? -1.15 : -0.32 + s * amp - (i ? 1.5 : 0.5) * w, dt * 14);
        a.a.rotation.z = approach(a.a.rotation.z, a.s * (down ? 0.75 : 0.2 + w * 0.15), dt * 9);
        a.b.rotation.x = approach(a.b.rotation.x, air ? -0.2 : down ? -0.7 : -0.12 - Math.max(0, s) * amp - w * 0.5, dt * 14);
      });
      legs.forEach((l, i) => {
        const s = Math.sin(p + (i + 1) * Math.PI);
        l.a.rotation.x = approach(l.a.rotation.x, air ? 0.9 : -1.35 + s * amp * 0.7, dt * 14);
        l.a.rotation.z = l.s * 0.3;
        l.b.rotation.x = approach(l.b.rotation.x, air ? 0.4 : 2.1 - Math.max(0, s) * amp * 0.6, dt * 14);
      });
      tailSeg.forEach((j, i) => { j.rotation.x = -0.32 + 0.1 * Math.sin(t * 2.2 - i * 0.6); j.rotation.z = Math.sin(t * 2.9 - i * 0.55) * (0.16 + w * 0.12); });
      locks.forEach((l, i) => { l.rotation.x = -trunk.rotation.x * 0.4 + Math.sin(t * 2 + i) * 0.05; l.rotation.z = Math.sin(t * 1.4 + i * 1.3) * 0.05; });
      bell.position.x = Math.sin(t * 5) * 0.008;
      eye.emissive.setHex(mood.angry ? 0xffc020 : 0x6aff3a); eye.emissiveIntensity = 2.2 + w * 2.5;
      skin.emissive.setHex(0x0a1410).lerp(FLASH, hit * 0.35); shirt.emissive.setHex(0).lerp(FLASH, hit * 0.3);
      fade(mats, presence); fade(ghostly, presence, 0.5 + 0.12 * Math.sin(t * 2.7)); slit.opacity = presence; slit.transparent = presence < 0.995;
    },
    dispose: () => disposeTree(object),
  };
}
