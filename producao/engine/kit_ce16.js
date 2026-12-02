// kit_ce16.js — ELENCO DE ESTUDANTES GERADO (y1..y36): combinações de tom de pele, cor/estilo de cabelo, acessórios, olhos, nariz, uniforme (colete/blusa), altura.
// Resolve "estudantes repetidos": CE.extras escolhe SEM repetir rostos no mesmo plano e rotaciona o conjunto entre planos. Ativo a partir de ?s=c6.
(function (G) {
  if (typeof SQ !== 'undefined' && SQ < 'c6') return;
  const { f, rnd, shade, NAVY } = G.L; const CE = G.CE, CH = G.CH, CAST = CH.CAST; const O = (c = NAVY, w = 3) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const SKIN = ['#f3cfae', '#e9b994', '#d9a47e', '#c58a64', '#a8683f', '#8a5a3d', '#6e4430', '#f0c7a5', '#b9774f', '#7a4a32'];
  const HAIR = ['#1c1618', '#2a1b1d', '#4a2c1c', '#6a3a18', '#8a5a2a', '#b4572f', '#d9a63a', '#e8d27a', '#7a4a8a', '#2a4a6a'];
  const STY = ['short', 'curly', 'bun', 'short', 'curly', 'bun', 'short'];
  const COL = ['#c9473b', '#5a8ad0', '#7fc8ff', '#ffd36a', '#ff9ec0', '#8ed05e', '#c9a0ff', '#ff8a3a', '#3fb8a8'];
  const ACC = {
    none: () => '',
    cap: col => c => `<path d="M${f(-c.W)},${f(-c.H * 0.62)} C${f(-c.W)},${f(-c.H * 1.15)} ${f(c.W)},${f(-c.H * 1.15)} ${f(c.W)},${f(-c.H * 0.62)}Z" fill="${col}" ${O(NAVY, 3.2)}/><path d="M${f(-c.W * 0.1)},${f(-c.H * 0.68)} Q${f(c.W * 0.9)},${f(-c.H * 0.5)} ${f(c.W * 1.35)},${f(-c.H * 0.7)} Q${f(c.W)},${f(-c.H * 0.82)} ${f(c.W * 0.1)},${f(-c.H * 0.86)}Z" fill="${shade(col, -0.2)}" ${O(NAVY, 3)}/>`,
    band: col => c => `<path d="M${f(-c.W * 0.95)},${f(-c.H * 0.7)} Q0,${f(-c.H * 1.0)} ${f(c.W * 0.95)},${f(-c.H * 0.7)}" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/>`,
    bow: col => c => `<g transform="translate(${f(c.W * 0.62)},${f(-c.H * 0.98)}) rotate(24)"><path d="M0,0 L-16,-10 L-16,10Z M0,0 L16,-10 L16,10Z" fill="${col}" ${O(NAVY, 2.6)}/><circle r="4.6" fill="${shade(col, 0.2)}" ${O(NAVY, 2.2)}/></g>`,
    pig: col => c => [-1, 1].map(s => `<ellipse cx="${f(s * c.W * 1.08)}" cy="${f(-c.H * 0.5)}" rx="15" ry="26" transform="rotate(${s * -14} ${f(s * c.W * 1.08)} ${f(-c.H * 0.5)})" fill="${c.hair}" ${O(NAVY, 3)}/><rect x="${f(s * c.W * 0.98 - 6)}" y="${f(-c.H * 0.62)}" width="12" height="9" rx="3" fill="${col}" ${O(NAVY, 2)}/>`).join(''),
    pony: col => c => `<ellipse cx="${f(c.W * 0.92)}" cy="${f(-c.H * 0.86)}" rx="17" ry="30" transform="rotate(-24 ${f(c.W * 0.92)} ${f(-c.H * 0.86)})" fill="${c.hair}" ${O(NAVY, 3)}/><rect x="${f(c.W * 0.76)}" y="${f(-c.H * 0.98)}" width="14" height="10" rx="3" fill="${col}" ${O(NAVY, 2)} transform="rotate(-24 ${f(c.W * 0.8)} ${f(-c.H * 0.94)})"/>`,
    phones: col => c => `<path d="M${f(-c.W * 1.02)},${f(-c.H * 0.2)} C${f(-c.W * 1.1)},${f(-c.H * 1.25)} ${f(c.W * 1.1)},${f(-c.H * 1.25)} ${f(c.W * 1.02)},${f(-c.H * 0.2)}" stroke="#2a2a34" stroke-width="7" fill="none"/>` + [-1, 1].map(s => `<rect x="${f(s * c.W * 1.02 - 9)}" y="${f(-c.H * 0.34)}" width="18" height="30" rx="8" fill="${col}" ${O(NAVY, 2.6)}/>`).join(''),
    beanie: col => c => `<path d="M${f(-c.W * 1.02)},${f(-c.H * 0.5)} C${f(-c.W * 1.1)},${f(-c.H * 1.3)} ${f(c.W * 1.1)},${f(-c.H * 1.3)} ${f(c.W * 1.02)},${f(-c.H * 0.5)}Z" fill="${col}" ${O(NAVY, 3.2)}/><path d="M${f(-c.W * 1.04)},${f(-c.H * 0.56)} Q0,${f(-c.H * 0.42)} ${f(c.W * 1.04)},${f(-c.H * 0.56)} L${f(c.W * 1.04)},${f(-c.H * 0.4)} Q0,${f(-c.H * 0.26)} ${f(-c.W * 1.04)},${f(-c.H * 0.4)}Z" fill="${shade(col, -0.2)}" ${O(NAVY, 3)}/><circle cx="0" cy="${f(-c.H * 1.22)}" r="9" fill="${shade(col, 0.3)}" ${O(NAVY, 2.4)}/>`,
    puff: col => c => `<circle cx="0" cy="${f(-c.H * 1.18)}" r="${f(c.W * 0.62)}" fill="${c.hair}" ${O(NAVY, 3.4)}/><path d="M${f(-c.W * 0.6)},${f(-c.H * 0.86)} Q0,${f(-c.H * 0.7)} ${f(c.W * 0.6)},${f(-c.H * 0.86)}" stroke="${col}" stroke-width="8" fill="none" stroke-linecap="round"/>`
  };
  const KEYS = ['none', 'cap', 'band', 'bow', 'pig', 'pony', 'phones', 'beanie', 'puff', 'none'];
  const VEST = [null, '#2a4a8a', '#8a2a3a', '#2a7a5a', '#6a4a8a', null];
  const N = 36; const names = [];
  for (let i = 1; i <= N; i++) { const r = k => rnd(i * 13.7 + k * 3.1), pick = (a, k) => a[Math.floor(r(k) * a.length) % a.length]; const girl = r(1) > 0.5, st = pick(STY, 2), acc = pick(KEYS, 3), col = pick(COL, 4);
    let style = st, hatFn = ACC[acc](col); if (acc === 'cap' || acc === 'beanie') style = 'short'; if (acc === 'puff') style = 'short'; if (acc === 'pig' || acc === 'pony') style = girl ? 'short' : 'curly';
    const vest = pick(VEST, 5), name = 'y' + i; names.push(name);
    CAST[name] = Object.assign({ v2: 1, handFn: CAST.manu.handFn, torsoFn: CAST.x1.torsoFn, cloth: vest ? shade(vest, 0.55) : '#f7f3ea', cloth2: vest ? shade(vest, 0.2) : '#d8d0c0', W: 56 + Math.floor(r(6) * 6), H: 52 + Math.floor(r(7) * 4), limb: [34, 32, 19], torso: 'uniform', collar: vest || pick(['#2a4a8a', '#2a4a8a', '#8a2a3a', '#2a7a5a'], 8), shoe: pick(['#e8e8ee', '#e8e8ee', '#d94b3c', '#2a2a34', '#5a8ad0', '#ffd36a'], 9), sock: '#fff', brow: '#2a1b1d', nose: 0.8 + r(10) * 0.6, eyeK: 0.9 + r(11) * 0.2,
      skin: pick(SKIN, 12), hair: pick(HAIR, 13), style, hatFn, glasses: r(14) > 0.78 ? 1 : 0, lash: girl ? 1 : 0, lashes: girl ? 1 : 0, freckleN: r(15) > 0.8 ? 1 : 0, blush: 0.6 },
      girl ? { skirt: pick(['#2c3f7a', '#6a2a4a', '#2a6a4a', '#4a3a6a'], 16) } : { pants: pick(['#3a4a7a', '#4a4a58', '#3a5a6a'], 17) });
    CE.HT[name] = 0.95 + Math.floor(r(18) * 9) / 100; }
  CE.POOL = ['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8', 'x9', 'bia', 'leo'].concat(names);
  CE.pickStudents = (seed, n, avoid = []) => { const ids = CE.POOL.filter(c => !avoid.includes(c)), out = []; let k = Math.floor(rnd(seed * 1.7 + 3) * ids.length); while (out.length < n && out.length < ids.length) { const c = ids[k % ids.length]; if (!out.includes(c)) out.push(c); k += 5 + Math.floor(rnd(seed + out.length) * 4); } return out; };
  const ex0 = CE.extras;
  CE.extras = (scn, t, n = 5, seed = 1, mains = []) => { if (scn === 'rua') { const slots = [[60, 512], [175, 530], [300, 508], [420, 526], [520, 514]], close = mains.filter(m => m.y < 800).map(m => m.x), picks0 = CE.pickStudents(seed, 5, mains.map(m => m.c).concat(['x1', 'x5', 'x6'])), out = []; slots.forEach(([sx, sy], i) => { if (out.length >= n) return; const r1 = rnd(seed + i * 3.1), moving = r1 > 0.4, x = moving ? sx + Math.sin(t * 0.5 + r1 * 6) * 30 : sx; out.push({ c: picks0[i], x, y: sy, flip: moving && Math.cos(t * 0.5 + r1 * 6) < 0 ? -1 : 1, walk: moving ? { ph: (t * 0.7 + r1) % 1, amp: 0.8 } : undefined, expr: r1 > 0.6 ? 'smile' : 'neutral', group: 1 }); }); return out; }
    const base = ex0(scn, t, n, seed, mains), avoid = mains.map(m => m.c); const picks = CE.pickStudents(seed, base.length, avoid.concat(['x1', 'x5', 'x6'])); return base.map((e, i) => Object.assign(e, { c: picks[i] })); };
  G.CE = CE;
})(window);
