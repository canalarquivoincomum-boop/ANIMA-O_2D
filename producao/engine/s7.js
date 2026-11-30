// s7.js — TEASER v2 "Luffy do Futuro" (29 s): gancho com a risada do Luffy, câmera 3D, atuação por chaves, Gear 5 sem chapéu, impacto e título.
(function (G) {
  const { clamp, lerp, E, f, rnd, NAVY } = G.L; const { drawChar, EXPR, POSE0 } = G.CH; const K = G.KIT, T = K.T, C3 = G.C3, MF3 = G.MF3, OP = G.OP, A = G.ACT; const SH = [];
  const shot = (id, t0, t1, fn) => SH.push({ id, t0, t1, kind: 'screen', draw: (t, lt) => fn(t, lt, t1 - t0) });
  const aura = (c, X, Y, Z, t, sc = 1) => C3.sprite(c, X, Y, Z, (x, y, k) => OP.aura5(x, y, t, k / 150 * sc));
  const magmaAt = (c, X, Y, Z, t, sc = 1) => C3.sprite(c, X, Y, Z, (x, y, k) => OP.magma(x, y, t, k / 150 * sc));
  const LAUGH_T0 = 3.1, env = t => { const i = Math.floor((t - LAUGH_T0) * 30); return (i >= 0 && i < window.LAUGH.length) ? window.LAUGH[i] : 0; };
  const fadeIn = (lt, d = 0.5) => `<rect width="576" height="1024" fill="#000" opacity="${f(1 - clamp(lt / d))}"/>`;
  const sparkle = (t, n, seed = 1) => { let s = ''; for (let i = 0; i < n; i++) { const x = rnd(i * 3.1 + seed) * 576, y = rnd(i * 5.7 + seed) * 900, u = (t * 1.3 + rnd(i + seed)) % 1, r = 3 + rnd(i * 2.3) * 5; s += `<path d="M${f(x)},${f(y - r * 2)} L${f(x + r * 0.5)},${f(y)} L${f(x)},${f(y + r * 2)} L${f(x - r * 0.5)},${f(y)}Z" fill="#fff6d0" opacity="${f(Math.sin(u * Math.PI) * 0.8)}"/>`; } return s; };
  const L0 = (o) => Object.assign({}, POSE0, o);
  // ===== H1 — contra-plongée por trás: Luffy parado no campo de batalha, vento e brasas =====
  shot('H1', 0, 2.2, (t, lt, d) => { const c = C3.cam([{ t: 0, x: 0.55, y: 0.45, z: -4.6, yaw: -4, pitch: 9, roll: 3, fov: 52 }, { t: d, x: 0.1, y: 0.85, z: -3.0, yaw: -1, pitch: 12, roll: 0, fov: 48, e: 'io' }], lt, 0.1);
    const it = MF3.world(c, t, { crowd: true }); const sway = Math.sin(t * 1.6) * 1.2;
    it.push(C3.char(c, 'luffyBack', 0, 0, { size: 1.05, flip: 1, t, raw: { back: true }, pose: L0({ lean: sway, hL: [-36, -92], hR: [36, -92] }), expr: EXPR.determined, rim: '#ffb066' }));
    it.push(C3.glow(c, 0, 1.2, 14, 10, '#ffb066', 0.22));
    return C3.render(c, it) + C3.grade('#ff6a2a', 0.16, 'overlay') + C3.vignette(0.7) + fadeIn(lt, 0.9); });
  // ===== H2 — ele "vira": corte seco para o rosto, olhos fechados, sorriso crescendo =====
  shot('H2', 2.2, 3.1, (t, lt, d) => { const c = C3.cam([{ t: 0, x: -0.7, y: 1.45, z: -2.5, yaw: 14, pitch: 0, roll: -4, fov: 44 }, { t: d, x: -0.25, y: 1.5, z: -2.05, yaw: 6, pitch: 0, roll: 0, fov: 42, e: 'io' }], lt, 0.05);
    const it = MF3.world(c, t, { crowd: false }); const u = clamp(lt / d);
    it.push(C3.char(c, 'luffy', 0, 0, { size: 1.05, flip: 1, t, pose: L0({ lean: -1, headTilt: lerp(0, -3, u), hL: [-36, -92], hR: [36, -92] }), expr: A.ex([{ t: 0, v: Object.assign({}, EXPR.determined, { lid: 0.62 }) }, { t: 0.55, v: EXPR.smug, d: 0.3 }], lt), look: [288, 520], turn: 0.1, rim: '#ffb066' }));
    return C3.render(c, it) + C3.grade('#ff6a2a', 0.14, 'overlay') + C3.vignette(0.72) + C3.flash(lt < 0.08 ? 0.3 * (1 - lt / 0.08) : 0); });
  // ===== H3 — A RISADA: "Shishishishi!" (boca sincronizada com o áudio, ombros balançando, mãos na cintura) =====
  shot('H3', 3.1, 5.9, (t, lt, d) => { const e = env(t), e2 = clamp(e * 2.1), bounce = Math.sin((t - LAUGH_T0) * 24) * e2;
    const c = C3.cam([{ t: 0, x: -0.2, y: 1.52, z: -1.95, yaw: 4, pitch: 0, roll: 3, fov: 42 }, { t: 1.2, x: 0.1, y: 1.5, z: -1.75, yaw: -1, pitch: -1, roll: -2, fov: 40, e: 'io' }, { t: d, x: 0.05, y: 1.48, z: -1.55, yaw: 0, pitch: 0, roll: 0, fov: 39, e: 'io' }], lt, 0.04 + e2 * 0.5);
    const it = MF3.world(c, t, { crowd: false }); it.push(C3.glow(c, 0, 1.5, 6, 6, '#ffd9a0', 0.35));
    const lc = t < LAUGH_T0 + 2.5 ? 1 : 0, ex = Object.assign({}, EXPR.laugh, { mo: clamp(0.25 + e2 * 0.85), mw: lerp(20, 31, clamp(e2)), arc: 1 });
    it.push(C3.char(c, 'luffy', 0, 0, { size: 1.05, flip: 1, t, pose: L0({ lean: -4 - e2 * 2, headTilt: -9 + bounce * 2.5, headDown: -4 * e2, hipDrop: 0, hL: [-50, -102], hR: [50, -102], gL: 'fist', gR: 'fist' }), expr: ex, look: [288, 520], turn: Math.sin(t * 3) * 0.08, rim: '#ffd9a0', raw: { squash: 0.015 * bounce } }));
    const pulse = clamp(e2); const lines = pulse > 0.35 ? C3.speedLines(288, 440, t, 30, '#ffffff', 0.4 * pulse, 150 + 60 * (1 - pulse)) : '';
    return C3.render(c, it) + lines + sparkle(t, 14, 2) + C3.grade('#ffb066', 0.12, 'overlay') + C3.vignette(0.55); });
  // ===== H4 — batida seca: preto, e a sombra do chapéu =====
  shot('H4', 5.9, 6.6, (t, lt, d) => `<rect width="576" height="1024" fill="#05030a"/>` + `<g opacity="${f(E.out(clamp(lt / 0.2)) * (1 - clamp((lt - 0.45) / 0.25)))}"><text x="288" y="500" text-anchor="middle" font-family="Inter" font-weight="800" font-size="38" fill="#ffd9a0" letter-spacing="10">MARINEFORD</text></g>`);
  // ===== B1 — Akainu ergue o punho de magma (contra-plongée) =====
  shot('B1', 6.6, 9.7, (t, lt, d) => { const c = C3.cam([{ t: 0, x: -1.6, y: 0.3, z: -3.9, yaw: 13, pitch: 14, roll: 5, fov: 52 }, { t: d, x: -0.55, y: 0.75, z: -2.4, yaw: 4, pitch: 19, roll: 0, fov: 48, e: 'io' }], lt, 0.25);
    const it = MF3.world(c, t); const pose = A.pose([{ t: 0, lean: 6, hR: [30, -100], hL: [-26, -96] }, { t: 1.0, lean: 2, hR: [20, -130] }, { t: 2.2, lean: 3, hR: [90, -170], gR: 'fist' }, { t: d, lean: 3, hR: [90, -172], gR: 'fist' }], lt);
    const ex = A.ex([{ t: 0, v: 'grit' }, { t: 1.6, v: 'angry', d: 0.4 }, { t: 2.3, v: 'rage', d: 0.3 }], lt); const hx = -0.5 + 0.0063 * pose.hR[0] * 1.15, hy = (-pose.hR[1] + 34) * 0.0065 * 1.15;
    it.push(C3.char(c, 'akainu', -0.5, 0, { size: 1.15, flip: 1, t, pose, expr: ex, look: [330, 420], turn: 0.3, rim: '#ff8a3a' }));
    it.push(magmaAt(c, hx + 0.1, hy - 0.05, -0.1, t, lerp(0.5, 1.4, clamp(lt / 2.3))));
    it.push(C3.char(c, 'ace', 4.5, 22, { size: 1.0, flip: -1, t, pose: L0({ hL: [-30, -80], hR: [30, -80] }), expr: EXPR.shock, rim: '#ffd9a0' }));
    it.push(C3.embers(c, t, 70, [-3, 3, 0, 5, -1, 6], 9));
    return C3.render(c, it) + C3.grade('#ff6a2a', 0.18, 'overlay') + C3.vignette(0.65) + (lt < 0.2 ? C3.flash(0.9 * (1 - lt / 0.2)) : ''); });
  // ===== B2 — O IMPACTO: Gear 5 entra deslizando e segura o punho =====
  shot('B2', 9.7, 11.0, (t, lt, d) => { const hit = 0.3; const c = C3.cam([{ t: 0, x: 0.1, y: 1.3, z: -3.9, yaw: 0, pitch: 2, roll: -3, fov: 50 }, { t: d, x: 0.05, y: 1.3, z: -3.0, yaw: 0, pitch: 2, roll: 2, fov: 48, e: 'out' }], lt, lt > hit ? 2.8 * Math.exp(-(lt - hit) * 3) : 0.1);
    const it = MF3.world(c, t, { crowd: false }); const a = 0.5; const lx = lt < hit - 0.12 ? lerp(4.0, 1.4, clamp(lt / (hit - 0.12))) : lerp(1.4, a + 0.05, clamp((lt - (hit - 0.12)) / 0.12));
    it.push(C3.char(c, 'akainu', -a, 0, { size: 1.15, flip: 1, t, pose: L0({ lean: 3, hR: [90, -172], gR: 'fist', hL: [-26, -96] }), expr: lt < hit ? EXPR.rage : A.ex([{ t: hit, v: 'shock' }], lt), look: [300, 420], turn: 0.25, rim: '#ff8a3a' }));
    it.push(C3.char(c, 'luffy5', lx, -0.2, { size: 1.12, flip: -1, t, pose: L0({ lean: lt < hit ? 9 : 3, hR: [90, -156], gR: 'grip', hL: [-30, -96] }), expr: Object.assign({}, EXPR.laugh, { mo: 0.9 }), look: [260, 420], turn: 0.2, rim: '#e8f4ff' }));
    it.push(magmaAt(c, 0, 1.45, -0.3, t, 1.6));
    const u = clamp((lt - hit) / 0.8); const fx = lt < hit ? C3.speedLines(520, 500, t, 24, '#fff', 0.5, 220) : C3.rings(288, 470, u, '#fff', 3, 520) + C3.speedLines(288, 470, t, 46, '#fff', 0.6, 120 + 160 * u);
    return C3.render(c, it) + fx + C3.grade('#ff8a3a', 0.12, 'overlay') + C3.vignette(0.55) + C3.flash(lt > hit && lt < hit + 0.08 ? 1 : (lt >= hit + 0.08 ? 0.4 * (1 - clamp((lt - hit - 0.08) / 0.4)) : 0)); });
  // ===== B3 — revelação do Gear 5 (sem chapéu): órbita em contra-plongée, tambores =====
  shot('B3', 11.0, 14.1, (t, lt, d) => { const u = E.io(clamp(lt / d)); const c = C3.cam([{ t: 0, x: -1.7, y: 0.2, z: -1.7, yaw: 46, pitch: 18, roll: -5, fov: 58 }, { t: d, x: 1.8, y: 0.3, z: -2.0, yaw: -38, pitch: 16, roll: 4, fov: 54, e: 'io' }], lt, 0.2);
    const it = MF3.world(c, t, { crowd: true }); it.push(aura(c, 0.4, 1.25, 0.4, t, 1.4)); it.push(C3.glow(c, 0.4, 1.4, 0.6, 3.2, '#ffffff', 0.35));
    const beat = [0.15, 0.7, 1.25, 1.8].map(x => clamp(1 - Math.abs(lt - x) / 0.2)).reduce((a, b) => Math.max(a, b), 0);
    it.push(C3.char(c, 'akainu', -2.8, 4.5, { size: 1.15, flip: 1, t, pose: L0({ lean: -4, hL: [-30, -96], hR: [30, -96] }), expr: EXPR.shock, look: [288, 500], turn: 0.3, rim: '#ff8a3a' }));
    const pose = A.pose([{ t: 0, lean: -2, hL: [-40, -100], hR: [40, -100], gL: 'fist', gR: 'fist' }, { t: 0.7, lean: 2, hL: [-6, -130], hR: [6, -130] }, { t: 1.5, lean: -4, hL: [-76, -112], hR: [76, -112], gL: 'fist', gR: 'fist' }, { t: d, lean: -3, hL: [-70, -126], hR: [70, -126], gL: 'fist', gR: 'fist' }], lt);
    pose.headTilt = -6 + 4 * Math.sin(t * 6); pose.hipDrop = 0;
    it.push(C3.char(c, 'luffy5', 0.4, 0, { size: 1.08, flip: -1, t, pose, expr: Object.assign({}, EXPR.laugh, { mo: 0.5 + 0.5 * beat }), look: [288, 500], turn: lerp(0.5, -0.3, u), rim: '#e8f4ff', raw: { squash: 0.02 * beat } }));
    return C3.render(c, it) + C3.rings(288, 560, ((lt * 1.1) % 1), '#fff', 2, 600) + C3.grade('#7ac8ff', 0.1, 'overlay') + C3.vignette(0.5) + C3.flash(0.2 * beat) + sparkle(t, 12, 5); });
  // ===== B4 — Barba Branca reconhece o chapéu: choque → orgulho =====
  shot('B4', 14.1, 16.3, (t, lt, d) => { const c = C3.cam([{ t: 0, x: 0.5, y: 1.1, z: -6.8, yaw: -4, pitch: 3, roll: 3, fov: 50 }, { t: d, x: 0.15, y: 2.5, z: -3.5, yaw: -1, pitch: 2, roll: 0, fov: 46, e: 'io' }], lt, 0.1);
    const it = MF3.world(c, t, { crowd: false }); const ex = A.ex([{ t: 0, v: 'shock' }, { t: 0.9, v: 'awe', d: 0.3 }, { t: 1.5, v: 'smug', d: 0.35 }], lt);
    it.push(C3.char(c, 'barbaBranca', 0, 0, { size: 2.0, flip: 1, t, pose: A.pose([{ t: 0, lean: 0, hL: [-40, -90], hR: [40, -90] }, { t: 1.5, lean: 2, hL: [-46, -104], hR: [46, -104], gL: 'fist', gR: 'fist' }], lt), expr: ex, look: [288, 460], turn: -0.15, rim: '#ffd9a0' }));
    return C3.render(c, it) + C3.grade('#ff9a4a', 0.16, 'overlay') + C3.vignette(0.6); });
  // ===== B5 — Garp reconhece a cicatriz: choque → olhos marejados =====
  shot('B5', 16.3, 18.4, (t, lt, d) => { const c = C3.cam([{ t: 0, x: -0.9, y: 1.3, z: -3.4, yaw: 14, pitch: 0, roll: -3, fov: 50 }, { t: d, x: -0.25, y: 1.5, z: -2.3, yaw: 5, pitch: -1, roll: 0, fov: 44, e: 'io' }], lt, 0.1);
    const it = MF3.world(c, t, { crowd: false }); const tr = clamp((lt - 0.9) / 0.5); const ex = A.ex([{ t: 0, v: 'shock' }, { t: 0.9, v: 'tearful', d: 0.4 }], lt); ex.mo = Math.max(ex.mo, tr * (0.12 + 0.1 * Math.sin(t * 22)));
    const g = C3.char(c, 'garp', 0, 0, { size: 1.12, flip: 1, t, pose: A.pose([{ t: 0, hL: [-40, -92], hR: [40, -92] }, { t: 1.4, hL: [-44, -100], hR: [44, -100], gL: 'fist', gR: 'fist' }], lt), expr: ex, look: [288, 470], turn: -0.2, rim: '#ffd9a0' }); it.push(g);
    return C3.render(c, it) + (tr > 0.5 ? C3.render(c, [{ z: 1, svg: C3.tears(g, t, 1) }]) : '') + C3.grade('#ff9a4a', 0.14, 'overlay') + C3.vignette(0.6); });
  // ===== B6 — Ace no palco: olhando para outra coisa, lágrimas =====
  shot('B6', 18.4, 20.6, (t, lt, d) => { const c = C3.cam([{ t: 0, x: 0.9, y: 9.9, z: 77.6, yaw: -14, pitch: 0, roll: -2, fov: 50 }, { t: d, x: 0.15, y: 9.9, z: 78.6, yaw: -2, pitch: 0, roll: 0, fov: 42, e: 'io' }], lt, 0.1);
    const it = MF3.world(c, t, { crowd: true }); const lk = lerp(120, 520, E.io(clamp((lt - 0.3) / 1.0))), ex = A.ex([{ t: 0, v: 'shock' }, { t: 1.0, v: 'awe', d: 0.3 }, { t: 1.6, v: 'cry', d: 0.3 }], lt);
    const ac = C3.char(c, 'ace', 0, 81, { y: 9, size: 1.0, flip: 1, t, pose: L0({ hL: [-24, -82], hR: [24, -82] }), expr: ex, look: [lk, 520], turn: lerp(-0.4, 0.4, E.io(clamp((lt - 0.3) / 1.0))), rim: '#ffd9a0' }); it.push(ac);
    return C3.render(c, it) + (lt > 1.4 ? C3.render(c, [{ z: 1, svg: C3.tears(ac, t, 2) }]) : '') + C3.grade('#ff9a4a', 0.14, 'overlay') + C3.vignette(0.62); });
  // ===== B7a — o jovem Luffy caído (deitado no chão), câmera rente ao chão =====
  shot('B7a', 20.6, 23.7, (t, lt, d) => { const c = C3.cam([{ t: 0, x: 0.9, y: 0.45, z: -3.4, yaw: -6, pitch: 3, roll: 5, fov: 50 }, { t: d, x: 0.2, y: 0.55, z: -2.6, yaw: -2, pitch: 4, roll: 1, fov: 46, e: 'io' }], lt, 0.08);
    const it = MF3.world(c, t, { crowd: true }); const ex = A.ex([{ t: 0, v: 'cry' }, { t: 1.8, v: 'awe', d: 0.5 }], lt);
    const yl = C3.char(c, 'luffyJovem', 1.55, 0.2, { size: 1.0, flip: 1, t, rot: -84, pose: L0({ hL: [-36, -84], hR: [36, -84] }), expr: ex, look: [420, 400], turn: 0.2, rim: '#ffd9a0' }); it.push(yl);
    it.push(C3.char(c, 'luffy5', 3.6, 6.5, { size: 1.1, flip: -1, t, pose: L0({ lean: 0, hL: [-30, -100], hR: [30, -100] }), expr: EXPR.warm, rim: '#e8f4ff' })); it.push(aura(c, 3.6, 1.3, 6.9, t, 1.0));
    return C3.render(c, it) + C3.render(c, [{ z: 1, svg: C3.tears(yl, t, 1) }]) + C3.grade('#ff9a4a', 0.12, 'overlay') + C3.vignette(0.66); });
  // ===== B7b — dois Luffys no mesmo quadro: o do futuro olha para o jovem =====
  shot('B7b', 23.7, 26.5, (t, lt, d) => { const c = C3.cam([{ t: 0, x: -0.6, y: 0.5, z: -3.4, yaw: 10, pitch: 6, roll: -5, fov: 52 }, { t: d, x: -0.2, y: 0.8, z: -4.4, yaw: 6, pitch: 7, roll: 0, fov: 48, e: 'io' }], lt, 0.06);
    const it = MF3.world(c, t); it.push(aura(c, 1.7, 1.3, 3.6, t, 1.1));
    const ex = A.ex([{ t: 0, v: 'awe' }, { t: 1.0, v: 'tearful', d: 0.3 }, { t: 1.8, v: 'relief', d: 0.35 }], lt);
    it.push(C3.char(c, 'luffy5', 1.7, 3.2, { size: 1.1, flip: -1, t, pose: A.pose([{ t: 0, lean: -1, hL: [-34, -100], hR: [36, -100] }, { t: 1.8, lean: 3, hL: [-50, -118], hR: [50, -118] }], lt), expr: ex, look: [140, 700], turn: -0.25, rim: '#e8f4ff' }));
    const yl = C3.char(c, 'luffyJovem', 1.0, 0.4, { size: 1.05, flip: 1, t, rot: -82, pose: L0({ hL: [-36, -84], hR: [36, -84] }), expr: A.ex([{ t: 0, v: 'cry' }, { t: 1.6, v: 'awe', d: 0.4 }], lt), look: [420, 500], turn: 0.3, rim: '#ffd9a0' }); it.push(yl);
    return C3.render(c, it) + C3.grade('#ff9a4a', 0.12, 'overlay') + C3.vignette(0.62); });
  // ===== B8 — título =====
  shot('B8', 26.5, 29.2, (t, lt, d) => { const k = E.spring2(clamp(lt / 0.8)), a = E.out(clamp(lt / 0.5)); let s = `<defs><radialGradient id="ttl" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stop-color="#7a2f66"/><stop offset="1" stop-color="#0a0818"/></radialGradient></defs><rect width="576" height="1024" fill="url(#ttl)"/>`;
    const c = C3.cam([{ t: 0, x: 0, y: 3, z: -10, yaw: 0, pitch: 0, roll: 0, fov: 60 }], lt, 0); s += C3.render(c, [C3.embers(c, t, 90, [-9, 9, 0, 14, 0, 14], 4)]);
    s += `<g transform="translate(288,${f(430 + (1 - k) * 40)}) scale(${f(0.8 + 0.2 * k)})" opacity="${f(a)}"><text text-anchor="middle" y="-40" font-family="Inter" font-weight="800" font-size="62" fill="#fff" stroke="#1a1030" stroke-width="12" paint-order="stroke" letter-spacing="2">LUFFY</text><text text-anchor="middle" y="40" font-family="Inter" font-weight="800" font-size="62" fill="#ffd166" stroke="#1a1030" stroke-width="12" paint-order="stroke" letter-spacing="2">DO FUTURO</text></g>`;
    s += `<g opacity="${f(E.out(clamp((lt - 0.9) / 0.6)))}">${T(288, 560, 'uma realidade alternativa de One Piece', 24, '#ffd9a0', 700)}${T(288, 600, 'fanfic animada', 18, '#c9b6e8', 600)}</g>`;
    return s + C3.vignette(0.5) + C3.flash(0.9 * (1 - clamp(lt / 0.35))) + `<rect width="576" height="1024" fill="#000" opacity="${f(clamp((lt - 2.4) / 0.3))}"/>`; });
  G.STORYX = { SHOTS: SH };
})(window);
