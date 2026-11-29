import { clamp } from '../core/rng.js';

// Cada gene tem dois alelos (um de cada pai). O valor expresso é a média deles.
export const GENES = [
  // corpo
  'height', 'build', 'skin', 'hairHue', 'hairLight', 'hairStyle', 'beard', 'eyeHue', 'vigor', 'agility',
  // temperamento (tendência herdável, não destino: a vida molda depois)
  'intellect', 'sociability', 'laziness', 'temper', 'empathy', 'ambition', 'curiosity', 'humor', 'courage', 'wanderlust',
  // ritmo e estilo
  'chronotype', 'taste',
];

const bell = (rng) => (rng.float() + rng.float() + rng.float()) / 3;

export function randomGenome(rng, sex) {
  const alleles = {};
  for (const g of GENES) alleles[g] = [bell(rng), bell(rng)];
  return { sex: sex || (rng.chance(0.5) ? 'F' : 'M'), alleles, genius: false };
}

// Filho = um alelo de cada pai + pequenas mutações; raramente nasce um gênio.
export function inherit(mom, dad, rng, { mutRate = 0.12, geniusChance = 1 / 350 } = {}) {
  const alleles = {};
  for (const g of GENES) {
    let a = mom.alleles[g][rng.chance(0.5) ? 0 : 1];
    let b = dad.alleles[g][rng.chance(0.5) ? 0 : 1];
    if (rng.chance(mutRate)) a = clamp(a + rng.gauss(0, 0.09));
    if (rng.chance(mutRate)) b = clamp(b + rng.gauss(0, 0.09));
    if (rng.chance(0.006)) a = rng.float();
    alleles[g] = [a, b];
  }
  const child = { sex: rng.chance(0.5) ? 'F' : 'M', alleles, genius: false };
  if (rng.chance(geniusChance)) {
    child.genius = true;
    child.alleles.intellect = [0.97, 0.99];
    child.alleles.curiosity = [0.9, 0.96];
  }
  return child;
}

export const gene = (genome, name) => (genome.alleles[name][0] + genome.alleles[name][1]) / 2;
