// kit_ce9.js — v5: sala de aula com o QUADRO NA PAREDE LATERAL (turma olha para ele), cenários mais cheios (figurantes de fundo, objetos), iluminação (sombra projetada,
// poças de luz das janelas, brilho nas janelas, graduação por cena) e acabamento de design (tênis com cadarço/sola, meias, brilho no cabelo).
(function (G) {
  const { f, rnd, E, clamp, lerp, shade, NAVY } = G.L; const { R, C, lg } = G.SETS; const CH = G.CH, { CAST, path, ell } = CH; const CE = G.CE;
  const O = (c = NAVY, w = 3.4) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const poly = (pts, fill, st = NAVY, sw = 3.4, ex = '') => `<polygon points="${pts.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="${fill}" ${st ? O(st, sw) : ''} ${ex}/>`;
  const LW = (u, v) => { const x = 130 * (1 - u), yf = 580 + 230 * u, yt = 40 - 165 * u; return [x, yf + (yt - yf) * v]; };
  const RW = (u, v) => { const p = LW(u, v); return [576 - p[0], p[1]]; };
  const quad = (W, u0, u1, v0, v1) => [W(u0, v0), W(u1, v0), W(u1, v1), W(u0, v1)];
  const lineW = (W, u0, v0, u1, v1, c = '#fff', w = 3, op = 1) => `<path d="M${f(W(u0, v0)[0])},${f(W(u0, v0)[1])} L${f(W(u1, v1)[0])},${f(W(u1, v1)[1])}" stroke="${c}" stroke-width="${w}" opacity="${op}" stroke-linecap="round"/>`;
  CE.SCN.sala = (t, o = {}) => { const y0 = 580; let s = `<rect width="576" height="1024" fill="#e9dcc0"/>`;
    s += `<defs>${lg('sw9', 0, 0, 0, 580, [[0, '#f2e6c8'], [1, '#e2d2aa']])}</defs>` + R(130, -30, 316, 610, 'url(#sw9)', 0, NAVY, 3) + R(130, 0, 316, 44, '#d8c9a0', 0, NAVY, 3);
    // parede lateral esquerda (QUADRO), parede direita (3 janelas), teto/rodapé
    const lwp = [LW(0, 0), LW(0, 1), LW(1, 1), LW(1, 0)], rwp = [RW(0, 0), RW(0, 1), RW(1, 1), RW(1, 0)];
    s += poly(lwp, '#e4d4ae') + poly(rwp, '#eadcb8');
    s += poly([LW(0, 1), RW(0, 1), RW(1, 1), LW(1, 1)], '#f6efe0', NAVY, 3);
    // quadro-negro na parede esquerda
    const bq = quad(LW, 0.1, 0.82, 0.34, 0.74); s += poly(quad(LW, 0.08, 0.84, 0.31, 0.77), '#a07a4a', NAVY, 4) + poly(bq, '#3f6a5a', NAVY, 4);
    const sqz = (u0, u1, v, n) => { let d = ''; for (let j = 0; j < n; j++) { const a = u0 + (u1 - u0) * j / n, b = u0 + (u1 - u0) * (j + 0.5) / n, c2 = u0 + (u1 - u0) * (j + 1) / n; const pa = LW(a, v), pb = LW(b, v + 0.012), pc = LW(c2, v); d += (j ? ' ' : `M${f(pa[0])},${f(pa[1])} `) + `Q${f(pb[0])},${f(pb[1])} ${f(pc[0])},${f(pc[1])}`; } return `<path d="${d}" stroke="#f4f4f0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".92"/>`; };
    s += sqz(0.16, 0.7, 0.68, 12) + sqz(0.16, 0.78, 0.62, 16) + sqz(0.16, 0.62, 0.56, 10) + sqz(0.16, 0.5, 0.5, 8);
    s += poly(quad(LW, 0.1, 0.82, 0.31, 0.34), '#c9a060', NAVY, 2.6) + [0.2, 0.34, 0.5, 0.64].map((u, i) => poly(quad(LW, u, u + 0.06, 0.34, 0.355), ['#fff', '#ffd36a', '#ff9ec0', '#9fd6ff'][i], NAVY, 1.6)).join('');
    // armário/estante e cartazes na parede esquerda (à frente do quadro)
    s += poly(quad(LW, 0.88, 0.98, 0.04, 0.62), '#8a5a3c', NAVY, 3.4) + [0.2, 0.36, 0.52].map(v => poly(quad(LW, 0.88, 0.98, v, v + 0.03), '#6a4228', NAVY, 1.6)).join('');
    // janelas na parede direita (luz)
    [0.1, 0.38, 0.66].forEach(u0 => { const wq = quad(RW, u0, u0 + 0.22, 0.4, 0.84); s += poly(quad(RW, u0 - 0.015, u0 + 0.235, 0.37, 0.87), '#fff8e6', NAVY, 3.4) + poly(wq, '#bfe6f2', NAVY, 2.6) + lineW(RW, u0 + 0.11, 0.4, u0 + 0.11, 0.84, NAVY, 2.6) + lineW(RW, u0, 0.62, u0 + 0.22, 0.62, NAVY, 2.6) + lineW(RW, u0 + 0.02, 0.5, u0 + 0.05, 0.78, '#fff', 4, 0.55); });
    // parede do fundo: janela dupla, relógio, estante, mapa, quadro de avisos, porta
    s += R(142, 120, 74, 96, '#fff8e6', 4, NAVY, 3.4) + R(148, 126, 62, 84, '#bfe6f2', 2) + `<path d="M179,126 V210 M148,168 H210" stroke="${NAVY}" stroke-width="2.4"/>`;
    s += `<g transform="translate(288,70)"><circle r="28" fill="#fffdf4" ${O(NAVY, 4)}/>${[...Array(12)].map((_, i) => `<line x1="0" y1="-22" x2="0" y2="-26" stroke="${NAVY}" stroke-width="2.4" transform="rotate(${i * 30})"/>`).join('')}<line x1="0" y1="0" x2="0" y2="-19" stroke="${NAVY}" stroke-width="3" stroke-linecap="round" transform="rotate(${f((t * (o.clk || 0) * 6) % 360)})"/><line x1="0" y1="0" x2="0" y2="-13" stroke="${NAVY}" stroke-width="4.4" stroke-linecap="round" transform="rotate(${f(40 + (t * (o.clk || 0) * 0.5) % 360)})"/><circle r="3.4" fill="${NAVY}"/></g>`;
    s += R(232, 112, 96, 66, '#fffdf4', 3, NAVY, 3) + R(240, 120, 38, 24, '#9fd6ff', 1) + R(284, 120, 38, 24, '#ffb86b', 1) + R(240, 150, 82, 8, '#c9473b', 1) + R(240, 162, 60, 6, '#cfd4e0', 1);
    s += R(356, 130, 78, 84, '#fffdf4', 3, NAVY, 3) + `<path d="M366,196 q18,-40 36,-6 q14,-30 32,12" fill="#7acb8a" ${O(NAVY, 2)}/><circle cx="410" cy="154" r="9" fill="#ffd36a"/>`;
    s += R(318, 232, 116, 12, '#a07a4a', 3, NAVY, 3) + `<g transform="translate(340,232)"><rect x="-6" y="-26" width="12" height="26" fill="#7a5a3c" ${O(NAVY, 2)}/><circle cy="-40" r="18" fill="#5a9ad8" ${O(NAVY, 3)}/><path d="M-12,-46 q8,-8 14,0 q-3,10 -12,8Z" fill="#7acb8a"/></g><g transform="translate(404,232)"><rect x="-14" y="-22" width="28" height="22" rx="4" fill="#c9573b" ${O(NAVY, 2.4)}/><path d="M0,-22 q-8,-26 -14,-32 M0,-22 q2,-30 8,-40 M0,-22 q10,-20 18,-24" stroke="#3e8a4c" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
    // piso em perspectiva
    s += `<defs>${lg('sfp9', 0, y0, 0, 1024, [[0, '#d2ad78'], [1, '#a98355']])}</defs>` + poly([[130, y0], [446, y0], [576, 810], [576, 1024], [0, 1024], [0, 810]], 'url(#sfp9)');
    for (let i = -9; i <= 9; i++) { const xb = 288 + i * 36; if (xb < 130 || xb > 446) continue; const k = (1024 - 300) / (y0 - 300); s += `<path d="M${xb},${y0} L${f(288 + (xb - 288) * k)},1024" stroke="#8a6a40" stroke-width="2" opacity=".55"/>`; }
    for (let r = 0; r <= 9; r++) { const yy = y0 + (1024 - y0) * (r / 9) ** 1.7; s += `<path d="M0,${f(yy)} H576" stroke="#8a6a40" stroke-width="${f(1.2 + r * 0.4)}" opacity=".5"/>`; }
    s += `<path d="M130,${y0} L0,810 M446,${y0} L576,810" stroke="${NAVY}" stroke-width="4"/>`;
    // poças de luz das janelas no piso (com cruz da esquadria) e brilho
    [0.1, 0.38, 0.66].forEach(u0 => { const a = RW(u0, 0), b = RW(u0 + 0.22, 0), sh = 120 + 70 * u0; const pts = [[a[0], a[1]], [b[0], b[1]], [b[0] - 190 - 60 * u0, b[1] + sh], [a[0] - 190 - 60 * u0, a[1] + sh]]; s += poly(pts, '#fff1c0', null, 0, 'opacity=".26"') + `<path d="M${f((pts[0][0] + pts[1][0]) / 2)},${f(pts[0][1])} L${f((pts[2][0] + pts[3][0]) / 2)},${f(pts[2][1])}" stroke="#fff6d8" stroke-width="3" opacity=".25"/>`; });
    s += CE.spot(500, 420, 120, '#fff6d8', 0.22) + CE.spot(470, 360, 190, '#fff6d8', 0.12);
    s += `<defs>${lg('sfl9', 0, y0, 0, 1024, [[0, '#fff1c0', 0.14], [0.5, '#fff1c0', 0], [1, '#2a1a10', 0.34]])}</defs><rect x="0" y="${y0}" width="576" height="${1024 - y0}" fill="url(#sfl9)"/>`;
    return s; };
  // ---------- figurantes de fundo (pequenos, longe, ocupando o cenário) ----------
  CE.extras = (scn, t, n = 5, seed = 1, mains = []) => { const out = []; const slots = scn === 'patio' ? [[40, 600], [150, 575], [260, 610], [370, 580], [490, 605], [100, 640], [430, 650]] : [[40, 540], [140, 522], [240, 548], [340, 526], [440, 552], [530, 528]];
    const names = ['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8', 'x9', 'bia', 'leo']; const close = mains.filter(m => !m.group && m.y < 800).map(m => m.x);
    slots.forEach(([sx, sy], i) => { if (out.length >= n) return; if (close.some(mx => Math.abs(mx - sx) < 150) || out.some(o2 => Math.abs(o2.x - sx) < 125)) return; const r1 = rnd(seed + i * 3.1), r2 = rnd(seed + i * 5.7), r3 = rnd(seed + i * 7.3), moving = r3 > 0.5, c = names[Math.floor(r1 * names.length)];
      const x = moving ? sx + Math.sin(t * 0.5 + r1 * 6) * 32 : sx; out.push({ c, x, y: sy, flip: moving && Math.cos(t * 0.5 + r1 * 6) < 0 ? -1 : 1, walk: moving ? { ph: (t * 0.7 + r1) % 1, amp: 0.8 } : undefined, expr: r2 > 0.5 ? 'smile' : 'neutral', group: 1 }); }); return out; };
  // ---------- sombra projetada (luz vem da direita-cima): elipse alongada + sombra de contato ----------
  CE.cast = (x, y, u, dirx = -1) => `<ellipse cx="${f(x + dirx * 26 * u)}" cy="${f(y + 3)}" rx="${f(78 * u)}" ry="${f(11 * u)}" fill="#1a1226" opacity=".2" transform="rotate(${f(dirx * -3)} ${f(x)} ${f(y)})"/><ellipse cx="${f(x)}" cy="${f(y + 4)}" rx="${f(46 * u)}" ry="${f(8 * u)}" fill="#1a1226" opacity=".3"/>`;
  CE.shadow2 = (x, y, w = 64, o = 0.26) => CE.cast(x, y, w / 60, -1);
  // ---------- acabamento do design: tênis com sola e cadarço, meias, brilho no cabelo ----------
  const hs = CH.__shoeHook; // marcador
  G.CH.legExtra = (c, foot) => `<path d="M${f(foot[0] - 14)},${f(foot[1] - 3)} q20,5 40,0" stroke="${shade(c.shoe, -0.45)}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${f(foot[0] - 2)},${f(foot[1] - 14)} l6,-3 M${f(foot[0] + 4)},${f(foot[1] - 12)} l6,-3 M${f(foot[0] + 10)},${f(foot[1] - 10)} l6,-3" stroke="${shade(c.shoe, c.shoe === '#f3f0f0' || c.shoe === '#e8e8ee' ? -0.4 : 0.5)}" stroke-width="2.2" stroke-linecap="round"/>`;
  const capH = (col) => (c) => `<path d="M${f(-c.W * 1.0)},${f(-c.H * 0.62)} C${f(-c.W)},${f(-c.H * 1.15)} ${f(c.W)},${f(-c.H * 1.15)} ${f(c.W)},${f(-c.H * 0.62)} Z" fill="${col}" ${O(NAVY, 3.2)}/><path d="M${f(-c.W * 0.1)},${f(-c.H * 0.68)} Q${f(c.W * 0.9)},${f(-c.H * 0.5)} ${f(c.W * 1.35)},${f(-c.H * 0.7)} Q${f(c.W * 1.0)},${f(-c.H * 0.82)} ${f(c.W * 0.1)},${f(-c.H * 0.86)}Z" fill="${shade(col, -0.2)}" ${O(NAVY, 3)}/>`;
  const band = (col) => (c) => `<path d="M${f(-c.W * 0.95)},${f(-c.H * 0.7)} Q0,${f(-c.H * 1.0)} ${f(c.W * 0.95)},${f(-c.H * 0.7)}" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  const base = (o) => Object.assign({ v2: 1, handFn: CAST.manu.handFn, torsoFn: CAST.x1.torsoFn, cloth: '#f7f3ea', cloth2: '#d8d0c0', W: 58, H: 54, limb: [34, 32, 19], torso: 'uniform', collar: '#2a4a8a', shoe: '#e8e8ee', sock: '#fff', brow: '#2a1b1d', nose: 1.0 }, o);
  Object.assign(CAST, { x5: base({ skin: '#c58a64', hair: '#241a1c', style: 'short', pants: '#3a4a7a', hatFn: capH('#c9473b'), glasses: 1 }), x6: base({ skin: '#e6b895', hair: '#d9a63a', style: 'curly', skirt: '#2c3f7a', hatFn: band('#7fc8ff'), lash: 1, lashes: 1, freckleN: 1 }), x7: base({ skin: '#8a5a3d', hair: '#1c1618', style: 'curly', pants: '#3a4a7a', glasses: 1 }), x8: base({ skin: '#f0c7a5', hair: '#2a1b1d', style: 'bun', skirt: '#2c3f7a', lash: 1, lashes: 1, hatFn: band('#ffd36a') }), x9: base({ skin: '#b9774f', hair: '#6a3a18', style: 'short', pants: '#3a4a7a', hatFn: capH('#5a8ad0') }) });
  CE.HT.x5 = 1.03; CE.HT.x6 = 0.96; CE.HT.x7 = 1.06; CE.HT.x8 = 0.94; CE.HT.x9 = 1.0;
  G.CE = CE;
})(window);
