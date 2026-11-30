// art_g5.js — ilustrações desenhadas à mão (SVG) para os planos-chave de "Luffy do Futuro": rosto do Gear 5 (sorriso + mão sobre os olhos),
// mão genérica, punho de magma, "segurar o punho" e cartão de título. Proporção e traço pensados a partir do clipe de referência (não chibi).
(function (G) {
  const { f, lerp, clamp, E, rnd, noise1 } = G.L; const ART = {};
  const INK = '#1f1830', SK = '#f6d6b4', SK2 = '#e6b48c', SK3 = '#c98a66', WH = '#fbfcff', WH2 = '#d6def2', CR = '#f7e8b8';
  const P = (d, fill, sw = 3.2, st = INK, extra = '') => `<path d="${d}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const C = (x, y, r, fill, sw = 0, st = INK) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" stroke="${sw ? st : 'none'}" stroke-width="${sw}"/>`;
  // nuvem/pelúcia: duas passadas (contorno + preenchimento) para fundir os bolinhos
  const puffs = (pts, fill, sw = 4, inner) => pts.map(p => C(p[0], p[1], p[2] + sw * 0.5, INK)).join('') + pts.map(p => C(p[0], p[1], p[2], fill)).join('') + (inner || '');
  // ---------- mão (aberta) ----------
  // desenha uma mão aberta com 4 dedos + polegar, centrada na palma; ang em graus; sc = escala; fingers = abertura (0..1) dos dedos
  ART.hand = (x, y, ang, sc, o = {}) => { const sk = o.skin || SK, sh = o.shade || SK2, fg = o.fan === undefined ? 1 : o.fan; let s = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)}) scale(${f(sc)})">`;
    const lens = [86, 102, 96, 74], xs = [-42, -14, 14, 42], an = [-17, -6, 5, 16];
    // dedos (por trás da palma)
    for (let i = 0; i < 4; i++) { const a = an[i] * fg, L = lens[i], w = 17 - (i === 3 ? 2 : 0);
      s += `<g transform="translate(${xs[i]},-26) rotate(${f(a)})">` + P(`M${-w},0 L${-w + 1},${-L + w} Q${-w},${-L - 4} 0,${-L - 6} Q${w},${-L - 4} ${w - 1},${-L + w} L${w},0Z`, sk, 3) + `<path d="M${-w + 4},${-L * 0.36} q${w - 4},4 ${2 * w - 8},0 M${-w + 4},${-L * 0.68} q${w - 4},4 ${2 * w - 8},0" stroke="${SK3}" stroke-width="2" fill="none" opacity=".8"/><path d="M${-w * 0.45},${-L + 6} q${w * 0.45},-6 ${w * 0.9},0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".55"/></g>`; }
    // palma
    s += P(`M-58,-30 Q-62,-34 -44,-40 L46,-40 Q64,-34 60,-26 Q64,10 40,44 Q10,66 -18,56 Q-56,36 -58,-30Z`, sk, 3.4) + `<path d="M-44,-4 q40,22 92,0 M-40,18 q30,14 70,2" stroke="${SK3}" stroke-width="2.4" fill="none" opacity=".7"/><path d="M-50,-26 Q-52,16 -24,48" stroke="${sh}" stroke-width="9" fill="none" opacity=".55" stroke-linecap="round"/>`;
    // polegar
    s += `<g transform="translate(52,22) rotate(${f(62 * fg)})">` + P(`M-20,6 Q-22,-40 -2,-52 Q20,-44 20,6Z`, sk, 3) + `<path d="M-10,-22 q10,5 20,0" stroke="${SK3}" stroke-width="2" fill="none"/><path d="M-4,-40 q6,-6 12,-2" stroke="#fff" stroke-width="2.4" fill="none" opacity=".6"/></g>`;
    return s + '</g>'; };
  // ---------- rosto do Gear 5 ----------
  // o: { cx, cy, s, t, mouth(0..1), eyes:'hand'|'arc'|'open', tilt, sway }
  ART.g5Face = (o) => { const t = o.t || 0, m = clamp(o.mouth === undefined ? 0.8 : o.mouth), eyes = o.eyes || 'hand', sw = o.sway || 0;
    let g = `<g transform="translate(${f(o.cx)},${f(o.cy)}) rotate(${f((o.tilt || 0) + sw)}) scale(${f(o.s)})">`;
    // --- cabelo-nuvem de fundo (mais volumoso e em ondas) ---
    const hair = [[-205, -30, 78], [-228, -118, 70], [-176, -205, 84], [-92, -262, 92], [8, -286, 96], [112, -256, 90], [190, -196, 80], [226, -104, 72], [214, -10, 62], [-96, -150, 96], [60, -170, 104], [0, -70, 120]].map((p, i) => [p[0] + Math.sin(t * 2.1 + i) * 3.5, p[1] + Math.cos(t * 1.7 + i) * 3, p[2]]);
    const swirl = hair.slice(0, 11).map((p, i) => `<path d="M${f(p[0] - p[2] * 0.4)},${f(p[1] + p[2] * 0.1)} q${f(p[2] * 0.4)},${f(-p[2] * 0.55)} ${f(p[2] * 0.8)},${f(-p[2] * 0.05)} q${f(-p[2] * 0.3)},${f(p[2] * 0.4)} ${f(-p[2] * 0.7)},${f(p[2] * 0.2)}" stroke="${WH2}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`).join('');
    g += puffs(hair, WH, 5, swirl);
    // --- corpo: casaco branco com gola de pelúcia dourada e peito à mostra ---
    g += P(`M-360,330 C-330,226 -190,186 -84,168 L84,168 C190,186 330,226 360,330Z`, WH, 4) + `<path d="M-250,300 q40,-60 90,-100 M-150,320 q30,-60 70,-110 M250,300 q-40,-60 -90,-100 M150,320 q-30,-60 -70,-110" stroke="${WH2}" stroke-width="5" fill="none" opacity=".8"/>`;
    g += P(`M-64,170 L0,300 L64,170Z`, SK, 4) + `<path d="M-30,206 L26,262 M30,206 L-26,262" stroke="#b25a4a" stroke-width="7" stroke-linecap="round" opacity=".85"/><path d="M-44,194 q44,26 88,0" stroke="${SK3}" stroke-width="3" fill="none" opacity=".7"/>`;
    // pescoço e sombra sob o queixo
    g += P(`M-62,110 L-60,186 Q0,214 60,186 L62,110Z`, SK, 4) + `<path d="M-60,150 Q0,190 60,150 L60,186 Q0,214 -60,186Z" fill="${SK2}" opacity=".8"/>`;
    // --- cabeça ---
    g += `<ellipse cx="-142" cy="14" rx="28" ry="40" fill="${SK}" stroke="${INK}" stroke-width="4"/><ellipse cx="142" cy="14" rx="28" ry="40" fill="${SK}" stroke="${INK}" stroke-width="4"/>`;
    g += P(`M-140,-58 C-156,12 -146,84 -100,128 C-62,164 62,164 100,128 C146,84 156,12 140,-58 C124,-126 -124,-126 -140,-58Z`, SK, 5);
    g += `<path d="M-132,-20 C-146,30 -128,100 -92,128 C-60,152 -20,160 0,160 C-60,150 -120,90 -132,-20Z" fill="${SK2}" opacity=".7"/>`;
    // hachuras de sombra (traço de mangá) no maxilar e têmporas
    for (let i = 0; i < 6; i++) g += `<path d="M${-132 + i * 9},${40 + i * 14} l-12,10" stroke="${SK3}" stroke-width="2.2" opacity=".75"/><path d="M${132 - i * 9},${40 + i * 14} l12,10" stroke="${SK3}" stroke-width="2.2" opacity=".5"/>`;
    // --- olhos ---
    if (eyes === 'arc') g += `<path d="M-100,-12 q40,-50 80,0 M20,-12 q40,-50 80,0" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-100,-12 l-14,-6 M100,-12 l14,-6" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
    if (eyes === 'open') g += `<ellipse cx="-58" cy="-12" rx="40" ry="46" fill="#fff" stroke="${INK}" stroke-width="4"/><ellipse cx="58" cy="-12" rx="40" ry="46" fill="#fff" stroke="${INK}" stroke-width="4"/>${C(-52, -8, 11, INK)}${C(64, -8, 11, INK)}`;
    const bw = o.brow || 0; if (eyes !== 'hand') g += `<g transform="rotate(${bw} -58 -66)"><path d="M-108,-62 q52,-26 100,-4" stroke="#cfd6ec" stroke-width="12" fill="none" stroke-linecap="round"/></g><g transform="rotate(${-bw} 58 -66)"><path d="M8,-66 q48,-22 100,4" stroke="#cfd6ec" stroke-width="12" fill="none" stroke-linecap="round"/></g>`;
    // --- nariz, cicatriz, bochechas ---
    g += `<path d="M-12,34 q12,16 24,0" stroke="${SK3}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M6,-4 q-6,24 4,38" stroke="#fff" stroke-width="4" fill="none" opacity=".4" stroke-linecap="round"/>`;
    g += `<path d="M64,40 q22,8 44,0 M72,34 l0,16 M86,38 l0,16 M100,36 l0,16" stroke="#8a4a3a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    g += `<ellipse cx="-96" cy="62" rx="26" ry="14" fill="#f08a7a" opacity=".38"/><ellipse cx="96" cy="62" rx="26" ry="14" fill="#f08a7a" opacity=".38"/>`;
    // --- boca: sorriso enorme (dentes de cima em grade, dentes de baixo e língua quando abre) ---
    const W2 = 118, yc = 74, dep = 24 + m * 96, cu = (x) => 1 - (x / W2) * (x / W2);
    const mouth = `M${-W2},${yc} Q0,${yc - 40} ${W2},${yc} Q${W2 * 0.9},${yc + dep * 1.25} 0,${yc + dep * 1.4} Q${-W2 * 0.9},${yc + dep * 1.25} ${-W2},${yc}Z`;
    if (o.closed) { g += `<path d="M-96,70 Q0,${f(70 + 26 + (o.smileDepth || 0))} 96,70" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-104,56 q-14,4 -22,-12 M104,56 q14,4 22,-12" stroke="${SK3}" stroke-width="4" fill="none" stroke-linecap="round"/>`; }
    else {
    g += `<defs><clipPath id="mclip"><path d="${mouth}"/></clipPath></defs>` + P(mouth, '#7a1f2a', 5);
    let teeth = '';
    for (let i = 0; i < 12; i++) { const x = -W2 + 8 + i * 19.4, yt = yc - 40 * cu(x + 9.7) * 0.74 - 2; teeth += `<rect x="${f(x)}" y="${f(yt)}" width="18" height="${f(26 + 4 * cu(x))}" rx="5" fill="#fff" stroke="${INK}" stroke-width="2.2"/>`; }
    if (m > 0.4) for (let i = 0; i < 9; i++) { const x = -W2 * 0.78 + i * 17.4, yb = yc + dep * 1.35 * cu(x) * 0.78 - 16; teeth += `<rect x="${f(x)}" y="${f(yb - 18)}" width="16" height="22" rx="5" fill="#fff" stroke="${INK}" stroke-width="2.2"/>`; }
    g += `<g clip-path="url(#mclip)"><ellipse cx="0" cy="${f(yc + dep * 1.05)}" rx="${f(W2 * 0.55)}" ry="${f(14 + 26 * m)}" fill="#e8707a" stroke="#b44a58" stroke-width="3"/>${teeth}</g>` + P(mouth, 'none', 5);
    g += `<path d="M-128,52 q-24,-4 -30,-34 M128,52 q24,-4 30,-34" stroke="${SK3}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    }
    // --- mão sobre os olhos + antebraço com manga branca e punho de pelúcia ---
    if (eyes === 'hand') { g += `<g>` + P(`M-300,330 C-240,250 -170,170 -94,110 L-34,150 C-110,210 -170,290 -170,340Z`, WH, 4) + `<path d="M-244,270 q30,-20 60,-50 M-200,300 q26,-20 50,-48" stroke="${WH2}" stroke-width="5" fill="none"/>`
        + puffs([[-86, 128, 26], [-60, 150, 26], [-112, 106, 24], [-38, 168, 22]], CR, 4) + ART.hand(6, -34, -20, 1.36) + `</g>`; }
    g += `<path d="M-150,-96 C-60,-142 60,-142 150,-96" stroke="#fff" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round"/>`;
    return g + '</g>'; };
  // ---------- punho de magma (rochas rachadas incandescentes) ----------
  ART.fist = (x, y, sc, t, o = {}) => { const k = o.glow === undefined ? 1 : o.glow; let g = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(o.ang || 0)}) scale(${f(sc)})">`;
    g += `<circle r="${f(150 * k)}" fill="#ff7a1a" opacity=".35" style="mix-blend-mode:screen"/><circle r="${f(96 * k)}" fill="#ffb02e" opacity=".5" style="mix-blend-mode:screen"/>`;
    g += `<defs><radialGradient id="mg${o.id || 0}" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#ffe9a0"/><stop offset="0.5" stop-color="#ff8a1a"/><stop offset="1" stop-color="#7a1608"/></radialGradient></defs>`;
    g += P(`M-84,-20 Q-92,-74 -34,-84 Q8,-96 52,-80 Q96,-66 90,-14 Q96,40 56,74 Q0,100 -56,76 Q-92,50 -84,-20Z`, `url(#mg${o.id || 0})`, 5);
    g += `<path d="M-60,-56 q20,-12 40,0 M-8,-70 q22,-8 44,2 M42,-52 q18,0 30,14" stroke="#3a0a04" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + 0.4, r0 = 14, r1 = 64 + rnd(i * 3.3) * 22; g += `<path d="M${f(Math.cos(a) * r0)},${f(Math.sin(a) * r0)} l${f(Math.cos(a + 0.2) * (r1 - r0) * 0.5)},${f(Math.sin(a + 0.2) * (r1 - r0) * 0.5)} l${f(Math.cos(a - 0.1) * (r1 - r0) * 0.5)},${f(Math.sin(a - 0.1) * (r1 - r0) * 0.5)}" stroke="#2a0602" stroke-width="${f(3 + rnd(i) * 2)}" fill="none" stroke-linecap="round"/>`; }
    for (let i = 0; i < 6; i++) { const u = (t * 0.8 + i / 6) % 1; g += `<path d="M${f(-50 + i * 20)},${f(60 + u * 70)} q4,12 0,20 q-6,-8 0,-20Z" fill="#ff9a2e" opacity="${f(0.9 * (1 - u))}"/>`; }
    return g + '</g>'; };
  // ---------- o instante em que o Gear 5 SEGURA o punho de Akainu (mão envolvendo o punho) ----------
  ART.grip = (t, u = 1, shake = 0) => { const sx = noise1(t * 60, 3) * shake, sy = noise1(t * 55, 4) * shake; let g = `<g transform="translate(${f(sx)},${f(sy)})">`;
    g += `<circle cx="512" cy="300" r="${f(260 + 40 * u)}" fill="#ff7a1a" opacity=".3" style="mix-blend-mode:screen"/>`;
    // antebraço de Akainu (manga vinho + punho branco do casaco) vindo da esquerda
    g += P(`M-30,340 L360,252 L400,360 L-30,470Z`, '#8a1f1f', 5) + P(`M300,240 L376,226 L420,356 L344,372Z`, '#f4f4f0', 5) + `<path d="M40,360 q60,-40 140,-60 M10,420 q80,-50 180,-70" stroke="#5a1010" stroke-width="5" fill="none" opacity=".8"/>`;
    g += ART.fist(500, 300, 1.55, t, { id: 1, glow: 1 + 0.3 * u });
    // antebraço do Gear 5 (manga branca, punho de pelúcia) vindo da direita
    g += P(`M1060,150 L700,236 L726,372 L1060,330Z`, WH, 5) + `<path d="M900,210 q-60,20 -140,40 M920,300 q-80,10 -160,30" stroke="${WH2}" stroke-width="6" fill="none"/>`;
    g += puffs([[690, 256, 34], [700, 296, 36], [710, 338, 34], [704, 224, 30]], CR, 5);
    // dedos envolvendo o punho por cima e polegar por baixo (a mão se fecha com u)
    const cl = lerp(0.2, 1, E.io(clamp(u)));
    for (let i = 0; i < 4; i++) { const bx = 650 - i * 6, by = 246 + i * 34, ang = lerp(-10, 200 + i * 4, cl) - 0, len = 120 - i * 8; g += `<g transform="translate(${f(bx)},${f(by)}) rotate(${f(180 + lerp(10, 18, i / 3) * (1 - cl) - i * 2)}) "><rect x="0" y="-18" width="${f(len * (0.55 + 0.45 * cl))}" height="36" rx="18" fill="${SK}" stroke="${INK}" stroke-width="4.5"/><path d="M${f(len * 0.3)},-14 v28 M${f(len * 0.58)},-14 v28" stroke="${SK3}" stroke-width="2.6"/><rect x="${f(len * (0.55 + 0.45 * cl) - 26)}" y="-14" width="22" height="22" rx="9" fill="#fbe9d4" opacity=".65"/></g>`; }
    g += `<g transform="translate(570,380) rotate(${f(200 + 14 * (1 - cl))})"><rect x="0" y="-19" width="${f(118 * (0.6 + 0.4 * cl))}" height="38" rx="19" fill="${SK}" stroke="${INK}" stroke-width="4.5"/></g>`;
    return g + '</g>'; };
  // ---------- cartão de título ----------
  ART.title = (t, lt, o = {}) => { const W = 1024, H = 576, k = E.spring2(clamp(lt / 0.8)), a = clamp(lt / 0.35); let s = `<defs><radialGradient id="tt0" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stop-color="#6a3aa8"/><stop offset="0.55" stop-color="#241a66"/><stop offset="1" stop-color="#07040f"/></radialGradient><linearGradient id="tt1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="#ffe9a8"/><stop offset="1" stop-color="#ffb02e"/></linearGradient></defs><rect x="-40" y="-40" width="${W + 80}" height="${H + 80}" fill="url(#tt0)"/>`;
    // espiral de nuvem (símbolo do Gear 5) girando atrás do título + anéis de luz
    for (let i = 0; i < 3; i++) { const r = 150 + i * 90 + Math.sin(t + i) * 6; s += `<circle cx="512" cy="270" r="${f(r)}" fill="none" stroke="#fff" stroke-width="${f(3 - i * 0.7)}" opacity="${f(0.22 - i * 0.05)}"/>`; }
    let spi = ''; for (let j = 0; j < 90; j++) { const a2 = j * 0.22 + t * 0.35, r = 14 + j * 2.5; spi += `${j ? 'L' : 'M'}${f(512 + Math.cos(a2) * r)},${f(270 + Math.sin(a2) * r * 0.78)}`; }
    s += `<path d="${spi}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".18"/>`;
    for (let i = 0; i < 14; i++) { const x = rnd(i * 3.7) * W, y = 80 + rnd(i * 5.1) * 420, r = 28 + rnd(i * 2.3) * 60; s += `<g opacity=".16"><ellipse cx="${f(x + Math.sin(t * 0.5 + i) * 14)}" cy="${f(y)}" rx="${f(r * 1.6)}" ry="${f(r)}" fill="#cfc2ff"/></g>`; }
    // sol/flare e raios
    s += `<circle cx="512" cy="250" r="${f(120 + 16 * Math.sin(t * 3))}" fill="#ffd9a0" opacity=".2" style="mix-blend-mode:screen"/>` + G.C3.rays(512, 250, t, 11, '#ffffff', 0.1);
    // título com degradê, contorno grosso e brilho
    s += `<g transform="translate(512,${f(268 + (1 - k) * 36)}) scale(${f(0.84 + 0.16 * k)})" opacity="${f(a)}" style="filter:drop-shadow(0 0 18px rgba(255,200,120,.7))"><text text-anchor="middle" y="-24" font-family="Inter" font-weight="800" font-size="104" fill="url(#tt1)" stroke="#1a1030" stroke-width="16" paint-order="stroke" letter-spacing="6">LUFFY</text><text text-anchor="middle" y="82" font-family="Inter" font-weight="800" font-size="104" fill="url(#tt1)" stroke="#1a1030" stroke-width="16" paint-order="stroke" letter-spacing="6">DO FUTURO</text></g>`;
    s += `<g opacity="${f(clamp((lt - 0.8) / 0.6))}"><text x="512" y="432" text-anchor="middle" font-family="Inter" font-weight="700" font-size="26" fill="#ffd9a0" letter-spacing="9">UMA REALIDADE ALTERNATIVA DE ONE PIECE</text><path d="M300,452 H724" stroke="#ffd9a0" stroke-width="2" opacity=".6"/></g>`;
    for (let i = 0; i < 24; i++) { const x = rnd(i * 3.1) * W, u = (t * 0.3 + rnd(i * 7.7)) % 1, y = H - u * (H + 40), r = 1.5 + rnd(i) * 3; s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#ffd9a0" opacity="${f(Math.sin(u * 3.14) * 0.8)}"/>`; }
    return s + G.C3.vignette(0.55); };

  // ---------- o Gear 5 visto de COSTAS: cabelo-nuvem, gola de pelúcia, casaco branco e o CHAPÉU DE PALHA pendurado pelo cordão ----------
  ART.backHat = (o) => { const t = o.t || 0, sw = Math.sin(t * 1.7) * 2.2; let g = `<g transform="translate(${f(o.cx)},${f(o.cy)}) rotate(${f(o.tilt || 0)}) scale(${f(o.s)})">`;
    const hair = [[-200, -70, 92], [-250, -170, 80], [-170, -250, 92], [-70, -300, 100], [50, -318, 106], [160, -270, 98], [230, -176, 82], [210, -70, 90], [-110, -160, 110], [90, -170, 112], [0, -60, 130]].map((p, i) => [p[0] + Math.sin(t * 2 + i) * 3, p[1] + Math.cos(t * 1.6 + i) * 3, p[2]]);
    const curls = hair.slice(0, 10).map(p => `<path d="M${f(p[0] - p[2] * 0.45)},${f(p[1] + p[2] * 0.2)} q${f(p[2] * 0.35)},${f(-p[2] * 0.6)} ${f(p[2] * 0.85)},${f(-p[2] * 0.1)}" stroke="${WH2}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`).join('') + `<path d="M-120,-30 Q0,40 120,-30" stroke="#bcc8e6" stroke-width="9" fill="none" opacity=".7" stroke-linecap="round"/>`;
    g += puffs(hair, WH, 5, curls);
    g += P(`M-48,40 Q-52,118 -46,136 Q0,156 46,136 Q52,118 48,40Z`, SK2, 4);                                           // nuca
    g += P(`M-520,540 L-520,270 Q-500,184 -310,152 L-120,138 L-60,128 L60,128 L120,138 L310,152 Q500,184 520,270 L520,540Z`, WH, 4.4) + `<path d="M-300,160 q-30,160 -26,380 M300,160 q30,160 26,380" stroke="#9aa6c8" stroke-width="6" fill="none" opacity=".8"/>` + `<path d="M0,134 L0,520 M-200,250 q-24,120 -12,260 M200,250 q24,120 12,260 M-320,320 q-16,90 -10,190 M320,320 q16,90 10,190 M-110,170 q-30,80 -44,220 M110,170 q30,80 44,220" stroke="${WH2}" stroke-width="5" fill="none"/>`;
    g += puffs([-150, -110, -70, -30, 10, 50, 90, 130, 168].map((x, i) => [x, 132 + 10 * Math.cos((x / 170) * 1.4) + (i % 2) * 4, 24]), CR, 4);   // gola de pelúcia
    // cordão do chapéu
    g += `<path d="M-46,140 C-60,200 -34,250 -14,300 M46,140 C60,200 34,250 14,300" stroke="#a0782e" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    // o chapéu pendurado nas costas
    g += `<g transform="translate(${f(sw * 2)},360) rotate(${f(-4 + sw)}) scale(2.0)">${G.OP.hatStraw(G.CH.CAST.luffy, 0)}</g>`;
    if (o.glint) { const k = o.glint; g += `<path d="M-60,330 L0,${f(330 - 54 * k)} L60,330 L0,${f(330 + 54 * k)}Z" fill="#fff" opacity="${f(0.85 * k)}" style="filter:drop-shadow(0 0 14px #fff)"/>`; }
    return g + '</g>'; };
  G.ART = ART;
})(window);
