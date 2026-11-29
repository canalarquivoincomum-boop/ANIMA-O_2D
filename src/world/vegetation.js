import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { smooth } from '../core/rng.js';

// ---- Grama: tufos instanciados ao redor do foco da câmera, balançando ao vento ----
export class Grass {
  constructor(terrain, env) {
    this.terrain = terrain; this.env = env;
    this.max = 26000;
    // Tufo: vários talos de largura/altura/inclinação diferentes, em leque.
    const blades = [];
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 5; k++) {
      const hgt = 0.34 + rnd() * 0.3, w = 0.055 + rnd() * 0.04;
      const g = new THREE.PlaneGeometry(w, hgt, 1, 3);
      g.translate(0, hgt / 2, 0);
      const pos = g.attributes.position, colors = [];
      for (let i = 0; i < pos.count; i++) {
        const t = pos.getY(i) / hgt;
        pos.setX(i, pos.getX(i) * (1 - t * 0.85)); // afina a ponta
        colors.push(0.2 + 0.36 * t, 0.4 + 0.36 * t, 0.12 + 0.14 * t);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      g.rotateX(-0.12 - rnd() * 0.35);
      g.rotateY(rnd() * Math.PI * 2);
      g.translate((rnd() - 0.5) * 0.28, 0, (rnd() - 0.5) * 0.28);
      blades.push(g);
    }
    const geo = mergeGeometries(blades);
    this.uniforms = { uTime: { value: 0 }, uWind: { value: 0.3 } };
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = this.uniforms.uTime;
      sh.uniforms.uWind = this.uniforms.uWind;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uWind;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float sway = position.y * position.y * 3.0;
          float ph = instanceMatrix[3][0] * 0.35 + instanceMatrix[3][2] * 0.27;
          transformed.x += sin(uTime * 1.7 + ph) * sway * (0.15 + uWind * 0.55);
          transformed.z += cos(uTime * 1.3 + ph * 1.3) * sway * (0.12 + uWind * 0.45);`);
    };
    this.material = mat;
    env.registerTint(mat);
    this.mesh = new THREE.InstancedMesh(geo, mat, this.max);
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    this.mesh.count = 0;
    this.center = new THREE.Vector3(1e9, 0, 1e9);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._s = new THREE.Vector3(); this._p = new THREE.Vector3();
    this._c = new THREE.Color();
    this.radius = 62;
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.max * 3), 3);
  }

  hash(ix, iz, k) {
    let h = (ix * 374761393 + iz * 668265263 + k * 2246822519) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  rebuild(cx, cz) {
    const T = this.terrain, step = 1.5, R = this.radius, F = this.fire;
    this.center.set(cx, 0, cz);
    let n = 0;
    const i0 = Math.floor((cx - R) / step), i1 = Math.floor((cx + R) / step);
    const j0 = Math.floor((cz - R) / step), j1 = Math.floor((cz + R) / step);
    for (let j = j0; j <= j1 && n < this.max; j++) {
      for (let i = i0; i <= i1 && n < this.max; i++) {
        for (let k = 0; k < 2; k++) {
          const x = (i + this.hash(i, j, k * 3 + 1)) * step, z = (j + this.hash(i, j, k * 3 + 2)) * step;
          const d = Math.hypot(x - cx, z - cz);
          if (d > R) continue;
          if (!T.inBounds(x, z, 6)) continue;
          const y = T.heightAt(x, z);
          if (y < T.waterLevel + 0.55) continue;
          const slope = T.slopeAt(x, z);
          if (slope > 0.62 || y > 10.5) continue;
          const dens = this.hash(i, j, 7 + k);
          const lowland = 1 - smooth(5, 10, y);
          const trampled = F ? smooth(2.5, 13, Math.hypot(x - F.x, z - F.z)) : 1;
          if (dens > (0.5 + 0.2 * lowland) * trampled) continue;
          const sc = (0.65 + this.hash(i, j, 9 + k) * 0.5) * (1 - smooth(R * 0.78, R, d));
          this._p.set(x, y - 0.02, z);
          this._q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, this.hash(i, j, 11 + k) * 6.28);
          this._s.set(sc, sc * (0.75 + this.hash(i, j, 13) * 0.55), sc);
          this._m.compose(this._p, this._q, this._s);
          this.mesh.setMatrixAt(n, this._m);
          const tone = 0.85 + this.hash(i, j, 15 + k) * 0.3;
          this._c.setRGB(tone * 0.9, tone, tone * 0.8);
          this.mesh.setColorAt(n, this._c);
          n++;
        }
      }
    }
    this.mesh.count = n;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  update(dt, focus) {
    this.uniforms.uTime.value = this.env.windTime;
    this.uniforms.uWind.value = this.env.weather.wind;
    if (Math.hypot(focus.x - this.center.x, focus.z - this.center.z) > 14) this.rebuild(focus.x, focus.z);
  }
  invalidate() { this.center.set(1e9, 0, 1e9); }
}

// ---- Água: cor e transparência pela profundidade, ondulação animada, borda de espuma ----
function waveTexture(size = 256) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d'), img = g.createImageData(size, size), d = img.data;
  const h = (x, y) => { let v = 0; const T = Math.PI * 2 / size; for (const [kx, ky, a, ph] of [[3, 2, 1, 0.3], [5, -4, 0.6, 1.2], [-7, 6, 0.4, 2.1], [9, 3, 0.25, 0.7], [2, 8, 0.3, 1.9]]) v += a * Math.sin((kx * x + ky * y) * T + ph); return v; };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const e = 1, dx = (h(x + e, y) - h(x - e, y)) * 0.8, dy = (h(x, y + e) - h(x, y - e)) * 0.8;
    const i = (y * size + x) * 4; d[i] = 128 - dx * 40; d[i + 1] = 128 - dy * 40; d[i + 2] = 255; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60);
  return t;
}
export class Water {
  constructor(terrain, env) {
    this.terrain = terrain; this.env = env; this.t = 0; this.dirty = 0;
    this.tex = waveTexture();
    this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: 0.14, metalness: 0.05, normalMap: this.tex, normalScale: new THREE.Vector2(0.35, 0.35), depthWrite: false });
    const seg = 100, size = terrain.size, g = new THREE.PlaneGeometry(size, size, seg, seg).rotateX(-Math.PI / 2);
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4));
    this.geo = g;
    this.mesh = new THREE.Mesh(g, this.mat);
    this.mesh.position.y = terrain.waterLevel; this.mesh.receiveShadow = true; this.mesh.renderOrder = 1;
    // oceano profundo além da borda do mapa
    const far = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x0f3550, roughness: 0.2, normalMap: this.tex, normalScale: new THREE.Vector2(0.25, 0.25) }));
    far.position.y = terrain.waterLevel - 0.35; this.far = far; this.mesh.add(far);
    this.refresh();
  }
  refresh() {
    const T = this.terrain, p = this.geo.attributes.position, c = this.geo.attributes.color;
    for (let i = 0; i < p.count; i++) {
      const d = T.waterLevel - T.heightAt(p.getX(i), p.getZ(i));
      const t = Math.min(1, Math.max(0, d / 5)), s = t * t * (3 - 2 * t);
      const foam = d > -0.35 && d < 0.35 ? 1 - Math.abs(d) / 0.35 : 0;
      c.setXYZ(i, 0.2 - 0.17 * s + foam * 0.55, 0.62 - 0.46 * s + foam * 0.35, 0.62 - 0.27 * s + foam * 0.3);
      c.setW(i, d < -0.35 ? 0 : Math.min(0.95, 0.28 + 0.7 * s + foam * 0.3));
    }
    c.needsUpdate = true;
  }
  invalidate() { this.dirty = performance.now(); }
  update(dt) {
    this.t += dt;
    this.tex.offset.set(this.t * 0.004, this.t * 0.0027);
    this.mesh.position.y = this.terrain.waterLevel + Math.sin(this.t * 0.7) * 0.03;
    const day = this.env.dayFactor, b = 0.3 + 0.7 * day;
    this.mat.color.setRGB(b, b, b);
    if (this.dirty && performance.now() - this.dirty > 400) { this.dirty = 0; this.refresh(); }
  }
}
