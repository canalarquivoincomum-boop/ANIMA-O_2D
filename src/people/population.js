import { randomGenome, inherit } from './genome.js';
import { Person } from './person.js';
import { Household } from '../world/settlement.js';
import { bump } from './relations.js';
import { aptitude, SKILLS } from './skills.js';
import { clamp } from '../core/rng.js';

// Funda a aldeia: famílias reais (pais, filhos, avós) com genética em comum, personalidades próprias
// e habilidades iniciais que dependem da aptidão — nenhuma profissão é dada de nascença.
export function foundVillage(game, familyCount = 5) {
  const ctx = game.ctx, { rng, clock, phon } = ctx;
  const s = game.settlements[0], fire = s.fire;
  const people = [];
  const spawn = (angle, ring = [6, 15]) => {
    for (let i = 0; i < 30; i++) {
      const a = angle + rng.gauss(0, 0.45), r = rng.range(ring[0], ring[1]);
      const x = fire.x + Math.cos(a) * r, z = fire.z + Math.sin(a) * r;
      if (ctx.terrain.depthAt(x, z) < -0.5 && ctx.terrain.slopeAt(x, z) < 0.4) return { x, z };
    }
    return { x: fire.x + 4, z: fire.z + 4 };
  };
  const make = (o) => {
    const p = new Person(ctx, { settlement: s, ...o });
    people.push(p); s.members.push(p); ctx.people.push(p); return p;
  };
  const initSkills = (p) => {
    const age = p.age, mat = clamp((age - 8) / 22);
    const apts = Object.keys(SKILLS).map((k) => [k, aptitude(p, k)]).sort((a, b) => b[1] - a[1]);
    for (const k of Object.keys(SKILLS)) p.skills[k] = clamp(rng.range(1, 14) * aptitude(p, k) * mat * 1.2, 0, 40);
    if (age > 15) { p.skills[apts[0][0]] += rng.range(10, 26) * mat; p.skills[apts[1][0]] += rng.range(4, 14) * mat; p.workLog[apts[0][0]] = 140 * mat; }
    if (age > 55) { p.skills.teach += 18; p.skills.study += 10; p.skills.cook += 8; p.knowledge = rng.range(35, 60); } else p.knowledge = clamp(rng.range(4, 24) * mat);
    for (const k in p.skills) p.skills[k] = clamp(p.skills[k], 0, 70);
  };
  const kin = (a, b, v1, v2) => { bump(a, b, v1, { trust: v1 * 0.6 }); bump(b, a, v2, { trust: v2 * 0.6 }); };

  const surnameOf = () => phon.name();
  for (let f = 0; f < familyCount; f++) {
    const homeAngle = (f / familyCount) * Math.PI * 2 + rng.range(-0.2, 0.2);
    const surname = surnameOf();
    const hh = new Household(s); s.households.push(hh);
    const mAge = rng.range(22, 42), dAge = clamp(mAge + rng.gauss(0, 4), 20, 55);
    let momGenome = randomGenome(rng, 'F'), grand = null;
    if (f < 2) {
      // avós vivos: a mãe herda deles
      const gsur = surnameOf();
      const gAgeF = mAge + rng.range(23, 29), gAgeM = gAgeF + rng.gauss(0, 3);
      const gm = make({ name: phon.name(), surname: gsur, genome: randomGenome(rng, 'F'), birthT: clock.t - gAgeF * clock.yearSeconds, ...spawn(homeAngle), homeAngle });
      const gp = make({ name: phon.name(), surname: gsur, genome: randomGenome(rng, 'M'), birthT: clock.t - Math.max(gAgeM, gAgeF - 4) * clock.yearSeconds, ...spawn(homeAngle), homeAngle });
      gm.partner = gp; gp.partner = gm; grand = [gm, gp];
      momGenome = inherit(gm.genome, gp.genome, rng); momGenome.sex = 'F';
    }
    const mom = make({ name: phon.name(), surname, genome: momGenome, birthT: clock.t - mAge * clock.yearSeconds, parents: grand || [], ...spawn(homeAngle), homeAngle });
    const dad = make({ name: phon.name(), surname, genome: randomGenome(rng, 'M'), birthT: clock.t - dAge * clock.yearSeconds, ...spawn(homeAngle), homeAngle });
    mom.partner = dad; dad.partner = mom;
    kin(mom, dad, 70, 70); bump(mom, dad, 0, { love: 80 }); bump(dad, mom, 0, { love: 80 });
    const unit = [mom, dad, ...(grand || [])];
    if (grand) { for (const g of grand) { g.children.push(mom); kin(mom, g, 65, 80); } kin(grand[0], grand[1], 70, 70); }
    const kids = rng.int(0, 3);
    for (let k = 0; k < kids; k++) {
      const maxAge = Math.min(mAge - 17, 16);
      if (maxAge < 1) break;
      const child = make({ name: phon.name(), surname, genome: inherit(mom.genome, dad.genome, rng), birthT: clock.t - rng.range(0.4, maxAge) * clock.yearSeconds, parents: [mom, dad], ...spawn(homeAngle), homeAngle });
      mom.children.push(child); dad.children.push(child);
      child.carer = child.age < 7 ? mom : null;
      kin(child, mom, 70, 85); kin(child, dad, 60, 75);
      for (const sib of mom.children) if (sib !== child) kin(child, sib, 28, 28);
      unit.push(child);
    }
    for (const m of unit) { hh.members.add(m); m.household = hh; }
  }
  // um jovem sem família (talvez encontre amor no caminho)
  const a = rng.range(0, Math.PI * 2);
  const lone = make({ name: phon.name(), surname: surnameOf(), genome: randomGenome(rng), birthT: clock.t - rng.range(18, 25) * clock.yearSeconds, ...spawn(a), homeAngle: a });
  const lh = new Household(s); s.households.push(lh); lh.members.add(lone); lone.household = lh;

  for (const p of people) {
    initSkills(p);
    p.fitness = clamp(0.2 + p.traits.ambition * 0.15 + p.skills.fight / 120 + rng.range(0, 0.2));
    p.carer = p.age < 7 ? (p.parents[0] || null) : null;
    p.refresh();
  }
  // conhecidos: afinidade inicial leve, por parecença de temperamento
  for (const x of people) for (const y of people) {
    if (x === y || x.rel.has(y.id)) continue;
    const sim = 1 - (Math.abs(x.traits.humor - y.traits.humor) + Math.abs(x.traits.empathy - y.traits.empathy) + Math.abs(x.traits.temper - y.traits.temper)) / 3;
    bump(x, y, (sim - 0.5) * 22 + rng.gauss(0, 6));
  }
  return people;
}
