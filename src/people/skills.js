import { clamp } from '../core/rng.js';
import { gene } from './genome.js';

export const SKILLS = {
  forage: 'Coleta', wood: 'Lenha', build: 'Construção', cook: 'Culinária', fish: 'Pesca',
  teach: 'Ensino', study: 'Estudo', care: 'Cuidado', fight: 'Vigor',
};
const ROLE = {
  forage: ['Coletor', 'Coletora'], wood: ['Lenhador', 'Lenhadora'], build: ['Construtor', 'Construtora'], cook: ['Cozinheiro', 'Cozinheira'],
  fish: ['Pescador', 'Pescadora'], teach: ['Professor', 'Professora'], study: ['Estudioso', 'Estudiosa'], care: ['Cuidador', 'Cuidadora'], fight: ['Atleta', 'Atleta'],
};

// Aptidão natural (0.4–1.3): vem da genética, não do nascimento social.
export function aptitude(p, skill) {
  const g = (n) => gene(p.genome, n);
  const v = {
    forage: g('agility') * 0.5 + g('curiosity') * 0.5,
    wood: g('vigor') * 0.7 + g('build') * 0.3,
    build: g('intellect') * 0.5 + g('vigor') * 0.5,
    cook: g('empathy') * 0.4 + g('curiosity') * 0.6,
    fish: g('agility') * 0.4 + (1 - g('temper')) * 0.6,
    teach: g('empathy') * 0.4 + g('intellect') * 0.4 + g('sociability') * 0.2,
    study: g('intellect') * 0.6 + g('curiosity') * 0.4,
    care: g('empathy') * 0.7 + (1 - g('laziness')) * 0.3,
    fight: g('vigor') * 0.6 + g('courage') * 0.4,
  }[skill];
  return 0.4 + v * 0.9;
}

// Praticar melhora a habilidade (mais rápido para jovens e para quem tem aptidão).
export function gain(p, skill, amount) {
  const age = p.age, young = age < 18 ? 1.6 : age < 40 ? 1 : age < 60 ? 0.7 : 0.45;
  const before = p.skills[skill];
  p.skills[skill] = clamp(before + amount * aptitude(p, skill) * young * (1 - before / 115), 0, 100);
  p.practice[skill] = (p.practice[skill] || 0) + amount;
  if (Math.floor(p.skills[skill] / 10) > Math.floor(before / 10) && p.skills[skill] >= 20) {
    p.ctx.log({ icon: '📈', text: `${p.name} melhorou em ${SKILLS[skill].toLowerCase()} (nível ${Math.floor(p.skills[skill])})`, key: `skill${p.id}${skill}`, every: 60 });
    p.addMemory('📈', `Ficou muito melhor em ${SKILLS[skill].toLowerCase()}`);
  }
}

// O "papel" emerge do que a pessoa mais faz — ninguém nasce com ele.
export function roleOf(p) {
  if (p.age < 5) return 'Bebê';
  if (p.age < 13) return 'Criança';
  const log = p.workLog; let tot = 0, top = null, tv = 0;
  for (const k in log) { tot += log[k]; if (log[k] > tv) { tv = log[k]; top = k; } }
  if (p.age < 17 && tot < 200) return 'Aprendiz';
  if (!top || tot < 80 || tv / tot < 0.22) return p.age > 62 ? 'Ancião' : 'Sem ofício definido';
  return ROLE[top][p.sex === 'F' ? 1 : 0];
}
