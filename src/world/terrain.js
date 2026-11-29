import * as THREE from 'three';
import { Noise2D } from './noise.js';
import { smooth, clamp } from '../core/rng.js';

const C = (hex) => new THREE.Color(hex);
const PAL = {
  sand: C(0xcdbd8a), wet: C(0x9c9068), mud: C(0x6a664c),
  grassA: C(0x5a8c38), grassB: C(0x7fa04b), grassC: C(0x9a9b50),
  rock: C(0x84817b), snow: C(0xe9eef1), dirt: C(0x8a7350),
};
const _c = new THREE.Color();

// Textura de detalhe sem emendas (manchas suaves + granulado), em tons claros: multiplica as cores do relevo.
function detailTexture(size = 256) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d');
  g.fillStyle = '#d9d9d9'; g.fillRect(0, 0, size, size);
  let seed = 12345; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 520; i++) {
    const x = rnd() * size, y = rnd() * size, r = 4 + rnd() * 26, dark = rnd() < 0.5, a = 0.05 + rnd() * 0.12;
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
      gr.addColorStop(0, dark ? `rgba(70,70,60,${a})` : `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
    }
  }
  const img = g.getImageData(0, 0, size, size), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (rnd() - 0.5) * 34; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// Terreno em grade de alturas. 100% esculpível (modify) e consultável (heightAt, slopeAt).
export class Terrain {
  constructor(cfg, rng) {
    this.size = cfg.size;
    this.seg = cfg.segments;
    this.n = this.seg + 1;
    this.cell = this.size / this.seg;
    this.half = this.size / 2;
    this.waterLevel = cfg.waterLevel;
    this.h = new Float32Array(this.n * this.n);
    this.noise = new Noise2D(rng);
    this.noise2 = new Noise2D(rng);
    this.traffic = new Float32Array(this.n * this.n); this.dirty = new Set(); this.tt = 0; this.decayT = 0;
    this.generate(cfg, rng);
    this.buildMesh();
  }

  generate(cfg, rng) {
    const { n, cell, half } = this;
    const ang = rng.range(0, Math.PI * 2);
    this.lake = { x: Math.cos(ang) * rng.range(65, 100), z: Math.sin(ang) * rng.range(65, 100), r: rng.range(28, 40) };
    const lake = this.lake;
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = -half + i * cell, z = -half + j * cell;
        const rd = Math.hypot(x, z) / half;
        let h = this.noise.fbm(x * 0.0055, z * 0.0055, 5) * cfg.maxHeight * 0.75
          + this.noise2.fbm(x * 0.02 + 50, z * 0.02, 3) * 1.6 + 3.4;
        const m = Math.max(0, this.noise.fbm(x * 0.004 + 9, z * 0.004 + 9, 4));
        h += m * m * cfg.maxHeight * 2.2 * smooth(0.3, 0.8, rd);
        const dl = Math.hypot(x - lake.x, z - lake.z);
        h -= 9 * Math.exp(-(dl * dl) / (2 * (lake.r * 0.6) ** 2));
        const dc = Math.hypot(x, z);
        h += (2.4 + this.noise2.fbm(x * 0.05, z * 0.05, 2) * 0.35 - h) * (1 - smooth(26, 72, dc));
        h += (-8 - h) * smooth(0.72, 0.98, rd);
        this.h[j * n + i] = h;
      }
    }
  }

  buildMesh() {
    const { n, seg, cell, half } = this;
    const pos = new Float32Array(n * n * 3);
    const nor = new Float32Array(n * n * 3);
    const col = new Float32Array(n * n * 3);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const k = (j * n + i) * 3;
        pos[k] = -half + i * cell;
        pos[k + 1] = this.h[j * n + i];
        pos[k + 2] = -half + j * cell;
      }
    }
    const idx = new Uint32Array(seg * seg * 6);
    let q = 0;
    for (let j = 0; j < seg; j++) {
      for (let i = 0; i < seg; i++) {
        const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
        idx[q++] = a; idx[q++] = c; idx[q++] = b;
        idx[q++] = b; idx[q++] = c; idx[q++] = d;
      }
    }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.geometry.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const uv = new Float32Array(n * n * 2);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { uv[(j * n + i) * 2] = (-half + i * cell) / 6; uv[(j * n + i) * 2 + 1] = (-half + j * cell) / 6; }
    this.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    this.geometry.setIndex(new THREE.BufferAttribute(idx, 1));
    this.updateRegion(0, n - 1, 0, n - 1);
    this.geometry.computeBoundingSphere();
    const tex = detailTexture();
    this.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, map: tex, bumpMap: tex, bumpScale: 1.4 });
    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.receiveShadow = true;
    this.mesh.name = 'terrain';
  }

  at(i, j) {
    i = clamp(i, 0, this.n - 1); j = clamp(j, 0, this.n - 1);
    return this.h[j * this.n + i];
  }

  updateRegion(i0, i1, j0, j1) {
    const { n, cell, half } = this;
    i0 = Math.max(0, i0 - 1); j0 = Math.max(0, j0 - 1);
    i1 = Math.min(n - 1, i1 + 1); j1 = Math.min(n - 1, j1 + 1);
    const pos = this.geometry.attributes.position.array;
    const nor = this.geometry.attributes.normal.array;
    const col = this.geometry.attributes.color.array;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const k = (j * n + i) * 3;
        const h = this.h[j * n + i];
        pos[k + 1] = h;
        const gx = (this.at(i - 1, j) - this.at(i + 1, j)) / (2 * cell);
        const gz = (this.at(i, j - 1) - this.at(i, j + 1)) / (2 * cell);
        const l = Math.hypot(gx, 1, gz);
        nor[k] = gx / l; nor[k + 1] = 1 / l; nor[k + 2] = gz / l;
        const slope = Math.hypot(gx, gz);
        this.colorAt(-half + i * cell, -half + j * cell, h, slope, _c, this.traffic[j * n + i]);
        col[k] = _c.r; col[k + 1] = _c.g; col[k + 2] = _c.b;
      }
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.normal.needsUpdate = true;
    this.geometry.attributes.color.needsUpdate = true;
  }

  colorAt(x, z, h, slope, out, traffic = 0) {
    const wl = this.waterLevel;
    const v = this.noise2.fbm(x * 0.035, z * 0.035, 3) * 0.5 + 0.5;
    const w = this.noise.fbm(x * 0.012 + 20, z * 0.012, 3) * 0.5 + 0.5;
    out.copy(PAL.grassA).lerp(PAL.grassB, smooth(0.25, 0.75, v));
    out.lerp(PAL.grassC, smooth(0.55, 0.85, w) * 0.6);
    out.lerp(PAL.sand, 1 - smooth(wl + 0.25, wl + 1.0, h));
    out.lerp(PAL.mud, 1 - smooth(wl - 1.2, wl - 0.2, h));
    out.lerp(PAL.rock, smooth(0.42, 0.75, slope));
    out.lerp(PAL.snow, smooth(10.5, 12.5, h - slope * 4));
    if (traffic > 3) out.lerp(PAL.dirt, smooth(3, 45, traffic) * 0.85 * (1 - smooth(wl + 0.3, wl - 0.5, h) * 0.5));
  }

  heightAt(x, z) {
    let fx = (x + this.half) / this.cell, fz = (z + this.half) / this.cell;
    fx = clamp(fx, 0, this.seg - 1e-3); fz = clamp(fz, 0, this.seg - 1e-3);
    const i = Math.floor(fx), j = Math.floor(fz), tx = fx - i, tz = fz - j;
    const n = this.n, h = this.h;
    const a = h[j * n + i], b = h[j * n + i + 1], c = h[(j + 1) * n + i], d = h[(j + 1) * n + i + 1];
    if (tx + tz <= 1) return a + (b - a) * tx + (c - a) * tz;
    return d + (c - d) * (1 - tx) + (b - d) * (1 - tz);
  }

  gradientAt(x, z, out = { x: 0, z: 0 }) {
    const e = 0.6;
    out.x = (this.heightAt(x + e, z) - this.heightAt(x - e, z)) / (2 * e);
    out.z = (this.heightAt(x, z + e) - this.heightAt(x, z - e)) / (2 * e);
    return out;
  }

  slopeAt(x, z) {
    const g = this.gradientAt(x, z, this._g || (this._g = { x: 0, z: 0 }));
    return Math.hypot(g.x, g.z);
  }


  // Trilhas: onde as pessoas andam muito, a grama some e o chão vira terra batida.
  walk(x, z, dt) {
    const i = Math.round((x + this.half) / this.cell), j = Math.round((z + this.half) / this.cell);
    if (i < 0 || j < 0 || i >= this.n || j >= this.n) return;
    const k = j * this.n + i, before = this.traffic[k];
    this.traffic[k] = Math.min(90, before + dt * 1.2);
    if (Math.floor(before / 4) !== Math.floor(this.traffic[k] / 4)) this.dirty.add(k);
  }
  trafficAt(x, z) {
    const i = Math.round((x + this.half) / this.cell), j = Math.round((z + this.half) / this.cell);
    if (i < 0 || j < 0 || i >= this.n || j >= this.n) return 0;
    return this.traffic[j * this.n + i];
  }
  flushTraffic(dt) {
    this.tt += dt; this.decayT += dt;
    if (this.tt > 1.5 && this.dirty.size) {
      this.tt = 0;
      const col = this.geometry.attributes.color.array, n = this.n, cell = this.cell, half = this.half;
      for (const k of this.dirty) {
        const i = k % n, j = (k / n) | 0, x = -half + i * cell, z = -half + j * cell, h = this.h[k];
        const gx = (this.at(i - 1, j) - this.at(i + 1, j)) / (2 * cell), gz = (this.at(i, j - 1) - this.at(i, j + 1)) / (2 * cell);
        this.colorAt(x, z, h, Math.hypot(gx, gz), _c, this.traffic[k]);
        col[k * 3] = _c.r; col[k * 3 + 1] = _c.g; col[k * 3 + 2] = _c.b;
      }
      this.dirty.clear(); this.geometry.attributes.color.needsUpdate = true;
    }
    if (this.decayT > 30) { this.decayT = 0; for (let k = 0; k < this.traffic.length; k++) { if (this.traffic[k] > 0) { this.traffic[k] *= 0.992; if (this.traffic[k] > 3) this.dirty.add(k); else if (this.traffic[k] < 3.2) this.dirty.add(k); } } }
  }

  // Ponto de margem (terra firme encostada na água) para pescar; wx,wz = direção da água.
  findShore(x, z, maxR, rng) {
    let best = null, bd = 1e9;
    for (let i = 0; i < 320; i++) {
      const a = rng.range(0, Math.PI * 2), r = rng.range(6, maxR), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      if (!this.inBounds(px, pz, 10)) continue;
      const dep = this.depthAt(px, pz);
      if (dep > -0.12 || dep < -0.8 || this.slopeAt(px, pz) > 0.5) continue;
      for (let k = 0; k < 8; k++) {
        const ang = (k * Math.PI) / 4, wx = px + Math.cos(ang) * 3.5, wz = pz + Math.sin(ang) * 3.5;
        if (this.depthAt(wx, wz) > 0.3) { if (r < bd) { bd = r; best = { x: px, z: pz, wx, wz }; } break; }
      }
    }
    return best;
  }

  depthAt(x, z) { return this.waterLevel - this.heightAt(x, z); }
  isWater(x, z) { return this.depthAt(x, z) > 0.05; }
  inBounds(x, z, margin = 4) { return Math.abs(x) < this.half - margin && Math.abs(z) < this.half - margin; }

  // Raio vs relevo (marcha + bisseção). Devolve ponto no mundo ou null.
  raycast(ray, maxDist = 1200) {
    const o = ray.origin, d = ray.direction;
    let t = 0, prevT = 0, step = 1.5;
    for (; t < maxDist; t += step) {
      const x = o.x + d.x * t, z = o.z + d.z * t, y = o.y + d.y * t;
      if (Math.abs(x) > this.half + 5 || Math.abs(z) > this.half + 5) {
        if (t > 0 && ((x * d.x + z * d.z) > 0)) return null;
        prevT = t; continue;
      }
      if (y < this.heightAt(x, z)) {
        let lo = prevT, hi = t;
        for (let k = 0; k < 18; k++) {
          const mid = (lo + hi) / 2;
          const yy = o.y + d.y * mid;
          if (yy < this.heightAt(o.x + d.x * mid, o.z + d.z * mid)) hi = mid; else lo = mid;
        }
        const tt = (lo + hi) / 2;
        return new THREE.Vector3(o.x + d.x * tt, o.y + d.y * tt, o.z + d.z * tt);
      }
      prevT = t;
      step = Math.min(6, 1.5 + t * 0.01);
    }
    return null;
  }

  // Esculpir: mode = raise | lower | flatten | smooth. Devolve a região afetada.
  modify(cx, cz, radius, amount, mode, target = 0) {
    const { n, cell, half } = this;
    const i0 = Math.floor((cx - radius + half) / cell), i1 = Math.ceil((cx + radius + half) / cell);
    const j0 = Math.floor((cz - radius + half) / cell), j1 = Math.ceil((cz + radius + half) / cell);
    let changed = false;
    for (let j = Math.max(0, j0); j <= Math.min(n - 1, j1); j++) {
      for (let i = Math.max(0, i0); i <= Math.min(n - 1, i1); i++) {
        const x = -half + i * cell, z = -half + j * cell;
        const d = Math.hypot(x - cx, z - cz) / radius;
        if (d >= 1) continue;
        const w = (1 - d * d) ** 2;
        const k = j * n + i;
        const old = this.h[k];
        if (mode === 'raise') this.h[k] += amount * w;
        else if (mode === 'lower') this.h[k] -= amount * w;
        else if (mode === 'flatten') this.h[k] += (target - old) * clamp(amount * w * 0.35);
        else if (mode === 'smooth') {
          const avg = (this.at(i - 1, j) + this.at(i + 1, j) + this.at(i, j - 1) + this.at(i, j + 1)) / 4;
          this.h[k] += (avg - old) * clamp(amount * w * 0.5);
        }
        this.h[k] = clamp(this.h[k], -14, 30);
        if (this.h[k] !== old) changed = true;
      }
    }
    if (!changed) return null;
    this.updateRegion(i0, i1, j0, j1);
    const r = { x0: cx - radius - 2, x1: cx + radius + 2, z0: cz - radius - 2, z1: cz + radius + 2 };
    this.geometry.computeBoundingSphere();
    return r;
  }
}
