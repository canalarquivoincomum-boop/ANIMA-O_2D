import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Body } from '../physics/physics.js';
import { smooth } from '../core/rng.js';

// Pool de instâncias com remoção barata (swap-remove).
class Pool {
  constructor(geometry, material, max) {
    this.mesh = new THREE.InstancedMesh(geometry, material, max);
    this.mesh.count = 0; this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
    this.entries = []; this.max = max;
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(); this._c = new THREE.Color();
  }
  write(e) {
    this._p.set(e.x, e.y - 0.05, e.z);
    this._q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, e.yaw);
    this._s.set(e.sx, e.sy, e.sz);
    this._m.compose(this._p, this._q, this._s);
    this.mesh.setMatrixAt(e.slot, this._m);
    this._c.setRGB(e.tone[0], e.tone[1], e.tone[2]);
    this.mesh.setColorAt(e.slot, this._c);
  }
  add(e) {
    if (this.entries.length >= this.max) return false;
    e.slot = this.entries.length; this.entries.push(e); this.mesh.count = this.entries.length;
    this.write(e); this.flush(); return true;
  }
  remove(e) {
    const last = this.entries.pop();
    if (last !== e) { this.entries[e.slot] = last; last.slot = e.slot; this.write(last); }
    this.mesh.count = this.entries.length; this.flush();
  }
  flush() { this.mesh.instanceMatrix.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true; }
}

function paint(geo, hex) {
  const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return geo.index ? geo.toNonIndexed() : geo;
}

function conifer() {
  const parts = [paint(new THREE.CylinderGeometry(0.16, 0.26, 1.8, 7).translate(0, 0.9, 0), 0x6b4a2e)];
  [[1.55, 2.3, 1.2], [1.2, 2.1, 2.6], [0.82, 1.9, 3.9]].forEach(([r, h, y]) => parts.push(paint(new THREE.ConeGeometry(r, h, 8).translate(0, y + h / 2 - 0.2, 0), 0x2f6b3a)));
  return mergeGeometries(parts);
}
function broadleaf(rngf) {
  const parts = [paint(new THREE.CylinderGeometry(0.2, 0.32, 2.6, 7).translate(0, 1.3, 0), 0x735234)];
  [[0, 3.7, 0, 1.7], [0.9, 3.3, 0.3, 1.2], [-0.8, 3.4, -0.4, 1.3], [0.1, 4.6, -0.3, 1.1]].forEach(([x, y, z, r]) => {
    const g = new THREE.IcosahedronGeometry(r, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 1 + (rngf() - 0.5) * 0.22; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.9, p.getZ(i) * k); }
    g.translate(x, y, z); parts.push(paint(g, 0x4f8a35));
  });
  return mergeGeometries(parts);
}
function rockGeo(rngf, detail = 1) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 0.72 + rngf() * 0.4; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.75, p.getZ(i) * k); }
  g.computeVertexNormals();
  return paint(g, 0x8a8782);
}

export class Props {
  constructor(scene, terrain, physics, env, rng) {
    this.scene = scene; this.terrain = terrain; this.physics = physics; this.rng = rng;
    this.group = new THREE.Group(); scene.add(this.group);
    const rf = () => rng.float();
    this.treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true });
    this.rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true });
    env.registerTint(this.treeMat);
    this.pools = {
      conifer: new Pool(conifer(), this.treeMat, 2500),
      broadleaf: new Pool(broadleaf(rf), this.treeMat, 2500),
      rock: new Pool(rockGeo(rf), this.rockMat, 1500),
      rock2: new Pool(rockGeo(rf, 0), this.rockMat, 1500),
    };
    for (const p of Object.values(this.pools)) this.group.add(p.mesh);
    this.statics = [];
    this.dynamics = [];
  }

  addStatic(type, x, z, scale = 1, yaw = null) {
    const T = this.terrain, rng = this.rng, pool = this.pools[type];
    const tree = type === 'conifer' || type === 'broadleaf';
    const e = {
      type, x, z, y: T.heightAt(x, z), yaw: yaw ?? rng.range(0, 6.28),
      sx: scale * rng.range(0.9, 1.1), sy: scale * rng.range(0.85, 1.25), sz: scale * rng.range(0.9, 1.1),
      tone: tree ? [rng.range(0.82, 1.1), rng.range(0.85, 1.1), rng.range(0.8, 1.05)] : [rng.range(0.85, 1.1), rng.range(0.85, 1.1), rng.range(0.85, 1.12)],
      pool,
    };
    const radius = tree ? 0.3 * scale + 0.08 : (type === 'rock' ? 0.85 : 0.55) * scale;
    e.body = new Body({ kind: tree ? 'tree' : 'rock', x, z, radius, height: tree ? 5 * scale : 1 * scale, mass: 1e6, isStatic: true, owner: e });
    if (!pool.add(e)) return null;
    this.physics.add(e.body);
    this.statics.push(e);
    return e;
  }
  plantTree(x, z, type) {
    const t = type || (this.rng.chance(0.5) ? 'conifer' : 'broadleaf');
    return this.addStatic(t, x, z, this.rng.range(0.8, 1.5));
  }
  placeRock(x, z) { return this.addStatic(this.rng.chance(0.6) ? 'rock' : 'rock2', x, z, this.rng.range(0.6, 1.8)); }

  removeStatic(e) {
    e.pool.remove(e);
    this.physics.remove(e.body);
    const i = this.statics.indexOf(e); if (i >= 0) this.statics.splice(i, 1);
  }
  removeNear(x, z, r) {
    let n = 0;
    for (const e of [...this.statics]) if (Math.hypot(e.x - x, e.z - z) <= r) { this.removeStatic(e); n++; }
    for (const d of [...this.dynamics]) if (Math.hypot(d.body.x - x, d.body.z - z) <= r) { this.removeDynamic(d); n++; }
    return n;
  }

  resnap(region) {
    for (const e of this.statics) {
      if (e.x >= region.x0 && e.x <= region.x1 && e.z >= region.z0 && e.z <= region.z1) { e.y = this.terrain.heightAt(e.x, e.z); e.pool.write(e); }
    }
    for (const p of Object.values(this.pools)) p.flush();
    this.physics.resnap(region);
  }

  // Floresta natural: manchas de árvores por ruído, pedras espalhadas, clareira ao redor da vila.
  populate(center = { x: 0, z: 0 }) {
    const T = this.terrain, rng = this.rng, noise = T.noise;
    let trees = 0, rocks = 0;
    for (let k = 0; k < 14000 && trees < 1500; k++) {
      const x = rng.range(-T.half + 10, T.half - 10), z = rng.range(-T.half + 10, T.half - 10);
      const y = T.heightAt(x, z);
      if (y < T.waterLevel + 0.7 || y > 10) continue;
      if (Math.hypot(x - center.x, z - center.z) < 24) continue;
      if (T.slopeAt(x, z) > 0.65) continue;
      const f = noise.fbm(x * 0.012 + 100, z * 0.012 + 100, 3) * 0.5 + 0.5;
      const dens = smooth(0.42, 0.62, f);
      if (!rng.chance(dens * 0.9 + 0.015)) continue;
      const conif = y > 6 || noise.fbm(x * 0.02, z * 0.02, 2) > 0.1;
      if (this.addStatic(conif ? 'conifer' : 'broadleaf', x, z, rng.range(0.75, 1.6))) trees++;
    }
    for (let k = 0; k < 4000 && rocks < 320; k++) {
      const x = rng.range(-T.half + 10, T.half - 10), z = rng.range(-T.half + 10, T.half - 10);
      const y = T.heightAt(x, z);
      if (y < T.waterLevel + 0.1) continue;
      if (Math.hypot(x - center.x, z - center.z) < 14) continue;
      const bias = T.slopeAt(x, z);
      if (!rng.chance(0.05 + bias * 0.5)) continue;
      if (this.placeRock(x, z)) rocks++;
    }
    return { trees, rocks };
  }

  // ---- Objetos dinâmicos (empurráveis): bola, tronco, pedregulho ----
  spawnDynamic(kind, x, z) {
    const defs = {
      ball: { r: 0.22, mass: 0.45, rest: 0.62, drag: 0.35, rolls: true, h: 0.45 },
      log: { r: 0.34, mass: 45, rest: 0.1, drag: 2.6, rolls: true, h: 0.7 },
      boulder: { r: 0.62, mass: 420, rest: 0.05, drag: 4.5, rolls: true, h: 1.2 },
    };
    const d = defs[kind];
    let mesh;
    if (kind === 'ball') mesh = new THREE.Mesh(new THREE.SphereGeometry(d.r, 18, 14), new THREE.MeshStandardMaterial({ color: 0xc0472f, roughness: 0.6 }));
    else if (kind === 'log') {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.7, 12).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x7a5535, roughness: 0.95 }));
      mesh.userData.long = true;
    } else mesh = new THREE.Mesh(rockGeo(() => this.rng.float(), 1).scale(d.r, d.r, d.r), this.rockMat);
    mesh.castShadow = true; mesh.receiveShadow = true;
    const T = this.terrain;
    const body = new Body({ kind, x, z, y: T.heightAt(x, z) + 0.6, radius: d.r, height: d.h, mass: d.mass, restitution: d.rest, drag: d.drag, rolls: d.rolls, constrain: (px, pz) => T.inBounds(px, pz, 3) });
    body.grounded = false;
    const o = { kind, mesh, body, r: d.r, rollQ: new THREE.Quaternion() };
    body.owner = o;
    this.physics.add(body);
    this.group.add(mesh);
    this.dynamics.push(o);
    this.syncDynamic(o, 0);
    return o;
  }
  removeDynamic(d) {
    this.group.remove(d.mesh);
    this.physics.remove(d.body);
    const i = this.dynamics.indexOf(d); if (i >= 0) this.dynamics.splice(i, 1);
  }
  syncDynamic(d, dt, alpha = 1) {
    const b = d.body;
    d.mesh.position.set(b.px + (b.x - b.px) * alpha, b.y + d.r * (d.kind === 'log' ? 0.9 : 1), b.pz + (b.z - b.pz) * alpha);
    const sp = b.speed;
    if (sp > 0.02 && b.grounded) {
      const ax = new THREE.Vector3(b.vz, 0, -b.vx).normalize();
      const q = new THREE.Quaternion().setFromAxisAngle(ax, (sp * dt) / d.r);
      d.mesh.quaternion.premultiply(q);
    }
  }
  update(dt, alpha = 1) { for (const d of this.dynamics) this.syncDynamic(d, dt, alpha); }
}
