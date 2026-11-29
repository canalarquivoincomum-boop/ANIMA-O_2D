import * as THREE from 'three';
import { clamp, lerp, smooth } from '../core/rng.js';
import { gene } from './genome.js';

const lerpStops = (stops, t) => {
  t = clamp(t) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(t));
  return new THREE.Color(stops[i]).lerp(new THREE.Color(stops[i + 1]), t - i);
};
const SKIN = [0x3b2416, 0x6a4127, 0x9d6a3d, 0xd2a073, 0xeec9a2, 0xf6dcc6];
const HAIR = [0x0e0a09, 0x28190f, 0x4a2f1c, 0x7a4a24, 0xa8742f, 0xd1a85a, 0xe6cd92];
const EYES = [0x3a2417, 0x5b3a1e, 0x4f6b3a, 0x4a7a9a, 0x7d8a96];

const GROWTH = [[0, 0.3], [1, 0.45], [4, 0.6], [8, 0.72], [12, 0.82], [15, 0.92], [18, 0.99], [20, 1]];
export function growth(age) {
  for (let i = 1; i < GROWTH.length; i++) {
    if (age <= GROWTH[i][0]) { const [a0, v0] = GROWTH[i - 1], [a1, v1] = GROWTH[i]; return lerp(v0, v1, (age - a0) / (a1 - a0)); }
  }
  return 1;
}

// Corpo concreto de uma pessoa numa idade: tamanho, peso, força, velocidade.
export function phenotype(genome, age, o = {}) {
  const fit = o.fitness ?? 0.4, frail = o.frail ? 0.85 : 1;
  const male = genome.sex === 'M';
  const g = (n) => gene(genome, n);
  const adultH = male ? lerp(1.6, 1.93, g('height')) : lerp(1.47, 1.78, g('height'));
  const fr = growth(age);
  const heightM = adultH * fr;
  const adultBmi = lerp(18.2, 31, g('build')) * (male ? 1.02 : 0.97);
  const bmi = lerp(15.2, adultBmi, smooth(1, 17, age));
  const mass = bmi * heightM * heightM * (1 + 0.07 * (fit - 0.4));
  const radius = clamp(0.075 + 0.17 * Math.sqrt(mass / 62) * (heightM / 1.7) ** 0.35, 0.1, 0.42);
  const elder = 1 - smooth(55, 88, age) * 0.55;
  const strength = clamp((0.25 + g('vigor') * 0.75) * (male ? 1.15 : 0.9) * Math.pow(mass / 70, 0.67) * fr * fr * elder * (0.75 + 0.5 * fit) * frail * 70, 3, 140); // kg que consegue erguer
  const agility = clamp((0.3 + g('agility') * 0.7) * (0.6 + 0.4 * fr) * elder);
  const walkSpeed = clamp((1.05 + 0.5 * g('agility') + 0.25 * g('vigor')) * (0.55 + 0.45 * fr) * (0.55 + 0.45 * elder) * (0.92 + 0.1 * fit) * (frail > 0.9 ? 1 : 0.9), 0.5, 1.9);
  const grey = smooth(44, 75, age);
  return {
    sex: genome.sex, age, adultH, growth: fr, heightM, mass, bmi, radius, strength, agility, walkSpeed,
    build: g('build'), skin: lerpStops(SKIN, g('skin')),
    hair: lerpStops(HAIR, g('hairLight') * 0.97).lerp(new THREE.Color(0x9a2f14), smooth(0.84, 0.97, g('hairHue')) * 0.85).lerp(new THREE.Color(0xc9c9c9), grey),
    eyes: lerpStops(EYES, g('eyeHue')),
    isChild: age < 13, isElder: age > 62,
  };
}

const HAIR_F = [['long', 0.32], ['braid', 0.2], ['bun', 0.2], ['short', 0.14], ['curly', 0.14]];
const HAIR_M = [['short', 0.42], ['long', 0.18], ['curly', 0.14], ['bald', 0.1], ['bun', 0.08], ['braid', 0.08]];

// Estilo individual (penteado, barba, gosto para roupas). A cultura poderá mudar isso depois.
export function makeLook(genome, rng) {
  const g = (n) => gene(genome, n);
  const table = genome.sex === 'F' ? HAIR_F : HAIR_M;
  const roll = clamp(g('hairStyle') * 0.55 + rng.float() * 0.45);
  let acc = 0, hairStyle = table[0][0];
  for (const [s, w] of table) { acc += w; if (roll <= acc) { hairStyle = s; break; } }
  const beard = genome.sex === 'M' && g('beard') > 0.52 ? (rng.chance(0.5) ? 'full' : 'goatee') : 'none';
  // tinturas naturais: o gosto herdado puxa a escolha, mas há sempre variedade
  const DYES = [[0.1, 0.62, 0.45], [0.01, 0.55, 0.38], [0.62, 0.5, 0.32], [0.3, 0.4, 0.33], [0.12, 0.82, 0.5], [0.82, 0.35, 0.3], [0.5, 0.45, 0.33], [0.07, 0.4, 0.28], [0.97, 0.5, 0.55], [0.1, 0.25, 0.75], [0.7, 0.3, 0.45], [0.03, 0.75, 0.45]];
  const d = DYES[Math.floor(clamp(g('taste') * 0.5 + rng.float() * 0.5) * DYES.length) % DYES.length];
  const dyeB = DYES[(DYES.indexOf(d) + 3 + rng.int(0, 5)) % DYES.length];
  return {
    hairStyle, beard,
    cloth: { hue: d[0], sat: clamp(d[1] + rng.gauss(0, 0.05), 0.1, 0.9), light: clamp(d[2] + rng.gauss(0, 0.05), 0.2, 0.8), accentHue: dyeB[0] },
    leather: rng.range(0.28, 0.42),
    cape: rng.chance(0.45),
  };
}
