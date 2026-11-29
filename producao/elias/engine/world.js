// world.js — primitivas de cenário (dia, pastel, contorno azul-marinho) e câmera 16:9 (viewBox 1024x576).
// Convenção: cada camada é desenhada em coordenadas "de tela" para a câmera neutra (cx=512, cy=288, z=1).
(function (G) {
  const { f, shade, mix, rnd, noise1, clamp, lerp, NAVY } = G.L;
  const N = NAVY;
  const P = (d, fill, sw = 3, st = N, ex = '') => `<path d="${d}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
  const R = (x, y, w, h, fill, r = 0, sw = 3, st = N, ex = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${fill}" ${sw ? `stroke="${st}" stroke-width="${sw}"` : ''} stroke-linejoin="round" ${ex}/>`;
  const C = (x, y, r, fill, sw = 3, st = N, ex = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${sw ? `stroke="${st}" stroke-width="${sw}"` : ''} ${ex}/>`;
  const E = (x, y, rx, ry, fill, sw = 3, st = N, ex = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${sw ? `stroke="${st}" stroke-width="${sw}"` : ''} ${ex}/>`;
  const T = (x, y, s, sz, fill = '#fff', ex = '', w = 800) => `<text x="${f(x)}" y="${f(y)}" font-family="Poppins" font-weight="${w}" font-size="${sz}" fill="${fill}" text-anchor="middle" ${ex}>${s}</text>`;
  const PAL = ['#f6b8a8', '#bfe3d0', '#f7e0a0', '#b9c8ef', '#f2c6dc', '#d9d2f0', '#f9cfa0', '#c6e6ee'];

  // ---------- céu e nuvens ----------
  function sky(w0, w1, y0, y1, tod, t) {
    const S = { day: ['#8fcdee', '#d6eef5', '#fbe8cb'], dusk: ['#5e6fb5', '#e69a9a', '#ffd7a0'], night: ['#0d1230', '#242c68', '#5a5a96'], pink: ['#3f4a9e', '#e5799c', '#ffc78e'] }[tod || 'day'];
    const id = 'sk' + (tod || 'day');
    let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S[0]}"/><stop offset=".65" stop-color="${S[1]}"/><stop offset="1" stop-color="${S[2]}"/></linearGradient></defs><rect x="${w0}" y="${y0}" width="${w1 - w0}" height="${y1 - y0}" fill="url(#${id})"/>`;
    if (tod === 'night') for (let i = 0; i < 46; i++) s += C(w0 + rnd(i * 3.1) * (w1 - w0), y0 + rnd(i * 7.7) * (y1 - y0) * 0.7, 0.8 + rnd(i) * 1.2, '#fff', 0, N, `opacity="${f(0.5 + 0.4 * Math.sin(t * 2 + i))}"`);
    if (tod === 'day' || !tod) s += C(w0 + (w1 - w0) * 0.78, y0 + 70, 46, '#fff6cf', 0, N, 'opacity=".9"') + C(w0 + (w1 - w0) * 0.78, y0 + 70, 70, '#fff6cf', 0, N, 'opacity=".25"');
    if (tod === 'dusk' || tod === 'pink') s += C(w0 + (w1 - w0) * 0.62, y1 - 30, 70, '#ffe3a8', 0, N, 'opacity=".85"') + C(w0 + (w1 - w0) * 0.62, y1 - 30, 110, '#ffe3a8', 0, N, 'opacity=".25"');
    return s;
  }
  function cloud(x, y, k, col = '#fff', t = 0) {
    const dx = (t * 3) % 1; return `<g transform="translate(${f(x + dx)},${f(y)}) scale(${k})" opacity=".95">${E(0, 0, 46, 15, col, 0)}${E(-22, -10, 24, 17, col, 0)}${E(14, -14, 28, 20, col, 0)}${E(36, -2, 20, 12, col, 0)}</g>`;
  }
  // ---------- vegetação ----------
  function palm(x, y, h, sway = 0, lean = 0, col = '#4fa66a') {
    const tx = x + lean, ty = y - h; let s = P(`M${f(x - 7)},${y} Q${f(x + lean * 0.3 - 4)},${f(y - h * 0.5)} ${f(tx - 4)},${f(ty)} L${f(tx + 4)},${f(ty)} Q${f(x + lean * 0.3 + 6)},${f(y - h * 0.5)} ${f(x + 8)},${y}Z`, '#b9895c', 2.6);
    for (let i = -3; i <= 3; i++) { const a = (-90 + i * 30) * Math.PI / 180, L = 52 + (i % 2 ? 4 : 12), ex = tx + Math.cos(a) * L + sway * 2, ey = ty + Math.sin(a) * L * 0.78 + Math.abs(i) * 9;
      const mx = tx + Math.cos(a) * L * 0.55, my = ty + Math.sin(a) * L * 0.55 - 12; s += P(`M${f(tx)},${f(ty)} Q${f(mx)},${f(my)} ${f(ex)},${f(ey)} Q${f(mx + 4)},${f(my + 12)} ${f(tx)},${f(ty + 4)}Z`, i % 2 ? col : shade(col, 0.12), 2.4); }
    return s + C(tx, ty + 4, 5, '#8a6440', 2);
  }
  function bush(x, y, k, col = '#5fb676') { return `<g transform="translate(${f(x)},${f(y)}) scale(${k})">${E(0, -10, 30, 18, col, 2.6)}${E(-22, -6, 18, 12, shade(col, 0.1), 2.4)}${E(22, -6, 18, 12, shade(col, 0.1), 2.4)}</g>`; }
  function tree(x, y, h, col = '#58a86c') { return P(`M${x - 6},${y} L${x - 4},${y - h * 0.5} L${x + 4},${y - h * 0.5} L${x + 6},${y}Z`, '#a97c52', 2.4) + E(x, y - h * 0.62, h * 0.3, h * 0.3, col, 2.8) + E(x - h * 0.18, y - h * 0.5, h * 0.2, h * 0.18, shade(col, 0.1), 2.4) + E(x + h * 0.2, y - h * 0.52, h * 0.22, h * 0.2, shade(col, -0.08), 2.4); }
  // ---------- prédios ----------
  function windows(x, y, w, h, cols, rows, lit, seed = 0, t = 0, gap = 0.34) {
    let s = ''; const cw = w / cols, rh = h / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const on = lit && rnd(seed + r * 7 + c * 13) > 0.45; s += R(x + c * cw + cw * gap / 2, y + r * rh + rh * gap / 2, cw * (1 - gap), rh * (1 - gap), on ? '#ffe9a8' : '#a8c8de', 2, 2, N); }
    return s;
  }
  function building(x, ground, w, h, col, o = {}) {
    const y = ground - h; let s = R(x, y, w, h, col, 3, 3);
    s += R(x - 4, y - 6, w + 8, 10, shade(col, -0.14), 3, 2.6);
    s += windows(x + 8, y + 16, w - 16, h - 56, o.cols || Math.max(2, Math.round(w / 34)), o.rows || Math.max(2, Math.round(h / 40)), o.lit, o.seed || x);
    s += R(x + w / 2 - 14, ground - 36, 28, 36, shade(col, -0.25), 3, 2.6);
    if (o.awning) s += P(`M${x + w / 2 - 34},${ground - 40} L${x + w / 2 + 34},${ground - 40} L${x + w / 2 + 40},${ground - 56} L${x + w / 2 - 40},${ground - 56}Z`, o.awning, 2.6);
    return s;
  }
  function house(x, ground, w, h, col, roof = '#d98a6c', o = {}) {
    const y = ground - h; let s = R(x, y, w, h, col, 2, 3) + P(`M${x - 12},${y + 2} L${x + w / 2},${y - h * 0.42} L${x + w + 12},${y + 2}Z`, roof, 3);
    s += R(x + w * 0.12, y + h * 0.26, w * 0.24, h * 0.3, o.lit ? '#ffe9a8' : '#a8c8de', 2, 2.6) + R(x + w * 0.64, y + h * 0.26, w * 0.24, h * 0.3, o.lit ? '#ffe9a8' : '#a8c8de', 2, 2.6);
    s += R(x + w * 0.42, ground - h * 0.5, w * 0.16, h * 0.5, o.door || '#8a5a45', 2, 2.8);
    return s;
  }
  function skyline(x0, x1, ground, seed, tod) {
    let s = '', x = x0, i = 0; const dk = tod === 'night' ? 0.55 : 0;
    while (x < x1) { const w = 40 + rnd(seed + i) * 50, h = 60 + rnd(seed + i * 3) * 120, c = shade(PAL[(i + seed) % 8], dk ? -dk : 0.18); s += R(x, ground - h, w, h, c, 0, 0) + windows(x + 5, ground - h + 8, w - 10, h - 14, 3, Math.round(h / 22), tod === 'night' || tod === 'pink', seed + i, 0, 0.5); x += w + 4 + rnd(i * 9) * 10; i++; }
    return s;
  }
  // ---------- veículos ----------
  function car(x, y, k, col, flip = 1, o = {}) {
    const wob = o.moving ? Math.sin((o.t || 0) * 22) * 0.8 : 0;
    return `<g transform="translate(${f(x)},${f(y + wob)}) scale(${f(k * flip)},${k})">` + E(0, 2, 74, 7, '#000', 0, N, 'opacity=".18"') +
      P('M-74,-18 Q-76,-34 -52,-36 L-34,-58 Q-26,-66 -8,-66 L28,-66 Q42,-66 50,-54 L62,-36 Q76,-34 76,-18 Q76,-4 62,-4 L-62,-4 Q-74,-4 -74,-18Z', col, 3) +
      P('M-30,-56 Q-24,-61 -10,-61 L-6,-38 L-44,-38Z', '#b9dff0', 2.4) + P('M0,-61 L26,-61 Q34,-61 40,-52 L48,-38 L0,-38Z', '#b9dff0', 2.4) + R(-4, -62, 3, 26, N, 0, 0) +
      `<path d="M-60,-24 L66,-24" stroke="${shade(col, -0.2)}" stroke-width="2.4"/>` + R(66, -26, 10, 7, '#fff3b0', 2, 2) + R(-76, -26, 6, 7, '#e8553d', 2, 2) +
      C(-42, -4, 17, '#2a2f45', 3.2) + C(-42, -4, 8, '#c8ccd8', 2.4) + C(44, -4, 17, '#2a2f45', 3.2) + C(44, -4, 8, '#c8ccd8', 2.4) + '</g>';
  }
  function bus(x, y, k, flip = 1, o = {}) {
    const col = o.col || '#f0b84a', wob = o.moving ? Math.sin((o.t || 0) * 20) * 0.9 : 0, win = [];
    for (let i = 0; i < 5; i++) win.push(R(-122 + i * 46, -108, 40, 38, '#b9dff0', 4, 2.6));
    return `<g transform="translate(${f(x)},${f(y + wob)}) scale(${f(k * flip)},${k})">` + E(0, 2, 138, 8, '#000', 0, N, 'opacity=".18"') +
      R(-140, -128, 280, 108, col, 14, 3.4) + R(-140, -52, 280, 14, shade(col, -0.18), 0, 2.6) + win.join('') + (o.windowFill ? o.windowFill : '') +
      R(98, -108, 36, 70, '#b9dff0', 4, 2.6) + R(-140, -128, 280, 12, shade(col, 0.2), 8, 0) + R(120, -124, 16, 20, '#fff3b0', 3, 2.4) +
      P('M-140,-70 L-140,-20', col, 0) + C(-86, -20, 20, '#2a2f45', 3.4) + C(-86, -20, 9, '#c8ccd8', 2.4) + C(80, -20, 20, '#2a2f45', 3.4) + C(80, -20, 9, '#c8ccd8', 2.4) +
      R(-60, -136, 120, 16, '#fff', 4, 2.4) + T(0, -123, o.dest || 'CENTRO', 12, N) + '</g>';
  }
  function trafficLight(x, y, k, state) {
    const c = { r: '#ff5a4a', y: '#ffd24a', g: '#3ddc84' }; return `<g transform="translate(${x},${y}) scale(${k})">` + R(-4, -150, 8, 150, '#5b6075', 2, 2.6) + R(-14, -190, 28, 66, '#2b2f48', 6, 3) +
      C(0, -176, 8, state === 'r' ? c.r : '#4a2a2e', 2) + C(0, -156, 8, state === 'y' ? c.y : '#4a432a', 2) + C(0, -136, 8, state === 'g' ? c.g : '#2a4a38', 2) + (state ? C(0, { r: -176, y: -156, g: -136 }[state], 18, c[state], 0, N, 'opacity=".25"') : '') + '</g>';
  }
  function bench(x, y, k) { return `<g transform="translate(${x},${y}) scale(${k})">` + R(-44, -36, 88, 8, '#b9895c', 2, 2.6) + R(-44, -56, 88, 8, '#b9895c', 2, 2.6) + R(-40, -28, 6, 28, '#5b6075', 0, 2) + R(34, -28, 6, 28, '#5b6075', 0, 2) + '</g>'; }
  function busStopSign(x, y, k) { return `<g transform="translate(${x},${y}) scale(${k})">` + R(-3, -150, 6, 150, '#5b6075', 1, 2.4) + C(0, -156, 20, '#3a7bd5', 3) + T(0, -149, 'ÔNIBUS', 7.5, '#fff', '', 800) + R(-14, -126, 28, 10, '#fff', 2, 2) + '</g>'; }
  function lamp(x, y, k, lit) { return `<g transform="translate(${x},${y}) scale(${k})">` + R(-3, -170, 6, 170, '#5b6075', 1, 2.4) + P('M-3,-170 Q14,-182 30,-170', 'none', 4.4, '#5b6075') + R(22, -172, 18, 8, lit ? '#fff3b0' : '#a8a8b8', 3, 2.4) + (lit ? E(31, -140, 34, 46, '#fff3b0', 0, N, 'opacity=".2"') : '') + '</g>'; }
  // ---------- solo ----------
  function ground(y0, y1, x0, x1, col, o = {}) {
    let s = R(x0, y0, x1 - x0, y1 - y0, col, 0, 0);
    if (o.line) s += `<path d="M${x0},${y0} L${x1},${y0}" stroke="${N}" stroke-width="3"/>`;
    return s;
  }
  function road(x0, x1, y0, y1, o = {}) {
    let s = R(x0, y0, x1 - x0, y1 - y0, o.col || '#7d8499', 0, 0) + `<path d="M${x0},${y0} L${x1},${y0}" stroke="${N}" stroke-width="3"/>`;
    const dash = o.dash !== false; if (dash) for (let x = x0; x < x1; x += 90) s += R(x, (y0 + y1) / 2 - 3, 50, 6, '#f4efe2', 2, 0);
    return s;
  }
  function crosswalk(x, y0, y1, w) { let s = ''; for (let i = 0; i < 7; i++) s += R(x + i * (w / 7), y0, w / 7 * 0.55, y1 - y0, '#f4efe2', 0, 0, N, 'opacity=".9"'); return s; }
  function sidewalk(x0, x1, y0, y1) { let s = R(x0, y0, x1 - x0, y1 - y0, '#d9d6dd', 0, 0) + `<path d="M${x0},${y1} L${x1},${y1}" stroke="${N}" stroke-width="2.6"/>`; for (let x = x0; x < x1; x += 70) s += `<path d="M${x},${y0} L${x - 10},${y1}" stroke="#b9b6c4" stroke-width="2"/>`; return s; }

  G.W = { P, R, C, E, T, PAL, sky, cloud, palm, bush, tree, windows, building, house, skyline, car, bus, trafficLight, bench, busStopSign, lamp, ground, road, crosswalk, sidewalk };
})(window);
