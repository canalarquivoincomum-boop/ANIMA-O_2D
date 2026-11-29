import * as THREE from 'three';
import { Body } from '../physics/physics.js';
import { clamp, smooth } from '../core/rng.js';

let HID = 1;
// Domicílio: quem dorme sob o mesmo teto (casal + filhos, ou uma pessoa só).
export class Household {
  constructor(settlement) { this.id = HID++; this.members = new Set(); this.hut = null; this.settlement = settlement; }
  get alive() { return [...this.members].filter((p) => !p.dead); }
}

const mat = (c, r = 0.9, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
const M = {
  wood: mat(0x7a5535), thatch: mat(0xb89a52, 1, { side: THREE.DoubleSide }), wall: mat(0x8d6a45, 1, { side: THREE.DoubleSide }), dirt: mat(0x6b5339, 1),
  dark: mat(0x20150e), glow: new THREE.MeshStandardMaterial({ color: 0xffb35a, emissive: 0xff9a3a, emissiveIntensity: 0, roughness: 1 }),
  basket: mat(0xa9803f), stone: mat(0x7d7a74),
};

// Cabana: cresce visivelmente conforme os construtores trabalham (estacas -> paredes -> teto).
export class Hut {
  constructor(game, settlement, x, z, yaw) {
    this.game = game; this.s = settlement; this.x = x; this.z = z; this.yaw = yaw;
    this.progress = 0; this.materials = 0; this.needed = 10; this.household = null; this.done = false; this.lit = 0;
    const T = game.terrain; const y = T.heightAt(x, z);
    this.group = new THREE.Group(); this.group.position.set(x, y, z); this.group.rotation.y = yaw;
    const floor = new THREE.Mesh(new THREE.CircleGeometry(2.1, 20).rotateX(-Math.PI / 2), M.dirt); floor.position.y = 0.04; floor.receiveShadow = true; this.group.add(floor);
    this.posts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.0, 6), M.wood);
      p.position.set(Math.cos(a) * 1.85, 1.0, Math.sin(a) * 1.85); p.castShadow = true; p.scale.y = 0.001; this.group.add(p); this.posts.push(p);
    }
    this.wall = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.0, 1.6, 16, 1, true), M.wall);
    this.wall.position.y = 0; this.wall.castShadow = true; this.wall.receiveShadow = true; this.wall.visible = false; this.group.add(this.wall);
    this.roof = new THREE.Mesh(new THREE.ConeGeometry(2.75, 1.9, 16, 1, true), M.thatch);
    this.roof.castShadow = true; this.roof.visible = false; this.group.add(this.roof);
    this.door = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.12), M.dark); this.door.position.set(0, 0.62, 1.93); this.door.visible = false; this.group.add(this.door);
    this.window = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.35), M.glow.clone()); this.window.position.set(0.95, 1.0, 1.7); this.window.rotation.y = 0.5; this.window.visible = false; this.group.add(this.window);
    game.scene.add(this.group);
    this.body = new Body({ kind: 'hut', x, z, radius: 2.15, height: 2.2, mass: 1e6, isStatic: true, owner: this });
    game.physics.add(this.body);
    this.setProgress(0);
  }
  get door_pos() { return { x: this.x + Math.sin(this.yaw) * 2.8, z: this.z + Math.cos(this.yaw) * 2.8 }; }
  setProgress(p) {
    this.progress = clamp(p);
    const k = this.progress;
    this.posts.forEach((m, i) => { m.scale.y = Math.max(0.001, smooth(0.0 + i * 0.018, 0.2 + i * 0.018, k)); m.position.y = m.scale.y; });
    const w = smooth(0.18, 0.62, k);
    this.wall.visible = w > 0.02; this.wall.scale.y = Math.max(0.01, w); this.wall.position.y = 0.8 * w;
    const r = smooth(0.6, 1.0, k);
    this.roof.visible = r > 0.02; this.roof.scale.set(r, r, r); this.roof.position.y = 1.6 + 0.95 * r;
    this.door.visible = k > 0.7; this.door.position.y = 0.62; this.window.visible = k > 0.8;
    if (k >= 1 && !this.done) this.done = true;
  }
  setLit(v) { this.lit += (v - this.lit) * 0.1; this.window.material.emissiveIntensity = this.lit * 2.2; }
  dispose() { this.game.scene.remove(this.group); this.game.physics.remove(this.body); }
}

// Assentamento: fogueira, estoque, cabanas, domicílios, líder e pesquisa.
export class Settlement {
  constructor(game, name, fire) {
    this.game = game; this.name = name; this.fire = fire; this.x = fire.x; this.z = fire.z;
    this.stock = { wood: 6, raw: 5, cooked: 3 };
    this.huts = []; this.households = []; this.members = [];
    this.chief = null; this.chiefSince = -1e9; this.nextElection = 0;
    this.research = 0; this.techs = { weave: false, dye: false };
    this.demand = { food: 0, wood: 0, cook: 0, fire: 0, build: 0, care: 0, teach: 0, study: 0.3, train: 0.2 };
    this.angle = game.rng.range(0, Math.PI * 2);
    this.hasShore = !!game.terrain.findShore(this.x, this.z, 170, game.rng);
    this.project = null; this.t = 0; this.lastPlan = -1e9;
    this.buildPiles();
  }

  buildPiles() {
    const g = this.game, fx = this.x + Math.cos(this.angle) * 4.2, fz = this.z + Math.sin(this.angle) * 4.2;
    this.pileX = fx; this.pileZ = fz;
    this.group = new THREE.Group(); this.group.position.set(fx, g.terrain.heightAt(fx, fz), fz); g.scene.add(this.group);
    this.logs = [];
    const lg = new THREE.CylinderGeometry(0.1, 0.1, 1.1, 8).rotateZ(Math.PI / 2);
    for (let i = 0; i < 16; i++) {
      const row = i < 6 ? 0 : i < 11 ? 1 : i < 14 ? 2 : 3, idx = i < 6 ? i : i < 11 ? i - 6 : i < 14 ? i - 11 : i - 14;
      const m = new THREE.Mesh(lg, M.wood); const n = [6, 5, 3, 2][row];
      m.position.set((idx - (n - 1) / 2) * 0.22, 0.1 + row * 0.18, 0); m.castShadow = true; m.visible = false; this.group.add(m); this.logs.push(m);
    }
    this.baskets = [];
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Group();
      b.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.24, 12), M.basket));
      for (let k = 0; k < 6; k++) { const bb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshStandardMaterial({ color: k % 2 ? 0xc0314a : 0x7a2c8f })); bb.position.set(Math.cos(k * 1.3) * 0.12, 0.14, Math.sin(k * 1.3) * 0.12); b.add(bb); }
      b.position.set(1.5 + (i % 2) * 0.55, 0.12, -0.2 + Math.floor(i / 2) * 0.55); b.visible = false; this.group.add(b); this.baskets.push(b);
    }
    const pot = new THREE.Group();
    pot.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), M.dark)); pot.position.set(-1.4, 0.3, 0.5); this.group.add(pot); this.pot = pot;
  }

  updatePiles() {
    const s = this.stock;
    this.logs.forEach((m, i) => (m.visible = i < Math.ceil(s.wood / 1.5)));
    this.baskets.forEach((b, i) => (b.visible = i < Math.ceil(s.raw / 4)));
    this.pot.visible = s.cooked >= 0.5;
  }

  get era() { return (this.techs.weave ? 1 : 0) + (this.techs.dye ? 1 : 0); }
  get adults() { return this.members.filter((p) => !p.dead && p.age >= 14); }
  get alive() { return this.members.filter((p) => !p.dead); }

  // Quanto a aldeia precisa de cada tipo de trabalho agora (0..1).
  computeDemand(now) {
    const al = this.alive, n = Math.max(1, al.length), s = this.stock, d = this.demand;
    const season = this.game.clock.season, prep = [1, 1.1, 1.35, 1.6][season];
    const foodTarget = n * 4.5 * prep, foodHave = s.raw * 0.6 + s.cooked;
    d.food = Math.max(clamp(1 - foodHave / foodTarget), foodHave < foodTarget * 1.5 ? 0.24 : 0);
    const unhoused = this.households.filter((h) => !h.hut && h.alive.length).length;
    const woodTarget = (12 + n * 1.5 + (unhoused ? 10 : 0)) * prep;
    d.wood = Math.max(clamp(1 - s.wood / woodTarget), s.wood < woodTarget * 1.4 ? 0.22 : 0);
    d.cook = s.raw >= 1 && s.cooked < foodTarget * 0.65 ? clamp(s.raw / (n * 0.7)) * 0.9 : 0;
    d.fire = this.fire.fuel < 5 ? clamp(1 - this.fire.fuel / 5) : 0;
    d.build = this.project && !this.project.done ? (s.wood >= 2 || this.project.materials > this.project.progress * this.project.needed + 1 ? 0.9 : 0.3) : 0;
    const kids = al.filter((p) => p.age < 6);
    d.care = kids.length ? clamp(0.3 + kids.length * 0.2) : 0;
    d.teach = al.some((p) => p.age >= 4 && p.age < 14) ? 0.55 : 0;
    d.study = 0.3 + clamp(al.length / 40) * 0.15;
    d.train = 0.3;
  }

  // Planeja uma nova cabana para um domicílio sem casa, se houver madeira.
  planHut(now) {
    if (this.project && !this.project.done) return;
    const needy = this.households.find((h) => !h.hut && h.alive.length);
    if (!needy || this.stock.wood < 4 || now - this.lastPlan < 90) return;
    const g = this.game, T = g.terrain, rng = g.rng;
    for (let i = 0; i < 40; i++) {
      const a = rng.range(0, Math.PI * 2), r = rng.range(9, 24 + this.huts.length * 1.5);
      const x = this.x + Math.cos(a) * r, z = this.z + Math.sin(a) * r;
      if (!T.inBounds(x, z, 10) || T.slopeAt(x, z) > 0.2 || T.depthAt(x, z) > -0.6) continue;
      if (Math.hypot(x - this.pileX, z - this.pileZ) < 5) continue;
      let ok = true;
      g.physics.query(x, z, 4.2, () => { ok = false; });
      for (const h of this.huts) if (Math.hypot(h.x - x, h.z - z) < 7.5) ok = false;
      for (const o of g.settlements) if (o !== this) for (const h of o.huts) if (Math.hypot(h.x - x, h.z - z) < 8) ok = false;
      if (!ok) continue;
      const yaw = Math.atan2(this.x - x, this.z - z);
      const hut = new Hut(g, this, x, z, yaw);
      hut.household = needy; needy.hut = hut;
      this.huts.push(hut); this.project = hut; this.lastPlan = now;
      g.log({ icon: '🏗️', text: `${this.name}: uma nova cabana começa a ser levantada` });
      return;
    }
  }

  update(dt, now) {
    this.t += dt;
    this.fire.update2(dt, this);
    this.timer = (this.timer || 0) - dt;
    if (this.timer > 0) return;
    this.timer = 3;
    this.members = this.members.filter((p) => !p.removed);
    this.computeDemand(now);
    this.planHut(now);
    if (this.project?.done) this.project = null;
    this.updatePiles();
    const night = this.game.clock.hour > 19.5 || this.game.clock.hour < 6;
    for (const h of this.huts) {
      const inside = h.household ? h.household.alive.filter((p) => p.inside === h).length : 0;
      h.setLit(h.done && night && inside > 0 ? 1 : 0);
    }
  }
}
