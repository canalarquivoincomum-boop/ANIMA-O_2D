// p1.js — "Luffy do Futuro", PARTE 1 (horizontal 16:9, sem legendas). Gancho: o sorriso do Gear 5. Depois a narração (linhas 1–10), câmera 3D, escala real dos personagens.
(function (G) {
  const { clamp, lerp, E, f, rnd, noise1, NAVY } = G.L; const { drawChar, EXPR, POSE0, CAST } = G.CH; const K = G.KIT, T = K.T, C3 = G.C3, MF3 = G.MF3, OP = G.OP, A = G.ACT; const SH = [];
  C3.view(1024, 576, 262); const W = 1024, H = 576;
  const N0 = window.N0, Ln = [0.0, 4.56, 6.84, 9.64, 12.26, 14.94, 18.4, 21.62, 27.86, 30.14].map(x => x + N0);   // início de cada linha da narração
  const shot = (id, t0, t1, fn) => SH.push({ id, t0, t1, kind: 'screen', draw: (t, lt) => fn(t, lt, t1 - t0) });
  const L0 = o => Object.assign({}, POSE0, o);
  const env = t => { const i = Math.floor((t - window.LAUGH_T0) * 30); return (i >= 0 && i < window.LAUGH.length) ? window.LAUGH[i] : 0; };
  const aura = (c, X, Y, Z, t, sc = 1) => C3.sprite(c, X, Y, Z, (x, y, k) => OP.aura5(x, y, t, k / 150 * sc));
  const magmaAt = (c, X, Y, Z, t, sc = 1) => C3.sprite(c, X, Y, Z, (x, y, k) => OP.magma(x, y, t, k / 150 * sc));
  const fadeIn = (lt, d = 0.5) => lt < d ? `<rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="#000" opacity="${f(1 - lt / d)}"/>` : '';
  const flash = a => a > 0.01 ? `<rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="#fff" opacity="${f(clamp(a))}"/>` : '';
  const sparkle = (t, n, seed = 1) => { let s = ''; for (let i = 0; i < n; i++) { const x = rnd(i * 3.1 + seed) * W, y = rnd(i * 5.7 + seed) * H, u = (t * 1.3 + rnd(i + seed)) % 1, r = 2 + rnd(i * 2.3) * 4; s += `<path d="M${f(x)},${f(y - r * 2)} L${f(x + r * 0.5)},${f(y)} L${f(x)},${f(y + r * 2)} L${f(x - r * 0.5)},${f(y)}Z" fill="#fff6d0" opacity="${f(Math.sin(u * Math.PI) * 0.8)}"/>`; } return s; };
  const grade = (c, o) => C3.grade('#ff6a2a', o || 0.15, 'overlay') + C3.vignette(0.6);
  const cloudPuffs = (t, n, seed, x0 = 0, x1 = W, y0 = 0, y1 = H) => { let s = ''; for (let i = 0; i < n; i++) { const x = lerp(x0, x1, rnd(i * 2.3 + seed)), y = lerp(y0, y1, rnd(i * 4.1 + seed)) + Math.sin(t * 1.2 + i) * 6, r = 30 + rnd(i * 6.7 + seed) * 70; s += `<g opacity="${f(0.55 * (0.5 + 0.5 * Math.sin(t * 0.9 + i)))}"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.7)}" fill="#fff"/><ellipse cx="${f(x + r * 0.6)}" cy="${f(y - r * 0.2)}" rx="${f(r * 0.6)}" ry="${f(r * 0.5)}" fill="#fff"/></g>`; } return s; };
  // ===================== GANCHO =====================
  // H1: preto → brilho vermelho (o chão treme), antecipação
  shot('H1', 0, 0.7, (t, lt, d) => `<defs><radialGradient id="h1g" cx="0.5" cy="0.55" r="0.6"><stop offset="0" stop-color="#ff3a1a" stop-opacity="${f(0.55 * clamp(lt / d))}"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="#050206"/><rect width="${W}" height="${H}" fill="url(#h1g)"/>`);
  // H2: EXTREMO close do sorriso do Gear 5 (boca aberta, dentes, mão cobrindo os olhos) — o rosto "respira" com a risada e a câmera recua
  shot('H2', 0.7, 3.7, (t, lt, d) => { const e = clamp(env(t) * 2.1), u = E.io(clamp(lt / d)), s = lerp(7.4, 3.5, u), hs = 0.9, ext = 14, mouthL = -208 - ext + (1 - hs) * 30 + 45 * hs, my = lerp(385, 360, u), y = my - mouthL * s, sh = e * 5;
    const ex = Object.assign({}, EXPR.g5laugh, { mo: 1.7 + e * 1.7, mw: lerp(40, 49, e) });
    let bg = `<defs><radialGradient id="h2g" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stop-color="#ff8a3a"/><stop offset="0.45" stop-color="#d4261a"/><stop offset="1" stop-color="#2a0608"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#h2g)"/>` + C3.speedLines(512, 300, t, 40, '#ffd9a0', 0.35 + 0.3 * e, 140);
    const ch = drawChar({ cast: 'luffy5', x: 512 + noise1(t * 40, 3) * sh, y: y + noise1(t * 37, 4) * sh, s, flip: 1, t, pose: L0({ lean: -3 - e * 3, headTilt: -5 + e * 3 * Math.sin(t * 22) }), expr: ex, look: [512, 300], turn: 0, light: { ox: 1, oy: -0.7, rim: '#ffd9a0' }, propsFn: () => OP.handEye(CAST.luffy5, -4, 0), idle: 1 });
    return bg + cloudPuffs(t, 8, 3, 0, W, 0, 200) + ch.svg + sparkle(t, 18, 4) + C3.vignette(0.55) + fadeIn(lt, 0.15); });
  // H3: o Gear 5 inteiro, contra-plongée, rindo com a mão sobre os olhos (pose da referência), nuvens, sol vermelho ao fundo
  shot('H3', 3.7, 5.7, (t, lt, d) => { const c = C3.cam([{ t: 0, x: -0.5, y: 0.25, z: -3.1, yaw: 8, pitch: 22, roll: -7, fov: 60 }, { t: d, x: 0.2, y: 0.3, z: -3.7, yaw: -2, pitch: 20, roll: 3, fov: 58, e: 'io' }], lt, 0.12);
    const it = []; it.push(C3.sky(c, [[0, '#2a0a2e'], [0.5, '#c8301e'], [1, '#ffb066']], ['#5a2e46', '#1c1020']));
    it.push(C3.sprite(c, 0, 4, 40, (x, y, k) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(9 * k)}" fill="#ffd9a0"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(24 * k)}" fill="#ff8a3a" opacity=".35" style="mix-blend-mode:screen"/>`));
    for (let i = 0; i < 12; i++) it.push(C3.spike(c, (rnd(i * 3.3) - 0.5) * 14, 6 + rnd(i * 7.1) * 20, 0.8 + rnd(i) * 1.2, 1.5 + rnd(i * 5.1) * 4, '#6a5a6e', { ax: 0.3 }));
    it.push(aura(c, 0, 1.0, 0.5, t, 1.5)); const e = Math.sin(t * 20) * 0.5 + 0.5;
    it.push(C3.char(c, 'luffy5', 0, 0, { flip: 1, t, pose: L0({ lean: -10 + e, headTilt: -8, hipDrop: 10, fL: [-30, 0], fR: [32, 0], hL: [-60, -110], hR: [30, -100], gL: 'open', gR: 'fist' }), expr: Object.assign({}, EXPR.g5laugh, { mo: 1.8 + 0.8 * e }), look: [512, 220], turn: 0, rim: '#ffd9a0', propsFn: () => OP.handEye(CAST.luffy5, -4, 0), raw: { squash: 0.01 * e } }));
    return C3.render(c, it) + cloudPuffs(t, 9, 7, 0, W, 60, 520) + C3.rings(512, 290, (lt * 0.9) % 1, '#fff', 2, 520) + sparkle(t, 20, 9) + grade(c, 0.12); });
  // H4: golpe seco — Marineford ao pôr do sol; só uma silhueta no alto do palco (a promessa)
  shot('H4', 5.7, N0, (t, lt, d) => { const c = C3.cam([{ t: 0, x: 0, y: 1.6, z: -22, yaw: 0, pitch: -1, roll: 0, fov: 52 }, { t: d, x: 0, y: 1.9, z: -16, yaw: 0, pitch: 0, roll: 0, fov: 50, e: 'io' }], lt, 0.05);
    const it = MF3.world(c, t, { crowd: true }); it.push(C3.embers(c, t, 40, [-10, 10, 0, 6, -10, 20], 5));
    return C3.render(c, it) + grade(c, 0.2) + flash(lt < 0.08 ? 0.5 * (1 - lt / 0.08) : 0); });
  // ===================== L1: Akainu e o punho =====================
  shot('L1a', Ln[0], Ln[0] + 2.4, (t, lt, d) => { const c = C3.cam([{ t: 0, x: -1.8, y: 0.3, z: -5.8, yaw: 14, pitch: 16, roll: 4, fov: 56 }, { t: d, x: -0.9, y: 0.9, z: -4.2, yaw: 5, pitch: 22, roll: 0, fov: 52, e: 'io' }], lt, 0.2);
    const it = MF3.world(c, t); const pose = A.pose([{ t: 0, lean: 6, hR: [30, -100], hL: [-26, -96] }, { t: 1.1, lean: 2, hR: [24, -140] }, { t: d, lean: 3, hR: [92, -176], gR: 'fist' }], lt);
    it.push(C3.char(c, 'akainu', -0.6, 0, { flip: 1, t, pose, expr: A.ex([{ t: 0, v: 'grit' }, { t: 1.2, v: 'angry', d: 0.4 }, { t: 2.0, v: 'rage', d: 0.3 }], lt), look: [620, 200], turn: 0.3, rim: '#ff8a3a' }));
    const u = clamp(lt / d); it.push(magmaAt(c, -0.6 + 0.92 * 3.06 / 1.75 * 0.0065 * pose.hR[0], 3.06 * (0.62 + 0.14 * u) , -0.2, t, lerp(1.0, 2.4, u)));
    it.push(C3.char(c, 'ace', 3.2, 24, { flip: -1, t, pose: L0({ hL: [-24, -82], hR: [24, -82] }), expr: EXPR.shock, rim: '#ffd9a0' })); it.push(C3.embers(c, t, 60, [-4, 4, 0, 6, -1, 6], 9));
    return C3.render(c, it) + grade(c, 0.2) + fadeIn(lt, 0.0); });
  shot('L1b', Ln[0] + 2.4, Ln[1], (t, lt, d) => { const hit = Ln[0] + 3.88 + 0.12 - (Ln[0] + 2.4); const c = C3.cam([{ t: 0, x: 0.1, y: 1.5, z: -6.0, yaw: 0, pitch: 4, roll: -3, fov: 52 }, { t: d, x: 0.05, y: 1.6, z: -5.0, yaw: 0, pitch: 4, roll: 2, fov: 50, e: 'out' }], lt, lt > hit ? 3.2 * Math.exp(-(lt - hit) * 3) : 0.1);
    const it = MF3.world(c, t, { crowd: false }); const lx = lt < hit - 0.16 ? lerp(6.0, 1.7, clamp(lt / (hit - 0.16))) : lerp(1.7, 0.62, clamp((lt - (hit - 0.16)) / 0.16));
    it.push(C3.char(c, 'akainu', -1.5, 0, { flip: 1, t, pose: L0({ lean: 3, hR: [92, -176], gR: 'fist', hL: [-26, -96] }), expr: lt < hit ? EXPR.rage : A.ex([{ t: hit, v: 'shock' }], lt), look: [520, 260], turn: 0.25, rim: '#ff8a3a' }));
    it.push(C3.char(c, 'luffy5', lx - 0.0, -0.2, { flip: -1, t, pose: L0({ lean: lt < hit ? 10 : 3, hR: [92, -160], gR: 'grip', hL: [-30, -96] }), expr: Object.assign({}, EXPR.g5laugh, { mo: 0.8 }), look: [420, 250], turn: 0.2, rim: '#e8f4ff' }));
    it.push(magmaAt(c, -0.45, 2.2, -0.4, t, 2.6)); const u = clamp((lt - hit) / 0.8);
    const fx = lt < hit ? C3.speedLines(W - 40, 260, t, 24, '#fff', 0.5, 260) : C3.rings(512, 262, u, '#fff', 3, 700) + C3.speedLines(512, 262, t, 50, '#fff', 0.6, 160 + 200 * u);
    return C3.render(c, it) + fx + grade(c, 0.12) + flash(lt > hit && lt < hit + 0.08 ? 1 : (lt >= hit + 0.08 ? 0.4 * (1 - clamp((lt - hit - 0.08) / 0.4)) : 0)); });
  // ===================== L2: Marineford em silêncio =====================
  shot('L2a', Ln[1], Ln[1] + 1.2, (t, lt, d) => { const c = C3.cam([{ t: 0, x: -9, y: 0.7, z: 6, yaw: 62, pitch: 2, roll: 2, fov: 55 }, { t: d, x: -6, y: 0.8, z: 9, yaw: 46, pitch: 2, roll: 0, fov: 52, e: 'out' }], lt, 0.04);
    const it = MF3.world(c, t, { crowd: true }); it.push(C3.embers(c, t, 50, [-14, 2, 0, 5, 6, 30], 3));
    return C3.render(c, it) + grade(c, 0.18); });
  shot('L2b', Ln[1] + 1.2, Ln[2], (t, lt, d) => { const c = C3.cam([{ t: 0, x: 0, y: 2.0, z: -13, yaw: 0, pitch: 1, roll: 0, fov: 55 }, { t: d, x: 0, y: 2.3, z: -10.5, yaw: 0, pitch: 2, roll: 0, fov: 52, e: 'io' }], lt, 0.03);
    const it = MF3.world(c, t, { crowd: true }); it.push(aura(c, 0.9, 1.0, 0.3, t, 1.4));
    it.push(C3.char(c, 'akainu', -0.9, 0, { flip: 1, t, pose: L0({ lean: 3, hR: [92, -176], gR: 'fist', hL: [-26, -96] }), expr: EXPR.shock, rim: '#ff8a3a' }));
    it.push(C3.char(c, 'luffy5', 0.55, -0.2, { flip: -1, t, pose: L0({ lean: 3, hR: [92, -160], gR: 'grip', hL: [-30, -96] }), expr: EXPR.g5laugh, rim: '#e8f4ff' })); it.push(magmaAt(c, -0.2, 2.2, -0.4, t, 1.4));
    it.push(C3.embers(c, t, 70, [-6, 6, 0, 8, 0, 20], 6));
    return C3.render(c, it) + grade(c, 0.18); });
  // ===================== L3: Barba Branca (escala real: 6,66 m) e o chapéu =====================
  shot('L3a', Ln[2], Ln[2] + 1.5, (t, lt, d) => { const c = C3.cam([{ t: 0, x: 1.5, y: 0.8, z: -13.5, yaw: -6, pitch: 12, roll: 3, fov: 55 }, { t: d, x: 0.4, y: 1.6, z: -10.5, yaw: -2, pitch: 14, roll: 0, fov: 50, e: 'io' }], lt, 0.12);
    const it = MF3.world(c, t, { crowd: true });
    [[-4, 2], [3.5, 1], [5, -1.5], [-5.5, -1]].forEach(([X, Z], i) => it.push(C3.char(c, ['luffyJovem', 'nami', 'zoro', 'sanji'][i], X, Z, { flip: i % 2 ? -1 : 1, t, h: 1.8, pose: L0({}), expr: EXPR.shock, rim: '#ffd9a0' })));
    it.push(C3.char(c, 'barbaBranca', 0, 4, { flip: 1, t, pose: A.pose([{ t: 0, lean: 0, hL: [-40, -90], hR: [40, -90] }, { t: d, lean: 3, hL: [-46, -104], hR: [46, -104], gL: 'fist', gR: 'fist' }], lt), expr: A.ex([{ t: 0, v: 'shock' }, { t: 1.0, v: 'awe', d: 0.3 }], lt), look: [512, 200], turn: -0.15, rim: '#ffd9a0' }));
    return C3.render(c, it) + grade(c, 0.16); });
  shot('L3b', Ln[2] + 1.5, Ln[3], (t, lt, d) => { const sw = Math.sin(t * 2.2) * 4; let s = `<defs><linearGradient id="l3g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1030"/><stop offset="0.6" stop-color="#e2573d"/><stop offset="1" stop-color="#ffb066"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#l3g)"/>` + C3.rays(700, 380, t, 9, '#ffd9a0', 0.16);
    s += `<g transform="translate(${f(430 + lt * 10)},${f(300)}) rotate(${f(-9 + sw)}) scale(${f(5.0 + lt * 0.4)})">${OP.hatStraw(CAST.luffy, 0)}</g>` + cloudPuffs(t, 6, 5, 0, W, 80, 500);
    return s + sparkle(t, 16, 3) + grade(null, 0.14); });
  // ===================== L4: Garp e a cicatriz =====================
  shot('L4a', Ln[3], Ln[3] + 1.5, (t, lt, d) => { const c = C3.cam([{ t: 0, x: -1.2, y: 1.7, z: -5.0, yaw: 10, pitch: 2, roll: -3, fov: 50 }, { t: d, x: -0.3, y: 2.0, z: -3.6, yaw: 4, pitch: 1, roll: 0, fov: 44, e: 'io' }], lt, 0.1);
    const it = MF3.world(c, t, { crowd: false }); const tr = clamp((lt - 0.7) / 0.5); const ex = A.ex([{ t: 0, v: 'shock' }, { t: 0.7, v: 'tearful', d: 0.4 }], lt); ex.mo = Math.max(ex.mo, tr * (0.12 + 0.1 * Math.sin(t * 22)));
    const g = C3.char(c, 'garp', 0, 0, { flip: 1, t, pose: L0({ hL: [-44, -100], hR: [44, -100], gL: 'fist', gR: 'fist' }), expr: ex, look: [512, 300], turn: -0.2, rim: '#ffd9a0' }); it.push(g);
    return C3.render(c, it) + (tr > 0.5 ? C3.render(c, [{ z: 1, svg: C3.tears(g, t, 1) }]) : '') + grade(c, 0.14); });
  shot('L4b', Ln[3] + 1.5, Ln[4], (t, lt, d) => { const s = lerp(7.0, 8.4, clamp(lt / d)); const hs = 0.9, ext = 14, hy0 = -208 - ext + (1 - hs) * 30;
    const sceneY = 300 - (hy0 + 30 * hs) * s; let bg = `<defs><radialGradient id="l4g" cx="0.5" cy="0.5" r="0.7"><stop offset="0" stop-color="#ffb066"/><stop offset="0.6" stop-color="#b8301e"/><stop offset="1" stop-color="#1c0508"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#l4g)"/>`;
    const ch = drawChar({ cast: 'luffy', x: 512 - 25 * hs * s, y: sceneY, s, flip: 1, t, pose: L0({ lean: 0 }), expr: A.ex([{ t: 0, v: 'determined' }, { t: 0.9, v: 'tearful', d: 0.4 }], lt), look: [512, 300], turn: 0, light: { ox: 1, oy: -0.7, rim: '#ffd9a0' } });
    return bg + ch.svg + C3.vignette(0.65) + sparkle(t, 8, 12); });
  // ===================== L5: Ace olhando para outra coisa =====================
  shot('L5a', Ln[4], Ln[4] + 1.9, (t, lt, d) => { const c = C3.cam([{ t: 0, x: 1.2, y: 9.9, z: 76.8, yaw: -12, pitch: 0, roll: -2, fov: 50 }, { t: d, x: 0.3, y: 9.9, z: 78.0, yaw: -3, pitch: 0, roll: 0, fov: 42, e: 'io' }], lt, 0.1);
    const it = MF3.world(c, t, { crowd: true }); const lk = lerp(120, 920, E.io(clamp((lt - 0.4) / 1.2)));
    const ac = C3.char(c, 'ace', 0, 81, { y: 9, flip: 1, t, pose: L0({ hL: [-24, -82], hR: [24, -82] }), expr: A.ex([{ t: 0, v: 'shock' }, { t: 1.2, v: 'awe', d: 0.3 }], lt), look: [lk, 300], turn: lerp(-0.4, 0.4, E.io(clamp((lt - 0.4) / 1.2))), rim: '#ffd9a0' }); it.push(ac);
    return C3.render(c, it) + grade(c, 0.14); });
  shot('L5b', Ln[4] + 1.9, Ln[5], (t, lt, d) => { const c = C3.cam([{ t: 0, x: -10, y: 5, z: 12, yaw: 60, pitch: -6, roll: 3, fov: 52 }, { t: d, x: -7, y: 3.2, z: 4, yaw: 32, pitch: -4, roll: 0, fov: 48, e: 'io' }], lt, 0.1);
    const it = MF3.world(c, t, { crowd: true }); it.push(C3.char(c, 'luffyJovem', 3, 22, { flip: 1, t, rot: -84, pose: L0({}), expr: EXPR.cry, rim: '#ffd9a0' })); it.push(C3.embers(c, t, 40, [-12, 8, 0, 6, 8, 30], 8));
    return C3.render(c, it) + grade(c, 0.16); });
  // ===================== L6: o irmão caído =====================
  shot('L6a', Ln[5], Ln[5] + 1.7, (t, lt, d) => { const c = C3.cam([{ t: 0, x: 0.9, y: 0.4, z: -4.2, yaw: -6, pitch: 3, roll: 5, fov: 52 }, { t: d, x: 0.3, y: 0.5, z: -3.2, yaw: -3, pitch: 4, roll: 1, fov: 48, e: 'io' }], lt, 0.08);
    const it = MF3.world(c, t, { crowd: true }); const yl = C3.char(c, 'luffyJovem', 1.7, 0.2, { flip: 1, t, rot: -84, pose: L0({}), expr: A.ex([{ t: 0, v: 'cry' }], lt), look: [800, 300], turn: 0.2, rim: '#ffd9a0' }); it.push(yl);
    return C3.render(c, it) + C3.render(c, [{ z: 1, svg: C3.tears(yl, t, 1) }]) + grade(c, 0.14); });
  shot('L6b', Ln[5] + 1.7, Ln[6], (t, lt, d) => { const s = lerp(3.4, 4.2, clamp(lt / d)); const ex = A.ex([{ t: 0, v: 'cry' }, { t: 1.2, v: 'awe', d: 0.5 }], lt); const hs = 0.95, hy0 = -208 - 4 + (1 - hs) * 30;
    let bg = `<defs><linearGradient id="l6g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1038"/><stop offset="1" stop-color="#d8502e"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#l6g)"/>` + C3.rays(512, 580, t, 9, '#ffd9a0', 0.15);
    const ch = drawChar({ cast: 'luffyJovem', x: 512, y: 310 - (hy0 + 20) * s, s, flip: 1, t, pose: L0({ headTilt: 6 }), expr: ex, look: [540, 250], turn: 0.1, light: { ox: 1, oy: -0.7, rim: '#ffd9a0' } });
    const fake = { s, hx: 512, hy: 310 - (hy0 + 20) * s + hy0 * s - (hy0 + 20) * s + 0 };
    return bg + ch.svg + C3.tears({ s, hx: 512, hy: 310 - (hy0 + 20) * s + hy0 * s }, t, 2) + C3.vignette(0.6); });
  // ===================== L7: dois Luffys no mesmo quadro =====================
  shot('L7', Ln[6], Ln[7], (t, lt, d) => { const c = C3.cam([{ t: 0, x: -1.4, y: 0.6, z: -5.2, yaw: 10, pitch: 6, roll: -5, fov: 52 }, { t: d, x: -0.4, y: 1.0, z: -7.6, yaw: 5, pitch: 7, roll: 0, fov: 48, e: 'io' }], lt, 0.06);
    const it = MF3.world(c, t); it.push(aura(c, 2.2, 1.0, 4.2, t, 1.2));
    it.push(C3.char(c, 'luffy5', 2.2, 4.0, { flip: -1, t, pose: A.pose([{ t: 0, lean: -1, hL: [-34, -100], hR: [36, -100] }, { t: 2.4, lean: 3, hL: [-50, -118], hR: [50, -118] }], lt), expr: A.ex([{ t: 0, v: 'awe' }, { t: 1.2, v: 'tearful', d: 0.3 }, { t: 2.2, v: 'relief', d: 0.4 }], lt), look: [150, 400], turn: -0.25, rim: '#e8f4ff' }));
    it.push(C3.char(c, 'luffyJovem', 0.3, 0.4, { flip: 1, t, rot: -82, pose: L0({}), expr: A.ex([{ t: 0, v: 'cry' }, { t: 2.0, v: 'awe', d: 0.4 }], lt), look: [700, 300], turn: 0.3, rim: '#ffd9a0' }));
    return C3.render(c, it) + grade(c, 0.14); });
  // ===================== L8: "e se o Luffy atual pudesse voltar" =====================
  const sea = (c, t) => { const it = []; it.push(C3.sky(c, [[0, '#1c1442'], [0.5, '#a63a5a'], [1, '#ffb27a']], ['#2a2a5a', '#0a0a22'])); it.push(C3.sprite(c, 10, 6, 400, (x, y, k) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(30 * k)}" fill="#ffd9a0"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(90 * k)}" fill="#ffb066" opacity=".3" style="mix-blend-mode:screen"/>`));
    for (let i = 0; i < 26; i++) { const Z = 6 + i * 6; it.push({ z: 1e8 - i, svg: C3.line3(c, [-60, 0, Z], [60, 0, Z], '#ffb27a', 0.8 + 3 / (1 + i * 0.3), 0.12 + 0.2 * Math.sin(t * 1.5 + i)) }); }
    return it; };
  shot('L8a', Ln[7], Ln[7] + 2.4, (t, lt, d) => { const c = C3.cam([{ t: 0, x: -3, y: 0.7, z: -7, yaw: 18, pitch: 3, roll: -3, fov: 55 }, { t: d, x: 0.2, y: 1.2, z: -5.2, yaw: 3, pitch: 4, roll: 0, fov: 50, e: 'io' }], lt, 0.04);
    const it = sea(c, t); it.push(C3.box(c, -3.2, 3.2, 0, 0.8, -2, 4, '#5a3a2a')); it.push(C3.box(c, -0.2, 0.2, 0.8, 4.2, 1, 1.4, '#3a2a2a'));
    it.push(C3.char(c, 'luffy', -0.1, 1.2, { y: 0.8, flip: 1, t, pose: L0({ lean: 1, hL: [-34, -92], hR: [34, -92] }), expr: A.ex([{ t: 0, v: 'calm' }, { t: 1.4, v: 'smug', d: 0.5 }], lt), look: [512, 220], turn: 0.1, rim: '#ffb066' }));
    return C3.render(c, it) + grade(c, 0.12); });
  shot('L8b', Ln[7] + 2.4, Ln[7] + 4.6, (t, lt, d) => { const u = clamp(lt / d); let s = `<defs><linearGradient id="l8g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a0a10"/><stop offset="1" stop-color="#e2403a"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#l8g)"/>` + C3.rays(512, 700, t, 9, '#ffb27a', 0.18);
    s += `<g style="filter:brightness(0.04)">` + drawChar({ cast: 'ace', x: 360, y: 520, s: 1.5, flip: 1, t, pose: L0({ lean: lerp(0, -8, u), hL: [-30, -80], hR: [30, -80] }), expr: EXPR.calm, look: [900, 300], turn: 0.2 }).svg + drawChar({ cast: 'akainu', x: 690, y: 520, s: 1.0, flip: -1, t, pose: L0({ lean: 4, hR: [lerp(30, 92, u), -176], gR: 'fist' }), expr: EXPR.rage, look: [200, 300], turn: 0.2 }).svg + `</g>`;
    s += `<circle cx="${f(lerp(690, 420, u))}" cy="270" r="${f(lerp(20, 60, u))}" fill="#ffb02e" opacity=".8"/>` + C3.speedLines(420, 300, t, 24, '#ffd9a0', 0.3, 160);
    return s + C3.vignette(0.7) + fadeIn(lt, 0.0); });
  shot('L8c', Ln[7] + 4.6, Ln[8], (t, lt, d) => { const s = lerp(3.8, 4.6, clamp(lt / d)), hs = 0.9, ext = 14, hy0 = -208 - ext + (1 - hs) * 30;
    let bg = `<defs><radialGradient id="l8c" cx="0.5" cy="0.5" r="0.7"><stop offset="0" stop-color="#6a2a58"/><stop offset="1" stop-color="#0a0818"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#l8c)"/>`;
    const ch = drawChar({ cast: 'luffy', x: 512, y: 300 - (hy0 + 20) * s, s, flip: 1, t, pose: L0({}), expr: A.ex([{ t: 0, v: 'sad' }, { t: 1.0, v: 'tearful', d: 0.5 }, { t: 1.9, v: 'determined', d: 0.4 }], lt), look: [512, 300], turn: 0, light: { ox: 1, oy: -0.7, rim: '#ffd9a0' } });
    return bg + ch.svg + C3.tears({ s, hx: 512, hy: 300 - (hy0 + 20) * s + hy0 * s }, t, 2) + C3.vignette(0.65); });
  // ===================== L9: "Será que ele conseguiria mudar a história?" =====================
  shot('L9', Ln[8], Ln[9], (t, lt, d) => { const c = C3.cam([{ t: 0, x: -0.5, y: 0.4, z: -3.0, yaw: 8, pitch: 18, roll: -4, fov: 52 }, { t: d, x: 0.1, y: 0.6, z: -2.2, yaw: 0, pitch: 14, roll: 0, fov: 46, e: 'io' }], lt, 0.1);
    const it = MF3.world(c, t, { crowd: false }); it.push(aura(c, 0, 1.0, 0.4, t, 1.3));
    it.push(C3.char(c, 'luffy5', 0, 0, { flip: 1, t, pose: A.pose([{ t: 0, lean: 2, hL: [-40, -100], hR: [40, -100], gL: 'fist', gR: 'fist' }, { t: 1.6, lean: 3, hL: [-44, -108], hR: [44, -108] }], lt), expr: A.ex([{ t: 0, v: 'determined' }, { t: 1.4, v: 'g5laugh', d: 0.5 }], lt), look: [512, 200], turn: 0.1, rim: '#e8f4ff' }));
    return C3.render(c, it) + sparkle(t, 10, 6) + grade(c, 0.14); });
  // ===================== L10: título =====================
  shot('L10', Ln[9], 43.5, (t, lt, d) => { const k = E.spring2(clamp(lt / 0.8)), a = E.out(clamp(lt / 0.5)); let s = `<defs><radialGradient id="ttl" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stop-color="#7a2f66"/><stop offset="1" stop-color="#0a0818"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#ttl)"/>`;
    const c = C3.cam([{ t: 0, x: 0, y: 3, z: -10, yaw: 0, pitch: 0, roll: 0, fov: 60 }], lt, 0); s += C3.render(c, [C3.embers(c, t, 100, [-9, 9, 0, 12, 0, 14], 4)]) + cloudPuffs(t, 6, 8, 0, W, 300, 560);
    s += `<g transform="translate(512,${f(250 + (1 - k) * 40)}) scale(${f(0.85 + 0.15 * k)})" opacity="${f(a)}"><text text-anchor="middle" y="-10" font-family="Inter" font-weight="800" font-size="92" fill="#fff" stroke="#1a1030" stroke-width="14" paint-order="stroke" letter-spacing="3">LUFFY DO FUTURO</text></g>`;
    s += `<g opacity="${f(E.out(clamp((lt - 1.0) / 0.6)))}">${T(512, 330, 'uma realidade alternativa de One Piece', 28, '#ffd9a0', 700)}</g>`;
    return s + C3.vignette(0.5) + `<rect width="${W}" height="${H}" fill="#000" opacity="${f(clamp((lt - 2.6) / 0.5))}"/>`; });
  G.STORYX = { SHOTS: SH };
})(window);
