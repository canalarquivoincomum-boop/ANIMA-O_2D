// kit_ne.js — peças do canal "Número Errado": elenco (Lia, seu Raimundo, Ana), telas de conversa (balão de áudio com onda, "digitando…",
// tiques azuis), tela de bloqueio, cenários (quarto da Lia ao amanhecer, cozinha do seu Raimundo) e o cartão final.
(function (G) {
  const { f, rnd, noise1, E, clamp, lerp, shade, NAVY } = G.L; const { R, C } = G.SETS; const { drawChar, EXPR, POSE, POSE0, CAST } = G.CH; const K = G.KIT, UI = G.UI3, T = K.T;
  const NE = {}; const AMB1 = '#ffd166', AMB2 = '#ff9f1c', CY = '#37d0ff', BG = '#0c1030', IN = '#0b1030';
  Object.assign(CAST, {
    lia: { skin: '#b57b58', hair: '#2b1b1d', cloth: '#5b6ee1', cloth2: '#4553b8', pants: '#3a3f5a', shoe: '#f0e7d8', sock: '#fff', W: 54, H: 52, style: 'curly', limb: [34, 33, 18], torso: 'dress', longSleeve: 1, brow: '#2b1b1d', nose: 1.15, lash: 1, freckles: 1 },
    raimundo: { skin: '#c99872', hair: '#ece8e6', cloth: '#6f8f78', cloth2: '#56725f', pants: '#4a4258', shoe: '#3a2f2a', sock: '#d8d2c6', W: 56, H: 56, style: 'short', limb: [36, 34, 20], torso: 'coat', brow: '#b8b2ae', nose: 1.8, wrinkle: 1, glasses: 1, mustache: '#ece8e2' },
    ana: { skin: '#d3a081', hair: '#2a1b1d', cloth: '#e08a6a', cloth2: '#c46d4f', pants: '#3a3f5a', shoe: '#6a4f5e', sock: '#e8e0dc', W: 54, H: 52, style: 'curly', limb: [34, 33, 18], torso: 'dress', longSleeve: 1, brow: '#2a1b1d', nose: 1.1, lash: 1 }
  });
  // ---------- balão de áudio (recebido à esquerda; enviado à direita, âmbar) ----------
  const bars = (x0, x1, yc, h, n, seed, prog, colOn, colOff) => { let o = ''; for (let i = 0; i < n; i++) { const hh = h * (0.22 + 0.78 * Math.abs(Math.sin(i * 0.9 + seed)) * (0.5 + 0.5 * rnd(i * 3 + seed))), x = x0 + i * (x1 - x0) / n; o += `<rect x="${f(x)}" y="${f(yc - hh / 2)}" width="${f((x1 - x0) / n * 0.55)}" height="${f(hh)}" rx="1.4" fill="${i / n < prog ? colOn : colOff}"/>`; } return o; };
  NE.aud = (x, y, o = {}) => { const w = o.w || 226, h = 52, sent = o.side === 'R', fill = sent ? AMB1 : '#232a5c', ink = sent ? IN : '#fff', accent = sent ? IN : AMB1, off = sent ? 'rgba(11,16,48,.35)' : 'rgba(255,255,255,.32)';
    let s = `<g transform="translate(${f(x)},${f(y)})" opacity="${f(o.a === undefined ? 1 : o.a)}"><rect width="${w}" height="${h}" rx="18" fill="${fill}"/>`;
    s += `<circle cx="28" cy="${h / 2}" r="15" fill="${accent}"/>` + (o.playing ? `<rect x="22" y="${h / 2 - 8}" width="4.5" height="16" rx="1.5" fill="${fill}"/><rect x="29.5" y="${h / 2 - 8}" width="4.5" height="16" rx="1.5" fill="${fill}"/>` : `<path d="M24,${h / 2 - 9} L37,${h / 2} L24,${h / 2 + 9}Z" fill="${fill}"/>`);
    s += bars(52, w - 52, h / 2, 26, 28, o.seed || 1, o.prog || 0, sent ? IN : AMB1, off);
    s += T(w - 14, 20, o.dur || '2:14', 10, ink, 700, 'end') + T(w - 14, h - 8, o.time || '07:00', 9, ink, 600, 'end', 'opacity=".7"');
    if (!o.played && !sent) s += `<circle cx="${w - 12}" cy="9" r="4.5" fill="${CY}"/>`;
    if (sent) s += `<g transform="translate(${w - 48},${h - 14})" fill="none" stroke="${o.read ? '#0a7bb0' : 'rgba(11,16,48,.5)'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0,5 L3,8 L9,1"/><path d="M5,7 L6,8 L12,1"/></g>`;
    return s + '</g>'; };
  NE.text = (x, y, txt, o = {}) => { const sent = o.side === 'R', lines = Array.isArray(txt) ? txt : [txt], w = o.w || 210, h = 22 + lines.length * 17, fill = sent ? AMB1 : '#232a5c', ink = sent ? IN : '#fff';
    return `<g transform="translate(${f(x)},${f(y)})" opacity="${f(o.a === undefined ? 1 : o.a)}"><rect width="${w}" height="${h}" rx="16" fill="${fill}"/>${lines.map((l, i) => T(14, 25 + i * 17, l, 13.5, ink, 600, 'start')).join('')}${sent ? `<g transform="translate(${w - 40},${h - 14})" fill="none" stroke="${o.read ? '#0a7bb0' : 'rgba(11,16,48,.5)'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0,5 L3,8 L9,1"/><path d="M5,7 L6,8 L12,1"/></g>` : ''}</g>`; };
  // ---------- tela de conversa ----------
  NE.chat = (o = {}) => {
    let s = R(0, 0, 300, 600, BG);
    for (let i = 0; i < 16; i++) s += `<circle cx="${f(rnd(i * 3.3) * 300)}" cy="${f(rnd(i * 7.7) * 600)}" r="${f(18 + rnd(i) * 26)}" fill="#1b2150" opacity=".35"/>`;
    s += `<clipPath id="chclip"><rect x="0" y="72" width="300" height="470"/></clipPath><g clip-path="url(#chclip)"><g transform="translate(0,${f(-(o.scroll || 0))})">${o.body || ''}</g></g>`;
    s += R(0, 0, 300, 72, '#141a45') + `<path d="M22,36 L12,36 M12,36 L19,29 M12,36 L19,43" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>` + `<circle cx="48" cy="37" r="17" fill="${o.avatar || '#3b3f9a'}"/>` + T(48, 43, o.initial || '?', 18, '#fff', 800) + T(74, 33, o.name || 'Desconhecido', 15, '#fff', 800, 'start') + T(74, 51, o.sub || '(11) 9••••-4•••', 10.5, o.recording ? '#5af0a0' : CY, o.recording ? 800 : 600, 'start', o.recording ? 'font-style="italic"' : '');
    s += R(0, 540, 300, 60, '#141a45') + R(14, 550, 220, 40, '#232a5c', 20) + T(30, 576, o.input || 'Mensagem', 13, o.input ? '#fff' : '#8d99e6', 600, 'start') + C(262, 570, 20, AMB2) + `<g transform="translate(262,570)" fill="${IN}"><rect x="-4" y="-10" width="8" height="14" rx="4"/><path d="M-8,0 q0,9 8,9 q8,0 8,-9" fill="none" stroke="${IN}" stroke-width="2"/></g>`;
    return s; };
  NE.sunChip = (y, txt) => `<g transform="translate(150,${y})"><rect x="-50" y="-11" width="100" height="22" rx="11" fill="#1b2150"/>${T(0, 4, txt, 10, '#9aa6e8', 700)}</g>`;
  // ---------- tela de bloqueio com notificação ----------
  NE.lock = (lt, o = {}) => {
    let s = R(0, 0, 300, 600, '#161a3a') + `<defs><linearGradient id="nlk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.warm ? '#4a3a7a' : '#2a3170'}"/><stop offset="1" stop-color="#0f1230"/></linearGradient></defs>` + R(0, 0, 300, 600, 'url(#nlk)');
    s += T(150, 150, o.time || '07:00', 92, '#fff', 800) + T(150, 186, o.date || 'domingo, 12 de novembro', 17, '#d6dcff', 600);
    const k = E.spring2(clamp((lt - (o.at === undefined ? 0.2 : o.at)) / 0.45)); if (k > 0.01) { const y = 600 - 232 * k;
      s += `<g transform="translate(0,${f(y)})">` + R(14, 0, 272, 112, '#242b60', 18, '#4a55a8', 2) + C(44, 30, 17, AMB2) + `<g transform="translate(44,30)" fill="${IN}"><rect x="-4" y="-9" width="8" height="13" rx="4"/><path d="M-8,0 q0,8 8,8 q8,0 8,-8" fill="none" stroke="${IN}" stroke-width="2"/></g>` + T(72, 26, o.who || 'Desconhecido', 14.5, '#fff', 800, 'start') + T(282, 26, 'agora', 10, '#9aa6e8', 600, 'end') + T(72, 46, o.what || '🎤 Áudio (2:14)', 12.5, '#c9d2ff', 600, 'start') + `<rect x="28" y="64" width="244" height="36" rx="10" fill="#1b2150"/>` + T(40, 87, o.prev || '“Filha, hoje o bolo de milho deu certo…”', 11.5, '#fff', 600, 'start') + '</g>'; }
    return s; };
  // ---------- quarto da Lia (amanhecer, luz da tela no rosto) ----------
  NE.bedroom = (t, lt, o = {}) => {
    const morning = o.warm ? 1 : 0; let s = `<defs><linearGradient id="bw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${morning ? '#2a2b5e' : '#10173a'}"/><stop offset="1" stop-color="${morning ? '#4a3a62' : '#1b2250'}"/></linearGradient><linearGradient id="wl2" x1="0" y1="0" x2="0.5" y2="1"><stop offset="0" stop-color="${morning ? '#ffd9a0' : '#9fb4dc'}" stop-opacity=".9"/><stop offset="1" stop-color="${morning ? '#ffb97a' : '#6f86b8'}" stop-opacity=".5"/></linearGradient><radialGradient id="pg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#7fe0ff" stop-opacity=".55"/><stop offset="1" stop-color="#7fe0ff" stop-opacity="0"/></radialGradient></defs><rect width="576" height="1024" fill="url(#bw)"/>`;
    // janela com cortina e feixe de luz
    s += R(40, 150, 210, 290, '#2a3270', 6, NAVY, 5) + R(52, 162, 186, 266, 'url(#wl2)') + `<path d="M145,162 V428 M52,295 H238" stroke="${NAVY}" stroke-width="5"/>` + `<path d="M40,150 Q70,260 56,440 L40,440Z M250,150 Q220,260 234,440 L250,440Z" fill="#6a4f9a" stroke="${NAVY}" stroke-width="4"/>`;
    s += `<polygon points="52,428 238,428 470,1024 120,1024" fill="${morning ? '#ffd9a0' : '#9fb4dc'}" opacity=".10"/>`;
    // cabeceira, criado-mudo com despertador 07:00 (a hora do áudio), copo d'água
    s += R(150, 440, 410, 340, '#5a3e66', 14, NAVY, 5) + R(170, 460, 370, 300, '#6c4d7a', 10, null) + R(0, 700, 130, 324, '#4a3558', 6, NAVY, 5) + R(14, 640, 100, 66, '#1b1330', 8, NAVY, 4) + T(64, 686, o.alarm || '07:00', 30, '#ff5a4a', 800, 'middle', 'style="font-family:Inter"') + R(88, 660, 14, 30, '#cfe6ff', 3, null).replace('fill="#cfe6ff"', 'fill="#cfe6ff" opacity=".4"');
    // Lia sentada na cama, com o cobertor na frente (esconde as pernas)
    const lx = 340, ly = 790, pose = Object.assign({}, POSE0, POSE.sit, o.pose || {}, { hipDrop: 36 }); const ex = Object.assign({}, EXPR.calm, o.expr || {});
    s += `<ellipse cx="${lx}" cy="${ly - 100}" rx="150" ry="130" fill="#7a5a8a" opacity=".5"/>`;
    s += drawChar({ cast: o.cast || 'lia', x: lx, y: ly, s: 1.9, flip: 1, t, ph: 1.4, pose, expr: ex, look: o.look || [lx - 40, 540], turn: o.turn === undefined ? 0.05 : o.turn, light: { ox: 1, oy: -0.5, rim: '#7fe0ff' }, propsFn: J => `<g transform="translate(${f((J.hL[0] + J.hR[0]) / 2)},${f(J.hL[1] + 6)}) rotate(-6)">${K.phoneProp(o.scr || '#4a6bff')}</g>` }).svg;
    s += `<path d="M120,716 Q340,690 576,720 L576,1024 L90,1024Z" fill="${morning ? '#e0a860' : '#c9852f'}" stroke="${NAVY}" stroke-width="5"/>`;
    for (let i = 0; i < 6; i++) s += `<path d="M${150 + i * 70},${728 + (i % 2) * 6} q-14,130 -36,296" stroke="#a06a1f" stroke-width="4" fill="none" opacity=".45"/>`;
    s += `<path d="M120,716 Q340,690 576,720" fill="none" stroke="#ffe0a0" stroke-width="6" opacity=".6"/>`;
    // luz da tela no rosto e no cobertor
    if (o.tint) s += `<rect width="576" height="1024" fill="#ffb97a" opacity="${f(o.tint * 0.28)}" style="mix-blend-mode:soft-light"/>`; const glow = o.glow === undefined ? 1 : o.glow; s += `<circle cx="${lx - 10}" cy="610" r="${f(250 + 10 * Math.sin(t * 3))}" fill="url(#pg)" opacity="${f(glow)}" style="mix-blend-mode:screen"/>`;
    return s; };
  // ---------- cozinha do seu Raimundo ----------
  NE.kitchen = (t, lt, o = {}) => {
    const front = o.part === 'front'; const dawn = o.dawn === undefined ? 0.6 : o.dawn; let s = `<defs><linearGradient id="kw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8c98a"/><stop offset="1" stop-color="#c9a468"/></linearGradient><radialGradient id="kl" cx="0.78" cy="0.15" r="0.9"><stop offset="0" stop-color="#fff2c8" stop-opacity=".75"/><stop offset="0.55" stop-color="#ffd27a" stop-opacity=".16"/><stop offset="1" stop-color="#0a0f40" stop-opacity=".45"/></radialGradient><linearGradient id="kd" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="#a8c0ee" stop-opacity="${f(0.85 * dawn)}"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="${f(0.7 * dawn)}"/></linearGradient></defs><rect width="576" height="1024" fill="url(#kw)"/>`;
    // azulejos na metade de baixo da parede
    s += R(0, 420, 576, 220, '#dfe9ee'); for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) s += R(i * 38, 420 + j * 38, 36, 36, (i + j) % 2 ? '#cfdde6' : '#e8f0f4', 2, '#a9bdc8', 1.4);
    s += R(0, 414, 576, 10, '#9fb0b8');
    // janela (amanhecer), relógio de parede, quadro da esposa, prateleira
    s += R(380, 120, 170, 230, '#6a4a2a', 6, NAVY, 5) + R(392, 132, 146, 206, 'url(#kd)') + `<path d="M465,132 V338 M392,235 H538" stroke="#6a4a2a" stroke-width="6"/>`;
    s += `<g transform="translate(200,170)"><circle r="46" fill="#fffdf4" stroke="${NAVY}" stroke-width="5"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `<line x1="${f(Math.sin(i / 12 * 6.283) * 38)}" y1="${f(-Math.cos(i / 12 * 6.283) * 38)}" x2="${f(Math.sin(i / 12 * 6.283) * 43)}" y2="${f(-Math.cos(i / 12 * 6.283) * 43)}" stroke="${NAVY}" stroke-width="3"/>`).join('')}<line x1="0" y1="0" x2="${f(Math.sin(((o.h || 6.97) % 12) / 12 * 6.283) * 24)}" y2="${f(-Math.cos(((o.h || 6.97) % 12) / 12 * 6.283) * 24)}" stroke="${NAVY}" stroke-width="5" stroke-linecap="round"/><line x1="0" y1="0" x2="${f(Math.sin(((o.m || 58) / 60) * 6.283) * 36)}" y2="${f(-Math.cos(((o.m || 58) / 60) * 6.283) * 36)}" stroke="${NAVY}" stroke-width="3.4" stroke-linecap="round"/></g>`;
    s += R(60, 100, 90, 110, '#8a5a3a', 4, NAVY, 4) + R(68, 108, 74, 94, '#e9d3a8', 2, null) + `<circle cx="105" cy="140" r="16" fill="#c99a76"/><path d="M82,194 Q105,160 128,194Z" fill="#c46d4f"/><circle cx="105" cy="130" r="14" fill="#5a4030"/>`;
    s += R(40, 300, 300, 14, '#8a5a3a', 3, NAVY, 4) + [0, 1, 2].map(i => R(60 + i * 90, 250, 60, 50, ['#e8c36a', '#d9854a', '#7fb08a'][i], 8, NAVY, 3.5)).join('');
    // fogão com panela
    s += R(0, 560, 200, 90, '#cfd6e0', 4, NAVY, 4) + R(20, 520, 160, 44, '#9aa6b8', 6, NAVY, 4) + `<ellipse cx="100" cy="520" rx="62" ry="12" fill="#6a7488" stroke="${NAVY}" stroke-width="3"/>` + R(54, 470, 92, 50, '#b9c2d0', 6, NAVY, 4);
    const OVER = `<rect width="576" height="1024" fill="url(#kl)" style="mix-blend-mode:soft-light"/>`; const bgS = s; s = ''; if (o.part === 'back') return bgS + OVER;
    // mesa com toalha quadriculada (como no Pedido Fantasma) e o bolo de milho
    const tb = o.tableY || 700; s += `<path d="M-20,${tb} L596,${tb} L620,1030 L-44,1030Z" fill="#d9534a" stroke="${NAVY}" stroke-width="4"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${-20 + i * 82},${tb} L${-44 + i * 90},1030" stroke="#fff" stroke-width="22" opacity=".5"/>`).join('') + [0, 1, 2].map(i => `<path d="M-30,${tb + 80 + i * 100} L606,${tb + 80 + i * 100}" stroke="#fff" stroke-width="22" opacity=".4"/>`).join('') + `<path d="M-20,${tb} L596,${tb}" stroke="#ffd0c8" stroke-width="6"/>`;
    const cake = o.cake || 'whole'; const cx = o.cakeX || 288, cy = tb + 64;
    s += `<g transform="translate(${cx},${cy})"><ellipse cx="0" cy="22" rx="110" ry="26" fill="#f4efe0" stroke="${NAVY}" stroke-width="4"/>`;
    if (cake !== 'none') { s += `<path d="M-76,14 L-76,-26 Q0,-52 76,-26 L76,14 Q0,40 -76,14Z" fill="#f0c04a" stroke="${NAVY}" stroke-width="4"/><path d="M-76,-26 Q0,-52 76,-26 Q0,-10 -76,-26Z" fill="#ffe08a" stroke="${NAVY}" stroke-width="3"/>` + [[-40, -22], [-4, -30], [34, -24], [58, -18], [-62, -14]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3" fill="#f7f0d8" opacity=".8"/>`).join('');
      if (cake === 'cut') s += `<path d="M10,-30 L76,-26 L76,14 L22,16Z" fill="#fbe9b0" stroke="${NAVY}" stroke-width="3"/><path d="M10,-30 L22,16" stroke="${NAVY}" stroke-width="3"/>`; s += `<path d="M-30,-36 Q0,-46 34,-38" stroke="#fff" stroke-width="5" opacity=".6" fill="none" stroke-linecap="round"/>`; }
    s += '</g>';
    s += o.plates === 2 ? `<ellipse cx="108" cy="${tb + 52}" rx="76" ry="20" fill="#f4efe0" stroke="${NAVY}" stroke-width="3.5"/><ellipse cx="108" cy="${tb + 50}" rx="48" ry="12" fill="#fff" stroke="#c9c4b4" stroke-width="2"/><ellipse cx="468" cy="${tb + 52}" rx="76" ry="20" fill="#f4efe0" stroke="${NAVY}" stroke-width="3.5"/><ellipse cx="468" cy="${tb + 50}" rx="48" ry="12" fill="#fff" stroke="#c9c4b4" stroke-width="2"/>` : '';
    return o.part === 'front' ? s : bgS + s + OVER; };
  // ---------- cartão final ----------
  NE.card = (lt) => { const k = E.spring2(clamp(lt / 0.6)); let s = R(0, 0, 576, 1024, '#070a26') + `<defs><radialGradient id="cg" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stop-color="#3a2a7a" stop-opacity=".7"/><stop offset="1" stop-color="#070a26" stop-opacity="0"/></radialGradient><linearGradient id="cam" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${AMB1}"/><stop offset="1" stop-color="${AMB2}"/></linearGradient></defs><rect width="576" height="1024" fill="url(#cg)"/>`;
    s += `<g transform="translate(288,${f(430 + (1 - k) * 40)}) scale(${f(0.8 + 0.2 * k)})" opacity="${f(k)}"><rect x="-210" y="-120" width="420" height="200" rx="70" fill="url(#cam)"/><path d="M-170,80 L-196,128 L-120,84Z" fill="${AMB2}"/>`;
    for (let i = 0; i < 31; i++) { const x = -168 + i * 11.2, hh = 22 + 80 * Math.abs(Math.sin(i * 0.6)) * (0.4 + rnd(i) * 0.6); s += `<rect x="${f(x)}" y="${f(-20 - hh / 2)}" width="6" height="${f(hh)}" rx="3" fill="${IN}"/>`; }
    s += `<g transform="translate(130,52) scale(1.0)" fill="none" stroke="#0a7bb0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M0,10 L10,20 L30,0"/><path d="M13,18 L16,20 L36,0"/></g></g>`;
    const k2 = E.out(clamp((lt - 0.2) / 0.5)); s += `<g opacity="${f(k2)}">${T(288, 660, 'Número Errado', 62, '#fff', 800, 'middle')}${T(288, 712, 'Às vezes o número errado é o certo.', 22, AMB1, 700, 'middle')}</g>`;
    const k3 = E.out(clamp((lt - 0.7) / 0.5)); s += `<g opacity="${f(k3)}">${T(288, 800, 'Número errado: 1', 28, '#37d0ff', 800, 'middle')}${T(288, 836, 'história fictícia', 15, '#8d99e6', 600, 'middle')}</g>`;
    return s; };
  G.NE = NE;
})(window);
