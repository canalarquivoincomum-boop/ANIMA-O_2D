// kit_ne2.js — peças dos episódios 2 e 3 do Número Errado: elenco novo, mão que toca a tela, vista da janela, ligação, ônibus, hospital, sofá, ECG.
(function (G) {
  const { f, rnd, noise1, E, clamp, lerp, shade, NAVY } = G.L; const { R, C } = G.SETS; const { drawChar, EXPR, POSE, POSE0, CAST, hand, path, tube, colorOutlines, lit } = G.CH; const K = G.KIT, NE = G.NE, T = K.T;
  Object.assign(CAST, {
    davi: { skin: '#a8754f', hair: '#1c1618', cloth: '#6c7384', cloth2: '#545b6c', pants: '#2b2f45', shoe: '#e8e8ee', sock: '#fff', W: 54, H: 52, style: 'short', limb: [38, 36, 21], torso: 'jacket', brow: '#1c1618', nose: 1.3, stubble: 1 },
    carol: { skin: '#e0b394', hair: '#7a4a2a', cloth: '#d9a6a0', cloth2: '#b88680', pants: '#6a4f5e', shoe: '#6a4f5e', sock: '#fff', W: 54, H: 52, style: 'curly', limb: [34, 33, 18], torso: 'dress', longSleeve: 1, brow: '#7a4a2a', nose: 1.1, lash: 1, freckles: 1 },
    marcia: { skin: '#d9a888', hair: '#3a2a28', cloth: '#6fa383', cloth2: '#54866a', pants: '#4a4a5e', shoe: '#5a4a4a', sock: '#fff', W: 54, H: 52, style: 'curly', limb: [34, 33, 18], torso: 'dress', longSleeve: 1, brow: '#3a2a28', nose: 1.2, lash: 1 },
    jorge: { skin: '#a8683f', hair: '#6d6a6a', cloth: '#8fb4e0', cloth2: '#6a90c0', pants: '#2c3350', shoe: '#2a2a30', sock: '#2a2a30', W: 62, H: 54, style: 'cap', cap: '#2c4f8f', limb: [38, 36, 21], torso: 'jacket', mustache: '#cfcac4', brow: '#8a8685', nose: 1.7, wrinkle: 1 },
    ivone: { skin: '#d8a888', hair: '#ece8e6', cloth: '#8a6fb8', cloth2: '#6e5598', pants: '#6a4f5e', shoe: '#6a4f5e', sock: '#e8e0dc', W: 54, H: 52, style: 'bun', limb: [34, 33, 18], torso: 'dress', longSleeve: 1, brow: '#b8b2ae', nose: 1.3, wrinkle: 1 },
    enfermeira: { skin: '#c4896a', hair: '#2a1b1d', cloth: '#4aa3b8', cloth2: '#348298', pants: '#348298', shoe: '#f0e7d8', sock: '#fff', W: 54, H: 52, style: 'bun', limb: [34, 33, 18], torso: 'jacket', brow: '#2a1b1d', nose: 1.15, lash: 1 },
    antonio: { skin: '#c99872', hair: '#ece8e6', cloth: '#cfe0e8', cloth2: '#a9bdc8', pants: '#cfe0e8', shoe: '#cfe0e8', sock: '#fff', W: 56, H: 56, style: 'bald', limb: [36, 34, 20], torso: 'coat', mustache: '#ece8e2', brow: '#b8b2ae', nose: 1.8, wrinkle: 1 }
  });
  // ---------- mão que toca a tela (antebraço curto + mão com dedo); press = 0..1 aperta; mostra uma onda no ponto tocado ----------
  NE.tap = (x, y, o = {}) => { const c = CAST[o.cast || 'lia'], press = o.press || 0, ang = o.ang === undefined ? -62 : o.ang, len = o.len || 230, rad = ang * Math.PI / 180, bx = x - Math.cos(rad) * len, by = y - Math.sin(rad) * len + press * 8;
    const t_ = tube([bx, by], [(bx + x) / 2 + 6, (by + y) / 2 + 18], [x - Math.cos(rad) * 26, y - Math.sin(rad) * 26 + press * 4], 66, 48, 8);
    let s = `<g transform="translate(0,${f(press * 5)})">` + path(t_.d, c.cloth) + path(tube([x - Math.cos(rad) * 70, y - Math.sin(rad) * 70], [x - Math.cos(rad) * 62, y - Math.sin(rad) * 62], [x - Math.cos(rad) * 50, y - Math.sin(rad) * 50], 58, 58, 3).d, shade(c.cloth, 0.3), NAVY, 3) + `<g transform="translate(${f(x - Math.cos(rad) * 10)},${f(y - Math.sin(rad) * 10)}) rotate(${f(ang + 90)}) scale(2.7)">${hand({ skin: c.skin }, [0, 0], 0, 'point')}</g></g>`;
    if (o.ripple) s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(10 + 40 * o.ripple)}" fill="none" stroke="#ffd166" stroke-width="${f(6 * (1 - o.ripple) + 1)}" opacity="${f(1 - o.ripple)}"/>`;
    return colorOutlines(s); };
  // ---------- vista da janela: prédio em frente com UMA janela acesa (Rua dos Jacarandás, 82); noite limpa ou amanhecer ----------
  NE.windowView = (t, lt, o = {}) => { const dawn = o.dawn || 0; let s = `<defs><linearGradient id="wvs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dawn ? '#6a5aa8' : '#070a24'}"/><stop offset="0.7" stop-color="${dawn ? '#ffb97a' : '#2a2f66'}"/><stop offset="1" stop-color="${dawn ? '#ffd9a0' : '#6b5a86'}"/></linearGradient></defs><rect width="576" height="1024" fill="url(#wvs)"/>`;
    if (!dawn) { for (let i = 0; i < 70; i++) s += `<circle cx="${f(rnd(i * 3.7) * 576)}" cy="${f(rnd(i * 9.1) * 520)}" r="${f(1 + rnd(i) * 2)}" fill="#fff" opacity="${f(0.3 + 0.5 * Math.abs(Math.sin(t * 0.8 + i)))}"/>`; s += `<circle cx="470" cy="150" r="70" fill="#f4f0d8" opacity=".3"/><circle cx="470" cy="150" r="30" fill="#f6f1d4"/>`; }
    // prédio em frente, 5 andares x 4 janelas; só a do 3º andar está acesa
    s += R(40, 280, 500, 744, '#3a3f78', 0, NAVY, 5) + R(30, 266, 520, 22, '#2a2f66', 0, NAVY, 5);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { const x = 70 + c * 120, y = 320 + r * 130, on = r === 2 && c === 1; s += R(x - 8, y - 8, 86, 106, '#2a2f66', 4, NAVY, 3) + R(x, y, 70, 90, on ? '#ffcf78' : (dawn ? '#8a90c8' : '#1c2048'), 3, NAVY, 3);
      if (on) s += `<rect x="${x}" y="${y}" width="70" height="90" fill="#fff2b8" opacity=".55"/><path d="M${x + 35},${y} v90 M${x},${y + 45} h70" stroke="#7a4a2a" stroke-width="3"/><path d="M${x},${y} Q${x + 24},${y + 40} ${x + 6},${y + 90} L${x},${y + 90}Z" fill="#c9733a" opacity=".6"/><circle cx="${x + 35}" cy="${y + 45}" r="${f(90 + 6 * Math.sin(t * 3))}" fill="#ffe9a8" opacity=".14"/>`; }
    s += R(210, 920, 150, 104, '#2a2f66', 0, NAVY, 4) + R(225, 935, 120, 80, '#1c2048', 4, NAVY, 3) + `<g transform="translate(110,900)"><rect x="-80" y="-36" width="160" height="44" rx="6" fill="#f4efe0" stroke="${NAVY}" stroke-width="3.5"/>${T(0, -8, 'R. dos Jacarandás', 15, '#1d2747', 800)}${T(0, 8, 'nº 82', 13, '#c33', 800)}</g>`;
    return s; };
  // ---------- tela de ligação ----------
  NE.call = (lt, o = {}) => { const calling = lt < (o.connectAt || 1.2); const sec = Math.max(0, lt - (o.connectAt || 1.2)); let s = R(0, 0, 300, 600, '#0b1030') + `<defs><radialGradient id="cl" cx="0.5" cy="0.3" r="0.7"><stop offset="0" stop-color="${calling ? '#37d0ff' : '#5af0a0'}" stop-opacity=".35"/><stop offset="1" stop-color="#0b1030" stop-opacity="0"/></radialGradient></defs><rect width="300" height="600" fill="url(#cl)"/>`;
    s += T(150, 90, calling ? 'Chamando…' : 'Em chamada', 17, '#9aa6e8', 700) + T(150, 190, '190', 92, '#fff', 800) + T(150, 232, 'emergência', 18, '#c9d2ff', 700);
    if (!calling) s += T(150, 276, `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`, 26, '#5af0a0', 800);
    const pulse = calling ? (lt * 2) % 1 : 0; s += `<circle cx="150" cy="380" r="${f(46 + pulse * 34)}" fill="none" stroke="#37d0ff" stroke-width="4" opacity="${f(calling ? 1 - pulse : 0)}"/><circle cx="150" cy="380" r="40" fill="${calling ? '#2a3170' : '#1c3a2f'}"/><path d="M134,372 q8,-14 16,-6 l-4,9 q6,8 14,12 l9,-4 q8,8 -6,16 q-30,0 -48,-22z" fill="#fff" transform="translate(-10,0)"/>`;
    s += `<g transform="translate(150,520)"><circle r="34" fill="#ff5a4a"/><path d="M-14,4 q14,-12 28,0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" transform="rotate(135) translate(0,-2)"/></g>`;
    return s; };
  // ---------- ECG animado ----------
  NE.ecg = (x, y, w, h, t, bpm, col = '#5af0a0') => { const period = 60 / bpm, n = 90; let d = ''; for (let i = 0; i <= n; i++) { const u = i / n, tt = t - (1 - u) * 1.6, ph = ((tt % period) + period) % period / period; let v = 0; if (ph > 0.40 && ph < 0.44) v = -0.25; else if (ph >= 0.44 && ph < 0.47) v = 1; else if (ph >= 0.47 && ph < 0.50) v = -0.45; else if (ph > 0.62 && ph < 0.74) v = 0.18 * Math.sin((ph - 0.62) / 0.12 * Math.PI); d += `${i ? 'L' : 'M'}${f(x + u * w)},${f(y + h / 2 - v * h * 0.42)} `; }
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="9" opacity=".18" stroke-linejoin="round" stroke-linecap="round"/>`; };
  // ---------- ônibus (vista lateral do motorista; a noite passa na janela) ----------
  NE.bus = (t, lt, o = {}) => { const sp = o.speed === undefined ? 520 : o.speed, sc = (o.base || 0) + lt * sp; let s = `<defs><linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a24"/><stop offset="0.8" stop-color="#2a2f66"/><stop offset="1" stop-color="#6b5a86"/></linearGradient><linearGradient id="bgi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2347"/><stop offset="1" stop-color="#10142e"/></linearGradient></defs><rect width="576" height="1024" fill="url(#bgi)"/>`;
    // janela com a rua passando (prédios lentos, postes rápidos, faixa de rua)
    s += `<clipPath id="bwin"><rect x="0" y="150" width="576" height="400"/></clipPath><g clip-path="url(#bwin)"><rect x="0" y="150" width="576" height="400" fill="url(#bg1)"/>`;
    for (let i = -2; i < 8; i++) { const x = ((i * 190 - sc * 0.25) % 1520 + 1520) % 1520 - 200, h = 90 + ((i * 53) % 90); s += R(x, 400 - h, 150, h + 100, shade('#2c3270', ((i * 7) % 3) * 0.1 - 0.1), 0, NAVY, 3) + R(x + 18, 400 - h + 18, 30, 34, (i % 2) ? '#ffcf78' : '#1c2048', 2) + R(x + 80, 400 - h + 18, 30, 34, (i % 3) ? '#1c2048' : '#ffcf78', 2); }
    s += R(0, 470, 576, 90, '#1a1d44') + R(0, 464, 576, 10, '#6d6f93');
    for (let i = -1; i < 6; i++) { const x = ((i * 300 - sc) % 1500 + 1500) % 1500 - 200; s += `<g transform="translate(${f(x)},470)"><rect x="-4" y="-250" width="8" height="250" fill="#4d5470"/><path d="M0,-250 q0,-26 56,-26" stroke="#4d5470" stroke-width="8" fill="none"/><circle cx="56" cy="-270" r="12" fill="#ffe9a8"/><circle cx="56" cy="-270" r="70" fill="#ffe9a8" opacity=".18"/></g>`; }
    for (let i = 0; i < 8; i++) s += R(((i * 200 - sc * 1.6) % 1600 + 1600) % 1600 - 220, 520, 120, 6, '#d9d2b4', 3);
    s += '</g>';
    // moldura da janela e teto
    s += R(0, 140, 576, 14, '#2a2f55', 0, NAVY, 4) + R(0, 548, 576, 16, '#2a2f55', 0, NAVY, 4) + R(0, 0, 576, 140, '#232850') + R(30, 30, 200, 10, '#f4fbff', 5) + R(330, 30, 200, 10, '#f4fbff', 5);
    s += `<g transform="translate(400,86)"><rect x="-86" y="-30" width="172" height="60" rx="8" fill="#0a0c1c" stroke="${NAVY}" stroke-width="4"/>${T(0, 18, o.clock || '04:12', 50, '#ff5a4a', 800, 'middle')}</g>`;
    // fileiras de bancos vazios + barra amarela
    for (let i = 0; i < 3; i++) s += `<g transform="translate(${30 + i * 160},640)"><path d="M0,0 Q-6,-100 8,-170 L96,-170 Q108,-100 100,0Z" fill="#2c4f8f" stroke="${NAVY}" stroke-width="4"/><rect x="-4" y="0" width="112" height="22" rx="8" fill="#23407a" stroke="${NAVY}" stroke-width="3.5"/><rect x="40" y="22" width="16" height="130" fill="#4d5470"/></g>`;
    s += R(262, 150, 10, 620, '#ffc93c', 4, NAVY, 3);
    s += R(0, 800, 576, 224, '#161a3a') + R(0, 794, 576, 12, '#2a2f55');
    return s; };
  NE.busFront = (t, lt, o = {}) => { let s = '';   // painel, volante e celular preso (desenhados por cima do motorista)
    s += R(250, 780, 326, 244, '#10142e', 0, NAVY, 4) + `<circle cx="470" cy="905" r="70" fill="#0a0c1c" stroke="${NAVY}" stroke-width="4"/><circle cx="470" cy="905" r="56" fill="none" stroke="#37d0ff" stroke-width="3" opacity=".7"/><line x1="470" y1="905" x2="${f(470 + Math.cos((-2.4 + (o.sp === undefined ? 0.6 : o.sp) * 3) ) * 46)}" y2="${f(905 + Math.sin(-2.4 + (o.sp === undefined ? 0.6 : o.sp) * 3) * 46)}" stroke="#ff5a4a" stroke-width="4" stroke-linecap="round"/>`;
    const wheel = o.wheel || 0; s += `<g transform="translate(330,880) rotate(${f(wheel)})"><ellipse rx="118" ry="30" fill="none" stroke="#1a1d34" stroke-width="22" transform="rotate(-24)"/><ellipse rx="118" ry="30" fill="none" stroke="${NAVY}" stroke-width="3" transform="rotate(-24)"/><ellipse rx="14" ry="8" fill="#2a2f55" stroke="${NAVY}" stroke-width="3" transform="rotate(-24)"/></g>`;
    if (!o.noPhone) s += `<g transform="translate(300,818) rotate(-8)">${K.phoneProp(o.scr || '#4a6bff')}</g>`;
    return s; };
  // ---------- sala da irmã, de manhã (sofá, manta, janela com sol) ----------
  NE.sofaRoom = (t, lt, o = {}) => { let s = `<defs><linearGradient id="sr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0d9a8"/><stop offset="1" stop-color="#d9b880"/></linearGradient><linearGradient id="srw" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#fff2c8"/><stop offset="1" stop-color="#ffd9a0"/></linearGradient></defs><rect width="576" height="1024" fill="url(#sr)"/>`;
    s += R(300, 120, 220, 300, '#8a5a3a', 6, NAVY, 5) + R(314, 134, 192, 272, 'url(#srw)') + `<path d="M410,134 V406 M314,270 H506" stroke="#8a5a3a" stroke-width="6"/>` + `<polygon points="314,406 506,406 560,1024 150,1024" fill="#fff2c8" opacity=".25"/>`;
    s += R(40, 150, 110, 140, '#8a5a3a', 4, NAVY, 4) + R(48, 158, 94, 124, '#e9d3a8', 2) + `<circle cx="95" cy="210" r="22" fill="#c99a76"/><path d="M62,282 Q95,230 128,282Z" fill="#6fa383"/>`;
    s += R(0, 760, 576, 264, '#a87a50') + R(0, 752, 576, 14, '#7a5a3a');
    if (!o.noSofa) s += `<path d="M20,700 Q20,560 80,560 L496,560 Q556,560 556,700 L556,880 L20,880Z" fill="#c46d4f" stroke="${NAVY}" stroke-width="5"/>`;
    return s + `<rect width="576" height="1024" fill="#ffd9a0" opacity=".10"/>`; };
  NE.sofaFront = () => `<path d="M-10,840 L586,840 L586,1024 L-10,1024Z" fill="#c46d4f" stroke="${NAVY}" stroke-width="5"/><path d="M60,860 Q290,880 520,860 L520,900 Q290,920 60,900Z" fill="#d98a6a" opacity=".6"/><g transform="translate(300,845) rotate(-4)"><path d="M-170,0 Q-90,-70 0,-60 Q110,-76 190,0 L170,60 L-150,66Z" fill="#7aa6c8" stroke="${NAVY}" stroke-width="4"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${-130 + i * 70},-52 L${-120 + i * 70},58" stroke="#fff" stroke-width="12" opacity=".35"/>`).join('')}</g>`;
  // ---------- quarto de hospital: cama em primeiro plano; o paciente deitado de lado; monitor com ECG ----------
  NE.hospital = (t, lt, o = {}) => { const bpm = o.bpm || 44; let s = `<defs><linearGradient id="hw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4e9e4"/><stop offset="1" stop-color="#a9c9c2"/></linearGradient><radialGradient id="hl" cx="0.5" cy="0.05" r="0.9"><stop offset="0" stop-color="#f4fbff" stop-opacity=".45"/><stop offset="1" stop-color="#0a0f40" stop-opacity=".4"/></radialGradient></defs><rect width="576" height="1024" fill="url(#hw)"/>`;
    s += R(0, 560, 576, 200, '#8fb4ae') + R(0, 556, 576, 8, '#6f968f') + R(40, 120, 150, 210, '#1c2a52', 4, NAVY, 5) + `<circle cx="140" cy="190" r="18" fill="#f4f0d8" opacity=".8"/>` + R(560 - 560, 80, 576, 14, '#f4fbff', 5, NAVY, 3);
    // monitor na parede, com ECG e número
    s += `<g transform="translate(380,330)"><rect x="-120" y="-94" width="240" height="170" rx="14" fill="#0a0c1c" stroke="${NAVY}" stroke-width="5"/>${NE.ecg(-100, -76, 200, 80, t, bpm)}${T(-100, 54, 'FC', 14, '#9aa6e8', 800, 'start')}${T(100, 56, String(Math.round(bpm)), 44, '#5af0a0', 800, 'end')}</g>`;
    s += R(150, 330, 14, 300, '#6a7488', 2, NAVY, 3) + `<g transform="translate(157,330)"><rect x="-26" y="0" width="52" height="84" rx="12" fill="#cfe9ff" stroke="${NAVY}" stroke-width="3.5" opacity=".9"/><path d="M0,84 q0,60 20,140" stroke="#cfe9ff" stroke-width="4" fill="none"/></g>`;
    return s; };
  NE.bed = (t, lt, o = {}) => { let s = ''; const asc = o.pat === undefined ? 1 : o.pat;   // paciente: cabeça de lado no travesseiro, olhos fechados (abre aos poucos se o.eye)
    s += `<g transform="translate(110,718)"><path d="M-40,-30 Q40,-60 110,-30 L120,34 L-40,34Z" fill="#f4f4fb" stroke="${NAVY}" stroke-width="4"/></g>`;
    if (asc) { const eye = o.eye || 0, ex = Object.assign({}, EXPR.calm, { lid: 0.92 - 0.55 * eye, mc: 0.05, mw: 8 }); s += `<g transform="rotate(-82 170 690)">` + drawChar({ cast: 'antonio', x: 170, y: 690 + 208 * 1.35, s: 1.35, flip: 1, t, ph: 3, idle: 0, bodyless: true, pose: POSE0, expr: ex, look: [170, 690], turn: 0, light: { ox: 1, oy: -0.7, rim: '#f4fbff' } }).svg + '</g>'; }
    s += `<path d="M-10,770 Q290,742 586,770 L586,1024 L-10,1024Z" fill="#9fc4e0" stroke="${NAVY}" stroke-width="5"/>` + [0, 1, 2, 3, 4].map(i => `<path d="M${40 + i * 110},776 q-8,100 -22,248" stroke="#7aa6c8" stroke-width="4" fill="none" opacity=".5"/>`).join('') + `<path d="M-10,770 Q290,742 586,770" stroke="#cfe9ff" stroke-width="6" fill="none" opacity=".7"/>`;
    s += R(-10, 760, 596, 18, '#8a929a', 6, NAVY, 4) + [40, 200, 360, 520].map(x => R(x, 740, 10, 60, '#8a929a', 2, NAVY, 3)).join('');
    if (o.hand) s += `<g transform="translate(${o.hand[0]},${o.hand[1]})"><ellipse rx="22" ry="12" fill="${CAST.antonio.skin}" stroke="${NAVY}" stroke-width="3"/></g>`;
    return s + `<rect width="576" height="1024" fill="url(#hl)" style="mix-blend-mode:soft-light"/>`; };
  G.NE = NE;
})(window);
