// s6.js — folha de elenco e quadros-chave de "Luffy do Futuro" (desenvolvimento)
(function (G) {
  const { clamp, lerp, E, f, NAVY } = G.L; const { drawChar, EXPR, POSE, POSE0 } = G.CH; const K = G.KIT, T = K.T; const SH = [];
  const sheet = (names, labels, t0, t1, title) => SH.push({ id: 'L' + t0, t0, t1, kind: 'screen', draw: (t, lt) => {
    let s = `<defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2250"/><stop offset="1" stop-color="#3b2f6e"/></linearGradient></defs><rect width="576" height="1024" fill="url(#sg)"/>` + T(288, 70, title, 30, '#ffd166', 800);
    names.forEach((n, i) => { const cx = 100 + (i % 3) * 188, cy = 420 + Math.floor(i / 3) * 400;
      s += `<rect x="${cx - 88}" y="${cy - 330}" width="176" height="350" rx="18" fill="#10142e" opacity=".55"/>` + drawChar({ cast: n[0], x: cx, y: cy - 20, s: n[1] || 0.78, flip: 1, t, ph: i * 1.3, pose: Object.assign({}, POSE0, POSE.stand), expr: Object.assign({}, EXPR.smile, n[2] || {}), look: [288, 520], turn: 0.1 }).svg + T(cx, cy + 14, labels[i], 20, '#fff', 800); });
    return s; } });
  sheet([['luffy'], ['luffy5', 0.78, { mo: 0.9, mw: 24, mc: 0.9 }], ['luffyJovem', 0.7], ['ace'], ['akainu', 0.78, { mo: 0.2 }], ['garp', 0.8]], ['Luffy (hoje)', 'Gear 5', 'Luffy jovem', 'Ace', 'Akainu', 'Garp'], 0, 3, 'Elenco 1/3');
  sheet([['sengoku', 0.76], ['barbaBranca', 0.74], ['barbaNegra', 0.74], ['kizaru', 0.78], ['aokiji', 0.78], ['mihawk', 0.78]], ['Sengoku', 'Barba Branca', 'Barba Negra', 'Kizaru', 'Aokiji', 'Mihawk'], 3, 6, 'Elenco 2/3');
  sheet([['doflamingo', 0.78], ['nami', 0.78], ['robin', 0.78], ['zoro', 0.78], ['sanji', 0.78], ['luffy', 0.78, { mo: 0.7, mw: 22, mc: 0.9 }]], ['Doflamingo', 'Nami', 'Robin', 'Zoro', 'Sanji', 'Luffy sorrindo'], 6, 9.5, 'Elenco 3/3');

  const OP = G.OP; const st = (o) => Object.assign({}, POSE0, o);
  const frame = (t0, t1, fn) => SH.push({ id: 'K' + t0, t0, t1, kind: 'screen', draw: (t, lt) => fn(t, lt) });
  // K1: o punho de Akainu é segurado
  frame(9.5, 12.5, (t, lt) => { const z = 1 + 0.05 * clamp(lt / 3);
    let s = OP.mf(t) + OP.aura5(410, 620, t, 1.1);
    s += drawChar({ cast: 'ace', x: 288, y: 706, s: 0.55, flip: 1, t, ph: 3, pose: st({ hipDrop: 40 }), expr: EXPR.shock, look: [288, 520] }).svg;
    s += drawChar({ cast: 'akainu', x: 170, y: 860, s: 1.55, flip: 1, t, ph: 1, pose: st({ lean: 3, hR: [77, -152], gR: 'fist', hL: [-28, -92] }), expr: Object.assign({}, EXPR.neutral, { mo: 0.5, mw: 14, mc: -0.6, browA: 16 }), look: [300, 600], turn: 0.3 }).svg;
    s += OP.magma(290, 625, t, 1.1);
    s += drawChar({ cast: 'luffy5', x: 410, y: 860, s: 1.55, flip: -1, t, ph: 2, pose: st({ lean: 3, hR: [77, -152], gR: 'grip', hL: [-30, -92] }), expr: Object.assign({}, EXPR.smile, { mo: 0.9, mw: 24, mc: 0.9 }), look: [300, 600], turn: 0.3 }).svg;
    return `<g transform="translate(288,480) scale(${f(z)}) translate(-288,-480)">${s}</g>` + T(288, 960, 'quadro-chave 1: o punho de Akainu é segurado', 16, '#fff', 700); });
  // K2: os dois Luffys na praça
  frame(12.5, 15.5, (t, lt) => { let s = OP.mf(t);
    s += drawChar({ cast: 'luffyJovem', x: 130, y: 900, s: 1.25, flip: 1, t, ph: 1, pose: st({ hipDrop: 62, hL: [-48, -74], hR: [46, -74], lean: 6, gL: 'fist', gR: 'fist' }), expr: EXPR.worry, look: [400, 760], turn: 0.4 }).svg;
    s += OP.aura5(410, 600, t, 0.9) + drawChar({ cast: 'luffy5', x: 420, y: 880, s: 1.6, flip: -1, t, ph: 2, pose: st({ lean: -3, hL: [-34, -96], hR: [30, -90] }), expr: Object.assign({}, EXPR.smile, { mo: 0.6, mw: 20 }), look: [130, 800], turn: 0.3 }).svg;
    return s + T(288, 960, 'quadro-chave 2: dois Luffys em Marineford', 16, '#fff', 700); });
  // K3: o abraço
  frame(15.5, 18.5, (t, lt) => { let s = OP.mf(t) + `<rect width="576" height="1024" fill="#10142e" opacity=".22"/>`;
    s += drawChar({ cast: 'ace', x: 210, y: 940, s: 1.95, flip: 1, t, ph: 1, pose: st({ hL: [30, -118], hR: [105, -138], lean: 2, headTilt: 4, gR: 'fist' }), expr: Object.assign({}, EXPR.shock, { mo: 0.15, blush: 0.6 }), look: [340, 760], turn: 0.25 }).svg;
    s += drawChar({ cast: 'luffy', x: 366, y: 940, s: 1.95, flip: -1, t, ph: 2, pose: st({ hL: [30, -118], hR: [105, -138], lean: 4, headDown: 8, headTilt: -6, gR: 'fist' }), expr: Object.assign({}, EXPR.sad, { blush: 0.7, lid: 0.45, mc: -0.7 }), look: [210, 790], turn: 0.1 }).svg;
    return s + T(288, 990, 'quadro-chave 3: o abraço', 16, '#fff', 700); });
  G.STORYX = { SHOTS: SH };
})(window);
