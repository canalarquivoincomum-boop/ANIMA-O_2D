// kit.js — atalhos para escrever os atos do vídeo (estilo silhueta).
(function (G) {
  const { f } = G.L; const W = G.W, FX = G.FX, H = G.H; const K = G.K = {};
  K.FL = { street: 545, busstop: 545, busin: 556, workshop: 540, garage: 540, house: 500, sea: 470, bar: 540, airport: 540, road: 520, forest: 540, bath: 548, room: 560, vice: 545, plain: 526 };
  K.S = look => (a, fn, k) => G.sh(a, r => Object.assign({ look }, fn(r)), k);
  K.A = look => (t, fn) => G.shAt(t, r => Object.assign({ look }, fn(r)));
  const base = (c, rim, eye) => (x, o) => Object.assign({ c, x, s: 0.9, rim, eye }, o || {});
  K.el = base('elias', 'amber'); K.ra = base('raul', 'cyan', '#c8f8ff'); K.ja = base('jason', 'white'); K.ar = base('arthur', 'cyan', '#c8f8ff'); K.lu = base('lucia', 'magenta');
  K.fc = (x, set, s, z, dz, sit, up) => H.face(x, K.FL[set], s, z, dz === undefined ? 0.1 : dz, sit, up === undefined ? 70 : up);
  K.DK = { c1: '#04050d', c2: '#121733', floor: 480 }; K.DK2 = { c1: '#0a0d1e', c2: '#232a52', floor: 470 };
  K.DR = fn => (t, lt, s) => G.silSet(fn(t, lt, s));       // gráfico desenhado à mão: recebe a mesma correção de cor do cenário
  // motorista em silhueta dentro do carro
  K.drive = (x, y, k, col, t, e = 'tired') => { const hx = x + 6 * k, hy = y - 52 * k;
    return W.car(x, y, k, col, 1, {}) + `<clipPath id="dv${Math.round(x)}"><rect x="${x - 70 * k}" y="${y - 64 * k}" width="${140 * k}" height="${28 * k}"/></clipPath><g clip-path="url(#dv${Math.round(x)})"><path d="M${f(hx - 22 * k)},${f(y - 30 * k)} Q${f(hx - 18 * k)},${f(y - 44 * k)} ${f(hx)},${f(y - 40 * k)} Q${f(hx + 18 * k)},${f(y - 44 * k)} ${f(hx + 22 * k)},${f(y - 30 * k)}Z" fill="#05070f"/><ellipse cx="${f(hx)}" cy="${f(hy)}" rx="${f(9 * k)}" ry="${f(11 * k)}" fill="#05070f" stroke="#ffb35c" stroke-width="${f(1.4 * k)}"/>${FX.glints(hx + 2 * k, hy + 1 * k, 0.45 * k, 1, [x + 400, y], 0.1, 0, '#fff6d8', 4 * k)}</g>`; };
  // documento / papel
  K.doc = (x, y, w, h, title, lines, o = {}) => `<g transform="translate(${x},${y}) rotate(${o.rot || 0})">` + W.R(0, 0, w, h, o.col || '#f1ead6', 3, 3) + (title ? W.T(w / 2, 26, title, o.tsz || 16, '#1d2747') : '') + (lines || []).map((l, i) => `<text x="14" y="${(title ? 52 : 28) + i * 20}" font-family="Poppins" font-weight="800" font-size="12" fill="#1d2747" opacity=".75">${l}</text>`).join('') + '</g>';
  // fios de marionete saindo da cabeça/mãos para cima do quadro (quem controla)
  K.puppet = (x, y, s, t) => { let o = `<g stroke="#9fd4ff" stroke-width="1.2" opacity=".55">`; [[0, -262], [-34, -150], [34, -150], [0, -60]].forEach((p, i) => { o += `<path d="M${f(x + p[0] * s)},${f(y + p[1] * s)} L${f(x + p[0] * s * 0.4 + Math.sin(t * 0.8 + i) * 4)},-60"/>`; }); return o + '</g>'; };
  // carimbo de local/data (para qualquer plano): K.stamp(texto,x,y,t)
  K.st = (s, x, y, t, o = {}) => Object.assign({ s, x, y, t, r: o.r === undefined ? -6 : o.r, w: o.w || 260, c: o.c || '#e0342f', sz: o.sz || 34 }, o);
  K.cam = (a, b, c, d) => [a, b, c, d];
})(window);
