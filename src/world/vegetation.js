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

// ---- Água ----
export class Water {
  constructor(terrain, env) {
    const g = new THREE.PlaneGeometry(9000, 9000, 1, 1);
    g.rotateX(-Math.PI / 2);
    this.mat = new THREE.MeshStandardMaterial({ color: 0x2f7fa0, transparent: true, opacity: 0.78, roughness: 0.18, metalness: 0.1 });
    this.mesh = new THREE.Mesh(g, this.mat);
    this.mesh.position.y = terrain.waterLevel;
    this.mesh.receiveShadow = true;
    this.env = env; this.t = 0;
  }
  update(dt) {
    this.t += dt;
    this.mesh.position.y = this.env ? 0 + Math.sin(this.t * 0.7) * 0.03 : 0;
    const day = this.env.dayFactor;
    this.mat.color.setRGB(0.12 + 0.05 * day, 0.4 * (0.4 + 0.6 * day), 0.55 * (0.4 + 0.6 * day));
  }
}
