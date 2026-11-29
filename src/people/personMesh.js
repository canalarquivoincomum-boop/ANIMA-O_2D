import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp } from '../core/rng.js';

export const ERAS = ['Pele e couro', 'Fibra e tecido', 'Tingimento e adornos'];

const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0, side: THREE.DoubleSide });
const FACE_DARK = new THREE.MeshStandardMaterial({ color: 0x2a1410, roughness: 0.5 });
const hsl = (h, s, l) => new THREE.Color().setHSL(h, s, l);
const col = (c) => (c.isColor ? c : new THREE.Color(c));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

// Acumula primitivas (com cor por vértice) e funde tudo numa única malha por segmento do corpo.
class Acc {
  constructor() { this.g = []; }
  add(geo, color, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(o.x || 0, o.y || 0, o.z || 0),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)),
      new THREE.Vector3(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1),
    );
    g.applyMatrix4(m);
    const c = col(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    this.g.push(g);
    return this;
  }
  sphere(r, color, o) { return this.add(new THREE.SphereGeometry(r, 12, 9), color, o); }
  // membro afunilado descendo de y=0 até y=-len, com pontas arredondadas
  limb(r0, r1, len, color, o = {}) {
    const y0 = o.y || 0;
    this.add(new THREE.CylinderGeometry(r0, r1, len, 12, 1, true), color, { ...o, y: y0 - len / 2 });
    this.add(new THREE.SphereGeometry(r0, 12, 8), color, { ...o, y: y0 });
    this.add(new THREE.SphereGeometry(r1, 12, 8), color, { ...o, y: y0 - len });
    return this;
  }
  lathe(pts, color, o = {}, seg = 22) { return this.add(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), color, o); }
  build() {
    if (!this.g.length) return new THREE.BufferGeometry();
    const m = mergeGeometries(this.g);
    this.g.forEach((g) => g.dispose());
    return m;
  }
}

function dims(phen) {
  const H = phen.heightM, male = phen.sex === 'M', b = phen.build, ch = clamp(1 - phen.growth, 0, 0.75);
  const d = { H, male, b, ch };
  d.hr = H * (0.062 + 0.028 * ch);
  d.neckLen = H * 0.03; d.neckR = H * (0.027 + 0.004 * b);
  d.legLen = H * (0.49 - 0.07 * ch);
  d.thigh = d.legLen * 0.5; d.shin = d.legLen * 0.5;
  d.footH = H * 0.035;
  d.torso = H * (0.30 + 0.07 * ch);
  d.sw = H * (0.108 + 0.012 * b) * (male ? 1 : 0.86) * (1 - 0.12 * ch);
  d.hw = H * (0.06 + 0.01 * b) * (male ? 1 : 1.16);
  d.upper = H * (0.165 - 0.02 * ch); d.fore = H * (0.15 - 0.02 * ch);
  d.armR = H * (0.0225 + 0.007 * b) * (male ? 1.08 : 0.95);
  d.legR = H * (0.037 + 0.012 * b) * (male ? 1 : 1.05);
  d.depth = male ? 0.74 : 0.7;
  d.hipR = d.hw * 1.5;
  d.waistR = d.hipR * (male ? 0.86 : 0.78) * (1 + 0.1 * b);
  d.chestR = male ? d.sw * 1.0 : d.sw * 0.9;
  return d;
}

const TORSO_FR = [-0.15, -0.05, 0.07, 0.24, 0.4, 0.6, 0.78, 0.89, 0.95, 1.0];
function torsoProfile(d, grow = 1) {
  const R = [d.hipR * 0.7, d.hipR * 0.97, d.hipR * 1.0, d.hipR * 0.9 + d.waistR * 0.1, d.waistR, lerp(d.waistR, d.chestR, 0.6), d.chestR, d.sw * 0.98, d.sw * 0.7, d.neckR * 1.7];
  return R.map((r, i) => [r * grow, TORSO_FR[i] * d.torso]);
}

// ---------------------------------------------------------------------------------
export class PersonMesh {
  constructor(phen, look, era, opts = {}) {
    this.root = new THREE.Group();
    this.phen = phen; this.look = look; this.era = era; this.belly = opts.belly || 0;
    this.d = dims(phen);
    this.t = Math.random() * 10; this.phase = Math.random() * 6.28; this.animT = 0; this.lastAnim = '';
    this.blinkT = 1 + Math.random() * 4; this.blink = 0;
    this.lie = 0; this.sit = 0; this.laugh = 0; this.oneShot = null;
    this.J = {}; this.held = null; this.carry = null; this.geos = [];
    this.build();
  }

  seg(parent, acc, x = 0, y = 0, z = 0) {
    const g = acc.build(); this.geos.push(g);
    const m = new THREE.Mesh(g, MAT); m.castShadow = true; m.position.set(x, y, z); parent.add(m);
    return m;
  }
  group(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }

  build() {
    const { phen, look, era, d } = this;
    const skin = phen.skin, skinD = skin.clone().multiplyScalar(0.86);
    const C = look.cloth;
    const leather = hsl(0.07, 0.38, look.leather), fur = hsl(0.08, 0.16, 0.3);
    const raw = hsl(0.11, 0.2, lerp(0.56, 0.74, clamp(look.leather * 1.6 - 0.4)));
    const dye = hsl(C.hue, C.sat, C.light), dyeD = hsl(C.hue, C.sat * 0.85, C.light * 0.78);
    const trouser = hsl((C.hue + 0.06) % 1, C.sat * 0.5, C.light * 0.6);
    const accent = hsl(C.accentHue, Math.min(0.85, C.sat + 0.2), 0.5);
    const boot = hsl(0.07, 0.35, 0.2);
    this.cols = { skin, accent, dye, raw };

    this.pose = this.group(this.root);
    this.hips = this.group(this.pose, 0, d.legLen + d.footH, 0);
    this.spine = this.group(this.hips);
    this.neckG = this.group(this.spine, 0, d.torso, 0);
    this.head = this.group(this.neckG, 0, d.neckLen, 0);

    // ---- tronco (pele + roupa) ----
    const T = new Acc();
    T.lathe(torsoProfile(d), skin, { sz: d.depth });
    if (!d.male) {
      const br = d.H * 0.03 * (1 + d.b * 0.4) * (1 - d.ch);
      [-1, 1].forEach((s) => T.sphere(br, skin, { x: s * d.chestR * 0.38, y: d.torso * 0.7, z: d.chestR * d.depth * 0.78, sy: 0.95, sz: 0.8 }));
    }
    if (this.belly > 0.02) T.sphere(d.hipR * (0.75 + this.belly * 0.55), skin, { y: d.torso * 0.2, z: d.hipR * d.depth * 0.9, sz: 0.85 + this.belly * 0.2 });
    if (era === 0) {
      T.lathe([[d.hipR * 1.1, d.torso * 0.12], [d.hipR * 1.16, -d.H * 0.04], [d.hipR * 1.24, -d.H * 0.1]], leather, { sz: d.depth });
      if (!d.male) T.lathe([[d.chestR * 1.05, d.torso * 0.84], [d.chestR * 1.08, d.torso * 0.72], [d.chestR * 1.02, d.torso * 0.64]], leather, { sz: d.depth * 1.05 });
      if (look.cape) T.lathe([[d.sw * 0.7, d.torso * 0.95], [d.sw * 1.16, d.torso * 0.86], [d.sw * 1.32, d.torso * 0.7]], fur, { sz: d.depth * 1.15 });
    } else {
      const cloth = era === 1 ? raw : dye;
      const flare = era === 1 ? 1.16 : 1.2;
      T.lathe([[d.sw * 0.72, d.torso * 0.955], [d.sw * 1.02, d.torso * 0.9], [d.chestR * 1.07, d.torso * 0.78], [d.waistR * 1.09, d.torso * 0.4], [d.hipR * 1.1, d.torso * 0.07], [d.hipR * flare, -d.H * 0.07], [d.hipR * (flare + 0.04), -d.H * 0.12]], cloth, { sz: d.depth * 1.02 });
      T.add(new THREE.TorusGeometry(d.waistR * 1.15, d.H * 0.009, 6, 22), era === 1 ? hsl(0.08, 0.3, 0.25) : accent, { y: d.torso * 0.38, rx: Math.PI / 2, sy: d.depth * 1.03 });
      if (era === 2) {
        T.add(new THREE.TorusGeometry(d.hipR * (flare + 0.04), d.H * 0.01, 6, 24), accent, { y: -d.H * 0.12, rx: Math.PI / 2, sy: d.depth * 1.02 });
        T.add(new THREE.TorusGeometry(d.neckR * 1.9, d.H * 0.006, 6, 16), accent, { y: d.torso * 0.97, rx: Math.PI / 2 });
        if (look.cape) T.lathe([[d.sw * 0.8, d.torso * 0.97], [d.sw * 1.2, d.torso * 0.6], [d.sw * 1.55, -d.H * 0.1]], dyeD, { sz: d.depth * 1.35, sy: 1 });
      } else if (look.cape) T.lathe([[d.sw * 0.7, d.torso * 0.95], [d.sw * 1.15, d.torso * 0.86], [d.sw * 1.3, d.torso * 0.72]], fur, { sz: d.depth * 1.15 });
    }
    this.torsoMesh = this.seg(this.spine, T);

    // ---- cabeça ----
    this.buildHead(phen, look, skin, skinD);

    // ---- braços ----
    const long = era === 2, short = era === 1;
    const sleeve = era === 2 ? dye : raw;
    this.arm = [-1, 1].map((s) => {
      const sh = this.group(this.spine, s * (d.sw + d.armR * 0.25), d.torso * 0.915, 0);
      const A = new Acc();
      A.limb(d.armR, d.armR * 0.82, d.upper, skin);
      if (era > 0 && (long || short)) A.limb(d.armR * 1.14, d.armR * (long ? 0.98 : 1.05), d.upper * (long ? 0.97 : 0.5), sleeve, { y: -0.004 });
      const up = this.seg(sh, A);
      const el = this.group(sh, 0, -d.upper, 0);
      const F = new Acc();
      F.limb(d.armR * 0.82, d.armR * 0.62, d.fore, skin);
      if (era === 2) F.limb(d.armR * 0.95, d.armR * 0.78, d.fore * 0.55, sleeve);
      F.sphere(d.H * 0.025, skin, { y: -d.fore - d.H * 0.012, sx: 0.85, sy: 1.15, sz: 0.65 });
      F.sphere(d.H * 0.011, skin, { x: -s * d.H * 0.02, y: -d.fore - d.H * 0.004, z: d.H * 0.015 });
      const fore = this.seg(el, F);
      const hand = this.group(el, 0, -d.fore - d.H * 0.02, 0);
      return { sh, el, hand, up, fore };
    });

    // ---- pernas ----
    this.leg = [-1, 1].map((s) => {
      const hp = this.group(this.hips, s * d.hw * 0.66, 0, 0);
      const A = new Acc();
      A.limb(d.legR, d.legR * 0.74, d.thigh, skin);
      if (era === 2) A.limb(d.legR * 1.13, d.legR * 0.83, d.thigh * 0.98, trouser);
      const th = this.seg(hp, A);
      const kn = this.group(hp, 0, -d.thigh, 0);
      const B = new Acc();
      B.limb(d.legR * 0.74, d.legR * 0.52, d.shin, skin);
      if (era === 2) { B.limb(d.legR * 0.84, d.legR * 0.62, d.shin * 0.5, trouser); B.limb(d.legR * 0.62, d.legR * 0.58, d.shin * 0.5, boot, { y: -d.shin * 0.5 }); }
      if (era === 1) B.limb(d.legR * 0.66, d.legR * 0.58, d.shin * 0.32, raw, { y: -d.shin * 0.68 });
      const fc = era === 2 ? boot : era === 1 ? raw : skinD;
      B.sphere(d.H * 0.028, fc, { y: -d.shin - d.footH * 0.35, z: d.H * 0.04, sx: 1.0, sy: 0.7, sz: 2.2 });
      const sh = this.seg(kn, B);
      return { hp, kn, th, sh };
    });

    this.hand = [this.arm[0].hand, this.arm[1].hand];
    this.baseHipsY = d.legLen + d.footH;
    this.root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  }

  buildHead(phen, look, skin, skinD) {
    const d = this.d, hr = d.hr, hair = phen.hair, hairD = hair.clone().multiplyScalar(0.82);
    const A = new Acc();
    const cy = hr * 1.02;
    A.sphere(hr, skin, { y: cy, sx: 0.9, sy: 1.1, sz: 1.0 });
    A.sphere(hr * 0.72, skin, { y: cy - hr * 0.52, z: hr * 0.22, sx: 0.95, sy: 0.7, sz: 0.85 }); // mandíbula
    A.sphere(hr * 0.17, skinD, { y: cy - hr * 0.12, z: hr * 0.93, sy: 1.1, sz: 0.9 }); // nariz
    [-1, 1].forEach((s) => {
      A.sphere(hr * 0.2, skin, { x: s * hr * 0.88, y: cy, z: -hr * 0.05, sx: 0.4, sy: 1, sz: 0.8 }); // orelhas
      A.sphere(hr * 0.13, 0xf3efe9, { x: s * hr * 0.37, y: cy + hr * 0.06, z: hr * 0.84, sx: 1.15, sy: 0.85 }); // olho
      A.sphere(hr * 0.085, phen.eyes.clone().multiplyScalar(0.8), { x: s * hr * 0.37, y: cy + hr * 0.06, z: hr * 0.93 }); // íris
      A.sphere(hr * 0.04, 0x0a0504, { x: s * hr * 0.37, y: cy + hr * 0.06, z: hr * 0.99 });
      A.sphere(hr * 0.15, skin, { x: s * hr * 0.5, y: cy - hr * 0.3, z: hr * 0.7, sz: 0.6 }); // bochecha
    });
    const style = look.hairStyle;
    if (style !== 'bald') {
      const th = style === 'short' ? 0.4 : 0.44;
      A.add(new THREE.SphereGeometry(hr * 1.07, 20, 14, 0, Math.PI * 2, 0, Math.PI * th), hair, { y: cy + hr * 0.12, z: -hr * 0.05, rx: -0.3, sx: 0.96, sy: 1.13, sz: 1.04 });
      A.add(new THREE.SphereGeometry(hr * 1.1, 16, 10, 0, Math.PI * 2, 0, Math.PI * (th - 0.07)), hairD, { y: cy + hr * 0.16, z: -hr * 0.1, rx: -0.45, sx: 0.98, sy: 1.14, sz: 1.04 });
      // nuca coberta
      A.add(new THREE.SphereGeometry(hr * 1.06, 16, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.2), hair, { y: cy + hr * 0.05, z: -hr * 0.28, sx: 0.95, sy: 1.1, sz: 0.9 });
    }
    if (style === 'long') {
      A.add(new THREE.CapsuleGeometry(hr * 0.8, hr * 2.0, 4, 10), hair, { y: cy - hr * 0.7, z: -hr * 0.55, sx: 1.12, sz: 0.5 });
      [-1, 1].forEach((s) => A.add(new THREE.CapsuleGeometry(hr * 0.17, hr * 1.3, 3, 6), hairD, { x: s * hr * 0.98, y: cy - hr * 0.2, z: -hr * 0.1, sx: 0.8 }));
    } else if (style === 'bun') {
      A.sphere(hr * 0.42, hair, { y: cy + hr * 1.0, z: -hr * 0.42 });
    } else if (style === 'braid') {
      for (let i = 0; i < 7; i++) A.sphere(hr * (0.25 - i * 0.012), i % 2 ? hairD : hair, { y: cy - hr * 0.1 - i * hr * 0.42, z: -hr * (1.02 + i * 0.03) });
    } else if (style === 'curly') {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2, e = 0.4 + (i % 3) * 0.3;
        A.sphere(hr * 0.36, i % 2 ? hair : hairD, { x: Math.sin(a) * hr * Math.cos(e) * 1.05, y: cy + Math.sin(e) * hr * 1.05, z: Math.cos(a) * hr * Math.cos(e) * 0.95 - hr * 0.1 });
      }
    }
    if (look.beard === 'full') A.sphere(hr * 0.8, hair, { y: cy - hr * 0.55, z: hr * 0.45, sy: 0.7, sz: 0.7 });
    else if (look.beard === 'goatee') A.sphere(hr * 0.28, hair, { y: cy - hr * 0.7, z: hr * 0.85, sx: 0.9, sy: 1.2, sz: 0.8 });
    if (this.era === 2) A.add(new THREE.TorusGeometry(hr * 1.0, hr * 0.06, 6, 20), this.cols.accent, { y: cy + hr * 0.42, rx: Math.PI / 2 });
    if (this.era >= 1 && look.cape && this.phen.sex === 'F') A.sphere(hr * 0.14, this.cols.accent, { x: hr * 0.9, y: cy + hr * 0.5, z: hr * 0.1 });
    this.headMesh = this.seg(this.head, A);

    // elementos móveis do rosto
    const browMat = new THREE.MeshStandardMaterial({ color: hair.clone().multiplyScalar(0.7), roughness: 0.9 });
    const brow = new THREE.CapsuleGeometry(hr * 0.035, hr * 0.3, 3, 6); this.geos.push(brow);
    this.brow = [-1, 1].map((s) => { const m = new THREE.Mesh(brow, browMat); m.rotation.z = Math.PI / 2; const g = this.group(this.head, s * hr * 0.37, cy + hr * 0.36, hr * 0.88); g.add(m); return g; });
    const mg = new THREE.TorusGeometry(hr * 0.2, hr * 0.03, 5, 12, Math.PI); this.geos.push(mg);
    this.mouth = new THREE.Mesh(mg, FACE_DARK); this.mouth.position.set(0, cy - hr * 0.42, hr * 0.9);
    this.head.add(this.mouth);
    const og = new THREE.SphereGeometry(hr * 0.16, 8, 6); this.geos.push(og);
    this.mouthOpen = new THREE.Mesh(og, FACE_DARK); this.mouthOpen.position.set(0, cy - hr * 0.46, hr * 0.88); this.mouthOpen.visible = false;
    this.head.add(this.mouthOpen);
    const lg = new THREE.SphereGeometry(hr * 0.14, 8, 6); this.geos.push(lg);
    const lidMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.8 });
    this.lid = [-1, 1].map((s) => { const m = new THREE.Mesh(lg, lidMat); m.position.set(s * hr * 0.37, cy + hr * 0.07, hr * 0.86); m.scale.set(1.2, 0.01, 1); this.head.add(m); return m; });
    this.cy = cy;
  }

  // --------- objetos nas mãos / carregados ----------
  setHeld(kind) {
    if (this.held && this.held.kind === kind) return;
    if (this.held) { this.held.obj.parent?.remove(this.held.obj); this.held = null; }
    if (!kind) return;
    const obj = makeItem(kind, this.d.H);
    if (!obj) return;
    this.hand[0].add(obj);
    this.held = { kind, obj };
  }
  setCarry(kind) {
    if (this.carry && this.carry.kind === kind) return;
    if (this.carry) { this.carry.obj.parent?.remove(this.carry.obj); this.carry = null; }
    if (!kind || kind === 'baby') return;
    const obj = makeItem(kind, this.d.H);
    if (!obj) return;
    if (kind === 'log') { obj.position.set(-this.d.sw * 0.9, this.d.torso * 1.02, 0); this.spine.add(obj); }
    else if (kind === 'basket' || kind === 'stone' || kind === 'wood2') { obj.position.set(0, this.d.torso * 0.42, this.d.hipR * this.d.depth * 1.5); this.spine.add(obj); }
    else this.hand[1].add(obj);
    this.carry = { kind, obj };
  }

  trigger(name, dur = 0.6) { this.oneShot = { name, t: 0, dur }; }

  // --------- animação ----------
  update(dt, st) {
    const d = this.d, J = this.J, T = {};
    this.t += dt;
    const anim = st.anim || 'idle';
    if (anim !== this.lastAnim) { this.lastAnim = anim; this.animT = 0; }
    this.animT += dt;
    const moving = clamp(st.speed / 1.35, 0, 1.6);
    this.phase += dt * Math.PI * 2 * (st.speed / (d.legLen * 1.75));
    const sitT = st.pose === 'sit' ? 1 : 0, lieT = st.pose === 'sleep' || st.pose === 'dead' ? 1 : st.pose === 'fall' ? -1 : 0;
    const kk = Math.min(1, dt * (st.pose === 'fall' ? 10 : 4));
    this.sit += (sitT - this.sit) * kk; this.lie += (lieT - this.lie) * kk;
    this.laugh += ((st.laugh || 0) - this.laugh) * Math.min(1, dt * 6);

    const ph = this.phase, a = moving * (1 - this.sit) * (1 - Math.abs(this.lie));
    const sw = Math.sin(ph), cs = Math.cos(ph), t = this.t, at = this.animT;
    const keys = ['hipsY', 'hipsRy', 'hipsRz', 'spX', 'spY', 'spZ', 'hdX', 'hdY', 'hdZ', 'shRx', 'shRy', 'shRz', 'shLx', 'shLy', 'shLz', 'elR', 'elL', 'hpRx', 'hpRz', 'hpLx', 'hpLz', 'knR', 'knL', 'anR', 'anL'];
    for (const k of keys) T[k] = 0;

    // base em pé: respiração, braços soltos, olhar
    T.shRz = -0.09; T.shLz = 0.09; T.elR = -0.12; T.elL = -0.12;
    T.spX = Math.sin(t * 1.7) * 0.012 + (this.phen.isElder ? 0.14 : 0) + (this.phen.sex === 'F' && this.belly > 0.3 ? -0.08 : 0);
    T.hipsRz = Math.sin(t * 0.4) * 0.015;
    T.hdY = clamp(st.look || 0, -1, 1) * 0.8; T.hdX = Math.sin(t * 0.7) * 0.02 + (this.phen.isElder ? 0.1 : 0);

    // locomoção
    if (a > 0.02) {
      T.hpRx = -sw * 0.62 * a; T.hpLx = sw * 0.62 * a;
      T.knR = a * (0.1 + 0.95 * Math.max(0, cs)); T.knL = a * (0.1 + 0.95 * Math.max(0, -cs));
      T.shRx = sw * 0.5 * a; T.shLx = -sw * 0.5 * a;
      T.elR = -(0.15 + 0.3 * a); T.elL = T.elR;
      T.hipsRy = sw * 0.09 * a; T.spY = -sw * 0.12 * a; T.spX += 0.06 * a;
      T.hipsY = d.H * 0.011 * a * Math.cos(2 * ph);
      T.hipsRz += sw * 0.03 * a;
      T.anR = -0.15 * a * Math.max(0, cs); T.anL = -0.15 * a * Math.max(0, -cs);
    }

    const act = ACTIONS[anim];
    if (act) act(T, { at, t, d, moving, st, sw, cs });
    // carregando: sobrepõe os braços
    const cr = st.carry;
    if (cr === 'log') { T.shRx = -2.55; T.shRz = -0.25; T.elR = -1.25; T.shLx = (a > 0.02 ? -sw * 0.35 * a : 0) - 0.1; }
    else if (cr === 'basket' || cr === 'stone') { T.shRx = T.shLx = -0.95; T.elR = T.elL = -1.15; T.shRz = -0.12; T.shLz = 0.12; T.spX += 0.04; }
    else if (cr === 'baby') { T.shRx = -1.0; T.shLx = -0.9; T.elR = -1.45; T.elL = -1.5; T.shRz = 0.25; T.shLz = -0.15; }
    else if (cr === 'fish' || cr === 'flower') T.shLx = (a > 0.02 ? -sw * 0.5 * a : 0);
    if (this.oneShot) {
      const o = this.oneShot; o.t += dt;
      const p = o.t / o.dur;
      if (p >= 1) this.oneShot = null;
      else if (o.name === 'kick') { const k = Math.sin(p * Math.PI); T.hpRx = -1.35 * k; T.knR = 0.2 * k; T.spX -= 0.15 * k; T.shLx = -0.8 * k; }
      else if (o.name === 'flinch') { const k = Math.sin(p * Math.PI); T.spX = -0.35 * k; T.shRx = T.shLx = -1.4 * k; T.elR = T.elL = -1.0 * k; }
    }
    // laugh overlay
    if (this.laugh > 0.05) { T.spX += -0.2 * this.laugh + Math.sin(t * 24) * 0.04 * this.laugh; T.hdX += -0.3 * this.laugh; T.hipsY += Math.abs(Math.sin(t * 12)) * 0.01 * this.laugh; }

    // sentado: pernas à frente
    if (this.sit > 0.01) {
      const s = this.sit;
      T.hpRx = lerp(T.hpRx, -1.5, s); T.hpLx = lerp(T.hpLx, -1.5, s); T.knR = lerp(T.knR, 0.15, s); T.knL = lerp(T.knL, 0.15, s);
      T.hpRz = lerp(T.hpRz, -0.18, s); T.hpLz = lerp(T.hpLz, 0.18, s);
      T.hipsY += -(d.legLen + d.footH - d.legR * 1.15) * s;
      if (!ACTIONS[anim] || anim === 'idle') { T.shRx = lerp(T.shRx, -0.45, s); T.shLx = lerp(T.shLx, -0.45, s); T.elR = lerp(T.elR, -0.7, s); T.elL = lerp(T.elL, -0.7, s); }
    }
    // dormindo: braços relaxados, olhos fechados
    const eyesClosed = st.pose === 'sleep' || st.pose === 'dead' || st.pose === 'fall';
    if (Math.abs(this.lie) > 0.05) { T.shRx = T.shLx = 0; T.elR = T.elL = -0.3; T.hdX = 0; }

    // suaviza
    const k = 1 - Math.exp(-dt * 11);
    for (const key of keys) { J[key] = (J[key] ?? T[key]) + (T[key] - (J[key] ?? T[key])) * k; }

    // aplica
    this.hips.position.y = this.baseHipsY + J.hipsY;
    this.hips.rotation.set(0, J.hipsRy, J.hipsRz);
    this.spine.rotation.set(J.spX, J.spY, J.spZ);
    this.head.rotation.set(J.hdX, J.hdY, J.hdZ);
    this.arm[0].sh.rotation.set(J.shRx, J.shRy, J.shRz); this.arm[1].sh.rotation.set(J.shLx, J.shLy, J.shLz);
    this.arm[0].el.rotation.x = J.elR; this.arm[1].el.rotation.x = J.elL;
    this.leg[0].hp.rotation.set(J.hpRx, 0, J.hpRz); this.leg[1].hp.rotation.set(J.hpLx, 0, J.hpLz);
    this.leg[0].kn.rotation.x = J.knR; this.leg[1].kn.rotation.x = J.knL;
    this.pose.rotation.x = -Math.PI / 2 * this.lie;
    this.pose.position.y = Math.abs(this.lie) * d.chestR * d.depth * 1.1;
    this.pose.position.z = this.lie * d.H * 0.45;

    this.face(dt, st, eyesClosed);
  }

  face(dt, st, eyesClosed) {
    const em = st.emotion || 'neutral', hr = this.d.hr, t = this.t;
    this.blinkT -= dt;
    if (this.blinkT < 0) { this.blink = 0.14; this.blinkT = 2 + Math.random() * 4; }
    this.blink = Math.max(0, this.blink - dt);
    const closed = eyesClosed ? 1 : this.blink > 0 ? 1 : 0;
    this.lid.forEach((l) => { l.scale.y += ((closed ? 1 : 0.01) - l.scale.y) * Math.min(1, dt * 30); });
    let smile = 0.15, brow = 0, open = 0;
    if (em === 'joy' || em === 'love') { smile = 1; brow = 0.12; }
    else if (em === 'anger') { smile = -0.7; brow = -0.45; }
    else if (em === 'sad') { smile = -0.8; brow = 0.4; }
    else if (em === 'fear') { smile = -0.2; brow = 0.3; open = 0.8; }
    else if (em === 'shame') { smile = -0.3; brow = 0.25; }
    if (this.laugh > 0.1) { smile = 1; open = 0.6 + Math.sin(t * 22) * 0.3; }
    if (st.talking) open = Math.max(open, 0.25 + (Math.sin(t * 14) * 0.5 + 0.5) * 0.5);
    if (eyesClosed) { smile = 0.1; open = 0; }
    this.mouth.rotation.z = smile >= 0 ? Math.PI : 0;
    this.mouth.scale.set(1, 0.15 + 0.85 * Math.abs(smile), 1);
    this.mouth.position.y = this.cy - hr * 0.42 + (smile < 0 ? -hr * 0.04 : 0);
    this.mouthOpen.visible = open > 0.1;
    this.mouthOpen.scale.set(1, open * 1.3, 0.8);
    this.brow[0].rotation.z = -brow * 0.7; this.brow[1].rotation.z = brow * 0.7;
    this.brow[0].position.y = this.brow[1].position.y = this.cy + hr * (0.36 + (em === 'fear' ? 0.08 : 0) + (brow > 0 ? 0.03 : 0));
  }

  dispose() { for (const g of this.geos) g.dispose(); this.geos.length = 0; }
}

// ---------- ações (parte superior do corpo) ----------
const ACTIONS = {
  chop: (T, { at, d }) => {
    const c = (at * 0.8) % 1;
    const ang = c < 0.6 ? lerp(-0.7, -2.5, ease(c / 0.6)) : c < 0.72 ? lerp(-2.5, -0.45, (c - 0.6) / 0.12) : lerp(-0.45, -0.7, (c - 0.72) / 0.28);
    const strike = c > 0.6 && c < 0.78 ? 1 : 0;
    T.shRx = T.shLx = ang; T.shRz = -0.08; T.shLz = 0.08; T.elR = T.elL = -0.35 - (c < 0.6 ? 0.4 : 0);
    T.spX = 0.1 + 0.4 * strike; T.hpRx = -0.3; T.hpLx = 0.15; T.knR = 0.3; T.knL = 0.3; T.hpRz = -0.1; T.hpLz = 0.1; T.hipsY = -d.H * 0.04;
    T.hdX = 0.1;
  },
  gather: (T, { at, d }) => {
    const c = (at * 0.42) % 1;
    const bend = c < 0.35 ? ease(c / 0.35) : c < 0.55 ? 1 : c < 0.8 ? 1 - ease((c - 0.55) / 0.25) : 0;
    T.spX = 1.0 * bend; T.knR = T.knL = 0.25 * bend; T.hpRx = T.hpLx = -0.15 * bend;
    T.shRx = -1.15 * bend + Math.sin(at * 7) * 0.08 * bend; T.shLx = -0.9 * bend; T.elR = -0.3 * bend; T.elL = -0.3 * bend;
    T.hdX = -0.5 * bend; T.hipsY = -d.H * 0.03 * bend;
  },
  build: (T, { at, d }) => {
    T.shRx = -1.45 + Math.sin(at * 5.5) * 0.75; T.elR = -1.1 + Math.sin(at * 5.5) * 0.4; T.shLx = -1.0; T.elL = -0.9;
    T.spX = 0.38; T.knR = T.knL = 0.35; T.hpRx = -0.35; T.hpLx = -0.2; T.hipsY = -d.H * 0.07; T.hdX = 0.15;
  },
  cook: (T, { at }) => {
    T.shRx = -1.05 + Math.sin(at * 2.2) * 0.15; T.shRz = -0.15 + Math.cos(at * 2.2) * 0.15; T.elR = -0.9;
    T.shLx = -0.8; T.elL = -1.0; T.spX = 0.2; T.hdX = 0.22;
  },
  eat: (T, { at }) => { T.shRx = -2.0 + Math.sin(at * 2.4) * 0.15; T.elR = -1.6 + Math.sin(at * 2.4) * 0.2; T.spX += 0.1; T.hdX = Math.sin(at * 2.4) * 0.08; },
  talk: (T, { at, st }) => {
    const e = st.emotion === 'anger' ? 1.7 : 1;
    T.shRx = -0.55 + Math.sin(at * 2.3) * 0.5 * e; T.shLx = -0.4 + Math.sin(at * 1.7 + 1) * 0.4 * e;
    T.elR = -0.9 + Math.sin(at * 2.3 + 0.5) * 0.4; T.elL = -0.8 + Math.sin(at * 1.7) * 0.3; T.shRz = -0.28;
    T.hdX += Math.sin(at * 3) * 0.05;
  },
  train: (T, { at, d }) => {
    const lift = Math.sin(((at * 0.5) % 1) * Math.PI * 2) * 0.5 + 0.5;
    T.shRx = T.shLx = lerp(-0.4, -2.5, lift); T.elR = T.elL = -0.3; T.knR = T.knL = 0.55 * (1 - lift); T.spX = 0.35 * (1 - lift);
    T.hipsY = -d.H * 0.08 * (1 - lift); T.hpRx = T.hpLx = -0.3 * (1 - lift);
  },
  study: (T, { at }) => { T.shRx = -1.2; T.elR = -1.0; T.shRz = -0.3 + Math.sin(at * 1.2) * 0.35; T.shLx = -0.5; T.hdX = 0.35; T.spX = 0.3; },
  teach: (T, { at }) => { T.shRx = -1.2 + Math.sin(at * 1.4) * 0.3; T.elR = -0.4; T.shLx = -0.5; T.elL = -0.6; T.hdY = Math.sin(at * 0.6) * 0.5; },
  fish: (T, { at }) => {
    const c = (at * 0.2) % 1, cast = c < 0.12 ? Math.sin((c / 0.12) * Math.PI) : 0;
    T.shRx = -1.1 - 1.0 * cast; T.shLx = -1.0 - 0.8 * cast; T.elR = -0.7; T.elL = -0.7; T.spX = 0.08 - 0.2 * cast; T.hdX = 0.15;
  },
  cry: (T, { t }) => { T.hdX = 0.55; T.shRx = T.shLx = -2.25; T.elR = T.elL = -2.0; T.spX = 0.22; T.spY = Math.sin(t * 14) * 0.03; },
  mourn: (T) => { T.hdX = 0.5; T.shRx = T.shLx = -0.9; T.elR = T.elL = -1.5; T.spX = 0.2; },
  angry: (T, { t }) => { T.elR = T.elL = -1.3; T.shRx = T.shLx = -0.55; T.spX = 0.12; T.hdX = 0.12; T.spY = Math.sin(t * 20) * 0.025; },
  wave: (T, { t }) => { T.shRx = -2.8; T.shRz = -0.2; T.elR = -0.6 + Math.sin(t * 9) * 0.5; },
  point: (T) => { T.shRx = -1.5; T.shRz = -0.15; T.elR = -0.1; },
  celebrate: (T, { t, d }) => { T.shRx = -2.7 + Math.sin(t * 8) * 0.3; T.shLx = -2.7 - Math.sin(t * 8) * 0.3; T.elR = T.elL = -0.4; T.hipsY = Math.abs(Math.sin(t * 6)) * d.H * 0.03; },
  hug: (T) => { T.shRx = T.shLx = -1.35; T.elR = T.elL = -1.0; T.shRz = 0.25; T.shLz = -0.25; T.spX = 0.1; },
  sleep: () => {},
  play: (T, { t, d }) => { T.shRx = Math.sin(t * 6) * 0.9; T.shLx = -Math.sin(t * 6) * 0.9; T.hipsY = Math.abs(Math.sin(t * 6)) * d.H * 0.012; },
};

// ---------- itens ----------
const itemCache = new Map();
function makeItem(kind, H) {
  const s = H / 1.75;
  const A = new Acc();
  const wood = 0x7a5535, dark = 0x3b2a1a;
  switch (kind) {
    case 'axe':
      A.add(new THREE.CylinderGeometry(0.022, 0.028, 0.95, 8), wood, { y: -0.3 });
      A.add(new THREE.BoxGeometry(0.05, 0.2, 0.14), 0x8b8d90, { y: -0.72, z: 0.05 });
      A.add(new THREE.BoxGeometry(0.06, 0.1, 0.06), 0x5a4a3a, { y: -0.66 });
      break;
    case 'hammer':
      A.add(new THREE.CylinderGeometry(0.018, 0.022, 0.55, 8), wood, { y: -0.15 });
      A.add(new THREE.BoxGeometry(0.1, 0.09, 0.15), 0x7a7c80, { y: -0.42 });
      break;
    case 'ladle':
      A.add(new THREE.CylinderGeometry(0.012, 0.014, 0.62, 6), wood, { y: -0.2 });
      A.sphere(0.06, dark, { y: -0.52, sy: 0.6 });
      break;
    case 'rod':
      A.add(new THREE.CylinderGeometry(0.008, 0.016, 1.9, 6), 0x8a6a40, { y: -0.7, rx: -0.35, z: -0.35 });
      break;
    case 'flower':
      A.add(new THREE.CylinderGeometry(0.006, 0.006, 0.25, 5), 0x3f8a3a, { y: -0.08 });
      A.sphere(0.045, 0xf06fa5, { y: -0.22 });
      break;
    case 'fish':
      A.sphere(0.09, 0x9fb3c2, { y: -0.12, sx: 0.5, sy: 1.6, sz: 0.7 });
      A.add(new THREE.ConeGeometry(0.05, 0.1, 4), 0x7f93a2, { y: -0.3 });
      break;
    case 'log':
      A.add(new THREE.CylinderGeometry(0.1, 0.1, 1.15, 10), wood, { rx: Math.PI / 2 });
      A.add(new THREE.CylinderGeometry(0.085, 0.085, 1.17, 10), 0x9a7448, { rx: Math.PI / 2, sx: 0.5, sy: 1.0, sz: 0.5 });
      break;
    case 'basket':
      A.add(new THREE.CylinderGeometry(0.2, 0.15, 0.2, 12), 0xa9803f, { y: 0 });
      for (let i = 0; i < 7; i++) A.sphere(0.04, i % 2 ? 0xc0314a : 0x7a2c8f, { x: Math.cos(i * 1.7) * 0.1, y: 0.12 + (i % 3) * 0.015, z: Math.sin(i * 1.7) * 0.1 });
      break;
    case 'stone':
      A.add(new THREE.DodecahedronGeometry(0.16, 0), 0x86847e, { y: 0.02 });
      break;
    case 'wood2':
      for (let i = 0; i < 3; i++) A.add(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 7), wood, { x: (i - 1) * 0.1, rx: Math.PI / 2 });
      break;
    default: return null;
  }
  const g = A.build();
  const m = new THREE.Mesh(g, MAT); m.castShadow = true;
  const grp = new THREE.Group(); grp.add(m); grp.scale.setScalar(s);
  if (kind === 'fish') grp.position.y = -0.02;
  return grp;
}
