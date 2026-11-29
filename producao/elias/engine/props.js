// props.js — objetos segurados (preso à posição REAL da mão) e objetos de cena.
(function (G) {
  const { f, shade } = G.L; const { P, R, C, E, T } = G.W; const N = '#1d2747';
  const fit = (s, w, sz, fill, y = 0, ex = '') => `<text x="0" y="${y}" font-family="Poppins" font-weight="800" font-size="${sz}" fill="${fill}" text-anchor="middle" textLength="${w}" lengthAdjust="spacingAndGlyphs" ${ex}>${s}</text>`;
  const O = G.OBJ = {
    phone: (a = {}) => `<g transform="rotate(${a.rot || 0})">` + R(-12, -22, 24, 42, '#2b2f48', 5, 2.8) + R(-9, -18, 18, 32, a.screen || '#9fd4ff', 3, 0) + C(0, 17, 2, '#8a8fa8', 0) + '</g>',
    cup: (a = {}) => `<g>` + R(-10, -16, 20, 22, '#fff', 4, 2.6) + `<path d="M10,-10 q9,0 9,7 q0,7 -9,7" fill="none" stroke="${N}" stroke-width="2.6"/>` + (a.steam === false ? '' : `<path d="M-4,-22 q-4,-8 0,-14 M4,-22 q-4,-8 0,-14" stroke="#fff" stroke-width="2.6" fill="none" opacity=".8" stroke-linecap="round"/>`) + '</g>',
    pen: (a = {}) => `<g transform="rotate(${a.rot === undefined ? 40 : a.rot})">` + R(-3, -26, 6, 40, '#e0b04a', 2, 2.2) + P('M-3,14 L3,14 L0,22Z', '#e8e4de', 1.8) + '</g>',
    photo: (a = {}) => `<g transform="rotate(${a.rot || 0}) scale(${a.k || 1})">` + G.polaroid(0, 0, 52, 62, a.i || 0, a.name ? { name: a.name } : {}) + '</g>',
    paper: (a = {}) => `<g transform="rotate(${a.rot || 0})">` + R(-30, -38, 60, 76, '#fffbe8', 2, 2.6) + `<path d="M-20,-24 l40,0 M-20,-12 l34,0 M-20,0 l40,0 M-20,12 l28,0" stroke="${N}" stroke-width="2" opacity=".6"/></g>`,
    wallet: () => R(-12, -9, 24, 18, '#7a4a2f', 3, 2.6) + R(-12, -9, 24, 6, '#9a6a45', 3, 0),
    box: (a = {}) => R(-26, -22, 52, 44, '#c99a62', 3, 3) + `<path d="M-26,-6 L26,-6 M0,-22 L0,6" stroke="${N}" stroke-width="2.4"/>` + (a.q ? T(0, 12, '?', 18, N) : ''),
    controller: () => P('M-26,-4 Q-30,14 -18,14 Q-10,14 -8,6 L8,6 Q10,14 18,14 Q30,14 26,-4 Q20,-14 6,-12 L-6,-12 Q-20,-14 -26,-4Z', '#3a3f66', 2.8) + C(-14, -2, 4, '#8a8fa8', 1.4) + C(14, 1, 3, '#e8553d', 1) + C(20, -3, 3, '#3ddc84', 1),
    oar: () => `<g transform="rotate(-18)">` + R(-4, -70, 8, 140, '#c9a878', 3, 2.6) + P('M-14,60 L14,60 L10,100 L-10,100Z', '#c9a878', 2.8) + '</g>',
    sign: (a) => { const w = a.w || 150, h = a.h || 74; return `<g transform="rotate(${a.rot || 0})">` + R(-w / 2, -h / 2, w, h, '#fffbe8', 6, 3.4) + `<path d="M${-w / 2 + 6},${h / 2 - 8} L${w / 2 - 6},${h / 2 - 8}" stroke="#d9c9a0" stroke-width="2"/>` + (a.lines || [a.text]).map((l, i, A) => fit(l, w - 24, a.sz || 17, N, (i - (A.length - 1) / 2) * (a.sz || 17) * 1.25 + (a.sz || 17) * 0.36)).join('') + '</g>'; }
  };
  // desenha um objeto preso à mão (coordenadas locais do personagem): J = juntas; hold = {h:'R'|'L', o:'phone', a:{}, dx, dy, rot, both}
  G.holdFn = hold => J => {
    if (!hold) return '';
    const list = Array.isArray(hold) ? hold : [hold]; let s = '';
    list.forEach(h => {
      const pR = J.hR, pL = J.hL, p = h.h === 'L' ? pL : h.h === 'B' ? [(pR[0] + pL[0]) / 2, (pR[1] + pL[1]) / 2] : pR;
      const ob = O[h.o]; if (!ob) return;
      s += `<g transform="translate(${f(p[0] + (h.dx || 0))},${f(p[1] + (h.dy || 0))}) rotate(${h.rot || 0}) scale(${h.k || 1})">${ob(h.a || {})}</g>`;
    });
    return s;
  };
})(window);
