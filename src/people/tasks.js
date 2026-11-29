import { clamp } from '../core/rng.js';
import { gain } from './skills.js';
import { bond, bump, rel, kinship } from './relations.js';

const TWO_PI = Math.PI * 2;
// saber: retorno decrescente (quanto mais se sabe, mais devagar se aprende)
const know = (p, amt) => { p.knowledge = clamp(p.knowledge + amt * (1 - p.knowledge / 110), 0, 100); };
const dist = (p, x, z) => Math.hypot(p.x - x, p.z - z);

// Procura um lugar livre, plano e fora d'água ao redor de (cx,cz).
export function freeSpot(ctx, cx, cz, rMin, rMax, tries = 16, angle = null) {
  const T = ctx.terrain, rng = ctx.rng;
  for (let i = 0; i < tries; i++) {
    const a = angle !== null ? angle + rng.gauss(0, 0.5) : rng.range(0, TWO_PI), r = rng.range(rMin, rMax);
    const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    if (!T.inBounds(x, z, 8) || T.slopeAt(x, z) > 0.5 || T.depthAt(x, z) > -0.3) continue;
    let blocked = false;
    ctx.physics.staticHash.forNear(x, z, (o) => { if (Math.hypot(o.x - x, o.z - z) < o.radius + 1.0) blocked = true; });
    if (!blocked) return { x, z };
  }
  return null;
}

export class Task {
  constructor(p, kind, label, o = {}) {
    this.p = p; this.ctx = p.ctx; this.kind = kind; this.label = label;
    this.ph = 0; this.t = 0; this.canAbort = true; this.heavy = false; this.social = false; Object.assign(this, o);
    p.activity = label;
  }
  update() { return 'done'; }
  go(dt, x, z, sp = 1) { return this.p.steer(dt, x, z, sp); }
  end() {
    const p = this.p;
    p.held = null; if (p.carry !== 'baby') p.carry = null; p.working = false; p.facing = null; p.targetObj = null; p.talking = false;
    if (this.tree) this.tree.reserved = null;
    if (this.bush) this.bush.reserved = null;
  }
  work(dt, anim, held) { const p = this.p; p.working = true; p.anim = anim; p.held = held ?? null; p.stop(dt); p.workLog[this.kind] = (p.workLog[this.kind] || 0) + dt; }
}

// ---------------------------------------------------------------- trabalho
export class ChopTask extends Task {
  constructor(p) { super(p, 'wood', 'Procurando uma árvore para cortar', { heavy: true }); }
  update(dt) {
    const p = this.p, s = p.settlement, P = this.ctx.props, rng = this.ctx.rng;
    switch (this.ph) {
      case 0: {
        const avoid = [{ x: s.x, z: s.z, r: 15 }, ...s.huts.map((h) => ({ x: h.x, z: h.z, r: 7 }))];
        this.tree = P.findTree(p.x, p.z, 110, avoid);
        if (!this.tree) return 'fail';
        this.tree.reserved = p.id; p.targetObj = this.tree; this.ph = 1; p.activity = 'Indo cortar uma árvore'; return 'run';
      }
      case 1: {
        if (this.tree.removed) return 'fail';
        const r = this.go(dt, this.tree.x, this.tree.z, 1);
        if (dist(p, this.tree.x, this.tree.z) < this.tree.body.radius + p.body.radius + 0.75) {
          this.ph = 2; this.t = 0; p.activity = 'Cortando uma árvore';
          this.dur = clamp(30 / ((0.5 + p.skills.wood / 70) * (0.55 + p.phen.strength / 80)) * this.tree.base, 10, 70);
        } else if (r === 'stuck') return 'fail';
        return 'run';
      }
      case 2: {
        this.t += dt; this.work(dt, 'chop', 'axe'); p.faceTo(this.tree.x, this.tree.z);
        gain(p, 'wood', dt * 0.012);
        if (this.t >= this.dur) {
          this.stump = { x: this.tree.x, z: this.tree.z };
          this.amount = P.chop(this.tree); this.tree = null;
          p.held = null; p.carry = 'log'; this.ph = 3; p.activity = 'Levando a lenha para a aldeia';
          this.ctx.bubble(p, '🪓', 1.8);
        }
        return 'run';
      }
      case 3: {
        const r = this.go(dt, s.pileX, s.pileZ, 1);
        if (dist(p, s.pileX, s.pileZ) < 1.8 || r === 'stuck') {
          s.stock.wood += this.amount; p.carry = null; gain(p, 'wood', 0.5);
          if (rng.chance(0.5) && dist(p, this.stump.x, this.stump.z) < 90) { this.ph = 4; p.activity = 'Voltando para plantar uma muda'; }
          else return 'done';
        }
        return 'run';
      }
      case 4: {
        const r = this.go(dt, this.stump.x + 1.5, this.stump.z + 1);
        if (dist(p, this.stump.x + 1.5, this.stump.z + 1) < 1.2 || r === 'stuck') { this.ph = 5; this.t = 0; p.activity = 'Plantando uma muda'; }
        return 'run';
      }
      case 5:
        this.t += dt; this.work(dt, 'gather');
        if (this.t > 5) { this.ctx.props.plantSapling(this.stump.x + rng.range(-3, 3), this.stump.z + rng.range(-3, 3)); return 'done'; }
        return 'run';
    }
    return 'done';
  }
}

export class ForageTask extends Task {
  constructor(p) { super(p, 'forage', 'Procurando frutas', { }); this.picked = 0; this.cap = 5 + Math.floor(p.skills.forage / 18); }
  update(dt) {
    const p = this.p, s = p.settlement, P = this.ctx.props;
    switch (this.ph) {
      case 0:
        this.bush = P.findBush(p.x, p.z, 100);
        if (!this.bush) return 'fail';
        this.bush.reserved = p.id; p.targetObj = this.bush; this.ph = 1; p.activity = 'Indo colher frutas'; return 'run';
      case 1: {
        if (this.bush.removed || !(this.bush.food >= 1)) { this.bush.reserved = null; this.bush = null; this.ph = 0; return 'run'; }
        const r = this.go(dt, this.bush.x, this.bush.z, 1);
        if (dist(p, this.bush.x, this.bush.z) < this.bush.body.radius + p.body.radius + 0.7) { this.ph = 2; this.t = 0; p.activity = 'Colhendo frutas'; }
        else if (r === 'stuck') return this.picked ? this.toPile() : 'fail';
        return 'run';
      }
      case 2: {
        this.t += dt; this.work(dt, 'gather'); p.faceTo(this.bush.x, this.bush.z);
        if (this.t > 5.5 / (0.7 + p.skills.forage / 100)) {
          this.t = 0;
          const got = P.takeBerries(this.bush, 1 + (this.ctx.rng.chance(0.4 + p.skills.forage / 150) ? 1 : 0));
          this.picked += got; p.carry = 'basket'; gain(p, 'forage', 0.35);
          if (p.needs.food < 0.5 && this.ctx.rng.chance(0.5)) { p.needs.food = clamp(p.needs.food + 0.08); }
          if (this.picked >= this.cap || this.bush.food < 1) {
            this.bush.reserved = null;
            if (this.picked >= this.cap) return this.toPile();
            const nb = P.findBush(p.x, p.z, 16);
            if (nb) { this.bush = nb; nb.reserved = p.id; p.targetObj = nb; this.ph = 1; } else return this.toPile();
          }
        }
        return 'run';
      }
      case 3: {
        const r = this.go(dt, s.pileX + 1.6, s.pileZ, 1);
        if (dist(p, s.pileX + 1.6, s.pileZ) < 1.8 || r === 'stuck') { s.stock.raw += this.picked; p.carry = null; gain(p, 'forage', 0.4); return 'done'; }
        return 'run';
      }
    }
    return 'done';
  }
  toPile() { this.ph = 3; this.p.activity = 'Levando as frutas para a aldeia'; return 'run'; }
}

export class FishTask extends Task {
  constructor(p) { super(p, 'fish', 'Indo pescar'); }
  update(dt) {
    const p = this.p, s = p.settlement, T = this.ctx.terrain;
    switch (this.ph) {
      case 0: {
        this.spot = T.findShore(p.x, p.z, 170, this.ctx.rng);
        if (!this.spot) return 'fail';
        this.ph = 1; return 'run';
      }
      case 1: {
        const r = this.go(dt, this.spot.x, this.spot.z, 1);
        if (dist(p, this.spot.x, this.spot.z) < 1.3) { this.ph = 2; this.t = 0; this.dur = 30 / (0.6 + p.skills.fish / 90); p.activity = 'Pescando'; }
        else if (r === 'stuck') return 'fail';
        return 'run';
      }
      case 2:
        this.t += dt; this.work(dt, 'fish', 'rod'); p.faceTo(this.spot.wx, this.spot.wz); gain(p, 'fish', dt * 0.012);
        if (this.t >= this.dur) {
          const n = this.ctx.rng.chance(0.25 + p.skills.fish / 160) ? 1 + (this.ctx.rng.chance(0.4) ? 1 : 0) : 0;
          this.n = n; this.ph = 3; p.held = null;
          if (n) { p.carry = 'fish'; p.say('fish', {}, []); p.feel('joy', 4); p.activity = 'Levando o peixe'; } else { p.feel('sad', 3); return 'done'; }
        }
        return 'run';
      case 3: {
        const r = this.go(dt, s.pileX + 1.6, s.pileZ, 1);
        if (dist(p, s.pileX + 1.6, s.pileZ) < 1.8 || r === 'stuck') { s.stock.raw += this.n * 1.7; p.carry = null; gain(p, 'fish', 0.6); return 'done'; }
        return 'run';
      }
    }
    return 'done';
  }
}

export class CookTask extends Task {
  constructor(p) { super(p, 'cook', 'Preparando comida'); }
  update(dt) {
    const p = this.p, s = p.settlement, f = s.fire;
    const cx = f.x + Math.cos(s.angle + Math.PI * 0.6) * 1.9, cz = f.z + Math.sin(s.angle + Math.PI * 0.6) * 1.9;
    switch (this.ph) {
      case 0:
        if (s.stock.raw < 1 || !f.lit) return 'fail';
        this.n = Math.min(4, Math.floor(s.stock.raw)); s.stock.raw -= this.n; p.carry = 'basket'; this.ph = 1; p.activity = 'Levando os ingredientes ao fogo'; return 'run';
      case 1: {
        const r = this.go(dt, cx, cz, 1);
        if (dist(p, cx, cz) < 1.0 || r === 'stuck') { this.ph = 2; this.t = 0; p.carry = null; p.activity = 'Cozinhando'; this.dur = 16 / (0.6 + p.skills.cook / 100); }
        return 'run';
      }
      case 2:
        this.t += dt; this.work(dt, 'cook', 'ladle'); p.faceTo(f.x, f.z); gain(p, 'cook', dt * 0.012);
        if (this.t >= this.dur) { s.stock.cooked += this.n * 1.25; p.feel('joy', 3); if (this.ctx.rng.chance(0.4)) p.say('foodGood', {}, this.ctx.near(p, 6)); return 'done'; }
        return 'run';
    }
    return 'done';
  }
  end() { super.end(); if (this.ph === 1 && this.n) this.p.settlement.stock.raw += this.n; }
}

export class FireTask extends Task {
  constructor(p) { super(p, 'fire', 'Cuidando da fogueira'); }
  update(dt) {
    const p = this.p, s = p.settlement, f = s.fire;
    switch (this.ph) {
      case 0: {
        if (s.stock.wood < 1) return 'fail';
        this.n = Math.min(3, Math.floor(s.stock.wood)); s.stock.wood -= this.n; p.carry = 'log'; this.ph = 1; p.activity = 'Levando lenha para o fogo'; return 'run';
      }
      case 1: {
        const r = this.go(dt, f.x + 1.5, f.z, 1);
        if (dist(p, f.x, f.z) < 2.3 || r === 'stuck') { this.ph = 2; this.t = 0; p.carry = null; }
        return 'run';
      }
      case 2:
        this.t += dt; this.work(dt, 'gather'); p.faceTo(f.x, f.z);
        if (this.t > 3.5) { f.feed(this.n * 1.2); p.feel('joy', 2); return 'done'; }
        return 'run';
    }
    return 'done';
  }
  end() { super.end(); if (this.ph === 1 && this.n) this.p.settlement.stock.wood += this.n; }
}

export class BuildTask extends Task {
  constructor(p) { super(p, 'build', 'Construindo uma cabana', { heavy: true }); }
  update(dt) {
    const p = this.p, s = p.settlement, h = s.project;
    if (!h || h.done) return 'done';
    const avail = () => h.materials - h.progress * h.needed;
    switch (this.ph) {
      case 0:
        if (avail() < 1.2 && h.materials < h.needed) {
          if (s.stock.wood < 1) return 'fail';
          this.n = Math.min(3, Math.floor(s.stock.wood)); s.stock.wood -= this.n; p.carry = 'wood2'; this.ph = 1; p.activity = 'Levando madeira para a obra';
        } else { this.ph = 2; this.t = 0; }
        return 'run';
      case 1: {
        const d = h.door_pos;
        const r = this.go(dt, d.x, d.z, 1);
        if (dist(p, h.x, h.z) < 3.4 || r === 'stuck') { h.materials += this.n; this.n = 0; p.carry = null; this.ph = 2; this.t = 0; }
        return 'run';
      }
      case 2: {
        const d = h.door_pos;
        if (dist(p, h.x, h.z) > 4.2) { this.go(dt, d.x, d.z, 1); return 'run'; }
        this.t += dt; this.work(dt, 'build', 'hammer'); p.faceTo(h.x, h.z); p.activity = 'Construindo uma cabana';
        if (avail() > 0.05) {
          const rate = 0.0021 * (0.6 + p.skills.build / 70) * (0.7 + p.phen.strength / 120);
          h.setProgress(Math.min(h.progress + dt * rate, h.materials / h.needed)); gain(p, 'build', dt * 0.012);
          if (h.progress >= 0.999 && h.materials >= h.needed - 0.01) { h.setProgress(1); this.ctx.life.hutDone(h, p); return 'done'; }
        } else return 'done';
        if (this.t > 45) return 'done';
        return 'run';
      }
    }
    return 'done';
  }
  end() { super.end(); if (this.ph === 1 && this.n) this.p.settlement.stock.wood += this.n; }
}

// ---------------------------------------------------------------- necessidades
export class EatTask extends Task {
  constructor(p) { super(p, 'eat', 'Indo comer'); this.canAbort = false; }
  update(dt) {
    const p = this.p, s = p.settlement, st = s.stock;
    switch (this.ph) {
      case 0:
        if (st.cooked >= 1) { st.cooked -= 1; this.val = 0.58; this.cooked = true; } else if (st.raw >= 1) { st.raw -= 1; this.val = 0.34; } else return 'fail';
        this.ph = 1; p.carry = null; this.spot = freeSpot(this.ctx, s.x, s.z, 2.6, 4.2, 14) || { x: s.x + 3, z: s.z }; return 'run';
      case 1: {
        this.t += dt;
        const r = this.go(dt, this.spot.x, this.spot.z, 1);
        if (r === 'arrived' || r === 'stuck' || dist(p, this.spot.x, this.spot.z) < 1.6 || this.t > 22) { this.ph = 2; this.t = 0; p.pose = 'sit'; p.activity = 'Comendo'; }
        return 'run';
      }
      case 2:
        this.t += dt; p.anim = 'eat'; p.stop(dt); p.faceTo(s.fire.x, s.fire.z);
        if (this.t > 9) {
          p.needs.food = clamp(p.needs.food + this.val); if (this.cooked) p.mood = clamp(p.mood + 0.05, -1, 1);
          p.pose = 'stand'; return 'done';
        }
        return 'run';
    }
    return 'done';
  }
  end() { super.end(); this.p.pose = 'stand'; }
}

export class SleepTask extends Task {
  constructor(p) { super(p, 'sleep', 'Indo dormir'); }
  update(dt) {
    const p = this.p, s = p.settlement, hut = p.hut && p.hut.done ? p.hut : null;
    switch (this.ph) {
      case 0:
        if (hut) this.spot = hut.door_pos; else this.spot = freeSpot(this.ctx, s.x, s.z, 7, 13, 18, p.homeAngle) || { x: s.x + 8, z: s.z + 8 };
        this.ph = 1; this.t = 0; return 'run';
      case 1: {
        this.t += dt;
        const r = this.go(dt, this.spot.x, this.spot.z, 1);
        if (r === 'arrived' || r === 'stuck' || this.t > 90) {
          if (hut) { p.inside = hut; p.body.ghost = true; p.body.x = hut.x; p.body.z = hut.z; p.mesh.root.visible = false; }
          p.pose = 'sleep'; p.activity = hut ? 'Dormindo na cabana' : 'Dormindo ao relento'; this.ph = 2;
        }
        return 'run';
      }
      case 2: {
        p.anim = 'sleep'; p.stop(dt);
        if (p.inside) { p.body.x = p.inside.x; p.body.z = p.inside.z; p.body.vx = p.body.vz = 0; }
        const brain = p.brain, st = p.settlement.stock;
        if ((!brain.isSleepTime() && p.needs.energy > 0.55) || p.needs.energy > 0.98) return 'done';
        if (p.needs.food < 0.1 && st.cooked + st.raw >= 1) return 'done'; // acordou de fome
        return 'run';
      }
    }
    return 'done';
  }
  end() {
    super.end(); const p = this.p;
    if (p.inside) { const d = p.inside.door_pos; p.body.ghost = false; p.body.x = d.x; p.body.z = d.z; p.body.px = d.x; p.body.pz = d.z; p.inside = null; p.mesh.root.visible = true; }
    p.pose = 'stand';
  }
}

export class RestTask extends Task {
  constructor(p, dur) { super(p, 'rest', 'Descansando'); this.dur = dur || 10 + Math.random() * 14; }
  update(dt) {
    const p = this.p;
    if (this.ph === 0) { this.spot = freeSpot(this.ctx, p.x, p.z, 0.5, 5, 10) || { x: p.x, z: p.z }; this.ph = 1; return 'run'; }
    if (this.ph === 1) { const r = this.go(dt, this.spot.x, this.spot.z, 0.8); if (r !== 'walking') { this.ph = 2; p.pose = 'sit'; p.activity = p.traits.laziness > 0.6 ? 'Descansando (de novo...)' : 'Descansando'; } return 'run'; }
    this.t += dt; p.anim = 'idle'; p.stop(dt); p.lookAt = Math.sin(this.ctx.clock.t * 0.3 + p.id) * 0.8; p.needs.energy = clamp(p.needs.energy + dt * 0.0006);
    return this.t > this.dur ? 'done' : 'run';
  }
  end() { super.end(); this.p.pose = 'stand'; }
}

export class IdleTask extends Task {
  constructor(p, dur) { super(p, 'idle', 'Observando em volta'); this.dur = dur; }
  update(dt) { this.t += dt; this.p.anim = 'idle'; this.p.stop(dt); this.p.lookAt = Math.sin(this.ctx.clock.t * 0.7 + this.p.id) * 0.7; return this.t > this.dur ? 'done' : 'run'; }
}

export class WanderTask extends Task {
  constructor(p, far = false) { super(p, 'explore', far ? 'Explorando lugares distantes' : 'Passeando'); this.far = far; }
  update(dt) {
    const p = this.p, s = p.settlement, t = p.traits;
    if (this.ph === 0) {
      const R = this.far ? this.ctx.rng.range(60, 140) : 12 + t.curiosity * 38 + this.ctx.rng.range(0, 12);
      this.spot = freeSpot(this.ctx, this.far ? p.x : s.x, this.far ? p.z : s.z, this.far ? R * 0.6 : 4, R, 16);
      if (!this.spot) return 'fail';
      if (this.far) this.ctx.log({ icon: '🧭', text: `${p.name} sentiu vontade de conhecer o que há além da aldeia`, key: `far${p.id}`, every: 180 });
      this.ph = 1; return 'run';
    }
    const r = this.go(dt, this.spot.x, this.spot.z, 1);
    return r === 'walking' ? 'run' : 'done';
  }
}

// ---------------------------------------------------------------- crescimento
export class TrainTask extends Task {
  constructor(p) { super(p, 'fight', 'Treinando para ficar mais forte', { heavy: true }); }
  update(dt) {
    const p = this.p, s = p.settlement;
    if (this.ph === 0) { this.spot = freeSpot(this.ctx, s.x, s.z, 8, 18, 16); if (!this.spot) return 'fail'; this.dur = this.ctx.rng.range(30, 55); this.ph = 1; return 'run'; }
    if (this.ph === 1) { const r = this.go(dt, this.spot.x, this.spot.z, 1); if (r !== 'walking') { this.ph = 2; this.t = 0; p.activity = 'Treinando com uma pedra'; } return 'run'; }
    this.t += dt; this.work(dt, 'train', null); p.carry = 'stone'; p.faceTo(s.x, s.z);
    p.fitness = clamp(p.fitness + dt / (5 * 720)); gain(p, 'fight', dt * 0.014);
    if (this.t > this.dur) { if (this.ctx.rng.chance(0.4)) p.say('strong', {}, this.ctx.near(p, 8)); return 'done'; }
    return 'run';
  }
}

export class StudyTask extends Task {
  constructor(p) { super(p, 'study', 'Procurando um lugar tranquilo para estudar'); }
  update(dt) {
    const p = this.p, s = p.settlement;
    if (this.ph === 0) { this.spot = freeSpot(this.ctx, s.x, s.z, 6, 15, 16); if (!this.spot) return 'fail'; this.dur = this.ctx.rng.range(40, 80); this.ph = 1; return 'run'; }
    if (this.ph === 1) { const r = this.go(dt, this.spot.x, this.spot.z, 0.9); if (r !== 'walking') { this.ph = 2; this.t = 0; p.pose = 'sit'; p.activity = 'Estudando e observando o mundo'; } return 'run'; }
    this.t += dt; this.work(dt, 'study', null); p.pose = 'sit'; p.lookAt = Math.sin(this.t * 0.4) * 0.4;
    const g = p.genome.genius ? 5 : 1;
    const rate = 0.25 * (0.3 + p.traits.intellect) * (1 + p.skills.study / 60) * (1 + p.knowledge / 150) * g;
    s.research += rate * dt; know(p, dt * 0.02 * g); s.lastStudier = p; s.studyTime = (s.studyTime || 0) + dt;
    gain(p, 'study', dt * 0.012);
    return this.t > this.dur ? 'done' : 'run';
  }
  end() { super.end(); this.p.pose = 'stand'; }
}

export class TeachTask extends Task {
  constructor(p) { super(p, 'teach', 'Reunindo as crianças para ensinar'); }
  update(dt) {
    const p = this.p, s = p.settlement;
    switch (this.ph) {
      case 0: {
        const kids = s.alive.filter((k) => k.age >= 4 && k.age < 14 && !k.inside && k.pose !== 'sleep' && k.pose !== 'fall' && k.needs.food > 0.3 && k.brain.canBeTaught()).sort((a, b) => dist(p, a.x, a.z) - dist(p, b.x, b.z)).slice(0, 3);
        if (!kids.length) return 'fail';
        const pool = ['forage', 'wood', 'build', 'cook', 'fish', 'study', 'care'];
        const best = this.ctx.rng.weighted(pool, (k) => (k === 'study' ? 0.4 : 1) * (4 + p.skills[k]));
        this.cls = { teacher: p, students: kids, skill: best, active: false };
        this.spot = freeSpot(this.ctx, s.x, s.z, 5, 11, 16) || { x: s.x + 6, z: s.z };
        for (const k of kids) k.brain.setTask(new LearnTask(k, this.cls));
        this.ph = 1; this.t = 0; return 'run';
      }
      case 1: {
        this.t += dt; const r = this.go(dt, this.spot.x, this.spot.z, 1);
        if (r !== 'walking') { p.anim = 'idle'; p.stop(dt); }
        const here = this.cls.students.filter((k) => dist(k, this.spot.x, this.spot.z) < 6).length;
        if (this.t > 20 || (r !== 'walking' && here >= this.cls.students.length)) { this.ph = 2; this.t = 0; this.cls.active = true; this.cls.at = this.spot; this.dur = this.ctx.rng.range(45, 75); p.activity = 'Ensinando as crianças'; p.say('teach', {}, this.cls.students); }
        return 'run';
      }
      case 2: {
        this.t += dt; this.work(dt, 'teach', null); p.lookAt = Math.sin(this.t * 0.5) * 0.6;
        const k = 1 + p.knowledge / 80;
        for (const st of this.cls.students) {
          if (dist(st, this.spot.x, this.spot.z) > 9) continue;
          gain(st, this.cls.skill, dt * 0.022 * k); know(st, dt * 0.012 * k);
          bond(p, st, dt * 0.05); st.needs.fun = clamp(st.needs.fun + dt * 0.002);
        }
        gain(p, 'teach', dt * 0.015); know(p, dt * 0.006);
        if (this.ctx.rng.chance(dt * 0.07)) p.say(this.ctx.rng.pick(['teach', 'goodDay', 'learn']), {}, this.cls.students);
        return this.t > this.dur ? 'done' : 'run';
      }
    }
    return 'done';
  }
  end() { super.end(); if (this.cls) { this.cls.active = false; this.cls.over = true; } }
}

export class LearnTask extends Task {
  constructor(p, cls) { super(p, 'learn', 'Indo para a aula'); this.cls = cls; this.canAbort = true; }
  update(dt) {
    const p = this.p, c = this.cls;
    if (c.over) return 'done';
    const t = c.at || { x: c.teacher.x, z: c.teacher.z };
    if (!c.active) {
      const r = this.go(dt, t.x + Math.cos(p.id) * 1.8, t.z + Math.sin(p.id) * 1.8, 1.1);
      if (r !== 'walking') { p.anim = 'idle'; p.stop(dt); p.faceTo(c.teacher.x, c.teacher.z); }
      this.t += dt; return this.t > 60 ? 'done' : 'run';
    }
    p.pose = 'sit'; p.anim = 'idle'; p.stop(dt); p.faceTo(c.teacher.x, c.teacher.z); p.activity = 'Aprendendo com ' + c.teacher.name;
    this.t = 0; return 'run';
  }
  end() { super.end(); this.p.pose = 'stand'; if (this.cls.over) { this.p.feel('joy', 4); this.p.addMemory('📚', `Aprendeu com ${this.cls.teacher.name}`); } }
}

export class FollowTask extends Task {
  constructor(p) { super(p, 'follow', 'Observando os adultos'); }
  update(dt) {
    const p = this.p, s = p.settlement;
    if (this.ph === 0) {
      const kinds = { wood: 'wood', forage: 'forage', build: 'build', cook: 'cook', fish: 'fish', study: 'study', fight: 'fight', teach: 'teach' };
      const ws = s.adults.filter((a) => a.brain.task && kinds[a.brain.task.kind] && !a.inside && dist(p, a.x, a.z) < 60);
      if (!ws.length) return 'fail';
      this.who = this.ctx.rng.pick(ws); this.dur = this.ctx.rng.range(40, 90); this.ph = 1; p.activity = `Acompanhando ${this.who.name}`; return 'run';
    }
    this.t += dt;
    const w = this.who; if (w.dead || w.inside || !w.brain.task) return 'done';
    const behind = { x: w.x - Math.sin(w.yaw) * 2.4, z: w.z - Math.cos(w.yaw) * 2.4 };
    const r = this.go(dt, behind.x, behind.z, 1.05);
    if (r !== 'walking') { p.anim = 'idle'; p.stop(dt); p.faceTo(w.x, w.z); p.lookAt = 0; }
    const kind = w.brain.task.kind;
    if (this.t > 2 && dist(p, w.x, w.z) < 6) { gain(p, kind === 'fight' ? 'fight' : kind, dt * 0.012); bond(p, w, dt * 0.015); know(p, dt * 0.006); }
    return this.t > this.dur ? 'done' : 'run';
  }
}

export class PlayTask extends Task {
  constructor(p) { super(p, 'play', 'Brincando'); this.kick = 0; }
  update(dt) {
    const p = this.p, ctx = this.ctx, s = p.settlement, rng = ctx.rng, b = p.body;
    if (this.ph === 0) {
      const balls = ctx.props.dynamics.filter((d) => d.kind === 'ball' && dist(p, d.body.x, d.body.z) < 45);
      this.ball = balls.length ? rng.pick(balls) : null; this.dur = rng.range(18, 45);
      this.mate = s.alive.filter((k) => k !== p && k.age < 14 && k.pose === 'stand' && dist(p, k.x, k.z) < 30)[0] || null;
      this.ph = 1; this.spot = null; p.activity = this.ball ? 'Brincando com a bola' : 'Correndo e brincando'; return 'run';
    }
    this.t += dt; this.kick -= dt; p.anim = 'play'; p.working = false;
    p.needs.fun = clamp(p.needs.fun + dt * 0.004); p.needs.social = clamp(p.needs.social + dt * 0.001);
    if (this.ball && !this.ctx.props.dynamics.includes(this.ball)) this.ball = null;
    if (this.ball) {
      const bb = this.ball.body, d = Math.hypot(bb.x - b.x, bb.z - b.z);
      this.go(dt, bb.x, bb.z, 1.45);
      if (d < b.radius + this.ball.r + 0.4 && this.kick <= 0) {
        let ang = rng.range(0, TWO_PI);
        const tgt = this.mate && rng.chance(0.7) ? this.mate : null;
        if (tgt) ang = Math.atan2(tgt.z - b.z, tgt.x - b.x);
        const power = (3 + rng.float() * 3.5) * (0.6 + p.phen.strength / 100);
        p.faceTo(bb.x, bb.z); p.mesh.trigger('kick', 0.5);
        bb.vx += Math.cos(ang) * power; bb.vz += Math.sin(ang) * power; bb.vy = 1.5 + rng.float() * 1.5; bb.grounded = false;
        this.kick = 1.1; ctx.bubble(p, '⚽', 1.4); if (rng.chance(0.3)) p.laugh(1.5);
      }
    } else {
      if (!this.spot || dist(p, this.spot.x, this.spot.z) < 1.2) this.spot = freeSpot(ctx, this.mate ? this.mate.x : p.x, this.mate ? this.mate.z : p.z, 2, 9, 8) || { x: p.x + 2, z: p.z };
      this.go(dt, this.spot.x, this.spot.z, 1.5);
      if (rng.chance(dt * 0.1)) p.laugh(1.6);
    }
    return this.t > this.dur ? 'done' : 'run';
  }
}

export class CareTask extends Task {
  constructor(p) { super(p, 'care', 'Cuidando das crianças'); }
  update(dt) {
    const p = this.p, s = p.settlement, ctx = this.ctx;
    if (this.ph === 0) {
      const wards = s.alive.filter((k) => k.age < 7 && k.carer === p && !k.carrier);
      if (!wards.length) return 'fail';
      this.w = wards.sort((a, b) => a.needs.food - b.needs.food)[0]; this.ph = 1; this.t = 0; this.dur = ctx.rng.range(20, 40); return 'run';
    }
    const w = this.w;
    if (w.dead || w.removed) return 'done';
    this.t += dt;
    if (dist(p, w.x, w.z) > 2.2) { this.go(dt, w.x, w.z, 1); return this.t > 80 ? 'done' : 'run'; }
    p.faceTo(w.x, w.z); p.stop(dt); p.working = true; p.anim = 'play'; p.activity = `Cuidando de ${w.name}`;
    if (w.needs.food < 0.55 && s.stock.cooked + s.stock.raw >= 1 && !this.fed) {
      if (s.stock.cooked >= 1) s.stock.cooked -= 1; else s.stock.raw -= 1;
      w.needs.food = clamp(w.needs.food + 0.55); this.fed = true; w.laugh(1.5); p.say('shareFood', {}, [w]);
    }
    w.needs.fun = clamp(w.needs.fun + dt * 0.004); w.needs.social = clamp(w.needs.social + dt * 0.004);
    bond(p, w, dt * 0.04); gain(p, 'care', dt * 0.012);
    return this.t > this.dur ? 'done' : 'run';
  }
}

// ---------------------------------------------------------------- social
const GOSSIP = ['goodDay', 'fireGood', 'foodGood', 'happy', 'joke', 'friend'];
export function pickAct(a, b, ctx) {
  const rng = ctx.rng, h = ctx.clock.hour, w = ctx.env.weather, r = a.rel.get(b.id);
  const opts = [];
  const add = (act, wt, extra) => { if (wt > 0) opts.push({ act, wt, extra }); };
  add('greet', ctx.clock.t - (r?.talk || -1e9) > 400 ? 5 : 0.4);
  if (h < 11) add('morning', 1.5);
  add('goodDay', a.mood > 0.15 ? 1.6 : 0.2); add('badDay', a.mood < -0.2 ? 1.4 : 0);
  add('hungry', a.needs.food < 0.5 ? 2.5 : 0); add('tired', a.needs.energy < 0.4 ? 2 : 0);
  add('joke', 0.4 + a.traits.humor * 2.4); add('happy', a.mood > 0.3 ? 1 : 0); add('sad', a.mood < -0.25 ? 1.5 : 0);
  add('fireGood', a.settlement.fire.lit && dist(a, a.settlement.fire.x, a.settlement.fire.z) < 8 ? 1.2 : 0);
  add('foodGood', a.settlement.stock.cooked > 2 ? 0.8 : 0);
  add('rain', w.rain > 0.3 ? 2 : 0); add('storm', w.rain > 0.8 ? 3 : 0); add('strongWind', w.wind > 0.7 ? 2 : 0);
  add('cold', ctx.clock.season === 3 ? 1.8 : 0); add('snow', ctx.clock.season === 3 && w.rain > 0.3 ? 2 : 0);
  if (r) { add('friend', r.aff > 35 ? 1.4 : 0); add('strong', r.aff > 20 && b.phen.strength > 55 ? 0.8 : 0); add('love', r.love > 50 ? 4 : 0); add('help', r.aff > 45 && b.needs.energy < 0.4 ? 1.2 : 0); }
  add('build', a.settlement.project && !a.settlement.project.done ? 1.2 : 0);
  add('idea', a.traits.intellect > 0.65 ? 0.6 : 0);
  add('workCall', a.settlement.chief === a ? 2.5 : 0);
  return rng.weighted(opts, (o) => o.wt).act;
}
export function pickReply(a, speakerAct, ctx) {
  const rng = ctx.rng;
  const m = { hungry: ['shareFood', 'letsEat', 'yes'], tired: ['rest', 'help'], joke: ['joke', 'joke', 'happy'], greet: ['greet', 'morning'], love: ['love', 'happy', 'thanks'], friend: ['thanks', 'friend'], storm: ['scared', 'careful'], rain: ['rain', 'goodDay'], badDay: ['help', 'friend'], sad: ['help', 'friend'], build: ['yes', 'help'], workCall: ['yes', 'rest'], help: ['thanks'], strong: ['thanks', 'joke'], shareFood: ['thanks'] };
  return rng.pick(m[speakerAct] || ['yes', 'goodDay', 'happy', 'joke']);
}

export class Conversation {
  constructor(a, b, ctx) { this.a = a; this.b = b; this.turns = ctx.rng.int(3, 6); this.i = 0; this.timer = 1.0; this.done = false; this.started = false; this.lastAct = null; }
}

export class ChatTask extends Task {
  constructor(p, partner, convo, lead) { super(p, 'chat', `Conversando com ${partner.name}`, { social: true }); this.partner = partner; this.c = convo; this.lead = lead; p.brain.chatting = true; }
  end() { super.end(); this.p.brain.chatting = false; this.c.done = true; }
  update(dt) {
    const p = this.p, q = this.partner, c = this.c, ctx = this.ctx;
    if (c.done || q.dead || q.removed) return 'done';
    const d = dist(p, q.x, q.z);
    if (!c.started) {
      if (this.lead) {
        if (d > 2.4 && p.pose !== 'sit') { const r = this.go(dt, q.x, q.z, 1.05); if (r === 'stuck') { c.done = true; return 'done'; } this.t += dt; if (this.t > 25) { c.done = true; return 'done'; } return 'run'; }
        c.started = true;
      } else { p.stop(dt); p.faceTo(q.x, q.z); p.anim = 'idle'; this.t += dt; if (this.t > 30) return 'done'; return 'run'; }
    }
    p.stop(dt); p.faceTo(q.x, q.z);
    if (this.lead) {
      c.timer -= dt;
      if (c.timer <= 0) {
        const speaker = c.i % 2 === 0 ? p : q, listener = speaker === p ? q : p;
        const act = c.i === 0 ? pickAct(speaker, listener, ctx) : pickReply(speaker, c.lastAct, ctx);
        const u = speaker.say(act, { name: listener.name }, [listener]);
        c.lastAct = act; c.speaker = speaker; c.i++; c.timer = 3.2;
        speaker.talkT = 2.8;
        if (act === 'joke' || (act === 'happy' && ctx.rng.chance(0.3))) { speaker.laugh(2.4); listener.laugh(2.4); }
        if (act === 'love') { bond(speaker, listener, 2, { love: 3 }); speaker.feel('love', 5); listener.feel('joy', 5); }
        if (act === 'sad' || act === 'badDay') listener.feel('sad', 3);
        if (u) ctx.life.afterTalk(speaker, listener, act);
        if (c.i >= c.turns) { c.done = true; ctx.life.endChat(p, q); }
      }
    }
    const talking = c.speaker === p && p.talkT > 0;
    p.anim = talking ? 'talk' : 'idle'; p.emotion = talking && p.emotion === 'neutral' ? 'neutral' : p.emotion;
    p.needs.social = clamp(p.needs.social + dt * 0.012);
    return 'run';
  }
}

export class FiresideTask extends Task {
  constructor(p) { super(p, 'fireside', 'Indo para a fogueira', { social: true }); }
  update(dt) {
    const p = this.p, s = p.settlement, ctx = this.ctx, f = s.fire;
    if (this.ph === 0) { this.spot = freeSpot(ctx, f.x, f.z, 2.6, 4.6, 20, p.homeAngle + ctx.rng.gauss(0, 1.2)) || { x: f.x + 3.2, z: f.z }; this.ph = 1; this.t = 0; return 'run'; }
    if (this.ph === 1) {
      this.t += dt; const r = this.go(dt, this.spot.x, this.spot.z, 1);
      if (r !== 'walking' || dist(p, this.spot.x, this.spot.z) < 1.6 || this.t > 35) { this.ph = 2; this.t = 0; this.next = ctx.rng.range(3, 9); p.pose = 'sit'; p.activity = 'Sentado junto ao fogo'; }
      return 'run';
    }
    this.t += dt; p.pose = 'sit'; p.stop(dt); p.needs.social = clamp(p.needs.social + dt * 0.0015); p.needs.fun = clamp(p.needs.fun + dt * 0.001);
    if (!p.brain.chatting) { p.faceTo(f.x, f.z); p.anim = 'idle'; p.lookAt = 0; }
    this.next -= dt;
    if (this.next <= 0 && !p.brain.chatting) {
      this.next = ctx.rng.range(6, 16) * (1.5 - p.traits.sociability);
      p.brain.startChat(true);
    }
    return 'run';
  }
  end() { super.end(); this.p.pose = 'stand'; }
}

// ---------------------------------------------------------------- vínculos e conflito
export class ConfrontTask extends Task {
  constructor(p, target) { super(p, 'confront', `Cobrando ${target.name}`, { social: true }); this.q = target; this.canAbort = false; }
  update(dt) {
    const p = this.p, q = this.q, ctx = this.ctx, rng = ctx.rng;
    if (q.dead || q.removed || q.inside) return 'done';
    if (this.ph === 0) {
      const r = this.go(dt, q.x, q.z, 1.2); this.t += dt;
      if (dist(p, q.x, q.z) < 2.2) { this.ph = 1; this.t = 0; q.brain.setTask(new ReactTask(q, p)); p.feel('anger', 8); }
      else if (r === 'stuck' || this.t > 40) return 'done';
      return 'run';
    }
    p.stop(dt); p.faceTo(q.x, q.z); this.t += dt;
    if (this.ph === 1) {
      p.anim = 'angry';
      if (this.t > 0.8) {
        p.say(rng.chance(0.55) ? 'complain' : 'lazy', { name: q.name }, [q]); p.talkT = 3; p.anim = 'talk';
        this.ph = 2; this.t = 0;
        ctx.life.confrontBegin(p, q);
      }
      return 'run';
    }
    if (this.ph === 2) {
      p.anim = 'talk';
      if (this.t > 3.4) {
        this.out = ctx.life.confrontResolve(p, q); this.ph = 3; this.t = 0;
        q.talkT = 2.8;
      }
      return 'run';
    }
    if (this.ph === 3) { p.anim = this.out === 'shame' ? 'idle' : 'angry'; if (this.t > 3.5) return 'done'; return 'run'; }
    return 'done';
  }
}

export class ReactTask extends Task {
  constructor(p, from) { super(p, 'react', `Ouvindo ${from.name}`, { social: true }); this.from = from; this.canAbort = false; }
  update(dt) {
    const p = this.p; this.t += dt; p.stop(dt); p.faceTo(this.from.x, this.from.z);
    p.anim = p.emotion === 'anger' ? 'angry' : p.talking ? 'talk' : 'idle';
    return this.t > 9 ? 'done' : 'run';
  }
}

export class GiftTask extends Task {
  constructor(p, target) { super(p, 'gift', `Levando uma flor para ${target.name}`, { social: true }); this.q = target; }
  update(dt) {
    const p = this.p, q = this.q, ctx = this.ctx;
    if (q.dead || q.removed || q.inside) return 'done';
    p.held = 'flower';
    if (this.ph === 0) { const r = this.go(dt, q.x, q.z, 1.1); this.t += dt; if (dist(p, q.x, q.z) < 1.8) { this.ph = 1; this.t = 0; } else if (r === 'stuck' || this.t > 45) return 'done'; return 'run'; }
    p.stop(dt); p.faceTo(q.x, q.z); q.stop(dt); this.t += dt; p.anim = 'idle';
    if (this.t > 1.2 && !this.said) { this.said = true; p.say('love', {}, [q]); p.talkT = 2.5; p.feel('love', 6); q.feel('joy', 6); bond(p, q, 6, { love: 7 }); bump(q, p, 0, { love: 3 }); ctx.bubble(q, '💞', 2.5); q.talkT = 0; }
    if (this.t > 4.5) { p.addMemory('🌸', `Deu uma flor a ${q.name}`); q.addMemory('🌸', `Ganhou uma flor de ${p.name}`); return 'done'; }
    return 'run';
  }
}

export class MournTask extends Task {
  constructor(p, corpse) { super(p, 'mourn', `Velando ${corpse.name}`, { social: true }); this.c = corpse; }
  update(dt) {
    const p = this.p, c = this.c, ctx = this.ctx;
    if (c.removed) return 'done';
    if (this.ph === 0) { const r = this.go(dt, c.x + 0.9, c.z + 0.9, 0.9); if (dist(p, c.x, c.z) < 2.2 || r === 'stuck') { this.ph = 1; this.t = 0; this.dur = ctx.rng.range(30, 50); p.feel('sad', this.dur); } return 'run'; }
    this.t += dt; p.stop(dt); p.faceTo(c.x, c.z); p.anim = ctx.rng.chance(0.5) && p.traits.empathy > 0.5 ? 'cry' : 'mourn';
    if (ctx.rng.chance(dt * 0.1)) p.say(ctx.rng.pick(['mourn', 'cry', 'sad']), {}, []);
    return this.t > this.dur ? 'done' : 'run';
  }
  end() { super.end(); if (this.ph === 1) this.ctx.life.afterMourning(this.p, this.c); }
}

export class WeddingTask extends Task {
  constructor(p, partner) { super(p, 'wedding', `Celebrando a união com ${partner.name}`, { social: true }); this.q = partner; this.canAbort = false; }
  update(dt) {
    const p = this.p, q = this.q, f = p.settlement.fire;
    if (q.dead) return 'done';
    const ang = p.id < q.id ? 0.25 : -0.25 + Math.PI, wx = f.x + Math.cos(ang) * 3.0, wz = f.z + Math.sin(ang) * 3.0;
    if (this.ph === 0) { const r = this.go(dt, wx, wz, 1); this.t += dt; if (r !== 'walking' || this.t > 60) { this.ph = 1; this.t = 0; } return 'run'; }
    p.stop(dt); p.faceTo(q.x, q.z); this.t += dt; p.anim = this.t > 3 ? 'celebrate' : 'hug'; p.feel('love', 6);
    if (this.t > 11) return 'done';
    return 'run';
  }
}

export class CelebrateTask extends Task {
  constructor(p, at, dur = 9) { super(p, 'celebrate', 'Comemorando'); this.at = at; this.dur = dur; this.social = true; }
  update(dt) {
    const p = this.p; this.t += dt;
    if (dist(p, this.at.x, this.at.z) > 4) { this.go(dt, this.at.x + this.ctx.rng.range(-3, 3), this.at.z + this.ctx.rng.range(-3, 3), 1.1); return this.t > 30 ? 'done' : 'run'; }
    p.stop(dt); p.anim = 'celebrate'; p.feel('joy', 3); p.faceTo(this.at.x, this.at.z);
    return this.t > this.dur ? 'done' : 'run';
  }
}

export class LaborTask extends Task {
  constructor(p) { super(p, 'labor', 'Dando à luz'); this.canAbort = false; }
  update(dt) {
    const p = this.p, s = p.settlement, hut = p.hut && p.hut.done ? p.hut : null;
    const tx = hut ? hut.door_pos.x : s.x + 3, tz = hut ? hut.door_pos.z : s.z + 3;
    if (this.ph === 0) { const r = this.go(dt, tx, tz, 0.8); this.t += dt; if (r !== 'walking' || this.t > 50) { this.ph = 1; this.t = 0; p.pose = 'sit'; p.feel('sad', 30); p.ctx.bubble(p, '😣', 3); } return 'run'; }
    p.stop(dt); this.t += dt; p.anim = 'cry'; p.pose = 'sit';
    if (this.t > 26) { this.ctx.life.giveBirth(p); return 'done'; }
    return 'run';
  }
  end() { super.end(); this.p.pose = 'stand'; }
}

export class FleeTask extends Task {
  constructor(p, x, z, secs) { super(p, 'flee', 'Fugindo assustado'); this.x = x; this.z = z; this.secs = secs; this.canAbort = false; }
  update(dt) {
    const p = this.p, b = p.body; this.t += dt;
    const dx = b.x - this.x, dz = b.z - this.z, d = Math.hypot(dx, dz) || 1;
    p.pose = 'stand'; p.anim = 'idle'; p.feel('fear', 2);
    this.go(dt, b.x + (dx / d) * 10, b.z + (dz / d) * 10, 1.7);
    return this.t > this.secs ? 'done' : 'run';
  }
}

export function near(ctx, p, r) { return ctx.people.filter((o) => o !== p && !o.dead && !o.inside && Math.hypot(o.x - p.x, o.z - p.z) < r); }
export { kinship, rel };
