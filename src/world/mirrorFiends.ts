import * as THREE from 'three';
import type { Ghost } from './actors';
import { taperTube, v3 } from './animals';
import { arm, fabric, hand, leg, loft, pivot } from './body';
import { createHead } from './head';
import { disposeTree } from './kit';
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
const furMap = (base: string, light: string, dark: string) => tex.canvasTexture(512, 512, (g, w, h, rnd) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const x = rnd() * w; const y = rnd() * h; g.strokeStyle = rnd() > 0.5 ? light : dark; g.globalAlpha = 0.25 + rnd() * 0.35; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 5 - 2.5, y + 7 + rnd() * 12); g.stroke(); } });

/** Màng cánh: mỏng, nổi gân, mép khía. */
const membrane = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => {
  g.fillStyle = '#4a2420'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { const x = rnd() * w; const y = rnd() * h; const r = 30 + rnd() * 80; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, rnd() > 0.5 ? 'rgba(20,8,10,.35)' : 'rgba(120,54,40,.25)'); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }
  const vein = (x: number, y: number, a: number, l: number, k: number): void => { if (k <= 0) return; g.lineWidth = k; g.strokeStyle = 'rgba(24,6,8,.75)'; g.beginPath(); g.moveTo(x, y); const u = x + Math.cos(a) * l; const v = y + Math.sin(a) * l; g.lineTo(u, v); g.stroke(); vein(u, v, a + 0.25 + rnd() * 0.4, l * 0.8, k - 1); if (rnd() > 0.3) vein(u, v, a - 0.3 - rnd() * 0.4, l * 0.75, k - 1); };
  for (let i = 0; i < 12; i++) vein(rnd() * w, 0, 1.2 + rnd() * 0.8, 70, 5);
});

/** Dơi yêu: lão đạo gầy đét trong thân dơi, tai to, râu bạc, búi tóc cài trâm, đôi cánh màng khoác như áo choàng. Mặt hướng +z. */
export function createBatSage(): Ghost {
  const object = new THREE.Group(); object.name = 'doi-yeu';
  const map = furMap('#3a322e', '#8a7a6c', '#14100e');
  const fur = std(map ? 0xffffff : 0x3a322e, 0.95, { emissive: 0x0a0706, ...(map ? { map } : {}) });
  const skin = std(0x6e5a50, 0.6, { emissive: 0x080504 }); const bone = std(0x3a2620, 0.5, { emissive: 0x080303 });
  const web = membrane(); const wingMat = std(web ? 0xffffff : 0x4a2420, 0.6, { side: THREE.DoubleSide, emissive: 0x1a0604, ...(web ? { map: web } : {}) });
  const robe = fabric(0x4a4232, { side: THREE.DoubleSide }); const beard = std(0xb8b2a4, 0.8); const claw = std(0x120c0a, 0.3); const jade = std(0x6a9a7a, 0.25); const fang = std(0xe0d4b4, 0.3); const maw = std(0x1a0204, 0.6);
  const face = createHead('luc-phi', 'gia'); face.hair.visible = false; face.materials[0]!.color.setRGB(0.78, 0.7, 0.66);
  const body = pivot(object, 0, 0.1); const torso = pivot(body, 0, 0.98);
  // Ngực xương xẩu phủ lông, mảnh đạo bào rách quấn hông
  put(torso, loft([[-0.16, 0.115, 0.1], [0.02, 0.125, 0.105], [0.18, 0.19, 0.15], [0.34, 0.205, 0.145], [0.45, 0.14, 0.12], [0.53, 0.075, 0.08], [0.58, 0.06, 0.066]], { rows: 54, seg: 56, fold: (q, y) => (y < 0.36 && Math.cos(q) > 0 ? 0.006 * Math.sin(y * 64) : 0) + 0.003 * Math.sin(q * 19 + y * 40) }), fur);
  { const g = loft([[-0.78, 0.25, 0.22], [-0.45, 0.2, 0.17], [-0.12, 0.15, 0.128], [-0.02, 0.138, 0.118]], { rows: 50, seg: 72, fold: (q, y) => 0.014 * Math.sin(q * 8 + y * 5) * Math.max(0.1, -y) }); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.55) p.setY(i, p.getY(i) + 0.2 * Math.abs(Math.sin(Math.atan2(p.getX(i), p.getZ(i)) * 7)) * ((-0.55 - p.getY(i)) / 0.23)); put(torso, g, robe); }
  put(torso, new THREE.TorusGeometry(0.142, 0.016, 8, 44), beard, 0, -0.03, 0).rotation.x = Math.PI / 2;
  // Lông bờm quanh cổ
  put(torso, merged(Array.from({ length: 90 }, (_, i) => { const a = i * 2.4; const g = new THREE.ConeGeometry(0.012, 0.13 + (i % 4) * 0.015, 4); g.rotateX(2.2); g.rotateY(a); g.translate(Math.sin(a) * 0.11, 0.45 + (i % 5) * 0.018, Math.cos(a) * 0.1); return g; })), fur);
  const legs = [1, -1].map((s) => { const l = leg(body, fur, s, true); for (let i = 0; i < 3; i++) { const g = new THREE.ConeGeometry(0.013, 0.13, 6); g.rotateX(1.9); g.rotateY((i - 1) * 0.5); put(l.tip, g, claw, (i - 1) * 0.03, -0.03, 0.06); } return l; });
  // Đầu: mặt lão đạo, tai dơi, búi tóc, râu dài
  const head = pivot(torso, 0, 0.6, 0.02); head.add(face.group); head.scale.set(0.93, 1.03, 0.97);
  put(head, loft([[0.09, 0.1, 0.12, -0.02], [0.17, 0.103, 0.124, -0.02], [0.23, 0.088, 0.108, -0.022], [0.275, 0.02, 0.03, -0.026]], { rows: 26, seg: 60, from: 0.7, to: Math.PI * 2 - 0.7, fold: (q) => 0.002 * Math.sin(q * 30) }), beard); put(head, new THREE.SphereGeometry(0.036, 18, 14), beard, 0, 0.3, -0.03); put(head, new THREE.CylinderGeometry(0.004, 0.004, 0.16, 8), jade, 0, 0.3, -0.03).rotation.z = 1.5;
  const ears = [-1, 1].map((s) => { const e = pivot(head, s * 0.088, 0.13, -0.02); const g = new THREE.SphereGeometry(0.085, 20, 16); g.scale(0.62, 1.75, 0.2); g.translate(0, 0.11, 0); put(e, g, fur); const q = new THREE.SphereGeometry(0.068, 18, 14); q.scale(0.55, 1.7, 0.14); q.translate(0, 0.105, 0.012); put(e, q, skin); e.rotation.set(-0.1, s * 0.35, -s * 0.45); return e; });
  const whisk = pivot(head, 0, -0.005, 0.085); put(whisk, merged(Array.from({ length: 26 }, (_, i) => taperTube([v3((i - 12.5) * 0.0032, 0, 0), v3((i - 12.5) * 0.0042, -0.12, 0.02), v3((i - 12.5) * 0.003, -0.3 - (i % 4) * 0.02, 0.005)], (k) => 0.0042 * (1 - k * 0.85), 14, 4))), beard);
  const jaw = pivot(head, 0, 0.012, 0.082); const hole = put(jaw, new THREE.SphereGeometry(0.026, 18, 14), maw, 0, 0, 0, false); hole.scale.set(1, 0.05, 0.35); const teeth = [-1, 1].map((s) => { const q = put(jaw, new THREE.ConeGeometry(0.0045, 0.03, 6), fang, s * 0.014, 0.004, 0.012); q.rotation.x = Math.PI; return q; });
  const eyes = face.eyes.map((e) => put(face.group, new THREE.SphereGeometry(0.0078, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffa020, transparent: true }), e.x, e.y, e.z + 0.007, false));
  // Cánh: tay gầy, bốn ngón dài căng màng
  const wings = [1, -1].map((s) => {
    const a = pivot(torso, s * 0.17, 0.4, -0.03); put(a, taperTube([v3(0, 0, 0), v3(s * 0.2, 0.1, 0), v3(s * 0.42, 0.26, 0)], () => 0.024, 20, 9), bone);
    const b = pivot(a, s * 0.42, 0.26); const tips = [[0.42, 0.38], [0.66, 0.06], [0.6, -0.42], [0.3, -0.82]] as const;
    for (const [x, y] of tips) put(b, taperTube([v3(0, 0, 0), v3(s * x * 0.55, y * 0.42 + 0.06, 0.02), v3(s * x, y, 0)], (k) => 0.016 - 0.011 * k, 22, 7), bone);
    put(b, new THREE.ConeGeometry(0.014, 0.1, 6), claw, 0, 0.06, 0.02);
    const sh = new THREE.Shape(); sh.moveTo(0, 0); let last: readonly [number, number] = [0, 0]; for (const [x, y] of tips) { const mx = (x + last[0]) * 0.42; const my = (y + last[1]) * 0.42; if (last[0]) sh.quadraticCurveTo(s * mx, my, s * x, y); else sh.lineTo(s * x, y); last = [x, y]; } sh.quadraticCurveTo(s * 0.02, -0.62, -s * 0.3, -0.86); sh.lineTo(-s * 0.42, -0.3); sh.closePath();
    const g = new THREE.ShapeGeometry(sh, 14); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, -0.05 * Math.sin(Math.min(1, Math.hypot(p.getX(i), p.getY(i))) * Math.PI)); g.computeVertexNormals(); put(b, g, wingMat);
    return { a, b, s };
  });
  const mats: THREE.Material[] = [fur, skin, bone, wingMat, robe, beard, claw, jade, fang, maw, ...face.materials, ...eyes.map((e) => e.material as THREE.Material)];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = ''; let gape = 0; let spread = 0.3;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(q) { mood = q; },
    setMode(q) { mode = q; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const howl = mode === 'gao'; const open = !!mood.open; const fly = mode === 'bay' || mode === 'nhao'; const perch = mode === 'dau';
      body.position.y = perch ? 0.02 : 0.16 + Math.sin(t * 2.2) * 0.05 + (fly ? 0.45 : 0);
      torso.rotation.x = approach(torso.rotation.x, open ? 0.7 : howl ? -0.3 : fly ? 0.75 : 0.2 + speed * 0.05 - w * 0.2, dt * 8);
      head.rotation.x = approach(head.rotation.x, open ? 0.35 : howl ? -0.35 : fly ? -0.6 : -0.12, dt * 8); head.rotation.z = Math.sin(t * 0.9) * 0.1;
      gape = approach(gape, howl ? 0.35 + w * 0.65 : open ? 0.3 : 0.04, dt * 9); hole.scale.y = 0.05 + gape * 1.45; hole.position.y = -gape * 0.02; for (const q of teeth) { q.visible = gape > 0.12; q.position.y = 0.012; }
      const want = open ? 0.06 : howl ? 1.15 : fly ? 1 : perch ? 0.02 : 0.3 + w * 0.75; spread = approach(spread, want, dt * 7); const flap = fly ? Math.sin(t * 13) * 0.55 : Math.sin(t * 2.2) * 0.07;
      for (const { a, b, s } of wings) { a.rotation.z = s * (-0.95 + spread * 1.05 + flap * 0.6); b.rotation.z = s * (-0.55 + spread * 0.6 + flap * 0.4); a.rotation.y = s * (0.75 - spread * 0.65); b.rotation.y = s * (0.7 - spread * 0.65); }
      legs.forEach((l, i) => { l.a.rotation.x = approach(l.a.rotation.x, fly ? 0.7 : perch ? -1.2 : -0.18 + Math.sin(t * 2.2 + i) * 0.06, dt * 8); l.b.rotation.x = approach(l.b.rotation.x, perch ? 1.7 : 0.45, dt * 8); });
      ears.forEach((e, i) => { e.rotation.x = -0.1 + Math.sin(t * 5 + i * 1.7) * 0.06 - (howl ? 0.4 : 0); }); whisk.rotation.x = Math.sin(t * 1.6) * 0.06 - gape * 0.3;
      for (const e of eyes) (e.material as THREE.MeshBasicMaterial).color.setHex(mood.angry || w > 0.05 ? 0xff4010 : 0xffa020); face.blink(open ? 0.7 : 0);
      fur.emissive.setHex(0x0a0706).lerp(FLASH, hit * 0.4); fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Sắt đúc rỗ, gỉ ở chỗ lõm. */
const iron = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => { g.fillStyle = '#54504c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = rnd() * w; const y = rnd() * h; const r = 2 + rnd() ** 3 * 34; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, ['rgba(20,18,18,.5)', 'rgba(128,66,34,.42)', 'rgba(150,146,140,.25)'][Math.floor(rnd() * 3)]!); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); } });

/** Quả cân đè quỷ: quả cân sắt to bằng người, đúc nổi khuôn mặt nhăn nhó, đòn cân làm vai, hai đĩa đồng treo xích làm tay. Mặt hướng +z. */
export function createWeightSpirit(): Ghost {
  const object = new THREE.Group(); object.name = 'can-quy';
  const map = iron(); const metal = std(map ? 0xffffff : 0x54504c, 0.55, { metalness: 0.55, emissive: 0x060505, ...(map ? { map } : {}) }); const dark = std(0x0a0808, 0.8); const brass = std(0xa8803a, 0.35, { metalness: 0.75, emissive: 0x140c02 }); const wood = std(0x3a2012, 0.5); const cord = std(0x8a1c14, 0.7, { emissive: 0x240402 });
  const coal = new THREE.MeshBasicMaterial({ color: 0xff7a28, transparent: true });
  const body = pivot(object, 0, 0); const mass = pivot(body, 0, 0);
  // Thân quả cân: đáy bè, eo thắt, vai tròn, cổ nhỏ có khoen
  put(mass, loft([[0, 0.4, 0.4], [0.05, 0.44, 0.44], [0.2, 0.455, 0.455], [0.45, 0.4, 0.4], [0.62, 0.37, 0.37], [0.85, 0.42, 0.42], [1.1, 0.43, 0.43], [1.32, 0.31, 0.31], [1.44, 0.16, 0.16], [1.5, 0.13, 0.13], [1.53, 0.02, 0.02]], { rows: 90, seg: 84, fold: (q, y) => 0.0035 * Math.sin(q * 17 + y * 31) + (y > 0.09 && y < 0.17 ? 0.012 : 0) }), metal);
  put(mass, new THREE.TorusGeometry(0.15, 0.04, 14, 40), metal, 0, 1.63, 0); for (const y of [0.52, 0.72]) put(mass, new THREE.TorusGeometry(y < 0.6 ? 0.395 : 0.385, 0.018, 10, 70), brass, 0, y, 0).rotation.x = Math.PI / 2;
  // Mặt đúc nổi: trán gồ, mày nhíu, mũi bè, miệng méo
  const face = pivot(mass, 0, 1.0, 0.33); const lump = (x: number, y: number, z: number, r: number, sx: number, sy: number, sz: number) => { const g = new THREE.SphereGeometry(r, 22, 16); g.scale(sx, sy, sz); g.translate(x, y, z); return g; };
  const brow = pivot(face, 0, 0.12, 0.07); put(brow, merged([taperTube([v3(-0.24, 0.02, -0.03), v3(-0.13, 0.045, 0.05), v3(-0.03, -0.015, 0.075)], (k) => 0.026 + 0.01 * k, 24, 10), taperTube([v3(0.24, 0.02, -0.03), v3(0.13, 0.045, 0.05), v3(0.03, -0.015, 0.075)], (k) => 0.026 + 0.01 * k, 24, 10)]), metal);
  put(face, merged([lump(0, -0.02, 0.09, 0.055, 0.9, 1.35, 0.9), lump(-0.045, -0.07, 0.085, 0.034, 1, 0.8, 0.9), lump(0.045, -0.07, 0.085, 0.034, 1, 0.8, 0.9), lump(-0.19, -0.08, 0.01, 0.085, 1, 0.8, 0.7), lump(0.19, -0.08, 0.01, 0.085, 1, 0.8, 0.7), lump(0, -0.265, 0.045, 0.085, 1.4, 0.6, 0.6)]), metal);
  const eyes = [-1, 1].map((s) => { put(face, lump(0, 0, 0, 0.05, 1.15, 0.72, 0.5), dark, s * 0.115, 0.055, 0.075); return put(face, new THREE.SphereGeometry(0.021, 14, 10), coal, s * 0.112, 0.052, 0.098, false); });
  const mouth = pivot(face, 0, -0.175, 0.07); put(mouth, lump(0, 0, 0, 0.09, 1.5, 0.42, 0.5), dark); const teeth = put(mouth, merged(Array.from({ length: 8 }, (_, i) => { const g = new THREE.BoxGeometry(0.024, 0.03, 0.02); g.translate((i - 3.5) * 0.029, i % 2 ? 0.02 : -0.02, 0.036 - Math.abs(i - 3.5) * 0.004); return g; })), brass); teeth.castShadow = false;
  // Vạch cân khắc trên eo
  put(mass, merged(Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2; const g = new THREE.BoxGeometry(0.007, i % 5 ? 0.03 : 0.06, 0.012); g.translate(0, 0.62, 0.373); g.rotateY(a); return g; })), brass);
  // Đòn cân làm vai, xích và hai đĩa đồng
  const beam = pivot(mass, 0, 1.4, 0); { const g = taperTube([v3(-0.98, 0, 0), v3(0, 0.03, 0), v3(0.98, 0, 0)], (k) => 0.024 + 0.014 * Math.sin(k * Math.PI), 40, 12); put(beam, g, wood); put(beam, merged(Array.from({ length: 24 }, (_, i) => { const q = new THREE.SphereGeometry(0.006, 8, 6); q.translate(-0.86 + i * 0.075, 0.035, 0.018); return q; })), brass); for (const s of [-1, 1]) put(beam, new THREE.SphereGeometry(0.044, 16, 12), brass, s * 0.98, 0, 0); }
  const pans = [-1, 1].map((s) => { const p = pivot(beam, s * 0.96, 0); const links: THREE.BufferGeometry[] = []; for (let c = 0; c < 3; c++) for (let i = 0; i < 9; i++) { const g = new THREE.TorusGeometry(0.018, 0.005, 6, 12); if (i % 2) g.rotateY(Math.PI / 2); const k = (i + 0.5) / 9; const a = c * 2.094; g.translate(Math.sin(a) * k * 0.22, -k * 0.62, Math.cos(a) * k * 0.22); links.push(g); } put(p, merged(links), brass); const pts = [[0, 0], [0.12, 0.012], [0.2, 0.05], [0.245, 0.1], [0.25, 0.108], [0.24, 0.112], [0.19, 0.066], [0.1, 0.03], [0, 0.02]].map(([x, y]) => new THREE.Vector2(x, y)); const d = new THREE.LatheGeometry(pts, 46); d.translate(0, -0.73, 0); put(p, d, brass).material = brass; return { p, s }; });
  const line = put(object, taperTube([v3(0, 1.75, 0), v3(0.03, 4, 0), v3(0, 9, 0)], () => 0.014, 30, 6), cord, 0, 0, 0, false);
  const chips = Array.from({ length: 10 }, (_, i) => put(object, new THREE.DodecahedronGeometry(0.03 + (i % 3) * 0.018, 0), dark, 0, 0, 0, false));
  const mats: THREE.Material[] = [metal, dark, brass, wood, cord, coal];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = ''; let lift = 0.25; let was = false; let slam = 9;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(q) { mood = q; },
    setMode(q) { mode = q; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); hit = Math.max(0, hit - dt * 6); slam += dt;
      const w = mood.windup; const pound = mode === 'nen'; const open = !!mood.open; if (was && !pound) slam = 0; was = pound;
      lift = open || mode === 'lun' ? approach(lift, -0.12, dt * 30) : approach(lift, pound ? 0.3 + w * 1.15 : 0.25 + Math.sin(t * 1.9) * 0.05, dt * 7);
      body.position.y = lift; mass.rotation.z = Math.sin(t * 1.4) * 0.05 + (open ? 0.14 : 0); mass.rotation.x = approach(mass.rotation.x, open ? 0.2 : -w * 0.22 + speed * 0.05, dt * 8);
      beam.rotation.z = Math.sin(t * 1.7) * 0.12 + (pound ? 0 : w * 0.5); beam.rotation.y = pound ? 0 : -w * 1.1 + (mood.windup > 0 ? 0 : Math.sin(t * 0.8) * 0.1);
      for (const { p, s } of pans) { p.rotation.z = -beam.rotation.z + Math.sin(t * 2.3 + s) * 0.14 + s * w * 0.7; p.rotation.x = Math.sin(t * 1.9 + s) * 0.12 - w * 0.6; }
      brow.position.y = 0.12 - w * 0.03; mouth.scale.y = 0.7 + w * 1.4 + (open ? 0.9 : 0); for (const e of eyes) e.scale.setScalar(open ? 0.45 : 1 + w * 0.7); coal.color.setHex(mood.angry ? 0xff3010 : 0xff7a28);
      chips.forEach((c, i) => { const k = Math.min(1, slam * 1.4); c.visible = slam < 0.75; const a = i * 0.63; c.position.set(Math.sin(a) * (0.5 + k), Math.max(0.02, Math.sin(k * Math.PI) * 0.7), Math.cos(a) * (0.5 + k)); c.rotation.set(t * 5, i, 0); });
      line.position.y = lift; metal.emissive.setHex(0x060505).lerp(FLASH, hit * 0.4); fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Khuôn mặt mượn: mặt nạ da mềm, mỗi cái một nét. */
function borrowedFace(kind: number): THREE.BufferGeometry {
  const g = loft([[-0.115, 0.03, 0.03], [-0.07, 0.056, 0.055], [0, 0.074, 0.066], [0.06, 0.08, 0.066], [0.11, 0.066, 0.05], [0.135, 0.03, 0.02]], { rows: 26, seg: 30, from: -1.35, to: 1.35 });
  const p = g.attributes.position as THREE.BufferAttribute; const bump = (x: number, y: number, cx: number, cy: number, r: number) => Math.exp(-(((x - cx) ** 2 + (y - cy) ** 2) / (r * r)));
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); const y = p.getY(i); p.setZ(i, p.getZ(i) + 0.026 * bump(x, y * 0.7, 0, -0.003, 0.016 + kind * 0.002) + 0.009 * bump(x, y * 1.8, 0, -0.095, 0.022) - 0.014 * (bump(x, y * 1.6, 0.032, 0.05, 0.015) + bump(x, y * 1.6, -0.032, 0.05, 0.015))); } g.computeVertexNormals(); return g;
}
const maskSkin = (kind: number) => tex.canvasTexture(256, 256, (g, w, h) => { g.fillStyle = ['#d8b8a0', '#c8a488', '#e0c8b8', '#b89078'][kind % 4]!; g.fillRect(0, 0, w, h); });

/** Yêu nữ ngàn mặt: áo dài hồng tro, tóc dài, mặt nhẵn trơn không mắt mũi, năm khuôn mặt mượn lượn quanh, tay cầm kéo thợ cạo. Mặt hướng +z. */
export function createFacelessWoman(): Ghost {
  const object = new THREE.Group(); object.name = 'thien-dien';
  const skin = std(0xc8a898, 0.42, { emissive: 0x140c0a }); const smooth = std(0xd8b8a8, 0.3, { emissive: 0x180e0c }); const gown = fabric(0x9a5a68, { side: THREE.DoubleSide }); gown.emissive.setHex(0x14060a); const inner = fabric(0x2c1c24, { side: THREE.DoubleSide }); const hair = std(0x0c090c, 0.3, { side: THREE.DoubleSide }); const steel = std(0xb8c0c4, 0.18, { metalness: 0.9, emissive: 0x080a0b }); const silver = std(0xc8b088, 0.3, { metalness: 0.7 }); const lip = std(0x8a1420, 0.35);
  const body = pivot(object, 0, 0); const torso = pivot(body, 0, 0.95);
  put(torso, loft([[-0.92, 0.36, 0.33], [-0.6, 0.27, 0.24], [-0.25, 0.2, 0.17], [-0.05, 0.142, 0.108], [0.06, 0.128, 0.098], [0.2, 0.15, 0.115], [0.3, 0.155, 0.12], [0.4, 0.15, 0.09], [0.45, 0.085, 0.068], [0.49, 0.052, 0.052]], { rows: 90, seg: 96, fold: (q, y) => 0.017 * Math.sin(q * 9 + y * 3) * Math.max(0, -0.15 - y) }), gown);
  put(torso, loft([[0.42, 0.075, 0.066], [0.5, 0.052, 0.052], [0.535, 0.053, 0.053]], { rows: 10, seg: 40 }), inner); put(torso, new THREE.TorusGeometry(0.134, 0.012, 8, 46), inner, 0, 0.03, 0).rotation.x = Math.PI / 2; torso.children.at(-1)!.scale.y = 0.8; for (let i = 0; i < 5; i++) put(torso, new THREE.SphereGeometry(0.009, 10, 8), silver, 0.012 + i * 0.022, 0.42 - i * 0.045, 0.1 + i * 0.006);
  const armL = arm(torso, skin, 1, 0.82, 0.155); const armR = arm(torso, skin, -1, 0.82, 0.155);
  for (const a of [armL, armR]) { put(a.a, loft([[-0.29, 0.06, 0.064], [-0.1, 0.055, 0.06], [0, 0.056, 0.062], [0.05, 0.018, 0.02]], { rows: 20, seg: 30 }), gown); put(a.b, loft([[-0.2, 0.13, 0.12], [-0.1, 0.082, 0.08], [0.02, 0.058, 0.062]], { rows: 22, seg: 40, fold: (q, y) => 0.01 * Math.sin(q * 7) * Math.max(0, -y * 5) }), gown); } hand(armL.tip, skin, 1, 0.3, 0.92, 0.03); hand(armR.tip, skin, -1, 0.85, 0.92, 0.03);
  // Đầu nhẵn trơn, tóc rẽ ngôi dài tới lưng
  const head = pivot(torso, 0, 0.545, 0.012); put(head, loft([[-0.03, 0.02, 0.025, 0.045], [-0.005, 0.045, 0.05, 0.032], [0.05, 0.068, 0.082, 0.008], [0.12, 0.08, 0.096, -0.008], [0.19, 0.078, 0.094, -0.014], [0.235, 0.05, 0.062, -0.018], [0.25, 0.004, 0.004, -0.018]], { rows: 44, seg: 50 }), smooth); put(head, new THREE.CylinderGeometry(0.045, 0.05, 0.12, 24), smooth, 0, -0.04, -0.01);
  put(head, loft([[-0.52, 0.13, 0.05, -0.14], [-0.25, 0.135, 0.07, -0.1], [0, 0.112, 0.1, -0.05], [0.12, 0.096, 0.108, -0.022], [0.2, 0.09, 0.106, -0.02], [0.25, 0.06, 0.074, -0.022], [0.268, 0.004, 0.004, -0.022]], { rows: 60, seg: 90, from: 0.92, to: Math.PI * 2 - 0.92, fold: (q, y) => 0.0035 * Math.sin(q * 34 + y * 3) }), hair); for (const s of [-1, 1]) put(head, taperTube([v3(s * 0.02, 0.247, 0.045), v3(s * 0.066, 0.18, 0.07), v3(s * 0.088, 0.05, 0.045), v3(s * 0.1, -0.16, 0.05), v3(s * 0.085, -0.4, 0.07)], (k) => 0.021 * (1 - k * 0.7), 40, 8), hair);
  // Khuôn mặt mượn đang đeo hờ, lệch khỏi mặt thật
  const maskMats = [0, 1, 2, 3].map((k) => { const m = maskSkin(k); return std(m ? 0xffffff : 0xd8b8a0, 0.5, { side: THREE.DoubleSide, emissive: 0x100a08, ...(m ? { map: m } : {}) }); });
  const features = (o: THREE.Object3D, k: number) => { const dark = hair; for (const s of [-1, 1]) { const e = put(o, new THREE.SphereGeometry(0.012, 12, 8), dark, s * 0.032, 0.031, 0.058, false); e.scale.set(1.35, 0.3 + (k % 3) * 0.12, 0.4); const b = put(o, new THREE.CapsuleGeometry(0.0022, 0.026, 3, 6), dark, s * 0.034, 0.057, 0.061, false); b.rotation.z = Math.PI / 2 + s * (0.1 + (k % 2) * 0.22); } const l = put(o, new THREE.SphereGeometry(0.014, 14, 8), lip, 0, -0.053, 0.066, false); l.scale.set(1.35 - (k % 3) * 0.2, 0.4, 0.4); };
  const worn = pivot(head, 0.012, 0.105, 0.028); put(worn, borrowedFace(0), maskMats[0]!); features(worn, 0);
  const masks = Array.from({ length: 5 }, (_, i) => { const o = pivot(object, 0, 0); put(o, borrowedFace(i), maskMats[i % 4]!); features(o, i + 1); return o; });
  // Kéo thợ cạo dài và lọn tóc vừa cắt
  const shears = pivot(armR.tip, 0, -0.09, 0.02); const blades = [-1, 1].map((s) => { const b = pivot(shears, 0, 0); const g = new THREE.ConeGeometry(0.014, 0.3, 4); g.scale(1, 1, 0.3); g.rotateX(Math.PI); g.translate(s * 0.006, -0.17, 0); put(b, g, steel); put(b, new THREE.TorusGeometry(0.026, 0.006, 8, 24), steel, s * 0.026, 0.045, 0); return { b, s }; });
  const lock = pivot(armL.tip, 0, -0.1, 0); put(lock, merged(Array.from({ length: 22 }, (_, i) => taperTube([v3((i % 5) * 0.004 - 0.008, 0.05, (i % 4) * 0.004), v3((i % 5) * 0.007 - 0.014, -0.1, 0.01), v3((i % 5) * 0.012 - 0.024, -0.24, (i % 4) * 0.012)], () => 0.0026, 10, 4))), hair); put(lock, new THREE.TorusGeometry(0.014, 0.004, 6, 18), lip, 0, 0.02, 0).rotation.x = Math.PI / 2; lock.visible = false;
  const mist = new THREE.MeshBasicMaterial({ color: 0xe88aa0, transparent: true, opacity: 0, depthWrite: false }); const puffs = Array.from({ length: 9 }, () => put(object, new THREE.IcosahedronGeometry(0.3, 2), mist, 0, 0, 0, false));
  const mats: THREE.Material[] = [skin, smooth, gown, inner, hair, steel, silver, lip, ...maskMats];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = ''; let cut = 0; let off = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(q) { mood = q; },
    setMode(q) { mode = q; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const run = mode === 'toc'; const snip = mode === 'cat'; const fog = mode === 'suong'; const open = !!mood.open; const bare = open || mode === 'tran';
      body.position.y = 0.03 + Math.sin(t * 1.8) * 0.025; body.rotation.z = Math.sin(t * 1.1) * 0.035;
      torso.rotation.x = approach(torso.rotation.x, open ? 0.5 : run ? 0.32 : 0.07 - w * 0.15 + speed * 0.03, dt * 9); torso.rotation.y = approach(torso.rotation.y, -w * 0.45, dt * 9);
      head.rotation.z = Math.sin(t * 0.8) * 0.16; head.rotation.x = open ? 0.3 : -0.04;
      armR.a.rotation.x = approach(armR.a.rotation.x, open ? 0.2 : fog ? -0.4 : -0.65 - w * 1.35, dt * 12); armR.b.rotation.x = approach(armR.b.rotation.x, -0.75 + w * 0.45, dt * 12); armL.a.rotation.x = approach(armL.a.rotation.x, run ? -2.3 : fog ? -1.4 : -0.3, dt * 10); armL.b.rotation.x = approach(armL.b.rotation.x, run ? -0.2 : -0.55, dt * 10);
      cut += dt * (snip || w > 0.1 ? 16 : 3); shears.rotation.x = 1.15; for (const { b, s } of blades) b.rotation.z = s * (0.09 + 0.16 * Math.abs(Math.sin(cut))); lock.visible = run; lock.rotation.z = Math.sin(t * 9) * 0.3;
      off = approach(off, bare ? 1 : 0, dt * 6); worn.position.set(0.012 + off * 0.13, 0.105 - off * 0.09, 0.028 + off * 0.03); worn.rotation.set(0, off * 0.7, -0.08 - off * 0.7 + Math.sin(t * 1.4) * 0.03);
      masks.forEach((o, i) => { const a = t * (0.6 + w) + i * 1.257; const r = 0.62 + w * 0.3 + Math.sin(t + i) * 0.06; o.position.set(Math.sin(a) * r, 1.25 + Math.sin(t * 1.3 + i * 1.7) * 0.28 - (open ? 0.7 : 0), Math.cos(a) * r); o.rotation.set(0, a, Math.sin(t + i) * 0.3); });
      const f = fog ? 0.12 + w * 0.3 : 0.07; mist.opacity = f * presence; puffs.forEach((p, i) => { const k = (t * 0.25 + i / 9) % 1; const a = i * 2.4 + t * 0.3; p.position.set(Math.sin(a) * (0.35 + k * (fog ? 2 : 0.7)), 0.15 + k * 0.5, Math.cos(a) * (0.35 + k * (fog ? 2 : 0.7))); p.scale.setScalar(0.4 + k * 1.1); });
      gown.emissive.setHex(mood.angry ? 0x30080e : 0x14060a).lerp(FLASH, hit * 0.4); fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Men sứ trắng rạn chân chim, hoa lam vẽ mây. */
export const crazedGlaze = () => tex.canvasTexture(1024, 512, (g, w, h, rnd) => {
  g.fillStyle = '#ece8de'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(60,90,140,.6)'; for (let i = 0; i < 16; i++) { const x = i * 64 + 32; for (let k = 0; k < 4; k++) { g.lineWidth = 3 - k * 0.5; g.beginPath(); g.arc(x, h * 0.45 + (i % 2) * 24, 26 - k * 6, k * 0.8, k * 0.8 + 4); g.stroke(); } }
  for (let i = 0; i < 150; i++) { let x = rnd() * w; let y = rnd() * h; g.strokeStyle = `rgba(70,54,44,${0.2 + rnd() * 0.35})`; g.lineWidth = 0.7 + rnd() * 0.8; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += rnd() * 50 - 25; y += rnd() * 50 - 25; g.lineTo(x, y); } g.stroke(); }
});
export const basinShape = (k = 1): THREE.BufferGeometry => new THREE.LatheGeometry([[0, 0.05], [0.18, 0.05], [0.2, 0], [0.24, 0], [0.25, 0.05], [0.36, 0.16], [0.46, 0.32], [0.5, 0.45], [0.55, 0.48], [0.555, 0.5], [0.52, 0.51], [0.465, 0.47], [0.42, 0.34], [0.32, 0.19], [0.18, 0.1], [0, 0.085]].map(([x, y]) => new THREE.Vector2(x! * k, y! * k)), 72);

/** Tụ âm bồn: chậu sứ trắng lơ lửng, tro và khói cuộn lên thành thân người không rõ mặt, nhiều cánh tay tro bám miệng chậu, vàng giả rơi lả tả. Mặt hướng +z. */
export function createBoneBasin(): Ghost {
  const object = new THREE.Group(); object.name = 'chau-am';
  const glaze = crazedGlaze(); const china = std(glaze ? 0xb4aca0 : 0xa8a298, 0.3, { side: THREE.DoubleSide, emissive: 0x0c0c0c, ...(glaze ? { map: glaze } : {}) });
  const ashMap = tex.canvasTexture(256, 256, (g, w, h, rnd) => { g.fillStyle = '#7a7470'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(40,36,36,.4)' : 'rgba(200,194,186,.35)'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } });
  const ash = std(ashMap ? 0xffffff : 0x7a7470, 1, { emissive: 0x0a0808, ...(ashMap ? { map: ashMap } : {}) }); const deep = new THREE.MeshBasicMaterial({ color: 0x050304, transparent: true }); const glow = new THREE.MeshBasicMaterial({ color: 0xffc850, transparent: true }); const gold = std(0xe8b440, 0.25, { metalness: 0.85, emissive: 0x3a2604 });
  const body = pivot(object, 0, 0); const bowl = pivot(body, 0, 0.42); bowl.scale.setScalar(1.25); put(bowl, basinShape(), china); put(bowl, new THREE.CircleGeometry(0.44, 50), deep, 0, 0.4, 0, false).rotation.x = -Math.PI / 2; for (const y of [0.485, 0.03]) put(bowl, new THREE.TorusGeometry(y > 0.1 ? 0.552 : 0.235, 0.01, 8, 70), gold, 0, y, 0).rotation.x = Math.PI / 2;
  // Thân tro vặn lên từ lòng chậu
  const trunk = pivot(bowl, 0, 0.36); put(trunk, loft([[0, 0.34, 0.3], [0.12, 0.2, 0.18], [0.3, 0.13, 0.115], [0.5, 0.16, 0.125], [0.68, 0.205, 0.13], [0.8, 0.15, 0.1], [0.87, 0.06, 0.055], [0.93, 0.05, 0.05]], { rows: 76, seg: 60, fold: (q, y) => 0.016 * Math.sin(q * 3 + y * 17) + 0.006 * Math.sin(q * 11 - y * 43) }), ash);
  const head = pivot(trunk, 0, 0.95, 0.02); put(head, loft([[-0.03, 0.045, 0.05], [0.03, 0.075, 0.08], [0.11, 0.088, 0.1], [0.2, 0.07, 0.085], [0.245, 0.01, 0.01]], { rows: 34, seg: 40, fold: (q, y) => 0.006 * Math.sin(q * 7 + y * 60) - 0.018 * Math.exp(-(((y - 0.115) / 0.026) ** 2)) * Math.max(0, Math.cos(q * 2 + Math.PI) * Math.cos(q)) }), ash); const eyes = [-1, 1].map((s) => put(head, new THREE.SphereGeometry(0.0125, 12, 9), glow, s * 0.034, 0.118, 0.084, false)); const mouth = put(head, new THREE.SphereGeometry(0.03, 18, 12), deep, 0, 0.034, 0.066, false);
  const armL = arm(trunk, ash, 1, 0.95, 0.17); const armR = arm(trunk, ash, -1, 0.95, 0.17); for (const a of [armL, armR]) { a.a.parent!.position.y = 0.72; a.b.scale.y = 1.25; } hand(armL.tip, ash, 1, 0.3, 1.25, 0.03); hand(armR.tip, ash, -1, 0.3, 1.25, 0.03);
  // Những bàn tay khác bám miệng chậu
  const grips = Array.from({ length: 9 }, (_, i) => { const a = 0.55 + (i / 9) * Math.PI * 2; const o = pivot(bowl, Math.sin(a) * 0.47, 0.44, Math.cos(a) * 0.47); o.rotation.y = a; put(o, taperTube([v3(0, -0.2, -0.16), v3(0, 0.05, -0.06), v3(0, 0.12, 0.015)], () => 0.026, 18, 9), ash); const h = pivot(o, 0, 0.125, 0.025); h.rotation.set(-0.7, Math.PI / 2, 0); hand(h, ash, i % 2 ? 1 : -1, 0.55, 0.9); return o; });
  const ingot = (() => { const g = loft([[-0.06, 0.02, 0.016], [-0.035, 0.034, 0.026], [0, 0.036, 0.028], [0.035, 0.034, 0.026], [0.06, 0.02, 0.016]], { rows: 14, seg: 18, square: 3 }); g.rotateZ(Math.PI / 2); return g; })(); const drops = Array.from({ length: 8 }, () => put(object, ingot.clone(), gold, 0, 0, 0, false)); ingot.dispose();
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0x2a2426, transparent: true, opacity: 0.3, depthWrite: false }); const smoke = Array.from({ length: 12 }, () => put(object, new THREE.IcosahedronGeometry(0.26, 2), smokeMat, 0, 0, 0, false));
  const mats: THREE.Material[] = [china, ash, deep, glow, gold];
  let t = 0; let hit = 0; let presence = 0; let mood = CALM; let mode = ''; let rise = 1;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(q) { mood = q; },
    setMode(q) { mode = q; },
    animate(dt, { speed }) {
      t += dt * (mood.stunned ? 0.08 : 1); hit = Math.max(0, hit - dt * 6);
      const w = mood.windup; const suck = mode === 'hut'; const rain = mode === 'vang'; const claim = mode === 'doi'; const open = !!mood.open;
      body.position.y = 0.12 + Math.sin(t * 1.6) * 0.05 - (open ? 0.3 : 0); bowl.rotation.x = approach(bowl.rotation.x, suck ? 0.75 : open ? 0.3 : 0.04 + speed * 0.04, dt * 6); bowl.rotation.z = Math.sin(t * 1.2) * 0.05; bowl.rotation.y = suck ? bowl.rotation.y + dt * 5 : approach(bowl.rotation.y % 6.283, 0, dt * 6);
      rise = approach(rise, suck ? 0.12 : open ? 0.55 : 1, dt * 6); trunk.scale.set(1, rise, 1); trunk.rotation.x = approach(trunk.rotation.x, open ? 0.6 : 0.12 - w * 0.25, dt * 8); trunk.rotation.y = Math.sin(t * 0.9) * 0.16;
      head.rotation.z = Math.sin(t * 1.3) * 0.18; mouth.scale.set(1, 0.35 + w * 1.5 + (open ? 0.6 : 0), 0.6); for (const e of eyes) e.scale.setScalar(open ? 0.5 : 1 + w * 0.8); glow.color.setHex(claim || mood.angry ? 0xff4a20 : 0xffc850);
      for (const [a, s] of [[armL, 1], [armR, -1]] as const) { a.a.rotation.x = approach(a.a.rotation.x, open ? -0.1 : claim ? -1.5 : rain ? -2.4 : -0.7 - w * (s < 0 ? 1.7 : 1), dt * 10); a.b.rotation.x = approach(a.b.rotation.x, -0.5 + w * 0.3, dt * 10); a.a.rotation.z = s * (0.2 + (rain ? 0.5 : w * 0.3)); }
      grips.forEach((g, i) => { g.rotation.x = Math.sin(t * 2.4 + i * 1.3) * 0.13 - w * 0.12; g.position.y = 0.44 + Math.sin(t * 1.9 + i) * 0.015; });
      drops.forEach((d, i) => { const k = (t * (rain ? 1.1 : 0.4) + i / 8) % 1; const a = i * 2.4 + 1; const r = 0.62 + k * (rain ? 1 : 0.18); d.position.set(Math.sin(a) * r, 1.05 + body.position.y - k * k * 1.1 + (rain ? Math.sin(k * Math.PI) * 0.6 : 0), Math.cos(a) * r); d.rotation.set(t * 3 + i, t * 2, 0); d.visible = !suck; });
      smoke.forEach((q, i) => { const k = (t * 0.32 + i / 12) % 1; const a = i * 2.4 + t * 0.5; const r = suck ? 2.4 * (1 - k) + 0.1 : 0.35 + k * 0.5; q.position.set(Math.sin(a) * r, suck ? 0.7 + k * 0.4 : 0.9 + k * 1.1, Math.cos(a) * r); q.scale.setScalar(suck ? 0.5 + (1 - k) * 0.5 : 0.4 + k); }); smokeMat.opacity = presence * (suck ? 0.4 : 0.22);
      china.emissive.setHex(0x0c0c0c).lerp(FLASH, hit * 0.35); ash.emissive.setHex(0x0a0808).lerp(FLASH, hit * 0.4); fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}
