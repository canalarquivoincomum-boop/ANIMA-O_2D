import { clamp } from '../core/rng.js';
import { Body } from '../physics/physics.js';
import { gene } from './genome.js';
import { phenotype, makeLook } from './phenotype.js';
import { PersonMesh } from './personMesh.js';
import { Brain } from './brain.js';
import { SKILLS, roleOf } from './skills.js';

let NEXT_ID = 1;
const TRAITS = ['laziness', 'temper', 'empathy', 'ambition', 'curiosity', 'sociability', 'humor', 'courage', 'intellect', 'wanderlust'];

export class Person {
  constructor(ctx, o) {
    this.id = NEXT_ID++;
    this.ctx = ctx;
    this.name = o.name; this.surname = o.surname || ''; this.meaning = o.meaning || '';
    this.genome = o.genome; this.sex = o.genome.sex;
    this.birthT = o.birthT;
    this.parents = o.parents || []; this.partner = null; this.children = [];
    this.look = o.look || makeLook(this.genome, ctx.rng);
    this.frail = !!o.frail; this.defects = o.defects || [];
    // Temperamento nasce da genética + acaso do desenvolvimento. A vida molda depois.
    this.traits = {};
    for (const t of TRAITS) this.traits[t] = clamp(gene(this.genome, t) + ctx.rng.gauss(0, 0.07));
    this.orientation = ctx.rng.chance(0.9) ? 'het' : ctx.rng.chance(0.6) ? 'same' : 'bi';

    // estado de vida
    this.needs = { food: clamp(0.65 + ctx.rng.gauss(0, 0.12)), energy: clamp(0.8 + ctx.rng.gauss(0, 0.1)), social: clamp(0.6 + ctx.rng.gauss(0, 0.15)), fun: clamp(0.6 + ctx.rng.gauss(0, 0.15)) };
    this.health = 1; this.mood = clamp(0.1 + ctx.rng.gauss(0, 0.25), -1, 1);
    this.fitness = clamp(0.2 + gene(this.genome, 'vigor') * 0.35 + ctx.rng.range(0, 0.15));
    this.skills = {}; this.practice = {}; this.workLog = {};
    for (const k in SKILLS) { this.skills[k] = 0; this.practice[k] = 0; }
    this.knowledge = 0;
    this.rel = new Map(); this.memory = []; this.lex = new Map(); this.resent = new Map(); this.guilt = 0;
    this.household = null; this.settlement = o.settlement || null; this.inside = null; this.carer = null;
    this.pregnant = null; this.belly = 0; this.grief = 0; this.carrier = null;
    this.milestone16 = this.age >= 16; this.milestoneElder = this.age >= 62; this.dead = false; this.removed = false; this.lastBirth = -1e9;
    this.homeAngle = o.homeAngle ?? ctx.rng.range(0, Math.PI * 2);

    // apresentação
    this.yaw = ctx.rng.range(0, Math.PI * 2);
    this.pose = 'stand'; this.anim = 'idle'; this.activity = 'Parado'; this.emotion = 'neutral'; this.emotionT = 0;
    this.talking = false; this.talkT = 0; this.laughT = 0; this.stunT = 0; this.lookAt = 0; this.carry = null; this.held = null; this.manual = false;
    this.stuck = 0; this.working = false; this.facing = null;

    this.phenAge = this.age;
    this.phen = phenotype(this.genome, this.age, { fitness: this.fitness, frail: this.frail });
    const T = ctx.terrain;
    this.body = new Body({
      kind: 'person', x: o.x, z: o.z, radius: this.phen.radius, height: this.phen.heightM, mass: this.phen.mass,
      restitution: 0.05, owner: this,
      constrain: (x, z) => T.inBounds(x, z, 3) && T.slopeAt(x, z) < 0.85 && T.depthAt(x, z) < 1.05,
    });
    ctx.physics.add(this.body);
    this.mesh = new PersonMesh(this.phen, this.look, this.era, { belly: this.belly });
    ctx.scene.add(this.mesh.root);
    this.brain = new Brain(this);
    this.syncMesh(0, 1);
  }

  get age() { return this.ctx.clock.ageOf(this.birthT); }
  get fullName() { return this.surname ? `${this.name} ${this.surname}` : this.name; }
  get x() { return this.body.x; }
  get z() { return this.body.z; }
  get role() { return roleOf(this); }
  get isAdult() { return this.age >= 16; }
  get hut() { return this.household?.hut || null; }
  get era() { return this.settlement ? this.settlement.era : this.ctx.era; }
  faceEmotion() {
    if (this.dead) return 'neutral';
    if (this.emotion !== 'neutral') return this.emotion;
    return this.mood > 0.55 ? 'joy' : this.mood < -0.45 ? 'sad' : 'neutral';
  }

  refresh() {
    this.phenAge = this.age;
    this.phen = phenotype(this.genome, this.phenAge, { fitness: this.fitness, frail: this.frail });
    this.body.radius = this.phen.radius; this.body.height = this.phen.heightM;
    this.body.mass = this.phen.mass; this.body.invMass = 1 / this.phen.mass;
    this.ctx.scene.remove(this.mesh.root);
    this.mesh.dispose();
    this.mesh = new PersonMesh(this.phen, this.look, this.era, { belly: this.belly });
    this.mesh.root.visible = !this.inside;
    this.ctx.scene.add(this.mesh.root);
    this.syncMesh(0, 1);
  }

  addMemory(icon, text) {
    this.memory.unshift({ stamp: this.ctx.clock.stamp(), icon, text });
    if (this.memory.length > 16) this.memory.pop();
  }
  feel(e, dur = 6) { this.emotion = e; this.emotionT = dur; }
  stun(seconds, reason) {
    if (this.stunT > 0 || this.dead) return;
    this.stunT = seconds; this.mood = clamp(this.mood - 0.12, -1, 1);
    this.ctx.bubble(this, '😵', 2.2);
    if (reason) this.ctx.log({ icon: '💥', text: `${this.name} ${reason}`, key: `stun${this.id}`, every: 20 });
  }
  laugh(seconds = 2.2) { this.laughT = Math.max(this.laughT, seconds); this.mood = clamp(this.mood + 0.06, -1, 1); this.needs.fun = clamp(this.needs.fun + 0.12); }
  say(act, params, hearers) { return this.ctx.speak(this, act, params, hearers); }

  // ---------- movimento ----------
  steer(dt, tx, tz, speedMul = 1) {
    const b = this.body, ctx = this.ctx, T = ctx.terrain;
    let dx = tx - b.x, dz = tz - b.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.5) return 'arrived';
    dx /= d; dz /= d;
    let ax = 0, az = 0;
    const rep = (o, w) => {
      if (o === b || o.ghost || o.kind === 'bush' && false) return;
      const ox = b.x - o.x, oz = b.z - o.z, od = Math.hypot(ox, oz) || 1e-3;
      const range = o.radius + b.radius + 0.7;
      if (od < range) { const f = ((range - od) / range) * w; ax += (ox / od) * f; az += (oz / od) * f; }
    };
    ctx.physics.staticHash.forNear(b.x, b.z, (o) => { if (o.owner !== this.targetObj) rep(o, 2.2); });
    ctx.physics.dynHash.forNear(b.x, b.z, (o) => rep(o, 0.9));
    let vx = dx + ax, vz = dz + az;
    const vl = Math.hypot(vx, vz) || 1; vx /= vl; vz /= vl;
    const slope = T.slopeAt(b.x, b.z);
    let sp = this.phen.walkSpeed * speedMul * (1 - 0.5 * clamp(slope / 0.8)) * (this.carry === 'log' ? 0.8 : 1) * (0.6 + 0.4 * this.needs.energy);
    if (b.inWater) sp *= 0.55;
    sp *= d < 1.3 ? 0.55 + d * 0.3 : 1;
    const k = Math.min(1, dt * 7);
    b.vx += (vx * sp - b.vx) * k; b.vz += (vz * sp - b.vz) * k;
    if (Math.hypot(b.vx, b.vz) > 0.1) this.yaw = Math.atan2(b.vx, b.vz);
    ctx.terrain.walk(b.x, b.z, dt);
    if (b.speed < sp * 0.25) this.stuck += dt; else this.stuck = Math.max(0, this.stuck - dt * 2);
    return this.stuck > 2.6 ? 'stuck' : 'walking';
  }
  stop(dt) { const b = this.body, k = Math.min(1, dt * 8); b.vx -= b.vx * k; b.vz -= b.vz * k; }
  faceTo(x, z) { this.yaw = Math.atan2(x - this.body.x, z - this.body.z); }

  // ---------- apresentação ----------
  syncMesh(dt, alpha = 1) {
    const b = this.body, m = this.mesh;
    if (this.carrier) return; // bebê no colo: posição vem de quem carrega
    const ix = b.px + (b.x - b.px) * alpha, iz = b.pz + (b.z - b.pz) * alpha;
    m.root.position.set(ix, b.y - (b.inWater ? Math.min(0.5, (this.ctx.terrain.waterLevel - b.y) * 0.35) : 0), iz);
    let d = this.yaw - m.root.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    m.root.rotation.y += d * Math.min(1, dt * 8);
    m.setHeld(this.held); m.setCarry(this.carry);
    m.update(dt, { speed: this.dead ? 0 : b.speed, pose: this.pose, anim: this.anim, emotion: this.faceEmotion(), talking: this.talking, carry: this.carry, laugh: this.laughT > 0 ? Math.min(1, this.laughT) : 0, look: this.lookAt });
  }
  // bebê no colo
  syncCarried(dt) {
    const c = this.carrier; if (!c) return;
    const m = this.mesh, cr = c.mesh.root;
    const f = c.phen.heightM * 0.1;
    m.root.position.set(cr.position.x + Math.sin(cr.rotation.y) * 0.2, cr.position.y + c.phen.heightM * 0.62, cr.position.z + Math.cos(cr.rotation.y) * 0.2);
    m.root.rotation.y = cr.rotation.y + Math.PI; m.update(dt, { speed: 0, pose: 'stand', anim: 'idle', emotion: 'neutral', laugh: 0 }); void f;
  }

  update(dt) {
    if (this.dead) { this.laughT = 0; return; }
    this.laughT = Math.max(0, this.laughT - dt);
    this.stunT = Math.max(0, this.stunT - dt);
    this.talkT = Math.max(0, this.talkT - dt); this.talking = this.talkT > 0;
    if (this.emotionT > 0) { this.emotionT -= dt; if (this.emotionT <= 0) this.emotion = 'neutral'; }
    this.guilt = Math.max(0, this.guilt - dt / 600);

    // necessidades
    const N = this.needs, D = 720, sleeping = this.pose === 'sleep';
    const exert = this.working ? 1.35 : 1;
    N.food = clamp(N.food - (dt / (0.8 * D)) * (sleeping ? 0.45 : 1) * exert * (this.age < 8 ? 1.2 : 1));
    N.energy = clamp(N.energy + (sleeping ? dt / (0.34 * D) : -dt / (1.35 * D) * exert));
    N.social = clamp(N.social - dt / (1.2 * D) * (sleeping ? 0.3 : 1));
    N.fun = clamp(N.fun - dt / (1.7 * D) * (sleeping ? 0.3 : 1));
    // saúde e humor
    if (N.food < 0.03) this.health -= dt / (2.2 * D);
    else if (N.food > 0.35 && this.health < 1) this.health = Math.min(1, this.health + dt / (3 * D));
    const target = 0.35 * (N.food - 0.5) + 0.2 * (N.energy - 0.4) + 0.12 * (N.social - 0.4) + 0.1 * (N.fun - 0.4) + 0.05 * (this.household?.hut ? 1 : 0) + 0.08 * Math.sign(this.health - 0.7);
    this.mood += (target - this.mood) * Math.min(1, dt * 0.05);
    this.mood = clamp(this.mood, -1, 1);
    if (this.grief > 0) { this.mood -= this.grief * dt * 0.02; this.grief = Math.max(0, this.grief - dt / (2.5 * D)); }
    // condicionamento: trabalhar/treinar fortalece; ficar parado enfraquece devagar
    const floor = 0.1 + 0.22 * gene(this.genome, 'vigor');
    if (this.fitness > floor) this.fitness = Math.max(floor, this.fitness - dt / (70 * D) * (this.age > 16 ? 1 : 0));
    if (this.working && this.age > 10) this.fitness = clamp(this.fitness + dt / (14 * D));

    if (!this.manual) this.brain.update(dt, this.ctx);
    if (Math.abs(this.age - this.phenAge) > 0.4) this.refresh();
  }

  dispose() {
    this.ctx.scene.remove(this.mesh.root);
    this.mesh.dispose();
    this.ctx.physics.remove(this.body);
  }

  moodEmoji() {
    if (this.dead) return '🕯️';
    const m = this.mood;
    return m > 0.5 ? '😄' : m > 0.18 ? '🙂' : m > -0.15 ? '😐' : m > -0.5 ? '🙁' : '😠';
  }
}
