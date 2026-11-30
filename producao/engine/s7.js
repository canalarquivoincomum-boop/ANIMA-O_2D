// s7.js — TEASER "Luffy do Futuro" (22 s): câmera 3D cinematográfica, impacto, Gear 5, Marineford. Sem voz (legendas = roteiro).
(function (G) {
  const { clamp, lerp, E, f, rnd, NAVY } = G.L; const { drawChar, EXPR, POSE0 } = G.CH; const K = G.KIT, T = K.T, C3 = G.C3, MF3 = G.MF3, OP = G.OP; const SH = [];
  const st = o => Object.assign({}, POSE0, o);
  const shot = (id, t0, t1, fn) => SH.push({ id, t0, t1, kind: 'screen', draw: (t, lt) => fn(t, lt, t1 - t0) });
  const wrap = (c, items, o) => C3.render(c, items, o);
  const AK = { lean: 3, hR: [90, -150], gR: 'fist', hL: [-26, -96] }, LU = { lean: 3, hR: [90, -150], gR: 'grip', hL: [-30, -96] };
  const angry = Object.assign({}, EXPR.neutral, { mo: 0.55, mw: 15, mc: -0.7, browA: 18, browY: -3, lid: 0.12 });
  const grin5 = Object.assign({}, EXPR.smile, { mo: 1, mw: 26, mc: 0.9 });
  const aura = (c, X, Y, Z, t, sc = 1) => C3.sprite(c, X, Y, Z, (x, y, k) => OP.aura5(x, y, t, k / 150 * sc));
  const magmaAt = (c, X, Y, Z, t, sc = 1) => C3.sprite(c, X, Y, Z, (x, y, k) => OP.magma(x, y, t, k / 150 * sc));
  // S1: contra-plongée em Akainu levantando o punho de magma
  shot('S1', 0, 2.4, (t, lt, d) => { const c = C3.cam([{ t: 0, x: -1.5, y: 0.35, z: -4.0, yaw: 12, pitch: 14, roll: 5, fov: 52 }, { t: d, x: -0.55, y: 0.75, z: -2.5, yaw: 4, pitch: 18, roll: 0, fov: 48, e: 'io' }], lt, 0.3);
    const it = MF3.world(c, t); const u = E.io(clamp(lt / d));
    it.push(C3.char(c, 'akainu', -0.5, 0, { size: 1.15, flip: 1, t, pose: st({ lean: 2, hR: [lerp(30, 90, u), lerp(-110, -168, u)], gR: 'fist', hL: [-26, -96] }), expr: angry, look: [330, 420], turn: 0.3, rim: '#ff8a3a' }));
    it.push(magmaAt(c, -0.5 + lerp(0.2, 0.55, u), lerp(1.0, 1.62, u), -0.1, t, 1.3));
    it.push(C3.embers(c, t, 60, [-3, 3, 0, 5, -1, 6], 9));
    return wrap(c, it) + C3.grade('#ff6a2a', 0.18, 'overlay') + C3.vignette(0.65) + C3.flash(0) + `<rect width="576" height="1024" fill="#000" opacity="${f(1 - clamp(lt / 0.45))}"/>`; });
  // S2: o impacto — punhos se encontram em primeiríssimo plano
  shot('S2', 2.4, 3.7, (t, lt, d) => { const hit = 0.14; const c = C3.cam([{ t: 0, x: 0.1, y: 1.3, z: -3.9, yaw: 0, pitch: 2, roll: -3, fov: 50 }, { t: d, x: 0.05, y: 1.3, z: -3.0, yaw: 0, pitch: 2, roll: 2, fov: 48, e: 'out' }], lt, lt > hit ? 2.6 * Math.exp(-(lt - hit) * 3) : 0.1);
    const it = MF3.world(c, t, { crowd: false }); const a = lt < hit ? lerp(0.9, 0.5, lt / hit) : 0.5;
    it.push(C3.char(c, 'akainu', -a, 0, { size: 1.15, flip: 1, t, pose: st({ lean: 3, hR: [90, -168], gR: 'fist', hL: [-26, -96] }), expr: angry, look: [300, 420], turn: 0.25, rim: '#ff8a3a' }));
    it.push(C3.char(c, 'luffy5', a + 0.05, -0.2, { size: 1.12, flip: -1, t, pose: st({ lean: 3, hR: [90, -156], gR: 'grip', hL: [-30, -96] }), expr: grin5, look: [260, 420], turn: 0.2, rim: '#e8f4ff' }));
    it.push(magmaAt(c, 0, 1.45, -0.3, t, 1.6));
    const u = clamp((lt - hit) / 0.8); let fx = lt < hit ? '' : C3.rings(288, 470, u, '#fff', 3, 520) + C3.speedLines(288, 470, t, 46, '#fff', 0.6, 120 + 160 * u);
    return wrap(c, it) + fx + C3.grade('#ff8a3a', 0.12, 'overlay') + C3.vignette(0.55) + C3.flash(lt > hit && lt < hit + 0.09 ? 1 : (lt >= hit + 0.09 ? 0.45 * (1 - clamp((lt - hit - 0.09) / 0.45)) : 0)); });
  // S3: a revelação do Gear 5 — órbita em contra-plongée
  shot('S3', 3.7, 7.0, (t, lt, d) => { const u = E.io(clamp(lt / d)); const c = C3.cam([{ t: 0, x: -2.0, y: 0.15, z: -2.1, yaw: 44, pitch: 20, roll: -5, fov: 58 }, { t: d, x: 2.0, y: 0.25, z: -2.5, yaw: -36, pitch: 17, roll: 4, fov: 54, e: 'io' }], lt, 0.25);
    const it = MF3.world(c, t, { crowd: true }); it.push(aura(c, 0.4, 1.25, 0.4, t, 1.4)); it.push(C3.glow(c, 0.4, 1.4, 0.6, 3.2, '#ffffff', 0.35));
    it.push(C3.char(c, 'akainu', -2.8, 4.5, { size: 1.15, flip: 1, t, pose: st({ lean: -4, hL: [-30, -96], hR: [30, -96] }), expr: angry, look: [288, 500], turn: 0.3, rim: '#ff8a3a' }));
    it.push(C3.char(c, 'luffy5', 0.4, 0, { size: 1.08, flip: -1, t, pose: st({ lean: -2, hL: [-40, -104], hR: [44, -112], gL: 'fist', gR: 'fist' }), expr: grin5, look: [288, 500], turn: lerp(0.5, -0.3, u), rim: '#e8f4ff' }));
    const hits = [0.15, 0.7, 1.25, 1.8].map(x => clamp(1 - Math.abs(lt - x) / 0.22)).reduce((a, b) => Math.max(a, b), 0);
    return wrap(c, it) + C3.rings(288, 560, ((lt * 1.1) % 1), '#fff', 2, 600) + C3.grade('#7ac8ff', 0.1, 'overlay') + C3.vignette(0.5) + C3.flash(0.22 * hits); });
  // S4: Barba Branca reconhece o chapéu
  shot('S4', 7.0, 9.2, (t, lt, d) => { const c = C3.cam([{ t: 0, x: 0.5, y: 1.1, z: -6.8, yaw: -4, pitch: 3, roll: 3, fov: 50 }, { t: d, x: 0.15, y: 2.5, z: -3.6, yaw: -1, pitch: 2, roll: 0, fov: 46, e: 'io' }], lt, 0.12);
    const it = MF3.world(c, t, { crowd: false }); it.push(C3.char(c, 'barbaBranca', 0, 0, { size: 2.0, flip: 1, t, pose: st({ lean: 0 }), expr: Object.assign({}, EXPR.shock, { mo: 0.3, mw: 10 }), look: [288, 460], turn: -0.15, rim: '#ffd9a0' }));
    return wrap(c, it) + C3.grade('#ff9a4a', 0.16, 'overlay') + C3.vignette(0.6); });
  // S5: Garp reconhece a cicatriz
  shot('S5', 9.2, 11.2, (t, lt, d) => { const c = C3.cam([{ t: 0, x: -0.9, y: 1.3, z: -3.4, yaw: 14, pitch: 0, roll: -3, fov: 50 }, { t: d, x: -0.25, y: 1.5, z: -2.3, yaw: 5, pitch: -1, roll: 0, fov: 44, e: 'io' }], lt, 0.1);
    const it = MF3.world(c, t, { crowd: false }); const w = clamp((lt - 0.5) / 0.3);
    it.push(C3.char(c, 'garp', 0, 0, { size: 1.12, flip: 1, t, pose: st({ lean: 0 }), expr: Object.assign({}, EXPR.shock, { mo: lerp(0.1, 0.5, w), mw: 12 }), look: [288, 470], turn: -0.2, rim: '#ffd9a0' }));
    return wrap(c, it) + C3.grade('#ff9a4a', 0.14, 'overlay') + C3.vignette(0.6); });
  // S6: Ace acorrentado no palco, olhando para outra coisa
  shot('S6', 11.2, 13.4, (t, lt, d) => { const c = C3.cam([{ t: 0, x: 0.9, y: 9.9, z: 77.6, yaw: -14, pitch: 0, roll: -2, fov: 50 }, { t: d, x: 0.15, y: 9.9, z: 78.6, yaw: -2, pitch: 0, roll: 0, fov: 42, e: 'io' }], lt, 0.12);
    const it = MF3.world(c, t, { crowd: true }); const lk = lerp(120, 520, E.io(clamp((lt - 0.4) / 1.0)));
    it.push(C3.char(c, 'ace', 0, 81, { y: 9, size: 1.0, flip: 1, t, pose: st({ hipDrop: 36, hL: [-30, -80], hR: [30, -80] }), expr: Object.assign({}, EXPR.shock, { mo: 0.1 }), look: [lk, 520], turn: lerp(-0.4, 0.4, E.io(clamp((lt - 0.4) / 1.0))), rim: '#ffd9a0' }));
    return wrap(c, it) + C3.grade('#ff9a4a', 0.14, 'overlay') + C3.vignette(0.62); });
  // S7: os dois Luffys no mesmo quadro (jovem caído em primeiro plano, Gear 5 ao fundo), câmera baixa e lenta
  shot('S7', 13.4, 19.8, (t, lt, d) => { const u = clamp(lt / d); const c = C3.cam([{ t: 0, x: -2.5, y: 0.45, z: -1.8, yaw: 22, pitch: 6, roll: -6, fov: 52 }, { t: 3.2, x: -1.9, y: 0.6, z: -2.4, yaw: 20, pitch: 7, roll: -2, fov: 50, e: 'io' }, { t: d, x: -1.0, y: 0.7, z: -3.0, yaw: 14, pitch: 7, roll: 0, fov: 46, e: 'io' }], lt, 0.06);
    const it = MF3.world(c, t); it.push(aura(c, 1.1, 1.3, 5.4, t, 1.1));
    it.push(C3.char(c, 'luffy5', 1.1, 4.6, { size: 1.1, flip: -1, t, pose: st({ lean: -1, hL: [-34, -100], hR: [36, -100] }), expr: Object.assign({}, EXPR.smile, { mo: 0.4, mw: 16 }), look: [288, 460], turn: -0.2, rim: '#e8f4ff' }));
    it.push(C3.char(c, 'luffyJovem', -1.5, 0.6, { size: 1.05, flip: 1, t, pose: st({ hipDrop: 60, hL: [-46, -74], hR: [46, -74], lean: 5, gL: 'fist', gR: 'fist' }), expr: Object.assign({}, EXPR.worry, { mo: 0.05 }), look: [420, 500], turn: 0.35, rim: '#ffd9a0' }));
    return wrap(c, it) + C3.grade('#ff9a4a', 0.12, 'overlay') + C3.vignette(0.62); });
  // S8: cartão de título
  shot('S8', 19.8, 22.7, (t, lt, d) => { const k = E.spring2(clamp(lt / 0.8)), a = E.out(clamp(lt / 0.5)); let s = `<defs><radialGradient id="ttl" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stop-color="#7a2f66"/><stop offset="1" stop-color="#0a0818"/></radialGradient></defs><rect width="576" height="1024" fill="url(#ttl)"/>`;
    const c = C3.cam([{ t: 0, x: 0, y: 3, z: -10, yaw: 0, pitch: 0, roll: 0, fov: 60 }], lt, 0); s += C3.render(c, [C3.embers(c, t, 90, [-9, 9, 0, 14, 0, 14], 4)]);
    s += `<g transform="translate(288,${f(430 + (1 - k) * 40)}) scale(${f(0.8 + 0.2 * k)})" opacity="${f(a)}"><text text-anchor="middle" y="-40" font-family="Inter" font-weight="800" font-size="62" fill="#fff" stroke="#1a1030" stroke-width="12" paint-order="stroke" letter-spacing="2">LUFFY</text><text text-anchor="middle" y="40" font-family="Inter" font-weight="800" font-size="62" fill="#ffd166" stroke="#1a1030" stroke-width="12" paint-order="stroke" letter-spacing="2">DO FUTURO</text></g>`;
    s += `<g opacity="${f(E.out(clamp((lt - 0.9) / 0.6)))}">${T(288, 560, 'uma realidade alternativa de One Piece', 24, '#ffd9a0', 700)}${T(288, 600, 'fanfic animada', 18, '#c9b6e8', 600)}</g>`;
    return s + C3.vignette(0.5) + C3.flash(0.9 * (1 - clamp(lt / 0.35))); });
  G.STORYX = { SHOTS: SH };
})(window);
