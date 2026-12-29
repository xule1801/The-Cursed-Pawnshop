import * as THREE from 'three';
import { loft } from './body';
import type { Quality } from '../core/settings';
import type { Vec2 } from '../core/types';
import { merged } from './props';
import * as tex from './textures';

export type EffectName =
  | 'bua-chay' | 'nep-vang' | 'lua-nen' | 'trung-don' | 'khoa-bong' | 'thu-phuc' | 'lo-ho-than' | 'vet-dan-lo'
  | 'hien-hinh' | 'xiem-xich' | 'phun-noc' | 'mau-luoi' | 'manh-vo' | 'tro-bay';

interface P { x: number; y: number; z: number; vx: number; vy: number; vz: number; g: number; drag: number; life: number; max: number; size: number; c: THREE.Color; to: THREE.Vector3 | null }

const VERT = `attribute float size; attribute vec4 tint; varying vec4 vC;
void main(){ vC=tint; vec4 p=modelViewMatrix*vec4(position,1.0); gl_PointSize=size*420.0/max(0.3,-p.z); gl_Position=projectionMatrix*p; }`;
const FRAG = `varying vec4 vC; void main(){ float d=length(gl_PointCoord-0.5); if(d>0.5) discard; gl_FragColor=vec4(vC.rgb, vC.a*smoothstep(0.5,0.05,d)); }`;

/** Chùm móng cong mọc quanh một vòng, cao thấp khác nhau. */
function nailBurst(): THREE.BufferGeometry {
  return merged(Array.from({ length: 15 }, (_, i) => { const a = i * 2.4; const r = 0.18 + 0.62 * Math.sqrt(i / 15); const h = 0.5 + (i % 4) * 0.1; const g = new THREE.ConeGeometry(0.075, h, 9); g.scale(1, 1, 0.45); g.translate(0, h / 2, 0); g.rotateX(0.28 + (i % 3) * 0.08); g.rotateY(a); g.translate(Math.sin(a) * r, 0, Math.cos(a) * r); return g; }));
}

/** Hạt, vòng báo đòn và lá bùa bay. Hạt dùng lại từ một bể cố định. */
/** Thỏi vàng hình thuyền. */
function ingotGeometry(): THREE.BufferGeometry { const g = loft([[-0.12, 0.05, 0.05], [-0.07, 0.075, 0.034], [0, 0.08, 0.04], [0.07, 0.075, 0.034], [0.12, 0.05, 0.05]], { rows: 16, seg: 22, square: 3 }); g.rotateZ(Math.PI / 2); return g; }

/** Vết bàn chân trần: gót, lòng và năm ngón, mũi hướng +z. */
function footGeometry(): THREE.BufferGeometry {
  const spot = (x: number, z: number, rx: number, rz: number) => { const g = new THREE.CircleGeometry(1, 18); g.rotateX(-Math.PI / 2); g.scale(rx, 1, rz); g.translate(x, 0, z); return g; };
  return merged([spot(0, -0.1, 0.05, 0.065), spot(0.018, -0.01, 0.036, 0.09), spot(0, 0.075, 0.066, 0.06), ...[0, 1, 2, 3, 4].map((i) => spot(-0.052 + i * 0.027, 0.158 - i * i * 0.0035, 0.018 - i * 0.0018, 0.022 - i * 0.002))]);
}

export class Effects {
  readonly group = new THREE.Group();
  private readonly n: number;
  private ps: P[] = [];
  private pos: Float32Array;
  private tint: Float32Array;
  private size: Float32Array;
  private geo = new THREE.BufferGeometry();
  private ring: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private disc: THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>;
  private shieldMesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private papers: { m: THREE.Mesh; from: THREE.Vector3; to: Vec2; t: number; done: () => void }[] = [];
  private paperGeo = new THREE.PlaneGeometry(0.13, 0.27);
  private paperMat: THREE.MeshBasicMaterial;
  private bladeGeo = new THREE.ConeGeometry(0.035, 0.34, 6);
  private bladeMat = new THREE.MeshBasicMaterial({ color: 0xffd9c0 });
  private strip: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private fill: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private quake: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private goldPool: THREE.Mesh[] = [];
  private goldGeo = ingotGeometry();
  private goldMat = new THREE.MeshStandardMaterial({ color: 0xf0bc48, metalness: 0.75, roughness: 0.24, emissive: 0x5a3a06 });
  private printPool: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  private printGeo = footGeometry();
  private feet = new WeakMap<object, number>();
  private stepped = 0;
  private haloGeo = new THREE.RingGeometry(0.42, 0.55, 32);
  private haloMat = new THREE.MeshBasicMaterial({ color: 0xffc040, transparent: true, opacity: 0.5, depthWrite: false });
  private webGeo = new THREE.PlaneGeometry(2, 2);
  private webMat: THREE.MeshBasicMaterial;
  private webPool: THREE.Mesh[] = [];
  private nails: { m: THREE.Mesh; t: number }[] = [];
  private windup = 0;
  private nailMat: THREE.MeshStandardMaterial;
  private motes: number;

  constructor(private scene: THREE.Scene, quality: Quality, private dust: number) {
    this.n = quality === 'cao' ? 600 : 300;
    this.motes = quality === 'cao' ? 1 : 0.5;
    this.pos = new Float32Array(this.n * 3);
    this.tint = new Float32Array(this.n * 4);
    this.size = new Float32Array(this.n);
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.geo.setAttribute('tint', new THREE.BufferAttribute(this.tint, 4));
    this.geo.setAttribute('size', new THREE.BufferAttribute(this.size, 1));
    const pts = new THREE.Points(this.geo, new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    pts.frustumCulled = false;
    const flat = (color: number, opacity: number) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.955, 1, 56), flat(0xff3a1c, 0.95));
    this.disc = new THREE.Mesh(new THREE.CircleGeometry(1, 48), flat(0xd01c08, 0.34));
    for (const m of [this.ring, this.disc]) { m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 3; }
    this.shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(1.02, 18, 12), new THREE.MeshBasicMaterial({ color: 0xffc34d, transparent: true, opacity: 0.16, depthWrite: false, wireframe: true }));
    this.shieldMesh.visible = false;
    const map = tex.talisman();
    this.paperMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, ...(map ? { map } : {}) });
    // Vệt lưỡi phóng thẳng: gốc ở chỗ nó đứng, dài theo +z
    const long = () => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); g.translate(0, 0, 0.5); return g; };
    this.strip = new THREE.Mesh(long(), flat(0xff3a1c, 0.3)); this.fill = new THREE.Mesh(long(), flat(0xff2408, 0.42));
    for (const m of [this.strip, this.fill]) { m.visible = false; m.renderOrder = 3; m.rotation.order = 'YXZ'; }
    this.webGeo.rotateX(-Math.PI / 2);
    const web = tex.webPatch();
    this.webMat = new THREE.MeshBasicMaterial({ color: 0xd8d2c0, transparent: true, opacity: 0.85, depthWrite: false, ...(web ? { map: web } : {}) });
    this.nailMat = new THREE.MeshStandardMaterial({ color: 0xd8c49c, roughness: 0.3, emissive: 0x2a1c0c });
    this.quake = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 8, 90), flat(0xff6a2c, 0.9)); this.quake.geometry.rotateX(Math.PI / 2); this.quake.visible = false; this.quake.renderOrder = 3;
    this.group.add(this.strip, this.fill, this.quake);
    this.group.add(pts, this.ring, this.disc, this.shieldMesh);
    scene.add(this.group);
  }

  telegraph(at: Vec2 | null, range = 1, progress = 0): void {
    const on = !!at;
    this.ring.visible = on;
    this.disc.visible = on;
    this.windup = progress;
    if (!at) return;
    this.ring.position.set(at.x, 0.06, at.z);
    this.disc.position.set(at.x, 0.055, at.z);
    this.ring.scale.setScalar(range);
    this.disc.scale.setScalar(Math.max(0.01, range * progress));
  }

  /** Đường lưỡi sắp phóng, phần đỏ đậm dâng dần tới lúc ra đòn. */
  lane(l: { from: Vec2; yaw: number; length: number; half: number } | null, progress = 0): void {
    this.strip.visible = this.fill.visible = !!l;
    if (!l) return;
    for (const [m, k, y] of [[this.strip, 1, 0.055], [this.fill, Math.max(0.01, progress), 0.06]] as const) { m.position.set(l.from.x, y, l.from.z); m.rotation.y = l.yaw; m.scale.set(l.half * 2, 1, l.length * k); }
  }

  /** Các đám tơ dính còn trên nền, sắp tan thì thu nhỏ lại. */
  /** Vết chân máu còn ướt trên nền, khô dần thì nhạt đi. */
  prints(list: readonly { at: Vec2; yaw: number; left: number }[]): void {
    while (this.printPool.length < list.length) { const m = new THREE.Mesh(this.printGeo, new THREE.MeshBasicMaterial({ color: 0x9a0d10, transparent: true, depthWrite: false })); m.renderOrder = 3; this.printPool.push(m); this.group.add(m); }
    this.printPool.forEach((m, i) => {
      const q = list[i]; m.visible = !!q; if (!q) return;
      let s = this.feet.get(q); if (!s) { s = this.stepped++ % 2 ? 1 : -1; this.feet.set(q, s); }
      m.position.set(q.at.x + Math.cos(q.yaw) * s * 0.11, 0.05, q.at.z - Math.sin(q.yaw) * s * 0.11); m.rotation.y = q.yaw; m.scale.set(1.2 * s, 1, 1.2); m.material.side = THREE.DoubleSide; m.material.opacity = Math.min(0.95, q.left);
    });
  }

  /** Vòng chấn động lan trên đất. */
  ripple(w: { at: Vec2; r: number } | null, far = 1): void {
    this.quake.visible = !!w;
    if (!w) return;
    this.quake.position.set(w.at.x, 0.07, w.at.z); this.quake.scale.set(w.r, w.r, w.r); this.quake.material.opacity = 0.95 - 0.55 * Math.min(1, w.r / far);
  }

  /** Vàng vay nằm lấp lánh trên nền; sắp tan thì nhấp nháy. */
  gold(list: readonly { at: Vec2; left: number; id: number }[], t: number): void {
    while (this.goldPool.length < list.length) { const m = new THREE.Mesh(this.goldGeo, this.goldMat); m.castShadow = true; const h = new THREE.Mesh(this.haloGeo, this.haloMat); h.rotation.x = -Math.PI / 2; h.position.y = -0.05; h.renderOrder = 2; m.add(h); this.goldPool.push(m); this.group.add(m); }
    this.goldPool.forEach((m, i) => { const c = list[i]; m.visible = !!c && (c.left > 1.5 || Math.sin(t * 22) > -0.2); if (c) { m.position.set(c.at.x, 0.09 + Math.max(0, Math.sin(t * 2.4 + c.id)) * 0.03, c.at.z); m.rotation.y = c.id * 1.7 + t * 0.5; } });
  }

  /** Đổi đám dính từ tơ sang vũng nước màu này; null là tơ như cũ. */
  stain(color: number | null): void {
    if (color === null) return;
    this.webMat.map?.dispose(); this.webMat.map = tex.splash(); this.webMat.color.setHex(color); this.webMat.needsUpdate = true;
  }

  webs(list: readonly { at: Vec2; radius: number; left: number }[]): void {
    while (this.webPool.length < list.length) { const m = new THREE.Mesh(this.webGeo, this.webMat); m.renderOrder = 2; this.webPool.push(m); this.group.add(m); }
    this.webPool.forEach((m, i) => { const w = list[i]; m.visible = !!w; if (w) { m.position.set(w.at.x, 0.045 + i * 0.002, w.at.z); m.rotation.y = i * 1.3; m.scale.setScalar(w.radius * Math.min(1, w.left)); } });
  }

  /** Móng tay đâm lên khỏi nền rồi rụt xuống. */
  spikes(at: Vec2): void {
    const m = new THREE.Mesh(nailBurst(), this.nailMat); m.position.set(at.x, -0.8, at.z); m.castShadow = true;
    this.group.add(m); this.nails.push({ m, t: 0 });
  }

  shield(at: Vec2 | null): void {
    this.shieldMesh.visible = !!at;
    if (at) this.shieldMesh.position.set(at.x, 1, at.z);
  }

  throwPaper(from: Vec2, to: Vec2, done: () => void, blade = false): void {
    const m = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(blade ? this.bladeGeo : this.paperGeo, blade ? this.bladeMat : this.paperMat);
    this.scene.add(m);
    this.papers.push({ m, from: new THREE.Vector3(from.x, 1.3, from.z), to, t: 0, done });
  }

  play(name: EffectName, at: Vec2, to?: Vec2): void {
    const r = Math.random;
    const burst = (k: number, color: number, y: number, sp: number, up: number, life: number, size: number, g: number, drag = 1.5, spread = 0.1) => {
      for (let i = 0; i < k; i++) {
        const a = r() * 6.283;
        const s = sp * (0.35 + r() * 0.8);
        this.spawn({ x: at.x + (r() - 0.5) * spread, y: y + (r() - 0.5) * spread, z: at.z + (r() - 0.5) * spread, vx: Math.cos(a) * s, vy: up * (0.4 + r()), vz: Math.sin(a) * s, g, drag, max: life * (0.6 + r() * 0.7), size: size * (0.6 + r() * 0.8), c: new THREE.Color(color) });
      }
    };
    switch (name) {
      case 'bua-chay': burst(26, 0xff8a2a, 1.25, 1.5, 1.6, 0.8, 0.06, 0.5); burst(22, 0x8a6a50, 1.3, 0.7, 1.2, 1.8, 0.035, 0.9, 1); break;
      case 'nep-vang': burst(46, 0xfff0c0, 1.1, 2.4, 1.7, 0.75, 0.028, 7, 0.5); break;
      case 'lua-nen': burst(44, 0xffa63c, 1, 1.3, 2.2, 0.85, 0.1, -0.6); break;
      case 'trung-don': burst(16, 0xbfe6dc, 1.25, 1.8, 1, 0.4, 0.045, 1); break;
      case 'lo-ho-than': burst(40, 0xffd267, 1, 2.6, 1.2, 0.7, 0.05, 0.5, 2, 1); break;
      case 'xiem-xich': burst(50, 0x7fe0c4, 0.15, 0.9, 1.4, 1.2, 0.05, 0.3, 2, 1.6); break;
      case 'hien-hinh': burst(90, 0x6fcab8, 1, 2.2, 1.6, 1.3, 0.07, -0.2, 1.2, 0.8); break;
      case 'khoa-bong': burst(60, 0xffd98a, 0.4, 1.7, 3, 1.2, 0.05, 1.6); break;
      case 'phun-noc': burst(110, 0x58c02a, 1.3, 3.2, 1.8, 1.1, 0.075, 4.5, 0.8, 0.3); break;
      case 'mau-luoi': burst(46, 0xd0140a, 1.45, 2.2, 1.0, 0.7, 0.045, 4, 1, 0.1); break;
      case 'tro-bay': burst(80, 0x9a938a, 0.5, 1.9, 1.5, 1.4, 0.06, 0.8, 1.6, 0.5); break;
      case 'manh-vo': burst(120, 0xe0a040, 1.5, 3.4, 2.4, 1.3, 0.05, 6, 0.6, 0.5); break;
      case 'vet-dan-lo':
        if (to) for (let i = 0; i < 26; i++) {
          const k = i / 25;
          this.spawn({ x: at.x + (to.x - at.x) * k, y: 0.35 + Math.sin(k * 9) * 0.08, z: at.z + (to.z - at.z) * k, vx: 0, vy: 0.1, vz: 0, g: 0, drag: 0, max: 0.8 + k * 0.5, size: 0.05, c: new THREE.Color(0xffc34d) });
        }
        break;
      case 'thu-phuc':
        for (let i = 0; i < 150; i++) {
          const a = r() * 6.283;
          const d = 1.5 + r() * 2.8;
          this.spawn({ x: at.x + Math.cos(a) * d, y: 0.1 + r() * 2.2, z: at.z + Math.sin(a) * d, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, max: 1.2 + r() * 1.3, size: 0.05 + r() * 0.05, c: new THREE.Color(r() > 0.5 ? 0x66d9c0 : 0xffd98a), to: new THREE.Vector3(at.x, 1.1, at.z) });
        }
        break;
    }
  }

  private spawn(p: Omit<P, 'life' | 'to'> & { to?: THREE.Vector3 }): void {
    if (this.ps.length >= this.n) this.ps.shift();
    this.ps.push({ ...p, to: p.to ?? null, life: 0 });
  }

  update(dt: number, center: Vec2): void {
    // Bụi lơ lửng quanh người chơi
    if (Math.random() < dt * 14 * this.motes) {
      const a = Math.random() * 6.283;
      const d = 0.8 + Math.random() * 4;
      this.spawn({ x: center.x + Math.cos(a) * d, y: 0.3 + Math.random() * 2, z: center.z + Math.sin(a) * d, vx: (Math.random() - 0.5) * 0.12, vy: 0.04, vz: (Math.random() - 0.5) * 0.12, g: 0, drag: 0, max: 4, size: 0.013, c: new THREE.Color(this.dust) });
    }
    this.nails = this.nails.filter((q) => { q.t += dt; const k = q.t < 0.1 ? q.t / 0.1 : q.t < 0.55 ? 1 : 1 - (q.t - 0.55) / 0.3; q.m.position.y = -0.8 * (1 - k); if (q.t < 0.85) return true; this.group.remove(q.m); q.m.geometry.dispose(); return false; });
    this.ps = this.ps.filter((p) => (p.life += dt) < p.max);
    this.ps.forEach((p, i) => {
      if (p.to) {
        const k = Math.min(1, dt * (0.6 + (p.life / p.max) * 7));
        p.x += (p.to.x - p.x) * k + (p.to.z - p.z) * dt * 1.5;
        p.y += (p.to.y - p.y) * k;
        p.z += (p.to.z - p.z) * k - (p.to.x - p.x) * dt * 1.5;
      } else {
        const f = Math.max(0, 1 - p.drag * dt);
        p.vx *= f;
        p.vz *= f;
        p.vy -= p.g * dt;
        p.x += p.vx * dt;
        p.y = Math.max(0.02, p.y + p.vy * dt);
        p.z += p.vz * dt;
      }
      this.pos.set([p.x, p.y, p.z], i * 3);
      const q = p.life / p.max;
      this.tint.set([p.c.r, p.c.g, p.c.b, Math.min(1, q * 8) * (1 - q)], i * 4);
      this.size[i] = p.size;
    });
    this.geo.setDrawRange(0, this.ps.length);
    for (const k of ['position', 'tint', 'size']) this.geo.attributes[k]!.needsUpdate = true;
    this.disc.material.opacity = 0.1 + this.windup * 0.16;
    if (this.shieldMesh.visible) this.shieldMesh.rotation.y += dt * 0.7;
    this.papers = this.papers.filter((q) => {
      q.t += dt / 0.22;
      q.m.position.lerpVectors(q.from, new THREE.Vector3(q.to.x, 1.2, q.to.z), Math.min(1, q.t));
      q.m.rotation.set(q.t * 5, q.t * 9, 0);
      if (q.t < 1) return true;
      this.scene.remove(q.m);
      q.done();
      return false;
    });
  }

  dispose(): void {
    this.papers.forEach((p) => this.scene.remove(p.m));
    this.scene.remove(this.group);
    this.group.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      (m.material as THREE.Material | undefined)?.dispose();
    });
    this.paperGeo.dispose();
    this.bladeGeo.dispose();
    this.bladeMat.dispose();
    this.goldGeo.dispose(); this.goldMat.dispose(); this.haloGeo.dispose(); this.haloMat.dispose();
    this.printGeo.dispose(); for (const m of this.printPool) m.material.dispose();
    this.webGeo.dispose();
    this.webMat.map?.dispose();
    this.webMat.dispose();
    this.nailMat.dispose();
    this.paperMat.map?.dispose();
    this.paperMat.dispose();
  }
}

/** Chùm bóng người trải trên sàn, dùng cho Tạ Dao lúc bước vào tiệm. */
export function createShadowFan(n: number): { object: THREE.Group; update(t: number): void; dispose(): void } {
  const object = new THREE.Group();
  const map = tex.silhouette();
  const mat = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.88, depthWrite: false, side: THREE.DoubleSide, ...(map ? { map } : {}) });
  const geo = new THREE.PlaneGeometry(0.75, 1.9);
  geo.translate(0, 0.95, 0);
  const items = Array.from({ length: n }, (_, i) => {
    const h = new THREE.Group();
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.022 + i * 0.0012;
    m.scale.y = -1;
    h.rotation.y = Math.PI + (i / (n - 1) - 0.5) * 3.4;
    h.add(m);
    object.add(h);
    return { m, h, base: h.rotation.y };
  });
  return {
    object,
    update(t) {
      items.forEach((s, i) => {
        s.h.rotation.y = s.base + Math.sin(t * 0.8 + i * 1.9) * 0.12;
        s.m.scale.y = -(1 + Math.sin(t * 1.1 + i * 2.3) * 0.2);
      });
    },
    dispose() { geo.dispose(); map?.dispose(); mat.dispose(); },
  };
}
