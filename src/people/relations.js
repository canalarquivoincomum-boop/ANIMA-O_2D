import { clamp } from '../core/rng.js';

// Vínculo de A por B (cada lado guarda o seu — a afeição pode ser assimétrica).
export function rel(a, b) {
  let r = a.rel.get(b.id);
  if (!r) { r = { aff: 0, trust: 0, love: 0, met: a.ctx.clock.t, last: a.ctx.clock.t, talk: 0 }; a.rel.set(b.id, r); }
  return r;
}
export const aff = (a, b) => a.rel.get(b.id)?.aff ?? 0;

export function bump(a, b, d, o = {}) {
  const r = rel(a, b);
  r.aff = clamp(r.aff + d, -100, 100);
  if (o.trust) r.trust = clamp(r.trust + o.trust, -100, 100);
  if (o.love) r.love = clamp(r.love + o.love, 0, 100);
  r.last = a.ctx.clock.t;
}
// Efeito mútuo, com sensibilidade própria de cada um (empatia amplifica o que sente).
export function bond(a, b, d, o = {}) {
  bump(a, b, d * (0.8 + a.traits.empathy * 0.4), o);
  bump(b, a, d * (0.8 + b.traits.empathy * 0.4), o);
}

function ancestors(p, depth = 4) {
  const m = new Map([[p, 0]]);
  let layer = [p];
  for (let d = 1; d <= depth; d++) {
    const next = [];
    for (const x of layer) for (const par of x.parents || []) { if (!m.has(par)) { m.set(par, d); next.push(par); } }
    layer = next;
  }
  return m;
}
// Coeficiente de parentesco (0.5 pai/filho/irmão, 0.25 avô/tio, 0.125 primo...)
export function kinship(a, b) {
  if (a === b) return 1;
  const A = ancestors(a), B = ancestors(b);
  let r = 0;
  for (const [x, da] of A) { const db = B.get(x); if (db !== undefined) r += Math.pow(0.5, da + db); }
  return r;
}

export function kinLabel(a, b) {
  // o que B é para A
  const fem = b.sex === 'F';
  if (a.partner === b) return a.sex === b.sex ? 'companheiro(a)' : fem ? 'esposa' : 'esposo';
  if (a.parents.includes(b)) return fem ? 'mãe' : 'pai';
  if (b.parents.includes(a)) return fem ? 'filha' : 'filho';
  const k = kinship(a, b);
  if (k >= 0.45) return fem ? 'irmã' : 'irmão';
  if (k >= 0.2) {
    const ga = ancestors(a), gb = ancestors(b);
    if ([...ga].some(([x, d]) => d === 2 && b === x)) return fem ? 'avó' : 'avô';
    if ([...gb].some(([x, d]) => d === 2 && a === x)) return fem ? 'neta' : 'neto';
    return [...ga].some(([x, d]) => d === 2 && b.parents.includes(x)) ? (fem ? 'tia' : 'tio') : (fem ? 'sobrinha' : 'sobrinho');
  }
  if (k >= 0.1) return fem ? 'prima' : 'primo';
  return null;
}

export function bondLabel(a, b) {
  const k = kinLabel(a, b); if (k) return k;
  const r = a.rel.get(b.id); if (!r) return 'desconhecido';
  if (r.love > 60) return 'amor';
  if (r.love > 35) return 'paixão';
  if (r.aff > 65) return 'melhor amigo(a)';
  if (r.aff > 30) return 'amigo(a)';
  if (r.aff < -45) return 'rival';
  if (r.aff < -15) return 'desafeto';
  return 'conhecido(a)';
}
