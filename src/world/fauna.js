import * as THREE from 'three';
import { clamp } from '../core/rng.js';

// Vida ambiente: bandos de pássaros circulando pelo dia e borboletas nos campos (primavera e verão).
// (Os animais "de verdade" — caça, cadeia alimentar, insetos que espalham doença — vêm numa fase própria.)
function wingGeo(span, len) {
  const g = new THREE.BufferGeometry();
  const v = [0, 0, len * 0.5, -span, 0.0, -len * 0.4, 0, 0, -len * 0.3,   0, 0, len * 0.5, 0, 0, -len * 0.3, span, 0.0, -len * 0.4];
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
  return g;
}
export class Fauna {
  constructor(scene, terrain, env) {
    this.terrain = terrain; this.env = env; this.t = 0;
    const flap = (shader) => {
      shader.uniforms.uT = this.uT;
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; attribute float aPh;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y += abs(position.x) * sin(uT * 11.0 + aPh) * 0.9;');
    };
    this.uT = { value: 0 };
    // pássaros
    const N = 16;
    const bg = wingGeo(0.5, 0.5);
    const bm = new THREE.MeshBasicMaterial({ color: 0x20262b, side: THREE.DoubleSide });
    bm.onBeforeCompile = flap;
    const bgeo = new THREE.InstancedBufferGeometry().copy(bg);
    bgeo.setAttribute('aPh', new THREE.InstancedBufferAttribute(new Float32Array(N).map(() => Math.random() * 6.28), 1));
    this.birds = new THREE.InstancedMesh(bgeo, bm, N);
    this.birds.frustumCulled = false; scene.add(this.birds);
    this.bs = Array.from({ length: N }, (_, i) => ({ a: Math.random() * 6.28, r: 25 + Math.random() * 70, h: 14 + Math.random() * 22, sp: 0.18 + Math.random() * 0.16, cx: (Math.random() - 0.5) * 60, cz: (Math.random() - 0.5) * 60, ph: Math.random() * 6 }));
    // borboletas
    const M = 46;
    const mg = wingGeo(0.07, 0.06);
    const mm = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    mm.onBeforeCompile = flap;
    const mgeo = new THREE.InstancedBufferGeometry().copy(mg);
    mgeo.setAttribute('aPh', new THREE.InstancedBufferAttribute(new Float32Array(M).map(() => Math.random() * 6.28), 1));
    this.flies = new THREE.InstancedMesh(mgeo, mm, M);
    this.flies.frustumCulled = false; scene.add(this.flies);
    const cols = [0xffd23f, 0xffffff, 0xff8fb1, 0x8fd1ff, 0xff9f43];
    this.fs = Array.from({ length: M }, (_, i) => { this.flies.setColorAt(i, new THREE.Color(cols[i % cols.length])); return { x: (Math.random() - 0.5) * 120, z: (Math.random() - 0.5) * 120, a: Math.random() * 6.28, h: 0.5 + Math.random() * 1.2, sp: 0.5 + Math.random() * 0.8, ph: Math.random() * 6 }; });
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._e = new THREE.Euler();
  }
  update(dt, clock, focus) {
    this.t += dt; this.uT.value = this.t;
    const day = this.env.dayFactor, rain = this.env.weather.rain, season = clock.season;
    const showB = day > 0.35 && rain < 0.4, showF = day > 0.45 && rain < 0.2 && season < 2;
    this.birds.visible = showB; this.flies.visible = showF;
    const T = this.terrain;
    if (showB) {
      for (let i = 0; i < this.bs.length; i++) {
        const b = this.bs[i]; b.a += dt * b.sp;
        const x = focus.x + b.cx + Math.cos(b.a) * b.r, z = focus.z + b.cz + Math.sin(b.a) * b.r;
        const y = Math.max(T.heightAt(x, z), T.waterLevel) + b.h + Math.sin(this.t * 0.6 + b.ph) * 2;
        this._e.set(Math.sin(this.t * 0.5 + b.ph) * 0.1, -b.a, -0.25); this._q.setFromEuler(this._e);
        this._m.compose(this._p.set(x, y, z), this._q, this._s); this.birds.setMatrixAt(i, this._m);
      }
      this.birds.instanceMatrix.needsUpdate = true;
    }
    if (showF) {
      for (let i = 0; i < this.fs.length; i++) {
        const f = this.fs[i]; f.a += (Math.sin(this.t * 0.7 + f.ph) * 0.9) * dt; f.x += Math.cos(f.a) * f.sp * dt; f.z += Math.sin(f.a) * f.sp * dt;
        const dx = f.x - focus.x, dz = f.z - focus.z;
        if (Math.hypot(dx, dz) > 60) { f.x = focus.x - dx * 0.9; f.z = focus.z - dz * 0.9; }
        const y = Math.max(T.heightAt(f.x, f.z), T.waterLevel) + f.h + Math.sin(this.t * 2 + f.ph) * 0.15;
        this._e.set(0, -f.a, 0); this._q.setFromEuler(this._e);
        this._m.compose(this._p.set(f.x, y, f.z), this._q, this._s); this.flies.setMatrixAt(i, this._m);
      }
      this.flies.instanceMatrix.needsUpdate = true;
    }
  }
}
void clamp;
