// kit_ce.js — "Cidade Esquisita": elenco ORIGINAL (Nico, vô Zeca, prefeito, palhaço, dona Marta, padeiro, extras), grilos e cenários.
// Mesmo traço/rig do motor (ch.js); nada do cânone do Nando ou de outros canais.
(function (G) {
  const { f, rnd, noise1, E, clamp, lerp, shade, mix, NAVY } = G.L; const { R } = G.SETS; const CH = G.CH, { CAST, path, ell } = CH; const CE = {};
  const hat = {
    top: (c) => { const W = c.W, H = c.H; const hy = -H * 0.9; return `<ellipse cx="0" cy="${f(hy)}" rx="${f(W * 1.0)}" ry="10" fill="#22243c" stroke="${NAVY}" stroke-width="3.4"/>` +
      path(`M${f(-W * 0.66)},${f(hy)} L${f(-W * 0.6)},${f(-H * 2.15)} Q0,${f(-H * 2.28)} ${f(W * 0.6)},${f(-H * 2.15)} L${f(W * 0.66)},${f(hy)}Z`, '#22243c', NAVY, 3.4) +
      `<path d="M${f(-W * 0.65)},${f(hy - 12)} L${f(W * 0.65)},${f(hy - 12)} L${f(W * 0.66)},${f(hy - 1)} L${f(-W * 0.66)},${f(hy - 1)}Z" fill="#c9473d" stroke="${NAVY}" stroke-width="2.6"/>` +
      `<path d="M${f(-W * 0.4)},${f(-H * 1.2)} Q${f(-W * 0.38)},${f(-H * 1.8)} ${f(-W * 0.3)},${f(-H * 2.05)}" stroke="#5a5f8a" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>`; },
    chef: (c) => { const W = c.W, H = c.H; return ell(0, -H * 1.55, W * 0.62, H * 0.52, '#fff', NAVY, 3.2) + ell(-W * 0.5, -H * 1.35, W * 0.38, H * 0.34, '#fff', NAVY, 3.2) + ell(W * 0.5, -H * 1.35, W * 0.38, H * 0.34, '#fff', NAVY, 3.2) +
      path(`M${f(-W * 0.7)},${f(-H * 0.98)} Q0,${f(-H * 1.12)} ${f(W * 0.7)},${f(-H * 0.98)} L${f(W * 0.66)},${f(-H * 1.3)} Q0,${f(-H * 1.4)} ${f(-W * 0.66)},${f(-H * 1.3)}Z`, '#f4f0e6', NAVY, 3.2); },
  };
  Object.assign(CAST, {
    nico: { skin: '#f1bf98', hair: '#c9571f', cloth: '#f2c230', cloth2: '#d09f1c', pants: '#3a5f9a', shoe: '#d94b3c', sock: '#ffffff', W: 60, H: 56, style: 'short', limb: [34, 32, 19], torso: 'jacket', brow: '#a8451a', nose: 1.0, freckles: 1, stripes: 0 },
    zeca: { skin: '#d6a47f', hair: '#ece7de', cloth: '#f0ead8', cloth2: '#c9b48e', pants: '#6a4a3a', shoe: '#4a362c', sock: '#d8d2c6', W: 60, H: 58, style: 'bald', limb: [38, 36, 21], torso: 'coat', mustache: '#f4f0e8', brow: '#cfc8bd', nose: 1.9, wrinkle: 1, glasses: 1 },
    prefeito: { skin: '#cf9b7a', hair: '#2a1b1d', cloth: '#35457f', cloth2: '#26335f', pants: '#26335f', shoe: '#1d1d28', sock: '#1d1d28', W: 64, H: 54, style: 'short', limb: [38, 36, 21], torso: 'coat', mustache: '#2a1b1d', brow: '#2a1b1d', nose: 1.5, hatFn: hat.top },
    palhaco: { skin: '#f6d9c0', hair: '#2ea8d9', cloth: '#e8423f', cloth2: '#b92f2e', pants: '#f2c230', shoe: '#7a3fb0', sock: '#ffffff', W: 62, H: 56, style: 'curly', limb: [36, 34, 20], torso: 'jacket', brow: '#2a1b1d', nose: 1.0, blush: 1,
      faceFn: (c, k, ox) => `<circle cx="${f(ox)}" cy="24" r="10.5" fill="#e0373a" stroke="${NAVY}" stroke-width="2.6"/><circle cx="${f(ox - 3)}" cy="20" r="3" fill="#fff" opacity=".6"/>` },
    marta: { longSleeve: 1, skin: '#c58f6c', hair: '#9a9aa6', cloth: '#4fa3a0', cloth2: '#3a8582', pants: '#5a4a5e', shoe: '#5a4a5e', sock: '#e8e0dc', W: 56, H: 52, style: 'bun', limb: [34, 33, 18], torso: 'dress', brow: '#8a8a95', nose: 1.3, wrinkle: 1, glasses: 1 },
    padeiro: { skin: '#b97a54', hair: '#2a1b1d', cloth: '#f4f0e6', cloth2: '#d9d2c0', pants: '#4a4f6e', shoe: '#3a2b2a', sock: '#d8d2c6', W: 64, H: 54, style: 'short', limb: [38, 36, 21], torso: 'jacket', mustache: '#2a1b1d', brow: '#2a1b1d', nose: 1.6, hatFn: hat.chef },
    e1: { skin: '#8a5a3d', hair: '#1c1618', cloth: '#5a9a6a', cloth2: '#437a52', pants: '#3a3f5a', shoe: '#2a2a30', sock: '#fff', W: 58, H: 54, style: 'short', limb: [34, 32, 19], torso: 'jacket', brow: '#1c1618', nose: 1.0 },
    e2: { skin: '#e0b090', hair: '#8a6a3a', cloth: '#d97b8a', cloth2: '#b8566a', pants: '#4a4a6a', shoe: '#6a4f5e', sock: '#fff', W: 58, H: 54, style: 'bun', limb: [34, 32, 18], torso: 'dress', brow: '#8a6a3a', nose: 1.0, lash: 1 },
    e3: { skin: '#b9774f', hair: '#2a1b1d', cloth: '#7a6fb8', cloth2: '#5e5498', pants: '#3a3f5a', shoe: '#e8e0dc', sock: '#fff', W: 58, H: 54, style: 'curly', limb: [34, 32, 18], torso: 'jacket', brow: '#2a1b1d', nose: 1.0, lash: 1 }
  });

  // ---------- grilos ----------
  // grilo(x, y, s, t, seed, o): o.chirp (asas vibram + arcos de som), o.flip, o.fat (Roberto), o.hat, o.col, o.hop (altura do salto)
  const grilo = (x, y, s = 1, t = 0, seed = 0, o = {}) => {
    const col = o.col || '#4f7a2c', dk = shade(col, -0.35), lt = shade(col, 0.28), fl = o.flip || 1, fat = o.fat ? 1.55 : 1; const hop = o.hop || 0;
    const ch = o.chirp ? Math.sin(t * 46 + seed) : 0; const ant = Math.sin(t * 5 + seed) * 4;
    let g = `<g transform="translate(${f(x)},${f(y - hop)}) scale(${f(s * fl)},${f(s)})">`;
    g += `<ellipse cx="0" cy="${f(2)}" rx="${f(16 * fat)}" ry="3" fill="#000" opacity=".16" transform="translate(0,${f(hop + 14)})"/>`;
    g += `<path d="M-6,4 L-26,${f(-14)} L-16,-16 L2,2Z" fill="${dk}" stroke="${NAVY}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-26,-14 L-32,12 L-24,12 L-18,-4" fill="${dk}" stroke="${NAVY}" stroke-width="2.4" stroke-linejoin="round"/>`;
    g += `<path d="M10,6 L16,14 M2,8 L2,15 M-4,8 L-10,14" stroke="${NAVY}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    g += `<ellipse cx="0" cy="-2" rx="${f(18 * fat)}" ry="${f(9 * fat)}" fill="${col}" stroke="${NAVY}" stroke-width="2.8"/><path d="M-12,-8 Q0,${f(-14 * fat)} 12,-8" stroke="${lt}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`;
    g += `<g transform="rotate(${f(ch * 6)} -4 -8)"><path d="M-14,-6 Q-2,${f(-18 * fat - Math.abs(ch) * 3)} 12,-5 Q-2,-1 -14,-6Z" fill="${shade(col, 0.12)}" stroke="${NAVY}" stroke-width="2.2"/></g>`;
    g += `<circle cx="${f(17 * fat)}" cy="${f(-4 * fat)}" r="${f(7.5 * fat)}" fill="${col}" stroke="${NAVY}" stroke-width="2.6"/><circle cx="${f(19.5 * fat)}" cy="${f(-6 * fat)}" r="${f(3.4 * fat)}" fill="#fff" stroke="${NAVY}" stroke-width="1.6"/><circle cx="${f(20.5 * fat)}" cy="${f(-6 * fat)}" r="${f(1.5 * fat)}" fill="${NAVY}"/>`;
    g += `<path d="M${f(20 * fat)},${f(-10 * fat)} Q${f(28 * fat)},${f(-26 + ant)} ${f(40 * fat)},${f(-24 + ant * 1.4)} M${f(17 * fat)},${f(-10 * fat)} Q${f(20 * fat)},${f(-30 + ant)} ${f(30 * fat)},${f(-36 + ant)}" stroke="${NAVY}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    if (o.hat) g += `<path d="M${f(12 * fat)},${f(-10 * fat)} L${f(26 * fat)},${f(-10 * fat)} L${f(24 * fat)},${f(-22 * fat)} L${f(14 * fat)},${f(-22 * fat)}Z" fill="#c9473d" stroke="${NAVY}" stroke-width="2"/><ellipse cx="${f(19 * fat)}" cy="${f(-10 * fat)}" rx="${f(12 * fat)}" ry="2.6" fill="#c9473d" stroke="${NAVY}" stroke-width="2"/>`;
    if (o.chirp) g += `<path d="M26,-22 q6,-4 0,-10 M33,-26 q8,-6 0,-14 M40,-30 q10,-8 0,-18" stroke="#fff" stroke-width="2.4" fill="none" opacity="${f(0.55 + 0.4 * Math.abs(ch))}" stroke-linecap="round" transform="scale(${f(1 / fl)},1) translate(${fl < 0 ? -66 : 0},0)"/>`;
    return g + '</g>';
  };
  // enxame: n grilos pequenos em retângulos [x,y,w,h]; densidade e salto determinísticos
  const swarm = (n, boxes, t, seed = 0, o = {}) => { let s = ''; const tot = boxes.reduce((a, b) => a + b[2] * b[3], 0); let c = 0;
    boxes.forEach((b, bi) => { const k = Math.max(0, Math.round(n * (b[2] * b[3]) / tot)); for (let i = 0; i < k; i++, c++) { const r1 = rnd(seed + c * 3.1 + bi), r2 = rnd(seed + c * 5.7 + 2), r3 = rnd(seed + c * 7.3 + 5);
      const x = b[0] + r1 * b[2], y = b[1] + r2 * b[3], ph = r3 * 6.28, hopT = (t * (0.6 + r3 * 0.9) + r1 * 5) % 4, hop = hopT < 0.35 ? Math.sin(hopT / 0.35 * Math.PI) * (10 + 18 * r2) : 0;
      s += grilo(x + (hopT < 0.35 ? hopT * 30 : 0), y, (o.sc || 0.42) * (0.75 + r3 * 0.5), t + ph, seed + c, { flip: r1 > 0.5 ? 1 : -1, hop, chirp: r2 > 0.82 && Math.sin(t * 3 + ph) > 0.4, col: ['#4f7a2c', '#5f8a34', '#3f6a28', '#6a8f3a'][c % 4] }); } }); return s; };
  CE.grilo = grilo; CE.swarm = swarm;
  G.CE = CE;
})(window);
