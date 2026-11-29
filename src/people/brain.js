import { clamp } from '../core/rng.js';
import { gene } from './genome.js';
import { aptitude } from './skills.js';
import { aff, rel } from './relations.js';
import {
  GiftTask, ChopTask, ForageTask, FishTask, CookTask, FireTask, BuildTask, EatTask, SleepTask, RestTask, IdleTask, WanderTask,
  TrainTask, StudyTask, TeachTask, FollowTask, PlayTask, CareTask, ChatTask, FiresideTask, ConfrontTask, FleeTask, Conversation,
  Task, freeSpot,
} from './tasks.js';

const inWindow = (h, a, b) => (a <= b ? h >= a && h < b : h >= a || h < b);
const dist = (p, x, z) => Math.hypot(p.x - x, p.z - z);
const FREE_KINDS = ['idle', 'rest', 'fireside', 'explore', 'follow', 'play'];
const WORK_KINDS = ['wood', 'forage', 'fish', 'cook', 'fire', 'build', 'fight', 'study', 'teach', 'care'];

class StayNear extends Task {
  constructor(p, who, secs) { super(p, 'follow', `Perto de ${who.name}`); this.who = who; this.secs = secs; }
  update(dt) {
    const p = this.p, w = this.who; this.t += dt;
    if (w.dead || w.removed) return 'done';
    if (dist(p, w.x, w.z) > 5) this.go(dt, w.x + 1.5, w.z + 1, 1.05); else { p.stop(dt); p.anim = 'idle'; p.lookAt = Math.sin(this.t * 0.8) * 0.6; }
    return this.t > this.secs ? 'done' : 'run';
  }
}

export class Brain {
  constructor(p) {
    this.p = p;
    const t = p.traits, rng = p.ctx.rng;
    const chrono = gene(p.genome, 'chronotype') - 0.5;
    this.sleepStart = 21 + chrono * 1.6 + (t.laziness - 0.5) * 1.4;
    this.sleepEnd = 5.7 + chrono * 1.2 + t.laziness * 1.5;
    this.gatherStart = 17.4 + (0.5 - t.sociability) * 1.4 - t.laziness * 0.5;
    this.task = null; this.idleT = rng.range(0.3, 3); this.cool = {}; this.mode = null; this.reevalT = 2;
    this.chatterT = rng.range(8, 30); this.resentT = rng.range(2, 5); this.decayT = 0; this.chatting = false; this.confrontCd = 0; this.callT = rng.range(30, 80);
  }

  isSleepTime(h = this.p.ctx.clock.hour) { return inWindow(h, this.sleepStart, this.sleepEnd); }
  currentMode(h) { return this.isSleepTime(h) ? 'sleep' : inWindow(h, this.gatherStart, this.sleepStart) ? 'gather' : 'day'; }
  setTask(t, keepPose = false) {
    const pose = this.p.pose;
    if (this.task) this.task.end();
    this.task = t; this.reevalT = 2.5;
    if (keepPose && pose === 'sit') this.p.pose = 'sit';
  }
  canBeTaught() { return !this.task || ['idle', 'rest', 'play', 'follow', 'explore', 'fireside'].includes(this.task.kind); }
  canChat() { const k = this.task?.kind; return !this.chatting && this.p.stunT <= 0 && !this.p.inside && this.p.pose !== 'sleep' && (!this.task || FREE_KINDS.includes(k)); }
  startFlee(x, z, secs) { this.setTask(new FleeTask(this.p, x, z, secs)); }

  update(dt, ctx) {
    const p = this.p, now = ctx.clock.t;
    p.working = false;
    this.decayT += dt;
    if (this.decayT > 5) { this.decayT = 0; for (const k in p.workLog) p.workLog[k] *= 0.9985; }
    if (p.age < 2) { this.infant(dt); return; }

    if (p.stunT > 0) { p.pose = 'fall'; p.anim = 'idle'; p.activity = 'Atordoado'; p.stop(dt); return; }
    if (p.pose === 'fall') p.pose = 'stand';

    if (this.task) {
      const r = this.task.update(dt);
      if (r !== 'run') {
        const k = this.task.kind; this.task.end();
        if (r === 'fail') this.cool[k] = now + (k === 'eat' ? 25 : 55);
        this.task = null; this.idleT = ctx.rng.range(0.3, 1.6);
      } else { this.reevalT -= dt; if (this.reevalT <= 0) { this.reevalT = 2.5; this.maybeInterrupt(); } }
    } else {
      if (p.pose !== 'sleep' && p.pose !== 'dead') p.pose = 'stand';
      p.anim = 'idle'; p.stop(dt); p.lookAt = Math.sin(now * 0.6 + p.id) * 0.6;
      this.idleT -= dt;
      if (this.idleT <= 0) this.task = this.choose() || new IdleTask(p, ctx.rng.range(2, 5));
    }
    this.social(dt, ctx);
  }

  // bebês: não decidem nada; são carregados ou dormem junto de quem cuida
  infant(dt) {
    const p = this.p, c = p.carer;
    p.stop(dt);
    // amamentação/alimentação por quem cuida (a mãe come mais para alimentar o bebê)
    if (c && !c.dead && p.needs.food < 0.9 && c.needs.food > 0.12) { p.needs.food = clamp(p.needs.food + dt * 0.014); c.needs.food = clamp(c.needs.food - dt * 0.0024); }
    if (!c || c.dead) { p.pose = 'sleep'; p.anim = 'sleep'; p.carrier = null; p.body.ghost = false; return; }
    if (c.pose === 'sleep' || c.inside) {
      p.carrier = null; p.carry = null; p.body.ghost = false; p.pose = 'sleep'; p.anim = 'sleep';
      if (Math.hypot(p.x - c.x, p.z - c.z) > 1.2) { p.body.x = c.x + 0.6; p.body.z = c.z + 0.4; }
      if (c.inside) p.mesh.root.visible = false; else p.mesh.root.visible = true;
      return;
    }
    p.pose = 'stand'; p.anim = 'idle'; p.mesh.root.visible = true;
    if (!p.carrier) { p.carrier = c; p.body.ghost = true; }
    p.body.x = c.x; p.body.z = c.z; p.body.px = c.x; p.body.pz = c.z; p.body.y = c.body.y;
    if (c.carry !== 'baby') c.carry = 'baby';
  }

  maybeInterrupt() {
    const t = this.task, p = this.p, ctx = p.ctx, n = p.needs;
    if (!t || !t.canAbort) return;
    const sleepNow = this.isSleepTime();
    const h = ctx.clock.hour;
    if (sleepNow && t.kind !== 'sleep' && (!t.social || t.kind === 'fireside')) { this.setTask(null); return; }
    if (n.food < 0.14 && t.kind !== 'eat' && p.settlement.stock.cooked + p.settlement.stock.raw >= 1) { this.setTask(null); return; }
    if (n.energy < 0.1 && t.kind !== 'rest' && t.kind !== 'sleep') { this.setTask(null); return; }
    if (this.currentMode(h) === 'gather' && t.heavy && h > this.gatherStart + 0.7) { this.setTask(null); return; }
  }

  // ---------- escolha da próxima tarefa ----------
  choose() {
    const p = this.p, ctx = p.ctx, s = p.settlement, rng = ctx.rng;
    if (!s) return null;
    const d = s.demand, t = p.traits, n = p.needs, now = ctx.clock.t, h = ctx.clock.hour, age = p.age;
    const mode = this.currentMode(h); this.mode = mode;
    const C = [];
    const add = (k, u, mk) => { if (u > 0.03 && !(this.cool[k] > now)) C.push({ k, u, mk }); };
    const food = s.stock.cooked + s.stock.raw;

    if (mode === 'sleep' && n.energy < 0.95) add('sleep', 3 + (1 - n.energy) * 2, () => new SleepTask(p));
    if (n.food < 0.45) {
      const u = 1.1 + (0.45 - n.food) * 8;
      if (food >= 1) add('eat', u, () => new EatTask(p));
      else if (age >= 7) add('forage', u * 0.9, () => new ForageTask(p));
    }
    if (n.energy < 0.25 && mode !== 'sleep') add('rest', 1.4 + (0.25 - n.energy) * 6, () => new RestTask(p));

    if (age < 13) return this.chooseKid(C, add, mode, s);

    const elder = age > 62, teen = age < 17;
    const hasInfant = s.alive.some((k) => k.carer === p && k.age < 2);
    const heavyOK = !hasInfant && p.belly < 0.6 && p.health > 0.35;
    const drive = clamp(0.55 + 0.6 * (1 - t.laziness) + 0.25 * t.ambition + p.guilt * 0.9 + (s.chief && s.chief !== p ? 0.08 : 0) - (elder ? 0.25 : 0), 0.15, 1.7) * (teen ? 0.7 : 1) * (0.6 + 0.4 * clamp(p.health));
    const apt = (sk) => 0.5 + p.skills[sk] / 140 + (aptitude(p, sk) - 0.8) * 0.5;
    const inert = (k) => 1 + Math.min(1.5, (p.workLog[k] || 0) / 500);
    const w = mode === 'day' ? 1 : 0.3;
    const ew = elder ? 0.3 : 1;

    if (mode !== 'sleep') {
      if (heavyOK) {
        add('wood', d.wood * drive * apt('wood') * inert('wood') * 1.15 * w * ew, () => new ChopTask(p));
        add('forage', d.food * drive * apt('forage') * inert('forage') * 1.05 * w * (elder ? 0.6 : 1), () => new ForageTask(p));
        add('fish', d.food * drive * apt('fish') * inert('fish') * 0.75 * w * ew * (s.hasShore ? 1 : 0), () => new FishTask(p));
        const builders = s.alive.filter((q) => q.brain.task?.kind === 'build').length;
        add('build', builders >= 4 ? 0 : d.build * drive * apt('build') * inert('build') * 1.25 * w * ew, () => new BuildTask(p));
        add('train', d.train * (0.2 + t.ambition * 0.8 + gene(p.genome, 'vigor') * 0.4) * (1 - t.laziness * 0.7) * w * (elder ? 0.1 : 1) * (teen ? 1.2 : 1), () => new TrainTask(p));
      } else {
        add('forage', d.food * drive * apt('forage') * 0.7 * w, () => new ForageTask(p));
      }
      add('cook', d.cook * drive * apt('cook') * inert('cook') * 1.35 * (mode === 'day' ? 1 : 1.2) * (elder ? 1.3 : 1), () => new CookTask(p));
      add('fire', d.fire * 1.7 * clamp(drive), () => new FireTask(p));
      const wards = s.alive.filter((k) => k.carer === p && k.age < 7).length;
      add('care', (wards ? d.care * 1.8 : d.care * 0.25) * apt('care') * (elder ? 1.4 : 1), () => new CareTask(p));
      if (!teen) add('teach', d.teach * apt('teach') * (0.4 + t.empathy + (elder ? 0.5 : 0)) * (mode === 'day' ? 1 : 0.3), () => new TeachTask(p));
      add('study', d.study * apt('study') * (0.35 + t.intellect + t.curiosity * 0.3) * (elder ? 1.2 : 1) * (mode === 'day' ? 0.8 : 1), () => new StudyTask(p));
      if (t.wanderlust > 0.62 && mode === 'day' && !hasInfant && age > 17) add('far', (t.wanderlust - 0.45) * 0.9, () => new WanderTask(p, true));
      add('explore', 0.3 + t.curiosity * 0.35, () => new WanderTask(p, false));
      // cortejo: quem está apaixonado leva uma flor
      let crush = null, cl = 0;
      for (const [id, r] of p.rel) if (r.love > cl) { cl = r.love; crush = id; }
      if (crush && cl > 22 && !p.partner && mode === 'day') {
        const q = s.alive.find((x) => x.id === crush);
        if (q && !q.inside && q.pose !== 'sleep' && ctx.life.eligible(p, q) && dist(p, q.x, q.z) < 70) add('court', 0.35 + cl / 70, () => { this.cool.court = now + 260; return new GiftTask(p, q); });
      }
      add('social', (1 - n.social) * 1.6 + t.sociability * 0.4, () => this.makeChat());
      add('rest', (1 - n.energy) * 0.9 + t.laziness * 0.75, () => new RestTask(p));
      add('play', (1 - n.fun) * 0.9 * (0.3 + t.humor) * (teen ? 1.4 : 0.5), () => new PlayTask(p));
    }
    if (mode === 'gather') add('fireside', 1.7, () => new FiresideTask(p));
    return this.pick(C);
  }

  chooseKid(C, add, mode, s) {
    const p = this.p, ctx = p.ctx, t = p.traits, n = p.needs, age = p.age;
    const carer = p.carer && !p.carer.dead ? p.carer : null;
    if (mode !== 'sleep') {
      add('play', 1.2 + (1 - n.fun) * 1.4, () => new PlayTask(p));
      if (age >= 5) add('follow', 0.8 + t.curiosity * 0.6, () => new FollowTask(p));
      add('social', (1 - n.social) * 1.5 + 0.2, () => this.makeChat());
      add('explore', 0.1 + t.curiosity * 0.3, () => new WanderTask(p, false));
      add('rest', (1 - n.energy) * 0.9, () => new RestTask(p));
      if (carer && dist(p, carer.x, carer.z) > 14) add('stay', 3, () => new StayNear(p, carer, 25));
      else if (carer && age < 6) add('stay', 0.8, () => new StayNear(p, carer, 20));
    }
    if (mode === 'gather') add('fireside', 1.5, () => new FiresideTask(p));
    return this.pick(C);
  }

  pick(C) {
    if (!C.length) return null;
    const rng = this.p.ctx.rng;
    return rng.weighted(C, (c) => c.u * c.u).mk();
  }

  // ---------- social ----------
  makeChat() {
    const p = this.p, ctx = p.ctx, s = p.settlement;
    const cand = s.alive.filter((q) => q !== p && q.age >= 2 && dist(p, q.x, q.z) < 40 && q.brain.canChat());
    if (!cand.length) return new IdleTask(p, ctx.rng.range(1.5, 4));
    const q = ctx.rng.weighted(cand, (c) => 0.2 + Math.max(0, aff(p, c)) / 40 + (rel(p, c).love > 30 ? 2 : 0) + 3 / (1 + dist(p, c.x, c.z) / 8));
    return this.openChat(q, true);
  }
  openChat(q, lead = true) {
    const p = this.p, ctx = p.ctx;
    const c = new Conversation(p, q, ctx);
    q.brain.setTask(new ChatTask(q, p, c, false), true);
    return new ChatTask(p, q, c, true);
  }
  startChat(fromFireside) {
    const p = this.p, ctx = p.ctx, s = p.settlement;
    const cand = s.alive.filter((q) => q !== p && q.age >= 2 && q.pose === 'sit' && dist(p, q.x, q.z) < 7.5 && q.brain.canChat());
    if (!cand.length) return;
    const q = ctx.rng.weighted(cand, (c) => 0.3 + Math.max(0, aff(p, c)) / 30 + (rel(p, c).love > 30 ? 2 : 0));
    this.setTask(this.openChat(q, true), true);
  }

  social(dt, ctx) {
    const p = this.p, t = p.traits, rng = ctx.rng;
    if (p.inside || p.pose === 'sleep' || p.age < 3) return;
    this.chatterT -= dt;
    if (this.chatterT <= 0) {
      this.chatterT = rng.range(16, 45) * (1.6 - t.sociability);
      this.ambient();
    }
    this.callT -= dt;
    if (this.callT <= 0 && p.settlement?.chief === p) { this.callT = rng.range(70, 150); this.chiefCall(); }
    this.resentT -= dt;
    if (this.resentT <= 0) { this.resentT = 4; if (p.age >= 16) this.resentment(4); }
  }

  // conversa rápida de passagem: balões trocados entre vizinhos (mesmo trabalhando)
  ambient() {
    const p = this.p, ctx = p.ctx;
    const near = ctx.near(p, 4.5).filter((q) => q.age >= 2 && q.pose !== 'sleep' && !q.brain.chatting);
    if (!near.length) return;
    const q = ctx.rng.weighted(near, (c) => 0.3 + Math.max(0, aff(p, c)) / 30);
    if (this.canChat() && q.brain.canChat() && ctx.rng.chance(0.6)) { this.setTask(this.openChat(q, true), true); return; }
    const { pickAct, pickReply } = ctx.speechHelpers;
    const act = pickAct(p, q, ctx);
    p.say(act, { name: q.name }, [q]); p.talkT = 2.5;
    ctx.later(2.6, () => { if (!q.dead && !q.inside) { q.say(pickReply(q, act, ctx), {}, [p]); q.talkT = 2.2; } });
    if (act === 'joke') { p.laugh(); q.laugh(); }
    ctx.life.afterTalk(p, q, act);
  }

  chiefCall() {
    const p = this.p, ctx = p.ctx, s = p.settlement;
    if (s.demand.wood < 0.3 && s.demand.food < 0.3) return;
    p.say('workCall', {}, ctx.near(p, 20)); p.talkT = 3; p.anim = 'talk';
    for (const q of s.adults) if (q !== p && dist(q, p.x, p.z) < 30 && !q.inside) q.guilt = Math.max(q.guilt, 0.35 + Math.max(0, aff(q, p)) / 200);
  }

  // Quem trabalha e vê outros parados, enquanto falta algo, vai acumulando ressentimento.
  resentment(dt) {
    const p = this.p, ctx = p.ctx, s = p.settlement, d = s.demand, now = ctx.clock.t;
    const work = this.task && WORK_KINDS.includes(this.task.kind) && this.task.kind !== 'study';
    const need = Math.max(d.food, d.wood * 0.85, d.build * 0.7, d.fire);
    if (!work || need < 0.45 || ctx.clock.hour < 6.5 || ctx.clock.hour > 17.5) { for (const [k, v] of p.resent) p.resent.set(k, v * 0.9); return; }
    for (const q of s.adults) {
      if (q === p || q.inside || q.dead || q.pose === 'sleep') continue;
      if (dist(p, q.x, q.z) > 45) continue;
      const qt = q.brain.task;
      const idle = !qt || ['rest', 'idle', 'fireside', 'play', 'explore'].includes(qt.kind) || (qt.kind === 'chat' && q.traits.laziness > 0.5);
      let v = p.resent.get(q.id) || 0;
      if (!idle) { p.resent.set(q.id, v * 0.92); continue; }
      v += dt * (0.2 + p.traits.temper * 0.75) * (1 + need) * (1 - clamp(aff(p, q) / 150, -0.4, 0.7)) * (q.traits.laziness > 0.5 ? 1.35 : 1);
      p.resent.set(q.id, v);
      if (v > 15 && now > this.confrontCd && now - (s.lastConfront || -1e9) > 120 && this.task.canAbort && ctx.rng.chance(0.35)) {
        this.confrontCd = now + 400; s.lastConfront = now; p.resent.set(q.id, 0);
        if (this.p.traits.temper * 0.6 + (1 - p.traits.empathy) * 0.25 + p.traits.ambition * 0.15 > 0.28) this.setTask(new ConfrontTask(p, q));
      }
    }
  }
}
