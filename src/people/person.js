import * as THREE from 'three';
import { clamp } from '../core/rng.js';
import { Body } from '../physics/physics.js';
import { gene } from './genome.js';
import { phenotype, makeLook } from './phenotype.js';
import { PersonMesh } from './personMesh.js';
import { Brain } from './brain.js';

let NEXT_ID = 1;
const TRAITS = ['laziness', 'temper', 'empathy', 'ambition', 'curiosity', 'sociability', 'humor', 'courage', 'intellect', 'wanderlust'];

export class Person {
  constructor(ctx, o) {
    this.id = NEXT_ID++;
    this.ctx = ctx;
    this.name = o.name; this.surname = o.surname || '';
    this.genome = o.genome; this.sex = o.genome.sex;
    this.birthT = o.birthT;
    this.parents = o.parents || []; this.partner = null; this.children = [];
    this.look = o.look || makeLook(this.genome, ctx.rng);
    // Temperamento nasce da genética + um pouco de acaso do desenvolvimento.
    this.traits = {};
    for (const t of TRAITS) this.traits[t] = clamp(gene(this.genome, t) + ctx.rng.gauss(0, 0.07));
    this.mood = clamp(0.1 + ctx.rng.gauss(0, 0.25), -1, 1);
    this.homeAngle = o.homeAngle ?? ctx.rng.range(0, Math.PI * 2);
    this.yaw = ctx.rng.range(0, Math.PI * 2);
    this.pose = 'stand'; this.activity = 'Parado'; this.laughT = 0; this.stunT = 0; this.lookAt = 0;

    this.phenAge = this.age;
    this.phen = phenotype(this.genome, this.age);
    const T = ctx.terrain;
    this.body = new Body({
      kind: 'person', x: o.x, z: o.z, radius: this.phen.radius, height: this.phen.heightM, mass: this.phen.mass,
      restitution: 0.05, owner: this,
      constrain: (x, z) => T.inBounds(x, z, 3) && T.slopeAt(x, z) < 0.85 && T.depthAt(x, z) < 1.05,
    });
    ctx.physics.add(this.body);
    this.mesh = new PersonMesh(this.phen, this.look, ctx.era);
    ctx.scene.add(this.mesh.root);
    this.brain = new Brain(this);
    this.syncMesh(0);
  }

  get age() { return this.ctx.clock.ageOf(this.birthT); }
  get fullName() { return this.surname ? `${this.name} ${this.surname}` : this.name; }
  get x() { return this.body.x; }
  get z() { return this.body.z; }

  // Recria o corpo 3D (envelhecimento, mudança de era/roupa).
  refresh() {
    this.phenAge = this.age;
    this.phen = phenotype(this.genome, this.phenAge);
    this.body.radius = this.phen.radius; this.body.height = this.phen.heightM;
    this.body.mass = this.phen.mass; this.body.invMass = 1 / this.phen.mass;
    this.ctx.scene.remove(this.mesh.root);
    this.mesh.dispose();
    this.mesh = new PersonMesh(this.phen, this.look, this.ctx.era);
    this.ctx.scene.add(this.mesh.root);
    this.syncMesh(0);
  }

  stun(seconds, reason) {
    if (this.stunT > 0) return;
    this.stunT = seconds; this.mood = clamp(this.mood - 0.12, -1, 1);
    this.ctx.bubble(this, '😵', 2.2);
    if (reason) this.ctx.log({ icon: '💥', text: `${this.name} ${reason}`, key: `stun${this.id}`, every: 20 });
  }
  laugh(seconds = 2.2) { this.laughT = Math.max(this.laughT, seconds); this.mood = clamp(this.mood + 0.08, -1, 1); }

  syncMesh(dt, alpha = 1) {
    const b = this.body, m = this.mesh;
    const ix = b.px + (b.x - b.px) * alpha, iz = b.pz + (b.z - b.pz) * alpha;
    m.root.position.set(ix, b.y - (b.inWater ? Math.min(0.5, (this.ctx.terrain.waterLevel - b.y) * 0.35) : 0), iz);
    let d = this.yaw - m.root.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    m.root.rotation.y += d * Math.min(1, dt * 8);
    m.update(dt, { speed: b.speed, pose: this.pose, laugh: this.laughT > 0 ? Math.min(1, this.laughT) : 0, look: this.lookAt });
  }

  update(dt) {
    this.laughT = Math.max(0, this.laughT - dt);
    this.stunT = Math.max(0, this.stunT - dt);
    this.mood += (0.1 + this.traits.empathy * 0.1 - this.mood) * Math.min(1, dt * 0.02);
    this.brain.update(dt, this.ctx);
    if (Math.abs(this.age - this.phenAge) > 0.5) this.refresh();
  }

  dispose() {
    this.ctx.scene.remove(this.mesh.root);
    this.mesh.dispose();
    this.ctx.physics.remove(this.body);
  }

  moodEmoji() {
    const m = this.mood;
    return m > 0.55 ? '😄' : m > 0.2 ? '🙂' : m > -0.15 ? '😐' : m > -0.5 ? '🙁' : '😠';
  }
}
