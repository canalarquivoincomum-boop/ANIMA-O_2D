import { clamp } from '../core/rng.js';

// Corpo físico: círculo no plano XZ com altura, massa e atrito. Serve para pessoas,
// árvores, pedras, troncos, bolas... Tudo o que ocupa espaço no mundo.
export class Body {
  constructor(o) {
    this.id_ = newBodyId();
    this.kind = o.kind || 'misc';
    this.x = o.x; this.z = o.z; this.y = o.y ?? 0;
    this.vx = 0; this.vy = 0; this.vz = 0;
    this.px = o.x; this.pz = o.z;
    this.radius = o.radius ?? 0.3;
    this.height = o.height ?? 1;
    this.mass = o.mass ?? 50;
    this.isStatic = !!o.isStatic;
    this.invMass = this.isStatic ? 0 : 1 / this.mass;
    this.restitution = o.restitution ?? 0.1;
    this.drag = o.drag ?? 0;          // amortecimento horizontal no chão (1/s)
    this.rolls = !!o.rolls;           // desce ladeiras sozinho (bolas, troncos)
    this.constrain = o.constrain || null; // (x,z)=>bool: pode estar aqui?
    this.owner = o.owner || null;
    this.grounded = true;
    this.inWater = false;
    this.ghost = false;     // fantasma: não colide (ex.: dentro da cabana, no colo)
  }
  get speed() { return Math.hypot(this.vx, this.vz); }
}

class Hash {
  constructor(cell) { this.cell = cell; this.m = new Map(); }
  key(ix, iz) { return (ix + 1024) * 2048 + (iz + 1024); }
  clear() { this.m.clear(); }
  insert(b) {
    const k = this.key(Math.floor(b.x / this.cell), Math.floor(b.z / this.cell));
    const l = this.m.get(k);
    if (l) l.push(b); else this.m.set(k, [b]);
  }
  forNear(x, z, fn) {
    const cx = Math.floor(x / this.cell), cz = Math.floor(z / this.cell);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const l = this.m.get(this.key(cx + dx, cz + dz));
        if (l) for (let i = 0; i < l.length; i++) fn(l[i]);
      }
    }
  }
}

export class Physics {
  constructor(terrain, cfg) {
    this.terrain = terrain;
    this.g = cfg.gravity;
    this.dynamic = [];
    this.statics = [];
    this.staticHash = new Hash(cfg.cell);
    this.dynHash = new Hash(cfg.cell);
    this.onCollision = null;
    this._grad = { x: 0, z: 0 };
  }

  add(b) {
    if (b.isStatic) { this.statics.push(b); this.staticHash.insert(b); b.y = this.terrain.heightAt(b.x, b.z); }
    else { this.dynamic.push(b); b.y = Math.max(b.y, this.terrain.heightAt(b.x, b.z)); }
    return b;
  }
  remove(b) {
    if (b.isStatic) {
      const i = this.statics.indexOf(b);
      if (i >= 0) { this.statics.splice(i, 1); this.rebuildStatic(); }
    } else {
      const i = this.dynamic.indexOf(b);
      if (i >= 0) this.dynamic.splice(i, 1);
    }
  }
  rebuildStatic() { this.staticHash.clear(); for (const b of this.statics) this.staticHash.insert(b); }

  // Estático "preso" ao relevo depois que o terreno muda.
  resnap(region) {
    for (const b of this.statics) {
      if (b.x >= region.x0 && b.x <= region.x1 && b.z >= region.z0 && b.z <= region.z1) b.y = this.terrain.heightAt(b.x, b.z);
    }
  }

  // Quem está perto de um ponto (para empurrões, raios, buscas).
  query(x, z, r, fn) {
    for (const b of this.dynamic) if (Math.hypot(b.x - x, b.z - z) <= r + b.radius) fn(b);
    for (const b of this.statics) if (Math.hypot(b.x - x, b.z - z) <= r + b.radius) fn(b);
  }

  step(dt) {
    const T = this.terrain;
    const dyn = this.dynamic;
    this.dynHash.clear();

    for (const b of dyn) {
      b.px = b.x; b.pz = b.z;
      const gy = T.heightAt(b.x, b.z);
      const depth = T.waterLevel - gy;
      b.inWater = depth > 0.25;

      // vertical: gravidade, quique, aderência ao chão
      if (!b.grounded || b.y > gy + 0.02) {
        b.vy -= this.g * dt;
        b.y += b.vy * dt;
        if (b.y <= gy) {
          b.y = gy;
          if (b.vy < -1.2 && b.restitution > 0.3) { b.vy = -b.vy * b.restitution; b.grounded = false; }
          else { b.vy = 0; b.grounded = true; }
        } else b.grounded = false;
      } else { b.y = gy; b.vy = 0; b.grounded = true; }

      // rolar ladeira abaixo
      if (b.rolls && b.grounded) {
        const g = T.gradientAt(b.x, b.z, this._grad);
        b.vx -= g.x * this.g * 0.7 * dt;
        b.vz -= g.z * this.g * 0.7 * dt;
      }
      // atrito / água
      let drag = b.drag;
      if (b.inWater) drag = Math.max(drag, 0.4) + depth * 1.5;
      if (drag > 0 && b.grounded) { const f = Math.exp(-drag * dt); b.vx *= f; b.vz *= f; }

      // mover respeitando o terreno (não entrar em água funda / ladeira íngreme)
      let nx = b.x + b.vx * dt, nz = b.z + b.vz * dt;
      if (!T.inBounds(nx, nz, 2)) { nx = clamp(nx, -T.half + 2, T.half - 2); nz = clamp(nz, -T.half + 2, T.half - 2); b.vx *= -0.2; b.vz *= -0.2; }
      if (b.constrain && !b.constrain(nx, nz)) {
        if (b.constrain(nx, b.z)) { nz = b.z; b.vz = 0; }
        else if (b.constrain(b.x, nz)) { nx = b.x; b.vx = 0; }
        else { nx = b.x; nz = b.z; b.vx = 0; b.vz = 0; }
      }
      b.x = nx; b.z = nz;
      if (!b.ghost) this.dynHash.insert(b);
    }

    // colisões dinâmico x dinâmico e dinâmico x estático
    for (const a of dyn) {
      if (a.ghost) continue;
      this.dynHash.forNear(a.x, a.z, (o) => { if (o !== a && a.id_ < o.id_) this.resolve(a, o); });
      this.staticHash.forNear(a.x, a.z, (o) => this.resolve(a, o));
    }

    // depois de empurrado, ninguém pode acabar em lugar proibido
    for (const b of dyn) {
      if (b.constrain && !b.constrain(b.x, b.z)) { b.x = b.px; b.z = b.pz; b.vx *= 0.3; b.vz *= 0.3; }
    }
  }

  resolve(a, b) {
    const dx = b.x - a.x, dz = b.z - a.z, r = a.radius + b.radius;
    const d2 = dx * dx + dz * dz;
    if (d2 >= r * r) return;
    if (a.y > b.y + b.height || b.y > a.y + a.height) return; // um passa por cima do outro
    const im = a.invMass + b.invMass;
    if (im === 0) return;
    const d = Math.sqrt(d2) || 1e-4;
    const nx = dx / d, nz = dz / d;
    const pen = r - d;
    const corr = (pen / im) * 0.85;
    a.x -= nx * corr * a.invMass; a.z -= nz * corr * a.invMass;
    b.x += nx * corr * b.invMass; b.z += nz * corr * b.invMass;
    const rv = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; // < 0: se aproximando
    if (rv >= 0) return;
    const e = Math.min(a.restitution, b.restitution);
    const j = (-(1 + e) * rv) / im;
    a.vx -= j * nx * a.invMass; a.vz -= j * nz * a.invMass;
    b.vx += j * nx * b.invMass; b.vz += j * nz * b.invMass;
    if (-rv > 0.9 && this.onCollision) this.onCollision(a, b, -rv, j);
  }
}

let _id = 1;
export function newBodyId() { return _id++; }
