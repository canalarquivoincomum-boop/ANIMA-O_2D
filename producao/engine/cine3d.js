// cine3d.js — câmera 2.5D: projeção em perspectiva de mundo 3D (metros) com personagens como "billboards".
// Dá dolly, travelling, órbita, plongée/contra-plongée, rolagem (dutch), paralaxe real e profundidade, sobre o rig 2D do motor.
(function (G) {
  const { f, lerp, clamp, E, noise1, rnd, shade, NAVY } = G.L; const { drawChar } = G.CH;
  const C3 = {}; let CX = 288, CY = 470, W_ = 576, H_ = 1024; C3.view = (w, h, cy) => { W_ = w; H_ = h; CX = w / 2; CY = cy === undefined ? h * 0.46 : cy; C3.W = w; C3.H = h; }; C3.W = 576; C3.H = 1024;
  // ---------- câmera ----------
  // keys: [{t, x, y, z, yaw, pitch, roll, fov, e}] — t em segundos do plano; e = easing (io|out|in|lin)
  C3.cam = (keys, lt, shake) => {
    let a = keys[0], b = keys[0], u = 0;
    for (let i = 0; i < keys.length; i++) { if (lt >= keys[i].t) { a = keys[i]; b = keys[Math.min(i + 1, keys.length - 1)]; } }
    if (b !== a) { u = clamp((lt - a.t) / Math.max(1e-6, b.t - a.t)); const ez = E[b.e || 'io'] || (x => x); u = ez(u); }
    const g = k => lerp(a[k] || 0, b[k] || 0, u), c = { x: g('x'), y: g('y'), z: g('z'), yaw: g('yaw'), pitch: g('pitch'), roll: g('roll'), fov: lerp(a.fov || 60, b.fov || 60, u) };
    if (shake) { const t = lt * 60; c.x += noise1(t * 0.9, 11) * shake * 0.05; c.y += noise1(t * 0.8, 12) * shake * 0.05; c.roll += noise1(t * 0.7, 13) * shake * 0.6; }
    return c;
  };
  C3.P = (c, X, Y, Z) => {
    const dx = X - c.x, dy = Y - c.y, dz = Z - c.z, ya = c.yaw * Math.PI / 180, pa = c.pitch * Math.PI / 180;
    const x1 = dx * Math.cos(ya) - dz * Math.sin(ya), z1 = dx * Math.sin(ya) + dz * Math.cos(ya);
    const y2 = dy * Math.cos(pa) - z1 * Math.sin(pa), z2 = dy * Math.sin(pa) + z1 * Math.cos(pa);
    if (z2 < 0.15) return null;
    const F = CX / Math.tan(c.fov * Math.PI / 360), k = F / z2; return { x: CX + x1 * k, y: CY - y2 * k, k, z: z2 };
  };
  C3.horizon = (c) => { const p = C3.P(c, c.x + Math.sin(c.yaw * Math.PI / 180) * 1e5, c.y, c.z + Math.cos(c.yaw * Math.PI / 180) * 1e5); return p ? p.y : (c.pitch > 0 ? 1e4 : -1e4); };
  // ---------- peças ----------
  C3.sky = (c, stops, groundCols) => { const hy = clamp(C3.horizon(c), -2000, 3000), top = Math.min(hy, 1024);
    let s = `<defs><linearGradient id="sk3" gradientUnits="userSpaceOnUse" x1="0" y1="${f(Math.min(-100, hy - 900))}" x2="0" y2="${f(hy)}">${stops.map((q, i) => `<stop offset="${q[0]}" stop-color="${q[1]}"/>`).join('')}</linearGradient><linearGradient id="gr3" gradientUnits="userSpaceOnUse" x1="0" y1="${f(hy)}" x2="0" y2="${f(hy + 500)}"><stop offset="0" stop-color="${groundCols[0]}"/><stop offset="1" stop-color="${groundCols[1]}"/></linearGradient></defs>`;
    s += `<rect x="-1500" y="-1200" width="4000" height="${f(hy + 1200)}" fill="url(#sk3)"/><rect x="-1500" y="${f(hy)}" width="4000" height="${f(Math.max(0, 1400 - hy))}" fill="url(#gr3)"/>`; return { z: 1e9, svg: s, hy }; };
  C3.line3 = (c, A, B, col, w, op = 1) => { const a = C3.P(c, A[0], A[1], A[2]), b = C3.P(c, B[0], B[1], B[2]); if (!a || !b) return ''; return `<path d="M${f(a.x)},${f(a.y)} L${f(b.x)},${f(b.y)}" stroke="${col}" stroke-width="${f(Math.max(0.6, w))}" opacity="${op}" fill="none"/>`; };
  C3.grid = (c, o) => { let s = ''; const z0 = o.z0 || 0, z1 = o.z1 || 120, dz = o.dz || 4, xs = o.x || 60, dx = o.dx || 4;
    for (let z = Math.ceil((c.z + 0.5) / dz) * dz; z < z1; z += dz) { const p = C3.P(c, 0, 0, z); if (!p) continue; s += C3.line3(c, [-xs, 0, z], [xs, 0, z], o.col, 0.4 + 4 * p.k / 100, Math.max(0.05, o.op * (1 - z / z1))); }
    for (let x = -xs; x <= xs; x += dx) s += C3.line3(c, [x, 0, Math.max(z0, c.z + 0.6)], [x, 0, z1], o.col, 1.2, o.op * 0.9); return { z: 1e8, svg: s }; };
  C3.box = (c, x0, x1, y0, y1, z0, z1, col, o = {}) => { // caixa com 3 faces visíveis (frente, lado, topo) pintadas por luz
    const P = (x, y, z) => C3.P(c, x, y, z); const faces = [];
    const quad = (pts, fill, op) => { if (pts.some(q => !q)) return; faces.push(`<path d="M${pts.map(q => f(q.x) + ',' + f(q.y)).join(' L')}Z" fill="${fill}" stroke="${o.line === 0 ? 'none' : NAVY}" stroke-width="${o.lw || 2.4}" stroke-linejoin="round" opacity="${op || 1}"/>`); };
    if (c.z < z0) quad([P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0)], col, 1);
    if (c.z > z1) quad([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], shade(col, -0.2), 1);
    if (c.x < x0) quad([P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0)], shade(col, -0.28), 1);
    if (c.x > x1) quad([P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1), P(x1, y1, z0)], shade(col, -0.18), 1);
    if (c.y > y1) quad([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], shade(col, 0.2), 1);
    const q = P((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return { z: q ? q.z : 1e5, svg: faces.join('') }; };
  C3.sprite = (c, X, Y, Z, fn) => { const p = C3.P(c, X, Y, Z); if (!p) return { z: 1e5, svg: '' }; return { z: p.z, svg: fn(p.x, p.y, p.k, p.z) }; };
  // personagem como billboard: height em metros (1.75 padrão); s do rig = altura_em_px / 270
  C3.char = (c, cast, X, Z, o = {}) => { const Y = o.y || 0, H = (o.h || (G.OP && G.OP.H && G.OP.H[cast]) || 1.75) * (o.size || 1); const p = C3.P(c, X, Y, Z); if (!p) return { z: 1e5, svg: '' };
    const s = H * p.k / 270; if (s < 0.02) return { z: p.z, svg: '' };
    const d = drawChar(Object.assign({ cast, x: p.x, y: p.y, s, flip: o.flip || 1, t: o.t || 0, ph: o.ph || 0, pose: o.pose, expr: o.expr, look: o.look, turn: o.turn, light: o.light || { ox: 1, oy: -0.7, rim: o.rim || '#ffd9a0' }, propsFn: o.propsFn, idle: o.idle, walk: o.walk }, o.raw || {}));
    const ca = G.CH.CAST[cast], hy = p.y + s * (-208 - (ca.legExt || 0) + ((ca.headS || 1) < 1 ? (1 - ca.headS) * 30 : 0)), body = o.rot ? `<g transform="rotate(${o.rot} ${f(p.x)} ${f(p.y)})">${d.svg}</g>` : d.svg;
    return { z: p.z, svg: (o.under || '') + body + (o.over || ''), x: p.x, y: p.y, s, hx: p.x, hy }; };
  C3.glow = (c, X, Y, Z, r, col, op = 0.6) => C3.sprite(c, X, Y, Z, (x, y, k) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * k)}" fill="${col}" opacity="${op}" style="mix-blend-mode:screen"/>`);
  C3.embers = (c, t, n, box, seed = 1) => { let s = ''; for (let i = 0; i < n; i++) { const r1 = rnd(i * 7.1 + seed), r2 = rnd(i * 3.3 + seed), r3 = rnd(i * 5.9 + seed), u = (t * (0.25 + r1 * 0.4) + r2) % 1;
      const X = lerp(box[0], box[1], r1), Y = lerp(box[2], box[3], 1 - u) + Math.sin(t * 2 + i) * 0.3, Z = lerp(box[4], box[5], r3), p = C3.P(c, X, Y, Z); if (!p) continue;
      s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(Math.max(0.8, 0.05 * p.k * (0.5 + r2)))}" fill="${i % 3 ? '#ffb02e' : '#ff6a2a'}" opacity="${f(0.9 * Math.sin(u * Math.PI))}"/>`; } return { z: 5, svg: s }; };
  // ---------- composição ----------
  // items: [{z, svg}] → desenha do mais longe para o mais perto
  C3.render = (c, items, o = {}) => { items.sort((a, b) => b.z - a.z);
    const zoom = 1 + Math.abs(c.roll) * 0.012 + (o.zoom || 0);
    return `<g transform="translate(${CX},${CY}) rotate(${f(c.roll)}) scale(${f(zoom)}) translate(${-CX},${-CY})">${items.map(i => i.svg).join('')}</g>`; };
  // ---------- efeitos de pós ----------
  C3.speedLines = (x, y, t, n = 38, col = '#fff', op = 0.55, r0 = 90) => { let s = '';
    for (let i = 0; i < n; i++) { const a = rnd(i * 2.17) * 6.283, l0 = r0 + rnd(i * 5.3) * 120, l1 = l0 + 260 + rnd(i * 3.1) * 520, jit = Math.floor(t * 24) * 0.37, w = 1.5 + rnd(i * 9.1 + jit) * 4;
      s += `<path d="M${f(x + Math.cos(a) * l0)},${f(y + Math.sin(a) * l0)} L${f(x + Math.cos(a) * l1)},${f(y + Math.sin(a) * l1)}" stroke="${col}" stroke-width="${f(w)}" opacity="${f(op * (0.4 + rnd(i * 1.7 + jit) * 0.6))}" stroke-linecap="round"/>`; } return s; };
  C3.vignette = (op = 0.55) => `<defs><radialGradient id="vg3" cx="0.5" cy="0.47" r="0.75"><stop offset="0.45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${op}"/></radialGradient></defs><rect x="-50" y="-50" width="${W_ + 100}" height="${H_ + 100}" fill="url(#vg3)"/>`;
  C3.grade = (col, op, mode = 'soft-light') => `<rect x="-50" y="-50" width="${W_ + 100}" height="${H_ + 100}" fill="${col}" opacity="${op}" style="mix-blend-mode:${mode}"/>`;
  C3.flash = (a, col = '#fff') => a > 0.01 ? `<rect x="-50" y="-50" width="${W_ + 100}" height="${H_ + 100}" fill="${col}" opacity="${f(clamp(a))}"/>` : '';
  C3.rings = (x, y, u, col = '#fff', n = 3, R = 420) => { let s = ''; for (let i = 0; i < n; i++) { const q = clamp(u - i * 0.12); if (q <= 0 || q >= 1) continue; s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(q * R)}" fill="none" stroke="${col}" stroke-width="${f(16 * (1 - q) + 2)}" opacity="${f(0.85 * (1 - q))}"/>`; } return s; };
  C3.bars = (a) => a > 0.01 ? `<rect width="576" height="${f(110 * a)}" fill="#000"/><rect y="${f(1024 - 110 * a)}" width="576" height="${f(110 * a)}" fill="#000"/>` : '';

  // polígono no chão (Y=0) a partir de pontos [x,z]
  C3.groundPoly = (c, pts, fill, op = 1, stroke = 'none', sw = 0) => { const q = pts.map(p => C3.P(c, p[0], p[1] === undefined ? 0 : (p.length > 2 ? p[2] : 0), p.length > 2 ? p[1] : p[1])); return ''; };
  C3.gpoly = (c, pts, fill, op = 1, y = 0, stroke = 'none', sw = 0) => { const q = pts.map(p => C3.P(c, p[0], y, p[1])); if (q.some(v => !v)) return ''; return `<path d="M${q.map(v => f(v.x) + ',' + f(v.y)).join(' L')}Z" fill="${fill}" opacity="${op}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`; };
  C3.disc = (c, X, Z, r, fill, op = 1, n = 14) => { const pts = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; pts.push([X + Math.cos(a) * r, Z + Math.sin(a) * r]); } return C3.gpoly(c, pts, fill, op); };
  // pirâmide/pico (gelo, torres): base quadrada w×w, altura h, ápice deslocado ax
  C3.spike = (c, X, Z, w, h, col, o = {}) => { const ax = X + (o.ax || 0), P = (x, y, z) => C3.P(c, x, y, z), a = P(ax, h, Z), b = [P(X - w, 0, Z - w), P(X + w, 0, Z - w), P(X + w, 0, Z + w), P(X - w, 0, Z + w)]; if (!a || b.some(v => !v)) return { z: 1e5, svg: '' };
    const face = (p, q, fill) => `<path d="M${f(p.x)},${f(p.y)} L${f(q.x)},${f(q.y)} L${f(a.x)},${f(a.y)}Z" fill="${fill}" stroke="${NAVY}" stroke-width="${o.lw || 2.4}" stroke-linejoin="round"/>`;
    let s = ''; const sides = [[b[0], b[1], 0.0, c.z < Z - w], [b[1], b[2], -0.22, c.x > X + w], [b[2], b[3], -0.14, c.z > Z + w], [b[3], b[0], -0.3, c.x < X - w]];
    sides.forEach(q => { if (q[3]) s += face(q[0], q[1], shade(col, q[2])); });
    if (o.shine) s += `<path d="M${f(a.x)},${f(a.y)} L${f(lerp(b[0].x, b[1].x, 0.3))},${f(lerp(b[0].y, b[1].y, 0.3))}" stroke="#fff" stroke-width="2.2" opacity=".7"/>`;
    return { z: a.z, svg: s }; };
  // raios de luz (god rays) saindo de um ponto da tela
  C3.rays = (x, y, t, n = 9, col = '#ffd9a0', op = 0.18) => { let s = ''; for (let i = 0; i < n; i++) { const a = -Math.PI * (0.1 + 0.8 * i / (n - 1)) + Math.sin(t * 0.4 + i) * 0.02, w = 0.05 + (i % 3) * 0.02, L = 1500;
      s += `<path d="M${f(x)},${f(y)} L${f(x + Math.cos(a - w) * L)},${f(y + Math.sin(a - w) * L)} L${f(x + Math.cos(a + w) * L)},${f(y + Math.sin(a + w) * L)}Z" fill="${col}" opacity="${f(op * (0.6 + 0.4 * Math.sin(t * 0.8 + i * 2)))}" style="mix-blend-mode:screen"/>`; } return s; };
  // lágrimas a partir de um personagem desenhado (ch = retorno de C3.char)
  C3.tears = (ch, t, n = 2, k = 1) => { if (!ch || !ch.s) return ''; let s = ''; for (let side = -1; side <= 1; side += 2) for (let i = 0; i < n; i++) { const u = ((t * 0.9 + i / n + (side > 0 ? 0.3 : 0)) % 1), x = ch.hx + side * 25 * ch.s * 0.9 * k, y = ch.hy + 12 * ch.s + u * 70 * ch.s;
      s += `<path d="M${f(x)},${f(y - 7 * ch.s)} q${f(5 * ch.s)},${f(9 * ch.s)} 0,${f(13 * ch.s)} q${f(-5 * ch.s)},${f(-4 * ch.s)} 0,${f(-13 * ch.s)}Z" fill="#bfe3ff" stroke="#6aa0c8" stroke-width="${f(1.4 * ch.s)}" opacity="${f(0.95 * Math.sin(u * Math.PI))}"/>`; } return s; };
  G.C3 = C3;
})(window);
