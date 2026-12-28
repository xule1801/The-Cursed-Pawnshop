import * as THREE from 'three';
import type { Ghost } from './actors';
import { taperTube, v3 } from './animals';
import { arm, fabric, hand, leg, loft, pivot } from './body';
import { car } from './duongVang';
import { createHead } from './head';
import { disposeTree, makeMaterials } from './kit';
import { merged } from './props';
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

/** Vải gai thô: sợi ngang dọc thưa, ố nâu. */
const hemp = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => {
  g.fillStyle = '#a89878'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 128; i++) for (const v of [0, 1]) { g.strokeStyle = rnd() > 0.5 ? `rgba(56,42,24,${0.2 + rnd() * 0.3})` : `rgba(214,200,164,${0.15 + rnd() * 0.25})`; g.lineWidth = 1 + rnd() * 2.2; const p = i * 4 + rnd() * 2; g.beginPath(); if (v) { g.moveTo(p, 0); g.lineTo(p + rnd() * 5 - 2.5, h); } else { g.moveTo(0, p); g.lineTo(w, p + rnd() * 5 - 2.5); } g.stroke(); }
  for (let i = 0; i < 26; i++) { const x = rnd() * w; const y = rnd() * h; const r = 20 + rnd() * 70; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, 'rgba(52,34,16,.34)'); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }
});

/** Một con gián: thân bầu, cánh nâu bóng, sáu chân, hai râu. Đầu hướng +z. */
export function roachGeometry(k = 1): THREE.BufferGeometry {
  const list: THREE.BufferGeometry[] = [];
  const body = new THREE.SphereGeometry(0.02, 12, 8); body.scale(0.72, 0.4, 1.5); body.translate(0, 0.012, 0); list.push(body);
  const head = new THREE.SphereGeometry(0.009, 8, 6); head.translate(0, 0.011, 0.031); list.push(head);
  for (const s of [-1, 1]) {
    for (const z of [-0.012, 0.004, 0.018]) { const l = new THREE.BoxGeometry(0.024, 0.0022, 0.0022); l.rotateZ(-s * 0.35); l.rotateY(s * z * 26); l.translate(s * 0.022, 0.009, z * 1.3); list.push(l); }
    const a = new THREE.BoxGeometry(0.0012, 0.0012, 0.036); a.rotateX(-0.25); a.rotateY(s * 0.4); a.translate(s * 0.011, 0.017, 0.053); list.push(a);
  }
  const g = merged(list); g.scale(k, k, k); return g;
}

/** Khoác Gai Phúng Sát: áo tang vải gai trùm kín, trong mũ chỉ có tóc ướt với gián bò, tay lông lá thò từ ống tay. Mặt hướng +z. */
export function createHempMourner(): Ghost {
  const object = new THREE.Group(); object.name = 'tang-sat';
  const map = hemp();
  const cloth = std(map ? 0xffffff : 0xa89878, 0.98, { side: THREE.DoubleSide, emissive: 0x0a0805, ...(map ? { map } : {}) });
  const dark = std(0x070506, 0.9, { side: THREE.DoubleSide });
  const hair = std(0x0b0c0f, 0.22, { emissive: 0x020304 });
  const skin = std(0x5c5048, 0.7, { emissive: 0x060403 });
  const shell = std(0x5a2a10, 0.22, { emissive: 0x180802, metalness: 0.2 });
  const cord = std(0x0c0a0a, 0.8);
  const note = std(0xc8a860, 0.9, { side: THREE.DoubleSide, emissive: 0x241804 });
  const eye = new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true });
  const body = pivot(object, 0, 0); const torso = pivot(body, 0, 0.95);
  // Áo tang: gấu rách không đều, xẻ trước ngực
  const rag = (q: number, y: number) => 0.02 * Math.sin(q * 9 + y * 5) * Math.max(0, 0.6 - y) + 0.03 * Math.sin(q * 5 + 1) * Math.max(0, -y);
  { const g = loft([[-0.93, 0.43, 0.38], [-0.6, 0.34, 0.29], [-0.2, 0.245, 0.2], [0.08, 0.2, 0.155], [0.3, 0.225, 0.15], [0.44, 0.2, 0.125], [0.5, 0.11, 0.1], [0.54, 0.08, 0.08]], { rows: 80, seg: 90, fold: rag }); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.85) p.setY(i, p.getY(i) + 0.09 * Math.abs(Math.sin(Math.atan2(p.getX(i), p.getZ(i)) * 11))); put(torso, g, cloth); }
  put(torso, new THREE.TorusGeometry(0.212, 0.014, 8, 50), cord, 0, 0.03, 0).rotation.x = Math.PI / 2; torso.children.at(-1)!.scale.set(1, 0.8, 1);
  for (const s of [-1, 1]) put(torso, taperTube([v3(s * 0.03, 0.03, 0.17), v3(s * 0.05, -0.14, 0.215), v3(s * 0.035, -0.42, 0.265)], () => 0.011, 20, 6), cord);
  // Mũ gai nhọn, lòng mũ tối đen
  const head = pivot(torso, 0, 0.55, 0.01);
  put(head, loft([[-0.06, 0.15, 0.15], [0.05, 0.145, 0.155], [0.16, 0.132, 0.15], [0.27, 0.09, 0.115], [0.38, 0.032, 0.05], [0.42, 0.006, 0.01]], { rows: 44, seg: 60, from: 0.72, to: Math.PI * 2 - 0.72, fold: (q, y) => 0.006 * Math.sin(q * 8 + y * 20) }), cloth);
  put(head, new THREE.SphereGeometry(0.118, 30, 22), dark, 0, 0.1, -0.012);
  const eyes = [-1, 1].map((s) => put(head, new THREE.SphereGeometry(0.011, 12, 10), eye, s * 0.038, 0.115, 0.1, false));
  const locks = Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * 0.16; const o = pivot(head, Math.sin(a) * 0.09, 0.17, 0.085); put(o, taperTube([v3(0, 0, 0), v3(Math.sin(a) * 0.02, -0.12, 0.03), v3(Math.sin(a) * 0.03, -0.36, 0.035), v3(Math.sin(a) * 0.05, -0.56 - (i % 3) * 0.09, 0.03)], (k) => 0.014 * (1 - k * 0.8), 26, 7), hair); return o; });
  // Gián bò trên áo
  const roaches = Array.from({ length: 26 }, (_, i) => { const m = put(torso, roachGeometry(1.25), shell, 0, 0, 0, false); return { m, a: i * 2.4, y: -0.75 + (i / 26) * 1.2, v: i % 2 ? 1 : -1 }; });
  // Tay dài lông lá, ống tay thụng
  const armL = arm(torso, skin, 1, 0.98); const armR = arm(torso, skin, -1, 0.98);
  for (const a of [armL, armR]) {
    a.b.scale.y = 1.28;
    put(a.a, loft([[-0.3, 0.115, 0.12], [-0.12, 0.08, 0.085], [0, 0.068, 0.074], [0.05, 0.02, 0.024]], { rows: 26, seg: 34, fold: (q, y) => 0.008 * Math.sin(q * 7 + y * 30) }), cloth);
    put(a.b, merged(Array.from({ length: 70 }, (_, i) => { const q = i * 2.4; const y = -0.03 - (i / 70) * 0.19; const g = new THREE.ConeGeometry(0.0022, 0.045, 3); g.rotateX(2.3); g.rotateY(q); g.translate(Math.sin(q) * 0.044, y, Math.cos(q) * 0.043); return g; })), hair, 0, 0, 0, false);
  }
  hand(armL.tip, skin, 1, 0.4, 1.2, 0.05); hand(armR.tip, skin, -1, 0.4, 1.2, 0.05);
  const notes = Array.from({ length: 9 }, () => put(object, new THREE.CircleGeometry(0.055, 18), note, 0, 0, 0, false));
  const mats = [cloth, dark, hair, skin, shell, cord, note, eye];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = '';
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const wail = mode === 'khoc'; const open = !!mood.open;
      body.position.y = 0.03 * Math.sin(t * 1.7) + (speed > 0.1 ? 0.03 : 0); body.rotation.z = Math.sin(t * 1.3) * 0.04;
      torso.rotation.x = approach(torso.rotation.x, open ? 0.45 : wail ? -0.28 : 0.16 - w * 0.25, dt * 8);
      head.rotation.x = open ? 0.3 : wail ? -0.5 : -0.06; head.rotation.z = Math.sin(t * (wail ? 9 : 0.9)) * 0.12;
      for (const [a, k] of [[armL, 1], [armR, -1]] as const) {
        a.a.rotation.x = approach(a.a.rotation.x, wail ? -2.3 : open ? 0.15 : -0.35 - w * (k < 0 ? 2 : 1.2), dt * 10);
        a.b.rotation.x = approach(a.b.rotation.x, wail ? -0.9 : -0.4 - w * 0.2, dt * 10); a.a.rotation.z = k * (0.18 + w * 0.35);
      }
      locks.forEach((l, i) => { l.rotation.x = Math.sin(t * 1.6 + i) * 0.05 - w * 0.15; l.rotation.z = Math.cos(t * 1.2 + i * 2) * 0.05; });
      roaches.forEach((r, i) => { r.y += dt * 0.12 * r.v * (1 + w * 3); if (r.y > 0.44) r.v = -1; if (r.y < -0.8) r.v = 1; const k = Math.min(1, Math.max(0, (0.05 - r.y) / 0.9)); const a = r.a + Math.sin(t * 0.7 + i) * 0.5; const rx = 0.205 + k * 0.2; const rz = 0.158 + k * 0.2; r.m.position.set(Math.sin(a) * rx, r.y, Math.cos(a) * rz); r.m.rotation.set(r.v > 0 ? -1.5 : 1.5, 0, 0); r.m.rotation.order = 'YXZ'; r.m.rotation.y = a; });
      notes.forEach((n, i) => { const a = t * 0.8 + i * 0.7; const r = 0.62 + 0.2 * Math.sin(i * 2.1) + w * 0.35; n.position.set(Math.sin(a) * r, 0.35 + ((i * 0.23 + t * 0.12) % 1.5), Math.cos(a) * r); n.rotation.set(t * 1.4 + i, a, 0); });
      for (const e of eyes) e.scale.setScalar(1 + w * 0.8); eye.color.setHex(mood.angry ? 0xff4020 : 0xffb060);
      cloth.emissive.setHex(0x0a0805).lerp(FLASH, hit * 0.4);
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Nửa khuôn mặt con gái: nửa bên kia tan thành khói. */
export function halfFace(): { group: THREE.Group; mats: THREE.Material[]; blink(v: number): void } {
  const face = createHead('ta-dao');
  const group = new THREE.Group(); group.add(face.group);
  face.materials[0]!.color.setRGB(1.02, 1.06, 1.12); face.materials[0]!.emissive.setHex(0x2a3440);
  // Nửa mặt tối: chụp ngoài bằng một mảng khói đen
  const veil = std(0x08070a, 1, { side: THREE.DoubleSide });
  put(group, loft([[-0.16, 0.05, 0.075, 0], [-0.08, 0.085, 0.115, 0], [0.04, 0.104, 0.132, -0.006], [0.15, 0.112, 0.136, -0.014], [0.24, 0.086, 0.1, -0.02], [0.3, 0.01, 0.012, -0.024]], { rows: 40, seg: 44, from: Math.PI, to: Math.PI * 2 + 0.02, fold: (q, y) => 0.005 * Math.sin(q * 11 + y * 40) }), veil, 0, 0, 0.004, false);
  return { group, mats: [...face.materials, veil], blink: (v) => face.blink(v) };
}

/** Chiếc xe chuyển vận: xe sang màu đen, đèn pha đỏ rực, nửa khuôn mặt sau kính lái, khói chui dưới gầm. Đầu xe hướng +z. */
export function createCursedCar(): Ghost {
  const object = new THREE.Group(); object.name = 'xe-ma';
  const m = makeMaterials(); const paint = std(0x14161c, 0.2, { metalness: 0.65, emissive: 0x040406 });
  const glass = std(0x0b1014, 0.08, { metalness: 0.4, transparent: true, opacity: 0.6 });
  const hull = pivot(object, 0, 0); const inner = pivot(hull, 0, 0); inner.rotation.y = -Math.PI / 2;
  const shape = car(paint, m, glass); inner.add(shape);
  const wheels = shape.children.filter((c) => Math.abs(c.position.y - 0.32) < 0.001) as THREE.Mesh[];
  const lamp = new THREE.MeshBasicMaterial({ color: 0xffe0b0 });
  for (const s of [-1, 1]) put(hull, new THREE.SphereGeometry(0.125, 20, 14), lamp, s * 0.58, 0.64, 2.1, false).scale.set(1.35, 0.75, 0.5);
  // Lưới tản nhiệt há ra như hàm răng, đầu xe móp
  const chrome = std(0xa8acb0, 0.2, { metalness: 0.9 }); const maw = std(0x050303, 1);
  put(hull, new THREE.BoxGeometry(0.86, 0.26, 0.04), maw, 0, 0.5, 2.18); const teeth = Array.from({ length: 9 }, (_, i) => { const q = put(hull, new THREE.ConeGeometry(0.03, 0.17, 5), chrome, -0.36 + i * 0.09, i % 2 ? 0.43 : 0.57, 2.21); q.rotation.x = i % 2 ? 0 : Math.PI; return q; });
  put(hull, taperTube([v3(-0.62, 0.86, 1.95), v3(-0.2, 0.83, 1.62), v3(0.1, 0.86, 1.78), v3(0.55, 0.87, 1.4)], () => 0.012, 30, 6), maw);
  const face = halfFace(); face.group.position.set(0.02, 1.02, 0.5); face.group.scale.setScalar(1.5); face.group.rotation.x = -0.25; hull.add(face.group);
  const seal = put(hull, new THREE.PlaneGeometry(0.17, 0.42), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, ...(() => { const q = tex.talisman(); return q ? { map: q } : { color: 0xd8b040 }; })() }), 0.05, 0.2, 2.16, false); seal.rotation.x = 0.4;
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0x0c0a10, transparent: true, opacity: 0.5, depthWrite: false });
  const smoke = Array.from({ length: 12 }, () => put(object, new THREE.IcosahedronGeometry(0.3, 2), smokeMat, 0, 0, 0, false));
  const own: THREE.Material[] = [paint, chrome, maw, lamp, m.black, m.steel, m.white, ...face.mats];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = ''; let roll = 0; let pitch = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(q) { mood = q; },
    setMode(q) { mode = q; },
    animate(dt, { speed }) {
      t += dt; hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const dead = !!mood.open || mood.stunned; const rush = mode === 'lao'; const still = mode === 'do';
      roll += dt * (rush ? 30 : speed * 3 + (mode === 'ga' ? 26 * w : 0)); for (const q of wheels) q.rotation.y = roll;
      const shake = dead || still ? 0 : 0.006 + w * 0.022;
      hull.position.y = shake * Math.sin(t * 47); hull.position.x = shake * Math.sin(t * 39);
      pitch = approach(pitch, rush ? 0.03 : mode === 'ga' ? -0.06 * w : w * -0.16 + (dead ? 0.045 : 0), dt * 10); hull.rotation.x = pitch; hull.rotation.z = Math.sin(t * 31) * shake * 0.5;
      const flick = dead ? (Math.sin(t * 23) > 0.5 ? 0.35 : 0.08) : still ? 0.3 : 1;
      lamp.color.setHex(mood.angry || w > 0.05 || rush ? 0xff3420 : 0xffd0a0).multiplyScalar(flick);
      face.group.position.x = 0.02 + Math.sin(t * 0.8) * 0.04; face.group.rotation.z = Math.sin(t * 0.6) * 0.1; face.blink(dead ? 1 : 0);
      teeth.forEach((q, i) => { q.position.y = (i % 2 ? 0.43 : 0.57) + (i % 2 ? -1 : 1) * w * 0.05; });
      smoke.forEach((q, i) => { const k = (t * 0.35 + i / 12) % 1; const a = i * 2.4; q.position.set(Math.sin(a) * (0.6 + k * 0.7), 0.1 + k * 0.45, Math.cos(a) * (1.4 + k) - (rush ? k * 1.8 : 0)); q.scale.setScalar(0.35 + k * (dead ? 1.6 : 1)); });
      smokeMat.opacity = presence * (still ? 0.25 : 0.38);
      paint.emissive.setHex(0x040406).lerp(FLASH, hit * 0.4); glass.opacity = presence * 0.45;
      fade(own, presence);
    },
    dispose: () => { disposeTree(object); Object.values(m).forEach((x) => { x.map?.dispose(); x.dispose(); }); },
  };
}

/** Phùng nhị bà: bà mối già áo bông đỏ, lưng còng, gậy đầu rồng, má điểm nốt ruồi có lông. setMode 'gia': người giấy có bóng đổ. Mặt hướng +z. */
export function createMatchmaker(): Ghost {
  const object = new THREE.Group(); object.name = 'phung-ba';
  const face = createHead('ta-dao', 'gia'); face.hair.visible = false; face.materials[0]!.color.setRGB(0.96, 0.86, 0.78);
  const skin = std(0xa88a74, 0.7, { emissive: 0x080504 }); const red = fabric(0x9c1410, { side: THREE.DoubleSide }); red.emissive.setHex(0x1c0202);
  const trim = std(0x16100c, 0.7); const gold = std(0xd8a838, 0.3, { metalness: 0.8, emissive: 0x382404 }); const grey = std(0xa8a49c, 0.6); const wood = std(0x2c160c, 0.4); const rouge = new THREE.MeshBasicMaterial({ color: 0xc02820, transparent: true, opacity: 0.45, depthWrite: false });
  const body = pivot(object, 0, 0); const torso = pivot(body, 0, 0.82);
  put(torso, loft([[-0.42, 0.3, 0.25], [-0.25, 0.275, 0.23], [-0.05, 0.24, 0.2], [0.15, 0.225, 0.175], [0.32, 0.215, 0.155], [0.43, 0.185, 0.12], [0.48, 0.1, 0.085], [0.5, 0.068, 0.066]], { rows: 60, seg: 70, square: 2.25, fold: (q, y) => 0.008 * Math.sin(q * 6 + y * 16) * (y < 0.3 ? 1 : 0.3) }), red);
  // Vạt chéo viền đen, khuy vàng, hoa chữ hỷ trước ngực
  put(torso, taperTube([v3(0.02, 0.485, 0.085), v3(-0.07, 0.38, 0.146), v3(-0.16, 0.22, 0.142), v3(-0.2, 0, 0.138), v3(-0.225, -0.4, 0.16)], () => 0.012, 50, 8), trim); put(torso, new THREE.TorusGeometry(0.078, 0.02, 10, 34), trim, 0, 0.488, 0.0).rotation.x = Math.PI / 2;
  for (const [x, y, z] of [[-0.075, 0.37, 0.158], [-0.165, 0.2, 0.155], [-0.205, 0.0, 0.152]] as const) put(torso, new THREE.SphereGeometry(0.014, 12, 10), gold, x, y, z);
  for (let i = 0; i < 4; i++) { const map = tex.glyph('song-hy', '#e0b040'); const q = put(torso, new THREE.CircleGeometry(0.062, 26), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...(map ? { map } : { color: 0xe0b040 }) }), [0.07, -0.02, 0.12, -0.1][i]!, [0.2, 0.02, -0.1, -0.24][i]!, 0.232 - Math.abs(i - 1.5) * 0.004, false); q.name = 'hy'; q.rotation.y = [0.35, 0, 0.5, -0.4][i]!; q.position.z = [0.182, 0.212, 0.202, 0.236][i]!; }
  const legL = leg(body, trim, 1); const legR = leg(body, trim, -1); for (const l of [legL, legR]) { l.a.scale.y = 0.94; const g = new THREE.SphereGeometry(0.05, 18, 12); put(l.tip, g, red, 0, -0.02, 0.05).scale.set(0.8, 0.62, 1.9); }
  const armL = arm(torso, skin, 1, 0.86); const armR = arm(torso, skin, -1, 0.86);
  for (const a of [armL, armR]) { put(a.a, loft([[-0.29, 0.082, 0.088], [-0.1, 0.075, 0.08], [0, 0.072, 0.078], [0.05, 0.02, 0.024]], { rows: 22, seg: 32, fold: (q, y) => 0.006 * Math.sin(q * 6 + y * 34) }), red); put(a.b, loft([[-0.19, 0.092, 0.1], [-0.08, 0.075, 0.082], [0.02, 0.07, 0.076]], { rows: 16, seg: 32, fold: (q, y) => 0.006 * Math.sin(q * 6 + y * 34) }), red); put(a.b, new THREE.TorusGeometry(0.095, 0.011, 8, 32), trim, 0, -0.19, 0).rotation.x = Math.PI / 2; }
  hand(armL.tip, skin, 1, 0.35, 0.95, 0.03); hand(armR.tip, skin, -1, 0.95, 0.95, 0.03);
  const head = pivot(torso, 0, 0.54, 0.02); head.scale.set(1.0, 0.95, 0.98); head.add(face.group);
  put(head, loft([[0.08, 0.092, 0.1, -0.03], [0.14, 0.102, 0.118, -0.026], [0.2, 0.097, 0.116, -0.026], [0.25, 0.068, 0.085, -0.03], [0.277, 0.012, 0.016, -0.034]], { rows: 34, seg: 80, from: 0.78, to: Math.PI * 2 - 0.78, fold: (q) => 0.0022 * Math.sin(q * 32) }), grey);
  put(head, loft([[0.17, 0.103, 0.12, -0.022], [0.22, 0.092, 0.11, -0.026], [0.26, 0.055, 0.068, -0.032], [0.278, 0.003, 0.003, -0.034]], { rows: 22, seg: 80, fold: (q) => 0.0022 * Math.sin(q * 32) }), grey);
  put(head, new THREE.SphereGeometry(0.052, 24, 18), grey, 0, 0.2, -0.155).scale.set(1.15, 0.95, 0.8); const pin = put(head, new THREE.CylinderGeometry(0.004, 0.004, 0.2, 8), gold, 0, 0.21, -0.17); pin.rotation.z = 1.35; for (let i = 0; i < 6; i++) put(head, new THREE.SphereGeometry(0.016, 10, 8), red, 0.09 + Math.sin(i * 1.047) * 0.018, 0.215 + Math.cos(i * 1.047) * 0.018, -0.12);
  put(face.group, new THREE.SphereGeometry(0.0052, 10, 8), trim, 0.03, 0.006, 0.088, false); for (const s of [-1, 1]) { const q = put(face.group, new THREE.CircleGeometry(0.0135, 20), rouge, s * 0.045, 0.05, 0.079, false); q.rotation.y = s * 0.75; }
  // Gậy đầu rồng
  const cane = pivot(armR.tip, 0, -0.06, 0.01); put(cane, taperTube([v3(0, 0.38, 0), v3(0.005, 0, 0.005), v3(0, -0.4, 0), v3(0, -0.62, 0)], (k) => 0.017 - 0.004 * k, 30, 10), wood); put(cane, taperTube([v3(0, 0.37, 0), v3(0, 0.45, 0.02), v3(0, 0.46, 0.09), v3(0, 0.41, 0.13)], (k) => 0.03 - 0.012 * k, 20, 10), gold); for (const s of [-1, 1]) put(cane, new THREE.ConeGeometry(0.007, 0.06, 6), gold, s * 0.015, 0.495, 0.02).rotation.x = -0.6;
  // Bóng đổ chỉ người giấy mới có
  const shade = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false });
  { const g = new THREE.Shape(); g.ellipse(0, 0.62, 0.27, 0.62, 0, Math.PI * 2, false, 0); const h = new THREE.CircleGeometry(0.15, 24); h.translate(0, 1.36, 0); const q = merged([new THREE.ShapeGeometry(g, 24), h]); q.rotateX(-Math.PI / 2); const blob = put(object, q, shade, 0, 0.05, 0, false); blob.name = 'bong'; blob.renderOrder = 2; }
  const mats: THREE.Material[] = [skin, red, trim, gold, grey, wood, ...face.materials];
  const solid: THREE.Mesh[] = []; object.traverse((o) => { if (o instanceof THREE.Mesh && o.name !== 'bong') solid.push(o); });
  const hy = solid.filter((o) => o.name === 'hy').map((o) => o.material as THREE.MeshBasicMaterial);
  for (const o of solid) o.castShadow = false;
  let t = Math.random() * 5; let step = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = '';
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(q) { mood = q; },
    setMode(q) { mode = q; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); step += dt * speed * 4; hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const tie = mode === 'buoc'; const call = mode === 'goi'; const open = !!mood.open; const s = Math.sin(step) * Math.min(0.5, speed * 0.2);
      legL.a.rotation.x = s; legR.a.rotation.x = -s; legL.b.rotation.x = 0.12 + Math.max(0, -s); legR.b.rotation.x = 0.12 + Math.max(0, s);
      torso.rotation.x = approach(torso.rotation.x, open ? 0.75 : 0.36 - w * 0.3, dt * 8); torso.rotation.z = Math.sin(t * 1.1) * 0.03; head.rotation.x = open ? -0.1 : -0.34 - w * 0.05; head.rotation.y = Math.sin(t * 0.7) * 0.14; head.rotation.z = Math.sin(t * 0.9) * 0.08;
      armR.a.rotation.x = approach(armR.a.rotation.x, tie ? -1.1 : -0.62 - w * (call ? 0.3 : 2.1), dt * 12); armR.b.rotation.x = approach(armR.b.rotation.x, -0.5 + w * 0.3, dt * 12); cane.rotation.x = 0.75 + w * 0.4;
      armL.a.rotation.x = approach(armL.a.rotation.x, tie ? -1.3 + Math.sin(t * 7) * 0.3 : call ? -1.3 * Math.max(0.3, w) : -0.25, dt * 12); armL.b.rotation.x = approach(armL.b.rotation.x, tie ? -0.8 : call ? -0.6 + Math.sin(t * 9) * 0.3 : -0.35, dt * 12);
      red.emissive.setHex(mood.angry ? 0x3a0402 : 0x1c0202).lerp(FLASH, hit * 0.4); face.blink(Math.sin(t * 0.9) > 0.985 ? 1 : 0);
      fade(mats, presence); rouge.opacity = 0.45 * presence; for (const q of hy) q.opacity = presence; shade.opacity = mode === 'gia' ? 0.62 * presence : 0;
    },
    dispose: () => disposeTree(object),
  };
}

/** Lão chuột mặc áo chú rể: mõm nhọn, ria dài, tai tròn, đuôi trụi, ngực đeo hoa đỏ. Mặt hướng +z. */
export function createRatGroom(): Ghost {
  const object = new THREE.Group(); object.name = 'lao-chuot';
  const map = tex.canvasTexture(512, 512, (g, w, h, rnd) => { g.fillStyle = '#6a6058'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const x = rnd() * w; const y = rnd() * h; g.strokeStyle = ['rgba(40,34,30,.5)', 'rgba(150,140,128,.45)', 'rgba(96,84,74,.5)'][Math.floor(rnd() * 3)]!; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 5 - 2.5, y + 7 + rnd() * 11); g.stroke(); } });
  const fur = std(map ? 0xffffff : 0x6a6058, 0.95, { emissive: 0x0c0a08, ...(map ? { map } : {}) }); const pink = std(0xb87a70, 0.55, { emissive: 0x180806 });
  const robe = fabric(0x1e2a50, { side: THREE.DoubleSide }); const red = fabric(0xa01812, { side: THREE.DoubleSide }); red.emissive.setHex(0x200202); const black = std(0x0c0a0c, 0.5); const gold = std(0xd8a838, 0.3, { metalness: 0.8, emissive: 0x382404 });
  const ivory = std(0xd8c890, 0.35, { emissive: 0x181206 }); const eye = std(0x180202, 0.08, { emissive: 0xff3010, emissiveIntensity: 1.5 }); const whisk = std(0xd8d0c0, 0.6);
  const body = pivot(object, 0, 0); const torso = pivot(body, 0, 0.72);
  put(torso, loft([[-0.62, 0.34, 0.32], [-0.35, 0.33, 0.31], [-0.1, 0.31, 0.29], [0.12, 0.27, 0.24], [0.32, 0.22, 0.18], [0.44, 0.16, 0.135], [0.5, 0.1, 0.1]], { rows: 60, seg: 72, square: 2.15, fold: (q, y) => 0.011 * Math.sin(q * 7 + y * 9) * Math.max(0.15, 0.3 - y) * 2 }), robe);
  put(torso, new THREE.CircleGeometry(0.13, 34), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...(() => { const q = tex.glyph('song-hy', '#d8a838'); return q ? { map: q } : { color: 0xd8a838 }; })() }), 0, -0.13, 0.302, false).name = 'hy';
  // Dải lụa đỏ và bông hoa to trước ngực
  put(torso, taperTube([v3(-0.2, 0.4, 0.06), v3(-0.12, 0.27, 0.19), v3(0.06, 0.1, 0.262), v3(0.25, -0.12, 0.2), v3(0.33, -0.22, 0.03)], () => 0.028, 46, 8), red); put(torso, taperTube([v3(-0.2, 0.4, 0.04), v3(-0.14, 0.28, -0.13), v3(0.08, 0.05, -0.25), v3(0.33, -0.22, 0.02)], () => 0.028, 40, 8), red);
  const rose = pivot(torso, 0.02, 0.17, 0.25); put(rose, merged(Array.from({ length: 15 }, (_, i) => { const a = i * 2.4; const r = 0.02 + i * 0.0052; const g = new THREE.SphereGeometry(0.034, 12, 9); g.scale(1, 0.55, 1); g.rotateX(0.7); g.rotateZ(-a); g.translate(Math.sin(a) * r, Math.cos(a) * r, 0.045 - i * 0.003); return g; })), red); for (const s of [-1, 1]) put(rose, taperTube([v3(s * 0.02, -0.05, 0.01), v3(s * 0.06, -0.18, 0.03), v3(s * 0.05, -0.33, 0.05)], (k) => 0.022 - 0.008 * k, 16, 6), red);
  const feet = [-1, 1].map((s) => { const o = pivot(body, s * 0.15, 0.05, 0.1); put(o, merged([-0.3, 0, 0.3].map((a) => { const g = new THREE.CapsuleGeometry(0.018, 0.16, 4, 8); g.rotateX(Math.PI / 2); g.translate(0, 0, 0.09); g.rotateY(a); return g; })), pink, 0, -0.03, 0); put(o, new THREE.SphereGeometry(0.06, 16, 12), fur, 0, 0.0, 0); return o; });
  const armL = arm(torso, fur, 1, 0.92, 0.2); const armR = arm(torso, fur, -1, 0.92, 0.2);
  for (const a of [armL, armR]) { put(a.a, loft([[-0.3, 0.1, 0.106], [-0.1, 0.082, 0.088], [0, 0.074, 0.08], [0.05, 0.02, 0.024]], { rows: 20, seg: 32, fold: (q, y) => 0.006 * Math.sin(q * 6 + y * 34) }), robe); put(a.a, new THREE.TorusGeometry(0.1, 0.016, 8, 30), red, 0, -0.29, 0).rotation.x = Math.PI / 2; }
  hand(armL.tip, pink, 1, 0.55, 1.05, 0.045); hand(armR.tip, pink, -1, 0.55, 1.05, 0.045);
  // Đầu chuột
  const head = pivot(torso, 0, 0.56, 0.06);
  { const g = loft([[-0.15, 0.09, 0.09], [-0.08, 0.15, 0.145], [0.04, 0.15, 0.14], [0.14, 0.105, 0.095], [0.25, 0.062, 0.055], [0.33, 0.036, 0.032], [0.36, 0.01, 0.01]], { rows: 60, seg: 56, fold: (q, y) => 0.0035 * Math.sin(q * 15 + y * 60) }); g.rotateX(Math.PI / 2 + 0.16); put(head, g, fur, 0, 0.1, 0); }
  put(head, new THREE.SphereGeometry(0.026, 18, 14), pink, 0, 0.045, 0.35).scale.set(1.15, 0.85, 0.8);
  const jaw = pivot(head, 0, 0.035, 0.1); { const g = loft([[0, 0.07, 0.035], [0.12, 0.045, 0.026], [0.19, 0.02, 0.014], [0.2, 0.003, 0.003]], { rows: 18, seg: 26 }); g.rotateX(Math.PI / 2); put(jaw, g, fur, 0, -0.03, 0); }
  for (const s of [-1, 1]) {
    put(head, new THREE.BoxGeometry(0.013, 0.062, 0.009), ivory, s * 0.0078, -0.002, 0.312).rotation.x = -0.12;
    const ear = pivot(head, s * 0.125, 0.225, -0.02); ear.rotation.set(-0.1, s * 0.5, -s * 0.42); const o = put(ear, new THREE.SphereGeometry(0.092, 26, 18), fur); o.scale.set(1, 1.08, 0.22); const i = put(ear, new THREE.SphereGeometry(0.074, 24, 16), pink, 0, 0, 0.012); i.scale.set(1, 1.08, 0.18);
    put(head, new THREE.SphereGeometry(0.0225, 20, 16), eye, s * 0.082, 0.135, 0.14, false); put(head, taperTube([v3(s * 0.05, 0.172, 0.175), v3(s * 0.085, 0.17, 0.155), v3(s * 0.118, 0.148, 0.115)], () => 0.009, 14, 6), fur);
    put(head, merged(Array.from({ length: 6 }, (_, k) => taperTube([v3(s * 0.036, 0.055 + k * 0.006, 0.28 - k * 0.008), v3(s * 0.13, 0.075 + k * 0.022, 0.29 - k * 0.014), v3(s * 0.23, 0.045 + k * 0.034, 0.25 - k * 0.02)], (q) => 0.0021 * (1 - q * 0.7), 12, 4))), whisk, 0, 0, 0, false);
  }
  // Mũ chú rể cài lông chim vàng
  const hat = pivot(head, 0, 0.215, -0.045); hat.rotation.x = -0.12; put(hat, new THREE.CylinderGeometry(0.105, 0.125, 0.09, 34), black); put(hat, new THREE.SphereGeometry(0.106, 30, 14, 0, 6.283, 0, 1.57), black, 0, 0.044, 0).scale.y = 0.55; put(hat, new THREE.TorusGeometry(0.125, 0.012, 8, 40), gold, 0, -0.04, 0).rotation.x = Math.PI / 2; put(hat, new THREE.SphereGeometry(0.02, 14, 12), red, 0, 0.112, 0); for (const s of [-1, 1]) { const q = put(hat, new THREE.ConeGeometry(0.02, 0.21, 6), gold, s * 0.11, 0.1, 0); q.rotation.z = -s * 0.45; q.scale.z = 0.3; }
  const tail = pivot(body, 0, 0.24, -0.25); const joints: THREE.Object3D[] = []; { let o: THREE.Object3D = tail; for (let i = 0; i < 9; i++) { const r = 0.036 * (1 - i / 10); const g = new THREE.CylinderGeometry(r * 0.88, r, 0.16, 12); g.rotateX(-Math.PI / 2); g.translate(0, 0, -0.075); put(o, g, pink); put(o, new THREE.SphereGeometry(r * 0.94, 12, 10), pink, 0, 0, -0.15); joints.push(o); o = pivot(o, 0, 0, -0.15); } }
  const mats: THREE.Material[] = [fur, pink, robe, red, black, gold, ivory, eye, whisk];
  const sign: THREE.Material[] = []; object.traverse((o) => { if (o.name === 'hy') sign.push((o as THREE.Mesh).material as THREE.Material); });
  let t = 0; let step = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = '';
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(q) { mood = q; },
    setMode(q) { mode = q; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); step += dt * speed * 4.4; hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const cast = mode === 'phep'; const beg = mode === 'dang'; const leap = mode === 'nhay'; const open = !!mood.open; const s = Math.sin(step) * Math.min(1, speed * 0.5);
      feet.forEach((o, i) => { const k = i ? s : -s; o.position.z = 0.1 + k * 0.17; o.position.y = 0.05 + Math.max(0, i ? Math.cos(step) : -Math.cos(step)) * 0.07 * Math.min(1, speed); });
      body.position.y = approach(body.position.y, beg ? -0.22 : leap ? 0.12 : Math.abs(s) * 0.03, dt * 9);
      torso.rotation.x = approach(torso.rotation.x, beg ? 0.65 : open ? 0.55 : leap ? 0.5 : 0.18 - w * 0.25, dt * 9); torso.rotation.z = Math.sin(t * 1.3) * 0.03;
      head.rotation.x = approach(head.rotation.x, beg ? -0.55 : open ? 0.2 : 0.05 - w * 0.25, dt * 9); head.rotation.y = Math.sin(t * 2.3) * 0.13 * (1 - w); head.position.y = 0.56 + (Math.sin(t * 13) > 0.7 ? 0.006 : 0); jaw.rotation.x = 0.06 + w * 0.5 + (Math.sin(t * 17) > 0.6 ? 0.05 : 0);
      for (const [a, k] of [[armL, 1], [armR, -1]] as const) { a.a.rotation.x = approach(a.a.rotation.x, beg ? -1.3 : cast ? -2.4 * Math.max(0.4, w) : leap ? -2 : -0.75 - w * (k < 0 ? 1.4 : 0.9) + s * k * 0.3, dt * 12); a.b.rotation.x = approach(a.b.rotation.x, beg ? -0.3 : cast ? -0.4 + Math.sin(t * 16 + k) * 0.25 : -1.15 + w * 0.6, dt * 12); a.a.rotation.z = k * (beg ? -0.15 : 0.08 + w * 0.22); }
      joints.forEach((o, i) => { o.rotation.y = Math.sin(t * 2.2 - i * 0.55) * (0.16 + w * 0.12); o.rotation.x = (i < 3 ? 0.1 : -0.05) + Math.cos(t * 1.5 - i * 0.4) * 0.05; });
      eye.emissiveIntensity = 1.3 + w * 2; eye.emissive.setHex(cast ? 0xffc030 : mood.angry ? 0xff0c04 : 0xff3010);
      fur.emissive.setHex(0x0c0a08).lerp(FLASH, hit * 0.35); robe.emissive.setHex(0).lerp(FLASH, hit * 0.25);
      fade(mats, presence); for (const m of sign) m.opacity = presence;
    },
    dispose: () => disposeTree(object),
  };
}

/** Các đàn nhỏ bò theo chân: gián hoặc chuột con. */
export function createBroods(kind: 'gian' | 'chuot'): { object: THREE.Group; set(list: readonly { at: { x: number; z: number }; id: number }[], toward: { x: number; z: number }): void; animate(dt: number): void; dispose(): void } {
  const object = new THREE.Group();
  const N = kind === 'gian' ? 22 : 5;
  const mat = kind === 'gian' ? std(0x6a3214, 0.2, { emissive: 0x1c0a02, metalness: 0.2 }) : std(0x6c625a, 0.9, { emissive: 0x100c0a });
  const geo = kind === 'gian' ? roachGeometry(1.9) : merged([(() => { const g = new THREE.SphereGeometry(0.09, 16, 12); g.scale(0.72, 0.7, 1.35); g.translate(0, 0.07, 0); return g; })(), (() => { const g = new THREE.ConeGeometry(0.05, 0.13, 12); g.rotateX(Math.PI / 2); g.translate(0, 0.07, 0.15); return g; })(), ...[-1, 1].map((s) => { const g = new THREE.SphereGeometry(0.03, 10, 8); g.scale(1, 1, 0.3); g.translate(s * 0.04, 0.135, 0.075); return g; }), (() => { const g = new THREE.CylinderGeometry(0.004, 0.011, 0.24, 6); g.rotateX(-Math.PI / 2); g.translate(0, 0.05, -0.23); return g; })()]);
  const warn = new THREE.MeshBasicMaterial({ color: 0xff3a1c, transparent: true, opacity: 0.32, depthWrite: false });
  const pools = Array.from({ length: 6 }, () => { const g = new THREE.Group(); g.visible = false; object.add(g); const m = new THREE.InstancedMesh(geo, mat, N); m.castShadow = true; m.frustumCulled = false; g.add(m); const r = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.48, 32), warn); r.rotation.x = -Math.PI / 2; r.position.y = 0.045; g.add(r); return { g, m }; });
  const o = new THREE.Object3D(); let t = 0;
  return {
    object,
    set(list, toward) { pools.forEach((p, i) => { const b = list[i]; p.g.visible = !!b; if (!b) return; p.g.position.set(b.at.x, 0, b.at.z); p.g.rotation.y = Math.atan2(toward.x - b.at.x, toward.z - b.at.z); }); },
    animate(dt) {
      t += dt;
      pools.forEach((p, k) => { if (!p.g.visible) return; for (let i = 0; i < N; i++) { const a = i * 2.4 + k; const r = (kind === 'gian' ? 0.4 : 0.3) * Math.sqrt((i + 0.5) / N) * (1 + 0.2 * Math.sin(t * 3 + i * 1.7)); o.position.set(Math.sin(a + t * 0.4) * r, kind === 'gian' ? 0.004 : Math.abs(Math.sin(t * 14 + i * 2)) * 0.04, Math.cos(a + t * 0.4) * r); o.rotation.y = Math.sin(t * 5 + i * 3) * 0.6; o.updateMatrix(); p.m.setMatrixAt(i, o.matrix); } p.m.instanceMatrix.needsUpdate = true; });
    },
    dispose: () => disposeTree(object),
  };
}
