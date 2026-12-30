import * as THREE from 'three';
import type { Ghost } from './actors';
import { taperTube, v3 } from './animals';
import { arm, fabric, footwear, hand, leg, loft, pivot, type Limb } from './body';
import { createHead } from './head';
import { disposeTree } from './kit';
import { merged } from './props';
import * as tex from './textures';

export type Mood = Parameters<Ghost['setMood']>[0];
export const CALM: Mood = { rooted: false, stunned: false, angry: false, windup: 0 };
export const approach = (cur: number, to: number, k: number) => cur + (to - cur) * Math.min(1, k);
export const std = (color: number, roughness: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o });
export const FLASH = new THREE.Color(0xffffff);
export function put(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, shadow = true): THREE.Mesh {
  const mesh = new THREE.Mesh(g, m);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = shadow;
  parent.add(mesh);
  return mesh;
}
export function fade(mats: THREE.Material[], presence: number): void {
  const solid = presence > 0.995;
  for (const m of mats) { m.opacity = presence; if (m.transparent === solid) { m.transparent = !solid; m.needsUpdate = true; } }
}
export const drape = (n: number, d: number, top: number, bottom: number) => (q: number, y: number) => d * Math.min(1, Math.max(0, (top - y) / (top - bottom))) * (Math.sin(q * n + Math.sin(y * 7) * 0.5) + 0.45 * Math.sin(q * (n * 2 - 3) + 1.7));
export const stride = (legs: Limb[], t: number, speed: number, dt: number, crouch = 0) => legs.forEach((l, i) => { const s = Math.sin(t * 7 + i * Math.PI) * Math.min(0.55, speed * 0.24); l.a.rotation.x = approach(l.a.rotation.x, s - crouch, dt * 12); l.b.rotation.x = approach(l.b.rotation.x, Math.max(0, -s) * 1.2 + crouch * 1.9, dt * 12); });
export const blotches = (base: string, spots: string[], n: number, size: number) => tex.canvasTexture(512, 512, (g, w, h, rnd) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const x = rnd() * w; const y = rnd() * h; const r = 3 + rnd() ** 2 * size; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, spots[Math.floor(rnd() * spots.length)]!); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); } });

/** Ác quỷ chặn đường: to như hộ pháp, da xám xanh, hai sừng cụt, răng nanh lật ngược, áo liệm rách quấn đai, hai cổ tay còn đeo xiềng kéo lê sợi xích dài. Mặt hướng +z. */
export function createRoadBully(): Ghost {
  const object = new THREE.Group(); object.name = 'ac-quy';
  const map = blotches('#4c4640', ['rgba(20,16,14,.5)', 'rgba(120,108,88,.3)', 'rgba(70,24,18,.35)'], 420, 60);
  const shroud = std(map ? 0xffffff : 0x4c4640, 1, { side: THREE.DoubleSide, emissive: 0x060505, ...(map ? { map } : {}) }); const pants = fabric(0x24221f); const belt = fabric(0x5a1a14); const skin = std(0x64726c, 0.6, { emissive: 0x080c0a }); const horn = std(0x2a221c, 0.45); const tooth = std(0xc8bc98, 0.4); const iron = std(0x4a4440, 0.45, { metalness: 0.65, emissive: 0x060505 }); const hair = std(0x141210, 0.85, { side: THREE.DoubleSide }); const fire = new THREE.MeshBasicMaterial({ color: 0x9affc0, transparent: true });
  const face = createHead('luc-phi', 'gia'); face.materials[0]!.color.setRGB(0.56, 0.68, 0.62); face.hair.visible = false;
  const body = pivot(object, 0, 0); body.scale.set(1.34, 1.16, 1.34); const torso = pivot(body, 0, 0.92);
  put(torso, loft([[-0.5, 0.3, 0.25], [-0.25, 0.235, 0.185], [0, 0.19, 0.15], [0.16, 0.2, 0.15], [0.32, 0.225, 0.155, -0.012], [0.41, 0.215, 0.135, -0.018], [0.47, 0.14, 0.1, -0.012], [0.52, 0.075, 0.075]], { rows: 80, seg: 84, fold: (q, y) => drape(9, 0.022, 0, -0.5)(q, y) + 0.004 * Math.sin(y * 48 + q * 3) }), shroud);
  put(torso, loft([[-0.05, 0.2, 0.158], [0.03, 0.203, 0.161], [0.08, 0.2, 0.157]], { rows: 8, seg: 60, fold: (q, y) => 0.004 * Math.sin(y * 110 + q) }), belt); for (const s of [-1, 1]) put(torso, loft([[-0.42, 0.036, 0.006], [0, 0.022, 0.006]], { rows: 14, seg: 14, fold: (_, y) => 0.006 * Math.sin(y * 24) }), belt, s * 0.04 - 0.06, 0, 0.175).rotation.z = s * 0.1;
  // Miếng vải liệm buộc chéo vai
  put(torso, taperTube([v3(-0.2, 0.42, -0.05), v3(-0.1, 0.34, 0.14), v3(0.06, 0.18, 0.165), v3(0.18, 0.04, 0.1)], () => 0.028, 40, 10), belt);
  const legs = [1, -1].map((s) => { const l = leg(body, pants, s); footwear(l.tip, 0x1a1614, false); return l; });
  const armL = arm(torso, skin, 1, 1.32, 0.2); const armR = arm(torso, skin, -1, 1.32, 0.2); hand(armL.tip, skin, 1, 0.55, 1.4, 0.045); hand(armR.tip, skin, -1, 0.75, 1.4, 0.045);
  for (const [a, s] of [[armL, 1], [armR, -1]] as const) put(a.a, loft([[-0.17, 0.092, 0.09], [-0.05, 0.088, 0.088], [0.05, 0.05, 0.055]], { rows: 16, seg: 36, fold: (q, y) => 0.012 * Math.sin(q * 7 + s) * Math.max(0, -y * 5) }), shroud);
  const head = pivot(torso, 0, 0.56, 0.02); head.scale.set(0.98, 0.98, 1.02); head.add(face.group);
  for (const s of [-1, 1]) { put(head, taperTube([v3(s * 0.055, 0.215, 0.035), v3(s * 0.085, 0.265, 0.045), v3(s * 0.1, 0.3, 0.02), v3(s * 0.098, 0.318, -0.012)], (k) => 0.024 * (1 - k * 0.62), 26, 12), horn); put(head, taperTube([v3(s * 0.021, 0.018, 0.086), v3(s * 0.026, 0.042, 0.099), v3(s * 0.029, 0.062, 0.093)], (k) => 0.0062 * (1 - k * 0.85), 14, 8), tooth); }
  put(head, merged(Array.from({ length: 120 }, (_, i) => { const a = 0.95 + (i / 120) * 4.4; const y = 0.1 + ((i * 7) % 13) * 0.011; const r = 0.096; return taperTube([v3(Math.sin(a) * r, y, Math.cos(a) * r * 1.15 - 0.015), v3(Math.sin(a) * (r + 0.05), y + 0.03 - (i % 4) * 0.01, Math.cos(a) * (r + 0.055) - 0.02), v3(Math.sin(a + 0.15) * (r + 0.09), y - 0.09 - (i % 5) * 0.03, Math.cos(a + 0.15) * (r + 0.09) - 0.03)], (k) => 0.0085 * (1 - k * 0.78), 8, 4); })), hair); put(head, loft([[0.07, 0.09, 0.106, -0.022], [0.16, 0.098, 0.118, -0.022], [0.23, 0.078, 0.094, -0.022], [0.262, 0.004, 0.004, -0.022]], { rows: 20, seg: 50, from: 0.8, to: Math.PI * 2 - 0.8, fold: (q) => 0.004 * Math.sin(q * 23) }), hair);
  const eyes = face.eyes.map((e) => put(face.group, new THREE.SphereGeometry(0.011, 14, 10), fire, e.x, e.y, e.z + 0.003, false)); const maw = put(head, new THREE.SphereGeometry(0.024, 18, 12), std(0x100404, 0.8), 0, 0.012, 0.084, false);
  // Xiềng và xích: mắt xích xen kẽ, tay phải dài hơn
  const chains = [[armL, 7], [armR, 13]].map(([a, n]) => {
    const tip = (a as Limb).tip; const cuff = new THREE.TorusGeometry(0.052, 0.016, 10, 28); cuff.rotateX(Math.PI / 2); put(tip, cuff, iron, 0, 0.045, 0); let node: THREE.Object3D = pivot(tip, 0, -0.06, 0.02);
    return Array.from({ length: n as number }, (_, i) => { const q = pivot(node, 0, i ? -0.075 : 0); const g = new THREE.TorusGeometry(0.026, 0.0085, 7, 18); g.scale(0.75, 1.5, 1); if (i % 2) g.rotateY(Math.PI / 2); put(q, g, iron, 0, -0.04, 0); node = q; return q; });
  });
  const mats: THREE.Material[] = [shroud, pants, belt, skin, horn, tooth, iron, hair, maw.material as THREE.Material, ...face.materials]; void eyes;
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = ''; let kneel = 0; let gape = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(q) { mood = q; },
    setMode(q) { mode = q; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const blow = mode === 'gio'; const call = mode === 'goi'; const jump = mode === 'nhay'; const down = mode === 'guc'; const open = !!mood.open;
      kneel = approach(kneel, down ? 1 : open ? 0.45 : 0, dt * 6); stride(legs, t, speed, dt, kneel * 1.15 + (jump ? 0.5 : 0)); body.position.y = -kneel * 0.44 + Math.abs(Math.sin(t * 7)) * 0.02 * Math.min(1, speed);
      torso.rotation.x = approach(torso.rotation.x, down ? 0.5 : open ? 0.62 : blow ? -0.16 + 0.05 * Math.sin(t * 30) : 0.16 - w * 0.1, dt * 8); torso.rotation.y = approach(torso.rotation.y, blow || call || jump ? 0 : -w * 0.75, dt * 9);
      head.rotation.x = approach(head.rotation.x, down || open ? 0.35 : blow ? 0.1 : -0.12, dt * 7); head.rotation.z = Math.sin(t * 0.9) * 0.08; gape = approach(gape, blow ? 1 : call ? 0.6 + 0.4 * Math.sin(t * 9) : open ? 0.5 : 0.12, dt * 9); maw.scale.set(1.1, 0.1 + gape * 0.95, 0.35);
      const reach = blow ? -1.15 : call ? -2.5 : jump ? -2.7 : down ? 0.05 : -0.18;
      armL.a.rotation.x = approach(armL.a.rotation.x, reach, dt * 10); armR.a.rotation.x = approach(armR.a.rotation.x, blow || call || jump || down ? reach : -0.25 - w * 2.5, dt * 11); for (const [a, s] of [[armL, 1], [armR, -1]] as const) { a.a.rotation.z = approach(a.a.rotation.z, s * (blow ? 1.0 : call ? 0.5 : 0.26), dt * 9); a.b.rotation.x = approach(a.b.rotation.x, blow ? -0.3 : call ? -0.4 : -0.5 + w * 0.25, dt * 9); }
      chains.forEach((c, k) => c.forEach((q, i) => { q.rotation.x = 0.09 * Math.sin(t * 2.2 - i * 0.5 + k) + (blow ? -0.12 : k ? w * 0.16 : 0) + Math.min(0.12, speed * 0.05); q.rotation.z = 0.07 * Math.sin(t * 1.7 - i * 0.4) + (k ? -w * 0.05 : 0); }));
      fire.color.setHex(mood.angry || blow ? 0xffb060 : 0x9affc0); fire.opacity = presence; shroud.emissive.setHex(0x060505).lerp(FLASH, hit * 0.4); fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Ma đói: bóng người gầy guộc lom khom, bụng lép, tay chìa ra xin, nửa thân dưới tan thành khói. */
export function createHungryOnes(): { object: THREE.Group; set(list: readonly { at: { x: number; z: number }; id: number }[], toward: { x: number; z: number }): void; animate(dt: number): void; dispose(): void } {
  const object = new THREE.Group(); const pale = std(0x7c8a84, 0.8, { transparent: true, opacity: 0.8, emissive: 0x141c18 }); const rag = std(0x3c3a34, 1, { transparent: true, opacity: 0.75, side: THREE.DoubleSide }); const dark = new THREE.MeshBasicMaterial({ color: 0x050706 }); const warn = new THREE.MeshBasicMaterial({ color: 0xff3a1c, transparent: true, opacity: 0.32, depthWrite: false });
  const list = Array.from({ length: 6 }, () => {
    const g = new THREE.Group(); g.visible = false; object.add(g); const o = pivot(g, 0, 0.5); o.rotation.x = 0.5;
    put(o, loft([[-0.42, 0.02, 0.02, -0.12], [-0.2, 0.1, 0.09, -0.04], [0, 0.11, 0.085], [0.18, 0.135, 0.09], [0.28, 0.1, 0.07], [0.33, 0.035, 0.035]], { rows: 34, seg: 36, fold: drape(7, 0.02, 0.1, -0.42) }), rag);
    const h = pivot(o, 0, 0.4, 0.03); put(h, new THREE.SphereGeometry(0.095, 26, 20), pale).scale.set(0.86, 1.12, 0.95); for (const s of [-1, 1]) put(h, new THREE.SphereGeometry(0.021, 12, 10), dark, s * 0.033, 0.012, 0.075, false); put(h, new THREE.SphereGeometry(0.026, 14, 10), dark, 0, -0.056, 0.066, false).scale.set(0.75, 1.25, 0.6);
    const arms = [-1, 1].map((s) => { const a = pivot(o, s * 0.125, 0.24); put(a, taperTube([v3(0, 0, 0), v3(s * 0.03, -0.12, 0.09), v3(-s * 0.02, -0.12, 0.3)], (k) => 0.021 * (1 - k * 0.35), 18, 8), pale); for (let i = 0; i < 4; i++) put(a, taperTube([v3(-s * 0.02 + (i - 1.5) * 0.012, -0.12, 0.3), v3(-s * 0.02 + (i - 1.5) * 0.02, -0.13, 0.37)], (k) => 0.006 * (1 - k * 0.6), 5, 5), pale, 0, 0, 0, false); return a; });
    const r = put(g, new THREE.RingGeometry(0.42, 0.48, 32), warn, 0, 0.045, 0, false); r.rotation.x = -Math.PI / 2; return { g, o, h, arms };
  });
  let t = 0;
  return {
    object,
    set(items, toward) { list.forEach((p, i) => { const b = items[i]; p.g.visible = !!b; if (!b) return; p.g.position.set(b.at.x, 0, b.at.z); p.g.rotation.y = Math.atan2(toward.x - b.at.x, toward.z - b.at.z); }); },
    animate(dt) { t += dt; list.forEach((p, i) => { p.o.position.y = 0.5 + Math.sin(t * 2.6 + i) * 0.05; p.o.rotation.z = Math.sin(t * 1.9 + i * 2) * 0.1; p.h.rotation.z = Math.sin(t * 2.3 + i) * 0.25; p.arms.forEach((a, k) => { a.rotation.x = -0.35 + Math.sin(t * 4 + i + k * 1.6) * 0.25; }); }); },
    dispose: () => disposeTree(object),
  };
}

/** Bùn Phược Linh: khối bùn sông cao quá đầu người, chảy nhỏ giọt, trên thân nhô lên những khuôn mặt nặn dở; lúc bị ép thì lộ con chạch nhỏ bên trong. Mặt hướng +z. */
export function createMudSpirit(): Ghost {
  const object = new THREE.Group(); object.name = 'bun-linh';
  const map = blotches('#5e5140', ['rgba(30,24,16,.55)', 'rgba(130,114,84,.4)', 'rgba(52,62,42,.4)'], 700, 52);
  const mud = std(map ? 0xffffff : 0x5e5140, 0.42, { emissive: 0x0a0806, ...(map ? { map } : {}) }); const wet = std(0x3a3022, 0.18, { emissive: 0x050403 }); const pit = std(0x120d08, 0.9); const weed = std(0x26381e, 0.8, { side: THREE.DoubleSide }); const glow = new THREE.MeshBasicMaterial({ color: 0xffb458, transparent: true }); const slick = std(0x6a5a34, 0.12, { emissive: 0x2a1c06 });
  const lump = (q: number, y: number) => 0.022 * Math.sin(q * 3 + y * 9) + 0.014 * Math.sin(q * 7 - y * 17) + 0.007 * Math.sin(q * 13 + y * 41);
  const body = pivot(object, 0, 0); const trunk = pivot(body, 0, 0);
  put(trunk, loft([[0, 0.66, 0.6], [0.06, 0.5, 0.46], [0.25, 0.38, 0.34], [0.6, 0.34, 0.29], [0.95, 0.42, 0.33], [1.3, 0.52, 0.36, -0.02], [1.52, 0.46, 0.32, -0.02], [1.66, 0.26, 0.23, 0.02], [1.74, 0.17, 0.17, 0.05]], { rows: 110, seg: 96, fold: lump }), mud);
  // Khuôn mặt: hốc mắt, sống mũi, miệng há, đắp bằng ngón tay
  const visage = (parent: THREE.Object3D, k: number) => { const g = pivot(parent, 0, 0); put(g, loft([[-0.2, 0.05, 0.05, 0.02], [-0.13, 0.125, 0.12, 0.01], [0, 0.155, 0.155, 0], [0.12, 0.15, 0.15, -0.01], [0.2, 0.09, 0.09, -0.02], [0.225, 0.005, 0.005, -0.02]], { rows: 34, seg: 48, fold: (q, y) => 0.006 * Math.sin(q * 5 + y * 30) }), mud); for (const s of [-1, 1]) { put(g, new THREE.SphereGeometry(0.033, 18, 14), pit, s * 0.056, 0.035, 0.133, false).scale.set(1.15, 0.8, 0.6); const b = new THREE.SphereGeometry(0.045, 16, 12); b.scale(1.2, 0.35, 0.5); b.rotateZ(-s * 0.25); put(g, b, mud, s * 0.058, 0.082, 0.137); } const n = new THREE.ConeGeometry(0.028, 0.1, 12); n.rotateX(-0.25); put(g, n, mud, 0, 0.005, 0.158); const m = put(g, new THREE.SphereGeometry(0.044, 20, 14), pit, 0, -0.085, 0.118, false); m.scale.set(1.05, 0.6, 0.6); g.scale.setScalar(k); return { g, m }; };
  const head = pivot(trunk, 0, 1.84, 0.1); const main = visage(head, 1.2);
  const extras = ([[0.27, 1.22, 0.24, 0.6, 0.62], [-0.3, 0.98, 0.18, -0.75, 0.56], [0.05, 0.72, 0.24, 0.1, 0.6], [-0.12, 1.34, 0.29, -0.2, 0.46]] as const).map(([x, y, z, r, k]) => { const f = visage(trunk, k); f.g.position.set(x, y, z); f.g.rotation.y = r; f.g.rotation.x = -0.12; return f; });
  const eyes = [-1, 1].map((s) => put(main.g, new THREE.SphereGeometry(0.011, 12, 10), glow, s * 0.056, 0.035, 0.151, false));
  const arms = [1, -1].map((s) => { const a = pivot(trunk, s * 0.44, 1.42, -0.02); put(a, loft([[-0.56, 0.12, 0.12], [-0.3, 0.13, 0.13], [0, 0.17, 0.16], [0.1, 0.1, 0.1]], { rows: 34, seg: 40, fold: (q, y) => lump(q, y) * 0.8 }), mud); const b = pivot(a, 0, -0.54); put(b, loft([[-0.62, 0.15, 0.15], [-0.5, 0.185, 0.175], [-0.3, 0.14, 0.14], [0, 0.125, 0.125], [0.08, 0.08, 0.08]], { rows: 34, seg: 40, fold: (q, y) => lump(q, y) }), mud); for (let i = 0; i < 4; i++) put(b, taperTube([v3((i - 1.5) * 0.075, -0.56, 0.04), v3((i - 1.5) * 0.1, -0.7, 0.07), v3((i - 1.5) * 0.095, -0.8, 0.02)], (k) => 0.042 * (1 - k * 0.55), 12, 9), mud); return { a, b, s }; });
  put(trunk, merged(Array.from({ length: 16 }, (_, i) => { const a = i * 2.4; const r = 0.4 + (i % 3) * 0.03; const y = 1.5 - (i % 6) * 0.16; return taperTube([v3(Math.sin(a) * r * 0.9, y, Math.cos(a) * r * 0.66), v3(Math.sin(a) * r * 1.06, y - 0.2, Math.cos(a) * r * 0.78), v3(Math.sin(a + 0.2) * r, y - 0.46, Math.cos(a + 0.2) * r * 0.78)], (k) => 0.013 * (1 - k * 0.7), 14, 5); })), weed);
  const drips = Array.from({ length: 12 }, (_, i) => { const m = put(object, new THREE.SphereGeometry(0.03 + (i % 3) * 0.012, 10, 8), wet, 0, 0, 0, false); m.scale.y = 1.6; return m; }); const pool = put(object, new THREE.CircleGeometry(0.95, 44), wet, 0, 0.02, 0, false); pool.rotation.x = -Math.PI / 2;
  // Con chạch: thân trơn, râu ngắn, bơi lượn sát sàn trong một gợn bùn
  const loach = pivot(object, 0, 0); const joints = Array.from({ length: 9 }, (_, i) => { const m = put(loach, new THREE.SphereGeometry(0.105 * Math.sin(0.5 + (1 - i / 9) * 1.25), 20, 14), slick); m.scale.set(1, 0.85, 1.35); return m; }); const snout = pivot(loach, 0, 0.13, 0.42); put(snout, new THREE.SphereGeometry(0.09, 22, 16), slick).scale.set(0.9, 0.75, 1.3); for (const s of [-1, 1]) { put(snout, new THREE.SphereGeometry(0.015, 10, 8), glow, s * 0.05, 0.035, 0.07, false); for (let i = 0; i < 2; i++) put(snout, taperTube([v3(s * 0.03, -0.02, 0.1), v3(s * (0.09 + i * 0.03), -0.04, 0.17), v3(s * (0.14 + i * 0.03), -0.07, 0.13 + i * 0.06)], (k) => 0.006 * (1 - k * 0.8), 10, 5), slick); } const wake = [0, 1].map((i) => { const g = new THREE.TorusGeometry(0.4 + i * 0.22, 0.03, 6, 40); g.rotateX(Math.PI / 2); return put(loach, g, wet, 0, 0.02, 0, false); });
  const mats: THREE.Material[] = [mud, wet, pit, weed, slick];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = ''; let sink = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(q) { mood = q; },
    setMode(q) { mode = q; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const small = mode === 'chach' || mode === 'chach-lat'; const belly = mode === 'chach-lat'; const shut = mode === 'khep'; const toss = mode === 'nem'; const open = !!mood.open;
      body.visible = pool.visible = !small; loach.visible = small; drips.forEach((d) => { d.visible = !small; });
      if (small) { loach.rotation.z = approach(loach.rotation.z, belly ? 2.7 : 0, dt * 8); loach.position.y = belly ? 0.24 : 0; joints.forEach((j, i) => { j.position.set(Math.sin(t * (belly ? 3 : 11) - i * 0.75) * 0.02 * (i + 1), 0.11 + Math.sin(t * 5 - i * 0.6) * 0.015, 0.3 - i * 0.12); }); snout.rotation.y = Math.sin(t * 11) * 0.18; wake.forEach((m, i) => { m.scale.setScalar(1 + 0.12 * Math.sin(t * 5 + i)); m.visible = !belly; }); }
      sink = approach(sink, open ? 0.42 : shut ? 0.3 : 0, dt * 6); trunk.position.y = -sink; const breathe = 1 + 0.018 * Math.sin(t * 1.8); trunk.scale.set(breathe + sink * 0.3, 1 - sink * 0.12, breathe + sink * 0.3); trunk.rotation.x = approach(trunk.rotation.x, open ? 0.3 : -w * 0.12 + Math.min(0.12, speed * 0.05), dt * 7); trunk.rotation.y = approach(trunk.rotation.y, shut || toss ? 0 : -w * 0.5, dt * 8); trunk.rotation.z = Math.sin(t * 3) * 0.04 * Math.min(1, speed);
      head.rotation.z = Math.sin(t * 0.8) * 0.16; head.position.y = 1.84 + 0.02 * Math.sin(t * 1.8); main.m.scale.y = 0.6 + (shut ? 0.8 : w * 0.7) + 0.1 * Math.sin(t * 3); extras.forEach((e, i) => { e.m.scale.y = 0.5 + 0.35 * Math.sin(t * 1.6 + i * 1.7); e.g.rotation.z = 0.12 * Math.sin(t * 0.9 + i); });
      for (const a of arms) { const right = a.s < 0; a.a.rotation.x = approach(a.a.rotation.x, shut ? -1.5 + w * 0.6 : toss ? (right ? -1 - w * 1.9 : -0.3) : open ? 0.15 : right ? -0.35 - w * 2.2 : -0.35 - w * 0.4 + 0.12 * Math.sin(t * 1.9), dt * 9); a.a.rotation.z = approach(a.a.rotation.z, a.s * (shut ? 0.75 - w * 0.5 : 0.24), dt * 8); a.b.rotation.x = approach(a.b.rotation.x, shut ? -0.4 : -0.55 + (right ? w * 0.4 : 0), dt * 9); }
      drips.forEach((d, i) => { const k = (t * 0.6 + i * 0.137) % 1; const a = i * 2.4; d.position.set(Math.sin(a) * 0.5, 1.45 * (1 - k * k) * (0.6 + (i % 4) * 0.13), Math.cos(a) * 0.38); });
      for (const e of eyes) e.scale.setScalar(mood.angry || w > 0.3 ? 1.5 : 1); glow.opacity = presence; mud.emissive.setHex(0x0a0806).lerp(FLASH, hit * 0.35); fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Nữ quỷ bồn tắm: áo dài trắng ngà ướt sũng, tóc đen chấm gối che nửa mặt, vết đen loang má trái, đi giật cục, lúc bò thì tay chân chống ngược. Mặt hướng +z. */
export function createTubGhost(): Ghost {
  const object = new THREE.Group(); object.name = 'quy-bon';
  const map = blotches('#a7a598', ['rgba(60,70,64,.35)', 'rgba(24,28,26,.35)', 'rgba(150,150,138,.4)'], 320, 80);
  const gown = std(map ? 0xc8c8c0 : 0x8f8f86, 0.4, { side: THREE.DoubleSide, emissive: 0x0a0c0c, ...(map ? { map } : {}) }); const skin = std(0x8e9c9c, 0.35, { emissive: 0x0a0e10 }); const hair = std(0x08080a, 0.22, { side: THREE.DoubleSide }); const ink = new THREE.MeshBasicMaterial({ color: 0x060608, transparent: true }); const water = std(0x141c1e, 0.05, { transparent: true, opacity: 0.8 }); const eye = std(0xd8e0dc, 0.1, { emissive: 0x4a5a58 });
  const face = createHead('ta-dao'); face.materials[0]!.color.setRGB(0.74, 0.84, 0.88); face.hair.visible = false;
  const body = pivot(object, 0, 0); const hips = pivot(body, 0, 0.92); const torso = pivot(hips, 0, 0);
  put(torso, loft([[-0.84, 0.25, 0.23], [-0.6, 0.2, 0.18], [-0.3, 0.185, 0.155], [-0.1, 0.176, 0.135], [0.08, 0.14, 0.104], [0.22, 0.152, 0.118], [0.36, 0.17, 0.108], [0.44, 0.148, 0.082], [0.475, 0.09, 0.07], [0.5, 0.06, 0.058]], { rows: 100, seg: 84, fold: (q, y) => drape(8, 0.026, 0, -0.84)(q, y) + 0.003 * Math.sin(y * 60 + q * 4) }), gown); put(torso, new THREE.CylinderGeometry(0.047, 0.05, 0.1, 20), skin, 0, 0.51, -0.004);
  const legs = [0.86, -0.86].map((s) => leg(body, gown, s)); for (const l of legs) { const g = new THREE.SphereGeometry(1, 18, 12); g.scale(0.036, 0.026, 0.1); put(l.tip, g, skin, 0, -0.03, 0.05); }
  const armL = arm(torso, gown, 1, 0.8, 0.158); const armR = arm(torso, gown, -1, 0.8, 0.158); hand(armL.tip, skin, 1, 0.35, 1.0, 0.05); hand(armR.tip, skin, -1, 0.35, 1.0, 0.05);
  const head = pivot(torso, 0, 0.545, 0.006); head.scale.setScalar(0.96); head.add(face.group);
  for (const e of face.eyes) put(face.group, new THREE.SphereGeometry(0.0118, 16, 12), eye, e.x, e.y, e.z + 0.0018, false); { const s = new THREE.SphereGeometry(0.03, 20, 14); s.scale(0.9, 1.3, 0.24); const m = put(face.group, s, ink, 0.047, 0.045, 0.068, false); m.rotation.y = 0.85; put(face.group, taperTube([v3(0.05, 0.03, 0.076), v3(0.053, -0.006, 0.066), v3(0.048, -0.04, 0.045)], (k) => 0.008 * (1 - k * 0.7), 14, 7), ink, 0, 0, 0, false); }
  put(head, loft([[0.05, 0.092, 0.104, -0.028], [0.15, 0.1, 0.12, -0.02], [0.21, 0.094, 0.113, -0.02], [0.25, 0.067, 0.081, -0.022], [0.274, 0.002, 0.002, -0.024]], { rows: 34, seg: 80, from: 0.55, to: Math.PI * 2 - 0.55, fold: (q) => 0.003 * Math.sin(q * 34) }), hair); put(head, loft([[0.17, 0.102, 0.122, -0.016], [0.22, 0.092, 0.11, -0.018], [0.258, 0.06, 0.072, -0.022], [0.276, 0.002, 0.002, -0.024]], { rows: 20, seg: 80, fold: (q) => 0.003 * Math.sin(q * 34) }), hair);
  // Tóc dài từng lọn ướt; ba lọn phía trước che nửa mặt phải
  const locks = Array.from({ length: 26 }, (_, i) => { const front = i >= 22; const a = front ? -0.75 + (i - 22) * 0.2 : 0.75 + (i / 21) * 4.78; const l = front ? 0.5 : 0.95 + (i % 5) * 0.08; const o = pivot(head, 0, 0.16, -0.012); const r = front ? 0.1 : 0.098; put(o, taperTube([v3(Math.sin(a) * r * 0.75, 0.075, Math.cos(a) * r * 0.9), v3(Math.sin(a) * r * 1.08, -0.02, Math.cos(a) * r * 1.2), v3(Math.sin(a) * r * 1.22, -0.2, Math.cos(a) * r * 1.22), v3(Math.sin(a) * r * 1.5, -l * 0.6, Math.cos(a) * r * 1.4), v3(Math.sin(a) * r * 1.6, -l, Math.cos(a) * r * 1.3)], (k) => (front ? 0.012 : 0.024) * (1 - k * 0.75), 40, 7), hair); return o; });
  // Bó tóc phóng ra
  const lash = pivot(head, 0, 0.08, 0.1); put(lash, merged(Array.from({ length: 12 }, (_, i) => taperTube([v3((i - 5.5) * 0.012, 0, 0), v3((i - 5.5) * 0.026 + Math.sin(i * 2) * 0.04, 0.1 * Math.sin(i), 1.4), v3((i - 5.5) * 0.02 + Math.sin(i * 3) * 0.08, 0.12 * Math.cos(i * 2) - 0.2, 3.1), v3(Math.sin(i * 5) * 0.1, -0.55 + 0.1 * Math.sin(i), 4.7)], (k) => 0.017 * (1 - k * 0.85), 34, 5))), hair); lash.visible = false;
  const pool = put(object, new THREE.CircleGeometry(0.7, 44), water, 0, 0.022, 0, false); pool.rotation.x = -Math.PI / 2; const drops = Array.from({ length: 12 }, () => put(object, new THREE.SphereGeometry(0.011, 8, 6), water, 0, 0, 0, false));
  const mats: THREE.Material[] = [gown, skin, hair, ink, eye, ...face.materials];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = ''; let low = 0; let shot = 0; let jerk = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(q) { mood = q; },
    setMode(q) { mode = q; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const crawl = mode === 'bo' || mode === 'chom' || mode === 'nam'; const pounce = mode === 'chom'; const still = mode === 'nam'; const aim = mode === 'toc'; const flood = mode === 'nuoc'; const open = !!mood.open; const go = crawl ? (still ? 0 : 1.2) : speed;
      low = approach(low, crawl ? 1 : 0, dt * 8); jerk = Math.floor(t * 9) % 2 ? 0.05 : -0.05;
      body.position.y = -low * 0.66 - (open && !crawl ? 0.18 : 0) - (still ? 0.1 : 0); hips.position.z = -low * 0.25; torso.rotation.x = approach(torso.rotation.x, still ? 1.52 : crawl ? 1.22 - (pounce ? 0.25 : 0) : open ? 0.75 : 0.22 - w * 0.18, dt * 9); torso.rotation.y = (crawl && !still ? Math.sin(t * 6) * 0.14 : 0) - (aim || flood || crawl ? 0 : w * 0.5);
      if (crawl) legs.forEach((l, i) => { l.a.rotation.x = approach(l.a.rotation.x, still ? 1.35 : 0.35 + Math.sin(t * 6 + i * Math.PI) * 0.45, dt * 12); l.b.rotation.x = approach(l.b.rotation.x, still ? 0.1 : 1.5, dt * 12); l.a.rotation.z = (i ? -1 : 1) * 0.35; }); else { legs.forEach((l) => { l.a.rotation.z = 0; }); stride(legs, t * 0.8, go, dt, open ? 0.35 : 0.06); }
      head.rotation.x = approach(head.rotation.x, still ? 0.2 : crawl ? -1.05 : aim ? 0.35 - w * 0.6 : open ? 0.45 : 0.12, dt * 8); head.rotation.z = (still ? 0.3 : 0.24 * Math.sin(t * 0.7)) + (speed > 0.2 && !crawl ? jerk : 0); head.rotation.y = crawl ? Math.sin(t * 1.4) * 0.4 : 0;
      for (const [a, s] of [[armL, 1], [armR, -1]] as const) { const ph = Math.sin(t * 6 + (s > 0 ? 0 : Math.PI)); a.a.rotation.x = approach(a.a.rotation.x, still ? -2.6 : crawl ? -1.45 + ph * 0.5 - (pounce ? 0.8 : 0) : flood ? -0.5 - w * 1.8 : aim ? 0.35 : s < 0 ? -0.5 - w * 2.1 : -0.45 - w * 0.5, dt * 11); a.a.rotation.z = approach(a.a.rotation.z, s * (crawl ? 0.45 : flood ? 0.5 : 0.14), dt * 9); a.b.rotation.x = approach(a.b.rotation.x, crawl ? -0.35 : -0.5 + (s < 0 ? w * 0.3 : 0), dt * 10); }
      if (mode === 'phong') shot = 1; shot = Math.max(0, shot - dt * 3.2); lash.visible = shot > 0.02; lash.scale.set(1, 1, 0.15 + Math.min(1, shot * 1.4) * 0.95);
      locks.forEach((o, i) => { o.rotation.x = approach(o.rotation.x, (crawl ? -1.0 : 0) + (aim && i < 22 ? -w * 0.9 : 0) + Math.sin(t * 1.3 + i) * 0.03, dt * 9); o.rotation.z = Math.sin(t * 1.1 + i * 1.7) * 0.035; });
      drops.forEach((d, i) => { const k = (t * 0.9 + i / 12) % 1; const a = i * 2.4; d.position.set(Math.sin(a) * 0.2, (crawl ? 0.5 : 1.3) * (1 - k * k), Math.cos(a) * 0.17); }); pool.scale.setScalar((flood ? 1 + w * 0.8 : 1) * (1 + 0.04 * Math.sin(t * 2))); water.opacity = 0.8 * presence;
      eye.emissive.setHex(mood.angry || aim ? 0xa04030 : 0x4a5a58); gown.emissive.setHex(0x0a0c0c).lerp(FLASH, hit * 0.4); fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Hồng Long: rết đỏ dài bằng ba thân người, lưng giáp bóng như sơn, chân vàng cam, càng cong, đuôi hai gai; thân bám theo đúng đường đầu vừa đi. Mặt hướng +z. */
export function createFireCentipede(): Ghost {
  const object = new THREE.Group(); object.name = 'hong-long';
  const N = 20; const GAP = 0.17;
  const shell = std(0x8c1a10, 0.2, { metalness: 0.15, emissive: 0x240402 }); const edge = std(0x2a0806, 0.35); const limb = std(0xc8641c, 0.35, { emissive: 0x3a1602 }); const claw = std(0x140605, 0.2); const ember = new THREE.MeshBasicMaterial({ color: 0xffa030, transparent: true });
  const plate = loft([[-0.105, 0.13, 0.062], [-0.07, 0.185, 0.085], [0.0, 0.205, 0.095], [0.07, 0.19, 0.086], [0.105, 0.14, 0.064]], { rows: 18, seg: 34, square: 2.6 }); plate.rotateX(Math.PI / 2);
  const seam = new THREE.TorusGeometry(0.155, 0.02, 8, 34); seam.scale(1, 0.48, 1); seam.translate(0, 0, -0.095);
  const lg = (s: number) => merged([taperTube([v3(s * 0.17, -0.01, 0), v3(s * 0.32, 0.075, 0.02), v3(s * 0.45, 0.0, -0.01), v3(s * 0.56, -0.2, -0.05)], (k) => 0.024 * (1 - k * 0.82), 24, 8)]);
  const shells = new THREE.InstancedMesh(plate, shell, N); const seams = new THREE.InstancedMesh(seam, edge, N); const legs = [1, -1].map((s) => new THREE.InstancedMesh(lg(s), limb, N)); for (const m of [shells, seams, ...legs]) { m.frustumCulled = false; m.castShadow = true; object.add(m); }
  const head = pivot(object, 0, 0.26, 0); { const g = loft([[-0.12, 0.14, 0.07], [-0.04, 0.205, 0.1], [0.06, 0.2, 0.1], [0.15, 0.13, 0.072], [0.19, 0.02, 0.02]], { rows: 26, seg: 40, square: 2.4 }); g.rotateX(Math.PI / 2); put(head, g, shell); }
  for (const s of [-1, 1]) { put(head, new THREE.SphereGeometry(0.03, 16, 12), ember, s * 0.115, 0.065, 0.085, false); put(head, taperTube([v3(s * 0.08, 0.05, 0.15), v3(s * 0.2, 0.2, 0.42), v3(s * 0.38, 0.22, 0.68), v3(s * 0.6, 0.08, 0.86)], (k) => 0.014 * (1 - k * 0.7), 40, 7), limb); }
  const jaws = [-1, 1].map((s) => { const j = pivot(head, s * 0.13, -0.035, 0.08); put(j, taperTube([v3(0, 0, 0), v3(s * 0.1, -0.01, 0.12), v3(s * 0.06, -0.02, 0.26), v3(-s * 0.05, -0.02, 0.33)], (k) => 0.036 * (1 - k * 0.88), 30, 10), claw); return j; });
  const tail = pivot(object, 0, 0.16, 0); for (const s of [-1, 1]) put(tail, taperTube([v3(s * 0.05, 0, 0), v3(s * 0.16, 0.05, -0.25), v3(s * 0.22, 0.02, -0.52)], (k) => 0.024 * (1 - k * 0.85), 20, 8), limb);
  const sparks = Array.from({ length: 14 }, () => put(object, new THREE.SphereGeometry(0.02, 8, 6), ember, 0, 0, 0, false));
  const mats: THREE.Material[] = [shell, edge, limb, claw];
  /** Đường đầu đã đi qua, điểm mới nhất nằm trước, tọa độ của cảnh. */
  let path: THREE.Vector3[] = [];
  const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const E = new THREE.Euler(0, 0, 0, 'YXZ'); const S = new THREE.Vector3(1, 1, 1); const P = new THREE.Vector3();
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = ''; let rear = 0; let coil = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(q) { mood = q; },
    setMode(q) { mode = q; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const open = !!mood.open; const run = mode === 'lua' || mode === 'phong'; const rest = mode === 'cuon'; const o = object.position; const yaw = object.rotation.y;
      const here = v3(o.x, 0, o.z); if (!path.length || path[0]!.distanceTo(here) > 1.6) { path = Array.from({ length: 120 }, (_, i) => v3(o.x - Math.sin(yaw) * i * 0.05 + Math.sin(i * 0.12) * 0.12 * Math.min(1, i / 20), 0, o.z - Math.cos(yaw) * i * 0.05)); }
      if (path[0]!.distanceTo(here) > 0.04) { path.unshift(here); if (path.length > 190) path.length = 190; }
      rear = approach(rear, open || rest || run ? 0 : 0.35 + w * 0.75, dt * 7); coil = approach(coil, rest ? 1 : 0, dt * 4);
      const cos = Math.cos(yaw); const sin = Math.sin(yaw); const local = (p: THREE.Vector3) => { const x = p.x - o.x; const z = p.z - o.z; return P.set(x * cos - z * sin, 0, x * sin + z * cos); };
      let i0 = 0; let last = here; let left = 0; let prev = v3(0, 0, 0.2);
      for (let n = 0; n < N; n++) {
        // Lần theo đường cũ đủ một đốt thì đặt đốt kế
        left = GAP; let at = last; while (left > 0 && i0 < path.length - 1) { const nx = path[i0 + 1]!; const d = at.distanceTo(nx); if (d < left) { left -= d; at = nx; i0++; } else { at = at.clone().lerp(nx, left / d); left = 0; } } last = at;
        const q = local(at).clone(); if (coil > 0.01) { const a = n * 0.52 + 0.4; const r = 0.75 - n * 0.022; q.lerp(v3(Math.sin(a) * r, 0, Math.cos(a) * r - 0.7), coil); }
        const lift = rear * Math.max(0, 1 - (n + 1) / 7) ** 1.4; const y = 0.17 + lift * 0.95 + 0.016 * Math.sin(t * 9 - n * 0.8); q.z -= lift * 0.05; q.y = y; const dx = prev.x - q.x; const dz = prev.z - q.z; const dy = prev.y - q.y; const flat = Math.hypot(dx, dz);
        E.set(n < 7 && rear > 0.03 ? -Math.atan2(dy, Math.max(0.05, flat)) * 0.8 : 0, Math.atan2(dx, dz + 1e-6), 0); Q.setFromEuler(E); const k = n > N - 6 ? 1 - (n - N + 6) * 0.075 : 1; S.setScalar(k); M.compose(q, Q, S); shells.setMatrixAt(n, M); seams.setMatrixAt(n, M);
        const ph = t * (run ? 34 : speed > 0.1 ? 20 : open ? 26 : 3) - n * 0.75; legs.forEach((m, s) => { E.set(E.x, Math.atan2(dx, dz + 1e-6) + Math.sin(ph + s * Math.PI) * 0.32, 0.12 * Math.cos(ph + s * Math.PI)); Q.setFromEuler(E); M.compose(q, Q, S); m.setMatrixAt(n, M); });
        if (n === N - 1) { tail.position.copy(q); tail.rotation.y = Math.atan2(dx, dz + 1e-6); } prev = q.clone();
      }
      for (const m of [shells, seams, ...legs]) m.instanceMatrix.needsUpdate = true;
      head.position.set(0, 0.22 + rear * 0.98, 0.04 + w * 0.12); head.rotation.x = approach(head.rotation.x, open ? 0.3 : rear * 0.45 - w * 0.5, dt * 9); head.rotation.y = Math.sin(t * 1.6) * 0.16; head.rotation.z = open ? 0.25 * Math.sin(t * 8) : 0; const bite = open ? 0.5 : 0.12 + w * 0.5 + 0.08 * Math.sin(t * 7); jaws[0]!.rotation.y = -bite; jaws[1]!.rotation.y = bite;
      sparks.forEach((p, i) => { const k = (t * 0.9 + i / 14) % 1; const a = i * 2.4; p.visible = run || mood.angry || w > 0.2; p.position.set(Math.sin(a) * 0.35, 0.2 + k * 0.9, Math.cos(a) * 0.35 - 0.3); p.scale.setScalar(1 - k * 0.85); });
      ember.opacity = presence; shell.emissive.setHex(run ? 0x701804 : 0x240402).lerp(FLASH, hit * 0.4); fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}
