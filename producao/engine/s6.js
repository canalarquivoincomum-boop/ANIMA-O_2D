// s6.js — banco de testes de personagens (desenvolvimento)
(function (G) {
  const { clamp, E, f, NAVY } = G.L; const { drawChar, EXPR, POSE0 } = G.CH; const K = G.KIT, T = K.T; const SH = []; const st = o => Object.assign({}, POSE0, o);
  const sheet = (list, t0, t1) => SH.push({ id: 'L' + t0, t0, t1, kind: 'screen', draw: (t, lt) => { let s = `<rect width="576" height="1024" fill="#2a2150"/>`;
    list.forEach((n, i) => { const cx = 100 + (i % 3) * 188, cy = 420 + Math.floor(i / 3) * 400;
      s += `<rect x="${cx - 88}" y="${cy - 330}" width="176" height="350" rx="18" fill="#10142e" opacity=".5"/>` + drawChar({ cast: n[0], x: cx, y: cy - 20, s: 0.78, flip: 1, t, ph: i, pose: st(n[3] || {}), expr: Object.assign({}, EXPR[n[1]]), look: [288, 520], turn: 0.1 }).svg + T(cx, cy + 14, n[2], 18, '#fff', 800); });
    return s; } });
  sheet([['luffy', 'laugh', 'Luffy risada'], ['luffy5', 'laugh', 'Gear 5'], ['luffy', 'determined', 'determinado'], ['ace', 'cry', 'Ace chora'], ['akainu', 'rage', 'Akainu'], ['garp', 'tearful', 'Garp']], 0, 3);
  sheet([['luffy', 'cry', 'Luffy chora'], ['luffyJovem', 'worry', 'jovem'], ['barbaBranca', 'grit', 'Barba Branca'], ['nami', 'shout', 'Nami'], ['ace', 'giggle', 'Ace ri'], ['luffy5', 'smug', 'Gear 5 sorri']], 3, 6);
  G.STORYX = { SHOTS: SH };
})(window);
