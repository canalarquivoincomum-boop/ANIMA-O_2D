// marineford3d.js — Marineford em 3D (metros): praça de pedra, muralha do QG, paredes de gelo, palco da execução, navios, multidão, fogo.
(function (G) {
  const { f, lerp, clamp, rnd, shade, NAVY } = G.L; const C3 = G.C3; const MF3 = {};
  const crowdFig = (x, y, k, col, h, ph) => { const hh = h * k, w = 0.45 * k; return `<g transform="translate(${f(x)},${f(y)})"><path d="M${f(-w * 0.5)},0 L${f(-w * 0.45)},${f(-hh * 0.55)} L${f(w * 0.45)},${f(-hh * 0.55)} L${f(w * 0.5)},0Z" fill="${col}" opacity=".96"/><rect x="${f(-w * 0.55)}" y="${f(-hh * 0.9)}" width="${f(w * 1.1)}" height="${f(hh * 0.38)}" rx="${f(w * 0.25)}" fill="${col}"/><circle cx="0" cy="${f(-hh * 0.96)}" r="${f(Math.max(1.2, w * 0.36))}" fill="${shade(col, 0.18)}"/></g>`; };
  // o.cam: câmera; retorna lista de itens + horizonte
  MF3.world = (c, t, o = {}) => { const it = []; const dusk = o.dusk === undefined ? 1 : o.dusk;
    const sky = C3.sky(c, [[0, '#1c1442'], [0.45, '#7a2f66'], [0.8, '#e0603f'], [1, '#ffc27a']], ['#7a5a6e', '#2c2038']); it.push(sky);
    // sol grande e baixo atrás da muralha
    it.push(C3.sprite(c, 28, 20, 600, (x, y, k) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(26 * k)}" fill="#ffd9a0" opacity=".95"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(80 * k)}" fill="#ffb066" opacity=".35" style="mix-blend-mode:screen"/>`));
    // nuvens/fumaça em camadas
    for (let i = 0; i < 14; i++) { const X = -260 + i * 42 + ((t * (1.2 + (i % 3) * 0.5)) % 40), Y = 38 + (i * 17) % 80, Z = 420 + (i % 4) * 70; it.push(C3.sprite(c, X, Y, Z, (x, y, k) => `<g fill="${i % 2 ? '#5a2a62' : '#8a3a6a'}" opacity="${0.55 + (i % 3) * 0.1}"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(34 * k)}" ry="${f(8 * k)}"/><ellipse cx="${f(x + 14 * k)}" cy="${f(y - 6 * k)}" rx="${f(22 * k)}" ry="${f(8 * k)}"/><ellipse cx="${f(x - 16 * k)}" cy="${f(y - 4 * k)}" rx="${f(20 * k)}" ry="${f(7 * k)}"/></g>`)); }
    // muralha/quartel-general ao fundo
    it.push(C3.box(c, -90, 90, 0, 30, 190, 200, '#d9d2d8'));
    [-70, -35, 0, 35, 70].forEach((x, i) => it.push(C3.box(c, x - 6, x + 6, 0, 44 + (i % 2) * 10, 180, 196, '#e6e0e6')));
    for (let i = -9; i <= 9; i++) it.push(C3.sprite(c, i * 9, 12, 188, (x, y, k) => `<rect x="${f(x - 1.4 * k)}" y="${f(y - 2 * k)}" width="${f(2.8 * k)}" height="${f(7 * k)}" fill="#3a2a4a" opacity=".7"/>`));
    // paredes de gelo (baía de Marineford) com topo irregular
    [-1, 1].forEach(sd => { for (let j = 0; j < 7; j++) { const z0 = j * 26 - 20, h = 14 + (j * 7) % 22, x0 = sd * (44 + (j % 3) * 4); it.push(C3.box(c, Math.min(x0, x0 + sd * 14), Math.max(x0, x0 + sd * 14), 0, h, z0, z0 + 26, '#b9dcec')); } });
    // palco da execução
    it.push(C3.box(c, -14, 14, 0, 9, 74, 92, '#9b8f9b')); it.push(C3.box(c, -18, 18, 0, 3, 70, 96, '#7a6e7c')); it.push(C3.box(c, -0.5, 0.5, 9, 16, 82.4, 83.2, '#554a58'));
    it.push(C3.sprite(c, 0, 9.2, 78, (x, y, k) => `<g transform="translate(${f(x)},${f(y)})"><circle cx="0" cy="${f(-1.5 * k)}" r="${f(0.32 * k)}" fill="#e2ad82"/><rect x="${f(-0.45 * k)}" y="${f(-1.2 * k)}" width="${f(0.9 * k)}" height="${f(1.2 * k)}" fill="#2d4f9b"/><path d="M${f(-0.4 * k)},${f(-1.8 * k)} h${f(0.8 * k)} l${f(-0.1 * k)}${f(0.3 * k)} h${f(-0.6 * k)}Z" fill="#e9873b"/></g>`));
    // navios ao fundo/lados
    [[-90, 150, '#6a4a3a'], [90, 160, '#5a4a4a'], [-130, 220, '#5a4a4a'], [140, 230, '#6a4a3a']].forEach(([x, z, col]) => { it.push(C3.box(c, x - 18, x + 18, 0, 8, z, z + 50, col)); it.push(C3.box(c, x - 0.6, x + 0.6, 8, 40, z + 22, z + 24, '#3a2a2a')); it.push(C3.box(c, x - 12, x + 12, 14, 34, z + 22.6, z + 23.2, '#e9e0d0')); });
    // chão: grade de pedras em perspectiva
    it.push(C3.grid(c, { z0: 0, z1: 160, dz: 6, x: 60, dx: 6, col: '#150d22', op: 0.9 }));
    // entulho e crateras
    for (let i = 0; i < 26; i++) { const X = (rnd(i * 3.7) - 0.5) * 50, Z = 4 + rnd(i * 9.1) * 70, w = 0.5 + rnd(i * 5.3) * 1.6, h = 0.3 + rnd(i * 2.9) * 1.1; if (Math.abs(X) < 3 && Z < 14) continue; it.push(C3.box(c, X - w, X + w, 0, h, Z - w, Z + w, i % 3 ? '#8a7a8a' : '#6a5a6a')); }
    // multidão (soldados e piratas) em fileiras
    if (o.crowd !== false) for (let i = 0; i < 110; i++) { const side = rnd(i * 1.9) < 0.5 ? -1 : 1, X = side * (4 + rnd(i * 7.7) * 34), Z = 8 + rnd(i * 4.1) * 80, marine = (Z > 38) === (side > 0);
      if (Math.abs(X) < 5 && Z < 16) continue; it.push(C3.sprite(c, X, 0, Z, (x, y, k) => crowdFig(x, y, k, marine ? '#3a4f86' : '#2a2030', 1.7, i))); }
    // fogueiras
    [[-14, 22], [12, 30], [-24, 46], [20, 58]].forEach(([X, Z], i) => it.push(C3.sprite(c, X, 0, Z, (x, y, k) => `<circle cx="${f(x)}" cy="${f(y - 1.2 * k)}" r="${f(3.2 * k)}" fill="#ff7a2a" opacity=".3" style="mix-blend-mode:screen"/><path d="M${f(x - 0.7 * k)},${f(y)} q${f(-0.3 * k)},${f(-1.6 * k)} ${f(0.3 * k + Math.sin(t * 6 + i) * 0.2 * k)},${f(-2.6 * k)} q${f(0.2 * k)},${f(1.2 * k)} ${f(0.5 * k)},${f(0.4 * k)} q${f(0.5 * k)},${f(0.8 * k)} ${f(0.4 * k)},${f(2.2 * k)}Z" fill="#ffb02e" opacity=".9"/>`)));
    it.push({ z: 60, svg: `<defs><linearGradient id="hz3" gradientUnits="userSpaceOnUse" x1="0" y1="${f(sky.hy - 160)}" x2="0" y2="${f(sky.hy + 200)}"><stop offset="0" stop-color="#ff9a5a" stop-opacity="0"/><stop offset="0.5" stop-color="#ff9a5a" stop-opacity=".32"/><stop offset="1" stop-color="#7a4a7a" stop-opacity="0"/></linearGradient></defs><rect x="-300" y="${f(sky.hy - 160)}" width="1200" height="360" fill="url(#hz3)"/>` });
    it.push(C3.embers(c, t, 70, [-30, 30, 0.2, 14, 2, 50], 3));
    return it; };
  G.MF3 = MF3;
})(window);
