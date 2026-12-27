import * as THREE from 'three';
import type { Ghost } from './actors';
import { taperTube, v3 } from './animals';
import { loft, pivot } from './body';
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
function fade(mats: THREE.Material[], presence: number, top = 1): void {
  const solid = presence * top > 0.995;
  for (const m of mats) { m.opacity = presence * top; if (m.transparent === solid) { m.transparent = !solid; m.needsUpdate = true; } }
}
/** Khói đen quấn quanh thân: mấy tấm mờ luôn quay về máy quay. */
function smoke(parent: THREE.Object3D, spots: readonly (readonly [number, number, number, number])[], color: number, opacity: number) {
  const map = tex.glow();
  const mat = new THREE.SpriteMaterial({ color, transparent: true, opacity: 0, depthWrite: false, ...(map ? { map } : {}) });
  const list = spots.map(([x, y, z, s]) => { const m = new THREE.Sprite(mat); m.position.set(x, y, z); m.scale.setScalar(s); parent.add(m); return { m, y, s }; });
  return (t: number, presence: number) => {
    mat.opacity = presence * opacity;
    list.forEach(({ m, y, s }, i) => { m.position.y = y + Math.sin(t * 1.1 + i * 1.7) * 0.06; m.scale.setScalar(s * (1 + 0.14 * Math.sin(t * 1.6 + i * 2.3))); });
  };
}
/** Chuỗi khớp nối dài uốn được như không có xương. */
function chain(parent: THREE.Object3D, n: number, len: number, r0: number, r1: number, flat: number, mat: THREE.Material): THREE.Group[] {
  const out: THREE.Group[] = [];
  let at = parent;
  for (let i = 0; i < n; i++) {
    const g = pivot(at, 0, i ? -len : 0);
    const a = r0 + ((r1 - r0) * i) / n;
    const b = r0 + ((r1 - r0) * (i + 1)) / n;
    put(g, loft([[-len - b * 0.5, b * 0.5, b * 0.5 * flat], [-len, b, b * flat], [-len / 2, (a + b) / 2 * 1.02, ((a + b) / 2) * flat * 1.04], [0, a, a * flat], [a * 0.5, a * 0.5, a * 0.5 * flat]], { rows: 12, seg: 18 }), mat);
    out.push(g);
    at = g;
  }
  return out;
}

/** Niệm Linh: cậu sinh viên áo mũ trùm kết bằng nhiễu sóng, từ hông trở xuống chỉ còn dây điện. */
export function createCallSpirit(): Ghost {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0.1);
  const cloth = std(0x27343c, 0.85, { emissive: 0x04141a });
  const inner = std(0x0b1114, 0.95, { side: THREE.DoubleSide });
  const cable = std(0x06090b, 0.5);
  const pulse = std(0x02090a, 0.4, { emissive: 0x6af4e4, emissiveIntensity: 0.7 });
  const flesh = std(0x8ba0a4, 0.55, { emissive: 0x0a1c20 });
  const map = tex.staticFace();
  const screen = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, ...(map ? { map } : { color: 0x9ae8e0 }) });
  const torso = pivot(body, 0, 0.95);
  put(torso, loft([[-0.26, 0.13, 0.09], [-0.2, 0.205, 0.145], [-0.05, 0.2, 0.14], [0.12, 0.196, 0.135], [0.3, 0.212, 0.13], [0.4, 0.2, 0.112], [0.47, 0.13, 0.09], [0.5, 0.07, 0.07]], { rows: 46, seg: 50, square: 2.3, fold: (q, y) => 0.004 * Math.sin(q * 7 + y * 26) + 0.003 * Math.sin(y * 74 + Math.sin(q * 2) * 2) }), cloth);
  // Màn hình nứt cháy qua ngực áo
  put(torso, new THREE.BoxGeometry(0.115, 0.205, 0.02), cable, 0.045, 0.2, 0.135, false).rotation.z = 0.08;
  put(torso, new THREE.PlaneGeometry(0.1, 0.185), screen, 0.045, 0.2, 0.147, false).rotation.z = 0.08;
  // Dây điện xổ ra từ hông, chạm đất rồi bò tiếp
  const cords = Array.from({ length: 15 }, (_, i) => {
    const a = (i / 15) * Math.PI * 2;
    const g = pivot(torso, Math.cos(a) * 0.11, -0.2, Math.sin(a) * 0.075);
    const out = 0.12 + (i % 4) * 0.09;
    put(g, taperTube([v3(0, 0.05, 0), v3(Math.cos(a) * 0.05, -0.28, Math.sin(a) * 0.05 + Math.sin(i * 3) * 0.03), v3(Math.cos(a) * 0.05 + Math.sin(i * 5) * 0.06, -0.58, Math.sin(a) * 0.05), v3(Math.cos(a) * out, -0.8, Math.sin(a) * out), v3(Math.cos(a) * (out + 0.22), -0.835, Math.sin(a) * (out + 0.22))], (k) => 0.017 - 0.009 * k + (i % 3) * 0.003, 40, 7), i % 5 === 1 ? pulse : cable);
    return g;
  });
  const head = pivot(torso, 0, 0.545, 0.01);
  const h = createHead('luc-phi', 'gia');
  h.hair.visible = false;
  h.materials.forEach((m) => { m.color.setRGB(0.42, 0.56, 0.6); m.emissive.setHex(0x0a2226); });
  h.group.scale.set(0.9, 1.05, 0.93);
  head.add(h.group);
  // Hốc mắt là hai màn hình đã tắt, chỉ còn một điểm sáng
  for (const e of h.eyes) {
    put(head, new THREE.SphereGeometry(0.024, 20, 14), inner, e.x * 0.9, e.y * 1.05, e.z * 0.93, false).scale.set(1.12, 0.92, 0.6);
    put(head, new THREE.SphereGeometry(0.0045, 10, 8), pulse, e.x * 0.9, e.y * 1.05, e.z * 0.93 + 0.0135, false);
  }
  const eyeY = h.eyes[0] ? h.eyes[0].y * 1.05 : 0.12;
  const eyeZ = h.eyes[0] ? h.eyes[0].z * 0.93 : 0.09;
  const mouth = put(head, new THREE.SphereGeometry(0.025, 20, 14), inner, 0, eyeY - 0.088, eyeZ + 0.006, false);
  // Mũ trùm
  put(head, loft([[-0.12, 0.125, 0.13, -0.02], [-0.02, 0.138, 0.148, -0.03], [0.1, 0.14, 0.152, -0.035], [0.2, 0.124, 0.138, -0.035], [0.275, 0.078, 0.09, -0.04], [0.305, 0.012, 0.014, -0.045]], { rows: 34, seg: 40, from: 0.78, to: 5.5, fold: (q, y) => 0.004 * Math.sin(q * 5 + y * 30) }), inner);
  put(head, loft([[-0.13, 0.132, 0.138, -0.02], [-0.02, 0.146, 0.156, -0.03], [0.1, 0.148, 0.16, -0.035], [0.2, 0.131, 0.145, -0.035], [0.285, 0.083, 0.096, -0.04], [0.318, 0.012, 0.014, -0.045]], { rows: 34, seg: 40, from: 0.76, to: 5.52, fold: (q, y) => 0.004 * Math.sin(q * 5 + y * 30) }), cloth);
  const arms = [1, -1].map((s) => {
    const a = pivot(torso, s * 0.2, 0.39);
    put(a, loft([[-0.32, 0.052, 0.056], [-0.16, 0.058, 0.062], [0, 0.068, 0.07], [0.05, 0.03, 0.035]], { rows: 18, seg: 24, fold: (q, y) => 0.004 * Math.sin(y * 60 + q * 2) }), cloth);
    const b = pivot(a, 0, -0.31);
    put(b, loft([[-0.31, 0.043, 0.047], [-0.29, 0.05, 0.053], [-0.12, 0.047, 0.05], [0.02, 0.05, 0.054]], { rows: 18, seg: 24, fold: (q, y) => 0.004 * Math.sin(y * 66 + q * 3) }), cloth);
    const w = pivot(b, 0, -0.31);
    put(w, loft([[-0.11, 0.034, 0.012], [-0.05, 0.042, 0.017], [0.02, 0.026, 0.02]], { rows: 12, seg: 18 }), flesh);
    const fingers = [0, 1, 2, 3, 4].map((i) => {
      const f = pivot(w, (i - 2) * 0.017, i === 0 ? -0.05 : -0.1);
      put(f, taperTube([v3(0, 0.01, 0), v3(0, -0.07, 0.006), v3(0, -0.15 + Math.abs(i - 2) * 0.012, -0.004)], (k) => 0.0085 - 0.0045 * k, 14, 7), flesh, 0, 0, 0, false);
      f.rotation.z = (i - 2) * 0.13;
      return f;
    });
    return { a, b, w, fingers, s };
  });
  // Lát nhiễu: mấy vệt sáng mảnh chạy ngang người
  const bars = Array.from({ length: 5 }, (_, i) => { const m = put(body, new THREE.PlaneGeometry(0.75, 0.018 + (i % 3) * 0.012), new THREE.MeshBasicMaterial({ color: 0x8af4e8, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), 0, 0.5, 0.18, false); return m as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; });
  const mist = smoke(body, [[0, 0.3, 0, 1.3], [0.2, 0.9, -0.15, 1.1], [-0.2, 1.3, -0.15, 0.9]], 0x06181c, 0.55);
  const mats = [cloth, inner, cable, pulse, flesh, ...h.materials];
  let t = 0;
  let hit = 0;
  let presence = 0;
  let mood = CALM;
  let skip = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    animate(dt) {
      t += dt * (mood.stunned ? 0.06 : 1);
      hit = Math.max(0, hit - dt * 6);
      const w = mood.windup;
      // Thỉnh thoảng cả người giật lệch một nhịp như mất sóng
      skip = Math.sin(t * 2.9) * Math.sin(t * 1.3) > 0.62 || hit > 0.5 ? 1 : 0;
      body.position.set(skip * Math.sin(t * 90) * 0.07, 0.1 + Math.sin(t * 1.5) * 0.035, 0);
      torso.rotation.set(0.1 + w * 0.2, Math.sin(t * 0.8) * 0.08, Math.sin(t * 0.6) * 0.04);
      head.rotation.set(0.12 - w * 0.3, Math.sin(t * 0.7) * 0.14, Math.sin(t * 0.47) * 0.1 + skip * 0.35);
      head.position.x = skip * Math.sin(t * 70) * 0.05;
      mouth.scale.set(0.8, 0.35 + w * 1.7 + 0.1 * Math.sin(t * 3), 0.6);
      cords.forEach((c, i) => { c.rotation.set(Math.sin(t * 1.2 + i) * 0.06, 0, Math.cos(t * 1.1 + i * 1.9) * 0.06); });
      for (const { a, b, w: wrist, fingers, s } of arms) {
        a.rotation.x = approach(a.rotation.x, w > 0 ? -1.62 : -0.32 + Math.sin(t * 0.9 + s) * 0.08, dt * 11);
        a.rotation.z = s * (w > 0 ? 0.05 : 0.16);
        a.scale.y = approach(a.scale.y, 1 + w * 0.35, dt * 9);
        b.rotation.x = approach(b.rotation.x, w > 0 ? -0.1 : -0.55, dt * 11);
        wrist.rotation.x = w > 0 ? -0.35 : 0.25;
        fingers.forEach((f, i) => { f.rotation.x = -0.12 - 0.22 * Math.sin(t * 3 + i * 0.8 + s) * (1 + w); });
      }
      bars.forEach((m, i) => { const k = (t * (0.5 + i * 0.13) + i * 0.27) % 1; m.position.y = 0.15 + k * 1.5; m.position.x = Math.sin(t * 40 + i) * 0.05 * (1 + skip * 2); m.material.opacity = presence * (skip ? 0.6 : 0.16) * Math.sin(k * Math.PI); });
      pulse.emissiveIntensity = 0.6 + 0.25 * Math.sin(t * 6) + w * 0.8;
      cloth.emissive.setHex(mood.angry ? 0x1c1014 : 0x04141a).lerp(FLASH, hit * 0.3);
      screen.opacity = presence * (0.75 + 0.25 * Math.sin(t * 31));
      mist(t, presence);
      fade(mats, presence, skip ? 0.7 : 1);
    },
    dispose: () => disposeTree(object),
  };
}

/** Quỷ Da Người: áo choàng khói đen rỗng ruột, mặt da khâu, hai cánh tay da dài không xương, một tay cầm dao cong. */
export function createHideFiend(): Ghost {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0);
  const leather = tex.oldHide();
  const hide = std(leather ? 0xe8d8b8 : 0xb08a4c, 0.62, { side: THREE.DoubleSide, ...(leather ? { map: leather, bumpMap: leather, bumpScale: 3 } : {}) });
  const dark = std(0x0a090b, 0.95, { side: THREE.DoubleSide });
  const hollow = std(0x020101, 1);
  const thread = std(0x1c0e06, 0.8);
  const ember = std(0x180300, 0.4, { emissive: 0xff5018, emissiveIntensity: 1.2 });
  const steel = std(0xaab2b4, 0.28, { metalness: 0.85 });
  const cloak = put(body, loft([
    [0.02, 0.44, 0.4, -0.08], [0.25, 0.34, 0.31, -0.05], [0.6, 0.235, 0.21, -0.02], [0.95, 0.175, 0.15, 0], [1.2, 0.2, 0.15, 0], [1.42, 0.235, 0.145, -0.01], [1.53, 0.18, 0.12, -0.02], [1.6, 0.075, 0.07, -0.02],
  ], { rows: 80, seg: 90, fold: (q, y) => { const k = Math.max(0, 1 - y / 1.2); return 0.035 * k * Math.sin(q * 8 + Math.sin(y * 5)) + 0.02 * k * Math.sin(q * 17 + 1) + 0.004 * Math.sin(q * 5 + y * 20); } }), dark);
  // Vạt rách tỏa ra dưới gấu
  const rags = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    const g = pivot(body, Math.cos(a) * 0.36, 0.24, Math.sin(a) * 0.32 - 0.07);
    g.rotation.y = -a + Math.PI / 2;
    const s = new THREE.Shape();
    s.moveTo(-0.075, 0.05); s.lineTo(0.075, 0.05); s.lineTo(0.03, -0.16 - (i % 3) * 0.035); s.lineTo(-0.012, -0.1); s.lineTo(-0.045, -0.2);
    put(g, new THREE.ShapeGeometry(s), dark);
    return g;
  });
  // Lớp da phủ vai, khâu chằng chịt
  put(body, loft([[1.2, 0.215, 0.165, 0], [1.32, 0.238, 0.168, -0.004], [1.44, 0.245, 0.155, -0.01], [1.545, 0.175, 0.125, -0.018], [1.6, 0.085, 0.078, -0.02]], { rows: 26, seg: 60, fold: (q, y) => 0.012 * Math.sin(q * 6 + 1) * Math.max(0, (1.36 - y) / 0.16) + 0.003 * Math.sin(q * 13 + y * 40) }), hide);
  for (let i = 0; i < 9; i++) { const m = put(body, new THREE.CapsuleGeometry(0.0035, 0.045, 4, 6), thread, 0.02 + (i % 2) * 0.012, 1.23 + i * 0.037, 0.168 - Math.max(0, i - 5) * 0.012, false); m.rotation.z = i % 2 ? 0.9 : -0.9; }
  const head = pivot(body, 0, 1.66, 0.0);
  // Mặt: tấm da căng lên khối tròn, chảy xệ xuống cằm
  const skull = new THREE.SphereGeometry(0.15, 60, 46);
  const p = skull.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    let [x, y, z] = [p.getX(i) * 0.82, p.getY(i) * 1.15, p.getZ(i) * 0.9];
    if (z > 0) {
      for (const s of [-1, 1]) z -= 0.05 * Math.exp(-(((x - s * 0.047) / 0.026) ** 2 + ((y - 0.03 - s * 0.006) / 0.024) ** 2));
      z += 0.016 * Math.exp(-((x / 0.014) ** 2 + ((y + 0.012) / 0.04) ** 2));
      z -= 0.045 * Math.exp(-((x / 0.03) ** 2 + ((y + 0.088) / 0.034) ** 2));
      z += 0.004 * Math.sin(y * 130 + Math.sin(x * 40) * 2) * Math.exp(-(((y - 0.1) / 0.05) ** 2));
    }
    if (y < -0.05) { const k = (-0.05 - y) / 0.12; y -= k * 0.05; x *= 1 - k * 0.25; }
    p.setXYZ(i, x, y, z);
  }
  skull.computeVertexNormals();
  put(head, skull, hide);
  for (const s of [-1, 1]) {
    put(head, new THREE.SphereGeometry(0.024, 20, 14), hollow, s * 0.047, 0.031 + s * 0.006, 0.09, false).scale.set(1.1, 0.95, 0.7);
    put(head, new THREE.SphereGeometry(0.005, 10, 8), ember, s * 0.047, 0.03 + s * 0.006, 0.108, false);
  }
  const mouth = put(head, new THREE.SphereGeometry(0.03, 22, 16), hollow, 0, -0.092, 0.082, false);
  // Chỉ khâu mép và một đường dọc trán
  const stitches: [number, number, number, number][] = [];
  for (let i = 0; i < 6; i++) stitches.push([-0.032 + i * 0.013, -0.07 - Math.abs(i - 2.5) * 0.006, 0.112, 0.15]);
  for (let i = 0; i < 6; i++) stitches.push([0.022 + Math.sin(i) * 0.003, 0.07 + i * 0.016, 0.122 - i * 0.009, 1.5]);
  for (const [x, y, z, r] of stitches) put(head, new THREE.CapsuleGeometry(0.0022, 0.022, 4, 6), thread, x, y, z, false).rotation.z = r;
  // Mép da thừa bay sau gáy
  const flap = pivot(head, 0, 0.1, -0.1);
  put(flap, loft([[-0.42, 0.05, 0.008], [-0.28, 0.11, 0.012], [-0.1, 0.125, 0.03], [0.04, 0.09, 0.05]], { rows: 24, seg: 30, fold: (q, y) => 0.008 * Math.sin(q * 5 + y * 26) }), hide);
  const arms = [1, -1].map((s) => {
    const root = pivot(body, s * 0.225, 1.44, 0);
    const c = chain(root, 7, 0.135, 0.05, 0.03, 0.62, hide);
    const palm = pivot(c[6]!, 0, -0.135);
    put(palm, loft([[-0.1, 0.03, 0.01], [-0.05, 0.043, 0.014], [0.02, 0.028, 0.017]], { rows: 12, seg: 18 }), hide);
    const fingers = [0, 1, 2, 3, 4].map((i) => { const f = pivot(palm, (i - 2) * 0.018, i ? -0.09 : -0.04); put(f, taperTube([v3(0, 0.01, 0), v3(0, -0.09, 0.008), v3(0, -0.19 + Math.abs(i - 2) * 0.014, -0.004)], (k) => 0.0085 - 0.005 * k, 16, 7), hide, 0, 0, 0, false); f.rotation.z = (i - 2) * 0.12; return f; });
    return { root, c, fingers, palm, s };
  });
  // Dao cong nằm trong tay phải
  const knife = pivot(arms[1]!.palm, 0, -0.08, 0.03);
  const edge = new THREE.Shape();
  edge.moveTo(0, -0.022); edge.quadraticCurveTo(0.19, -0.045, 0.32, 0.07); edge.quadraticCurveTo(0.18, 0.028, 0, 0.026);
  const blade = put(knife, new THREE.ExtrudeGeometry(edge, { depth: 0.006, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }), steel, 0, 0, 0.06);
  blade.rotation.y = -Math.PI / 2;
  const grip = put(knife, new THREE.CapsuleGeometry(0.018, 0.12, 6, 12), thread);
  grip.rotation.x = Math.PI / 2;
  const mist = smoke(body, [[0, 0.2, 0, 1.7], [0.28, 0.7, -0.1, 1.2], [-0.28, 1.0, -0.12, 1.2], [0.05, 1.45, -0.22, 1.0], [0, 0.5, 0.25, 1.0]], 0x050304, 0.8);
  const mats = [hide, dark, hollow, thread, ember, steel];
  const last = new THREE.Vector3();
  let t = 0;
  let hit = 0;
  let presence = 0;
  let mood = CALM;
  let mode = '';
  let drift = 0;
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
      const v = dt > 0 ? Math.min(4, last.distanceTo(object.position) / dt) : 0;
      last.copy(object.position);
      drift = approach(drift, v, dt * 6);
      const w = mood.windup;
      const cling = mode === 'cling';
      body.position.y = Math.sin(t * 1.4) * 0.03 + (cling ? -0.75 : 0);
      body.rotation.x = 0.06 + drift * 0.05 - w * 0.12;
      body.rotation.z = Math.sin(t * 0.9) * 0.05;
      cloak.rotation.y = Math.sin(t * 0.7) * 0.12;
      rags.forEach((r, i) => { r.rotation.x = 0.25 + Math.sin(t * 2.2 + i * 1.1) * 0.22 + drift * 0.08; });
      head.rotation.set(0.1 - w * 0.25, Math.sin(t * 0.6) * 0.18, Math.sin(t * 0.8) > 0.55 ? 0.42 : Math.sin(t * 1.1) * 0.1);
      flap.rotation.x = 0.35 + Math.sin(t * 2) * 0.12 + drift * 0.12;
      mouth.scale.set(0.85, 1.0 + w * 1.0 + 0.12 * Math.sin(t * 2.6), 0.6);
      for (const { root, c, fingers, s } of arms) {
        const armed = s < 0;
        const lift = cling ? -1.5 : w > 0 ? (armed ? -2.5 : -1.35) : -0.35;
        root.rotation.x = approach(root.rotation.x, lift, dt * 12);
        root.rotation.z = s * (cling ? -0.4 : 0.24);
        // Sóng chạy dọc cánh tay: chỗ nào cũng gập được
        c.forEach((q, i) => {
          if (!i) return;
          q.rotation.x = approach(q.rotation.x, (w > 0 ? 0.04 : -0.13) + Math.sin(t * 2.6 - i * 0.9 + s) * 0.16, dt * 12);
          q.rotation.z = Math.sin(t * 1.9 - i * 0.8 + s * 2) * 0.13 + (cling ? s * -0.28 : 0);
        });
        fingers.forEach((f, i) => { f.rotation.x = armed ? -1.25 : -0.15 - 0.3 * Math.sin(t * 3.2 + i * 0.9); });
      }
      ember.emissiveIntensity = 1 + w * 4 + (mood.angry ? 1 : 0);
      hide.emissive.setHex(mood.angry ? 0x240a02 : 0x000000).lerp(FLASH, hit * 0.3);
      mist(t, presence);
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Âm Khuyển: con chó đen cao ngang ngực người, sườn hằn xương, bờm dựng như khói, mắt đỏ, mũi ướt sáng lên. */
export function createShadowHound(): Ghost {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0);
  const fur = std(0x0b0a0c, 0.88, { emissive: 0x020203 });
  const mane = std(0x050406, 0.95);
  const gum = std(0x3a0c0e, 0.4);
  const fang = std(0xd8ceb4, 0.32);
  const eye = std(0x1a0000, 0.3, { emissive: 0xff1e10, emissiveIntensity: 2.4 });
  const nose = std(0x0a0809, 0.42, { emissive: 0xffb040, emissiveIntensity: 0 });
  const claw = std(0x2a2620, 0.4);
  const spine = pivot(body, 0, 1.0);
  const lie = (g: THREE.BufferGeometry) => { g.rotateX(Math.PI / 2); return g; };
  // Thân: ngực sâu, bụng thót, xương sườn hằn từng chiếc
  put(spine, lie(loft([
    [-0.72, 0.03, 0.05, 0.02], [-0.64, 0.13, 0.17, 0.02], [-0.42, 0.145, 0.185, 0.0], [-0.16, 0.115, 0.15, -0.035], [0.1, 0.165, 0.24, 0.04], [0.32, 0.2, 0.31, 0.065], [0.52, 0.19, 0.28, 0.03], [0.68, 0.13, 0.19, -0.03], [0.76, 0.03, 0.05, -0.05],
  ], { rows: 90, seg: 56, fold: (q, y) => { const rib = y > -0.1 && y < 0.4 ? 0.011 * Math.sin(y * 62) * Math.max(0, Math.abs(Math.cos(q))) : 0; return rib + 0.004 * Math.sin(q * 23 + y * 40); } })), fur);
  const neck = pivot(spine, 0, 0.09, 0.6);
  neck.rotation.x = 0.95;
  put(neck, loft([[-0.14, 0.17, 0.2], [0.05, 0.148, 0.18], [0.24, 0.118, 0.14], [0.36, 0.09, 0.1]], { rows: 26, seg: 36, fold: (q, y) => 0.006 * Math.sin(q * 15 + y * 30) }), fur);
  const head = pivot(neck, 0, 0.36, 0.02);
  const cranium = put(head, new THREE.SphereGeometry(0.14, 34, 26), fur, 0, 0.0, 0.03);
  cranium.scale.set(0.98, 0.84, 1.12);
  const muzzle = put(head, lie(loft([[0, 0.095, 0.082, 0], [0.09, 0.075, 0.062, 0.004], [0.2, 0.06, 0.048, 0.006], [0.27, 0.05, 0.04, 0.002], [0.295, 0.02, 0.018, 0]], { rows: 30, seg: 34, square: 2.4, fold: (q, y) => 0.0035 * Math.sin(y * 105 + 1) * Math.max(0, -Math.sin(q)) })), fur, 0, -0.022, 0.1);
  muzzle.rotation.x = 0.07;
  const snout = put(head, new THREE.SphereGeometry(0.031, 22, 16), nose, 0, -0.014, 0.392, false);
  snout.scale.set(1.2, 0.85, 0.85);
  for (const s of [-1, 1]) put(head, new THREE.SphereGeometry(0.008, 10, 8), mane, s * 0.018, -0.018, 0.415, false);
  // Hàm trên và hàm dưới đều có răng
  put(head, lie(loft([[0.02, 0.066, 0.012], [0.16, 0.05, 0.011], [0.265, 0.034, 0.008]], { rows: 10, seg: 20 })), gum, 0, -0.074, 0.1, false);
  const jaw = pivot(head, 0, -0.082, 0.09);
  put(jaw, lie(loft([[-0.02, 0.07, 0.032], [0.1, 0.054, 0.026], [0.2, 0.04, 0.021], [0.25, 0.012, 0.009]], { rows: 20, seg: 26 })), fur, 0, -0.024, 0);
  put(jaw, lie(loft([[0.0, 0.05, 0.012], [0.12, 0.038, 0.011], [0.21, 0.022, 0.006]], { rows: 10, seg: 20 })), gum, 0, 0.002, 0, false);
  const tongue = put(jaw, lie(loft([[0.0, 0.028, 0.007], [0.12, 0.026, 0.006], [0.23, 0.02, 0.004], [0.25, 0.004, 0.002]], { rows: 12, seg: 16 })), std(0x6a1c22, 0.35), 0, 0.014, 0, false);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const big = i === 5 ? 2.5 : 1 + (i % 2) * 0.35;
    const z = 0.03 + i * 0.03;
    const x = s * (0.058 - i * 0.0042);
    put(head, new THREE.ConeGeometry(0.0068, 0.024 * big, 7), fang, x, -0.078 - 0.011 * big, 0.1 + z, false).rotation.x = Math.PI;
    put(jaw, new THREE.ConeGeometry(0.006, 0.02 * (i === 6 ? 2.3 : big * 0.8), 7), fang, x * 0.86, 0.012 + 0.006 * big, z, false);
  }
  for (const s of [-1, 1]) {
    // Gờ mày che nửa mắt
    put(head, new THREE.SphereGeometry(0.0165, 18, 12), eye, s * 0.07, 0.033, 0.142, false).scale.set(1, 0.7, 0.6);
    const brow = put(head, new THREE.CapsuleGeometry(0.0145, 0.056, 6, 12), fur, s * 0.068, 0.057, 0.14);
    brow.rotation.set(0.2, s * 0.5, Math.PI / 2 + s * 0.5);
    const ear = put(head, loft([[0, 0.044, 0.018], [0.08, 0.036, 0.013], [0.17, 0.014, 0.008], [0.2, 0.002, 0.002]], { rows: 14, seg: 16 }), fur, s * 0.088, 0.075, -0.02);
    ear.rotation.set(-0.55, 0, -s * 0.42);
  }
  // Bờm: từng chùm lông nhọn từ gáy chạy xuống lưng
  const tufts: { m: THREE.Mesh; rx: number }[] = [];
  const spike = new THREE.ConeGeometry(0.022, 0.2, 5);
  spike.translate(0, 0.09, 0);
  for (let i = 0; i < 74; i++) {
    const k = (i % 37) / 36;
    const row = Math.floor(i / 37);
    const z = 0.62 - k * 1.2;
    const x = ((i * 7) % 5 - 2) * 0.026;
    const m = put(spine, spike, mane, x, 0.19 + 0.06 * Math.exp(-(((z - 0.35) / 0.25) ** 2)) - Math.abs(x) * 0.6 - (z < 0 ? 0.03 : 0), z + row * 0.015);
    const rx = -1.05 - (i % 3) * 0.13;
    m.rotation.set(rx, 0, -x * 6);
    m.scale.setScalar(0.65 + 0.75 * Math.exp(-(((z - 0.4) / 0.32) ** 2)) + (i % 4) * 0.07);
    tufts.push({ m, rx });
  }
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2;
    const m = put(neck, spike, mane, Math.cos(a) * 0.15, 0.02 + (i % 4) * 0.075, Math.sin(a) * 0.17);
    m.rotation.set(-Math.sin(a) * -0.5 + Math.PI * 0.9, 0, Math.cos(a) * 0.42);
    m.scale.setScalar(0.8 + (i % 3) * 0.18);
  }
  const legs = ([[1, 1], [-1, 1], [1, -1], [-1, -1]] as const).map(([s, f]) => {
    const front = f > 0;
    const a = pivot(spine, s * 0.13, front ? -0.05 : 0.02, front ? 0.42 : -0.5);
    put(a, loft([[-0.42, 0.045, 0.052], [-0.22, 0.066, front ? 0.085 : 0.115], [0, 0.082, front ? 0.12 : 0.15], [0.1, 0.03, 0.05]], { rows: 22, seg: 26, fold: (q, y) => 0.003 * Math.sin(q * 11 + y * 40) }), fur);
    const b = pivot(a, 0, -0.41);
    put(b, loft([[-0.44, 0.03, 0.034], [-0.24, 0.03, 0.036], [-0.04, 0.043, 0.052], [0.04, 0.03, 0.036]], { rows: 20, seg: 22 }), fur);
    const paw = pivot(b, 0, -0.45);
    const pad = put(paw, new THREE.SphereGeometry(0.066, 22, 14), fur, 0, 0.0, 0.035);
    pad.scale.set(1, 0.6, 1.35);
    for (let i = 0; i < 4; i++) { put(paw, new THREE.SphereGeometry(0.024, 12, 10), fur, (i - 1.5) * 0.032, -0.004, 0.106 - Math.abs(i - 1.5) * 0.012); put(paw, new THREE.ConeGeometry(0.0075, 0.045, 7), claw, (i - 1.5) * 0.034, -0.012, 0.142 - Math.abs(i - 1.5) * 0.012, false).rotation.x = Math.PI / 2 + 0.35; }
    return { a, b, paw, front, phase: (s > 0) === front ? 0 : Math.PI };
  });
  const tail = pivot(spine, 0, 0.06, -0.68);
  put(tail, taperTube([v3(0, 0, 0.04), v3(0, -0.02, -0.18), v3(0, -0.16, -0.36), v3(0, -0.2, -0.58)], (k) => 0.045 - 0.036 * k, 26, 10), fur);
  const mist = smoke(body, [[0, 0.3, 0.3, 1.5], [0.15, 0.7, -0.4, 1.4], [-0.15, 1.15, 0.2, 1.2], [0, 0.4, -0.7, 1.2], [0, 1.3, 0.5, 0.8]], 0x030204, 0.75);
  const mats = [fur, mane, gum, fang, eye, nose, claw, tongue.material as THREE.Material];
  const last = new THREE.Vector3();
  let t = 0;
  let hit = 0;
  let presence = 0;
  let mood = CALM;
  let mode = '';
  let gait = 0;
  let speed = 0;
  let low = 0;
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
      const v = dt > 0 ? Math.min(6, last.distanceTo(object.position) / dt) : 0;
      last.copy(object.position);
      speed = approach(speed, v, dt * 9);
      gait += speed * dt * 3.4;
      const run = Math.min(1, speed / 2.6);
      const w = mood.windup;
      const dazed = mode === 'calm' ? 1 : 0;
      // Lấy đà thì hạ thấp vai, dồn lực ra chân sau
      low = approach(low, w > 0 ? 1 : 0, dt * 9);
      spine.position.y = 1.0 - low * 0.17 + Math.abs(Math.sin(gait)) * 0.03 * run + Math.sin(t * 2.2) * 0.008;
      spine.rotation.x = low * 0.14 + Math.sin(gait) * 0.03 * run;
      for (const { a, b, paw, front, phase } of legs) {
        const s = Math.sin(gait + phase) * 0.6 * run;
        const bend = low * (front ? 0.55 : 0.62);
        a.rotation.x = (front ? 0.12 : -0.28) + s - bend;
        b.rotation.x = (front ? -0.12 : 0.5) + Math.max(0, Math.cos(gait + phase)) * 0.7 * run * (front ? -1 : 1) + (front ? bend * 1.2 : bend * 1.15);
        paw.rotation.x = -(a.rotation.x + b.rotation.x + spine.rotation.x);
      }
      neck.rotation.x = approach(neck.rotation.x, dazed ? 0.75 : 1.12 + low * 0.3 - run * 0.08, dt * 8);
      head.rotation.set(-neck.rotation.x + 0.1 + (dazed ? Math.sin(t * 1.3) * 0.08 : 0), Math.sin(t * 0.7) * 0.1 + w * Math.sin(t * 30) * 0.03, dazed ? 0.22 * Math.sin(t * 0.9) : 0);
      jaw.rotation.x = 0.1 + w * 0.55 + 0.05 * Math.sin(t * 5) + (mood.stunned ? 0.3 : 0);
      tail.rotation.set(low * 0.4, Math.sin(t * 1.7) * 0.25, 0);
      for (const [i, { m, rx }] of tufts.entries()) m.rotation.x = rx + low * 0.5 + Math.sin(t * 3 + i) * 0.05;
      eye.emissiveIntensity = dazed ? 0.35 : 2.2 + w * 3;
      nose.emissiveIntensity = dazed ? 1.3 + Math.sin(t * 9) * 0.7 : 0;
      fur.emissive.setHex(mood.angry ? 0x1c0402 : 0x020203).lerp(FLASH, hit * 0.28);
      mist(t, presence);
      fade(mats, presence);
    },
    dispose: () => { spike.dispose(); disposeTree(object); },
  };
}
