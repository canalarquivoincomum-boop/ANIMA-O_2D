import { clamp } from '../core/rng.js';

// [id, tradução, classe, frequência (3 = muito usada => palavra curta)]
const C = [
  ['EU', 'eu', 3], ['VOCE', 'você', 3], ['NOS', 'nós', 2], ['ELE', 'ele', 2],
  ['NAO', 'não', 3], ['SIM', 'sim', 3], ['MUITO', 'muito', 2], ['OI', 'olá', 3], ['OBRIGADO', 'obrigado', 3], ['DESCULPA', 'desculpa', 2], ['HAHA', 'haha', 3], ['CUIDADO', 'cuidado', 2],
  ['COMER', 'comer', 3], ['DORMIR', 'dormir', 3], ['TRABALHAR', 'trabalhar', 3], ['IR', 'ir', 3], ['VIR', 'vir', 3], ['DAR', 'dar', 3], ['CONSTRUIR', 'construir', 2], ['CORTAR', 'cortar', 2],
  ['COLHER', 'colher', 2], ['COZINHAR', 'cozinhar', 2], ['ENSINAR', 'ensinar', 2], ['APRENDER', 'aprender', 2], ['BRINCAR', 'brincar', 2], ['AMAR', 'amar', 2], ['AJUDAR', 'ajudar', 2], ['VER', 'ver', 3],
  ['QUERER', 'querer', 3], ['TER', 'ter', 3], ['PESCAR', 'pescar', 1], ['SUMIR', 'sumir', 1], ['DESCANSAR', 'descansar', 2], ['CHORAR', 'chorar', 1],
  ['COMIDA', 'comida', 3], ['AGUA', 'água', 3], ['FOGO', 'fogo', 3], ['LENHA', 'lenha', 2], ['ARVORE', 'árvore', 2], ['CASA', 'casa', 2], ['CRIANCA', 'criança', 3], ['MAE', 'mãe', 3], ['PAI', 'pai', 3],
  ['AMIGO', 'amigo', 2], ['SOL', 'sol', 3], ['LUA', 'lua', 3], ['ESTRELA', 'estrela', 2], ['CHUVA', 'chuva', 3], ['TEMPESTADE', 'tempestade', 1], ['RIO', 'rio', 2], ['FOME', 'fome', 2],
  ['NOITE', 'noite', 3], ['DIA', 'dia', 3], ['PEDRA', 'pedra', 2], ['FRUTA', 'fruta', 2], ['PEIXE', 'peixe', 2], ['IDEIA', 'ideia', 1], ['MEDO', 'medo', 2], ['FRIO', 'frio', 2],
  ['CANSACO', 'cansaço', 2], ['MORTE', 'morte', 2], ['VENTO', 'vento', 2], ['NEVE', 'neve', 1], ['FLOR', 'flor', 2], ['NOME', 'nome', 2], ['ALDEIA', 'aldeia', 2], ['LIDER', 'líder', 1], ['CHEFE', 'chefe', 1],
  ['BOM', 'bom', 3], ['RUIM', 'ruim', 3], ['GRANDE', 'grande', 2], ['PEQUENO', 'pequeno', 2], ['FORTE', 'forte', 2], ['FELIZ', 'feliz', 2], ['TRISTE', 'triste', 2], ['BRAVO', 'bravo', 2], ['PREGUICOSO', 'preguiçoso', 1], ['BONITO', 'bonito', 2],
  ['HOJE', 'hoje', 2], ['AGORA', 'agora', 2],
];
export const CONCEPTS = new Map(C.map(([id, pt, f]) => [id, { id, pt, f }]));

// Atos de fala: tokens por papel (S sujeito, V verbo, O objeto/predicado, A adjetivo, N negação, X interjeição) + tradução.
// A tradução recebe parâmetros (nomes, significados) para soar natural.
export const ACTS = {
  greet: { t: [['X', 'OI']], pt: (q) => (q.name ? `Olá, ${q.name}!` : 'Olá!') },
  morning: { t: [['X', 'DIA'], ['A', 'BOM']], pt: () => 'Bom dia!' },
  hungry: { t: [['S', 'EU'], ['V', 'TER'], ['O', 'FOME']], pt: () => 'Estou com fome.' },
  tired: { t: [['S', 'EU'], ['V', 'TER'], ['O', 'CANSACO']], pt: () => 'Estou cansado.' },
  cold: { t: [['S', 'EU'], ['V', 'TER'], ['O', 'FRIO']], pt: () => 'Que frio…' },
  scared: { t: [['S', 'EU'], ['V', 'TER'], ['O', 'MEDO']], pt: () => 'Tenho medo!' },
  happy: { t: [['S', 'EU'], ['O', 'FELIZ']], pt: () => 'Estou feliz!' },
  sad: { t: [['S', 'EU'], ['O', 'TRISTE']], pt: () => 'Estou triste…' },
  angry: { t: [['S', 'EU'], ['O', 'BRAVO']], pt: () => 'Estou furioso!' },
  workCall: { t: [['S', 'NOS'], ['V', 'TRABALHAR']], pt: () => 'Vamos trabalhar!' },
  complain: { t: [['S', 'VOCE'], ['N', 'NAO'], ['V', 'TRABALHAR']], pt: (q) => `${q.name}, você não trabalha!` },
  lazy: { t: [['S', 'VOCE'], ['O', 'PREGUICOSO']], pt: (q) => `${q.name}, você é preguiçoso!` },
  sorry: { t: [['X', 'DESCULPA']], pt: () => 'Desculpe…' },
  willHelp: { t: [['S', 'EU'], ['V', 'AJUDAR'], ['X', 'AGORA']], pt: () => 'Eu ajudo agora.' },
  retort: { t: [['S', 'EU'], ['V', 'TRABALHAR'], ['A', 'MUITO']], pt: () => 'Eu trabalho muito!' },
  thanks: { t: [['X', 'OBRIGADO']], pt: () => 'Obrigado!' },
  love: { t: [['S', 'EU'], ['V', 'AMAR'], ['O', 'VOCE']], pt: () => 'Eu amo você.' },
  friend: { t: [['S', 'VOCE'], ['O', 'AMIGO'], ['A', 'BOM']], pt: () => 'Você é um bom amigo.' },
  strong: { t: [['S', 'VOCE'], ['O', 'FORTE']], pt: () => 'Como você é forte!' },
  joke: { t: [['X', 'HAHA']], pt: () => 'Haha!' },
  shareFood: { t: [['S', 'EU'], ['V', 'DAR'], ['O', 'COMIDA']], pt: () => 'Tome, coma isto.' },
  foodGood: { t: [['S', 'COMIDA'], ['O', 'BOM']], pt: () => 'A comida está boa.' },
  fireGood: { t: [['S', 'FOGO'], ['O', 'BOM']], pt: () => 'O fogo está bom.' },
  storm: { t: [['S', 'TEMPESTADE'], ['A', 'GRANDE']], pt: () => 'Uma grande tempestade!' },
  rain: { t: [['X', 'CHUVA']], pt: () => 'Chuva!' },
  star: { t: [['V', 'VER'], ['O', 'ESTRELA']], pt: () => 'Olhem, uma estrela!' },
  sunGone: { t: [['S', 'SOL'], ['V', 'SUMIR']], pt: () => 'O sol sumiu!' },
  baby: { t: [['S', 'CRIANCA'], ['O', 'BONITO']], pt: () => 'Que criança linda!' },
  mourn: { t: [['S', 'MORTE'], ['O', 'TRISTE']], pt: () => 'A morte é triste…' },
  cry: { t: [['V', 'CHORAR']], pt: () => 'Buá…' },
  idea: { t: [['S', 'EU'], ['V', 'TER'], ['O', 'IDEIA']], pt: () => 'Tive uma ideia!' },
  teach: { t: [['S', 'EU'], ['V', 'ENSINAR'], ['O', 'VOCE']], pt: () => 'Vou ensinar você.' },
  learn: { t: [['S', 'EU'], ['V', 'APRENDER']], pt: () => 'Estou aprendendo!' },
  build: { t: [['S', 'NOS'], ['V', 'CONSTRUIR'], ['O', 'CASA']], pt: () => 'Vamos construir uma casa.' },
  come: { t: [['S', 'VOCE'], ['V', 'VIR']], pt: () => 'Venha cá.' },
  play: { t: [['S', 'NOS'], ['V', 'BRINCAR']], pt: () => 'Vamos brincar!' },
  help: { t: [['S', 'EU'], ['V', 'AJUDAR'], ['O', 'VOCE']], pt: () => 'Eu ajudo você.' },
  wantFood: { t: [['S', 'EU'], ['V', 'QUERER'], ['O', 'COMIDA']], pt: () => 'Quero comida.' },
  yes: { t: [['X', 'SIM']], pt: () => 'Sim.' },
  no: { t: [['S', 'EU'], ['N', 'NAO'], ['V', 'QUERER']], pt: () => 'Eu não quero.' },
  fish: { t: [['S', 'EU'], ['V', 'TER'], ['O', 'PEIXE']], pt: () => 'Peguei um peixe!' },
  careful: { t: [['X', 'CUIDADO']], pt: () => 'Cuidado!' },
  goodDay: { t: [['S', 'DIA'], ['O', 'BOM']], pt: () => 'Que dia bom.' },
  badDay: { t: [['S', 'DIA'], ['O', 'RUIM']], pt: () => 'Que dia ruim.' },
  nameBaby: { t: [['S', 'NOME'], ['X', '#name']], pt: (q) => `O nome dele é ${q.name} ("${q.meaning}").` },
  chief: { t: [['S', 'NOS'], ['V', 'QUERER'], ['O', 'LIDER']], pt: (q) => `Queremos ${q.name} como líder.` },
  bigIdea: { t: [['S', 'EU'], ['V', 'TER'], ['O', 'IDEIA'], ['A', 'GRANDE']], pt: () => 'Tive uma grande ideia!' },
  strongWind: { t: [['S', 'VENTO'], ['A', 'GRANDE']], pt: () => 'Que vento forte!' },
  snow: { t: [['X', 'NEVE'], ['O', 'FRIO']], pt: () => 'Neve! Que frio.' },
  rest: { t: [['S', 'EU'], ['V', 'DESCANSAR']], pt: () => 'Vou descansar um pouco.' },
  letsEat: { t: [['S', 'NOS'], ['V', 'COMER']], pt: () => 'Vamos comer!' },
};

const NAME_POOL = [
  ['SOL', 'Sol'], ['LUA', 'Lua'], ['ESTRELA', 'Estrela'], ['CHUVA', 'Chuva'], ['RIO', 'Rio'], ['VENTO', 'Vento'], ['FOGO', 'Fogo'], ['FLOR', 'Flor'], ['ARVORE', 'Árvore'],
  ['PEDRA', 'Pedra'], ['FORTE', 'Forte'], ['FELIZ', 'Feliz'], ['BOM', 'Bondade'], ['NEVE', 'Neve'], ['TEMPESTADE', 'Tempestade'], ['PEIXE', 'Peixe'], ['DIA', 'Dia'], ['NOITE', 'Noite'], ['BONITO', 'Beleza'],
];

export class Language {
  constructor(rng, phon) {
    this.rng = rng; this.phon = phon;
    this.grammar = { order: rng.pick(['SVO', 'SOV', 'VSO']), adjAfter: rng.chance(0.55), negAfter: rng.chance(0.4) };
    this.used = new Map();    // palavra -> conceito (evita homônimos acidentais)
    this.cache = null; this.cacheT = -1e9;
  }

  invent(cid) {
    const f = CONCEPTS.get(cid)?.f ?? 2;
    for (let tries = 0; tries < 12; tries++) {
      const w = this.phon.word(f >= 3 ? 1 + (this.rng.chance(0.3) ? 1 : 0) : f === 2 ? 2 : this.rng.int(2, 3));
      if (!this.used.has(w)) { this.used.set(w, cid); return w; }
    }
    return this.phon.word(3);
  }

  tbl(p, cid) {
    if (!p.lex) p.lex = new Map();
    let t = p.lex.get(cid);
    if (!t) { t = new Map(); p.lex.set(cid, t); }
    return t;
  }

  // melhor palavra que a pessoa conhece; se não houver, adota a de quem está perto ou inventa
  word(p, cid, near) {
    const t = this.tbl(p, cid);
    let best = null, bs = -1;
    for (const [w, s] of t) if (s > bs) { bs = s; best = w; }
    if (best) return best;
    if (near && near.length && this.rng.chance(0.8)) {
      const o = this.rng.pick(near);
      const ow = o.lex?.get(cid);
      if (ow && ow.size) { let b2 = null, s2 = -1; for (const [w, s] of ow) if (s > s2) { s2 = s; b2 = w; } if (b2) { t.set(b2, 0.4); return b2; } }
    }
    const w = this.invent(cid);
    t.set(w, 0.5);
    return w;
  }

  // jogo de nomear: o ouvinte aprende (ou reforça) a palavra do falante
  hear(listener, cid, word, speaker) {
    const lt = this.tbl(listener, cid);
    const st = this.tbl(speaker, cid);
    if (lt.has(word)) {
      lt.set(word, Math.min(1, lt.get(word) + 0.18)); st.set(word, Math.min(1, (st.get(word) || 0.3) + 0.12));
      for (const [w, s] of lt) if (w !== word) lt.set(w, Math.max(0, s - 0.08));
      for (const [w, s] of st) if (w !== word) st.set(w, Math.max(0, s - 0.06));
    } else {
      lt.set(word, 0.3);
      if (lt.size > 1) st.set(word, Math.max(0, (st.get(word) || 0.5) - 0.04));
      if (lt.size > 4) { let worst = null, ws = 9; for (const [w, s] of lt) if (s < ws) { ws = s; worst = w; } lt.delete(worst); }
    }
  }

  // Monta uma frase na língua da aldeia. Retorna { text, pt }.
  say(speaker, act, params = {}, hearers = []) {
    const def = ACTS[act];
    if (!def) return null;
    const parts = { S: [], V: [], O: [], A: [], N: [], X: [] };
    const used = [];
    for (const [role, cid] of def.t) {
      let w;
      if (cid === '#name') continue;
      w = this.word(speaker, cid, hearers); used.push([cid, w]);
      parts[role].push(w);
    }
    const g = this.grammar;
    const nounPhrase = (x) => (g.adjAfter ? [...x, ...parts.A] : [...parts.A, ...x]);
    let S = parts.S, O = parts.O, adjDone = false;
    if (parts.A.length) { if (O.length) { O = nounPhrase(O); adjDone = true; } else if (S.length) { S = nounPhrase(S); adjDone = true; } }
    const V = g.negAfter ? [...parts.V, ...parts.N] : [...parts.N, ...parts.V];
    const verbPart = parts.V.length ? V : parts.N;
    const seq = g.order === 'SOV' ? [S, O, verbPart] : g.order === 'VSO' ? [verbPart, S, O] : [S, verbPart, O];
    let words = [...parts.X, ...seq.flat()];
    if (parts.A.length && !adjDone) words = [...words, ...parts.A];
    if (params.nameWord) words.push(params.nameWord);
    if (params.vocative) words.unshift(params.vocative + ',');
    let text = words.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
    text = text.charAt(0).toUpperCase() + text.slice(1);
    const exclaim = ['workCall', 'complain', 'lazy', 'scared', 'angry', 'joke', 'star', 'sunGone', 'storm', 'careful', 'baby', 'idea', 'bigIdea', 'rain', 'play', 'letsEat', 'fish', 'happy', 'thanks', 'strongWind'].includes(act);
    text += exclaim ? '!' : act === 'cold' || act === 'sad' || act === 'mourn' || act === 'cry' || act === 'sorry' ? '…' : '.';
    for (const h of hearers) for (const [cid, w] of used) this.hear(h, cid, w, speaker);
    return { text, pt: def.pt(params), act };
  }

  // Nome de bebê com significado, escolhido conforme as circunstâncias do nascimento.
  babyName(mother, ctx) {
    const env = ctx.env, h = ctx.clock.hour, season = ctx.clock.season;
    const weights = NAME_POOL.map(([cid, pt]) => {
      let w = 1;
      if (cid === 'CHUVA' && env.weather.rain > 0.2 && season !== 3) w += 8;
      if (cid === 'TEMPESTADE' && env.weather.rain > 0.7) w += 8;
      if (cid === 'NEVE' && env.weather.rain > 0.2 && season === 3) w += 10;
      if ((cid === 'LUA' || cid === 'ESTRELA' || cid === 'NOITE') && (h > 20 || h < 5)) w += 5;
      if ((cid === 'SOL' || cid === 'DIA') && h > 6 && h < 18) w += 3;
      if (cid === 'FLOR' && season === 0) w += 4;
      if (cid === 'FOGO' && (season === 3 || h > 20)) w += 2;
      if (cid === 'VENTO' && env.weather.wind > 0.7) w += 6;
      if (cid === 'RIO' && ctx.terrain.isWater(mother.x + 8, mother.z + 8)) w += 1;
      return w;
    });
    const i = ctx.rng.weighted(NAME_POOL.map((_, k) => k), (k) => weights[k]);
    const [cid, ptName] = NAME_POOL[i];
    const word = this.word(mother, cid, []);
    return { name: word.charAt(0).toUpperCase() + word.slice(1), meaning: ptName, cid };
  }

  // Consenso do vocabulário da aldeia (para o dicionário): palavra dominante e % de pessoas que a usam.
  consensus(people, now) {
    if (this.cache && now - this.cacheT < 8) return this.cache;
    const rows = [];
    for (const [cid, c] of CONCEPTS) {
      const votes = new Map(); let n = 0;
      for (const p of people) {
        const t = p.lex?.get(cid); if (!t || !t.size) continue;
        let best = null, bs = -1; for (const [w, s] of t) if (s > bs) { bs = s; best = w; }
        votes.set(best, (votes.get(best) || 0) + 1); n++;
      }
      if (!n) continue;
      let top = null, tv = 0; for (const [w, v] of votes) if (v > tv) { tv = v; top = w; }
      rows.push({ cid, pt: c.pt, word: top, share: tv / people.length, known: n });
    }
    rows.sort((a, b) => b.known - a.known || a.pt.localeCompare(b.pt));
    this.cache = rows; this.cacheT = now;
    return rows;
  }
  agreement(people, now) {
    const r = this.consensus(people, now);
    if (!r.length) return 0;
    return r.reduce((a, x) => a + x.share, 0) / r.length;
  }
}
