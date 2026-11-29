import { randomGenome, inherit } from './genome.js';
import { Person } from './person.js';

// Funda a aldeia: famílias de verdade (pais e filhos geneticamente relacionados) + alguns solitários e idosos.
export function foundVillage(ctx, familyCount = 5) {
  const { rng, clock, phon, fire } = ctx;
  const people = [];
  const spawn = (angle, ring = [6, 15]) => {
    for (let i = 0; i < 30; i++) {
      const a = angle + rng.gauss(0, 0.45), r = rng.range(ring[0], ring[1]);
      const x = fire.x + Math.cos(a) * r, z = fire.z + Math.sin(a) * r;
      if (ctx.terrain.depthAt(x, z) < -0.5 && ctx.terrain.slopeAt(x, z) < 0.4) return { x, z };
    }
    return { x: fire.x + 4, z: fire.z + 4 };
  };
  const make = (o) => { const p = new Person(ctx, o); people.push(p); return p; };

  for (let f = 0; f < familyCount; f++) {
    const homeAngle = (f / familyCount) * Math.PI * 2 + rng.range(-0.2, 0.2);
    const surname = phon.name();
    const mAge = rng.range(21, 46), fAge = clampAge(mAge + rng.gauss(0, 4));
    const mom = make({ name: phon.name(), surname, genome: randomGenome(rng, 'F'), birthT: clock.t - mAge * clock.yearSeconds, ...spawn(homeAngle), homeAngle });
    const dad = make({ name: phon.name(), surname, genome: randomGenome(rng, 'M'), birthT: clock.t - fAge * clock.yearSeconds, ...spawn(homeAngle), homeAngle });
    mom.partner = dad; dad.partner = mom;
    const kids = rng.int(0, 3);
    for (let k = 0; k < kids; k++) {
      const maxAge = Math.min(mAge - 17, 17);
      if (maxAge < 1) break;
      const age = rng.range(0.5, maxAge);
      const child = make({
        name: phon.name(), surname, genome: inherit(mom.genome, dad.genome, rng),
        birthT: clock.t - age * clock.yearSeconds, parents: [mom, dad], ...spawn(homeAngle), homeAngle,
      });
      mom.children.push(child); dad.children.push(child);
    }
  }
  // avós / sábios solitários e um jovem sem família
  const elders = [rng.range(58, 74), rng.range(60, 78)];
  elders.forEach((age, i) => {
    const a = rng.range(0, Math.PI * 2);
    make({ name: phon.name(), surname: phon.name(), genome: randomGenome(rng), birthT: clock.t - age * clock.yearSeconds, ...spawn(a), homeAngle: a });
  });
  const a = rng.range(0, Math.PI * 2);
  make({ name: phon.name(), surname: phon.name(), genome: randomGenome(rng), birthT: clock.t - rng.range(17, 24) * clock.yearSeconds, ...spawn(a), homeAngle: a });
  return people;
}

const clampAge = (a) => Math.min(60, Math.max(19, a));
