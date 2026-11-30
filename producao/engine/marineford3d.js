// marineford3d.js — Marineford em 3D (metros) v2: praça de pedra em ladrilhos, QG branco escalonado, picos de gelo, palco alto da execução,
// navios com velas, multidão com armas, fogo/fumaça, raios de sol e névoa. Câmera livre via cine3d.js.
(function (G) {
  const { f, lerp, clamp, rnd, shade, NAVY } = G.L; const C3 = G.C3; const MF3 = {};
  const fig = (x, y, k, col, h, i, marine) => { const hh = h * k, w = 0.5 * k, arm = (i % 5 === 0);
    return `<g transform="translate(${f(x)},${f(y)})"><path d="M${f(-w * 0.5)},0 L${f(-w * 0.45)},${f(-hh * 0.55)} L${f(w * 0.45)},${f(-hh * 0.55)} L${f(w * 0.5)},0Z" fill="${shade(col, -0.1)}"/><rect x="${f(-w * 0.58)}" y="${f(-hh * 0.9)}" width="${f(w * 1.16)}" height="${f(hh * 0.4)}" rx="${f(w * 0.25)}" fill="${col}"/><circle cx="0" cy="${f(-hh * 0.96)}" r="${f(Math.max(1.3, w * 0.38))}" fill="${shade(col, 0.2)}"/>` +
      (arm ? `<path d="M${f(w * 0.5)},${f(-hh * 0.8)} L${f(w * 1.2)},${f(-hh * 1.25)}" stroke="${shade(col, 0.35)}" stroke-width="${f(Math.max(0.8, w * 0.16))}"/>` : '') + (marine ? '' : `<path d="M${f(-w * 0.4)},${f(-hh * 0.99)} h${f(w * 0.8)}" stroke="#c9302c" stroke-width="${f(Math.max(0.8, w * 0.2))}"/>`) + '</g>'; };
  const arch = (x, y, k, w, h) => `<path d="M${f(x - w * k)},${f(y)} V${f(y - h * k * 0.6)} A${f(w * k)},${f(w * k)} 0 0 1 ${f(x + w * k)},${f(y - h * k * 0.6)} V${f(y)}Z" fill="#3a2a4a" opacity=".75"/>`;
  MF3.world = (c, t, o = {}) => { const it = []; const sky = C3.sky(c, [[0, '#150f38'], [0.4, '#6a2a66'], [0.75, '#e2573d'], [1, '#ffcc80']], ['#7b5a70', '#241b34']); it.push(sky);
    // sol + halo + raios
    const sun = C3.P(c, 26, 18, 600); if (sun) { it.push({ z: 9e8, svg: `<circle cx="${f(sun.x)}" cy="${f(sun.y)}" r="${f(Math.max(40, 30 * sun.k))}" fill="#ffd9a0" opacity=".95"/><circle cx="${f(sun.x)}" cy="${f(sun.y)}" r="${f(Math.max(120, 110 * sun.k))}" fill="#ffb066" opacity=".3" style="mix-blend-mode:screen"/>` + C3.rays(sun.x, sun.y, t, 9, '#ffd9a0', 0.14) }); }
    // nuvens (3 camadas, bordas iluminadas)
    for (let i = 0; i < 18; i++) { const L = i % 3, X = -300 + i * 36 + ((t * (0.8 + L * 0.6)) % 36), Y = 30 + (i * 19) % 90, Z = 380 + L * 90; it.push(C3.sprite(c, X, Y, Z, (x, y, k) => `<g opacity="${0.5 + L * 0.12}"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(38 * k)}" ry="${f(9 * k)}" fill="${['#4a2258', '#6a3068', '#8a3d6e'][L]}"/><ellipse cx="${f(x + 12 * k)}" cy="${f(y - 5 * k)}" rx="${f(24 * k)}" ry="${f(8 * k)}" fill="${['#5a2a62', '#7a3a70', '#9a4a72'][L]}"/><ellipse cx="${f(x + 8 * k)}" cy="${f(y - 8 * k)}" rx="${f(16 * k)}" ry="${f(3 * k)}" fill="#ffb27a" opacity=".5"/></g>`)); }
    // QG de Marineford (escalonado, branco, arcos)
    it.push(C3.box(c, -120, 120, 0, 12, 196, 212, '#a59aab')); it.push(C3.box(c, -78, 78, 12, 26, 200, 212, '#b3a9b8')); it.push(C3.box(c, -36, 36, 26, 46, 204, 212, '#c2b8c6')); it.push(C3.box(c, -14, 14, 46, 70, 206, 212, '#d0c7d4'));
    [-100, -60, 60, 100].forEach((x, i) => it.push(C3.spike(c, x, 204, 7, 36 + (i % 2) * 10, '#c9c0cd', { lw: 2.4 })));
    for (let i = -10; i <= 10; i++) it.push(C3.sprite(c, i * 10, 2, 195.5, (x, y, k) => arch(x, y, k, 1.6, 8)));
    for (let i = -5; i <= 5; i++) it.push(C3.sprite(c, i * 12, 13, 199.5, (x, y, k) => arch(x, y, k, 1.4, 7)));
    it.push(C3.sprite(c, 0, 58, 205, (x, y, k) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(5 * k)}" fill="#2a4a8a" stroke="${NAVY}" stroke-width="3"/><path d="M${f(x - 3 * k)},${f(y + 1.5 * k)} Q${f(x)},${f(y - 4.5 * k)} ${f(x + 3 * k)},${f(y + 1.5 * k)}" stroke="#fff" stroke-width="${f(0.8 * k)}" fill="none"/>`));
    // picos de gelo laterais (agrupados, alturas variadas)
    [-1, 1].forEach(sd => { for (let j = 0; j < 16; j++) { const X = sd * (36 + (j % 4) * 7 + rnd(j * 3.1) * 5), Z = -10 + j * 8.5 + rnd(j * 1.7) * 4, h = 16 + rnd(j * 5.3) * 30, w = 4 + rnd(j * 2.9) * 4; it.push(C3.spike(c, X, Z, w, h, '#a9d4e6', { ax: -sd * 2, shine: true })); } });
    // palco da execução (alto, branco, com escada e mastro com bandeira)
    it.push(C3.box(c, -16, 16, 0, 14, 76, 94, '#8d8294')); it.push(C3.box(c, -19, 19, 0, 3, 72, 98, '#6e6478')); it.push(C3.box(c, -4, 4, 0, 5, 70, 76, '#8a8092')); it.push(C3.box(c, -0.5, 0.5, 14, 24, 84, 85, '#554a58'));
    it.push(C3.box(c, -10, 10, 14, 15, 80, 82, '#a59aab')); [-14, 14].forEach(x => it.push(C3.box(c, x - 0.4, x + 0.4, 14, 30, 78, 79, '#7a6a7e')));
    it.push(C3.sprite(c, 14, 30, 78, (x, y, k) => `<path d="M${f(x)},${f(y)} h${f(8 * k)} l${f(-1.5 * k)},${f(2 * k)} l${f(1.5 * k)},${f(2 * k)} h${f(-8 * k)}Z" fill="#e8e0d0" stroke="${NAVY}" stroke-width="2"/>`));
    // navios (casco, mastros, velas) acima do gelo, ao fundo
    [[-100, 60, '#6a4a3a'], [105, 90, '#5a4a4a'], [-130, 140, '#5a4a4a'], [140, 150, '#6a4a3a']].forEach(([x, z, col]) => { it.push(C3.box(c, x - 20, x + 20, 0, 9, z, z + 58, col)); [0, 1].forEach(m => { const mz = z + 14 + m * 26; it.push(C3.box(c, x - 0.6, x + 0.6, 9, 46, mz, mz + 1.2, '#3a2a2a')); it.push(C3.box(c, x - 13, x + 13, 18 + m * 2, 40, mz + 0.6, mz + 1.0, '#eee6d4')); }); });
    // chão de ladrilhos (claro/escuro), manchas queimadas e rachaduras
    const gY = 0; let ground = ''; const T0 = 3;
    for (let ix = -9; ix < 9; ix++) for (let iz = 0; iz < 26; iz++) { const x0 = ix * T0, z0 = iz * T0 - 6; if (z0 + T0 < c.z + 0.3) continue; ground += C3.gpoly(c, [[x0, z0], [x0 + T0, z0], [x0 + T0, z0 + T0], [x0, z0 + T0]], (ix + iz) % 2 ? '#8a7482' : '#6f5c6c', 0.92, 0); }
    it.push({ z: 1e8, svg: ground });
    for (let i = 0; i < 9; i++) { const X = (rnd(i * 4.3) - 0.5) * 30, Z = 4 + rnd(i * 8.1) * 40; it.push({ z: 1e8 - 1, svg: C3.disc(c, X, Z, 1.2 + rnd(i * 6.1) * 2.4, '#1a1020', 0.5) }); }
    // rachaduras e manchas (cada rachadura é uma polilinha no chão)
    let cr = ''; for (let i = 0; i < 26; i++) { let X = (rnd(i * 6.1) - 0.5) * 40, Z = 3 + rnd(i * 2.7) * 48; let d = []; for (let k = 0; k < 5; k++) { X += (rnd(i * 9 + k) - 0.5) * 3.2; Z += 1.2 + rnd(i * 4 + k) * 2.2; const p = C3.P(c, X, 0, Z); if (p) d.push(f(p.x) + ',' + f(p.y)); } if (d.length > 2) cr += `<path d="M${d.join(' L')}" stroke="#120a1c" stroke-width="${f(1.2 + rnd(i) * 1.8)}" fill="none" opacity=".7" stroke-linecap="round"/>`; }
    it.push({ z: 1e8 - 2, svg: cr });
    it.push(C3.grid(c, { z0: 0, z1: 160, dz: 6, x: 60, dx: 6, col: '#150d22', op: 0.35 }));
    // entulho, barris, canhões, caixas
    for (let i = 0; i < 30; i++) { const X = (rnd(i * 3.7) - 0.5) * 56, Z = 3 + rnd(i * 9.1) * 70, w = 0.4 + rnd(i * 5.3) * 1.4, h = 0.3 + rnd(i * 2.9) * 1.0; if (Math.abs(X) < 3.2 && Z < 12) continue; it.push(C3.box(c, X - w, X + w, 0, h, Z - w, Z + w, i % 3 ? '#8a7a8a' : '#6a5a6a', { lw: 2 })); }
    for (let i = 0; i < 8; i++) { const X = (rnd(i * 11.3) - 0.5) * 44, Z = 8 + rnd(i * 7.9) * 50; if (Math.abs(X) < 3.5 && Z < 12) continue; it.push(C3.box(c, X - 0.5, X + 0.5, 0, 1.0, Z - 0.5, Z + 0.5, '#7a4a2a', { lw: 2 })); }
    // bandeiras da Marinha e dos piratas
    [[-12, 20, '#e8e0d0'], [14, 28, '#e8e0d0'], [-22, 40, '#1c1620'], [24, 44, '#1c1620']].forEach(([X, Z, col], i) => { it.push(C3.box(c, X - 0.08, X + 0.08, 0, 6, Z, Z + 0.16, '#5a4a4a', { lw: 1.4 })); it.push(C3.sprite(c, X, 6, Z, (x, y, k) => `<path d="M${f(x)},${f(y)} h${f(2.4 * k)} q${f(Math.sin(t * 3 + i) * 0.3 * k)},${f(0.7 * k)} 0,${f(1.4 * k)} h${f(-2.4 * k)}Z" fill="${col}" stroke="${NAVY}" stroke-width="1.6"/>`)); });
    // multidão com armas (marinheiros × piratas)
    if (o.crowd !== false) for (let i = 0; i < 160; i++) { const side = rnd(i * 1.9) < 0.5 ? -1 : 1, X = side * (3.5 + rnd(i * 7.7) * 34), Z = 6 + rnd(i * 4.1) * 80, marine = (Z > 36) === (side > 0); if (Math.abs(X) < 4 && Z < 14) continue; it.push(C3.sprite(c, X, 0, Z, (x, y, k, zz) => zz < 6 ? '' : fig(x, y, k, marine ? '#3a4f86' : '#2c2034', 1.7, i, marine))); }
    // fogueiras com chamas animadas + colunas de fumaça
    [[-14, 22], [12, 30], [-24, 46], [20, 58], [-6, 66], [30, 20]].forEach(([X, Z], i) => it.push(C3.sprite(c, X, 0, Z, (x, y, k) => `<circle cx="${f(x)}" cy="${f(y - 1.2 * k)}" r="${f(3.6 * k)}" fill="#ff7a2a" opacity=".28" style="mix-blend-mode:screen"/>` + [0, 1, 2].map(j => `<path d="M${f(x - (0.8 - j * 0.1) * k)},${f(y)} q${f(-0.3 * k)},${f(-1.6 * k)} ${f((0.3 + Math.sin(t * 7 + i + j) * 0.25) * k)},${f((-2.4 - j * 0.5) * k)} q${f(0.4 * k)},${f(1.2 * k)} ${f(0.9 * k)},${f(0.6 * k)} q${f(0.4 * k)},${f(0.9 * k)} ${f(0.3 * k)},${f(2 * k)}Z" fill="${['#ff6a2a', '#ffa02e', '#ffd36a'][j]}" opacity=".95"/>`).join(''))));
    [[-34, 90], [36, 110], [-10, 150], [60, 130]].forEach(([X, Z], i) => it.push(C3.sprite(c, X, 0, Z, (x, y, k) => `<path d="M${f(x - 3 * k)},${f(y)} q${f(-4 * k)},${f(-24 * k)} ${f(2 * k + Math.sin(t + i) * k)},${f(-46 * k)} q${f(8 * k)},${f(-8 * k)} ${f(16 * k)},${f(-4 * k)} q${f(-6 * k)},${f(26 * k)} ${f(-8 * k)},${f(50 * k)}Z" fill="#2a1c30" opacity=".6"/>`)));
    // névoa/poeira rasteira + brasas
    it.push({ z: 60, svg: `<defs><linearGradient id="hz3" gradientUnits="userSpaceOnUse" x1="0" y1="${f(sky.hy - 180)}" x2="0" y2="${f(sky.hy + 220)}"><stop offset="0" stop-color="#ff9a5a" stop-opacity="0"/><stop offset="0.5" stop-color="#ff9a5a" stop-opacity=".34"/><stop offset="1" stop-color="#7a4a7a" stop-opacity="0"/></linearGradient></defs><rect x="-1500" y="${f(sky.hy - 180)}" width="4000" height="400" fill="url(#hz3)"/>` });
    it.push(C3.embers(c, t, 90, [-30, 30, 0.2, 16, 1, 50], 3));
    return it; };
  G.MF3 = MF3;
})(window);
