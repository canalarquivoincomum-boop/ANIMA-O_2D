import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Body } from '../physics/physics.js';
import { smooth } from '../core/rng.js';
const clampN = (x, a, b) => Math.min(b, Math.max(a, x));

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

function shade(geo, base, lo = 0.62) {
  // pinta com gradiente vertical (sombra de oclusão embaixo, luz em cima)
  geo = geo.index ? geo.toNonIndexed() : geo;
  const p = geo.attributes.position, n = p.count, a = new Float32Array(n * 3);
  let y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++) { y0 = Math.min(y0, p.getY(i)); y1 = Math.max(y1, p.getY(i)); }
  const c = new THREE.Color(base);
  for (let i = 0; i < n; i++) { const t = (p.getY(i) - y0) / Math.max(1e-3, y1 - y0), k = lo + (1.12 - lo) * t; a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return geo;
}
function conifer(rngf) {
  const parts = [paint(new THREE.CylinderGeometry(0.14, 0.3, 2.2, 7).translate(0, 1.1, 0), 0x5e4128)];
  const tiers = [[1.75, 1.7, 1.0], [1.45, 1.6, 1.9], [1.15, 1.5, 2.8], [0.85, 1.4, 3.6], [0.55, 1.3, 4.4]];
  tiers.forEach(([r, h, y], i) => {
    const g = new THREE.ConeGeometry(r, h, 9, 2), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const j = 1 + (rngf() - 0.5) * 0.18; p.setXYZ(k, p.getX(k) * j, p.getY(k), p.getZ(k) * j); }
    g.translate(0, y + h / 2, 0); g.rotateY(i * 0.7);
    parts.push(shade(g, i % 2 ? 0x2f6b3a : 0x33743f, 0.55));
  });
  return mergeGeometries(parts);
}
function broadleaf(rngf) {
  const parts = [paint(new THREE.CylinderGeometry(0.17, 0.36, 3.0, 8, 2).translate(0, 1.5, 0), 0x6e5033)];
  parts.push(paint(new THREE.CylinderGeometry(0.07, 0.13, 1.4, 6).rotateZ(0.7).translate(0.6, 2.9, 0), 0x6e5033));
  parts.push(paint(new THREE.CylinderGeometry(0.07, 0.13, 1.3, 6).rotateZ(-0.8).translate(-0.55, 2.8, 0.2), 0x6e5033));
  const blobs = [[0, 4.1, 0, 1.55], [1.0, 3.5, 0.3, 1.1], [-0.95, 3.6, -0.4, 1.2], [0.2, 4.9, -0.2, 1.05], [-0.3, 3.4, 1.0, 1.0], [0.4, 3.6, -1.0, 1.0], [1.2, 4.3, -0.5, 0.8]];
  const cols = [0x4f8a35, 0x5a9a3a, 0x477f31, 0x62a040, 0x4a8636];
  blobs.forEach(([x, y, z, r], i) => {
    const g = new THREE.IcosahedronGeometry(r, 2), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const j = 1 + (rngf() - 0.5) * 0.24; p.setXYZ(k, p.getX(k) * j, p.getY(k) * j * 0.88, p.getZ(k) * j); }
    g.translate(x, y, z); parts.push(shade(g, cols[i % cols.length], 0.55));
  });
  return mergeGeometries(parts);
}
function rockGeo(rngf, detail = 1) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 0.72 + rngf() * 0.4; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.75, p.getZ(i) * k); }
  g.computeVertexNormals();
  return paint(g, 0x8a8782);
}


function bushGeo(rngf, berries) {
  const parts = [];
  [[0, 0.45, 0, 0.62], [0.42, 0.34, 0.12, 0.45], [-0.38, 0.36, -0.1, 0.48], [0.05, 0.38, 0.42, 0.4]].forEach(([x, y, z, r]) => {
    const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 1 + (rngf() - 0.5) * 0.22; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.85, p.getZ(i) * k); }
    g.translate(x, y, z); parts.push(paint(g, 0x3f7a32));
  });
  if (berries) {
    const cols = [0xc0314a, 0x7a2c8f, 0x2c5ea8];
    const c = cols[Math.floor(rngf() * cols.length)];
    for (let i = 0; i < 12; i++) {
      const a = rngf() * Math.PI * 2, e = 0.2 + rngf() * 0.9;
      parts.push(paint(new THREE.SphereGeometry(0.06, 6, 5).translate(Math.cos(a) * Math.cos(e) * 0.62, 0.42 + Math.sin(e) * 0.5, Math.sin(a) * Math.cos(e) * 0.62), c));
    }
  }
  return mergeGeometries(parts);
}
function stumpGeo() {
  return mergeGeometries([paint(new THREE.CylinderGeometry(0.26, 0.34, 0.36, 8).translate(0, 0.18, 0), 0x6b4a2e), paint(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 8).translate(0, 0.37, 0), 0xb08a58)]);
}
function graveGeo() {
  const m = new THREE.SphereGeometry(0.7, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2); m.scale(1, 0.38, 1.6);
  return mergeGeometries([paint(m, 0x6a5a40), paint(new THREE.BoxGeometry(0.16, 0.7, 0.1).translate(0, 0.45, -1.0), 0x8a8782), paint(new THREE.DodecahedronGeometry(0.16).translate(0.35, 0.12, 0.6), 0x86847e)]);
}

const SPEC = {
  conifer: { r: 0.3, h: 5, kind: 'tree' }, broadleaf: { r: 0.3, h: 5, kind: 'tree' },
  rock: { r: 0.85, h: 1, kind: 'rock' }, rock2: { r: 0.55, h: 1, kind: 'rock' },
  bush: { r: 0.5, h: 1, kind: 'bush' }, bushBare: { r: 0.5, h: 1, kind: 'bush' },
  stump: { r: 0.36, h: 0.4, kind: 'stump' }, grave: { r: 0.7, h: 0.5, kind: 'grave' },
};

export class Props {
  constructor(scene, terrain, physics, env, rng) {
    this.scene = scene; this.terrain = terrain; this.physics = physics; this.rng = rng;
    this.group = new THREE.Group(); scene.add(this.group);
    const rf = () => rng.float();
    this.treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true });
    this.rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true });
    env.registerTint(this.treeMat);
    this.pools = {
      conifer: new Pool(conifer(rf), this.treeMat, 2500),
      broadleaf: new Pool(broadleaf(rf), this.treeMat, 2500),
      rock: new Pool(rockGeo(rf), this.rockMat, 1500),
      rock2: new Pool(rockGeo(rf, 0), this.rockMat, 1500),
      bush: new Pool(bushGeo(rf, true), this.treeMat, 600),
      bushBare: new Pool(bushGeo(rf, false), this.treeMat, 600),
      stump: new Pool(stumpGeo(), this.rockMat, 1500),
      grave: new Pool(graveGeo(), this.rockMat, 200),
    };
    for (const p of Object.values(this.pools)) this.group.add(p.mesh);
    this.statics = [];
    this.dynamics = [];
  }

  addStatic(type, x, z, scale = 1, yaw = null) {
    const T = this.terrain, rng = this.rng, pool = this.pools[type], spec = SPEC[type];
    const tree = spec.kind === 'tree';
    const e = {
      type, x, z, y: T.heightAt(x, z), yaw: yaw ?? rng.range(0, 6.28), base: scale, growth: 1,
      sx: scale * rng.range(0.9, 1.1), sy: scale * rng.range(0.85, 1.25), sz: scale * rng.range(0.9, 1.1),
      tone: tree ? [rng.range(0.82, 1.1), rng.range(0.85, 1.1), rng.range(0.8, 1.05)] : [rng.range(0.85, 1.1), rng.range(0.85, 1.1), rng.range(0.85, 1.12)],
      pool, kind: spec.kind,
    };
    const radius = tree ? 0.3 * scale + 0.08 : spec.r * (spec.kind === 'rock' ? scale : 1);
    e.body = new Body({ kind: spec.kind, x, z, radius, height: tree ? 5 * scale : spec.h * scale, mass: 1e6, isStatic: true, owner: e });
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
    e.removed = true;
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


  // ---------- ecologia: recursos que as pessoas usam ----------
  addBush(x, z) {
    const e = this.addStatic('bush', x, z, this.rng.range(0.8, 1.25));
    if (e) { e.max = this.rng.int(4, 7); e.food = this.rng.int(2, e.max); e.timer = this.rng.range(0, 200); e.reserved = null; if (e.food === 0) this.setBerries(e, false); }
    return e;
  }
  setBerries(e, on) {
    const t = on ? 'bush' : 'bushBare';
    if (e.type === t) return;
    e.pool.remove(e); e.type = t; e.pool = this.pools[t]; e.pool.add(e);
  }
  takeBerries(e, n) {
    const got = Math.min(e.food, n); e.food -= got;
    if (e.food <= 0) this.setBerries(e, false);
    return got;
  }
  // Corta a árvore: vira toco, devolve a lenha.
  chop(e) {
    const wood = Math.round((e.type === 'broadleaf' ? 5 : 4) * clampN(e.base, 0.8, 1.5));
    const { x, z } = e;
    this.removeStatic(e);
    this.addStatic('stump', x, z, 1);
    return wood;
  }
  plantSapling(x, z, type) {
    const t = type || (this.rng.chance(0.5) ? 'conifer' : 'broadleaf');
    const e = this.addStatic(t, x, z, this.rng.range(0.85, 1.4));
    if (e) { e.growth = 0.08; this.applyGrowth(e); }
    return e;
  }
  applyGrowth(e) {
    const k = 0.22 + 0.78 * e.growth;
    e.sx = e.base * k * 1.0; e.sy = e.base * k; e.sz = e.base * k;
    e.pool.write(e); e.pool.flush();
  }
  addGrave(x, z) { return this.addStatic('grave', x, z, 1, 0); }
  isTree(e) { return e.kind === 'tree'; }

  findTree(x, z, maxR, avoid = []) {
    let best = null, bd = 1e9;
    for (const e of this.statics) {
      if (e.kind !== 'tree' || e.growth < 1 || e.reserved) continue;
      const d = Math.hypot(e.x - x, e.z - z);
      if (d > maxR || d < 8) continue;
      let bad = false; for (const a of avoid) if (Math.hypot(e.x - a.x, e.z - a.z) < (a.r || 10)) bad = true;
      if (bad) continue;
      const score = d + this.rng.float() * 18;
      if (score < bd) { bd = score; best = e; }
    }
    return best;
  }
  findBush(x, z, maxR) {
    let best = null, bd = 1e9;
    for (const e of this.statics) {
      if (e.kind !== 'bush' || !(e.food >= 1) || e.reserved) continue;
      const d = Math.hypot(e.x - x, e.z - z);
      if (d > maxR) continue;
      const score = d - e.food * 2 + this.rng.float() * 10;
      if (score < bd) { bd = score; best = e; }
    }
    return best;
  }
  countKind(k) { let n = 0; for (const e of this.statics) if (e.kind === k) n++; return n; }

  // Passa do tempo: frutas rebrotam, mudas crescem, floresta se espalha.
  tick(dt, season) {
    this.ecoT = (this.ecoT || 0) + dt;
    if (this.ecoT < 4) return;
    const step = this.ecoT; this.ecoT = 0;
    const grow = [1, 1.4, 0.7, 0.05][season];
    for (const e of this.statics) {
      if (e.kind === 'bush') {
        if (e.food < e.max) { e.timer += step * grow; if (e.timer > 260) { e.timer = 0; e.food++; this.setBerries(e, true); } }
      } else if (e.kind === 'tree' && e.growth < 1) {
        e.growth = Math.min(1, e.growth + step / 1700); this.applyGrowth(e);
      }
    }
    this.seedT = (this.seedT || 0) + step;
    if (this.seedT > 25) {
      this.seedT = 0;
      const trees = this.statics.filter((e) => e.kind === 'tree');
      if (trees.length > 0 && trees.length < 2300 && season !== 3) {
        const t = this.rng.pick(trees), a = this.rng.range(0, 6.28), r = this.rng.range(5, 14);
        const x = t.x + Math.cos(a) * r, z = t.z + Math.sin(a) * r, T = this.terrain;
        if (T.inBounds(x, z, 8) && T.depthAt(x, z) < -0.7 && T.slopeAt(x, z) < 0.55 && T.heightAt(x, z) < 10) {
          let ok = true; this.physics.query(x, z, 2, () => { ok = false; });
          if (ok && Math.hypot(x, z) > 20) this.plantSapling(x, z, t.type);
        }
      }
    }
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
    // arbustos de frutas: perto da vila (para começar) e em manchas no mato
    let bushes = 0;
    for (let k = 0; k < 4000 && bushes < 150; k++) {
      const near = bushes < 36;
      const a = rng.range(0, 6.28), r = near ? rng.range(16, 48) : rng.range(30, T.half - 15);
      const x = center.x + Math.cos(a) * r, z = center.z + Math.sin(a) * r;
      const y = T.heightAt(x, z);
      if (y < T.waterLevel + 0.5 || y > 9 || T.slopeAt(x, z) > 0.45) continue;
      let ok = true; this.physics.query(x, z, 2.2, () => { ok = false; });
      if (!ok) continue;
      const f = noise.fbm(x * 0.03 + 7, z * 0.03 + 7, 2) * 0.5 + 0.5;
      if (!near && f < 0.5) continue;
      if (this.addBush(x, z)) bushes++;
    }
    return { trees, rocks, bushes };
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
