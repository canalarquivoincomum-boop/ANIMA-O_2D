// sets_b.js — garagem-investigação, fachada da casa, mar, bar do deserto, aeroporto, estrada, mata, banheiro, quarto do jogador.
(function (G) {
  const { f, rnd, shade, mix, clamp } = G.L; const { P, R, C, E, T, PAL } = G.W; const W = G.W; const N = '#1d2747';
  const SETS = G.SETS = G.SETS || {};
  const JOBS = [['#3e9a56', '#3e9a56'], ['#f08a6c', '#4fb3d9'], ['#2f3f6d', '#2f3f6d'], ['#f4f1ea', '#e0b04a'], ['#5b86b8', '#b5483f'], ['#e0b04a', '#6a8fa8'], ['#3b3f5c', '#c9473d'], ['#9a7ac4', '#f2c14a']];

  // foto polaroid do mesmo homem em outra vida (cabelo/boné e fundo mudam, o rosto não)
  function polaroid(x, y, w, h, i, o = {}) {
    const j = JOBS[i % JOBS.length], bg = ['#f6b8a8', '#bfe3d0', '#f7e0a0', '#b9c8ef', '#f2c6dc', '#d9d2f0', '#c6e6ee', '#f9cfa0'][(i * 5 + 3) % 8], sk = '#c58a60', k = w / 40;
    let s = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(o.rot || 0)})">` + R(-w / 2, -h / 2, w, h, '#fbf7ee', 1.5, 1.6 * Math.min(1.6, k)) + R(-w / 2 + 3 * k, -h / 2 + 3 * k, w - 6 * k, h - 12 * k, bg, 0, 0);
    s += E(0, 4 * k, 10 * k, 9 * k, sk, 1.4 * k) + P(`M${-12 * k},${h / 2 - 10 * k} Q0,${6 * k} ${12 * k},${h / 2 - 10 * k}Z`, j[0], 1.4 * k) + P(`M${-10 * k},${-3 * k} Q0,${-15 * k} ${10 * k},${-3 * k}Z`, i % 3 === 0 ? j[1] : '#3a2418', 1.4 * k);
    s += C(-3.6 * k, 3 * k, 1.1 * k, N, 0) + C(3.6 * k, 3 * k, 1.1 * k, N, 0);
    if (o.name) s += T(0, h / 2 - 2.5 * k, o.name, 6 * k, N, '', 700);
    return s + '</g>';
  }
  G.polaroid = polaroid;

  // ---------- GARAGEM / SALA DE INVESTIGAÇÃO ----------
  SETS.garage = (t, so = {}) => {
    const n = so.n === undefined ? 0 : so.n;
    let far = R(-400, -100, 1900, 720, '#cfc6b4', 0, 0) + R(-400, 400, 1900, 220, '#9b9484', 0, 0);
    for (let x = -380; x < 1500; x += 120) far += `<path d="M${x},-100 L${x},400" stroke="#b9b09c" stroke-width="2"/>`;
    // porta de enrolar à direita
    let mid = R(1010, 70, 330, 340, so.door ? '#bfe3f0' : '#b8bfce', 6, 3);
    if (so.door) mid += W.palm(1200, 400, 160, Math.sin(t * 1.3), 10) + R(1010, 330, 330, 80, '#a8d8a0', 0, 3) + W.sky(1013, 1337, 73, 330, 'day', t).replace('<rect', '<rect opacity=".9"');
    else for (let i = 0; i < 12; i++) mid += `<path d="M1010,${90 + i * 26} L1340,${90 + i * 26}" stroke="${N}" stroke-width="2" opacity=".5"/>`;
    mid += R(1010, 70, 330, 340, 'none', 6, 3.4);
    // prateleira
    mid += R(-360, 200, 260, 10, '#8a6a48', 2, 3) + R(-360, 290, 260, 10, '#8a6a48', 2, 3) + [0, 1, 2].map(i => R(-350 + i * 80, 150, 60, 50, ['#e8553d', '#3a7bd5', '#e0b04a'][i], 4, 2.6)).join('') + [0, 1, 2].map(i => R(-340 + i * 85, 246, 50, 44, '#b8bfce', 4, 2.6)).join('');
    // quadro de investigação
    let bx = 90, by = 62, bw = 760, bh = 330; mid += R(bx - 8, by - 8, bw + 16, bh + 16, '#8a5a45', 8, 3.4) + R(bx, by, bw, bh, '#d9b88a', 4, 2.4);
    const cols = 17, rows = 9, cw = (bw - 150) / cols, rh = (bh - 30) / rows; let pts = [];
    for (let i = 0; i < n; i++) { const c = i % cols, r = Math.floor(i / cols), x = bx + 20 + cw * (c + 0.5) + (rnd(i * 3) - 0.5) * 3, y = by + 20 + rh * (r + 0.5) + (rnd(i * 7) - 0.5) * 3; pts.push([x, y]); }
    let strings = ''; const SL = []; for (let i = 1; i < n; i += 1) { const a = pts[i], b = pts[Math.floor(rnd(i * 11) * i)]; if (rnd(i) > 0.35) SL.push([a, b]); }
    const nStr = so.strP === undefined ? SL.length : SL.length * Math.max(0, Math.min(1, so.strP)); SL.forEach((q, i) => { if (i + 1 <= nStr) strings += `<path d="M${f(q[0][0])},${f(q[0][1])} L${f(q[1][0])},${f(q[1][1])}" stroke="#e0342f" stroke-width="${so.strP === undefined ? 1.1 : 1.6}" opacity=".85"/>`; else if (i < nStr + 1) { const u = nStr - Math.floor(nStr); strings += `<path d="M${f(q[0][0])},${f(q[0][1])} L${f(q[0][0] + (q[1][0] - q[0][0]) * u)},${f(q[0][1] + (q[1][1] - q[0][1]) * u)}" stroke="#ff6a5a" stroke-width="2"/>`; } });
    mid += strings; pts.forEach((p, i) => { mid += polaroid(p[0], p[1], cw * 0.88, rh * 0.9, i, { rot: (rnd(i * 5) - 0.5) * 8 }); mid += C(p[0], p[1] - rh * 0.4, 1.6, '#d13b3b', 0); });
    // mapa
    mid += `<g transform="translate(${bx + bw - 130},${by + 18}) rotate(2)">` + R(0, 0, 120, 140, '#f1e8cf', 2, 2.6) + `<path d="M8,20 Q40,60 20,100 M40,10 L70,70 L110,40 M12,120 L100,110 M60,60 L100,130" stroke="#7d8499" stroke-width="3" fill="none"/>` + `<path d="M14,40 q20,-10 40,6 t40,-10" stroke="#3a7bd5" stroke-width="5" fill="none" opacity=".6"/>` + [[30, 50], [84, 30], [60, 110], [100, 100]].map(p => C(p[0], p[1], 3.4, '#d13b3b', 1.4)).join('') + T(60, 156, 'LEONIDA', 10, N) + '</g>';
    // post-its
    ['#ffd24a', '#7fd1d1', '#f2a6c0', '#b9e68a'].forEach((c, i) => { if (so.notes === undefined || so.notes > i) mid += `<g transform="translate(${bx + bw - 140 + (i % 2) * 64},${by + 170 + Math.floor(i / 2) * 60}) rotate(${(i - 1.5) * 4})">` + R(0, 0, 56, 52, c, 2, 2) + `<path d="M8,14 l38,0 M8,26 l30,0 M8,38 l34,0" stroke="${N}" stroke-width="2" opacity=".6"/></g>`; });
    // frase central
    if (so.sim) mid += `<g transform="translate(${bx + 260},${by + 120}) rotate(-3)">` + R(0, 0, 250, 78, '#fffbe8', 3, 3.4) + T(125, 33, 'ISTO É UMA', 24, N) + T(125, 62, 'SIMULAÇÃO', 24, '#d13b3b') + '</g>';
    if (so.raulPhoto) mid += `<g transform="translate(${bx + 60},${by + 250}) rotate(-4)">` + polaroid(0, 0, 70, 82, 4, {}) + '</g>';
    // mesa + luminária
    let near = R(-400, 500, 1900, 100, '#8a8372', 0, 0) + `<path d="M-400,500 L1500,500" stroke="${N}" stroke-width="3"/>`;
    near += R(120, 455, 340, 18, '#b98a58', 4, 3) + R(140, 473, 14, 70, '#8a6a48', 2, 2.6) + R(426, 473, 14, 70, '#8a6a48', 2, 2.6);
    near += `<g transform="translate(400,455)">` + R(-14, -8, 28, 8, '#5b6075', 3, 2.4) + P('M0,-8 L-4,-56 L26,-84', 'none', 4, '#5b6075') + P('M14,-92 L48,-82 L40,-62 L8,-76Z', '#ffd24a', 2.6) + E(34, -34, 40, 36, '#fff3b0', 0, N, 'opacity=".22"') + '</g>';
    near += R(220, 436, 28, 20, '#fff', 4, 2.4) + `<path d="M248,442 q10,0 10,8 q0,6 -10,6" fill="none" stroke="${N}" stroke-width="2.4"/>`;   // caneca de café
    return { far, mid, near, fore: '', floor: 540, sc: 1, board: { x: bx, y: by, w: bw, h: bh, cols, rows, cw, rh, pts } };
  };

  // ---------- CASA (a fotografia) ----------
  function houseScene(x0, y0, w, h, t, so = {}) {   // desenha a casa em caixa x0,y0,w,h (para reuso na foto do bar)
    const k = w / 400; let s = `<g transform="translate(${f(x0)},${f(y0)}) scale(${f(k)})">`;
    s += W.sky(0, 400, 0, 230, so.tod || 'day', t) + W.cloud(80, 50, 0.7) + W.cloud(300, 36, 0.6) + R(0, 230, 400, 70, '#a8d8a0', 0, 0) + R(0, 262, 400, 38, '#7d8499', 0, 0);
    s += R(120, 120, 190, 112, '#f6c9a8', 2, 3) + P('M104,124 L215,64 L326,124Z', '#d98a6c', 3) + R(138, 148, 44, 40, '#a8c8de', 2, 2.6) + R(244, 148, 44, 40, '#a8c8de', 2, 2.6) + R(196, 168, 30, 64, '#8a5a45', 2, 2.8);
    s += R(300, 150, 96, 82, '#f6c9a8', 2, 3) + R(310, 164, 76, 68, '#e9edf5', 2, 2.8); for (let i = 0; i < 4; i++) s += `<path d="M310,${176 + i * 14} L386,${176 + i * 14}" stroke="${N}" stroke-width="1.6" opacity=".5"/>`;   // garagem
    s += W.palm(60, 244, 120, Math.sin(t * 1.3), 8) + W.palm(100, 250, 96, Math.sin(t * 1.1 + 1), -6) + W.palm(376, 250, 110, Math.sin(t * 1.2 + 2), 8);
    if (so.sale) s += R(20, 228, 8, 40, '#8a6a48', 1, 2) + R(2, 200, 66, 34, '#fff', 3, 2.6) + T(35, 214, 'À VENDA', 10, '#d13b3b') + T(35, 226, 'ELIAS', 8, N);
    return s + '</g>';
  }
  G.houseScene = houseScene;
  SETS.house = (t, so = {}) => {
    const far = W.sky(-500, 1600, -100, 400, so.tod || 'day', t) + W.cloud(200, 80, 1.2, '#fff', t) + W.cloud(700, 60, 1, '#fff', t) + W.skyline(-500, 1600, 380, 21, so.tod || 'day');
    let mid = W.palm(-300, 400, 190, Math.sin(t * 1.2), 12) + W.palm(1380, 400, 210, Math.sin(t * 1.1), -10);
    mid += R(140, 150, 440, 250, '#f6c9a8', 4, 3.4) + P('M110,156 L360,60 L610,156Z', '#d98a6c', 3.4) + R(176, 214, 100, 84, so.night ? '#ffe9a8' : '#a8c8de', 4, 3) + R(440, 214, 100, 84, '#a8c8de', 4, 3) + R(310, 270, 80, 130, '#8a5a45', 4, 3) + C(380, 340, 4, '#ffd24a', 1.6);
    mid += R(600, 210, 270, 190, '#f6c9a8', 4, 3.4) + R(626, 236, 218, 164, '#e9edf5', 4, 3); for (let i = 0; i < 7; i++) mid += `<path d="M626,${250 + i * 22} L844,${250 + i * 22}" stroke="${N}" stroke-width="2" opacity=".5"/>`;
    mid += P('M590,214 L880,214 L860,190 L610,190Z', '#d98a6c', 3);
    mid += W.palm(60, 420, 170, Math.sin(t * 1.3), 10) + W.palm(130, 426, 130, Math.sin(t * 1.1 + 1), -8) + W.palm(920, 420, 150, Math.sin(t * 1.2 + 2), 8);
    let near = R(-500, 400, 2100, 70, '#a8d8a0', 0, 0) + R(-500, 440, 2100, 160, '#cfcfd8', 0, 0) + `<path d="M-500,440 L1600,440" stroke="${N}" stroke-width="2.6"/><path d="M-500,400 L1600,400" stroke="${N}" stroke-width="3"/>` + R(-500, 530, 2100, 70, '#7d8499', 0, 0) + `<path d="M-500,530 L1600,530" stroke="${N}" stroke-width="2.6"/>`;
    near += so.sale ? `<g transform="translate(800,470)">` + R(-5, -88, 10, 90, '#8a6a48', 1, 2.4) + R(-60, -140, 120, 58, '#fff', 4, 3) + T(0, -112, 'À VENDA', 20, '#d13b3b') + T(0, -90, 'Ligar: Elias', 11, N) + '</g>' : '';
    near += `<g transform="translate(250,468)">` + R(-4, -50, 8, 50, '#8a6a48', 1, 2.2) + R(-16, -70, 32, 22, '#3a7bd5', 4, 2.6) + '</g>' + W.bush(120, 440, 1) + W.bush(760, 440, 1.1);
    return { far, mid, near, fore: '', floor: 500, sc: 1 };
  };

  // ---------- MAR ----------
  SETS.sea = (t, so = {}) => {
    const tod = so.tod || 'day', edge = so.edge === undefined ? 99999 : so.edge;
    const far = W.sky(-900, 2000, -100, 330, tod, t) + W.cloud(100, 90, 1.3, '#fff', t) + W.cloud(760, 60, 1, '#fff', t) + W.cloud(1300, 100, 1.2, '#fff', t) + R(-900, 322, 2900, 12, tod === 'day' ? '#cfe9f2' : '#8fa0d0', 0, 0);
    let ls = (y0, y1, c1, c2, sp, amp, ph) => { let s = R(-900, y0, 2900, y1 - y0, c1, 0, 0); for (let i = 0; i < 30; i++) { const x = -900 + i * 100 + ((t * sp) % 100), yy = y0 + 18 + (i % 5) * ((y1 - y0 - 30) / 5) + Math.sin(t * 1.6 + i + ph) * amp; if (x < edge) s += `<path d="M${f(x)},${f(yy)} q22,-9 44,0 q22,9 44,0" stroke="${c2}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`; } return s; };
    let mid = ls(334, 420, '#7fc6e0', '#e8f7fb', 14, 2, 0);
    if (so.edge !== undefined) mid += R(edge, 334, 2900, 86, '#7fc6e0', 0, 0) + `<path d="M${edge},334 L${edge},420" stroke="#e8f7fb" stroke-width="3" stroke-dasharray="2 5"/>`;
    let near = ls(420, 600, '#5db3d6', '#d6f0f8', 24, 3, 2);
    if (so.edge !== undefined) near += R(Math.max(edge, -900), 420, 2900, 180, '#5db3d6', 0, 0) + `<clipPath id="ge"><rect x="${edge}" y="334" width="3000" height="300"/></clipPath><g clip-path="url(#ge)">${G.FX.grid(edge - 200, edge + 1800, 334, 640, t, '#d6fbff', 0.5)}</g>`;
    return { far, mid, near, fore: '', floor: 520, sc: 1 };
  };
  G.boat = (x, y, k, t, o = {}) => { const bob = Math.sin(t * 1.9) * 2.4 * (o.still ? 0 : 1), rot = Math.sin(t * 1.5) * 1.4 * (o.still ? 0 : 1);
    return `<g transform="translate(${f(x)},${f(y + bob)}) rotate(${f(rot)}) scale(${k})">` + E(0, 10, 120, 10, '#fff', 0, N, 'opacity=".4"') + P('M-120,-30 L120,-30 L96,22 L-96,22Z', '#e8553d', 3.4) + R(-120, -38, 240, 12, '#f4efe2', 4, 3) + R(-30, -86, 74, 50, '#fff', 6, 3) + R(-20, -76, 22, 22, '#b9dff0', 3, 2.4) + R(12, -76, 22, 22, '#b9dff0', 3, 2.4) + (o.motor ? R(112, -30, 20, 36, '#5b6075', 4, 3) : '') + `</g>`; };

  // ---------- BAR NO DESERTO (San Andreas) ----------
  SETS.bar = (t, so = {}) => {
    let far = R(-400, -100, 1900, 720, '#8a5a45', 0, 0); for (let x = -400; x < 1500; x += 70) far += R(x, -100, 66, 520, '#9c684f', 0, 1.6);
    far += R(-400, 380, 1900, 220, '#5b3a32', 0, 0);
    // janela para o deserto
    let mid = R(640, 120, 300, 190, '#f7d9a0', 6, 4) + W.sky(644, 936, 124, 250, 'dusk', t) + R(644, 250, 292, 56, '#e8b878', 0, 0) + `<path d="M690,250 l30,-44 l30,44Z M820,250 l50,-60 l50,60Z" fill="#c9915f" stroke="${N}" stroke-width="2.4"/>` + W.palm(900, 262, 70, 1, 4, '#6f9a5a') + R(640, 120, 300, 190, 'none', 6, 4);
    // prateleira de garrafas
    mid += R(70, 190, 300, 10, '#6a4630', 2, 3) + [0, 1, 2, 3, 4, 5, 6].map(i => R(84 + i * 40, 140, 18, 50, ['#3e9a56', '#e0b04a', '#a8442f', '#3a7bd5'][i % 4], 6, 2.4) + R(89 + i * 40, 128, 8, 14, '#c9c2b0', 2, 2)).join('');
    // quadro com a foto da casa
    mid += `<g transform="translate(450,150)">` + R(-10, -10, 180, 140, '#4a2e22', 3, 3.4) + `<clipPath id="fr"><rect x="0" y="0" width="160" height="120"/></clipPath><g clip-path="url(#fr)">` + houseScene(0, 0, 160, 120, t, { sale: !!so.sale }).replace('scale(0.4', 'scale(0.4') + `</g>` + (so.glow ? E(80, 60, 110, 90, '#fff3b0', 0, N, `opacity="${f(0.15 + 0.1 * Math.sin(t * 3))}"`) : '') + '</g>';
    mid += `<g transform="translate(450,150)">` + R(-10, -10, 180, 140, 'none', 3, 3.4) + `</g>`;
    let near = R(-400, 440, 1900, 40, '#a8734a', 0, 3) + R(-400, 480, 1900, 140, '#6a4630', 0, 0) + `<path d="M-400,480 L1500,480" stroke="${N}" stroke-width="3"/>` + [0, 1, 2].map(i => R(120 + i * 360, 380, 50, 14, '#e9d9a8', 3, 2.4)).join('');
    near += [-200, 260, 520].map(x => `<g transform="translate(${x},540)">` + R(-4, -70, 8, 70, '#5b6075', 1, 2.4) + E(0, -74, 34, 10, '#c9473d', 3) + '</g>').join('');
    return { far, mid, near, fore: '', floor: 540, sc: 1 };
  };

  // ---------- AEROPORTO ----------
  SETS.airport = (t, so = {}) => {
    let far = R(-400, -100, 1900, 720, '#e4e9f0', 0, 0) + R(-400, 420, 1900, 200, '#b8c0d0', 0, 0); for (let x = -400; x < 1500; x += 220) far += R(x, 40, 200, 250, '#bfe3f0', 4, 3);
    let mid = R(150, 40, 560, 220, '#1d2747', 8, 3.4); const rows = [['10:20', 'LOS SANTOS', so.cancel ? 'CANCELADO' : 'NO HORÁRIO'], ['11:05', 'LOS SANTOS', so.cancel ? 'CANCELADO' : 'EMBARQUE'], ['12:40', 'VICE CITY', 'ATRASADO'], ['13:15', 'LOS SANTOS', so.cancel ? 'CANCELADO' : 'NO HORÁRIO']];
    rows.forEach((r, i) => { const y = 82 + i * 42, c = r[2] === 'CANCELADO' ? '#ff5a4a' : '#ffd24a'; mid += `<g opacity="${f(r[2] === 'CANCELADO' ? 0.7 + 0.3 * Math.sin(t * 6) : 1)}">` + T(210, y, r[0], 20, '#ffd24a', 'text-anchor="middle"', 700) + `<text x="290" y="${y}" font-family="Poppins" font-weight="800" font-size="20" fill="#fff">${r[1]}</text><text x="520" y="${y}" font-family="Poppins" font-weight="800" font-size="20" fill="${c}">${r[2]}</text></g>`; });
    let near = R(-400, 520, 1900, 100, '#9aa3b8', 0, 0) + `<path d="M-400,520 L1500,520" stroke="${N}" stroke-width="3"/>` + R(780, 380, 420, 110, '#f1e4c4', 6, 3.4) + R(780, 380, 420, 18, '#3a7bd5', 4, 3) + T(990, 460, 'ATENDIMENTO', 16, N);
    near += R(60, 470, 70, 50, '#5a86c8', 6, 3) + R(80, 456, 30, 18, '#5b6075', 4, 2.6);
    return { far, mid, near, fore: '', floor: 540, sc: 1 };
  };

  // ---------- ESTRADA / BLOQUEIO / MATA ----------
  SETS.road = (t, so = {}) => {
    const far = W.sky(-700, 1800, -100, 350, so.tod || 'day', t) + W.cloud(150, 80, 1.1, '#fff', t) + W.cloud(900, 100, 1, '#fff', t) + `<path d="M-700,350 Q-300,300 0,340 Q300,290 700,340 Q1100,300 1800,350 L1800,360 L-700,360Z" fill="#8fbf9a" stroke="${N}" stroke-width="2.6"/>`;
    let mid = ''; for (let x = -650; x < 1800; x += 110) mid += W.tree(x + rnd(x) * 40, 372, 90 + rnd(x * 3) * 50, so.forest ? '#3f8f5c' : '#58a86c');
    let near = R(-700, 372, 2500, 230, '#a8d8a0', 0, 0) + P('M-700,600 L0,372 L1100,372 L1800,600Z', '#6e748a', 3) + `<path d="M-120,600 L420,372 M1220,600 L690,372" stroke="#f4efe2" stroke-width="5" stroke-dasharray="26 22"/>`;
    if (so.block) { for (let i = 0; i < 6; i++) near += `<g transform="translate(${360 + i * 68},${468 + (i % 2) * 4})">` + R(-30, -34, 60, 26, i % 2 ? '#fff' : '#e8553d', 3, 3) + `<path d="M-20,-34 l14,26 M2,-34 l14,26 M24,-34 l8,26" stroke="${i % 2 ? '#e8553d' : '#fff'}" stroke-width="8"/>` + R(-26, -8, 8, 22, '#5b6075', 0, 2) + R(18, -8, 8, 22, '#5b6075', 0, 2) + '</g>'; near += `<g transform="translate(760,470)">` + R(-4, -110, 8, 110, '#5b6075', 1, 2.4) + R(-54, -150, 108, 50, '#ffd24a', 5, 3.2) + T(0, -118, 'ESTRADA', 11, N) + T(0, -104, 'INTERDITADA', 11, '#d13b3b') + '</g>'; [300, 1020].forEach(x => near += `<g transform="translate(${x},470)">` + P('M-14,0 L14,0 L8,-40 L-8,-40Z', '#ff8a3d', 2.6) + R(-10, -22, 20, 7, '#fff', 0, 0) + '</g>'); }
    return { far, mid, near, fore: '', floor: 520, sc: 1 };
  };
  SETS.forest = (t, so = {}) => {
    const far = R(-700, -100, 2500, 700, '#a9d4c0', 0, 0); let mid = '', near = R(-700, 380, 2500, 230, '#5a9a64', 0, 0);
    for (let k = 0; k < 3; k++) for (let x = -700; x < 1800; x += 70 + k * 10) mid += W.tree(x + rnd(x + k * 99) * 40, 330 + k * 24, 170 - k * 24 + rnd(x) * 40, ['#3f8f5c', '#4f9f68', '#2f7a50'][k]);
    near += P('M-700,600 Q300,470 400,380 L560,380 Q700,470 1800,600Z', '#c9a878', 3);
    for (let x = -600; x < 1800; x += 230) near += W.bush(x + rnd(x) * 60, 520 + rnd(x * 3) * 40, 1.3, '#3f8f5c');
    return { far, mid, near, fore: '', floor: 540, sc: 1 };
  };

  // ---------- BANHEIRO (espelho) ----------
  SETS.bath = (t, so = {}) => {
    let far = R(-400, -100, 1900, 720, '#bfd4d8', 0, 0); for (let x = -400; x < 1500; x += 60) for (let y = -100; y < 480; y += 60) far += `<path d="M${x},${y} h60 v60" stroke="#a8c0c6" stroke-width="2" fill="none"/>`;
    let mid = R(300, 50, 420, 320, '#d6e4ea', 14, 5, '#8a98a8') + R(312, 62, 396, 296, '#9fc0d4', 8, 2.6) + `<path d="M330,340 L460,90 M400,350 L560,80" stroke="#fff" stroke-width="16" opacity=".22"/>` + R(300, 50, 420, 320, 'none', 14, 5, '#8a98a8');
    let near = R(-400, 470, 1900, 140, '#e4e9ee', 0, 0) + `<path d="M-400,470 L1500,470" stroke="${N}" stroke-width="3"/>` + R(280, 420, 460, 60, '#f4f7fa', 10, 3.4) + E(510, 424, 70, 12, '#bfd4d8', 3) + R(494, 380, 12, 40, '#9aa3b8', 2, 2.4) + R(-60, 390, 100, 12, '#9aa3b8', 3, 2.6);
    return { far, mid, near, fore: '', floor: 548, sc: 1, mirror: { x: 312, y: 62, w: 396, h: 296 } };
  };

  // ---------- QUARTO DO JOGADOR ----------
  SETS.room = (t, so = {}) => {
    const flick = 0.6 + 0.12 * Math.sin(t * 5) + (so.glow || 0);
    let far = R(-400, -100, 1900, 720, '#1a1c34', 0, 0) + R(-400, 420, 1900, 200, '#232846', 0, 0);
    let mid = R(120, 120, 130, 90, '#2f3558', 3, 2.6) + [0, 1, 2].map(i => R(134 + i * 36, 134, 28, 24, ['#e8553d', '#3a7bd5', '#e0b04a'][i], 2, 1.8)).join('') + R(780, 90, 90, 130, '#2f3558', 3, 2.6);
    let near = R(-400, 500, 1900, 120, '#14162c', 0, 0) + R(280, 300, 460, 18, '#3a3f66', 4, 3) + R(300, 318, 12, 190, '#3a3f66', 0, 2.4) + R(708, 318, 12, 190, '#3a3f66', 0, 2.4);
    // monitor grande (tela = jogo)
    near += R(380, 120, 340, 190, '#10142e', 10, 4) + R(392, 132, 316, 166, so.screen || '#7fb8e0', 4, 0) + R(520, 310, 60, 12, '#3a3f66', 2, 2.6);
    near += E(550, 214, 260, 150, '#9fd4ff', 0, N, `opacity="${f(0.1 * flick)}"`);
    return { far, mid, near, fore: '', floor: 560, sc: 1, screen: { x: 392, y: 132, w: 316, h: 166 } };
  };
})(window);
