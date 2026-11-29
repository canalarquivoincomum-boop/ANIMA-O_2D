// s4.js — Número Errado, episódio 2: "O Chá de Domingo" (~72 s). Um áudio em código chega ao número errado; Davi escolhe ficar.
// Melhorias aplicadas (retrospectiva do ep.1): planos de leitura quebrados com rosto/detalhe, mão que toca a tela, mais atuação e cortes com função.
(function (G) {
  const { clamp, lerp, E, f, noise1, rnd, NAVY, shade } = G.L; const { drawChar, EXPR, POSE, POSE0 } = G.CH; const K = G.KIT, UI = G.UI3, NE = G.NE, V = G.V3, { R, C } = G.SETS, T = K.T;
  const PH = window.PH, A = id => PH[id][0] - 0.06, B = id => PH[id][1], W_ = window.WORDS; const SH = []; const ex = V.ex;
  const scr = (id, t0, t1, draw) => SH.push({ id, t0, t1, kind: 'screen', draw });
  const wA = (id, k) => K.wordAt(id, k);
  const phone = (t, content, o = {}) => UI.phone(288, o.cy || 392, o.k || 1.18, content, { t, shake: o.shake || 0 });
  const bg = t => UI.bokeh(t * 2);
  const spoken = (id, t, from = 0) => W_.filter(w => w.id === id).slice(from).filter(w => w.ini <= t + 0.02).map(w => w.w);
  const wrap = (words, n) => { const out = []; let cur = ''; words.forEach(w => { if ((cur + ' ' + w).trim().length > n) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; }); if (cur.trim()) out.push(cur.trim()); return out; };
  const D = (id, t0, t1, fn) => scr(id, t0, t1, (t, lt) => fn(t, lt, t1 - t0));
  const buzz = (lt, a = 0.2) => lt > a && lt < a + 0.8 ? 5 * Math.exp(-(lt - a) * 2.2) : 0;
  const davi = (t, lt, o) => NE.bedroom(t, lt, Object.assign({ cast: 'davi', glow: 0.9 }, o));
  // ----- cozinha da Carol (memória do áudio): noite limpa na janela, casaco de homem na cadeira -----
  const carolKitchen = (t, lt, o = {}) => {
    let s = NE.kitchen(t, lt, { part: 'back', dawn: 0, h: 2, m: 12 });
    s += R(392, 132, 146, 206, '#0b1030') + [...Array(9)].map((_, i) => `<circle cx="${f(400 + rnd(i * 3.1) * 130)}" cy="${f(140 + rnd(i * 5.7) * 190)}" r="1.6" fill="#fff" opacity=".8"/>`).join('') + `<path d="M465,132 V338 M392,235 H538" stroke="#6a4a2a" stroke-width="6"/>`;
    s += `<g transform="translate(130,660)"><rect x="-44" y="-130" width="10" height="190" fill="#7a5a3a" stroke="${NAVY}" stroke-width="3"/><rect x="34" y="-130" width="10" height="190" fill="#7a5a3a" stroke="${NAVY}" stroke-width="3"/><rect x="-44" y="-130" width="88" height="14" fill="#8d6a42" stroke="${NAVY}" stroke-width="3"/><rect x="-50" y="-20" width="100" height="16" rx="4" fill="#8d6a42" stroke="${NAVY}" stroke-width="3.5"/><path d="M-40,-124 Q-52,-40 -34,34 L40,30 Q56,-50 36,-124Z" fill="#4a4f66" stroke="${NAVY}" stroke-width="4"/><path d="M-20,-110 Q-14,-60 -22,-10 M12,-110 Q20,-60 14,-14" stroke="#363a4e" stroke-width="3" fill="none"/></g>`;
    const mo = K.mouth(t, ['C1']) || { mo: 0.04, mw: 11, mc: 0.9 };
    const smile = Object.assign({}, EXPR.smile, { browY: -6, browA: 14, mc: 0.7, mw: 17, mo: 0.38 }, o.tense ? { mo: 0.42, mw: 17, mc: 0.25 } : mo);
    s += drawChar({ cast: 'carol', x: 380, y: 800, s: 1.9, flip: 1, t, ph: 1.7, pose: Object.assign({}, POSE0, POSE.sit, { hipDrop: 30, hL: [-14, -98], hR: [18, -98], gL: 'fist', gR: 'fist' }), expr: smile, look: [288, 600], turn: -0.05, light: { ox: 1, oy: -0.6, rim: '#ffd9a0' },
      propsFn: J => `<g transform="translate(${f((J.hL[0] + J.hR[0]) / 2 + 2)},${f(J.hL[1] - 10)})"><path d="M-22,-4 L22,-4 L16,34 L-16,34Z" fill="#fff" stroke="${NAVY}" stroke-width="3"/><path d="M22,6 q18,2 14,16 q-4,10 -18,8" fill="none" stroke="${NAVY}" stroke-width="3.4"/><ellipse cx="0" cy="-4" rx="22" ry="6" fill="#c9733a" stroke="${NAVY}" stroke-width="3"/>${[0, 1, 2].map(i => `<path d="M${-8 + i * 8},-12 q-6,-14 0,-26" stroke="#fff" stroke-width="3" fill="none" opacity="${f(0.5 - 0.1 * i)}" stroke-linecap="round" transform="translate(0,${f(-((t * 14 + i * 9) % 22))})"/>`).join('')}</g>` }).svg;
    s += NE.kitchen(t, lt, { part: 'front', cake: 'none', tableY: 700 }); return s; };
  // ===== HOOK: 02:14 =====
  D('S01', 0, 1.2, (t, lt) => { const fl = lt < 0.12 ? 0 : lt < 0.2 ? 0.2 : 1; return K.pz(R(0, 0, 576, 1024, '#04050e') + `<g opacity="${f(fl)}"><rect x="108" y="372" width="360" height="180" rx="24" fill="#10040a" stroke="#3a0f1a" stroke-width="6"/><text x="288" y="502" text-anchor="middle" font-family="Inter" font-weight="800" font-size="150" fill="#ff3b3b" style="filter:drop-shadow(0 0 18px #ff3b3b)">02:14</text><circle cx="288" cy="462" r="260" fill="#ff3b3b" opacity=".08"/></g><g opacity="${f(lt > 0.7 ? 0.5 + 0.5 * Math.sin(lt * 40) : 0)}"><rect x="0" y="800" width="576" height="224" fill="#37d0ff" opacity=".12"/></g>`, lt, 1.2, 1.0, 1.12, 288, 460); });
  D('S02', 1.2, 2.3, (t, lt) => K.pz(bg(t) + phone(t, NE.lock(lt, { at: 0.08, time: '02:14', date: 'domingo', what: '🎤 Áudio (0:41)', prev: '“Oi, Má! É a Carol…”', who: 'Desconhecido' }), { shake: buzz(lt, 0.08) }), lt, 1.1, 1.0, 1.1, 288, 400));
  D('S03', 2.3, A('D02'), (t, lt, d) => K.pz(davi(t, lt, { alarm: '02:14', pose: { hL: [-18, -96], hR: [18, -96] }, expr: ex([{ t: 0, v: 'resigned' }, { t: 0.7, v: 'curious', d: 0.25 }])(lt), look: [310, 560], glow: E.io(clamp(lt / 0.3)) }), lt, d, 1.0, 1.14, 80, 600));
  // ===== D02: abre o áudio =====
  D('S04', A('D02'), A('D02') + 1.5, (t, lt) => { const press = E.io(clamp((lt - 0.55) / 0.2)) * (1 - E.io(clamp((lt - 0.78) / 0.15))); const pl = lt > 0.72;
    const body = NE.sunChip(100, 'DOMINGO') + NE.aud(14, 150, { played: pl, playing: pl, dur: '0:41', time: '02:14', seed: 5, prog: pl ? clamp((lt - 0.72) * 0.2) : 0 });
    return K.pz(bg(t) + phone(t, NE.chat({ body })) + NE.tap(108, 178, { cast: 'davi', press, ripple: lt > 0.7 && lt < 1.1 ? (lt - 0.7) / 0.4 : 0, ang: -64 }), lt, 1.5, 1.0, 1.12, 150, 300); });
  D('S05', A('D02') + 1.5, A('C1'), (t, lt, d) => { const k = E.spring2(clamp(lt / 0.5)); return K.pz(bg(t) + `<rect width="576" height="1024" fill="#0c1030" opacity=".4"/><g transform="translate(288,${f(470 + (1 - k) * 30)}) scale(${f(0.9 + 0.5 * k)})" opacity="${f(k)}"><path d="M-70,-10 L70,-10 L52,86 L-52,86Z" fill="#fff" stroke="${NAVY}" stroke-width="6"/><path d="M70,8 q44,4 36,38 q-10,26 -44,22" fill="none" stroke="${NAVY}" stroke-width="8"/><ellipse cx="0" cy="-10" rx="70" ry="18" fill="#c9733a" stroke="${NAVY}" stroke-width="6"/>${[0, 1, 2].map(i => `<path d="M${-24 + i * 24},-34 q-14,-34 0,-66" stroke="#fff" stroke-width="8" fill="none" opacity="${f(0.55 - 0.12 * i)}" stroke-linecap="round" transform="translate(0,${f(-((t * 30 + i * 14) % 40))})"/>`).join('')}</g>`, lt, d, 1.0, 1.1, 288, 500); });
  // ===== C1: a Carol sorri (memória) =====
  D('S06', A('C1'), A('C1') + 2.9, (t, lt, d) => K.pz(carolKitchen(t, lt, {}), lt, d, 1.0, 1.1, 330, 560));
  D('S07', A('C1') + 2.9, A('C1') + 4.9, (t, lt, d) => { const words = spoken('C1', t, 5); const lines = wrap(words, 24); const body = NE.sunChip(100, 'DOMINGO') + NE.aud(14, 120, { played: true, playing: true, dur: '0:41', time: '02:14', seed: 5, prog: 0.3 }) + (lines.length ? `<text x="14" y="200" font-family="Inter" font-weight="700" font-size="10" fill="#8d99e6">TRANSCRIÇÃO</text>${NE.text(14, 208, lines, { w: 250 })}` : '');
    return K.pz(bg(t) + phone(t, NE.chat({ body })), lt, d, 1.0, 1.16, 150, 260); });
  D('S08', A('C1') + 4.9, A('D03'), (t, lt, d) => K.pz(carolKitchen(t, lt, { tense: lt > 0.5 }), lt, d, 1.2, 1.7, 380, 500));
  // ===== D03: a janela, céu limpo =====
  D('S09', A('D03'), A('D03') + 0.9, (t, lt, d) => K.pz(davi(t, lt, { alarm: '02:15', pose: { hL: [-18, -96], hR: [18, -96] }, expr: ex([{ t: 0, v: 'curious' }])(lt), look: [20, 380], turn: -0.5, glow: 0.8 }), lt, d, 1.1, 1.2, 80, 600));
  D('S10', A('D03') + 0.9, A('D04'), (t, lt, d) => { const c = E.io(clamp(lt / d)); return K.ptr(288, lerp(700, 330, c), lerp(1.0, 1.2, c), NE.windowView(t, lt, {})) + `<rect width="576" height="1024" fill="#05061a" opacity=".12"/>`; });
  // ===== D04: o sorriso de dentes apertados =====
  D('S11', A('D04'), A('D04') + 1.7, (t, lt, d) => K.pz(carolKitchen(t, lt, { tense: true }), lt, d, 1.6, 2.5, 288, 478));
  D('S12', A('D04') + 1.7, A('D05'), (t, lt, d) => { let s = carolKitchen(t, lt, { tense: true }); const g = E.io(clamp(lt / 0.5)); s += `<g transform="translate(350,640)" opacity="${f(g)}"><ellipse cx="0" cy="0" rx="46" ry="20" fill="none" stroke="#fff" stroke-width="6" opacity=".0"/></g>`; return K.pz(s, lt, d, 1.8, 2.3, 330, 640); });
  // ===== D05: ele digita =====
  D('S13', A('D05'), A('D05') + 1.5, (t, lt, d) => { const full = 'Acho que você errou o número.', t0 = wA('D05', 1), t1 = wA('D05', 6) + 0.45, n = Math.floor(full.length * clamp((t - t0) / (t1 - t0))), sent = t > t1 + 0.2;
    const body = NE.aud(14, 90, { played: true, seed: 5, dur: '0:41', time: '02:14' }) + (sent ? NE.text(64, 160, ['Acho que você errou o número.'], { side: 'R', w: 222, read: false }) : '');
    const tp = (t - t0) * 9; return K.pz(bg(t) + phone(t, NE.chat({ body, input: sent ? '' : full.slice(0, n) })) + (!sent ? NE.tap(86 + (n % 7) * 18, 560, { cast: 'davi', press: Math.abs(Math.sin(tp)) > 0.7 ? 1 : 0, ang: -60 }) : ''), lt, d, 1.0, 1.1, 150, 350); });
  D('S14', A('D05') + 1.5, A('D06'), (t, lt, d) => K.pz(davi(t, lt, { alarm: '02:15', pose: { hL: [-18, -96], hR: [18, -96] }, expr: ex([{ t: 0, v: 'focus' }, { t: 0.35, v: 'worry', d: 0.3 }])(lt), look: [310, 560], glow: 0.9 }), lt, d, 1.05, 1.18, 80, 580));
  // ===== D06: visto, sem resposta (o tempo passa) =====
  D('S15', A('D06'), A('D06') + 1.2, (t, lt, d) => { const read = lt > 0.3; const body = NE.aud(14, 90, { played: true, seed: 5, dur: '0:41', time: '02:14' }) + NE.text(64, 160, ['Acho que você errou o número.'], { side: 'R', w: 222, read }) + `<g transform="translate(150,260)" opacity="${f(read ? 1 : 0)}">${T(0, 0, 'visto às 02:16', 12, '#37d0ff', 700, 'middle')}</g>`;
    return K.pz(bg(t) + phone(t, NE.chat({ body, sub: 'online' })), lt, d, 1.0, 1.14, 150, 320); });
  D('S16', A('D06') + 1.2, A('C2'), (t, lt, d) => { const m = 16 + Math.floor(lt / d * 2.5); return K.pz(davi(t, lt, { alarm: '02:' + String(m).padStart(2, '0'), pose: { hL: [-18, -96], hR: [18, -96] }, expr: ex([{ t: 0, v: 'worry' }, { t: 1.2, v: 'sad', d: 0.8 }])(lt), look: [310, 560], glow: 0.85 }), lt, d, 1.0, 1.15, 80, 560); });
  // ===== C2: o áudio em sussurro =====
  D('S17', A('C2'), A('C2') + 1.2, (t, lt, d) => K.pz(bg(t) + phone(t, NE.lock(lt, { at: 0.08, time: '02:19', date: 'domingo', what: '🎤 Áudio (0:19)', prev: '“Má… se for você, a palavra é…”', who: 'Desconhecido' }), { shake: buzz(lt, 0.08) }), lt, d, 1.0, 1.1, 288, 400));
  D('S18', A('C2') + 1.2, A('C2') + 5.8, (t, lt, d) => { const g = clamp((t - wA('C2', 8)) / 0.5), g2 = clamp((t - wA('C2', 14)) / 0.5); const z = E.io(clamp(lt / d));
    let s = K.ptr(lerp(288, 140, z), lerp(620, 520, z), lerp(1.0, 2.1, z), NE.windowView(t, lt, {}));
    s += `<g transform="translate(288,${f(150 - (1 - g) * 14)})" opacity="${f(g)}"><rect x="-210" y="-34" width="420" height="68" rx="34" fill="#10142e" stroke="#ffd166" stroke-width="4"/>${T(0, 12, 'Rua dos Jacarandás, 82', 30, '#ffd166', 800)}</g><g transform="translate(288,${f(228 - (1 - g2) * 14)})" opacity="${f(g2)}"><rect x="-96" y="-28" width="192" height="56" rx="28" fill="#10142e" stroke="#ffd166" stroke-width="4"/>${T(0, 10, 'apartamento 3', 25, '#ffd166', 800)}</g>`; return s; });
  D('S19', A('C2') + 5.8, A('D07'), (t, lt, d) => { const words = spoken('C2', t, 0); const lines = wrap(words, 24).slice(-5); const hot = 1;
    const body = NE.aud(14, 100, { played: true, playing: true, dur: '0:19', time: '02:19', seed: 9, prog: 0.8 }) + (lines.length ? `<text x="14" y="176" font-family="Inter" font-weight="700" font-size="10" fill="#8d99e6">TRANSCRIÇÃO</text>${NE.text(14, 184, lines, { w: 262 })}` : '') + `<g opacity="${f(hot)}" transform="translate(150,420)"><rect x="-140" y="-26" width="280" height="52" rx="26" fill="#10142e" stroke="#ff7a59" stroke-width="4"/>${T(0, 9, 'palavra: guarda-chuva', 21, '#ff9a7d', 800)}</g>`;
    return K.pz(bg(t) + phone(t, NE.chat({ body })), lt, d, 1.0, 1.16, 150, 300); });
  // ===== D07: "Era eu." =====
  D('S20', A('D07'), A('D08'), (t, lt, d) => K.pz(davi(t, lt, { alarm: '', pose: { hL: [-18, -96], hR: [18, -96] }, expr: ex([{ t: 0, v: 'worry' }, { t: 0.55, v: 'shock', d: 0.12, e: 'spring' }, { t: 1.0, v: 'realize', d: 0.3 }])(lt), look: [310, 560], glow: 1 }), lt, d, 1.1, 1.7, 330, 520));
  // ===== D08: dormir ou ligar =====
  D('S21', A('D08'), A('D09'), (t, lt, d) => { const a = clamp((t - wA('D08', 7) + 0.1) / 0.3); let s = bg(t) + `<rect width="576" height="1024" fill="#0c1030" opacity=".5"/>`;
    s += `<g transform="translate(150,520)" opacity="${f(1 - 0.65 * a)}"><rect x="-120" y="-190" width="240" height="380" rx="36" fill="#1b2150" stroke="${a > 0.5 ? '#2c3466' : '#9aa6e8'}" stroke-width="4"/><circle cx="0" cy="-60" r="60" fill="#f6f1d4" opacity=".9"/><circle cx="26" cy="-72" r="54" fill="#1b2150"/>${T(0, 100, 'dormir', 38, '#c9d2ff', 800)}${T(0, 144, 'e fingir engano', 18, '#8d99e6', 700)}</g>`;
    s += `<g transform="translate(426,520) scale(${f(1 + 0.06 * a)})"><rect x="-120" y="-190" width="240" height="380" rx="36" fill="${a > 0.5 ? '#1c3a2f' : '#1b2150'}" stroke="${a > 0.5 ? '#5af0a0' : '#2c3466'}" stroke-width="${a > 0.5 ? 6 : 4}"/><path d="M-26,-70 q16,-26 36,-8 l-8,20 q10,16 28,24 l18,-8 q18,18 -12,36 q-60,-4 -84,-52z" fill="${a > 0.5 ? '#5af0a0' : '#8d99e6'}" transform="translate(-4,-4) scale(1.1)"/>${T(0, 100, 'ligar', 38, a > 0.5 ? '#5af0a0' : '#c9d2ff', 800)}${T(0, 144, '190', 22, a > 0.5 ? '#5af0a0' : '#8d99e6', 800)}</g>`;
    return K.pz(s, lt, d, 1.0, 1.06, 288, 520); });
  // ===== D09: a ligação =====
  D('S22', A('D09'), A('D09') + 2.0, (t, lt, d) => K.pz(bg(t) + phone(t, NE.call(lt, { connectAt: 1.1 }), { shake: lt < 1.1 ? 1 : 0 }), lt, d, 1.0, 1.12, 288, 380));
  D('S23', A('D09') + 2.0, A('D10'), (t, lt, d) => { const t0 = t; const chip = (y, txt, at) => { const k = E.spring2(clamp((t0 - at + 0.05) / 0.35)); return `<g transform="translate(288,${f(y + (1 - k) * 24)}) scale(${f(0.8 + 0.2 * k)})" opacity="${f(k)}"><rect x="-224" y="-32" width="448" height="64" rx="32" fill="#10142e" stroke="#5af0a0" stroke-width="4"/>${T(0, 11, txt, 27, '#fff', 800)}</g>`; };
    let s = bg(t) + `<rect width="576" height="1024" fill="#0c1030" opacity=".5"/>` + `<g transform="translate(288,160)">${T(0, 0, 'em chamada · 190', 26, '#5af0a0', 800)}</g>` + chip(300, 'Rua dos Jacarandás, 82', wA('D09', 4)) + chip(400, 'apartamento 3', wA('D09', 6)) + chip(500, 'palavra: guarda-chuva', wA('D09', 9));
    return K.pz(s, lt, d, 1.0, 1.08, 288, 420); });
  // ===== D10: "Eu fico." =====
  D('S24', A('D10'), A('D10') + 2.3, (t, lt, d) => { const full = 'Eu estou aqui. Não precisa responder. Eu fico.', t0 = wA('D10', 4), t1 = wA('D10', 9) + 0.5, n = Math.floor(full.length * clamp((t - t0) / (t1 - t0))), sent = t > t1 + 0.2;
    const body = NE.aud(14, 90, { played: true, seed: 9, dur: '0:19', time: '02:19' }) + NE.text(64, 160, ['Acho que você errou o número.'], { side: 'R', w: 222, read: true }) + (sent ? NE.text(34, 220, ['Eu estou aqui.', 'Não precisa responder. Eu fico.'], { side: 'R', w: 252, read: true }) : '');
    return K.pz(bg(t) + phone(t, NE.chat({ body, input: sent ? '' : full.slice(0, n), sub: 'online' }), { cy: 380 }) + (!sent ? NE.tap(86 + (n % 7) * 18, 560, { cast: 'davi', press: Math.abs(Math.sin((t - t0) * 9)) > 0.7 ? 1 : 0, ang: -60 }) : ''), lt, d, 1.0, 1.1, 150, 350); });
  D('S25', A('D10') + 2.3, A('D11'), (t, lt, d) => K.pz(davi(t, lt, { alarm: '02:34', pose: { hL: [-18, -96], hR: [18, -96] }, expr: ex([{ t: 0, v: 'sad' }, { t: 0.8, v: 'warm', d: 0.6 }, { t: 1.6, v: 'focus', d: 0.5 }])(lt), look: [310, 560], glow: 0.85 }), lt, d, 1.1, 1.3, 80, 560));
  // ===== D11: ficar até as cinco (o tempo passa; a noite vira dia) =====
  D('S26', A('D11'), A('D12'), (t, lt, d) => { const u = E.io(clamp(lt / d)), mins = Math.floor(lerp(2 * 60 + 40, 5 * 60, u)), hh = Math.floor(mins / 60), mm = mins % 60;
    let s = davi(t, lt, { alarm: `0${hh}:${String(mm).padStart(2, '0')}`, pose: { hL: [-18, -96], hR: [18, -96] }, expr: ex([{ t: 0, v: 'focus' }, { t: 1.2, v: 'resigned', d: 0.8 }])(lt), look: [310, 560], glow: 0.8 - 0.3 * u, tint: u, warm: u > 0.5 });
    s += `<g transform="translate(288,170)"><rect x="-130" y="-46" width="260" height="92" rx="46" fill="#10142e" stroke="#37d0ff" stroke-width="5" opacity=".92"/>${T(0, 22, `0${hh}:${String(mm).padStart(2, '0')}`, 62, '#37d0ff', 800)}</g>`; return K.pz(s, lt, d, 1.0, 1.1, 80, 520); });
  // ===== D12: sete e dois =====
  D('S27', A('D12'), A('C3'), (t, lt, d) => { const press = lt > 1.0 ? E.io(clamp((lt - 1.0) / 0.2)) * (1 - E.io(clamp((lt - 1.2) / 0.2))) : 0; return K.pz(bg(t) + phone(t, NE.lock(lt, { at: 0.1, time: '07:02', date: 'domingo', warm: true, what: '🎤 Áudio (0:14)', prev: '“Oi… é a Carol. Eu estou…”', who: 'Carol' }), { shake: buzz(lt, 0.1) }) + (lt > 0.9 ? NE.tap(150, 540, { cast: 'davi', press, ang: -64, ripple: lt > 1.1 ? clamp((lt - 1.1) / 0.4) : 0 }) : ''), lt, d, 1.0, 1.1, 288, 420); });
  // ===== C3: ela está na casa da irmã =====
  const sofa = (t, lt, o = {}) => { const mo = K.mouth(t, ['C3']) || { mo: 0.05, mw: 11, mc: 0.6 };
    let s = NE.sofaRoom(t, lt, { noSofa: true });
    s += `<path d="M20,700 Q20,560 80,560 L496,560 Q556,560 556,700 L556,880 L20,880Z" fill="#c46d4f" stroke="${NAVY}" stroke-width="5"/>`;
    s += drawChar({ cast: 'marcia', x: 170, y: 880, s: 1.7, flip: 1, t, ph: 2.2, pose: Object.assign({}, POSE0, POSE.sit, { hipDrop: 30, hR: [34, -84] }), expr: Object.assign({}, EXPR.warm, { blush: 0.7 }), look: [330, 640], turn: 0.3, light: { ox: 1, oy: -0.7, rim: '#ffd9a0' } }).svg;
    s += drawChar({ cast: 'carol', x: 350, y: 880, s: 1.8, flip: 1, t, ph: 1.7, pose: Object.assign({}, POSE0, POSE.sit, { hipDrop: 30, hL: [-12, -90], hR: [24, -90] }), expr: Object.assign({}, EXPR.sad, { blush: 0.7, lid: 0.3, mc: 0.5 }, mo, { browA: 12 }), look: [340, 640], turn: -0.1, light: { ox: 1, oy: -0.7, rim: '#ffd9a0' }, propsFn: J => `<g transform="translate(${f(J.hR[0] + 4)},${f(J.hR[1] - 14)}) rotate(-14)">${K.phoneProp('#37d0ff')}</g>` }).svg;
    s += NE.sofaFront(); return s; };
  D('S28', A('C3'), A('C3') + 3.0, (t, lt, d) => K.pz(sofa(t, lt, {}), lt, d, 1.0, 1.22, 290, 700));
  D('S29', A('C3') + 3.0, A('D13'), (t, lt, d) => K.pz(davi(t, lt, { alarm: '', warm: true, tint: 1, pose: { hL: [-18, -96], hR: [18, -96] }, expr: ex([{ t: 0, v: 'worry' }, { t: 0.5, v: 'sad', d: 0.5 }, { t: 1.3, v: 'warm', d: 0.5 }])(lt), look: [310, 560], glow: 0.7 }) + `<g transform="translate(${f(318)},${f(470 + 50 * clamp((lt - 0.8) / 1.0))})" opacity="${f(lt > 0.8 ? 0.9 : 0)}"><path d="M0,-9 q8,11 0,19 q-8,-8 0,-19z" fill="#bfe3ff" stroke="#6aa0c8" stroke-width="2"/></g>`, lt, d, 1.2, 1.55, 330, 540));
  // ===== D13: nem o sobrenome =====
  D('S30', A('D13'), A('D14'), (t, lt, d) => { const body = NE.text(14, 100, ['Oi… é a Carol.', 'Eu estou na casa da minha irmã.', 'Eu não sei o seu nome.', 'Obrigada por ficar.'], { w: 262 }) + NE.text(60, 230, ['Eu fico sempre que precisar.'], { side: 'R', w: 226, read: true });
    return K.pz(bg(t) + phone(t, NE.chat({ body, name: 'Carol', initial: 'C', avatar: '#d9a6a0', sub: 'online agora' }), { cy: 380 }), lt, d, 1.0, 1.1, 150, 300); });
  // ===== D14 / cartão final =====
  const card = (lt) => { const k = E.spring2(clamp(lt / 0.6)); let s = R(0, 0, 576, 1024, '#070a26') + `<defs><radialGradient id="cg4" cx="0.5" cy="0.4" r="0.6"><stop offset="0" stop-color="#3a2a7a" stop-opacity=".7"/><stop offset="1" stop-color="#070a26" stop-opacity="0"/></radialGradient></defs><rect width="576" height="1024" fill="url(#cg4)"/>`;
    s += `<g transform="translate(288,${f(300 + (1 - k) * 30)}) scale(${f(0.85 + 0.15 * k)})" opacity="${f(k)}">${T(0, -10, 'Número errado.', 66, '#fff', 800)}${T(0, 66, 'Hora certa.', 66, '#ffd166', 800)}</g>`;
    const k2 = E.out(clamp((lt - 0.6) / 0.5)); s += `<g opacity="${f(k2)}" transform="translate(288,520)"><rect x="-250" y="-70" width="500" height="200" rx="28" fill="#10142e" stroke="#5af0a0" stroke-width="4"/>${T(0, -20, 'Violência doméstica?', 28, '#c9d2ff', 700)}${T(0, 38, 'Ligue 180', 54, '#5af0a0', 800)}${T(0, 92, 'Perigo agora: 190', 28, '#fff', 800)}</g>`;
    const k3 = E.out(clamp((lt - 1.1) / 0.5)); s += `<g opacity="${f(k3)}">${T(288, 760, 'Número errado: 2', 28, '#37d0ff', 800)}${T(288, 796, 'história fictícia', 15, '#8d99e6', 600)}</g>`; return s; };
  SH.push({ id: 'S31', t0: A('D14'), t1: 99, kind: 'screen', draw: (t, lt) => card(lt) });
  const final = SH.filter(s => s.draw).sort((a, b) => a.t0 - b.t0); final.forEach((s, i) => { s.t1 = i + 1 < final.length ? final[i + 1].t0 : window.DUR + 0.05; }); G.STORYX = { SHOTS: final };
})(window);
