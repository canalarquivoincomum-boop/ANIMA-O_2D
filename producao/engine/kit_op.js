// kit_op.js — elenco de "Luffy do Futuro" (fanfic de One Piece, estilo próprio chibi do motor; NÃO é cópia de quadros oficiais).
// Reusa o rig (ch.js) através dos ganchos: torsoFn, hatFn, faceFn, backFn.
(function (G) {
  const { f, shade, NAVY, lerp, clamp, E } = G.L; const { CAST, path, ell } = G.CH;
  const OL = 3.6;

  // ---------- mais emoções ----------
  const XB = { browY: 0, browA: 0, lid: 0.1, lidB: 0, arc: 0, pup: 1, mw: 14, mc: 0.45, mo: 0, mround: 0, blush: 0.35, nose: 0, brow2: 0 };
  const X = o => Object.assign({}, XB, o), EX = G.CH.EXPR;
  Object.assign(EX, {
    laugh: X({ arc: 1, mc: 1.3, mw: 30, mo: 1, blush: 0.8, browY: -6, browA: 6 }),
    giggle: X({ arc: 1, mc: 1.1, mw: 22, mo: 0.55, blush: 0.7, browY: -4 }),
    angry: X({ browA: -17, browY: 3, lid: 0.22, mc: -0.5, mw: 15, mo: 0.35, pup: 0.8, blush: 0.15, nose: 0.6 }),
    rage: X({ browA: -22, browY: 4, lid: 0.28, lidB: 0.2, mc: -0.6, mw: 22, mo: 0.95, pup: 0.7, blush: 0.1, nose: 1 }),
    grit: X({ browA: -14, browY: 4, lid: 0.3, lidB: 0.25, mc: -0.2, mw: 20, mo: 0.45, nose: 1, blush: 0.3 }),
    determined: X({ browA: -12, browY: 1, lid: 0.15, mc: 0.25, mw: 15, pup: 0.95, blush: 0.25 }),
    smug: X({ browA: -6, browY: 1, lid: 0.32, mc: 1.0, mw: 16, blush: 0.4 }),
    cry: X({ browA: 20, browY: -4, lid: 0.4, lidB: 0.3, mc: -1.0, mw: 14, mo: 0.5, mround: 0.2, blush: 0.8, pup: 1.1 }),
    tearful: X({ browA: 18, browY: -3, lid: 0.35, mc: -0.8, mw: 11, blush: 0.7, pup: 1.15 }),
    awe: X({ browY: -12, browA: 6, lid: 0, pup: 0.9, mo: 0.4, mround: 0.4, mw: 8, mc: 0.2, blush: 0.5 }),
    relief: X({ arc: 1, mc: 0.9, mw: 17, mo: 0.2, blush: 0.9, browA: 14, browY: -3 }),
    g5laugh: X({ arc: 1, mc: 1.6, mw: 44, mo: 1, blush: 0.5, browY: -8, browA: 6, lid: 0.1 }),
    shout: X({ browA: -10, browY: 0, lid: 0.15, mc: -0.2, mw: 24, mo: 1, nose: 0.5, blush: 0.3 })
  });

  // ---------- peças ----------
  const hatStraw = (c, tilt = 0) => { const W = c.W, H = c.H, y = -H * 0.42;
    const brim = `M${-W * 1.5},${y} Q${-W * 1.2},${y - 17} 0,${y - 15} Q${W * 1.2},${y - 17} ${W * 1.5},${y} Q${W * 1.2},${y + 15} 0,${y + 14} Q${-W * 1.2},${y + 15} ${-W * 1.5},${y}Z`;
    const crown = `M${-W * 0.82},${y - 2} C${-W * 0.9},${y - 44} ${-W * 0.45},${y - 62} 0,${y - 62} C${W * 0.45},${y - 62} ${W * 0.9},${y - 44} ${W * 0.82},${y - 2} Q0,${y + 8} ${-W * 0.82},${y - 2}Z`;
    return `<g transform="rotate(${tilt})">` + path(brim, '#f0cf6a', NAVY, OL) + `<path d="M${-W * 1.3},${y - 1} Q0,${y + 12} ${W * 1.3},${y - 1}" stroke="#c9a23f" stroke-width="2" fill="none" opacity=".8"/>` + path(crown, '#f6d97a', NAVY, OL) +
      path(`M${-W * 0.84},${y - 9} Q0,${y + 1} ${W * 0.84},${y - 9} L${W * 0.82},${y - 1} Q0,${y + 8} ${-W * 0.82},${y - 1}Z`.replace('L', 'L'), '#d42d2d', NAVY, 2.6) +
      [0, 1, 2, 3].map(i => `<path d="M${-W * 0.6 + i * W * 0.4},${y - 18} q${W * 0.1},-10 ${W * 0.05},-26" stroke="#d8b552" stroke-width="2" fill="none" opacity=".6"/>`).join('') + '</g>'; };
  const hatCowboy = (c) => { const W = c.W, H = c.H, y = -H * 0.5;
    return path(`M${-W * 1.45},${y + 6} Q${-W * 0.6},${y + 24} 0,${y + 14} Q${W * 0.6},${y + 24} ${W * 1.45},${y + 6} Q${W * 1.1},${y - 14} 0,${y - 10} Q${-W * 1.1},${y - 14} ${-W * 1.45},${y + 6}Z`, '#e9873b', NAVY, OL) +
      path(`M${-W * 0.8},${y - 2} C${-W * 0.85},${y - 40} ${-W * 0.3},${y - 52} 0,${y - 40} C${W * 0.3},${y - 52} ${W * 0.85},${y - 40} ${W * 0.8},${y - 2} Q0,${y + 8} ${-W * 0.8},${y - 2}Z`, '#f09848', NAVY, OL) +
      path(`M${-W * 0.82},${y - 6} Q0,${y + 5} ${W * 0.82},${y - 6} L${W * 0.8},${y + 3} Q0,${y + 12} ${-W * 0.8},${y + 3}Z`, '#8a4a22', NAVY, 2.4) +
      `<g transform="translate(${-W * 0.38},${y - 20})">${ell(0, 0, 9, 9, '#ffe9b8', NAVY, 2.4)}<path d="M-4,-2 h0 M4,-2 h0" stroke="${NAVY}" stroke-width="2.6" stroke-linecap="round"/><path d="M-4,3 Q0,7 4,3" stroke="${NAVY}" stroke-width="2" fill="none"/></g><g transform="translate(${W * 0.38},${y - 20})">${ell(0, 0, 9, 9, '#ffe9b8', NAVY, 2.4)}<path d="M-4,-2 h0 M4,-2 h0" stroke="${NAVY}" stroke-width="2.6" stroke-linecap="round"/><path d="M-4,5 Q0,1 4,5" stroke="${NAVY}" stroke-width="2" fill="none"/></g>`; };
  const bandana = (c, col = '#3a5bb0') => { const W = c.W, H = c.H;
    return path(`M${-W - 2},${-H * 0.42} Q0,${-H * 0.7} ${W + 2},${-H * 0.42} L${W + 3},${-H * 0.2} Q0,${-H * 0.48} ${-W - 3},${-H * 0.2}Z`, col, NAVY, OL) + path(`M${W + 2},${-H * 0.32} q22,6 28,28 q-14,-8 -26,-8Z`, col, NAVY, 2.8) + `<path d="M${-W * 0.6},${-H * 0.58} q8,-6 16,0 M${W * 0.15},${-H * 0.6} q8,-6 16,0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8"/>`; };
  const scarEye = (c, k, ox, side = 1) => { const x = side * 25 * k + ox, y = 6 + 24;
    return `<path d="M${f(x - 9)},${y} q9,5 18,0" stroke="${shade(c.skin, -0.5)}" stroke-width="3" fill="none" stroke-linecap="round"/>` + [-5, 0, 5].map(d => `<path d="M${f(x + d)},${y + 1} l0,6" stroke="${shade(c.skin, -0.5)}" stroke-width="2.2" stroke-linecap="round"/>`).join(''); };
  const sunglasses = (col = '#14141c') => (c, k, ox) => { const ex = 25 * k;
    return `<g><rect x="${f(-ex + ox - 22)}" y="-14" width="44" height="30" rx="10" fill="${col}" stroke="${NAVY}" stroke-width="3"/><rect x="${f(ex + ox - 22)}" y="-14" width="44" height="30" rx="10" fill="${col}" stroke="${NAVY}" stroke-width="3"/><path d="M${f(-ex + ox + 22)},0 H${f(ex + ox - 22)}" stroke="${NAVY}" stroke-width="3"/><path d="M${f(-ex + ox - 14)},-8 l10,0 M${f(ex + ox - 14)},-8 l10,0" stroke="#fff" stroke-width="2.4" opacity=".5"/></g>`; };
  const beard = (col, big = 1) => (c, k, ox) => path(`M${f(-34 * k + ox)},34 Q${f(-44 * k + ox)},${f(70 + 14 * big)} ${f(ox)},${f(72 + 16 * big)} Q${f(44 * k + ox)},${f(70 + 14 * big)} ${f(34 * k + ox)},34 Q${f(ox)},${f(54 + 4 * big)} ${f(-34 * k + ox)},34Z`, col, NAVY, 3);
  // ---------- troncos ----------
  const body = (c, skin) => `M-40,-152 Q-50,-118 -50,-70 L50,-70 Q50,-118 40,-152 Q0,-164 -40,-152Z`;
  const shorts = (col, belt) => path(`M-52,-84 L52,-84 L55,-46 L8,-46 L0,-60 L-8,-46 L-55,-46Z`, col, NAVY, 3.2) + (belt ? path(`M-52,-84 L52,-84 L52,-74 L-52,-74Z`, belt, NAVY, 2.6) : '');
  const torsoLuffy = (x) => (c) => { const d = body(c);
    let s = path(d, c.skin) + `<path d="M-40,-152 Q-50,-118 -50,-70 L50,-70 Q50,-118 40,-152 Q0,-164 -40,-152Z" fill="none" stroke="${shade(c.skin, -0.25)}" stroke-width="1" opacity=".0"/>`;
    s += path(`M-40,-152 Q-50,-118 -50,-70 L-23,-70 Q-24,-118 -11,-152 Q-26,-158 -40,-152Z`, '#d93a2f', NAVY, 3.4) + path(`M40,-152 Q50,-118 50,-70 L23,-70 Q24,-118 11,-152 Q26,-158 40,-152Z`, '#d93a2f', NAVY, 3.4);
    s += `<path d="M-36,-120 q8,6 8,16 M36,-120 q-8,6 -8,16" stroke="#9c1f1a" stroke-width="2.4" fill="none" opacity=".7"/>`;
    if (x) s += `<path d="M-14,-128 L12,-92 M12,-128 L-14,-92" stroke="#b43a3a" stroke-width="4.2" stroke-linecap="round" opacity=".85"/><path d="M-14,-128 L12,-92 M12,-128 L-14,-92" stroke="${shade(c.skin, -0.2)}" stroke-width="1.6" stroke-dasharray="2.5 3.5" stroke-linecap="round"/>`;
    s += shorts('#2d4f9b', '#e8d9a8'); return s; };
  const torsoAce = (c) => { const d = body(c);
    let s = path(d, c.skin) + lit0(c) + `<path d="M-34,-148 Q0,-128 34,-148" stroke="#c9302c" stroke-width="3" fill="none"/>` + [-30, -17, -4, 9, 22].map((x, i) => ell(x, -138 + Math.abs(x) * 0.12 + (i % 2) * 2, 4.2, 4.2, '#d63a3a', NAVY, 1.8)).join('');
    s += path(`M-52,-84 L52,-84 L55,-46 L8,-46 L0,-60 L-8,-46 L-55,-46Z`, '#2b3548', NAVY, 3.2) + path(`M-52,-84 L52,-84 L52,-74 L-52,-74Z`, '#cf8a2e', NAVY, 2.6) + ell(0, -79, 8, 6, '#f0d27a', NAVY, 2);
    return s; };
  const lit0 = (c) => `<path d="M-40,-150 Q-48,-118 -48,-76" stroke="${shade(c.skin, -0.2)}" stroke-width="5" fill="none" opacity=".25"/>`;
  const torsoCoat = (suit, shirt, coat, o = {}) => (c) => { const d = body(c);
    let s = path(d, suit) + `<path d="M0,-156 L0,-72" stroke="${NAVY}" stroke-width="3"/>` + path(`M-14,-153 L0,-136 L14,-153`, shirt, NAVY, 3);
    if (o.tie) s += path(`M-4,-140 L4,-140 L6,-104 L0,-98 L-6,-104Z`, o.tie, NAVY, 2.4);
    if (coat) s += path(`M-30,-157 Q-62,-156 -66,-128 Q-68,-104 -60,-92 L-48,-94 Q-48,-122 -38,-142Z`, coat, NAVY, 3.2) + path(`M30,-157 Q62,-156 66,-128 Q68,-104 60,-92 L48,-94 Q48,-122 38,-142Z`, coat, NAVY, 3.2) + `<path d="M-60,-120 q-3,12 0,24 M60,-120 q3,12 0,24" stroke="${shade(coat, -0.25)}" stroke-width="2" fill="none"/>`;
    if (o.belt) s += path(`M-50,-84 L50,-84 L50,-74 L-50,-74Z`, o.belt, NAVY, 2.4);
    return s; };
  const torsoBare = (cape, band) => (c) => { const d = body(c);
    let s = path(d, c.skin) + lit0(c);
    s += `<path d="M-20,-130 Q0,-120 20,-130 M-18,-108 Q0,-98 18,-108" stroke="${shade(c.skin, -0.3)}" stroke-width="2.4" fill="none" opacity=".6"/>`;
    s += path(`M-52,-84 L52,-84 L55,-46 L8,-46 L0,-60 L-8,-46 L-55,-46Z`, band, NAVY, 3.2);
    if (cape) s += path(`M-44,-152 Q-72,-126 -68,-60 L-46,-62 Q-50,-112 -34,-150Z`, cape, NAVY, 3) + path(`M44,-152 Q72,-126 68,-60 L46,-62 Q50,-112 34,-150Z`, cape, NAVY, 3);
    return s; };
  // ---------- cabelos de fundo (atrás da cabeça) ----------
  const afro = (col, k = 1) => (c) => ell(0, -c.H * 0.62, c.W * 1.55 * k, c.H * 1.35 * k, col, NAVY, 3.4) + ell(-c.W * 0.7, -c.H * 1.05, c.W * 0.7, c.H * 0.55, shade(col, 0.1), 'none', 0, 'opacity=".5"');
  const longHair = (col, len = 90) => (c, sw) => path(`M${-c.W * 0.95},-6 Q${-c.W * 1.25},${len * 0.6} ${-c.W * 0.82},${len + 28} L${c.W * 0.82},${len + 28} Q${c.W * 1.25},${len * 0.6} ${c.W * 0.95},-6 Q0,${-c.H * 1.25} ${-c.W * 0.95},-6Z`, col, NAVY, 3.4);
  const sideWhite = (col) => (c) => path(`M${-c.W * 0.95},-6 Q${-c.W * 1.35},${c.H * 0.5} ${-c.W * 1.05},${c.H * 1.0} Q${-c.W * 0.7},${c.H * 0.8} ${-c.W * 0.7},-4Z`, col, NAVY, 3) + path(`M${c.W * 0.95},-6 Q${c.W * 1.35},${c.H * 0.5} ${c.W * 1.05},${c.H * 1.0} Q${c.W * 0.7},${c.H * 0.8} ${c.W * 0.7},-4Z`, col, NAVY, 3);

  // ---------- Luffy: cabelo preto espetado sob o chapéu + cordão do chapéu ----------
  const luffyHair = (c) => { const W = c.W, H = c.H, col = c.hair;
    const tuft = (sx) => path(`M${sx * W * 0.62},${-H * 0.42} L${sx * W * 1.02},${-H * 0.5} L${sx * W * 0.86},${-H * 0.3} L${sx * W * 1.04},${-H * 0.12} L${sx * W * 0.74},${-H * 0.16} Z`, col, NAVY, 2.8);
    return tuft(-1) + tuft(1) + `<path d="M${-W * 0.98},${-H * 0.38} Q${-W * 1.04},${H * 0.55} ${-W * 0.5},${H * 1.02} M${W * 0.98},${-H * 0.38} Q${W * 1.04},${H * 0.55} ${W * 0.5},${H * 1.02}" stroke="#a0782e" stroke-width="2.6" fill="none" opacity=".9"/>`; };
  // ---------- Gear 5: cabelo-nuvem branco e volumoso (sem chapéu; o chapéu pende nas costas), cachecol de nuvem ----------
  const puffs = (c, sc) => [[-1.0, -0.15, 0.5], [-0.95, -0.7, 0.55], [-0.55, -1.12, 0.6], [0.0, -1.3, 0.66], [0.55, -1.12, 0.6], [0.95, -0.7, 0.55], [1.0, -0.15, 0.5], [0, -0.7, 0.9]].map(q => [q[0] * c.W * sc, q[1] * c.H * sc, q[2] * c.W * sc]);
  const g5Back = (c) => { const W = c.W, H = c.H; let s = '';
    puffs(c, 1.12).forEach(q => { s += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(q[2])}" ry="${f(q[2] * 0.92)}" fill="#f7f8ff" stroke="${NAVY}" stroke-width="3.2"/>`; });
    puffs(c, 1.12).forEach(q => { s += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(q[2] - 3)}" ry="${f(q[2] * 0.92 - 3)}" fill="#f7f8ff"/>`; }); return s; };
  const g5Front = (c) => { const W = c.W, H = c.H; let s = '';
    [[-0.78, -1.0, 0.3], [-0.4, -1.22, 0.34], [0.02, -1.3, 0.36], [0.44, -1.22, 0.34], [0.8, -1.0, 0.3]].forEach(q => { s += path(`M${f(q[0] * W - q[2] * W)},${f(q[1] * H + q[2] * H * 0.9)} q${f(0)},${f(-q[2] * H * 1.6)} ${f(q[2] * W)},${f(-q[2] * H * 1.0)} q${f(q[2] * W)},${f(q[2] * H * 0.4)} ${f(q[2] * W)},${f(q[2] * H * 1.6)} q${f(-q[2] * W * 0.9)},${f(q[2] * H * 0.5)} ${f(-q[2] * W * 2)},${f(0)}Z`, '#f7f8ff', NAVY, 3); });
    return s; };
  // pele/pelúcia: duas passadas (contorno e preenchimento) para fundir os bolinhos num único contorno recortado
  const fur = (x0, y0, x1, y1, n, r, col) => { let a = '', b = ''; for (let i = 0; i <= n; i++) { const u = i / n, x = f(lerp(x0, x1, u)), y = f(lerp(y0, y1, u)), rr = r * (0.85 + 0.3 * ((i * 7) % 3) / 3); a += `<circle cx="${x}" cy="${y}" r="${f(rr + 1.6)}" fill="${NAVY}"/>`; b += `<circle cx="${x}" cy="${y}" r="${f(rr)}" fill="${col}"/>`; } return a + b; };
  const torsoLuffy5 = (c) => { let s = path(body(c), c.skin);
    s += `<path d="M-14,-146 l8,34 l6,-8 l6,8 l8,-34" stroke="#b78a6a" stroke-width="2.4" fill="none" opacity=".7"/><path d="M-18,-128 L16,-92 M16,-128 L-18,-92" stroke="#b25a4a" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
    s += path(`M-42,-152 Q-54,-118 -54,-70 L-26,-70 Q-28,-116 -12,-154 Q-28,-160 -42,-152Z`, '#f7f8ff', NAVY, 3.4) + path(`M42,-152 Q54,-118 54,-70 L26,-70 Q28,-116 12,-154 Q28,-160 42,-152Z`, '#f7f8ff', NAVY, 3.4);
    s += fur(-12, -150, -27, -76, 12, 5.5, '#fff6d8') + fur(12, -150, 27, -76, 12, 5.5, '#fff6d8');
    s += path(`M-52,-96 L52,-96 L54,-78 L-54,-78Z`, '#7a4aa8', NAVY, 3.2) + path(`M-18,-90 q-18,6 -22,24 q14,-4 22,-14Z`, '#6a3a98', NAVY, 2.6) + path(`M-6,-90 q-6,16 -20,26 q18,-2 28,-26Z`, '#8a5ab8', NAVY, 2.6);
    s += path(`M-56,-80 Q0,-62 56,-80 L60,-46 L8,-46 L0,-58 L-8,-46 L-60,-46Z`, '#f2f4fc', NAVY, 3.2);
    s += fur(-46, -146, 46, -146, 10, 11, '#fff0c0');
    return s; };

  // ---------- elenco ----------
  const tuft = (col) => (c) => `<path d="M${-c.W * 0.5},${-c.H * 1.0} Q${-c.W * 0.7},${-c.H * 1.4} ${-c.W * 0.3},${-c.H * 1.3} Q0,${-c.H * 1.6} ${c.W * 0.3},${-c.H * 1.3} Q${c.W * 0.7},${-c.H * 1.4} ${c.W * 0.5},${-c.H * 1.0}Z" fill="${col}" stroke="${NAVY}" stroke-width="3.2" stroke-linejoin="round"/>`;
  const base = { W: 54, H: 50, limb: [38, 36, 21], brow: '#17141a', nose: 1.0, style: 'short', torso: 'jacket' };
  Object.assign(CAST, {
    luffy: Object.assign({}, base, { skin: '#f2c8a2', hair: '#17141a', pants: null, shoe: '#d9b87a', sock: '#f2c8a2', cloth: '#d93a2f', cloth2: '#b02a22', torsoFn: torsoLuffy(true), hatFn: c => luffyHair(c) + hatStraw(c, -3), faceFn: (c, k, ox) => scarEye(c, k, ox, 1) }),
    luffyJovem: Object.assign({}, base, { skin: '#f2c8a2', hair: '#17141a', pants: null, shoe: '#d9b87a', sock: '#f2c8a2', cloth: '#d93a2f', cloth2: '#b02a22', W: 52, H: 48, torsoFn: torsoLuffy(false), hatFn: c => luffyHair(c) + hatStraw(c, 3), faceFn: (c, k, ox) => scarEye(c, k, ox, 1) }),
    luffy5: Object.assign({}, base, { skin: '#f2c8a2', hair: '#f4f6ff', brow: '#dfe6f6', pants: '#f2f4fc', legCuff: '#fbf6e4', shoe: '#c9a45e', sock: '#f2c8a2', cloth: '#f7f8ff', cloth2: '#d6dcf0', torsoFn: torsoLuffy5, backFn: g5Back, hatFn: g5Front, faceFn: (c, k, ox) => scarEye(c, k, ox, 1) }),
    ace: Object.assign({}, base, { skin: '#e2ad82', hair: '#17141a', pants: null, shoe: '#6a4a2a', sock: '#e2ad82', W: 56, H: 50, freckles: 1, torsoFn: torsoAce, hatFn: c => hatCowboy(c) }),
    akainu: Object.assign({}, base, { skin: '#c98e6a', hair: '#1c1618', pants: '#6a1b1b', shoe: '#2a2020', sock: '#2a2020', W: 62, H: 52, brow: '#1c1618', wrinkle: 1, nose: 1.4, torsoFn: torsoCoat('#8a1f1f', '#e9d6c2', '#f4f4f0', { belt: '#2a2020' }), faceFn: (c, k, ox) => `<path d="M${f(-30 * k + ox)},-16 q18,-8 36,0 M${f(8 * k + ox)},-16 q18,-8 34,0" stroke="${shade(c.skin, -0.45)}" stroke-width="3" fill="none" opacity=".6"/>` }),
    garp: Object.assign({}, base, { skin: '#d9a47e', hair: '#d6d6d6', pants: '#2e3d6a', shoe: '#2a2a30', sock: '#2a2a30', W: 66, H: 54, brow: '#c4c4c4', wrinkle: 1, nose: 1.7, torsoFn: torsoCoat('#34508a', '#f1eadc', '#f4f4f0', { belt: '#2a2a30' }) }),
    sengoku: Object.assign({}, base, { skin: '#d9a47e', hair: '#26262c', pants: '#34508a', shoe: '#2a2a30', sock: '#2a2a30', W: 58, H: 54, brow: '#26262c', wrinkle: 1, style: 'bald', backFn: afro('#2b2b32', 1.05), faceFn: beard('#26262c', 0.6), torsoFn: torsoCoat('#34508a', '#f1eadc', '#f4f4f0', { belt: '#2a2a30' }) }),
    barbaBranca: Object.assign({}, base, { skin: '#d9a47e', hair: '#f2f2f2', pants: '#e6e0d0', shoe: '#6a4a2a', sock: '#e6e0d0', W: 76, H: 58, brow: '#e8e8e8', wrinkle: 1, nose: 1.5, style: 'bald', limb: [42, 40, 24], backFn: sideWhite('#f4f4f4'), hatFn: c => bandana(c, '#3a5bb0'), faceFn: (c, k, ox) => path(`M${f(ox - 8)},36 Q${f(ox - 40 * k)},50 ${f(ox - 58 * k)},12 Q${f(ox - 36 * k)},32 ${f(ox)},27 Q${f(ox + 36 * k)},32 ${f(ox + 58 * k)},12 Q${f(ox + 40 * k)},50 ${f(ox + 8)},36 Q${f(ox)},42 ${f(ox - 8)},36Z`, '#f6f6f6', NAVY, 3.2), torsoFn: torsoBare('#f2f2f2', '#2d4f9b') }),
    barbaNegra: Object.assign({}, base, { skin: '#c68a64', hair: '#17141a', pants: '#2a2630', shoe: '#2a2020', sock: '#2a2020', W: 72, H: 56, brow: '#17141a', nose: 1.6, faceFn: beard('#17141a', 1.3), torsoFn: torsoCoat('#26222c', '#cfc6b4', '#3a3340', { belt: '#7a5a2a' }) }),
    kizaru: Object.assign({}, base, { skin: '#d9a47e', hair: '#2a2630', pants: '#e0b93a', shoe: '#2a2a30', sock: '#2a2a30', W: 54, H: 52, style: 'curly', limb: [42, 40, 21], faceFn: sunglasses('#14141c'), torsoFn: torsoCoat('#e3bf3c', '#e9e2d6', '#f4f4f0', { tie: '#c9302c' }) }),
    aokiji: Object.assign({}, base, { skin: '#d9a47e', hair: '#2a2630', pants: '#2a2630', shoe: '#2a2a30', sock: '#2a2a30', W: 58, H: 52, style: 'bald', limb: [42, 40, 21], backFn: afro('#2c2832', 0.95), hatFn: c => `<path d="M${-c.W * 0.6},${-c.H * 0.45} q${c.W * 0.6},-12 ${c.W * 1.2},0 l0,16 q${-c.W * 0.6},-8 ${-c.W * 1.2},0Z" fill="#9aa6c8" stroke="${NAVY}" stroke-width="3"/>`, torsoFn: torsoCoat('#2a2630', '#e9e2d6', '#f4f4f0', {}) }),
    mihawk: Object.assign({}, base, { skin: '#d9a47e', hair: '#17141a', pants: '#26222c', shoe: '#2a2020', sock: '#2a2020', mustache: '#17141a', hatFn: c => path(`M${-c.W * 1.4},${-c.H * 0.5} Q0,${-c.H * 0.35} ${c.W * 1.4},${-c.H * 0.5} Q${c.W * 0.7},${-c.H * 0.7} 0,${-c.H * 0.7} Q${-c.W * 0.7},${-c.H * 0.7} ${-c.W * 1.4},${-c.H * 0.5}Z`, '#2a2630', NAVY, 3) + path(`M${-c.W * 0.7},${-c.H * 0.6} C${-c.W * 0.7},${-c.H * 1.5} ${c.W * 0.7},${-c.H * 1.5} ${c.W * 0.7},${-c.H * 0.6}Z`, '#2a2630', NAVY, 3) + path(`M${c.W * 0.3},${-c.H * 1.2} q${c.W * 0.9},${-c.H * 0.6} ${c.W * 1.1},${c.H * 0.2} q${-c.W * 0.5},${-c.H * 0.4} ${-c.W * 1.1},${-c.H * 0.2}Z`, '#e9e2d6', NAVY, 2.4), torsoFn: torsoCoat('#26222c', '#e9e2d6', null, {}) }),
    doflamingo: Object.assign({}, base, { skin: '#f0c9a2', hair: '#f1d36a', pants: '#8a4a8a', shoe: '#2a2a30', sock: '#2a2a30', W: 56, H: 52, limb: [42, 40, 22], faceFn: sunglasses('#a21f45'), torsoFn: torsoCoat('#d64a8a', '#f4d0e0', '#f89cc4', {}) }),
    nami: Object.assign({}, base, { skin: '#f2c8a2', hair: '#ff8a2a', pants: '#3a5bb0', shoe: '#d9b87a', sock: '#fff', W: 52, H: 50, lash: 1, brow: '#c95e1a', torso: 'dress', backFn: longHair('#ff8a2a', 70), torsoFn: undefined, cloth: '#2fa8d8', cloth2: '#2488b0' }),
    robin: Object.assign({}, base, { skin: '#e0b394', hair: '#17141a', pants: '#4a3a7a', shoe: '#2a2020', sock: '#fff', W: 52, H: 50, lash: 1, torso: 'dress', backFn: longHair('#17141a', 100), cloth: '#7a5aa8', cloth2: '#5e4488' }),
    zoro: Object.assign({}, base, { skin: '#d9a47e', hair: '#4f9a4a', pants: '#1c1c24', shoe: '#2a2020', sock: '#2a2020', W: 56, H: 50, torsoFn: (c) => { const d = body(c); return path(d, c.skin) + path(`M-52,-96 L52,-96 L52,-72 L-52,-72Z`, '#3d8a3a', NAVY, 3) + `<path d="M-24,-146 L8,-100" stroke="#e8e0cf" stroke-width="3.4"/>`; } }),
    sanji: Object.assign({}, base, { skin: '#f2c8a2', hair: '#f1d36a', pants: '#14141c', shoe: '#14141c', sock: '#14141c', W: 52, H: 50, torso: 'jacket', cloth: '#14141c', cloth2: '#0c0c12' }),
  });
  ['luffy', 'luffyJovem', 'luffy5', 'ace', 'barbaBranca', 'zoro'].forEach(n => { CAST[n].bareArms = 1; });
  // proporções de anime (menos chibi): cabeça menor, pernas mais longas; olhos de ponto para os piratas
  const prop = { luffy: [14, 0.9], luffyJovem: [4, 0.95], luffy5: [14, 0.9], ace: [22, 0.86], akainu: [34, 0.8], garp: [24, 0.84], sengoku: [26, 0.82], barbaBranca: [16, 0.8], barbaNegra: [18, 0.8], kizaru: [40, 0.78], aokiji: [40, 0.78], mihawk: [30, 0.8], doflamingo: [36, 0.78], nami: [24, 0.84], robin: [34, 0.8], zoro: [26, 0.84], sanji: [32, 0.8] };
  Object.keys(prop).forEach(n => { CAST[n].legExt = prop[n][0]; CAST[n].headS = prop[n][1]; });
  ['luffy', 'luffyJovem', 'ace'].forEach(n => { CAST[n].irisK = 1.65; });
  CAST.luffy5.eyeK = 1.22; CAST.luffy5.irisK = 0.5;
  CAST.akainu.eyeK = 0.88; CAST.akainu.irisK = 1.2; CAST.garp.irisK = 1.2; CAST.barbaBranca.irisK = 1.2;
  const sleeves = { akainu: ['#8a1f1f', '#6a1717'], garp: ['#34508a', '#283e6a'], sengoku: ['#34508a', '#283e6a'], barbaNegra: ['#26222c', '#1a1820'], kizaru: ['#e3bf3c', '#bf9d2a'], aokiji: ['#2a2630', '#1c1a22'], mihawk: ['#26222c', '#1a1820'], doflamingo: ['#f89cc4', '#d6709c'], sanji: ['#14141c', '#0c0c12'] };
  Object.keys(sleeves).forEach(n => { CAST[n].cloth = sleeves[n][0]; CAST[n].cloth2 = sleeves[n][1]; });

  // ---------- Marineford (estilizado: céu de guerra, navios, fortaleza, gelo, praça de pedra) ----------
  const ship = (x, y, sc, col) => `<g transform="translate(${x},${y}) scale(${sc})"><path d="M-70,0 L70,0 L52,26 L-52,26Z" fill="${col}" stroke="${NAVY}" stroke-width="3"/><path d="M0,0 V-120" stroke="${NAVY}" stroke-width="5"/><path d="M0,-112 L48,-84 L0,-30Z M0,-100 L-42,-76 L0,-34Z" fill="#e9e0d0" stroke="${NAVY}" stroke-width="3"/><path d="M0,-122 l22,6 l-22,6Z" fill="#2a2a30" stroke="${NAVY}" stroke-width="2"/></g>`;
  const mf = (t, o = {}) => { const dusk = o.dusk === undefined ? 1 : o.dusk; let s = `<defs><linearGradient id="mfs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f2f78"/><stop offset="0.35" stop-color="#b64a6e"/><stop offset="0.6" stop-color="#ffb066"/><stop offset="0.63" stop-color="#4a3468"/><stop offset="1" stop-color="#2a1f46"/></linearGradient><linearGradient id="mfp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a8a9a"/><stop offset="1" stop-color="#4f4260"/></linearGradient><radialGradient id="mfg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient></defs><rect width="576" height="1024" fill="url(#mfs)"/>`;
    s += `<circle cx="430" cy="560" r="170" fill="url(#mfg)"/><circle cx="430" cy="572" r="58" fill="#ffd9a0"/>`;
    for (let i = 0; i < 8; i++) { const x = ((i * 110 + t * 5 * (1 + i % 3)) % 720) - 70, y = 200 + (i * 61) % 300, r = 34 + (i % 3) * 12; s += `<g opacity="${0.5 + (i % 3) * 0.1}" fill="${i % 2 ? '#6a3a6e' : '#8a4a78'}"><circle cx="${f(x)}" cy="${y}" r="${r}"/><circle cx="${f(x + r * 0.9)}" cy="${y + 6}" r="${r * 0.8}"/><circle cx="${f(x - r * 0.9)}" cy="${y + 8}" r="${r * 0.7}"/><rect x="${f(x - r * 1.4)}" y="${y + 8}" width="${r * 3}" height="${r * 0.7}" rx="${r * 0.3}"/></g>`; }
    for (let i = 0; i < 5; i++) { const x = 40 + i * 120 + (i % 2) * 30; s += `<path d="M${x},${620} q${6 + i},-80 ${-12 + i * 5},-170 q${22},60 ${6},170Z" fill="#3a2848" opacity=".55"/>`; }
    s += `<path d="M0,606 H576" stroke="#ffb27a" stroke-width="3" opacity=".6"/>`;
    s += ship(80, 608, 0.9, '#6a4a3a') + ship(210, 612, 0.6, '#5a4a4a') + ship(500, 606, 1.0, '#6a4a3a') + ship(370, 616, 0.5, '#5a4a4a');
    // fortaleza (esq.) e gelo (dir.)
    s += `<path d="M0,520 L110,520 L110,640 L0,640Z" fill="#c9c2c8" stroke="${NAVY}" stroke-width="3"/>` + [0, 1, 2, 3].map(i => `<rect x="${i * 28 + 4}" y="506" width="20" height="16" fill="#c9c2c8" stroke="${NAVY}" stroke-width="2.4"/>`).join('') + `<path d="M12,560 h86 M12,590 h86" stroke="#8a8490" stroke-width="3"/>`;
    s += `<path d="M470,640 L500,470 L526,560 L548,430 L576,520 L576,640Z" fill="#b9e3ee" stroke="${NAVY}" stroke-width="3"/><path d="M500,470 L510,560 M548,430 L552,540" stroke="#fff" stroke-width="3" opacity=".7"/>`;
    s += `<rect x="0" y="636" width="576" height="388" fill="url(#mfp)"/>`;
    for (let i = 1; i < 12; i++) { const y = 640 + Math.pow(i / 12, 1.7) * 384; s += `<path d="M0,${f(y)} H576" stroke="#3a2f4a" stroke-width="${f(1 + i * 0.5)}" opacity=".55"/>`; }
    for (let i = -8; i <= 8; i++) s += `<path d="M${288 + i * 8},640 L${288 + i * 90},1024" stroke="#3a2f4a" stroke-width="2" opacity=".5"/>`;
    // plataforma da execução ao fundo
    s += `<path d="M196,640 L380,640 L396,668 L180,668Z" fill="#6a5a6a" stroke="${NAVY}" stroke-width="3"/>` + `<rect x="200" y="668" width="180" height="22" fill="#4f4260" stroke="${NAVY}" stroke-width="3"/>`;
    return s; };
  // ---------- Gear 5: aura/ nuvens/ anéis de tambor ----------
  const aura5 = (cx, cy, t, sc = 1) => { let s = `<circle cx="${cx}" cy="${cy}" r="${f(190 * sc)}" fill="#ffffff" opacity=".16"/>`; for (let i = 0; i < 3; i++) { const u = ((t * 0.9 + i / 3) % 1), r = 60 + u * 220; s += `<circle cx="${cx}" cy="${cy}" r="${f(r * sc)}" fill="none" stroke="#fff" stroke-width="${f(7 * (1 - u))}" opacity="${f(0.7 * (1 - u))}"/>`; }
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + t * 0.6, rr = 120 * sc + (i % 3) * 18; s += `<ellipse cx="${f(cx + Math.cos(a) * rr)}" cy="${f(cy + Math.sin(a) * rr * 0.8)}" rx="${f(26 * sc)}" ry="${f(18 * sc)}" fill="#fff" opacity=".55"/>`; } return s; };
  const magma = (cx, cy, t, sc = 1) => `<circle cx="${cx}" cy="${cy}" r="${f(60 * sc)}" fill="#ff7a1a" opacity=".35"/><circle cx="${cx}" cy="${cy}" r="${f(34 * sc)}" fill="#ffb02e" opacity=".8"/>` + [0, 1, 2, 3, 4].map(i => `<path d="M${f(cx)},${f(cy)} l${f(Math.cos(i * 1.3 + t * 3) * 52 * sc)},${f(Math.sin(i * 1.3 + t * 3) * 52 * sc)}" stroke="#ffe0a0" stroke-width="4" stroke-linecap="round"/>`).join('');
  // Luffy visto de costas (colete liso, sem cicatriz em X)
  CAST.luffyBack = Object.assign({}, CAST.luffy, { faceFn: null, torsoFn: (c) => path(body(c), c.skin) + path(`M-40,-152 Q-50,-118 -50,-70 L50,-70 Q50,-118 40,-152 Q0,-164 -40,-152Z`, '#d93a2f', NAVY, 3.4) + `<path d="M-36,-140 q10,40 4,66 M36,-140 q-10,40 -4,66" stroke="#9c1f1a" stroke-width="2.4" fill="none" opacity=".7"/>` + shorts('#2d4f9b', '#e8d9a8') });

  // Gear 5 visto de costas: casaco branco, faixa roxa e o CHAPÉU DE PALHA pendurado nas costas pelo cordão
  CAST.luffy5Back = Object.assign({}, CAST.luffy5, { faceFn: null, backHeadFn: (c) => { const W = c.W, H = c.H; const pts = [[-0.7, -0.1, 0.62], [0.7, -0.1, 0.62], [0, -0.15, 0.85], [-0.55, -0.7, 0.62], [0.55, -0.7, 0.62], [0, -0.95, 0.7], [-0.3, 0.45, 0.5], [0.3, 0.45, 0.5]].map(q => [q[0] * W, q[1] * H, q[2] * W]); let o = pts.map(p => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(p[2] + 2)}" fill="${NAVY}"/>`).join('') + pts.map(p => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(p[2])}" fill="#f7f8ff"/>`).join(''); [[-0.8, -0.25], [0.8, -0.25], [-0.6, -0.8], [0.6, -0.8], [0, -1.05], [-0.35, 0.5], [0.35, 0.5]].forEach(q => { o += `<path d="M${f(q[0] * W - 16)},${f(q[1] * H + 8)} q10,-22 28,-8 q-6,16 -20,16" stroke="#bcc8e6" stroke-width="3.4" fill="none" stroke-linecap="round"/>`; }); o += `<path d="M${f(-W * 0.9)},${f(H * 0.35)} Q0,${f(H * 0.9)} ${f(W * 0.9)},${f(H * 0.35)}" stroke="#dbe3f6" stroke-width="10" fill="none" opacity=".7"/>`; return o; }, torsoFn: (c) => { let s = path(body(c), '#f7f8ff', NAVY, 3.6);
    s += `<path d="M-36,-146 q10,40 6,70 M36,-146 q-10,40 -6,70 M0,-150 L0,-92" stroke="#cdd5ec" stroke-width="3.2" fill="none"/>`;
    s += path(`M-52,-96 L52,-96 L54,-78 L-54,-78Z`, '#7a4aa8', NAVY, 3.2) + path(`M10,-90 q22,10 28,34 q-18,-6 -30,-18Z`, '#6a3a98', NAVY, 2.6);
    s += path(`M-56,-80 Q0,-62 56,-80 L60,-46 L8,-46 L0,-58 L-8,-46 L-60,-46Z`, '#f2f4fc', NAVY, 3.2);
    // cordão no pescoço + chapéu nas costas (aba larga, copa vermelha-faixa)
    s += `<path d="M-14,-152 Q-40,-120 -34,-98 M14,-152 Q40,-120 34,-98" stroke="#a0782e" stroke-width="3" fill="none"/>`;
    s += `<g transform="translate(0,-134) rotate(-4) scale(1.3)">` + path(`M-80,2 Q0,34 80,2 Q0,-30 -80,2Z`, '#f0cf6a', NAVY, 3.0) + path(`M-44,0 C-50,-52 50,-52 44,0 Q0,14 -44,0Z`, '#f6d97a', NAVY, 2.8) + path(`M-44,-14 Q0,-4 44,-14 L43,-5 Q0,8 -43,-5Z`, '#d42d2d', NAVY, 2.2) + [-24, -8, 8, 24].map(x => `<path d="M${x},-38 q2,12 0,28" stroke="#d8b552" stroke-width="2" fill="none" opacity=".7"/>`).join('') + `<path d="M-62,6 Q0,26 62,6" stroke="#c9a23f" stroke-width="2" fill="none" opacity=".7"/></g>`;
    s += fur(-46, -146, 46, -146, 10, 11, '#fff0c0'); return s; } });

  const HGT = { luffy: 1.74, luffyBack: 1.74, luffyJovem: 1.72, luffy5: 1.76, luffy5Back: 1.76, ace: 1.85, akainu: 3.06, garp: 2.85, sengoku: 2.8, barbaBranca: 6.66, barbaNegra: 3.44, kizaru: 3.02, aokiji: 2.98, mihawk: 1.98, doflamingo: 3.05, nami: 1.70, robin: 1.88, zoro: 1.81, sanji: 1.80 };
  // palma da mão sobre os olhos (pose clássica da risada do Gear 5), desenhada por cima da cabeça (coordenadas do personagem)
  const handEye = (c, dx = -4, dy = 0, sc = 0.62) => { const hs = c.headS || 1, hy = -208 - (c.legExt || 0) + (hs < 1 ? (1 - hs) * 30 : 0) + 4 + dy, sk = c.skin, dk = shade(sk, -0.3);
    let g = `<g transform="translate(${dx},${hy + 2}) rotate(-8) scale(${sc})">` + path(`M-46,-4 Q-48,-24 -28,-26 L30,-26 Q50,-24 48,-2 Q46,22 22,24 L-24,24 Q-46,20 -46,-4Z`, sk, NAVY, 3.4);
    [-30, -12, 8, 26].forEach((x, i) => { g += path(`M${x - 8},-24 Q${x - 9},${-44 - i} ${x},${-48 - i} Q${x + 9},${-44 - i} ${x + 8},-24Z`, sk, NAVY, 3); });
    g += path(`M44,-6 Q62,-8 66,6 Q64,16 46,14Z`, sk, NAVY, 3) + `<path d="M-34,-20 q40,6 78,0" stroke="${dk}" stroke-width="2" fill="none" opacity=".6"/>` + '</g>'; return g; };
  G.OP = { hatStraw, mf, aura5, magma, ship, H: HGT, handEye };
  // ---------- atuação: poses e expressões por chaves de tempo ----------
  const lv = (a, b, u) => Array.isArray(a) ? a.map((x, i) => lerp(x, b[i], u)) : (typeof a === 'number' ? lerp(a, b, u) : (u < 0.5 ? a : b));
  const POSE0 = G.CH.POSE0, EXPRS = G.CH.EXPR;
  const ACT = {
    pose: (keys, lt) => { let a = keys[0], b = keys[0], u = 0; for (let i = 0; i < keys.length; i++) if (lt >= keys[i].t) { a = keys[i]; b = keys[i + 1] || keys[i]; }
      if (b !== a) u = E.io(clamp((lt - a.t) / Math.max(1e-6, b.t - a.t))); const out = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { if (k === 't') return; out[k] = lv(a[k] !== undefined ? a[k] : POSE0[k], b[k] !== undefined ? b[k] : POSE0[k], u); }); return Object.assign({}, POSE0, out); },
    ex: (keys, lt) => { const tx = k => typeof k.v === 'string' ? EXPRS[k.v] : k.v; let a = keys[0], b = keys[0], u = 0; for (let i = 0; i < keys.length; i++) if (lt >= keys[i].t) { a = keys[i]; b = keys[i + 1] || keys[i]; }
      if (b !== a) { const d = b.d || 0.25; u = E.io(clamp((lt - (b.t - d)) / d)); } const A = tx(a), B = tx(b), out = {}; Object.keys(A).forEach(k => { out[k] = typeof A[k] === 'number' ? lerp(A[k], B[k], u) : A[k]; }); return out; },
    osc: (lt, hz, amp, ph = 0) => Math.sin(lt * hz * 6.2832 + ph) * amp
  };
  G.ACT = ACT;

})(window);
