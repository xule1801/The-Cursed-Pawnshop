import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Ghost } from './actors';
import { taperTube, v3 } from './animals';
import { arm, fabric, footwear, hand, leg, loft, pivot } from './body';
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
function fade(mats: THREE.Material[], presence: number): void {
  const solid = presence > 0.995;
  for (const m of mats) { m.opacity = presence; if (m.transparent === solid) { m.transparent = !solid; m.needsUpdate = true; } }
}
const merged = (list: THREE.BufferGeometry[]) => { const g = mergeGeometries(list); list.forEach((x) => x.dispose()); return g; };

/** Bạch Mao Cương: xác quan võ cao lêu nghêu, lông trắng mọc kín mặt và mu bàn tay, móng đen dài, nhảy chứ không đi. */
export function createWhiteCorpse(): Ghost {
  const object = new THREE.Group();
  object.name = 'bach-mao-cuong';
  const body = pivot(object, 0, 0);
  body.scale.set(1.08, 1.16, 1.08);
  const torso = pivot(body, 0, 0.92);
  const robe = fabric(0x1a2430, { side: THREE.DoubleSide });
  const lining = fabric(0x4a1a16, { side: THREE.DoubleSide });
  const flesh = std(0x5d6a62, 0.7);
  const fur = std(0xc9ccc4, 0.85, { side: THREE.DoubleSide, emissive: 0x1a2220 });
  const ink = std(0x0d0a0c, 0.4);
  const tooth = std(0xb8a45a, 0.4);
  const eye = std(0x100202, 0.2, { emissive: 0xff2010, emissiveIntensity: 1.6 });
  const badgeMap = tex.rankBadge();
  const badge = std(badgeMap ? 0xffffff : 0x9a7a34, 0.8, badgeMap ? { map: badgeMap } : {});
  const tatter = (q: number, y: number) => 0.012 * Math.sin(q * 9 + y * 6) + (y < -0.45 ? 0.03 * Math.sin(q * 17) * (-0.45 - y) * 3 : 0);
  put(torso, loft([[-0.72, 0.27, 0.23, 0], [-0.4, 0.235, 0.19, 0], [-0.1, 0.195, 0.145, 0], [0.1, 0.18, 0.13, 0], [0.32, 0.205, 0.132, 0], [0.42, 0.2, 0.11, -0.01], [0.48, 0.11, 0.08, -0.012], [0.52, 0.068, 0.066, -0.01]], { rows: 80, seg: 90, fold: tatter }), robe);
  put(torso, loft([[-0.78, 0.235, 0.2, 0], [-0.5, 0.22, 0.18, 0]], { rows: 10, seg: 70, fold: (q, y) => tatter(q * 1.3, y) }), lining);
  put(torso, loft([[-0.03, 0.192, 0.143, 0], [0.01, 0.193, 0.144, 0], [0.04, 0.19, 0.14, 0]], { rows: 6, seg: 60 }), ink);
  put(torso, new THREE.PlaneGeometry(0.21, 0.21), badge, 0, 0.23, 0.142);
  put(torso, new THREE.PlaneGeometry(0.21, 0.21), badge, 0, 0.23, -0.142).rotation.y = Math.PI;
  const legs = [1, -1].map((s) => { const l = leg(body, ink, s); footwear(l.tip, 0x100d0c, false); return l; });
  const sleeve = (a: THREE.Object3D, b: THREE.Object3D) => {
    put(a, loft([[-0.31, 0.07, 0.076], [-0.12, 0.068, 0.074], [0, 0.074, 0.078], [0.045, 0.052, 0.052], [0.065, 0.004, 0.004]], { rows: 26, seg: 36, fold: (q, y) => 0.004 * Math.sin(q * 5 + y * 30) }), robe);
    put(b, loft([[-0.17, 0.09, 0.105, 0.008], [-0.08, 0.075, 0.086, 0], [0.03, 0.062, 0.068, 0]], { rows: 22, seg: 44, fold: (q, y) => (y < -0.1 ? 0.012 * Math.sin(q * 11) : 0.005 * Math.sin(q * 6 + y * 24)) }), robe);
  };
  const arms = [1, -1].map((s) => {
    const a = arm(body, flesh, s, 0.74, 0.19);
    a.a.position.y = 0.92 + 0.38;
    hand(a.tip, flesh, s, 0.16, 1.2, 0.075);
    sleeve(a.a, a.b);
    // Lông trắng dọc cẳng tay
    put(a.b, merged(Array.from({ length: 34 }, (_, i) => { const q = i * 2.4; const y = -0.13 - (i % 9) * 0.014; const g = new THREE.ConeGeometry(0.0035, 0.06, 4); g.rotateX(Math.PI - 0.5); g.translate(0, -0.02, 0.043); g.rotateY(q); g.translate(0, y, 0); return g; })), fur, 0, 0, 0, false);
    return a;
  });
  const neck = pivot(torso, 0, 0.545, 0.004);
  const face = createHead('luc-phi', 'gia');
  face.hair.visible = false;
  neck.scale.set(0.92, 1.08, 0.98);
  neck.add(face.group);
  face.materials[0]!.color.setRGB(0.52, 0.62, 0.58);
  for (const e of face.eyes) put(face.group, new THREE.SphereGeometry(0.0122, 14, 10), eye, e.x, e.y, e.z - 0.004, false).scale.set(1.2, 0.7, 0.8);
  for (const s of [-1, 1]) { const f = put(face.group, new THREE.ConeGeometry(0.0052, 0.036, 8), tooth, s * 0.0135, 0.018, 0.094, false); f.rotation.x = Math.PI - 0.1; }
  // Tóc trắng xõa, râu và lông mọc trên má
  const lock = (a: number, r: number, y: number, l: number, i: number) => taperTube([v3(Math.sin(a) * r * 0.7, y + 0.06, Math.cos(a) * r * 0.8 - 0.02), v3(Math.sin(a) * r, y - 0.02, Math.cos(a) * r - 0.02), v3(Math.sin(a) * r * 1.12, y - l * 0.5, Math.cos(a) * r * 1.05 - 0.025), v3(Math.sin(a + 0.1 * Math.sin(i)) * r * 1.2, y - l, Math.cos(a) * r * 1.1 - 0.02)], (k) => 0.0085 * (1 - k * 0.8), 18, 5);
  const hair = pivot(neck, 0, 0);
  put(hair, merged(Array.from({ length: 74 }, (_, i) => { const a = 0.72 + (i / 73) * (Math.PI * 2 - 1.44); return lock(a, 0.1 + (i % 3) * 0.006, 0.135 - (i % 4) * 0.008, 0.4 + ((i * 7) % 11) * 0.022, i); })), fur);
  put(face.group, merged(Array.from({ length: 60 }, (_, i) => { const s = i % 2 ? 1 : -1; const k = Math.floor(i / 2); const y = -0.01 + (k % 10) * 0.009; const d = 0.062 - (k % 3) * 0.004; const g = new THREE.ConeGeometry(0.0022, 0.03 + (k % 4) * 0.008, 4); g.rotateX(Math.PI * 0.86); g.rotateY(s * 0.7); g.translate(s * d, y, 0.06 - Math.floor(k / 10) * 0.02); return g; })), fur, 0, 0, 0, false);
  put(neck, loft([[0.165, 0.118, 0.14, -0.017], [0.19, 0.12, 0.142, -0.018], [0.2, 0.105, 0.125, -0.02], [0.25, 0.09, 0.105, -0.022], [0.29, 0.045, 0.053, -0.025], [0.297, 0.001, 0.001, -0.025]], { rows: 30, seg: 60, fold: (q) => 0.002 * Math.cos(q * 6) }), ink).rotation.x = -0.12;
  put(neck, new THREE.SphereGeometry(0.018, 14, 10), std(0x7a1410, 0.3), 0, 0.3, -0.058);
  // Khói nhang sau gáy
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0x7affb4, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending });
  const smoke = put(neck, taperTube([v3(0, 0.1, -0.1), v3(0.03, 0.35, -0.3), v3(-0.06, 0.75, -0.42), v3(0.04, 1.25, -0.75)], (k) => 0.013 * (1 - k * 0.8), 40, 6), smokeMat, 0, 0, 0, false);
  const map = tex.glow();
  const mist = Array.from({ length: 4 }, (_, i) => { const m = put(object, new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshBasicMaterial({ color: 0x58c878, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, ...(map ? { map } : {}) }), 0, 1.5, 0.5, false); m.rotation.y = i * 0.8; return m; });
  const mats = [robe, lining, flesh, fur, ink, tooth, eye, badge, ...face.materials];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = ''; let hop = 0;
  const last = new THREE.Vector3();
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    animate(dt) {
      const lost = mode === 'lost'; const held = mode === 'held';
      const still = mood.stunned || held;
      t += dt * (mood.stunned ? 0.06 : 1);
      hit = Math.max(0, hit - dt * 6);
      const w = mood.windup;
      const moving = last.distanceTo(object.position) > dt * 0.4;
      last.copy(object.position);
      // Nhảy cứng cả người, gối gần như không gập
      hop = moving || hop % Math.PI > 0.2 ? hop + dt * 7.5 : 0;
      const up = still ? 0 : Math.abs(Math.sin(hop)) * 0.24;
      body.position.y = approach(body.position.y, up + (w > 0.55 ? (w - 0.55) * 0.5 : 0) - (mood.open ? 0.1 : 0), dt * 18);
      body.rotation.x = approach(body.rotation.x, mood.open ? 0.3 : held ? 0.12 : w * 0.22 + 0.04, dt * 8);
      legs.forEach((l) => { l.a.rotation.x = approach(l.a.rotation.x, -up * 0.8 - (mood.open ? 0.5 : 0), dt * 12); l.b.rotation.x = approach(l.b.rotation.x, 0.05 + up * 1.4 + (mood.open ? 0.75 : 0), dt * 12); });
      neck.rotation.y = lost ? Math.sin(t * 3.2) * 0.85 : Math.sin(t * 0.8) * 0.08;
      neck.rotation.x = lost ? -0.22 + Math.sin(t * 11) * 0.05 : held ? 0.45 : -w * 0.25;
      neck.rotation.z = lost ? Math.sin(t * 1.7) * 0.18 : Math.sin(t * 6.3) > 0.97 ? 0.22 : 0;
      hair.rotation.x = Math.sin(t * 1.4) * 0.03 - up * 0.4;
      arms.forEach((a, i) => {
        const s = i ? -1 : 1;
        a.a.rotation.x = approach(a.a.rotation.x, held ? -0.15 : lost ? -0.95 + Math.sin(t * 2.6 + i * 2) * 0.12 : mood.open ? -0.5 : -1.5 - w * 0.75 * (i ? 0.6 : 1) + Math.sin(t * 2 + i) * 0.03, dt * 13);
        a.a.rotation.z = approach(a.a.rotation.z, s * (lost ? 0.42 : 0.06), dt * 10);
        a.b.rotation.x = approach(a.b.rotation.x, held ? -0.15 : -0.12 - w * 0.35, dt * 12);
      });
      smokeMat.opacity = presence * (0.3 + 0.15 * Math.sin(t * 4) + (held ? 0.35 : 0));
      smoke.rotation.y = Math.sin(t * 0.9) * 0.4;
      mist.forEach((m, i) => { (m.material as THREE.Material).opacity = presence * (0.05 + (w > 0 ? w * 0.22 : 0)); m.position.y = 1.55 + 0.1 * Math.sin(t * 1.3 + i * 2); m.scale.setScalar(0.7 + w * 1.1); });
      eye.emissiveIntensity = lost ? 0.5 : 1.6 + w * 3;
      robe.emissive.setHex(mood.angry ? 0x240604 : 0x000000).lerp(FLASH, hit * 0.3);
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Hồng Bạch Sát: áo cưới và áo tang khoác chung một người không có mặt. Trong khăn trùm chỉ có một chữ, lúc hỉ lúc điện. */
export function createWeddingMourner(): Ghost {
  const object = new THREE.Group();
  object.name = 'hong-bach-sat';
  const body = pivot(object, 0, 0.06);
  const RED = new THREE.Color(0x8e1410); const PALE = new THREE.Color(0xb9b7ac);
  const FIRE = new THREE.Color(0xff4a18); const COLD = new THREE.Color(0xc8dcff);
  const silk = fabric(0x8e1410, { side: THREE.DoubleSide });
  const under = fabric(0xb9b7ac, { side: THREE.DoubleSide });
  const char = std(0x120a08, 0.9, { side: THREE.DoubleSide, emissive: 0xff4010, emissiveIntensity: 0.15 });
  const bone = std(0x4a3a34, 0.75);
  const gold = std(0xb8842c, 0.35, { metalness: 0.65 });
  const lacquer = std(0x0c090a, 0.25);
  const rag = (n: number, d: number) => (q: number, y: number) => 0.016 * Math.sin(q * n + y * 4) * (1.3 - y) + (y < 0.35 ? d * Math.sin(q * n * 1.9 + 1) * (0.35 - y) : 0);
  // Áo tang lót trong, áo cưới rách khoác ngoài hở vạt trước
  const inner = put(body, loft([[0.03, 0.36, 0.33, -0.05], [0.35, 0.265, 0.235, -0.03], [0.8, 0.175, 0.14, 0], [1.0, 0.14, 0.108, 0], [1.2, 0.158, 0.12, 0.004], [1.36, 0.17, 0.1, -0.006], [1.45, 0.1, 0.075, -0.012], [1.5, 0.06, 0.06, -0.01]], { rows: 80, seg: 96, fold: rag(9, 0.12) }), under);
  const outer = put(body, loft([[0.1, 0.45, 0.42, -0.09], [0.4, 0.315, 0.285, -0.05], [0.8, 0.2, 0.165, -0.006], [1.0, 0.158, 0.126, 0], [1.2, 0.174, 0.134, 0.004], [1.37, 0.185, 0.112, -0.006], [1.45, 0.12, 0.09, -0.014]], { rows: 80, seg: 110, from: 0.34, to: Math.PI * 2 - 0.34, fold: rag(8, 0.22) }), silk);
  put(body, loft([[0.94, 0.166, 0.132, 0], [0.99, 0.163, 0.13, 0], [1.04, 0.164, 0.131, 0]], { rows: 8, seg: 60 }), gold);
  // Gấu áo cháy than, còn đỏ mép
  put(body, loft([[0.0, 0.42, 0.39, -0.08], [0.16, 0.415, 0.38, -0.08]], { rows: 8, seg: 120, fold: (q, y) => 0.05 * Math.sin(q * 23) * (0.16 - y) * 5 }), char);
  // Dải khăn tang và dải lụa cưới bay hai bên
  const sash = (s: number, m: THREE.Material) => { const segs: THREE.Group[] = []; let at: THREE.Object3D = body; for (let i = 0; i < 7; i++) { const g = pivot(at, i ? 0 : s * 0.15, i ? -0.17 : 1.33, i ? 0 : -0.07); const p = new THREE.PlaneGeometry(0.11 - i * 0.006, 0.18, 4, 2); p.translate(0, -0.085, 0); put(g, p, m); segs.push(g); at = g; } return segs; };
  const sashes = [sash(1, silk), sash(-1, under)];

  const neck = pivot(body, 0, 1.5, 0.005);
  put(neck, loft([[-0.06, 0.045, 0.045, 0], [0.05, 0.044, 0.046, 0], [0.09, 0.07, 0.075, 0.004], [0.2, 0.092, 0.105, 0], [0.29, 0.075, 0.09, -0.01], [0.33, 0.002, 0.002, -0.015]], { rows: 30, seg: 40 }), lacquer);
  // Hai mặt chữ, đứng lệch nhau một chút để lúc hợp thể thấy cả hai
  const face = (kind: tex.Glyph, color: number, css: string) => { const m = tex.glyph(kind, css, 0.08); const mat = new THREE.MeshBasicMaterial({ color: m ? 0xffffff : color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, ...(m ? { map: m } : {}) }); return { q: put(neck, new THREE.PlaneGeometry(0.22, 0.24), mat, 0, 0.185, 0.118, false), mat }; };
  const hy = face('hy', 0xff4020, '#ff5a30'); const dien = face('dien', 0xe8f0ff, '#eef4ff');
  const veilMat = new THREE.MeshStandardMaterial({ color: 0x8e1410, roughness: 0.9, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
  const veil = put(neck, loft([[-0.5, 0.215, 0.18, -0.07], [-0.15, 0.165, 0.155, -0.04], [0.1, 0.135, 0.15, -0.02], [0.27, 0.118, 0.135, -0.02], [0.345, 0.04, 0.05, -0.025], [0.355, 0.001, 0.001, -0.025]], { rows: 44, seg: 70, from: 0.72, to: Math.PI * 2 - 0.72, fold: (q, y) => 0.012 * Math.sin(q * 9) * (0.35 - y) + (y < -0.35 ? 0.03 * Math.sin(q * 21) * (-0.35 - y) * 5 : 0) }), veilMat);
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.2; const h = 0.04 + 0.05 * Math.cos(a * 1.7); const f = put(neck, new THREE.ConeGeometry(0.012, h, 6), gold, Math.sin(a) * 0.115, 0.31 + h / 2 - Math.abs(a) * 0.05, Math.cos(a) * 0.125 - 0.02); f.rotation.set(0.2, 0, -a * 0.6); }
  const drops = [-1, 1].flatMap((s) => [0, 1, 2].map((i) => { const p = pivot(neck, s * (0.106 + i * 0.008), 0.28, 0.06 - i * 0.03); for (let k = 0; k < 8; k++) put(p, new THREE.SphereGeometry(0.0055, 8, 6), gold, 0, -0.018 - k * 0.019, 0, false); return p; }));

  const arms = [1, -1].map((s) => {
    const a = arm(body, bone, s, 0.6, 0.165);
    a.a.position.y = 0.92 + 0.38;
    hand(a.tip, bone, s, 0.3, 1.1, 0.05);
    const m = s > 0 ? silk : under;
    put(a.a, loft([[-0.31, 0.06, 0.07], [-0.12, 0.062, 0.068], [0, 0.068, 0.072], [0.045, 0.05, 0.05], [0.065, 0.004, 0.004]], { rows: 26, seg: 36 }), m);
    put(a.b, loft([[-0.34, 0.12, 0.2, -0.05], [-0.18, 0.1, 0.14, -0.02], [-0.06, 0.072, 0.085, 0], [0.03, 0.055, 0.06, 0]], { rows: 34, seg: 50, fold: (q, y) => 0.01 * Math.sin(q * 6 + y * 22) + (y < -0.25 ? 0.03 * Math.sin(q * 15) * (-0.25 - y) * 8 : 0) }), m);
    return a;
  });
  // Quan tài kéo bằng dây xích, chỉ có lúc để tang
  const drag = pivot(object, 0, 0.32, -1.25);
  { const g = loft([[-0.95, 0.27, 0.25], [0.95, 0.35, 0.31]], { rows: 6, seg: 36, square: 6 }); g.rotateX(Math.PI / 2); put(drag, g, lacquer); const l = loft([[-1.0, 0.1, 0.3], [1.0, 0.13, 0.38]], { rows: 6, seg: 36, square: 4 }); l.rotateX(Math.PI / 2); l.rotateZ(Math.PI / 2); put(drag, l, lacquer, 0, 0.33, 0); }
  const iron = std(0x34343a, 0.4, { metalness: 0.7 });
  for (const s of [-1, 1]) put(drag, merged(Array.from({ length: 12 }, (_, i) => { const g = new THREE.TorusGeometry(0.03, 0.008, 6, 12); g.rotateY(i % 2 ? Math.PI / 2 : 0); g.rotateX(-0.75); const k = i / 11; g.translate(s * (0.24 - k * 0.1), 0.16 + k * 0.55 - Math.sin(k * 3.14) * 0.1, 0.98 + k * 0.24); return g; })), iron);
  // Lửa quanh gấu áo
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xff4a18, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const ring = (r: number, h: number, n: number, k: number) => put(body, merged(Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + k; const l = h * (0.6 + 0.4 * Math.sin(i * 2.7)); const g = loft([[0, 0.05, 0.04, 0], [l * 0.25, 0.065, 0.045, 0], [l * 0.65, 0.03, 0.025, 0], [l, 0.001, 0.001, 0]], { rows: 14, seg: 12 }); g.translate(Math.sin(a) * r, 0.02, Math.cos(a) * r - 0.07); return g; })), flameMat, 0, 0, 0, false);
  const fires = [ring(0.42, 0.55, 15, 0), ring(0.34, 0.8, 11, 0.4)];
  const glow = tex.glow();
  const haloMat = new THREE.SpriteMaterial({ color: 0xff4a18, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, ...(glow ? { map: glow } : {}) });
  const halo = new THREE.Sprite(haloMat); halo.position.set(0, 1.15, -0.35); halo.scale.set(2.6, 3, 1); object.add(halo);

  const mats = [silk, under, char, bone, gold, lacquer, iron];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = 'hy'; let pale = 0; let both = 0;
  const c = new THREE.Color();
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    animate(dt) {
      const guard = mode === 'giu';
      const join = mode === 'hop' || guard;
      t += dt * (mood.stunned && !guard ? 0.06 : 1);
      hit = Math.max(0, hit - dt * 6);
      const w = guard ? 0.5 + 0.4 * Math.sin(t * 2.2) : mood.windup;
      const blink = Math.sin(t * 2.6) > 0 ? 1 : 0;
      pale = approach(pale, mode === 'tang' ? 1 : join ? blink : 0, dt * 6);
      both = approach(both, join ? 1 : 0, dt * 5);
      body.position.y = 0.09 + Math.sin(t * 1.3) * 0.035 + w * 0.07 + (guard ? 0.35 : 0) - (mood.open ? 0.12 : 0);
      body.rotation.x = approach(body.rotation.x, mood.open ? 0.28 : mode === 'tang' ? 0.16 : 0.03, dt * 6);
      inner.rotation.y = Math.sin(t * 0.7) * 0.06; outer.rotation.y = Math.sin(t * 0.55 + 1) * 0.1;
      sashes.forEach((g, i) => g.forEach((p, k) => { p.rotation.x = 0.16 + Math.sin(t * 2.1 - k * 0.6 + i) * 0.14 + (k ? 0 : 0.2); p.rotation.z = (i ? -1 : 1) * (k ? 0.03 : 0.12) + Math.sin(t * 1.4 - k * 0.5 + i * 2) * 0.06; }));
      neck.rotation.set((mode === 'tang' ? 0.12 : 0) - w * 0.15, Math.sin(t * 0.6) * 0.1, Math.sin(t * 0.8) * 0.09 + (Math.sin(t * 5.1) > 0.975 ? 0.35 : 0));
      veil.rotation.y = Math.sin(t * 1.1) * 0.04;
      drops.forEach((p, i) => { p.rotation.z = Math.sin(t * 2.3 + i) * 0.13; });
      const off = both * 0.03;
      hy.q.position.set(-off, 0.185, 0.118); dien.q.position.set(off, 0.185, 0.121);
      const live = 0.85 + 0.15 * Math.sin(t * 9);
      hy.mat.opacity = presence * live * Math.max(1 - pale, both * 0.45); dien.mat.opacity = presence * live * Math.max(pale, both * 0.45);
      arms.forEach((a, i) => {
        const s = i ? -1 : 1;
        a.a.rotation.x = approach(a.a.rotation.x, guard ? -1.2 - w * 0.5 : mode === 'tang' ? -0.35 - w * 1.5 : -0.55 - w * 1.2 + Math.sin(t * 1.5 + i * 2) * 0.05, dt * 11);
        a.a.rotation.z = approach(a.a.rotation.z, s * (guard ? 0.95 : 0.14 + w * 0.3), dt * 9);
        a.b.rotation.x = approach(a.b.rotation.x, guard ? -0.25 : -0.7 + w * 0.6, dt * 11);
      });
      drag.visible = mode === 'tang';
      drag.rotation.y = Math.sin(t * 1.2) * 0.08 + (mood.windup > 0 ? mood.windup * 0.9 : 0);
      c.copy(FIRE).lerp(COLD, pale);
      flameMat.color.copy(c); haloMat.color.copy(c); char.emissive.copy(c);
      flameMat.opacity = presence * (0.3 + w * 0.35 + both * 0.2); haloMat.opacity = presence * (0.16 + w * 0.16 + both * 0.1);
      fires.forEach((f, i) => { f.scale.set(1, 0.7 + 0.25 * Math.sin(t * (11 + i * 5) + i) + w * 0.6 + both * 0.4, 1); f.rotation.y = t * (i ? -0.5 : 0.4); });
      char.emissiveIntensity = 0.15 + 0.1 * Math.sin(t * 6) + w * 0.4;
      // Lúc để tang thì cả áo cưới cũng bạc trắng
      silk.color.copy(RED).lerp(PALE, pale * (1 - both)); veilMat.color.copy(RED).lerp(PALE, pale);
      silk.emissive.setHex(mood.angry ? 0x300402 : 0x0c0102).lerp(FLASH, hit * 0.3); under.emissive.setHex(0x000000).lerp(FLASH, hit * 0.3);
      veilMat.opacity = 0.9 * presence;
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}
