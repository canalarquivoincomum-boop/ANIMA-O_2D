// sets_c.js — fundo liso (comparações), vinhetas de "fotografia" (posto, praia, viatura, ...) e gráficos de inserção.
(function (G) {
  const { f, rnd, shade, clamp } = G.L; const { P, R, C, E, T } = G.W; const W = G.W; const N = '#1d2747';
  const SETS = G.SETS = G.SETS || {};
  SETS.plain = (t, so = {}) => {
    const c1 = so.c1 || '#e9dcc4', c2 = so.c2 || '#f6ecd8', fl = so.floor === undefined ? 470 : so.floor;
    const far = `<defs><linearGradient id="pl${so.c1 || 0}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs><rect x="-700" y="-300" width="2500" height="1200" fill="url(#pl${so.c1 || 0})"/>`;
    const mid = [0, 1, 2, 3, 4].map(i => C(-100 + i * 300 + Math.sin(t * 0.3 + i) * 10, 150 + (i % 2) * 90, 90 + (i % 3) * 20, shade(c1, 0.1), 0, N, 'opacity=".35"')).join('');
    const near = R(-700, fl, 2500, 400, shade(c1, -0.12), 0, 0) + `<path d="M-700,${fl} L1800,${fl}" stroke="${N}" stroke-width="3" opacity=".6"/>`;
    return { far, mid, near, fore: '', floor: fl + 56, sc: 1 };
  };

  // vinheta dentro de uma moldura (x,y,w,h); inclui o homem de rosto repetido em outra vida
  function frame(x, y, w, h, body, o = {}) {
    const id = 'vg' + Math.round(x * 7 + y * 13 + w);
    return `<g transform="translate(${f(x)},${f(y)})"><clipPath id="${id}"><rect width="${w}" height="${h}" rx="${o.r || 0}"/></clipPath><g clip-path="url(#${id})">${body}</g>${R(0, 0, w, h, 'none', o.r || 0, o.sw === undefined ? 4 : o.sw)}</g>`;
  }
  const V = G.VIG = {
    frame,
    gas: (x, y, w, h, t) => { const k = h / 400; return frame(x, y, w, h, `<g transform="scale(${f(k)})">` + W.sky(0, w / k, 0, 300, 'day', t) + R(0, 300, w / k, 120, '#9aa3b8', 0, 0) + R(40, 90, 360, 26, '#e8553d', 4, 3) + R(60, 116, 14, 190, '#e9edf5', 0, 3) + R(366, 116, 14, 190, '#e9edf5', 0, 3) + R(120, 150, 70, 150, '#3e9a56', 8, 3) + R(130, 164, 50, 40, '#fff', 4, 2.6) + T(155, 190, '$', 22, '#3e9a56') + `</g>` + G.CH.drawChar({ cast: 'gas', x: w * 0.68, y: h * 0.97, s: h / 320, t, pose: G.CH.POSE.relax, expr: G.CH.EXPR.smile, look: [w / 2, h * 0.4], light: null }).svg); },
    beach: (x, y, w, h, t) => { const k = h / 400; return frame(x, y, w, h, `<g transform="scale(${f(k)})">` + W.sky(0, w / k, 0, 210, 'day', t) + R(0, 200, w / k, 90, '#5db3d6', 0, 0) + `<path d="M0,215 q30,-10 60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0" stroke="#fff" stroke-width="3" fill="none"/>` + R(0, 280, w / k, 140, '#f3dea8', 0, 0) + P('M60,200 Q130,120 200,200Z', '#e8553d', 3) + R(128, 200, 5, 100, '#8a6a48', 0, 2) + `</g>` + G.CH.drawChar({ cast: 'beach', x: w * 0.7, y: h * 0.97, s: h / 320, t, pose: G.CH.POSE.relax, expr: G.CH.EXPR.happy, look: [w / 2, h * 0.4], light: null }).svg); },
    patrol: (x, y, w, h, t) => { const k = h / 400; return frame(x, y, w, h, `<g transform="scale(${f(k)})">` + R(0, 0, w / k, 420, '#2c3558', 0, 0) + R(0, 270, w / k, 150, '#3b4468', 0, 0) + R(40, 60, 150, 110, '#9fd4ff', 6, 3) + R(w / k - 190, 60, 150, 110, '#9fd4ff', 6, 3) + R(0, 300, w / k, 40, '#1d2747', 0, 0) + `<g opacity="${f(0.55 + 0.45 * Math.sin(t * 9))}">` + R(w / k / 2 - 70, 20, 60, 22, '#ff5a4a', 4, 2.6) + R(w / k / 2 + 10, 20, 60, 22, '#3a7bd5', 4, 2.6) + `</g></g>` + G.CH.drawChar({ cast: 'cop', x: w * 0.5, y: h * 1.0, s: h / 330, t, pose: G.CH.POSE.sitIdle, expr: G.CH.EXPR.neutral, look: [w / 2, h * 0.3], light: null }).svg + R(0, h * 0.78, w, h * 0.3, '#2b2f48', 0, 3)); },
    shop: (x, y, w, h, t) => { const k = h / 400; return frame(x, y, w, h, `<g transform="scale(${f(k)})">` + R(0, 0, w / k, 420, '#f1e4c4', 0, 0) + R(0, 300, w / k, 120, '#b9895c', 0, 0) + [0, 1, 2].map(i => R(30 + i * 130, 110, 90, 12, '#8a6a48', 2, 2.6) + [0, 1, 2].map(j => R(36 + i * 130 + j * 28, 80, 20, 30, ['#e8553d', '#3a7bd5', '#e0b04a'][j], 3, 2)).join('')).join('') + `</g>` + G.CH.drawChar({ cast: 'chef', x: w * 0.68, y: h * 0.97, s: h / 320, t, pose: G.CH.POSE.relax, expr: G.CH.EXPR.warm, look: [w / 2, h * 0.4], light: null }).svg); },
    boat: (x, y, w, h, t) => { const k = h / 400; return frame(x, y, w, h, `<g transform="scale(${f(k)})">` + W.sky(0, w / k, 0, 200, 'day', t) + R(0, 190, w / k, 230, '#5db3d6', 0, 0) + `</g>` + G.CH.drawChar({ cast: 'fisher', x: w * 0.5, y: h * 0.95, s: h / 320, t, pose: G.CH.POSE.relax, expr: G.CH.EXPR.smile, look: [w / 2, h * 0.4], light: null }).svg); }
  };
  // celular em primeiro plano com uma imagem (draw shot completo)
  G.phoneFrame = (inner, w = 420, h = 520) => `<g transform="translate(${512 - w / 2},${288 - h / 2 - 10})">` + R(-14, -14, w + 28, h + 28, '#2b2f48', 30, 4) + `<clipPath id="phs"><rect width="${w}" height="${h}" rx="18"/></clipPath><g clip-path="url(#phs)">${inner}</g>` + R(0, 0, w, h, 'none', 18, 2) + R(w / 2 - 36, 8, 72, 10, '#2b2f48', 5, 0) + '</g>';
  // balão "ícone" simples e consistentes
  G.icon = {
    truck: (x, y, k) => `<g transform="translate(${x},${y}) scale(${k})">` + R(-90, -70, 120, 80, '#e0b04a', 4, 3.4) + R(30, -50, 52, 60, '#3a7bd5', 4, 3.4) + R(38, -42, 30, 24, '#b9dff0', 3, 2.4) + C(-60, 14, 18, '#2a2f45', 3.4) + C(-60, 14, 8, '#c8ccd8', 2) + C(56, 14, 18, '#2a2f45', 3.4) + C(56, 14, 8, '#c8ccd8', 2) + '</g>',
    cupNo: (x, y, k) => `<g transform="translate(${x},${y}) scale(${k})">` + R(-34, -50, 68, 72, '#fff', 8, 3.4) + `<path d="M34,-34 q26,0 26,20 q0,20 -26,20" fill="none" stroke="${N}" stroke-width="3.4"/><path d="M-12,-62 q-8,-14 0,-26 M8,-62 q-8,-14 0,-26" stroke="#9aa3b8" stroke-width="3" fill="none"/><path d="M-62,-82 L62,36" stroke="#d13b3b" stroke-width="9" stroke-linecap="round"/><circle cx="0" cy="-23" r="62" fill="none" stroke="#d13b3b" stroke-width="9"/>` + '</g>',
    flag: (x, y, k, c1, c2) => `<g transform="translate(${x},${y}) scale(${k})">` + R(-4, -90, 8, 130, '#8a6a48', 2, 2.6) + P('M4,-88 L90,-70 L4,-48Z', c1, 3.4) + P('M4,-48 L90,-30 L4,-8Z', c2, 3.4) + '</g>'
  };
})(window);
