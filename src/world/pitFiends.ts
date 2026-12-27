import * as THREE from 'three';
import type { Ghost } from './actors';
import { taperTube } from './animals';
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
/** Dấu ngón tay nặn trên đất. */
function knead(g: THREE.BufferGeometry, k: number): THREE.BufferGeometry {
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const n = 1 + k * (Math.sin(x * 47 + y * 31) * Math.cos(z * 41 - y * 23) + 0.5 * Math.sin(y * 83 + x * 61));
    p.setXYZ(i, x * n, y, z * n);
  }
  g.computeVertexNormals();
  return g;
}

/** Búp Bê Bùn: cao tới đầu gối người lớn, đất nứt nẻ lẫn tóc và móng tay, hai hốc mắt rỗng, miệng rạch cười. */
export function createMudDoll(): Ghost {
  const object = new THREE.Group();
  const map = tex.dryClay();
  const clay = std(map ? 0xc8b8a4 : 0x6b4a30, 0.95, { ...(map ? { map, bumpMap: map, bumpScale: 6 } : {}) });
  const wet = std(0x3a2114, 0.45);
  const dark = std(0x050302, 1);
  const ember = std(0x140200, 0.4, { emissive: 0xff3c14, emissiveIntensity: 0.9 });
  const nail = std(0x8f7c5c, 0.5);
  const hairMat = std(0x0c0a09, 0.7);
  const thread = std(0x8a100c, 0.75);
  const body = pivot(object, 0, 0);
  const trunk = pivot(body, 0, 0.17);
  put(trunk, knead(loft([[-0.03, 0.06, 0.055], [0.02, 0.118, 0.1], [0.12, 0.122, 0.103], [0.21, 0.09, 0.078], [0.26, 0.045, 0.045]], { rows: 30, seg: 34 }), 0.035), clay);
  for (const y of [0.05, 0.2]) put(trunk, new THREE.TorusGeometry(y > 0.1 ? 0.098 : 0.124, 0.006, 8, 40), thread, 0, y, 0).rotation.x = Math.PI / 2;
  const head = pivot(trunk, 0, 0.25);
  const skull = new THREE.SphereGeometry(0.142, 44, 32);
  const p = skull.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    let [x, y, z] = [p.getX(i) * 1.05, p.getY(i) * 0.98, p.getZ(i) * 0.95];
    if (z > 0) {
      for (const s of [-1, 1]) {
        z -= 0.075 * Math.exp(-(((x - s * 0.053) / 0.034) ** 2 + ((y - 0.02) / (s > 0 ? 0.036 : 0.027)) ** 2));
        z += 0.012 * Math.exp(-(((x - s * 0.078) / 0.03) ** 2 + ((y + 0.035) / 0.025) ** 2));
      }
      z += 0.018 * Math.exp(-((x / 0.014) ** 2 + ((y + 0.012) / 0.022) ** 2));
      z -= 0.022 * Math.exp(-(((y + 0.062 - x * x * 5.5) / 0.0085) ** 2)) * (Math.abs(x) < 0.085 ? 1 : 0);
    }
    p.setXYZ(i, x, y, z);
  }
  put(head, knead(skull, 0.016), clay, 0, 0.12, 0);
  for (const s of [-1, 1]) {
    put(head, new THREE.SphereGeometry(0.034, 20, 14), dark, s * 0.054, 0.14, 0.078, false).scale.set(1, s > 0 ? 1.12 : 0.85, 0.6);
    put(head, new THREE.SphereGeometry(0.0038, 10, 8), ember, s * 0.052, 0.134, 0.1, false);
    // Hai vệt đen chảy từ hốc mắt xuống
    put(head, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.056, 0.115, 0.112), new THREE.Vector3(s * 0.06, 0.09, 0.121), new THREE.Vector3(s * 0.058, 0.05, 0.113)]), 12, 0.0042, 6), dark, 0, 0, 0, false);
  }
  // Miệng rạch: ống tối cong, găm vài mảnh móng tay làm răng
  const mouth = (x: number) => new THREE.Vector3(x, 0.058 + x * x * 5.5, Math.sqrt(Math.max(0, 0.128 ** 2 - x * x)) * 0.955);
  put(head, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-0.1, -0.06, 0, 0.06, 0.1].map(mouth)), 40, 0.0115, 8), dark, 0, 0, 0, false);
  for (let i = 0; i < 11; i++) { const q = mouth(-0.08 + i * 0.016); const m = put(head, new THREE.SphereGeometry(0.0075, 10, 8), nail, q.x, q.y + (i % 2 ? 0.007 : -0.006), q.z + 0.006, false); m.scale.set(0.5, 1.0 + (i % 3) * 0.2, 0.35); m.rotation.z = (i % 3 - 1) * 0.25; }
  for (let i = 0; i < 64; i++) {
    const a = i * 2.4;
    const r = 0.03 + (i % 7) * 0.014;
    const s = new THREE.Vector3(Math.cos(a) * r, 0.12 + Math.sqrt(Math.max(0, 0.137 ** 2 - r * r)), Math.sin(a) * r - 0.02);
    const e = s.clone().add(new THREE.Vector3(Math.cos(a) * 0.075, -0.02 - (i % 5) * 0.028, Math.sin(a) * 0.075 - 0.02));
    put(head, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(s, s.clone().lerp(e, 0.5).add(new THREE.Vector3(0, 0.045, 0)), e), 8, 0.0022, 5), hairMat, 0, 0, 0, false);
  }
  const limbs = [1, -1].map((s) => {
    const a = pivot(trunk, s * 0.1, 0.19);
    put(a, knead(loft([[-0.25, 0.01, 0.01], [-0.23, 0.027, 0.02], [-0.19, 0.02, 0.018], [-0.09, 0.021, 0.021], [0, 0.03, 0.03], [0.03, 0.01, 0.01]], { rows: 18, seg: 18 }), 0.05), clay);
    for (let i = 0; i < 4; i++) put(a, new THREE.ConeGeometry(0.0055, 0.05, 6), nail, (i - 1.5) * 0.012, -0.268, 0.004).rotation.x = Math.PI;
    a.rotation.z = s * 0.5;
    const l = pivot(body, s * 0.055, 0.18);
    put(l, knead(loft([[-0.18, 0.034, 0.05, 0.014], [-0.15, 0.034, 0.046, 0.008], [-0.1, 0.024, 0.026, 0], [0.02, 0.036, 0.038, 0]], { rows: 16, seg: 20 }), 0.04), i2(s) ? wet : clay);
    return { a, l, s };
  });
  function i2(s: number): boolean { return s > 0; }
  const mats = [clay, wet, dark, ember, nail, hairMat, thread];
  let t = 0;
  let hit = 0;
  let presence = 0;
  let mood = CALM;
  let mode = '';
  const last = new THREE.Vector3();
  let gait = 0;
  let speed = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    animate(dt) {
      t += dt * (mood.stunned ? 0.05 : 1);
      hit = Math.max(0, hit - dt * 6);
      const v = dt > 0 ? Math.min(5, last.distanceTo(object.position) / dt) : 0;
      last.copy(object.position);
      speed = approach(speed, v, dt * 10);
      gait += speed * dt * 7;
      const w = mood.windup;
      const run = Math.min(1, speed / 2);
      body.position.y = Math.abs(Math.sin(gait)) * 0.05 * run + w * 0.04;
      body.rotation.z = Math.sin(gait) * 0.1 * run;
      body.rotation.x = run * 0.2 - w * 0.25;
      // Đầu ngoẹo hẳn sang một bên rồi giật lại
      head.rotation.z = Math.sin(t * 0.8) > 0.6 ? 0.55 : Math.sin(t * 1.7) * 0.06;
      head.rotation.y = mood.stunned ? 0 : Math.sin(t * 2.3) * 0.12 + w * Math.sin(t * 46) * 0.12;
      for (const { a, l, s } of limbs) {
        l.rotation.x = Math.sin(gait + (s > 0 ? 0 : Math.PI)) * 0.95 * run;
        a.rotation.x = approach(a.rotation.x, w > 0 || mode === 'rush' ? -2.3 + Math.sin(t * 20) * 0.15 : -0.3 - l.rotation.x * 0.7, dt * 13);
      }
      clay.emissive.setHex(mood.angry ? 0x2c0803 : 0x000000).lerp(FLASH, hit * 0.3);
      ember.emissiveIntensity = 0.8 + w * 4;
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Huyết Thủy Quỷ: khuôn mặt người khổng lồ nặn bằng nước máu, trồi lên khỏi mặt hố. */
export function createBloodWater(): Ghost {
  const object = new THREE.Group();
  const bump = tex.ripples();
  bump?.repeat.set(2, 2);
  const blood = std(0x470507, 0.3, { emissive: 0x160102, side: THREE.DoubleSide, ...(bump ? { bumpMap: bump, bumpScale: 9 } : {}) });
  const deep = new THREE.MeshBasicMaterial({ color: 0x080001 });
  const glint = std(0x100000, 0.3, { emissive: 0xb01810, emissiveIntensity: 0.8 });
  const body = pivot(object, 0, 0);
  const column = put(body, loft([[-0.1, 1.05, 1.0], [0.06, 0.82, 0.76], [0.3, 0.5, 0.46], [0.65, 0.36, 0.34], [1.0, 0.4, 0.36], [1.25, 0.3, 0.28], [1.4, 0.06, 0.06]], { rows: 60, seg: 60, fold: (q, y) => 0.035 * Math.sin(q * 6 + y * 7) + 0.02 * Math.sin(q * 11 - y * 5) }), blood);
  const face = pivot(body, 0, 0.85, 0.18);
  const h = createHead('luc-phi', 'gia');
  h.hair.visible = false;
  h.group.traverse((o) => { if (o instanceof THREE.Mesh) { o.material = blood; o.castShadow = true; } });
  // Mặt chảy xệ như sáp: hai bên trễ xuống, gợn sóng theo dòng nước
  h.group.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const g = (o.geometry as THREE.BufferGeometry).clone();
    const q = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < q.count; i++) {
      const [x, y, z] = [q.getX(i), q.getY(i), q.getZ(i)];
      const sag = 0.012 * Math.sin(x * 95 + 1.3) * Math.max(0, 1 - Math.abs(y - 0.02) * 6) + 0.16 * Math.max(0, Math.abs(x) - 0.028) * (y < 0.09 ? 1 : 0.4);
      q.setXYZ(i, x * (1 + 0.035 * Math.sin(y * 70)), y - sag, z + 0.0035 * Math.sin(y * 120 + x * 60));
    }
    g.computeVertexNormals();
    o.geometry = g;
  });
  h.group.scale.set(5.2, 5.6, 4.6);
  face.add(h.group);
  // Tóc là những dòng nước chảy ngược ra sau
  for (let i = 0; i < 40; i++) {
    const a = ((i / 39) - 0.5) * 3.5;
    const x = Math.sin(a) * 0.42;
    const y = 0.72 + Math.cos(a) * 0.5;
    put(face, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x * 0.85, y - 0.04, 0.12), new THREE.Vector3(x * 1.2, y + 0.06, -0.15), new THREE.Vector3(x * 1.5, y - 0.38, -0.36), new THREE.Vector3(x * 1.7, y - 0.75 - ((i * 7) % 5) * 0.12, -0.3 + ((i * 3) % 4) * 0.06)]), 22, 0.02 + ((i * 5) % 4) * 0.009, 7), blood);
  }
  const eyes = h.eyes.map((e) => {
    const g = pivot(face, e.x * 5.2, e.y * 5.6, e.z * 4.6 + 0.02);
    put(g, new THREE.SphereGeometry(0.135, 28, 18), deep, 0, -0.02, -0.005, false).scale.set(1.15, 1.05, 0.6);
    for (let i = 0; i < 3; i++) put(g, new THREE.TorusGeometry(0.03 + i * 0.03, 0.0035, 6, 30, 2.6), glint, 0, -0.02, 0.079 - i * i * 0.0055, false).rotation.z = i * 2.1;
    return g;
  });
  // Miệng há gào không thành tiếng
  const mid = h.eyes.length ? h.eyes[0]!.clone().add(h.eyes[1]!).multiplyScalar(0.5) : new THREE.Vector3(0, 0.1, 0.08);
  const maw = put(face, new THREE.SphereGeometry(0.15, 28, 18), deep, 0, (mid.y - 0.075) * 5.6, mid.z * 4.6 + 0.07, false);
  const drops = Array.from({ length: 12 }, (_, i) => put(object, new THREE.SphereGeometry(0.03 + (i % 3) * 0.014, 10, 8), blood, 0, 0, 0, false));
  const mats = [blood, deep, glint];
  let t = 0;
  let hit = 0;
  let presence = 0;
  let mood = CALM;
  let mode = '';
  let up = 1;
  let flat = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    animate(dt) {
      t += dt * (mood.stunned ? 0.1 : 1);
      hit = Math.max(0, hit - dt * 6);
      const w = mood.windup;
      // Trong nghi thức nó nằm ngửa dưới mặt nước nhìn lên; bị nhử thì dựng dậy, hụt thì đổ sập
      const lie = mode === 'tide' || mode === 'lure';
      const down = mode === 'down';
      flat = approach(flat, lie ? 1 : 0, dt * 5);
      up = approach(up, lie ? 0.12 : down ? 0.42 : 1, dt * (down ? 12 : 6));
      column.scale.set(1 + (1 - up) * 0.5, Math.max(0.05, up * (1 + w * 0.12)), 1 + (1 - up) * 0.5);
      column.rotation.y = t * 0.7;
      face.position.set(0, 0.85 * up - flat * 0.18 + Math.sin(t * 1.6) * 0.04 + w * 0.12, 0.18 - flat * 0.55 + (mode === 'charge' ? 0.3 : 0));
      face.rotation.x = -flat * 1.45 + (mode === 'charge' ? 0.35 : down ? 0.75 : -w * 0.25) + Math.sin(t * 1.1) * 0.03;
      face.rotation.z = Math.sin(t * 0.7) * 0.07 + (down ? 0.3 : 0);
      face.scale.set(1 - w * 0.04, 1 + w * 0.12 + Math.sin(t * 3) * 0.015, 1);
      eyes.forEach((e, i) => { e.rotation.z = t * (i ? 3.2 : -3.2) * (1 + w * 3); });
      maw.scale.set(0.78 + w * 0.12, 0.95 + 0.12 * Math.sin(t * 2.2) + w * 0.65, 0.55);
      drops.forEach((d, i) => { const k = (t * 0.55 + i / 12) % 1; const a = i * 2.4; const r = 0.55 + (i % 4) * 0.1; d.position.set(Math.cos(a) * r, (lie ? 0.35 : 1.7 * up) * Math.sin(k * Math.PI), Math.sin(a) * r); });
      if (bump) bump.offset.set(t * 0.05, -t * 0.16);
      blood.emissive.setHex(mood.angry ? 0x480406 : 0x160102).lerp(FLASH, hit * 0.25);
      glint.emissiveIntensity = 1 + w * 3;
      fade(mats, presence, 0.97);
    },
    dispose: () => disposeTree(object),
  };
}

const ROWS = 52;
const SEG = 18;
/** Lươn Mặt Người: thân lươn to bằng bắp đùi bóng nhớt, đầu là khuôn mặt người tái xanh, tóc ướt bết. */
export function createFaceEel(): Ghost {
  const object = new THREE.Group();
  const map = tex.eelSkin();
  const hide = std(map ? 0x9a9484 : 0x3a3222, 0.2, { side: THREE.DoubleSide, ...(map ? { map, bumpMap: map, bumpScale: 0.8 } : {}) });
  const dark = std(0x060504, 0.15);
  const glow = std(0x0c0a02, 0.3, { emissive: 0xd8c040, emissiveIntensity: 0.9 });
  const socket = std(0x020101, 0.75);
  const hairMat = std(0x0a0908, 0.34);
  const tooth = std(0xb8ac8c, 0.35);
  const finMat = std(0x4a2a20, 0.35, { side: THREE.DoubleSide, emissive: 0x100402 });
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array((ROWS + 1) * (SEG + 1) * 3);
  const nor = new Float32Array(pos.length);
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= SEG; i++) {
    uv.push(i / SEG, j / 9);
    if (j < ROWS && i < SEG) { const k = j * (SEG + 1) + i; idx.push(k, k + 1, k + SEG + 1, k + 1, k + SEG + 2, k + SEG + 1); }
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const tube = put(object, geo, hide);
  tube.frustumCulled = false;
  const head = pivot(object, 0, 1.5);
  const h = createHead('luc-phi', 'gia');
  h.hair.visible = false;
  h.materials[0]!.color.setRGB(0.6, 0.78, 0.76);
  h.materials[0]!.roughness = 0.42;
  const [sx, sy, sz] = [1.6, 1.62, 1.5];
  h.group.scale.set(sx, sy, sz);
  h.group.position.set(0, -0.16, 0.02);
  head.add(h.group);
  // Da đầu lươn sau gáy, tóc ướt bết rủ xuống hai bên mặt
  put(head, loft([[-0.12, 0.105, 0.10, -0.075], [0.02, 0.128, 0.125, -0.07], [0.12, 0.13, 0.142, -0.05], [0.2, 0.108, 0.125, -0.04], [0.26, 0.06, 0.07, -0.04], [0.285, 0.002, 0.002, -0.04]], { rows: 34, seg: 44, fold: (q, y) => 0.0025 * Math.sin(q * 17 + y * 14) }), hairMat);
  for (let i = 0; i < 84; i++) {
    const a = ((i + 0.5) / 84 - 0.5) * 5.0;
    const s = Math.sin(a);
    const c = Math.cos(a);
    const long = 0.28 + ((i * 7) % 6) * 0.055;
    // Phía trước chừa khoảng giữa mặt
    const side = c > 0.55 ? Math.sign(s || 1) * Math.max(Math.abs(s), 0.62) : s;
    put(head, taperTube([
      new THREE.Vector3(s * 0.05, 0.275, -0.035 + c * 0.05), new THREE.Vector3(side * 0.13, 0.16, -0.045 + c * 0.135),
      new THREE.Vector3(side * 0.152, 0.0, -0.045 + c * 0.13), new THREE.Vector3(side * 0.165 + 0.028 * Math.sin(i * 3), -long, -0.03 + c * 0.13 + 0.02 * Math.cos(i * 5))], (k) => (0.0062 + (i % 3) * 0.0018) * Math.min(1, (1 - k) * 1.7 + 0.04), 16, 5), hairMat, 0, 0, 0, false);
  }
  const at = (e: THREE.Vector3) => new THREE.Vector3(e.x * sx, e.y * sy - 0.16, e.z * sz + 0.02);
  const eyes = h.eyes.map((e) => {
    const q = at(e);
    const g = pivot(head, q.x, q.y, q.z - 0.004);
    put(g, new THREE.SphereGeometry(0.03, 20, 14), socket, 0, 0, 0, false).scale.set(1.12, 0.85, 0.62);
    put(g, new THREE.SphereGeometry(0.0055, 10, 8), glow, 0, 0, 0.0165, false);
    return g;
  });
  // Miệng rách tới gò má, hai hàm răng kim
  const mid = h.eyes.length ? at(h.eyes[0]!).add(at(h.eyes[1]!)).multiplyScalar(0.5) : new THREE.Vector3(0, 0.05, 0.13);
  const jaw = pivot(head, 0, mid.y - 0.118, mid.z + 0.002);
  put(jaw, new THREE.SphereGeometry(0.062, 28, 18), socket, 0, 0, -0.012, false).scale.set(1.15, 0.5, 0.62);
  for (const up of [1, -1]) for (let i = 0; i < 12; i++) {
    const x = (i - 5.5) * 0.0108;
    const f = 1 - (x / 0.071) ** 2;
    const m = put(jaw, new THREE.ConeGeometry(0.0036, 0.021 + (i % 3) * 0.006, 6), tooth, x, up * (0.026 * Math.sqrt(Math.max(0, f)) - 0.006), 0.026 * f - 0.002, false);
    m.rotation.x = up > 0 ? Math.PI : 0;
  }
  // Vây mang xòe hai bên cổ
  const gills = [-1, 1].map((s) => {
    const g = pivot(head, s * 0.1, -0.17, -0.06);
    const shape2 = new THREE.Shape();
    shape2.moveTo(0, 0.09); shape2.quadraticCurveTo(0.15, 0.12, 0.2, 0.02); shape2.quadraticCurveTo(0.17, 0.0, 0.17, -0.05); shape2.quadraticCurveTo(0.12, -0.05, 0.1, -0.12); shape2.quadraticCurveTo(0.05, -0.09, 0, -0.1);
    const fin = put(g, new THREE.ShapeGeometry(shape2, 14), finMat);
    fin.scale.x = s;
    for (let i = 0; i < 5; i++) put(g, new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, 0.05 - i * 0.03, 0.002), new THREE.Vector3(s * (0.18 - i * 0.022), 0.06 - i * 0.042, 0.002)), 2, 0.0035, 5), hide, 0, 0, 0, false);
    return g;
  });

  const pts = Array.from({ length: 11 }, () => new THREE.Vector3());
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const P = new THREE.Vector3();
  const Q = new THREE.Vector3();
  const T = new THREE.Vector3();
  const Nn = new THREE.Vector3();
  const B = new THREE.Vector3();
  const shape = () => {
    Nn.set(0, 0, 1);
    for (let j = 0; j <= ROWS; j++) {
      const k = j / ROWS;
      curve.getPoint(k, P);
      curve.getPoint(Math.min(1, k + 0.01), Q);
      if (k > 0.985) { curve.getPoint(k - 0.01, T); T.subVectors(P, T); } else T.subVectors(Q, P);
      T.normalize();
      Nn.addScaledVector(T, -Nn.dot(T)).normalize();
      B.crossVectors(T, Nn);
      const r = (0.082 + 0.095 * Math.sin(Math.min(1, k * 1.7) * Math.PI * 0.6)) * Math.min(1, (1 - k) * 2.1 + 0.02) ** 0.85;
      for (let i = 0; i <= SEG; i++) {
        const a = (i / SEG) * Math.PI * 2 - Math.PI;
        const c = Math.cos(a);
        const s = Math.sin(a);
        // Vây lưng chạy dọc sống
        const rr = r * (1 + (c < -0.93 ? 0.55 * Math.min(1, k * 4) : 0));
        const o = (j * (SEG + 1) + i) * 3;
        for (const [n, ax] of (['x', 'y', 'z'] as const).entries()) { const d = Nn[ax] * c + B[ax] * s; pos[o + n] = P[ax] + d * rr; nor[o + n] = d; }
      }
    }
    geo.attributes.position!.needsUpdate = true;
    geo.attributes.normal!.needsUpdate = true;
  };
  const skins = h.materials;
  let t = 0;
  let hit = 0;
  let presence = 0;
  let mood = CALM;
  let mode = '';
  let tall = 1.45;
  let lean = 0;
  let salt = 0;
  let stretch = 0;
  let flat = 0;
  /** Dáng nằm bẹp khi da khô: cổ lượn một vòng rộng sát đất thay vì gập lại. */
  const LYING = [[0, 0.32, 0.62], [-0.14, 0.27, 0.42], [-0.34, 0.18, 0.18], [-0.3, 0.15, -0.2], [0.05, 0.15, -0.18]].map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const last = new THREE.Vector3();
  let swim = 0;
  const SALT = new THREE.Color(0xf0ece0);
  const base = hide.color.clone();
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
      swim += dt * (1.2 + v * 2.4) * (mood.stunned ? 0.06 : 1);
      const w = mood.windup;
      const dry = mode === 'dry';
      tall = approach(tall, dry ? 0.34 : mode === 'rise' ? 1.15 : mood.open ? 1.0 : 1.22 + w * 0.3, dt * 8);
      lean = approach(lean, dry ? 0.62 : w > 0 ? 0.08 : 0.42 + Math.min(0.2, v * 0.07), dt * 9);
      salt = approach(salt, dry ? 1 : mood.open ? 0.55 : 0, dt * 5);
      const sway = Math.sin(t * 1.3) * 0.09;
      // Cổ vươn ra trước rồi vòng ngược lại, thân cuộn một vòng dưới đất; bò nhanh thì duỗi ra sau
      stretch = approach(stretch, Math.min(1, v / 2.5), dt * 4);
      pts[0]!.set(sway, tall, lean);
      pts[1]!.set(sway * 0.9, tall * 0.9, lean - 0.2);
      pts[2]!.set(sway * 0.4, tall * 0.6, -0.3 - (tall - 0.4) * 0.12);
      pts[3]!.set(-0.06, tall * 0.28 + 0.06, -0.2);
      pts[4]!.set(0.1, 0.16, 0.12);
      flat = approach(flat, dry ? 1 : 0, dt * 7);
      LYING.forEach((q, i) => pts[i]!.lerp(q, flat));
      for (let i = 5; i < 11; i++) {
        const q = 0.5 + (i - 5) * 0.85 + Math.sin(swim) * 0.05;
        const r = 0.5 + (i - 5) * 0.03;
        const coil = [Math.sin(q) * r, Math.cos(q) * r - 0.12] as const;
        const line = [Math.sin(swim * 1.6 - i * 1.4) * 0.3, -0.1 - (i - 5) * 0.36] as const;
        pts[i]!.set(coil[0] + (line[0] - coil[0]) * stretch, 0.15 - (i - 5) * 0.022, coil[1] + (line[1] - coil[1]) * stretch);
      }
      shape();
      head.position.set(sway, tall + 0.05, lean + 0.05);
      jaw.scale.y = 0.75 + 0.12 * Math.sin(t * 2.4) + w * 1.3 + (dry ? 0.5 : 0);
      head.rotation.set((dry ? 0.35 : 0.12 - w * 0.3) + Math.sin(t * 0.9) * 0.05, 0, -sway * 1.2 + (w > 0 ? Math.sin(t * 38) * 0.05 : Math.sin(t * 0.6) * 0.12));
      gills.forEach((g, i) => { g.rotation.y = (i ? -1 : 1) * (0.75 - w * 0.75 + 0.12 * Math.sin(t * 5)); });
      eyes.forEach((e) => { e.scale.y = Math.sin(t * 0.8) > 0.985 ? 0.15 : 1 + w * 0.35; });
      hide.color.copy(base).lerp(SALT, salt * 0.55);
      hide.roughness = 0.16 + salt * 0.75;
      hide.emissive.setHex(mood.angry ? 0x240a02 : 0x000000).lerp(FLASH, hit * 0.25);
      skins[0]!.emissive.setHex(0x000000).lerp(FLASH, hit * 0.2);
      glow.emissiveIntensity = 0.9 + w * 4;
      fade([hide, dark, socket, glow, hairMat, tooth, finMat, ...skins], presence);
    },
    dispose: () => disposeTree(object),
  };
}
