// s5.js — Número Errado, episódio 3: "O Café Ruim" (~71 s). Um motorista de ônibus recebe um áudio que não era para ele e desvia a rota.
(function (G) {
  const { clamp, lerp, E, f, rnd, NAVY, shade } = G.L; const { drawChar, EXPR, POSE, POSE0 } = G.CH; const K = G.KIT, UI = G.UI3, NE = G.NE, V = G.V3, { R, C } = G.SETS, T = K.T;
  const PH = window.PH, A = id => PH[id][0] - 0.06, B = id => PH[id][1], W_ = window.WORDS; const SH = []; const ex = V.ex;
  const scr = (id, t0, t1, draw) => SH.push({ id, t0, t1, kind: 'screen', draw });
  const wA = (id, k) => K.wordAt(id, k);
  const phone = (t, content, o = {}) => UI.phone(288, o.cy || 392, o.k || 1.18, content, { t, shake: o.shake || 0 });
  const bg = t => UI.bokeh(t * 2);
  const spoken = (id, t, from = 0) => W_.filter(w => w.id === id).slice(from).filter(w => w.ini <= t + 0.02).map(w => w.w);
  const wrap = (words, n) => { const out = []; let cur = ''; words.forEach(w => { if ((cur + ' ' + w).trim().length > n) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; }); if (cur.trim()) out.push(cur.trim()); return out; };
  const D = (id, t0, t1, fn) => scr(id, t0, t1, (t, lt) => fn(t, lt, t1 - t0));
  const buzz = (lt, a = 0.2) => lt > a && lt < a + 0.8 ? 5 * Math.exp(-(lt - a) * 2.2) : 0;
  const pill = (x, y, w, txt, col, sz = 26) => `<g transform="translate(${x},${y})"><rect x="${-w / 2}" y="-32" width="${w}" height="64" rx="32" fill="#10142e" stroke="${col}" stroke-width="4"/>${T(0, 10, txt, sz, '#fff', 800)}</g>`;
  // ----- cabine do ônibus: Jorge ao volante (janela com a rua passando), painel e celular preso por cima -----
  const cab = (t, lt, o = {}) => { let s = NE.bus(t, lt, { speed: o.speed === undefined ? 520 : o.speed, clock: o.clock || '04:12', base: o.base || 0 });
    const mo = o.talk ? (K.mouth(t, o.talk) || { mo: 0.05, mw: 11, mc: 0.4 }) : {};
    s += drawChar({ cast: 'jorge', x: 225, y: 905, s: 1.9, flip: 1, t, ph: 1.1, pose: Object.assign({}, POSE0, POSE.sit, { hipDrop: 34, hL: [66, -72], hR: [92, -82], gL: 'grip', gR: 'grip' }, o.pose || {}), expr: Object.assign({}, EXPR.calm, o.expr || {}, mo), look: o.look || [330, 640], turn: o.turn === undefined ? 0.25 : o.turn, light: { ox: 1, oy: -0.6, rim: '#7fb8ff' } }).svg;
    s += NE.busFront(t, lt, { wheel: o.wheel || 0, sp: o.sp, scr: o.scr, noPhone: o.noPhone }); return s; };
  // ----- cozinha da Ivone à noite: cadeira vazia do outro lado, uma xícara só -----
  const night = (t, lt, o = {}) => { let s = NE.kitchen(t, lt, { part: 'back', dawn: 0, h: 4, m: 5 });
    s += R(392, 132, 146, 206, '#0b1030') + [...Array(9)].map((_, i) => `<circle cx="${f(400 + rnd(i * 3.1) * 130)}" cy="${f(140 + rnd(i * 5.7) * 190)}" r="1.6" fill="#fff" opacity=".8"/>`).join('') + `<path d="M465,132 V338 M392,235 H538" stroke="#6a4a2a" stroke-width="6"/>`;
    s += `<g transform="translate(130,660)"><rect x="-44" y="-130" width="10" height="190" fill="#7a5a3a" stroke="${NAVY}" stroke-width="3"/><rect x="34" y="-130" width="10" height="190" fill="#7a5a3a" stroke="${NAVY}" stroke-width="3"/><rect x="-44" y="-130" width="88" height="14" fill="#8d6a42" stroke="${NAVY}" stroke-width="3"/><rect x="-50" y="-20" width="100" height="16" rx="4" fill="#8d6a42" stroke="${NAVY}" stroke-width="3.5"/></g>`;
    const mo = o.talk ? (K.mouth(t, ['I1']) || { mo: 0.05, mw: 11, mc: 0.4 }) : {};
    s += drawChar({ cast: 'ivone', x: 380, y: 800, s: 1.9, flip: 1, t, ph: 2.1, pose: Object.assign({}, POSE0, POSE.sit, { hipDrop: 30, hL: [-14, -98], hR: [18, -98], gL: 'fist', gR: 'fist' }), expr: Object.assign({}, EXPR.sad, { browY: -6, browA: 14, blush: 0.5 }, o.expr || {}, mo), look: o.look || [100, 620], turn: -0.15, light: { ox: 1, oy: -0.6, rim: '#ffd9a0' },
      propsFn: J => `<g transform="translate(${f((J.hL[0] + J.hR[0]) / 2 + 2)},${f(J.hL[1] - 10)})"><path d="M-22,-4 L22,-4 L16,34 L-16,34Z" fill="#fff" stroke="${NAVY}" stroke-width="3"/><path d="M22,6 q18,2 14,16 q-4,10 -18,8" fill="none" stroke="${NAVY}" stroke-width="3.4"/><ellipse cx="0" cy="-4" rx="22" ry="6" fill="#5a3320" stroke="${NAVY}" stroke-width="3"/></g>` }).svg;
    s += NE.kitchen(t, lt, { part: 'front', cake: 'none', tableY: 700 }); return s; };
  // ----- recepção da UTI (vista lateral): balcão, enfermeira, Jorge de perfil com o celular na mão -----
  const reception = (t, lt, o = {}) => { let s = `<defs><linearGradient id="rw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6e0"/><stop offset="1" stop-color="#a5c6bf"/></linearGradient></defs><rect width="576" height="1024" fill="url(#rw)"/>`;
    s += R(0, 600, 576, 424, '#86aaa4') + R(0, 596, 576, 8, '#6f968f') + R(120, 110, 340, 74, '#2a4a7a', 12, NAVY, 5) + T(290, 164, 'UTI', 56, '#fff', 800, 'middle') + R(40, 230, 120, 150, '#f4fbff', 6, NAVY, 4) + T(100, 300, '04:48', 26, '#ff5a4a', 800, 'middle');
    const mo = o.nTalk ? { mo: 0.1, mw: 11, mc: 0.1 } : {};
    s += drawChar({ cast: 'enfermeira', x: 400, y: 840, s: 1.9, flip: 1, t, ph: 1.6, pose: Object.assign({}, POSE0, POSE.stand, { hL: [-30, -92], hR: [24, -92] }), expr: Object.assign({}, EXPR.neutral, o.nExpr || {}), look: [150, 640], turn: -0.3, light: { ox: 1, oy: -0.7, rim: '#f4fbff' } }).svg;
    s += R(220, 780, 356, 244, '#6f7f94', 8, NAVY, 5) + R(220, 770, 356, 22, '#a9b9cc', 6, NAVY, 4);
    s += drawChar({ cast: 'jorge', x: 130, y: 880, s: 1.9, flip: 1, t, ph: 1.1, pose: Object.assign({}, POSE0, POSE.stand, { hL: [-20, -96], hR: [30, -112], gR: 'grip' }), expr: Object.assign({}, EXPR.worry, o.jExpr || {}), look: [330, 640], turn: 0.55, light: { ox: 1, oy: -0.6, rim: '#f4fbff' }, propsFn: J => `<g transform="translate(${f(J.hR[0] + 4)},${f(J.hR[1] - 12)}) rotate(-8)">${K.phoneProp('#37d0ff')}</g>` }).svg;
    return s; };
  // ----- à beira do leito: Antônio na cama, Jorge de pé do outro lado, celular junto ao ouvido -----
  const bedside = (t, lt, o = {}) => { let s = NE.hospital(t, lt, { bpm: o.bpm || 44 });
    s += drawChar({ cast: 'jorge', x: 300, y: 820, s: 1.8, flip: 1, t, ph: 1.1, pose: Object.assign({}, POSE0, POSE.stand, { lean: 2, hL: [-30, -92], hR: [-96, -104], gR: 'grip' }), expr: Object.assign({}, EXPR.focus, o.jExpr || {}), look: [180, 700], turn: -0.4, light: { ox: 1, oy: -0.6, rim: '#f4fbff' }, propsFn: J => `<g transform="translate(${f(J.hR[0] - 4)},${f(J.hR[1] - 10)}) rotate(-84)">${K.phoneProp('#37d0ff')}</g>` }).svg;
    s += NE.bed(t, lt, { eye: o.eye || 0 }); return s; };
  // ===== HOOK: 04:12 =====
  D('S01', 0, 1.3, (t, lt, d) => K.pz(NE.bus(t, lt, { speed: 700 }) + `<rect width="576" height="1024" fill="#05061a" opacity=".55"/><g transform="translate(288,500)"><rect x="-210" y="-100" width="420" height="190" rx="24" fill="#10040a" stroke="#3a0f1a" stroke-width="6"/>${T(0, 50, '04:12', 150, '#ff5a4a', 800, 'middle')}</g>`, lt, d, 1.0, 1.1, 288, 480));
  D('S02', 1.3, 3.5, (t, lt, d) => K.pz(cab(t, lt, { speed: 620, expr: { mc: 0.05 }, wheel: 4 * Math.sin(lt) }), lt, d, 1.0, 1.12, 300, 680));
  D('S03', 3.5, A('J02'), (t, lt, d) => K.pz(bg(t) + phone(t, NE.lock(lt, { at: 0.25, time: '04:12', date: 'segunda', what: '🎤 Áudio (2:00)', prev: '“Antônio, é a Ivone…”', who: 'Desconhecido' }), { shake: buzz(lt, 0.25) }), lt, d, 1.0, 1.1, 288, 400));
  // ===== J02: o áudio de dois minutos =====
  D('S04', A('J02'), A('J02') + 1.7, (t, lt, d) => K.pz(cab(t, lt, { speed: 0, expr: ex([{ t: 0, v: 'neutral' }, { t: 0.5, v: 'curious', d: 0.3 }])(lt), look: [300, 820], pose: { hR: [92, -82] }, turn: 0.35 }), lt, d, 1.2, 1.5, 300, 760));
  D('S05', A('J02') + 1.7, A('I1'), (t, lt, d) => { const press = lt > 0.8 ? E.io(clamp((lt - 0.8) / 0.18)) * (1 - E.io(clamp((lt - 1.0) / 0.15))) : 0; const pl = lt > 0.95;
    const body = NE.sunChip(100, 'SEGUNDA') + NE.aud(14, 150, { played: pl, playing: pl, dur: '2:00', time: '04:12', seed: 11, prog: pl ? clamp((lt - 0.95) * 0.2) : 0 });
    return K.pz(bg(t) + phone(t, NE.chat({ body })) + NE.tap(108, 178, { cast: 'jorge', press, ripple: lt > 0.95 && lt < 1.35 ? (lt - 0.95) / 0.4 : 0, ang: -64 }), lt, d, 1.0, 1.1, 150, 300); });
  // ===== I1: a voz da Ivone (cozinha de madrugada) =====
  D('S06', A('I1'), wA('I1', 4) - 0.05, (t, lt, d) => K.pz(night(t, lt, { talk: 1 }), lt, d, 1.0, 1.12, 340, 580));
  D('S07', wA('I1', 4) - 0.05, wA('I1', 11) - 0.05, (t, lt, d) => K.pz(night(t, lt, { talk: 1, expr: { mc: -0.45, lid: 0.25 } }), lt, d, 1.6, 2.3, 380, 500));
  D('S08', wA('I1', 11) - 0.05, wA('I1', 18) - 0.05, (t, lt, d) => { const k = E.spring2(clamp(lt / 0.5)); let s = bg(t) + `<rect width="576" height="1024" fill="#0c1030" opacity=".45"/>`;
    s += `<g transform="translate(288,470) scale(${f(0.8 + 0.2 * k)})" opacity="${f(k)}"><circle r="150" fill="#f4f0d8" stroke="${NAVY}" stroke-width="8"/>${[...Array(12)].map((_, i) => `<line x1="0" y1="-132" x2="0" y2="-118" stroke="${NAVY}" stroke-width="5" transform="rotate(${i * 30})"/>`).join('')}<line x1="0" y1="0" x2="0" y2="-108" stroke="${NAVY}" stroke-width="8" stroke-linecap="round"/><line x1="0" y1="0" x2="0" y2="-72" stroke="${NAVY}" stroke-width="13" stroke-linecap="round" transform="rotate(240)"/><circle r="10" fill="${NAVY}"/></g>`;
    const lock = E.io(clamp((lt - 0.9) / 0.4)); s += `<g transform="translate(288,${f(720 - (1 - lock) * 20)})" opacity="${f(lock)}"><rect x="-210" y="-50" width="420" height="100" rx="26" fill="#10142e" stroke="#ff5a4a" stroke-width="5"/>${T(0, -2, 'visitas até as 08:00', 30, '#fff', 800)}${T(0, 34, 'depois, ninguém entra', 22, '#ff9a7d', 700)}</g>`; return K.pz(s, lt, d, 1.0, 1.08, 288, 520); });
  D('S09', wA('I1', 18) - 0.05, wA('I1', 24) - 0.05, (t, lt, d) => { const words = spoken('I1', t, 0); const lines = wrap(words, 26).slice(-4); const g = E.out(clamp((t - wA('I1', 18)) / 0.35));
    let s = bg(t) + `<rect width="576" height="1024" fill="#0c1030" opacity=".5"/>`;
    s += `<g transform="translate(288,${f(300 + (1 - g) * 20)})" opacity="${f(g)}"><rect x="-230" y="-74" width="460" height="150" rx="26" fill="#10142e" stroke="#5af0a0" stroke-width="5"/>${T(0, -22, 'Hospital Santa Luzia', 36, '#fff', 800)}${T(0, 28, 'UTI · leito 7', 46, '#5af0a0', 800)}</g>`;
    return K.pz(s, lt, d, 1.0, 1.1, 288, 420); });
  D('S10', wA('I1', 24) - 0.05, wA('I1', 31) - 0.05, (t, lt, d) => K.pz(night(t, lt, { talk: 1, expr: { mc: 0.2, mw: 12 }, look: [100, 640] }), lt, d, 1.5, 2.1, 380, 700));
  D('S11', wA('I1', 31) - 0.05, A('J03'), (t, lt, d) => { const k = E.spring2(clamp(lt / 0.5)); return K.pz(`<rect width="576" height="1024" fill="#140c1c"/>` + `<g transform="translate(288,${f(500 + (1 - k) * 30)}) scale(${f(0.9 + 0.5 * k)})" opacity="${f(k)}"><path d="M-70,-10 L70,-10 L52,86 L-52,86Z" fill="#fff" stroke="${NAVY}" stroke-width="6"/><path d="M70,8 q44,4 36,38 q-10,26 -44,22" fill="none" stroke="${NAVY}" stroke-width="8"/><ellipse cx="0" cy="-10" rx="70" ry="18" fill="#5a3320" stroke="${NAVY}" stroke-width="6"/>${[0, 1, 2].map(i => `<path d="M${-24 + i * 24},-34 q-14,-34 0,-66" stroke="#fff" stroke-width="8" fill="none" opacity="${f(0.5 - 0.1 * i)}" stroke-linecap="round" transform="translate(0,${f(-((t * 30 + i * 14) % 40))})"/>`).join('')}</g>`, lt, d, 1.0, 1.1, 288, 500); });
  // ===== J03: "Não era para mim." =====
  D('S12', A('J03'), A('J04'), (t, lt, d) => K.pz(cab(t, lt, { speed: 520, expr: ex([{ t: 0, v: 'sad' }, { t: 0.9, v: 'resigned', d: 0.5 }])(lt), look: [330, 840], turn: 0.3 }), lt, d, 1.1, 1.5, 290, 760));
  // ===== J04: o mapa (a quatro quarteirões da rota) =====
  D('S13', A('J04'), A('J05'), (t, lt, d) => { const n = Math.min(4, Math.max(0, Math.floor((t - wA('J04', 7) + 0.2) / 0.28) + 1)); let s = R(0, 0, 576, 1024, '#0d1233');
    for (let i = 0; i < 7; i++) s += `<line x1="${40 + i * 80}" y1="120" x2="${40 + i * 80}" y2="900" stroke="#1d2556" stroke-width="12"/>` + `<line x1="0" y1="${160 + i * 120}" x2="576" y2="${160 + i * 120}" stroke="#1d2556" stroke-width="12"/>`;
    s += `<path d="M0,400 H576" stroke="#37d0ff" stroke-width="12" stroke-dasharray="26 14" opacity=".9"/>`;
    const bx = lerp(60, 330, E.io(clamp(lt / d)));
    s += `<g transform="translate(${f(bx)},400)"><rect x="-34" y="-20" width="68" height="40" rx="10" fill="#ffc93c" stroke="${NAVY}" stroke-width="4"/><rect x="-26" y="-12" width="52" height="14" rx="3" fill="#1b2250"/></g>`;
    for (let i = 0; i < n; i++) s += `<circle cx="${f(330 + 0)}" cy="${f(400 + (i + 1) * 80)}" r="9" fill="#ff9a7d"/>`;
    const pk = E.spring2(clamp((t - wA('J04', 1) + 0.1) / 0.45)); s += `<g transform="translate(330,${f(740 - (1 - pk) * 30)}) scale(${f(0.7 + 0.3 * pk)})" opacity="${f(pk)}"><path d="M0,0 C-48,-56 -52,-90 -30,-112 C-10,-130 14,-130 30,-112 C52,-90 48,-56 0,0Z" fill="#ff5a4a" stroke="${NAVY}" stroke-width="5"/><rect x="-10" y="-100" width="20" height="44" rx="3" fill="#fff"/><rect x="-22" y="-88" width="44" height="20" rx="3" fill="#fff"/></g>`;
    s += `<g transform="translate(288,880)">${T(0, 0, 'Santa Luzia · 4 quarteirões', 30, '#fff', 800)}</g>`; return K.pz(s, lt, d, 1.0, 1.1, 300, 500); });
  // ===== J05: seguir o horário ou desviar =====
  D('S14', A('J05'), A('J06'), (t, lt, d) => { const a = clamp((t - wA('J05', 6) + 0.1) / 0.3); let s = bg(t) + `<rect width="576" height="1024" fill="#0c1030" opacity=".5"/>`;
    s += `<g transform="translate(150,520)" opacity="${f(1 - 0.65 * a)}"><rect x="-120" y="-190" width="240" height="380" rx="36" fill="#1b2150" stroke="${a > 0.5 ? '#2c3466' : '#9aa6e8'}" stroke-width="4"/><circle cx="0" cy="-60" r="56" fill="#f4f0d8" stroke="#9aa6e8" stroke-width="4"/><line x1="0" y1="-60" x2="0" y2="-96" stroke="${NAVY}" stroke-width="6" stroke-linecap="round"/><line x1="0" y1="-60" x2="24" y2="-60" stroke="${NAVY}" stroke-width="6" stroke-linecap="round"/>${T(0, 100, 'horário', 36, '#c9d2ff', 800)}${T(0, 144, 'seguir a rota', 18, '#8d99e6', 700)}</g>`;
    s += `<g transform="translate(426,520) scale(${f(1 + 0.06 * a)})"><rect x="-120" y="-190" width="240" height="380" rx="36" fill="${a > 0.5 ? '#1c3a2f' : '#1b2150'}" stroke="${a > 0.5 ? '#5af0a0' : '#2c3466'}" stroke-width="${a > 0.5 ? 6 : 4}"/><path d="M-50,-40 L10,-40 L10,-70 L56,-34 L10,2 L10,-26 L-50,-26Z" fill="${a > 0.5 ? '#5af0a0' : '#8d99e6'}" transform="translate(-4,-20) rotate(-18)"/>${T(0, 100, 'desviar', 36, a > 0.5 ? '#5af0a0' : '#c9d2ff', 800)}${T(0, 144, 'quatro quarteirões', 18, a > 0.5 ? '#5af0a0' : '#8d99e6', 700)}</g>`; return K.pz(s, lt, d, 1.0, 1.06, 288, 520); });
  // ===== J06: "Desviei." =====
  D('S15', A('J06'), A('J07'), (t, lt, d) => K.pz(cab(t, lt, { speed: 760, expr: { v: 'focus', mc: 0.0 }, wheel: -90 * E.io(clamp(lt / 0.35)) * (1 - 0.7 * E.io(clamp((lt - 0.4) / 0.2))), sp: 0.9, turn: 0.4, look: [330, 800] }), lt, d, 1.1, 1.4, 300, 740));
  // ===== J07: a enfermeira da noite =====
  D('S16', A('J07'), A('J07') + 1.8, (t, lt, d) => K.pz(reception(t, lt, { nExpr: ex([{ t: 0, v: 'neutral' }, { t: 0.6, v: 'curious', d: 0.4 }])(lt) }), lt, d, 1.7, 2.1, 400, 640));
  D('S17', A('J07') + 1.8, A('J08'), (t, lt, d) => K.pz(reception(t, lt, { jExpr: { v: 'focus' } }), lt, d, 2.0, 2.5, 190, 720));
  // ===== J08: "tenho um recado da esposa dele" =====
  D('S18', A('J08'), A('J08') + 2.7, (t, lt, d) => K.pz(reception(t, lt, { jExpr: ex([{ t: 0, v: 'focus' }, { t: 1.2, v: 'warm', d: 0.4 }])(lt), nExpr: { v: 'neutral' } }), lt, d, 1.0, 1.2, 270, 700));
  D('S19', A('J08') + 2.7, A('J09'), (t, lt, d) => { const body = NE.aud(14, 100, { played: true, seed: 11, dur: '2:00', time: '04:12' }) + `<g transform="translate(150,300)">${T(0, 0, '“Eu fiz o seu café.', 26, '#fff', 800)}${T(0, 36, 'Ficou ruim.”', 26, '#ffb02e', 800)}</g>`;
    return K.pz(bg(t) + phone(t, NE.chat({ body })), lt, d, 1.0, 1.12, 150, 300); });
  // ===== J09: cinco minutos =====
  D('S20', A('J09'), A('J10'), (t, lt, d) => { const k = E.spring2(clamp((lt - 1.0) / 0.5)); return K.pz(reception(t, lt, { nExpr: ex([{ t: 0, v: 'neutral' }, { t: 0.9, v: 'warm', d: 0.5 }])(lt), jExpr: { v: 'hope' } }) + `<g transform="translate(360,${f(270 - (1 - k) * 20)})" opacity="${f(k)}"><rect x="-116" y="-44" width="232" height="88" rx="44" fill="#10142e" stroke="#ffc93c" stroke-width="5"/>${T(0, 20, '05:00', 56, '#ffc93c', 800)}</g>`, lt, d, 1.0, 1.15, 270, 700); });
  // ===== J10: o play junto ao ouvido =====
  D('S21', A('J10'), A('J10') + 1.8, (t, lt, d) => K.pz(bedside(t, lt, {}), lt, d, 1.0, 1.2, 250, 720));
  D('S22', A('J10') + 1.8, A('I2'), (t, lt, d) => { const press = E.io(clamp((lt - 0.3) / 0.18)) * (1 - E.io(clamp((lt - 0.5) / 0.15))), pl = lt > 0.45;
    const body = NE.aud(14, 150, { played: pl, playing: pl, dur: '2:00', time: '04:12', seed: 11, prog: 0.02 });
    return K.pz(bg(t) + phone(t, NE.chat({ body })) + NE.tap(108, 178, { cast: 'jorge', press, ripple: lt > 0.45 && lt < 0.85 ? (lt - 0.45) / 0.4 : 0, ang: -64 }), lt, d, 1.0, 1.1, 150, 300); });
  // ===== I2: "Acorda pra me dizer que ficou ruim." =====
  
  D('S23', A('I2'), A('J11'), (t, lt, d) => K.pz(face(t, lt, { phone: 1 }), lt, d, 1.0, 1.15, 330, 600));
  // ===== J11: o monitor acelera =====
  D('S24', A('J11'), A('J11') + 1.8, (t, lt, d) => { const bpm = lerp(44, 74, E.io(clamp(lt / d))); return K.pz(bedside(t, lt, { bpm, eye: clamp(lt / d) * 0.4 }), lt, d, 1.0, 1.25, 340, 380); });
  const face = (t, lt, o = {}) => { const eye = o.eye || 0, bpm = o.bpm || 44;
    let s = NE.hospital(t, lt, { bpm }) + R(0, 560, 576, 464, '#9fc4e0') + `<ellipse cx="288" cy="640" rx="260" ry="120" fill="#f4f4fb" stroke="${NAVY}" stroke-width="6"/>`;
    s += `<g transform="rotate(-10 288 700)">` + drawChar({ cast: 'antonio', x: 288, y: 640 + 208 * 2.3, s: 2.3, flip: 1, t, ph: 3, idle: 0, bodyless: true, pose: POSE0, expr: Object.assign({}, EXPR.calm, { lid: 0.92 - 0.6 * eye, mc: 0.1 + 0.4 * eye, mw: 10, browY: -3 * eye }), look: [200, 700], turn: 0, light: { ox: 1, oy: -0.7, rim: '#f4fbff' } }).svg + '</g>';
    if (o.phone) s += `<g transform="translate(${f(470 - 30 * E.io(clamp(lt / 0.5)))},690) rotate(-4) scale(2.3)">${K.phoneProp('#37d0ff')}</g><ellipse cx="540" cy="740" rx="36" ry="26" fill="#a8683f" stroke="${NAVY}" stroke-width="4"/>`;
    s += R(0, 800, 576, 224, '#9fc4e0', 0, NAVY, 5) + `<path d="M-10,790 Q290,770 586,790" stroke="#cfe9ff" stroke-width="6" fill="none" opacity=".7"/>`; return s; };
  D('S25', A('J11') + 1.8, A('J12'), (t, lt, d) => { const u = E.io(clamp(lt / d)); return K.pz(face(t, lt, { bpm: lerp(74, 88, u), eye: clamp((u - 0.15) / 0.6) }), lt, d, 1.0, 1.12, 288, 560); });
  // ===== J12: às seis, uma mensagem =====
  D('S26', A('J12'), A('J13'), (t, lt, d) => { const read = clamp((lt - 1.4) / 0.4), lines = ['Ele acordou.', 'A primeira coisa que disse foi:', '“o café está ruim.”'];
    const body = lines.map((l, i) => `<g opacity="${f(E.out(clamp((lt - 0.7 - i * 0.6) / 0.35)))}">${NE.text(14, 120 + i * 58, [l], { w: 262 })}</g>`).join('');
    return K.pz(bg(t) + phone(t, NE.chat({ body, name: 'Ivone', initial: 'I', avatar: '#a888c8', sub: 'online agora' }), { shake: buzz(lt, 0.1) }), lt, d, 1.0, 1.14, 150, 300); });
  // ===== J13: rir e chorar dentro de um ônibus =====
  D('S27', A('J13'), A('J13') + 1.7, (t, lt, d) => K.pz(cab(t, lt, { speed: 520, clock: '06:00', expr: ex([{ t: 0, v: 'shock' }, { t: 0.7, v: 'warm', d: 0.4 }])(lt), look: [330, 840], turn: 0.3, noPhone: false }), lt, d, 1.2, 1.7, 270, 840));
  D('S28', A('J13') + 1.7, A('J14'), (t, lt, d) => K.pz(cab(t, lt, { speed: 520, clock: '06:00', expr: { mc: 0.7, mw: 24, blush: 0.6, lid: 0.28 }, look: [330, 840], turn: 0.3 }) + `<g transform="translate(212,${f(830 + 40 * clamp((lt - 0.3) / 1.0))})" opacity="${f(lt > 0.3 ? 0.9 : 0)}"><path d="M0,-9 q8,11 0,19 q-8,-8 0,-19z" fill="#bfe3ff" stroke="#6aa0c8" stroke-width="2"/></g>`, lt, d, 1.3, 1.8, 270, 700));
  // ===== D14 / cartão final =====
  const card = (lt) => { const k = E.spring2(clamp(lt / 0.6)); let s = R(0, 0, 576, 1024, '#070a26') + `<defs><radialGradient id="cg5" cx="0.5" cy="0.4" r="0.6"><stop offset="0" stop-color="#5a3a1a" stop-opacity=".7"/><stop offset="1" stop-color="#070a26" stop-opacity="0"/></radialGradient></defs><rect width="576" height="1024" fill="url(#cg5)"/>`;
    s += `<g transform="translate(288,${f(320 + (1 - k) * 30)}) scale(${f(0.85 + 0.15 * k)})" opacity="${f(k)}">${T(0, -10, 'Número errado.', 66, '#fff', 800)}${T(0, 66, 'Ônibus certo.', 66, '#ffd166', 800)}</g>`;
    const k3 = E.out(clamp((lt - 0.8) / 0.5)); s += `<g opacity="${f(k3)}">${T(288, 560, 'Número errado: 3', 30, '#37d0ff', 800)}${T(288, 600, 'história fictícia', 16, '#8d99e6', 600)}</g>`;
    s += `<g opacity="${f(E.out(clamp((lt - 1.4) / 0.5)))}" transform="translate(288,740)"><rect x="-250" y="-54" width="500" height="120" rx="26" fill="#10142e" stroke="#9aa6e8" stroke-width="3"/>${T(0, -8, 'Já deixou um recado atrasado?', 26, '#c9d2ff', 700)}${T(0, 34, 'Ainda dá tempo de mandar.', 26, '#fff', 800)}</g>`; return s; };
  SH.push({ id: 'S29', t0: A('J14'), t1: 99, kind: 'screen', draw: (t, lt) => card(lt) });
  const final = SH.filter(s => s.draw).sort((a, b) => a.t0 - b.t0); final.forEach((s, i) => { s.t1 = i + 1 < final.length ? final[i + 1].t0 : window.DUR + 0.05; }); G.STORYX = { SHOTS: final };
})(window);
