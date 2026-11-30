// p2.js — "Luffy do Futuro", PARTE 1 v2 (16:9, sem legendas). Roteiro de imagem reconstruído a partir da análise quadro a quadro do clipe de referência:
//  • cor como linguagem: AMEAÇA = preto/vermelho/amarelo (silhuetas com olhos brilhantes sobre "sunburst"); HERÓI = azul/violeta com nuvens pintadas e luz branca
//  • ritmo: imagens icônicas seguradas 1,5–2,5 s e rajadas de 2–3 quadros nos impactos; quadros de impacto invertidos; whip pans
//  • cada frase da narração tem imagem própria e sincronizada à palavra-chave
(function (G) {
  const { clamp, lerp, E, f, rnd, noise1, NAVY, shade } = G.L; const { drawChar, EXPR, POSE0, CAST } = G.CH; const K = G.KIT, T = K.T, C3 = G.C3, MF3 = G.MF3, OP = G.OP, A = G.ACT; const SH = [];
  C3.view(1024, 576, 262); const W = 1024, H = 576;
  const N0 = window.N0, NT = x => N0 + x;   // NT(x): x = segundo dentro do áudio da narração
  const shot = (id, t0, t1, fn, o = {}) => SH.push({ id, t0, t1, kind: 'screen', bloom: o.bloom, draw: (t, lt) => fn(t, lt, t1 - t0) });
  const L0 = o => Object.assign({}, POSE0, o);
  const env = t => { const i = Math.floor((t - window.LAUGH_T0) * 30); return (i >= 0 && i < window.LAUGH.length) ? window.LAUGH[i] : 0; };
  const R = (c, it) => C3.render(c, it);
  // ---------- linguagem gráfica ----------
  const rect = (fill, op = 1) => `<rect x="-40" y="-40" width="${W + 80}" height="${H + 80}" fill="${fill}" opacity="${op}"/>`;
  const flash = (a, col = '#fff') => a > 0.01 ? rect(col, clamp(a)) : '';
  const inv = (svg) => `<g style="filter:invert(1) grayscale(1) contrast(2.4)">${svg}</g>`;      // quadro de impacto (negativo preto e branco)
  const sunburst = (t, cx, cy, Rr, c0 = '#ffd23a', c1 = '#d4262a', n = 44) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * 6.2832 + t * 0.05, r = Rr * (i % 2 ? 0.8 : 1.0) * (1 + 0.04 * Math.sin(i * 7.3)); d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * r) + ',' + f(cy + Math.sin(a) * r); }
    return `<defs><radialGradient id="sb" cx="${f(cx / W)}" cy="${f(cy / H)}" r="0.7"><stop offset="0" stop-color="${c0}"/><stop offset="0.5" stop-color="${c1}"/><stop offset="1" stop-color="#3a0610"/></radialGradient></defs>` + rect('url(#sb)') + `<path d="${d}Z" fill="${c0}" opacity=".5"/>`; };
  const cloudCel = (x, y, r, t = 0, tone = 0) => { const P = [[0, 0, 1], [0.9, 0.15, 0.78], [-0.9, 0.2, 0.7], [0.4, -0.45, 0.7], [-0.4, -0.4, 0.62], [1.6, 0.3, 0.5], [-1.6, 0.35, 0.45]]; let a = '', b = '', c = '';
    P.forEach(q => { const cx = x + q[0] * r + Math.sin(t * 0.4 + q[0]) * 2, cy = y + q[1] * r, rr = q[2] * r; a += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rr + 2.4)}" fill="#2a2f78"/>`; b += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rr)}" fill="#fbfcff"/>`; c += `<circle cx="${f(cx + rr * 0.1)}" cy="${f(cy + rr * 0.42)}" r="${f(rr * 0.78)}" fill="${tone ? '#cdb8ee' : '#bcd2f4'}" opacity=".75"/>`; });
    return a + b + `<g style="mix-blend-mode:multiply">${c}</g>`; };
  const skyHero = (t, warm = 0) => { let s = `<defs><linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${warm ? '#2b1e6e' : '#1d2a86'}"/><stop offset="0.55" stop-color="${warm ? '#7a4aa8' : '#3f6ad0'}"/><stop offset="1" stop-color="${warm ? '#f09a8a' : '#9ec4f4'}"/></linearGradient></defs>` + rect('url(#sh)');
    [[120, 420, 70], [420, 470, 90], [800, 400, 80], [640, 120, 50], [210, 130, 44], [930, 520, 110]].forEach((q, i) => { s += cloudCel(((q[0] + t * (6 + i * 2)) % (W + 240)) - 120, q[1], q[2], t, warm); }); return s; };
  const glowEyes = (ch, hs, k = 1, col = '#ffffff') => { if (!ch || !ch.s) return ''; const dx = 25 * hs * ch.s * k, y = ch.hy + 6 * hs * ch.s, r = 10 * hs * ch.s; let s = ''; for (const sd of [-1, 1]) s += `<ellipse cx="${f(ch.hx + sd * dx)}" cy="${f(y)}" rx="${f(r * 0.9)}" ry="${f(r * 1.15)}" fill="${col}" style="filter:drop-shadow(0 0 ${f(r * 0.9)}px ${col})"/>`; return s; };
  const silo = (svg, glow = '#ffb02e') => `<g style="filter:brightness(0) drop-shadow(0 0 3px ${glow})">${svg}</g>`;
  const smokeFg = (t, side = -1) => { let s = ''; for (let i = 0; i < 5; i++) { const x = (side < 0 ? 0 : W) + side * (30 + i * 60) + Math.sin(t * 0.6 + i) * 10, y = H - 20 - i * 14 + Math.sin(t + i) * 4, r = 90 + i * 22; s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.5)}" fill="#0a0408" opacity=".82"/>`; } return s; };
  const embers = (t, n, seed = 1) => { let s = ''; for (let i = 0; i < n; i++) { const x = rnd(i * 3.1 + seed) * W, u = (t * (0.25 + rnd(i + seed) * 0.4) + rnd(i * 5.3 + seed)) % 1, y = H - u * (H + 40), r = 1.2 + rnd(i * 2.3) * 2.6; s += `<circle cx="${f(x + Math.sin(t * 2 + i) * 8)}" cy="${f(y)}" r="${f(r)}" fill="${i % 3 ? '#ffb02e' : '#ff6a2a'}" opacity="${f(Math.sin(u * 3.14) * 0.9)}"/>`; } return s; };
  const vign = (o = 0.6) => C3.vignette(o);
  const gradeHero = () => C3.grade('#5a7aff', 0.16, 'soft-light') + vign(0.5);
  const gradeMenace = () => C3.grade('#ff3a1a', 0.2, 'overlay') + vign(0.7);
  const shake = (t, a) => `translate(${f(noise1(t * 41, 3) * a)},${f(noise1(t * 37, 4) * a)})`;
  // ===================== GANCHO (0 – 6,5 s) =====================
  shot('H1', 0, 0.8, (t, lt, d) => `<rect width="${W}" height="${H}" fill="#050206"/><defs><radialGradient id="h1g" cx="0.5" cy="0.6" r="0.55"><stop offset="0" stop-color="#ff3a1a" stop-opacity="${f(0.6 * clamp(lt / d))}"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#h1g)"/>`);
  // H2 — o sorriso do Gear 5: extremo close, céu azul/violeta (cor do herói), nuvens pintadas, mão sobre os olhos, boca sincronizada com a risada
  shot('H2', 0.8, 3.9, (t, lt, d) => { const e = clamp(env(t) * 2.1), u = E.io(clamp(lt / d)), s = lerp(7.4, 3.5, u), hs = 0.9, ext = 14, mouthL = -208 - ext + (1 - hs) * 30 + 45 * hs, my = lerp(385, 360, u), y = my - mouthL * s, sh = e * 4;
    const ex = Object.assign({}, EXPR.g5laugh, { mo: 1.7 + e * 1.7, mw: lerp(40, 49, e) });
    const ch = drawChar({ cast: 'luffy5', x: 512 + noise1(t * 40, 3) * sh, y: y + noise1(t * 37, 4) * sh, s, flip: 1, t, pose: L0({ lean: -3 - e * 3, headTilt: -5 + e * 3 * Math.sin(t * 22) }), expr: ex, look: [512, 300], turn: 0, light: { ox: 1, oy: -0.7, rim: '#fff2c8' }, propsFn: () => OP.handEye(CAST.luffy5, -4, 0), idle: 1 });
    return skyHero(t) + C3.speedLines(512, 300, t, 36, '#ffffff', 0.25 + 0.3 * e, 150) + ch.svg + C3.rays(512, -40, t, 7, '#ffffff', 0.12) + gradeHero() + (lt < 0.12 ? flash(0.9 * (1 - lt / 0.12)) : ''); });
  // H3 — contra-plongée do Gear 5 inteiro (pose da referência), céu pintado, luz de contorno do sol
  shot('H3', 3.9, 5.4, (t, lt, d) => { const c = C3.cam([{ t: 0, x: -0.5, y: 0.2, z: -3.0, yaw: 8, pitch: 24, roll: -7, fov: 60 }, { t: d, x: 0.2, y: 0.3, z: -3.6, yaw: -2, pitch: 21, roll: 3, fov: 58, e: 'io' }], lt, 0.14);
    const e = Math.sin(t * 20) * 0.5 + 0.5; const it = [C3.char(c, 'luffy5', 0, 0, { flip: 1, t, pose: L0({ lean: -10 + e, headTilt: -8, hipDrop: 10, fL: [-30, 0], fR: [32, 0], hL: [-60, -110], hR: [30, -100], gL: 'open', gR: 'fist' }), expr: Object.assign({}, EXPR.g5laugh, { mo: 1.8 + 0.8 * e }), look: [512, 220], turn: 0, rim: '#fff2c8', propsFn: () => OP.handEye(CAST.luffy5, -4, 0), raw: { squash: 0.01 * e } })];
    return skyHero(t) + R(c, it) + C3.rings(512, 280, (lt * 0.9) % 1, '#fff', 2, 520) + C3.rays(700, 40, t, 8, '#ffffff', 0.14) + gradeHero(); });
  // H4 — Marineford ao pôr do sol: o herói é só um ponto no alto do palco; fumaça preta em primeiro plano (escala)
  shot('H4', 5.4, N0, (t, lt, d) => { const c = C3.cam([{ t: 0, x: 0, y: 3.0, z: -26, yaw: 0, pitch: -1, roll: 0, fov: 50 }, { t: d, x: 0, y: 3.4, z: -19, yaw: 0, pitch: 0, roll: 0, fov: 48, e: 'io' }], lt, 0.04);
    const it = MF3.world(c, t, { crowd: true }); it.push(C3.char(c, 'luffy5', 0, 81, { y: 14.5, t, flip: 1, pose: L0({ hL: [-40, -100], hR: [40, -100] }), expr: EXPR.g5laugh, rim: '#fff2c8' }));
    return R(c, it) + smokeFg(t, -1) + embers(t, 40, 2) + gradeMenace() + flash(lt < 0.07 ? 0.7 * (1 - lt / 0.07) : 0); });
  // ===================== L1: "Quando Akainu tentou matar Ace, um homem de cabelos brancos segurou seu punho" =====================
  shot('L1a', NT(0), NT(2.0), (t, lt, d) => { const z = lerp(1.0, 1.12, E.io(clamp(lt / d))); const c = C3.cam([{ t: 0, x: -0.6, y: 0.4, z: -7.2, yaw: 5, pitch: 10, roll: 3, fov: 54 }, { t: d, x: -0.3, y: 0.9, z: -5.6, yaw: 2, pitch: 14, roll: 0, fov: 50, e: 'io' }], lt, 0.1);
    const pose = A.pose([{ t: 0, lean: 5, hR: [24, -110], hL: [-26, -96] }, { t: d, lean: 3, hR: [92, -176], gR: 'fist', hL: [-26, -96] }], lt);
    const ak = C3.char(c, 'akainu', 0, 0, { flip: 1, t, pose, expr: A.ex([{ t: 0, v: 'grit' }, { t: 1.2, v: 'rage', d: 0.4 }], lt), look: [620, 200], turn: 0.3, rim: '#ffb02e' });
    const u = clamp(lt / d), fx = ak.x + pose.hR[0] * ak.s, fy = ak.y + (pose.hR[1] - 34) * ak.s;
    return sunburst(t, 600, 240, 520) + `<g transform="translate(512,288) scale(${f(z)}) translate(-512,-288)">` + silo(ak.svg) + glowEyes(ak, 0.8) + OP.magma(fx, fy, t, ak.s * 0.55 * lerp(0.7, 1.5, u)) + `</g>` + C3.speedLines(600, 240, t, 30, '#ffe08a', 0.25, 220) + embers(t, 50, 3) + gradeMenace() + flash(lt < 0.1 ? 0.28 * (1 - lt / 0.1) : 0); });
  shot('L1b', NT(2.0), NT(3.85), (t, lt, d) => { const u = E.io(clamp(lt / d)); const ch = drawChar({ cast: 'luffy5', x: lerp(1000, 620, E.out(clamp(lt / (d * 0.8)))), y: 700, s: 2.5, flip: -1, t, pose: L0({ lean: 8, hR: [92, -160], gR: 'open', hL: [-30, -96] }), expr: Object.assign({}, EXPR.g5laugh, { mo: 1.4 }), look: [300, 300], turn: 0.1, light: { ox: -1, oy: -0.7, rim: '#cfe6ff' } });
    const bgRed = sunburst(t, 300, 300, 520), bgBlue = `<g opacity="${f(u)}">${skyHero(t, 1)}</g>`;
    return bgRed + `<g style="mix-blend-mode:normal" opacity="${f(1 - 0.7 * u)}"></g>` + bgBlue + C3.speedLines(700, 300, t, 26, '#ffffff', 0.3 * u, 160) + (u < 0.5 ? silo(ch.svg, '#cfe6ff') : ch.svg) + `<rect x="-40" y="-40" width="${W + 80}" height="${H + 80}" fill="#fff" opacity="${f(0.25 * Math.sin(u * 3.14))}"/>` + gradeHero(); });
  // impacto: fist × mão — rajada de micro-planos
  shot('L1c', NT(3.85), NT(5.14), (t, lt, d) => { const hit = 0.2; const c = C3.cam([{ t: 0, x: 0.05, y: 1.45, z: -2.6, yaw: 0, pitch: 3, roll: -2, fov: 46 }, { t: d, x: 0.0, y: 1.45, z: -3.4, yaw: 0, pitch: 3, roll: 2, fov: 46, e: 'out' }], lt, lt > hit ? 3.6 * Math.exp(-(lt - hit) * 4) : 0.1);
    const a = lt < hit ? lerp(1.0, 0.5, lt / hit) : 0.5; const it = MF3.world(c, t, { crowd: false });
    it.push(C3.char(c, 'akainu', -a, 0, { flip: 1, t, pose: L0({ lean: 3, hR: [92, -176], gR: 'fist', hL: [-26, -96] }), expr: lt < hit ? EXPR.rage : EXPR.shock, look: [300, 300], turn: 0.25, rim: '#ff8a3a' }));
    it.push(C3.char(c, 'luffy5', a + 0.05, -0.2, { flip: -1, t, pose: L0({ lean: lt < hit ? 10 : 3, hR: [92, -160], gR: 'grip', hL: [-30, -96] }), expr: EXPR.g5laugh, look: [260, 300], turn: 0.2, rim: '#e8f4ff' }));
    it.push(C3.sprite(c, 0, 1.5, -0.3, (x, y, k) => OP.magma(x, y, t, k / 150 * 1.8)));
    const u = clamp((lt - hit) / 0.9); let s = R(c, it) + (lt < hit ? C3.speedLines(512, 262, t, 26, '#fff', 0.5, 220) : C3.rings(512, 262, u, '#fff', 3, 700) + C3.speedLines(512, 262, t, 50, '#fff', 0.6, 160 + 200 * u)) + gradeMenace();
    if (lt >= hit && lt < hit + 0.08) return inv(s) + flash(0.2);                // 2 quadros de impacto invertido
    return `<g transform="${shake(t, lt > hit ? 6 * Math.exp(-(lt - hit) * 5) : 0)}">` + s + `</g>` + flash(lt >= hit + 0.08 ? 0.5 * (1 - clamp((lt - hit - 0.08) / 0.5)) : 0); });
  // ===================== L2: "Toda Marineford ficou em silêncio" — tudo congelado, sem trilha =====================
  shot('L2', NT(5.14), NT(7.86), (t, lt, d) => { const c = C3.cam([{ t: 0, x: 0, y: 2.1, z: -14.5, yaw: 0, pitch: 1, roll: 0, fov: 56 }, { t: d, x: 0, y: 2.5, z: -10.5, yaw: 0, pitch: 2, roll: 0, fov: 50, e: 'io' }], lt, 0.0);
    const it = MF3.world(c, t, { crowd: true }); it.push(C3.char(c, 'akainu', -0.5, 0, { flip: 1, t: 0, idle: 0, pose: L0({ lean: 3, hR: [92, -176], gR: 'fist', hL: [-26, -96] }), expr: EXPR.shock, rim: '#ff8a3a' }));
    it.push(C3.char(c, 'luffy5', 0.55, -0.2, { flip: -1, t: 0, idle: 0, pose: L0({ lean: 3, hR: [92, -160], gR: 'grip', hL: [-30, -96] }), expr: EXPR.g5laugh, rim: '#e8f4ff' }));
    return R(c, it) + C3.rings(512, 270, 0.35, '#ffffff', 1, 700) + embers(t, 24, 6) + C3.grade('#6a7aa8', 0.3, 'color') + vign(0.65); });
  // ===================== L3: Barba Branca (6,66 m) e o chapéu =====================
  shot('L3a', NT(7.86), NT(9.35), (t, lt, d) => { const c = C3.cam([{ t: 0, x: 1.8, y: 0.7, z: -13.8, yaw: -7, pitch: 13, roll: 3, fov: 55 }, { t: d, x: 0.5, y: 1.8, z: -10.6, yaw: -2, pitch: 15, roll: 0, fov: 50, e: 'io' }], lt, 0.1);
    const it = MF3.world(c, t, { crowd: true }); [[-3.5, 2.5], [3.8, 1.2], [5.2, -1.2]].forEach(([X, Z], i) => it.push(C3.char(c, ['nami', 'zoro', 'sanji'][i], X, Z, { flip: i % 2 ? -1 : 1, t, pose: L0({}), expr: EXPR.shock, rim: '#ffd9a0' })));
    it.push(C3.char(c, 'barbaBranca', 0, 4, { flip: 1, t, pose: A.pose([{ t: 0, hL: [-40, -90], hR: [40, -90] }, { t: d, lean: 3, hL: [-46, -104], hR: [46, -104], gL: 'fist', gR: 'fist' }], lt), expr: A.ex([{ t: 0, v: 'shock' }, { t: 0.9, v: 'awe', d: 0.3 }], lt), look: [512, 200], turn: -0.15, rim: '#ffd9a0' }));
    return R(c, it) + gradeMenace(); });
  shot('L3b', NT(9.35), NT(10.82), (t, lt, d) => { const sw = Math.sin(t * 2.2) * 5;      // o chapéu de palha, só ele, balançando no vento (cor do herói)
    return skyHero(t, 1) + C3.rays(760, 40, t, 9, '#ffe9b0', 0.18) + `<g transform="translate(${f(450 + lt * 12)},${f(310)}) rotate(${f(-9 + sw)}) scale(${f(5.0 + lt * 0.5)})">${OP.hatStraw(CAST.luffy, 0)}</g>` + embers(t, 20, 8) + gradeHero(); });
  // ===================== L4: Garp e a cicatriz do Luffy =====================
  shot('L4a', NT(10.82), NT(12.0), (t, lt, d) => { const c = C3.cam([{ t: 0, x: -1.2, y: 1.7, z: -5.0, yaw: 10, pitch: 2, roll: -3, fov: 50 }, { t: d, x: -0.3, y: 2.0, z: -3.6, yaw: 4, pitch: 1, roll: 0, fov: 44, e: 'io' }], lt, 0.1);
    const it = MF3.world(c, t, { crowd: false }); const g = C3.char(c, 'garp', 0, 0, { flip: 1, t, pose: L0({ hL: [-44, -100], hR: [44, -100], gL: 'fist', gR: 'fist' }), expr: A.ex([{ t: 0, v: 'shock' }, { t: 0.8, v: 'awe', d: 0.3 }], lt), look: [512, 300], turn: -0.2, rim: '#ffd9a0' }); it.push(g);
    return R(c, it) + gradeMenace(); });
  shot('L4b', NT(12.0), NT(13.7), (t, lt, d) => { const s = lerp(7.4, 8.8, clamp(lt / d)), hs = 0.9, ext = 14, hy0 = -208 - ext + (1 - hs) * 30;      // extremo close do olho + cicatriz do Gear 5
    const ex = A.ex([{ t: 0, v: 'determined' }, { t: 0.7, v: 'tearful', d: 0.4 }], lt);
    const ch = drawChar({ cast: 'luffy5', x: 512 - 25 * hs * s, y: 290 - (hy0 + 30 * hs) * s, s, flip: 1, t, pose: L0({ lean: 0 }), expr: ex, look: [512, 300], turn: 0, light: { ox: 1, oy: -0.7, rim: '#fff2c8' } });
    return skyHero(t) + ch.svg + C3.rays(512, -60, t, 7, '#ffffff', 0.14) + gradeHero() + flash(lt > 0.6 && lt < 0.66 ? 0.22 : 0); });
  // ===================== L5: Ace olha para outra coisa =====================
  shot('L5a', NT(13.7), NT(15.2), (t, lt, d) => { const c = C3.cam([{ t: 0, x: 1.2, y: 9.9, z: 76.9, yaw: -12, pitch: 0, roll: -2, fov: 50 }, { t: d, x: 0.3, y: 9.9, z: 78.1, yaw: -3, pitch: 0, roll: 0, fov: 42, e: 'io' }], lt, 0.12);
    const it = MF3.world(c, t, { crowd: true }); const lk = lerp(500, 40, E.io(clamp((lt - 0.4) / 1.0))); const ac = C3.char(c, 'ace', 0, 81, { y: 9, flip: 1, t, pose: L0({ hL: [-24, -82], hR: [24, -82] }), expr: A.ex([{ t: 0, v: 'shock' }, { t: 1.0, v: 'awe', d: 0.3 }], lt), look: [lk, 300], turn: lerp(0.1, -0.5, E.io(clamp((lt - 0.4) / 1.0))), rim: '#ffd9a0' }); it.push(ac);
    return R(c, it) + gradeMenace(); });
  shot('L5b', NT(15.2), NT(16.42), (t, lt, d) => { const u = E.io(clamp(lt / d)); const c = C3.cam([{ t: 0, x: 0.3, y: 9.9, z: 78.1, yaw: -2, pitch: 0, roll: 0, fov: 42 }, { t: d, x: -2.0, y: 1.2, z: 6.0, yaw: -170, pitch: -4, roll: 6, fov: 56, e: 'in' }], lt, 0.12);   // whip pan até o corpo caído
    const it = MF3.world(c, t, { crowd: true }); it.push(C3.char(c, 'luffyJovem', 0.5, 2.0, { flip: 1, t, rot: -84, pose: L0({}), expr: EXPR.cry, rim: '#ffd9a0' }));
    return R(c, it) + C3.speedLines(512, 262, t, 40, '#fff', 0.18 * Math.sin(u * 3.14), 220) + gradeMenace(); });
  // ===================== L6: o irmão caído =====================
  shot('L6a', NT(16.42), NT(18.55), (t, lt, d) => { const c = C3.cam([{ t: 0, x: 1.8, y: 0.3, z: -3.8, yaw: -12, pitch: 3, roll: 6, fov: 54 }, { t: d, x: 0.5, y: 0.35, z: -2.8, yaw: -4, pitch: 3, roll: 1, fov: 48, e: 'io' }], lt, 0.08);
    const it = MF3.world(c, t, { crowd: true }); const yl = C3.char(c, 'luffyJovem', 1.5, 0.2, { flip: 1, t, rot: -84, pose: L0({}), expr: EXPR.cry, look: [800, 300], turn: 0.2, rim: '#ffd9a0' }); it.push(yl);
    it.push(C3.sprite(c, 0.4, 0.05, 0.1, (x, y, k) => `<g transform="translate(${f(x)},${f(y)}) rotate(-10) scale(${f(k / 190)})">${OP.hatStraw(CAST.luffy, 0)}</g>`));
    return R(c, it) + embers(t, 30, 4) + gradeMenace(); });
  shot('L6b', NT(18.55), NT(19.98), (t, lt, d) => { const s = lerp(3.6, 4.3, clamp(lt / d)), hs = 0.95, hy0 = -208 - 4 + (1 - hs) * 30; const ex = A.ex([{ t: 0, v: 'sad' }, { t: 0.5, v: 'cry', d: 0.4 }], lt);
    const yy = 300 - (hy0 + 20) * s; const ch = drawChar({ cast: 'luffyJovem', x: 512, y: yy, s, flip: 1, t, pose: L0({ headTilt: 6 }), expr: ex, look: [540, 250], turn: 0.1, light: { ox: 1, oy: -0.7, rim: '#ffd9a0' } });
    return `<defs><linearGradient id="l6g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1030"/><stop offset="1" stop-color="#b8402e"/></linearGradient></defs>` + rect('url(#l6g)') + C3.rays(512, 600, t, 9, '#ffd9a0', 0.15) + ch.svg + C3.tears({ s, hx: 512, hy: yy + hy0 * s }, t, 2) + gradeMenace(); });
  // ===================== L7: "Então como era possível existirem dois Luffys?" =====================
  shot('L7a', NT(19.98), NT(21.9), (t, lt, d) => { const c = C3.cam([{ t: 0, x: 0.1, y: 0.1, z: -4.4, yaw: 0, pitch: 20, roll: -4, fov: 58 }, { t: d, x: 0.0, y: 0.15, z: -3.3, yaw: 0, pitch: 22, roll: 0, fov: 54, e: 'io' }], lt, 0.05);      // ponto de vista do Luffy jovem, no chão, olhando para cima
    const it = [C3.char(c, 'luffy5', 0.2, 0, { flip: -1, t, pose: A.pose([{ t: 0, lean: -1, hL: [-34, -100], hR: [36, -100] }, { t: d, lean: 2, hL: [-50, -118], hR: [50, -118] }], lt), expr: A.ex([{ t: 0, v: 'awe' }, { t: 1.3, v: 'tearful', d: 0.4 }], lt), look: [512, 400], turn: 0.1, rim: '#fff2c8' })];
    return skyHero(t, 1) + R(c, it) + C3.rays(512, 0, t, 9, '#ffffff', 0.18) + gradeHero(); });
  shot('L7b', NT(21.9), NT(23.48), (t, lt, d) => { const u = E.io(clamp(lt / d)); const cs = lerp(1.0, 1.1, u);     // dois Luffys lado a lado, tela dividida pela luz (azul × vermelho)
    const a = drawChar({ cast: 'luffyJovem', x: 270, y: 560, s: 1.7 * cs, flip: 1, t, pose: L0({ hL: [-36, -84], hR: [36, -84] }), expr: A.ex([{ t: 0, v: 'cry' }, { t: 0.8, v: 'awe', d: 0.3 }], lt), look: [700, 300], turn: 0.3, light: { ox: 1, oy: -0.7, rim: '#ffd9a0' } });
    const b = drawChar({ cast: 'luffy5', x: 760, y: 560, s: 1.7 * cs, flip: -1, t, pose: L0({ hL: [-34, -100], hR: [36, -100] }), expr: A.ex([{ t: 0, v: 'awe' }, { t: 0.8, v: 'tearful', d: 0.3 }], lt), look: [300, 300], turn: -0.3, light: { ox: -1, oy: -0.7, rim: '#cfe6ff' } });
    return `<defs><clipPath id="cl"><rect x="0" y="0" width="512" height="${H}"/></clipPath><clipPath id="cr"><rect x="512" y="0" width="512" height="${H}"/></clipPath></defs><g clip-path="url(#cl)">${sunburst(t, 270, 280, 480)}${a.svg}</g><g clip-path="url(#cr)">${skyHero(t)}${b.svg}</g><rect x="510" y="-10" width="4" height="${H + 20}" fill="#fff" opacity=".9"/>` + vign(0.55) + (lt < 0.1 ? flash(0.6 * (1 - lt / 0.1)) : ''); });
  // ===================== L8: "E se o Luffy atual ... pudesse voltar ao dia em que perdeu seu irmão?" =====================
  const sea = (t, c) => { const it = [C3.sky(c, [[0, '#1c1442'], [0.5, '#a63a5a'], [1, '#ffb27a']], ['#2a2a5a', '#0a0a22'])]; it.push(C3.sprite(c, 10, 6, 400, (x, y, k) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(30 * k)}" fill="#ffd9a0"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(100 * k)}" fill="#ffb066" opacity=".3" style="mix-blend-mode:screen"/>`));
    for (let i = 0; i < 24; i++) it.push({ z: 1e8 - i, svg: C3.line3(c, [-60, 0, 6 + i * 6], [60, 0, 6 + i * 6], '#ffb27a', 0.8 + 3 / (1 + i * 0.3), 0.12 + 0.2 * Math.sin(t * 1.5 + i)) }); return it; };
  shot('L8a', NT(23.48), NT(25.9), (t, lt, d) => { const k = Math.floor(lt / 0.8) % 3, c = C3.cam([{ t: 0, x: -3, y: 0.7, z: -7, yaw: 18, pitch: 3, roll: -3, fov: 55 }, { t: d, x: 0.2, y: 1.2, z: -5.2, yaw: 3, pitch: 4, roll: 0, fov: 50, e: 'io' }], lt, 0.04);   // a jornada: proa do navio em silhueta contra o sol
    const it = sea(t, c); it.push(C3.box(c, -3.2, 3.2, 0, 0.8, -2, 4, '#2a1a2a')); it.push(C3.box(c, -0.2, 0.2, 0.8, 4.2, 1, 1.4, '#1a1018'));
    const lc = C3.char(c, 'luffy', -0.1, 1.2, { y: 0.8, flip: 1, t, pose: L0({ lean: 1, hL: [-34, -92], hR: [34, -92] }), expr: A.ex([{ t: 0, v: 'calm' }, { t: 1.4, v: 'smug', d: 0.5 }], lt), look: [512, 220], turn: 0.1, rim: '#ffb066' }); it.push({ z: lc.z, svg: silo(lc.svg, '#ffb066') });
    return R(c, it) + C3.rays(600, 160, t, 8, '#ffd9a0', 0.14) + embers(t, 20, 5) + C3.grade('#ff9a4a', 0.16, 'overlay') + vign(0.6); });
  shot('L8b', NT(25.9), NT(27.64), (t, lt, d) => { const s = lerp(3.8, 4.6, clamp(lt / d)), hs = 0.9, ext = 14, hy0 = -208 - ext + (1 - hs) * 30;      // o poder: Gear 5 em nuvens violeta, olhar decidido
    const yy = 290 - (hy0 + 20) * s; const ch = drawChar({ cast: 'luffy5', x: 512, y: yy, s, flip: 1, t, pose: L0({ hL: [-40, -100], hR: [40, -100] }), expr: A.ex([{ t: 0, v: 'determined' }, { t: 1.0, v: 'g5laugh', d: 0.4 }], lt), look: [512, 300], turn: 0, light: { ox: 1, oy: -0.7, rim: '#fff2c8' } });
    return skyHero(t, 1) + OP.aura5(512, 300, t, 3.0) + ch.svg + C3.speedLines(512, 300, t, 24, '#ffffff', 0.2, 200) + gradeHero(); });
  shot('L8c', NT(27.64), NT(30.4), (t, lt, d) => { const u = clamp(lt / d), rew = clamp(lt / 0.7);    // "pudesse voltar ao dia em que perdeu seu irmão": o tempo "rebobina" e cai no dia da morte (silhuetas em vermelho)
    const ace = drawChar({ cast: 'ace', x: 360, y: 540, s: 1.5, flip: 1, t, pose: L0({ lean: lerp(0, -9, E.io(clamp((lt - 0.9) / 1.2))), hL: [-30, -80], hR: [30, -80] }), expr: EXPR.calm, look: [900, 300], turn: 0.2 });
    const ak = drawChar({ cast: 'akainu', x: 700, y: 540, s: 1.05, flip: -1, t, pose: L0({ lean: 4, hR: [92, -176], gR: 'fist' }), expr: EXPR.rage, look: [200, 300], turn: 0.2 });
    let s = sunburst(t, 520, 300, 560) + silo(ace.svg) + silo(ak.svg) + glowEyes(ak, 0.8) + C3.rings(512, 300, (t * 0.6) % 1, '#ffb02e', 2, 600);
    s += `<circle cx="${f(lerp(690, 440, E.io(clamp((lt - 0.4) / 1.4))))}" cy="260" r="${f(lerp(22, 70, E.io(clamp((lt - 0.4) / 1.4))))}" fill="#ffd23a" style="filter:drop-shadow(0 0 20px #ffb02e)"/>`;
    const rewind = rew < 1 ? C3.speedLines(512, 288, t, 40, '#9ec4f4', 0.5 * (1 - rew), 100) + `<rect x="-40" y="-40" width="${W + 80}" height="${H + 80}" fill="#9ec4f4" opacity="${f(0.5 * (1 - rew))}" style="mix-blend-mode:screen"/>` : '';
    return s + rewind + gradeMenace(); });
  // ===================== L9: "Será que ele conseguiria mudar a história?" =====================
  shot('L9', NT(30.4), NT(32.36), (t, lt, d) => { const s = lerp(4.0, 5.0, clamp(lt / d)), hs = 0.9, ext = 14, hy0 = -208 - ext + (1 - hs) * 30; const yy = 270 - (hy0 + 20) * s;
    const ch = drawChar({ cast: 'luffy5', x: 512, y: yy, s, flip: 1, t, pose: L0({ headTilt: -4 }), expr: A.ex([{ t: 0, v: 'worry' }, { t: 1.1, v: 'determined', d: 0.5 }], lt), look: [560, 120], turn: 0.12, light: { ox: 1, oy: -0.7, rim: '#fff2c8' } });
    return skyHero(t) + C3.rays(560, -40, t, 9, '#ffffff', 0.2 + 0.1 * lt) + ch.svg + embers(t, 12, 9) + gradeHero(); });
  // ===================== L10: título =====================
  shot('L10', NT(32.36), 45, (t, lt, d) => { const hit = NT(35.2) - NT(32.36), k = E.spring2(clamp((lt - hit) / 0.7)), a = clamp((lt - hit) / 0.3);
    const c = C3.cam([{ t: 0, x: 0, y: 3.6, z: -21, yaw: 0, pitch: 0, roll: 0, fov: 50 }, { t: d, x: 0, y: 4.2, z: -15, yaw: 0, pitch: 1, roll: 0, fov: 48, e: 'io' }], lt, 0.03);
    const it = MF3.world(c, t, { crowd: true }); it.push(C3.char(c, 'luffy5', 0, 81, { y: 14.5, t, flip: 1, pose: L0({ hL: [-40, -100], hR: [40, -100] }), expr: EXPR.g5laugh, rim: '#fff2c8' }));
    let s = R(c, it) + gradeMenace() + embers(t, 40, 7) + rect('#000', 0.35 * a);
    s += `<g transform="translate(512,${f(250 + (1 - k) * 30)}) scale(${f(0.85 + 0.15 * k)})" opacity="${f(a)}"><text text-anchor="middle" y="-6" font-family="Inter" font-weight="800" font-size="98" fill="#fff" stroke="#1a1030" stroke-width="15" paint-order="stroke" letter-spacing="3">LUFFY DO FUTURO</text></g><g opacity="${f(clamp((lt - hit - 0.7) / 0.6))}">${T(512, 322, 'uma realidade alternativa de One Piece', 28, '#ffd9a0', 700)}</g>`;
    return s + flash(lt > hit && lt < hit + 0.12 ? 0.7 * (1 - (lt - hit) / 0.12) : 0) + rect('#000', clamp((lt - (d - 1.2)) / 1.0)); });
  G.STORYX = { SHOTS: SH };
})(window);
