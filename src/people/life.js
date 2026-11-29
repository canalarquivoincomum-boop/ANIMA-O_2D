import { clamp } from '../core/rng.js';
import { bus } from '../core/events.js';
import { inherit } from './genome.js';
import { Person } from './person.js';
import { Household } from '../world/settlement.js';
import { bond, bump, rel, kinship, kinLabel } from './relations.js';
import { SKILLS } from './skills.js';
import { Task, LaborTask, MournTask, WeddingTask, CelebrateTask } from './tasks.js';

const TECH = { weave: 2200, dye: 8000 };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const hashPair = (a, b) => { let h = (a.id * 73856093) ^ (b.id * 19349663); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

class MigrateTask extends Task {
  constructor(p, site, news) { super(p, 'migrate', 'Partindo para fundar uma nova aldeia'); this.site = site; this.news = news; this.canAbort = false; }
  update(dt) {
    const p = this.p; p.carry = p.carry === 'baby' ? 'baby' : 'basket';
    const r = this.go(dt, this.site.x, this.site.z, 0.95); this.t += dt;
    if (dist(p, this.site) < 6 || r === 'stuck' || this.t > 400) { this.ctx.life.join(p, this.news); return 'done'; }
    return 'run';
  }
}

export class Life {
  constructor(game) { this.g = game; this.ctx = game.ctx; this.hourT = 0; this.carerT = 0; }
  get now() { return this.ctx.clock.t; }
  get yearS() { return this.ctx.clock.yearSeconds; }

  update(dt) {
    this.hourT += dt;
    if (this.hourT >= 30) { this.hourT = 0; this.hourly(); }
  }

  // ------------------------------------------------------------ conversa
  eligible(a, b) {
    if (a === b || a.dead || b.dead || a.age < 16 || b.age < 16 || a.partner || b.partner) return false;
    if (kinship(a, b) > 0.07) return false;
    const same = a.sex === b.sex;
    const ok = (p) => (same ? p.orientation !== 'het' : p.orientation !== 'same');
    return ok(a) && ok(b) && Math.abs(a.age - b.age) < 22;
  }
  afterTalk(s, l, act) {
    const ctx = this.ctx;
    const good = ['joke', 'friend', 'strong', 'happy', 'goodDay', 'fireGood', 'help', 'thanks', 'shareFood', 'love', 'greet', 'morning'].includes(act);
    const d = good ? 0.9 + (act === 'joke' && s.traits.humor > 0.5 && l.traits.humor > 0.4 ? 1.1 : 0) : 0.35;
    bond(s, l, d);
    rel(s, l).talk = this.now; rel(l, s).talk = this.now;
    if (this.eligible(s, l)) {
      const att = 0.3 + 0.7 * hashPair(s, l);
      const g = 1.7 * att * (rel(s, l).aff > 5 ? 1 : 0.3);
      bump(s, l, 0, { love: g * (0.8 + s.traits.sociability * 0.4) }); bump(l, s, 0, { love: g * 0.8 * (0.8 + l.traits.sociability * 0.4) });
    }
    if (act === 'shareFood' && l.needs.food < 0.6) l.needs.food = clamp(l.needs.food + 0.15);
  }
  endChat(a, b) {
    bond(a, b, 1.5); a.needs.social = clamp(a.needs.social + 0.25); b.needs.social = clamp(b.needs.social + 0.25);
    a.mood = clamp(a.mood + 0.04, -1, 1); b.mood = clamp(b.mood + 0.04, -1, 1);
  }

  // ------------------------------------------------------------ conflito
  confrontBegin(p, q) {
    this.ctx.log({ icon: '😠', text: `${p.name} cobrou ${q.name}: "você não faz sua parte!"`, key: `conf${p.id}`, every: 60 });
    p.addMemory('😠', `Cobrou ${q.name} por não ajudar`);
  }
  confrontResolve(p, q) {
    const ctx = this.ctx, rng = ctx.rng;
    const respect = (q.settlement?.chief === p ? 0.2 : 0);
    const shame = 0.35 * q.traits.empathy + 0.25 * (1 - q.traits.temper) + 0.2 * Math.max(0, rel(q, p).aff / 100) + respect + 0.1 * q.guilt;
    const defy = q.traits.temper * 0.5 + q.traits.laziness * 0.35 + (rel(q, p).aff < 0 ? 0.2 : 0);
    const shamed = rng.chance(shame / (shame + defy));
    if (shamed) {
      q.say('sorry', {}, [p]); q.feel('shame', 8); q.talkT = 2.4; q.guilt = 1;
      ctx.later(2.6, () => { if (!q.dead) { q.say('willHelp', {}, [p]); q.talkT = 2.2; } });
      bump(p, q, 3, { trust: 2 }); bump(q, p, 2, { trust: 2 });
      p.feel('joy', 4); p.mood = clamp(p.mood + 0.08, -1, 1);
      ctx.log({ icon: '😳', text: `${q.name} ficou envergonhado(a) e foi ajudar`, key: `shame${q.id}`, every: 60 });
      q.addMemory('😳', `Ficou envergonhado(a) quando ${p.name} o(a) cobrou, e decidiu ajudar`); p.addMemory('🤝', `${q.name} ouviu a cobrança e foi trabalhar`);
      return 'shame';
    }
    q.say('retort', {}, [p]); q.feel('anger', 8); q.talkT = 2.4;
    bond(p, q, -8, { trust: -6 }); p.feel('anger', 8); p.mood = clamp(p.mood - 0.1, -1, 1); q.mood = clamp(q.mood - 0.1, -1, 1);
    p.needs.social = clamp(p.needs.social - 0.1);
    ctx.log({ icon: '💢', text: `${q.name} respondeu mal e discutiu com ${p.name}`, key: `fight${q.id}`, every: 60 });
    p.addMemory('💢', `Discutiu com ${q.name}`); q.addMemory('💢', `Discutiu com ${p.name}`);
    if (p.traits.temper > 0.6 && q.traits.temper > 0.55 && rng.chance(0.4)) {
      const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1;
      q.body.vx += (dx / d) * 3.4; q.body.vz += (dz / d) * 3.4;
      q.stun(1.2, `foi empurrado(a) por ${p.name} durante a briga`);
    }
    // amigos tomam partido
    for (const o of ctx.people) {
      if (o === p || o === q || o.dead || o.inside || dist(o, p) > 20) continue;
      if (rel(o, p).aff > 35 && rng.chance(0.5)) { bump(o, q, -2); ctx.bubble(o, '😤', 2.5); }
      else if (rel(o, q).aff > 35 && rng.chance(0.5)) { bump(o, p, -2); ctx.bubble(o, '😤', 2.5); }
    }
    return 'defy';
  }

  // ------------------------------------------------------------ obras e descobertas
  hutDone(h, builder) {
    const ctx = this.ctx, s = h.s;
    const names = h.household ? h.household.alive.map((p) => p.name).slice(0, 3).join(', ') : '';
    ctx.log({ icon: '🏠', text: `${s.name}: a cabana${names ? ' de ' + names : ''} ficou pronta!` });
    s.project = null;
    for (const p of s.alive) { if (dist(p, h) < 25 && p.pose !== 'sleep' && !p.inside && p.brain.canBeTaught() && ctx.rng.chance(0.5)) p.brain.setTask(new CelebrateTask(p, { x: h.x, z: h.z }, 7)); }
    for (const m of h.household?.alive || []) m.addMemory('🏠', 'Ganhou uma cabana nova para a família');
    builder.addMemory('🏗️', 'Ajudou a terminar uma cabana');
  }
  checkTech(s) {
    const g = this.g;
    for (const k of ['weave', 'dye']) {
      if (!s.techs[k] && s.research >= TECH[k] && (k === 'weave' || s.techs.weave)) {
        s.techs[k] = true;
        const d = s.lastStudier;
        const name = k === 'weave' ? 'a tecer fibras' : 'a tingir tecidos';
        g.log({ icon: '💡', text: `${d ? d.name : 'Alguém'} descobriu como ${name}! ${s.name} entra numa nova era.` });
        if (d) { d.addMemory('💡', `Descobriu como ${name}`); d.say('bigIdea', {}, g.ctx.near(d, 10)); d.feel('joy', 8); }
        for (const p of s.alive) p.refresh();
      }
    }
  }

  // ------------------------------------------------------------ nascimento / morte
  giveBirth(mother) {
    const ctx = this.ctx, rng = ctx.rng, f = mother.pregnant?.father;
    mother.pregnant = null; mother.belly = 0; mother.lastBirth = this.now;
    const father = f && !f.dead ? f : null;
    const gen = inherit(mother.genome, (father || mother).genome, rng);
    const kin = father ? kinship(mother, father) : 0;
    const starving = mother.needs.food < 0.2 ? 0.05 : 0;
    const stillbirth = 0.02 + (1 - mother.health) * 0.12 + kin * 0.35 + starving;
    mother.refresh();
    if (rng.chance(stillbirth)) {
      ctx.log({ icon: '🕯️', text: `${mother.name} perdeu o bebê no parto. A aldeia chora com ela.` });
      mother.grief = 1; mother.feel('sad', 40); mother.addMemory('🕯️', 'Perdeu o bebê no parto');
      if (father) { father.grief = 0.8; father.feel('sad', 30); father.addMemory('🕯️', 'Perdeu o filho no parto'); }
      mother.health = clamp(mother.health - 0.15);
      return null;
    }
    const nm = ctx.lang.babyName(mother, ctx);
    const frail = rng.chance(0.015 + kin * 0.6);
    const surname = ctx.culture.surname === 'mat' ? mother.surname : (father ? father.surname : mother.surname);
    const baby = new Person(ctx, {
      name: nm.name, meaning: nm.meaning, surname, genome: gen, birthT: this.now, parents: father ? [mother, father] : [mother],
      x: mother.x, z: mother.z, settlement: mother.settlement, homeAngle: mother.homeAngle, frail, defects: frail ? ['saúde frágil'] : [],
    });
    baby.household = mother.household; mother.household?.members.add(baby);
    baby.carer = mother; baby.settlement.members.push(baby); ctx.people.push(baby);
    mother.children.push(baby); father?.children.push(baby);
    this.initKin(baby, mother, father);
    baby.skills = { ...baby.skills }; baby.needs.food = 0.8;
    ctx.log({ icon: '👶', text: `${mother.settlement.name}: nasceu ${nm.name} ("${nm.meaning}"), ${gen.sex === 'F' ? 'filha' : 'filho'} de ${mother.name}${father ? ' e ' + father.name : ''}${gen.genius ? ' ✨' : ''}${frail ? ' — nasceu frágil' : ''}` });
    if (gen.genius) ctx.log({ icon: '✨', text: `Há algo diferente nos olhos de ${nm.name}... um gênio nasceu entre eles.` });
    mother.say('nameBaby', { name: nm.name, nameWord: nm.name.toLowerCase(), meaning: nm.meaning }, ctx.near(mother, 12)); mother.talkT = 3;
    mother.feel('joy', 20); if (father) { father.feel('joy', 20); father.mood = clamp(father.mood + 0.3, -1, 1); }
    mother.addMemory('👶', `Deu à luz ${nm.name} (“${nm.meaning}”)`); father?.addMemory('👶', `Seu ${gen.sex === 'F' ? 'filha' : 'filho'} ${nm.name} nasceu`);
    for (const o of ctx.people) { if (o.dead || o.inside || o === mother || o.pose === 'sleep' || dist(o, mother) > 30) continue; bump(o, baby, 3); if (rel(o, mother).aff > 30 && o.brain.canBeTaught() && rng.chance(0.4)) o.brain.setTask(new CelebrateTask(o, { x: mother.x, z: mother.z }, 8)); if (rng.chance(0.4)) ctx.bubble(o, '👶', 3); }
    return baby;
  }
  initKin(baby, mother, father) {
    bump(baby, mother, 70, { trust: 60 }); bump(mother, baby, 85, { trust: 60 });
    if (father) { bump(baby, father, 55, { trust: 40 }); bump(father, baby, 75, { trust: 50 }); }
    for (const sib of mother.children) if (sib !== baby) { bump(baby, sib, 25); bump(sib, baby, 25); }
  }

  die(p, cause) {
    if (p.dead) return;
    const ctx = this.ctx;
    p.brain.setTask(null); p.dead = true; p.pose = 'dead'; p.anim = 'sleep'; p.carry = null; p.held = null; p.body.ghost = true; p.body.vx = p.body.vz = 0;
    if (p.inside) { const d = p.inside.door_pos; p.body.x = d.x; p.body.z = d.z; p.inside = null; p.mesh.root.visible = true; }
    p.carrier = null; p.deathT = this.now; p.deathCause = cause;
    const w = p.partner; if (w) { w.partner = null; w.grief = 1; w.feel('sad', 60); w.addMemory('🕯️', `${p.name} morreu`); }
    p.household?.members.delete(p);
    ctx.log({ icon: '🕯️', text: `${p.name} morreu (${cause}), aos ${Math.floor(p.age)} anos.` });
    const s = p.settlement;
    if (s?.chief === p) { s.chief = null; s.nextElection = 0; }
    for (const o of ctx.people) {
      if (o === p || o.dead) continue;
      const k = kinship(o, p), a = rel(o, p).aff;
      if (k >= 0.2 || a > 40) {
        o.grief = Math.max(o.grief || 0, clamp(0.3 + k + a / 200)); o.feel('sad', 40); o.addMemory('🕯️', `${p.name} morreu`);
        if (o.age >= 8 && !o.inside && o.pose !== 'sleep' && dist(o, p) < 90 && o.brain.task?.kind !== 'labor') o.brain.setTask(new MournTask(o, p));
      }
    }
    this.updateCarers();
    ctx.life.checkExtinct?.();
  }
  afterMourning(mourner, corpse) {
    if (corpse.removed || corpse.burying) return;
    const s = mourner.settlement;
    const kin = s.alive.filter((q) => q.brain.task?.kind === 'mourn').length;
    if (kin >= 1 && mourner.brain.task) {
      corpse.burying = true;
      this.ctx.later(8, () => this.bury(corpse));
    }
  }
  bury(c) {
    if (c.removed) return;
    const ctx = this.ctx;
    ctx.props.addGrave(c.x + 1.5, c.z + 1.5);
    c.removed = true; c.dispose();
    const s = c.settlement; if (s) s.members = s.members.filter((m) => m !== c);
    const i = ctx.people.indexOf(c); if (i >= 0) ctx.people.splice(i, 1);
    ctx.log({ icon: '🪦', text: `${c.name} foi sepultado(a) com carinho.` });
  }

  // ------------------------------------------------------------ união
  marry(a, b) {
    const ctx = this.ctx;
    a.partner = b; b.partner = a;
    const ha = a.household, hb = b.household;
    const keep = ha?.hut ? ha : hb?.hut ? hb : ha || hb;
    const other = keep === ha ? hb : ha;
    if (!keep) { const h = new Household(a.settlement); a.settlement.households.push(h); a.household = b.household = h; h.members.add(a); h.members.add(b); }
    else {
      for (const m of [...(other?.members || [])]) { if (m === a || m === b || m.age < 14 || !m.partner) { keep.members.add(m); m.household = keep; } }
      keep.members.add(a); keep.members.add(b); a.household = b.household = keep;
      if (other && !other.members.size) { const s = a.settlement; s.households = s.households.filter((x) => x !== other); }
    }
    ctx.log({ icon: '💍', text: `${a.name} e ${b.name} decidiram viver juntos!` });
    a.addMemory('💍', `Uniu-se a ${b.name}`); b.addMemory('💍', `Uniu-se a ${a.name}`);
    bond(a, b, 10, { trust: 15 });
    a.brain.setTask(new WeddingTask(a, b)); b.brain.setTask(new WeddingTask(b, a));
    const f = a.settlement.fire;
    for (const o of ctx.people) { if (o === a || o === b || o.dead || o.inside || o.pose === 'sleep' || dist(o, f) > 45) continue; if (rel(o, a).aff > 25 || rel(o, b).aff > 25) { if (o.brain.canBeTaught()) o.brain.setTask(new CelebrateTask(o, { x: f.x, z: f.z }, 12)); } }
    // o sobrenome segue a cultura da aldeia
    if (ctx.culture.surname === 'pat') b.sex === 'M' ? (a.surname = b.surname) : (b.surname = a.surname);
    else if (ctx.culture.surname === 'mat') b.sex === 'F' ? (a.surname = b.surname) : (b.surname = a.surname);
  }

  // ------------------------------------------------------------ cuidadores
  updateCarers() {
    const ctx = this.ctx;
    for (const k of ctx.people) {
      if (k.dead || k.age >= 7) { if (k.carer && k.age >= 7) k.carer = null; continue; }
      if (k.carer && !k.carer.dead && k.carer.settlement === k.settlement) continue;
      const alive = (x) => x && !x.dead && x.age >= 16;
      let c = k.parents.find((x) => alive(x) && x.sex === 'F') || k.parents.find(alive);
      if (!c) { const rel2 = k.settlement.adults.filter((x) => kinship(x, k) >= 0.2).sort((a, b) => b.traits.empathy - a.traits.empathy)[0]; c = rel2 || k.settlement.adults.sort((a, b) => b.traits.empathy - a.traits.empathy)[0]; }
      if (c) { k.carer = c; if (c !== k.parents[0] && c !== k.parents[1]) { k.household?.members.delete(k); k.household = c.household; c.household?.members.add(k); bump(c, k, 15); bump(k, c, 20); ctx.log({ icon: '🤲', text: `${c.name} passou a cuidar de ${k.name}` }); } }
    }
  }

  // ------------------------------------------------------------ tarefas horárias
  hourly() {
    const ctx = this.ctx, g = this.g, rng = ctx.rng, now = this.now;
    this.updateCarers();
    for (const s of g.settlements) { this.checkTech(s); this.elect(s, now); }
    const day = 24;
    for (const p of [...ctx.people]) {
      if (p.dead) continue;
      const age = p.age, s = p.settlement;
      // marcos da vida
      if (!p.milestone16 && age >= 16 && age < 40) { p.milestone16 = true; if (p.birthT > 0 || p.age < 30) { ctx.log({ icon: '🎓', text: `${p.name} entrou na vida adulta`, key: `adult${p.id}`, every: 1e9 }); p.addMemory('🎓', 'Tornou-se adulto(a)'); } }
      if (!p.milestoneElder && age >= 62) { p.milestoneElder = true; p.addMemory('🧓', 'Passou a ser uma pessoa idosa, respeitada pela aldeia'); }
      // mortalidade
      let pDay = 0;
      if (age > 45) pDay += 0.0007 * Math.exp((age - 45) / 8.5);
      if (age < 5) pDay += (0.0012 + (p.frail ? 0.006 : 0)) * (s && s.demand.food > 0.7 ? 2 : 1);
      else if (p.frail) pDay += 0.0004;
      if (p.health <= 0.02) { this.die(p, 'fome'); continue; }
      if (pDay > 0 && rng.chance(pDay / day)) { this.die(p, age > 45 ? 'de velhice' : 'doença'); continue; }
      // saúde da mulher grávida / gestação
      if (p.pregnant) {
        const prog = clamp(1 - (p.pregnant.due - now) / (0.75 * this.yearS));
        const bucket = Math.round(prog * 4) / 4;
        if (bucket !== p.belly) { p.belly = bucket; p.refresh(); }
        if (now >= p.pregnant.due && !p.brain.task?.kind?.startsWith('labor') && p.pose !== 'sleep' && !p.inside) p.brain.setTask(new LaborTask(p));
      } else this.maybePregnant(p, now);
      // paixão -> união
      if (p.age >= 16 && !p.partner) this.checkRomance(p);
      // relações esfriam com o tempo
      for (const [id, r] of p.rel) { if (now - r.last > 400) { r.aff *= 0.998; r.love = Math.max(0, r.love - 0.04); } }
      // satisfação e saída
      if (s && p.age >= 16) this.checkDiscontent(p, s);
    }
  }

  maybePregnant(p, now) {
    const ctx = this.ctx;
    if (p.sex !== 'F' || p.age < 17 || p.age > 41 || !p.partner || p.partner.sex !== 'M' || p.partner.dead) return;
    if (now - p.lastBirth < 0.9 * this.yearS) return;
    const s = p.settlement, kidsBelow = s.alive.filter((k) => k.age < 5 && k.carer === p).length;
    if (kidsBelow >= 2) return;
    const pop = s.alive.length, cap = s.huts.filter((h) => h.done).length * 5 + 10;
    if (pop >= cap + 4) return;
    let chance = 0.36 / 24;
    chance *= s.demand.food < 0.55 ? 1 : 0.25; chance *= p.household?.hut?.done ? 1.4 : 0.7; chance *= p.needs.food > 0.35 ? 1 : 0.2; chance *= rel(p, p.partner).aff > 35 ? 1 : 0.5;
    if (ctx.rng.chance(chance)) {
      p.pregnant = { father: p.partner, due: now + 0.75 * this.yearS };
      ctx.log({ icon: '🤰', text: `${p.name} e ${p.partner.name} vão ter um bebê!` });
      p.feel('joy', 15); p.partner.feel('joy', 15); p.addMemory('🤰', 'Descobriu que está esperando um bebê');
      ctx.bubble(p, '🤰', 3);
    }
  }

  checkRomance(p) {
    let best = null, bl = 0;
    for (const [id, r] of p.rel) if (r.love > bl) { bl = r.love; best = id; }
    if (!best || bl < 55) return;
    const q = this.ctx.people.find((o) => o.id === best);
    if (!q || q.dead || q.partner || !this.eligible(p, q)) return;
    const rq = q.rel.get(p.id);
    if (rq && rq.love >= 50 && rq.aff >= 25 && rel(p, q).aff >= 30) this.marry(p, q);
  }

  // ------------------------------------------------------------ política
  elect(s, now) {
    if (s.chief && !s.chief.dead && now < s.nextElection) return;
    const adults = s.adults.filter((p) => p.age >= 18);
    if (adults.length < 3) return;
    const rng = this.ctx.rng, votes = new Map();
    const score = (v, c) => {
      const sk = Object.values(c.skills).reduce((a, b) => a + b, 0) / Object.keys(c.skills).length;
      return 0.4 * (sk / 40) + 0.2 * Math.min(1, c.age / 55) + 0.25 * (rel(v, c).aff / 100) + 0.1 * (c.knowledge / 50) + 0.1 * c.traits.ambition + 0.15 * rng.float();
    };
    for (const v of adults) { let best = null, bs = -9; for (const c of adults) { if (c === v) continue; const sc = score(v, c); if (sc > bs) { bs = sc; best = c; } } if (best) votes.set(best, (votes.get(best) || 0) + 1); }
    let chief = null, mv = -1; for (const [c, n] of votes) if (n > mv) { mv = n; chief = c; }
    s.nextElection = now + 2.5 * 720;
    if (!chief || chief === s.chief) return;
    s.chief = chief; s.chiefSince = now;
    this.ctx.log({ icon: '👑', text: `${s.name}: ${chief.name} foi escolhido(a) para guiar a aldeia (${mv} votos)` });
    chief.addMemory('👑', 'Foi escolhido(a) como líder da aldeia'); chief.say('chief', { name: chief.name }, this.ctx.near(chief, 15)); chief.talkT = 3; chief.feel('joy', 8);
    for (const a of adults) if (a !== chief) bump(a, chief, 1.5);
  }

  checkDiscontent(p, s) {
    const ctx = this.ctx;
    const chief = s.chief;
    const resent = [...p.resent.values()].reduce((a, b) => a + b, 0);
    const sat = 0.3 * ((p.mood + 1) / 2) + 0.3 * (chief && chief !== p ? (rel(p, chief).aff + 100) / 200 : 0.6) + 0.15 * (s.demand.food < 0.6 ? 1 : 0.2) + 0.1 * (p.household?.hut ? 1 : 0.3) + 0.15 * (1 - clamp(resent / 30));
    p.satisfaction = sat;
    p.unhappyH = sat < 0.46 ? (p.unhappyH || 0) + 1 : Math.max(0, (p.unhappyH || 0) - 2);
    if (p.unhappyH > 24 && (p.traits.ambition > 0.5 || p.traits.wanderlust > 0.55 || (chief && rel(p, chief).aff < -15)) && s.adults.length >= 7 && !p.leaving) this.split(p, s);
  }

  split(p, s) {
    const g = this.g, ctx = this.ctx;
    const crowd = new Set([p]);
    if (p.partner && !p.partner.dead && p.partner.settlement === s) crowd.add(p.partner);
    for (const k of s.alive) if (k.age < 14 && (k.parents.includes(p) || k.carer === p)) crowd.add(k);
    for (const q of s.adults) { if (crowd.size >= 7) break; if (q !== p && !crowd.has(q) && rel(q, p).aff > 40 && (q.satisfaction ?? 0.5) < 0.55 && !q.partner) crowd.add(q); }
    const site = g.findNewSite(s);
    if (!site) { p.unhappyH = 0; return; }
    const name = this.settlementName(p);
    const news = g.createSettlement(site.x, site.z, name);
    const share = (k, f, cap) => { const n = Math.min(cap, Math.floor(s.stock[k] * f)); s.stock[k] -= n; return n; };
    news.stock.wood = share('wood', 0.4, 30); news.stock.raw = share('raw', 0.4, 14); news.stock.cooked = share('cooked', 0.4, 24);
    news.techs = { ...s.techs }; news.research = s.research * 0.4;
    for (const m of crowd) { m.leaving = true; m.brain.setTask(new MigrateTask(m, site, news)); m.addMemory('🧳', `Partiu com ${crowd.size - 1} pessoa(s) para fundar ${name}`); if (m.partner) { /* acompanha */ } }
    ctx.log({ icon: '🧳', text: `${p.name} e mais ${crowd.size - 1} insatisfeitos deixam ${s.name} para fundar ${name}` });
    s.chief && p.addMemory('😞', `Deixou a aldeia por discordar dos rumos de ${s.name}`);
    p.unhappyH = 0;
  }
  settlementName(p) {
    const ctx = this.ctx, L = ctx.lang;
    const picks = [['RIO', 'do Rio'], ['ARVORE', 'da Árvore'], ['PEDRA', 'da Pedra'], ['ESTRELA', 'da Estrela'], ['SOL', 'do Sol'], ['FLOR', 'da Flor'], ['VENTO', 'do Vento'], ['FOGO', 'do Fogo']];
    const [cid, pt] = ctx.rng.pick(picks);
    const w = L.word(p, cid, []); const a = L.word(p, 'ALDEIA', []);
    return `${a.charAt(0).toUpperCase() + a.slice(1)}-${w} (Aldeia ${pt})`;
  }
  join(p, news) {
    const old = p.settlement;
    if (old) { old.members = old.members.filter((m) => m !== p); }
    p.settlement = news; news.members.push(p); p.leaving = false; p.carry = null;
    if (!p.household || p.household.settlement !== news) {
      const h = new Household(news); news.households.push(h);
      const hh = p.household; if (hh) hh.members.delete(p); h.members.add(p); p.household = h;
      if (p.partner && p.partner.settlement === news) { p.partner.household?.members.delete(p.partner); h.members.add(p.partner); p.partner.household = h; }
      for (const k of p.children) if (k.age < 14 && !k.dead && k.settlement === news) { h.members.add(k); k.household = h; }
    }
    p.homeAngle = p.homeAngle;
    if (!news.chief) news.chief = p;
    this.ctx.log({ icon: '🔥', text: `${p.name} chegou a ${news.name}`, key: `join${p.id}`, every: 30 });
  }
}
