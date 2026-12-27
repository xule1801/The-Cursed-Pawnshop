import * as THREE from 'three';
import type { Quality } from '../core/settings';
import type { Vec2 } from '../core/types';
import * as tex from './textures';

export type EffectName =
  | 'bua-chay' | 'nep-vang' | 'lua-nen' | 'trung-don' | 'khoa-bong' | 'thu-phuc' | 'lo-ho-than' | 'vet-dan-lo'
  | 'hien-hinh' | 'xiem-xich' | 'phun-noc' | 'mau-luoi' | 'manh-vo' | 'tro-bay';

interface P { x: number; y: number; z: number; vx: number; vy: number; vz: number; g: number; drag: number; life: number; max: number; size: number; c: THREE.Color; to: THREE.Vector3 | null }

const VERT = `attribute float size; attribute vec4 tint; varying vec4 vC;
void main(){ vC=tint; vec4 p=modelViewMatrix*vec4(position,1.0); gl_PointSize=size*420.0/max(0.3,-p.z); gl_Position=projectionMatrix*p; }`;
const FRAG = `varying vec4 vC; void main(){ float d=length(gl_PointCoord-0.5); if(d>0.5) discard; gl_FragColor=vec4(vC.rgb, vC.a*smoothstep(0.5,0.05,d)); }`;

/** Hạt, vòng báo đòn và lá bùa bay. Hạt dùng lại từ một bể cố định. */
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
  private windup = 0;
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
