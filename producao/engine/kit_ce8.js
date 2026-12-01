// kit_ce8.js — banheiro v2 (sala com paredes laterais em perspectiva, pias, espelho, janela, 3 boxes com divisórias, porta com "raio-X" para ver quem está dentro, vaso encostado),
// rosto vermelho/roxo recortado na cabeça (sem manchas sobre os óculos) e bochecha inflada.
(function (G) {
  const { f, rnd, E, clamp, lerp, shade, NAVY } = G.L; const { R, C, lg } = G.SETS; const CH = G.CH, { CAST, path, ell } = CH; const CE = G.CE;
  const O = (c = NAVY, w = 3.4) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const poly = (pts, fill, st = NAVY, sw = 3.4, ex = '') => `<polygon points="${pts.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="${fill}" ${st ? O(st, sw) : ''} ${ex}/>`;
  const VP = [288, 300];
  // parede esquerda: u∈[0,1] (fundo→frente), v∈[0,1] (chão→teto)
  const LW = (u, v) => { const x = 130 * (1 - u), yf = 580 + 230 * u, yt = 100 - 165 * u; return [x, yf + (yt - yf) * v]; };
  const RW = (u, v) => { const p = LW(u, v); return [576 - p[0], p[1]]; };
  const quad = (W, u0, u1, v0, v1) => [W(u0, v0), W(u1, v0), W(u1, v1), W(u0, v1)];
  CE.SCN.banheiro = (t, o = {}) => { const y0 = 580; let s = `<rect width="576" height="1024" fill="#cfe4ea"/>`;
    // parede do fundo (azulejos) 130..446
    s += R(130, -20, 316, 600, '#d8ebf0', 0, NAVY, 3); for (let i = 0; i < 7; i++) s += `<path d="M${130 + i * 52.7},-20 V580" stroke="#9fc0cc" stroke-width="2" opacity=".8"/>`; for (let j = 0; j < 11; j++) s += `<path d="M130,${-20 + j * 60} H446" stroke="#9fc0cc" stroke-width="2" opacity=".8"/>`;
    // paredes laterais em perspectiva
    const lwp = [LW(0, 0), LW(0, 1), LW(1, 1), LW(1, 0)], rwp = [RW(0, 0), RW(0, 1), RW(1, 1), RW(1, 0)];
    s += poly(lwp, '#c4dde5') + poly(rwp, '#cfe4ea');
    for (let i = 1; i < 7; i++) { const u = (i / 7) ** 1.0; s += `<path d="M${f(LW(u, 0)[0])},${f(LW(u, 0)[1])} L${f(LW(u, 1)[0])},${f(LW(u, 1)[1])}" stroke="#9fc0cc" stroke-width="2" opacity=".8"/><path d="M${f(RW(u, 0)[0])},${f(RW(u, 0)[1])} L${f(RW(u, 1)[0])},${f(RW(u, 1)[1])}" stroke="#9fc0cc" stroke-width="2" opacity=".8"/>`; }
    for (let j = 1; j < 7; j++) { const v = j / 7; s += `<path d="M${f(LW(0, v)[0])},${f(LW(0, v)[1])} L${f(LW(1, v)[0])},${f(LW(1, v)[1])}" stroke="#9fc0cc" stroke-width="2" opacity=".8"/><path d="M${f(RW(0, v)[0])},${f(RW(0, v)[1])} L${f(RW(1, v)[0])},${f(RW(1, v)[1])}" stroke="#9fc0cc" stroke-width="2" opacity=".8"/>`; }
    // piso: polígono + linhas convergindo ao ponto de fuga
    s += `<defs>${lg('bfl8', 0, y0, 0, 1024, [[0, '#a9c0ca'], [1, '#7a909c']])}</defs>` + poly([[130, y0], [446, y0], [576, 810], [576, 1024], [0, 1024], [0, 810]], 'url(#bfl8)');
    for (let i = -8; i <= 8; i++) { const xb = 288 + i * 40; if (xb < 130 || xb > 446) continue; const k = (1024 - VP[1]) / (y0 - VP[1]); s += `<path d="M${xb},${y0} L${f(288 + (xb - 288) * k)},1024" stroke="#6f8794" stroke-width="2" opacity=".6"/>`; }
    for (let r = 0; r <= 8; r++) { const yy = y0 + (1024 - y0) * (r / 8) ** 1.7; s += `<path d="M0,${f(yy)} H576" stroke="#6f8794" stroke-width="${f(1.2 + r * 0.4)}" opacity=".5"/>`; }
    s += `<path d="M130,${y0} L0,810 M446,${y0} L576,810" stroke="${NAVY}" stroke-width="4"/>`;
    // pias + espelho na parede esquerda; janela fosca + papeleira na direita
    const mq = quad(LW, 0.12, 0.66, 0.46, 0.84); s += poly(mq, '#bfe6f2') + `<path d="M${f(mq[0][0] + 8)},${f(mq[0][1] - 10)} L${f(mq[1][0] - 20)},${f(mq[1][1] + 30)}" stroke="#fff" stroke-width="6" opacity=".6" stroke-linecap="round"/>`;
    s += poly(quad(LW, 0.08, 0.72, 0.34, 0.4), '#f4f6fb') + poly(quad(LW, 0.08, 0.72, 0.0, 0.34), '#b9cdd6', NAVY, 3);
    [0.2, 0.42, 0.62].forEach((u, i) => { const p = LW(u, 0.4), sc = 1 - 0.45 * u; s += `<ellipse cx="${f(p[0] + 14 * sc)}" cy="${f(p[1] + 4)}" rx="${f(34 * sc)}" ry="${f(11 * sc)}" fill="#fff" ${O(NAVY, 3)}/><path d="M${f(p[0] + 14 * sc)},${f(p[1] - 6)} v${f(-22 * sc)} h${f(14 * sc)}" stroke="#9aa4b8" stroke-width="${f(5 * sc)}" fill="none" stroke-linecap="round"/>`; });
    s += poly(quad(RW, 0.14, 0.62, 0.5, 0.86), '#e8f4f8') + poly(quad(RW, 0.14, 0.62, 0.5, 0.86), 'none', NAVY, 3.6) + poly(quad(RW, 0.14, 0.62, 0.3, 0.36), '#f4f6fb') + [0.22, 0.38, 0.54].map(u => { const a = RW(u, 0.5), b = RW(u, 0.86); return `<path d="M${f(a[0])},${f(a[1])} L${f(b[0])},${f(b[1])}" stroke="#b9cdd6" stroke-width="3"/>`; }).join('');
    // boxes: 3 baias com divisórias, vaso encostado no fundo, porta é prop separado (CE.f_stallDoor)
    const bays = [186, 288, 390]; s += R(136, 250, 8, 330, '#7ab8c8', 0, NAVY, 3) + R(238, 250, 8, 330, '#7ab8c8', 0, NAVY, 3) + R(330, 250, 8, 330, '#7ab8c8', 0, NAVY, 3) + R(432, 250, 8, 330, '#7ab8c8', 0, NAVY, 3);
    s += R(136, 244, 304, 10, '#5a98a8', 3, NAVY, 3);
    bays.forEach(cx => { s += `<g transform="translate(${cx},${y0 - 2})"><ellipse cy="4" rx="40" ry="6" fill="#000" opacity=".2"/><rect x="-26" y="-112" width="52" height="30" rx="6" fill="#eef0f6" ${O(NAVY, 3)}/><rect x="-34" y="-46" width="68" height="10" rx="5" fill="#f4f6fb" ${O(NAVY, 3)}/><path d="M-30,-36 Q-34,-8 -18,0 L18,0 Q34,-8 30,-36Z" fill="#e4e8f2" ${O(NAVY, 3)}/></g>`; });
    s += `<defs>${lg('bil8', 0, y0, 0, 1024, [[0, '#fff', 0.18], [1, '#1a1a2a', 0.3]])}</defs><rect x="0" y="${y0}" width="576" height="${1024 - y0}" fill="url(#bil8)"/>`;
    const wq = quad(RW, 0.14, 0.62, 0.5, 0.86); s += `<polygon points="${wq[0][0]},${wq[0][1]} ${wq[1][0]},${wq[1][1]} ${f(wq[1][0] - 200)},${f(wq[1][1] + 520)} ${f(wq[0][0] - 130)},${f(wq[0][1] + 560)}" fill="#fff1c0" opacity=".16"/>`;
    return s; };
  // porta de box (prop): xray = semitransparente (vê-se quem está dentro); open 0..1 (dobradiça à esquerda); occ = trinco
  CE.f_stallDoor = (cx, occ, xray, open = 0) => { const w = 92, top = 268, bot = 560, x = cx - w / 2, op = xray ? 0.3 : 1; const ww = w * (1 - 0.85 * open);
    return `<g opacity="${op}"><path d="M${x},${top} H${x + ww} V${bot} H${x}Z" fill="#7ab8c8" ${O(NAVY, 4)}/>` + (open > 0.4 ? '' : `<rect x="${x + 10}" y="${top + 14}" width="${ww - 20}" height="108" fill="#6aa8b8" ${O(NAVY, 2.4)}/><rect x="${x + 10}" y="${top + 132}" width="${ww - 20}" height="132" fill="#6aa8b8" ${O(NAVY, 2.4)}/><circle cx="${x + ww - 16}" cy="${top + 120}" r="6" fill="#d9dde8" ${O(NAVY, 2.2)}/><rect x="${x + ww - 30}" y="${top + 86}" width="24" height="13" rx="4" fill="${occ ? '#c9473b' : '#5ac88a'}" ${O(NAVY, 2.2)}/>`) + `</g>`; };
  // ---------- rosto vermelho/roxo recortado na cabeça + bochecha inflada (sem manchas sobre óculos) ----------
  let CID = 0;
  const faceExtra2 = (c, k, ox, e) => { let s = '';
    if (c.lashes) for (const sg of [-1, 1]) s += `<path d="M${f(sg * 40 * k + ox)},-8 l${sg * 9},-6 M${f(sg * 40 * k + ox)},-1 l${sg * 10},-2" stroke="${NAVY}" stroke-width="2.8" stroke-linecap="round" fill="none"/>`;
    if (c.freckleN) for (let i = 0; i < 6; i++) s += `<circle cx="${f((i % 2 ? 26 : -26) * k + ox + (i - 3) * 3)}" cy="${f(26 + (i % 3) * 4)}" r="1.7" fill="${shade(c.skin, -0.32)}" opacity=".8"/>`;
    if (c.faceX) s += c.faceX(c, k, ox, e);
    if (e.tint) { const id = 'tc' + (++CID), gid = 'tg' + CID, kk = Math.min(1, e.tintK || 1), col = e.tint === 2 ? '#7a5ad6' : '#e8443c', op = (e.tint === 2 ? 0.42 : 0.5) * kk;
      s += `<defs><radialGradient id="${gid}" cx="50%" cy="68%" r="60%"><stop offset="0" stop-color="${col}" stop-opacity="${f(op)}"/><stop offset="0.7" stop-color="${col}" stop-opacity="${f(op * 0.55)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><clipPath id="${id}"><ellipse cx="0" cy="0" rx="${f(c.W * 0.99)}" ry="${f(c.H * 1.0)}"/></clipPath></defs><g clip-path="url(#${id})"><ellipse cx="${f(ox)}" cy="${f(c.H * 0.35)}" rx="${f(c.W * 1.05)}" ry="${f(c.H * 0.85)}" fill="url(#${gid})"/></g>`; }
    if (e.puff) { const pz = e.puff; s += `<ellipse cx="${f(-37 * k + ox)}" cy="46" rx="${f(15 * pz)}" ry="${f(13 * pz)}" fill="${c.skin}" ${O(NAVY, 3)}/><ellipse cx="${f(-33 * k + ox)}" cy="52" rx="${f(9 * pz)}" ry="${f(6 * pz)}" fill="${shade(c.skin, -0.18)}" opacity=".55"/><ellipse cx="${f(37 * k + ox)}" cy="46" rx="${f(15 * pz)}" ry="${f(13 * pz)}" fill="${c.skin}" ${O(NAVY, 3)}/><path d="M${f(-9 + ox)},56 q9,${f(-3 * pz)} 18,0" stroke="${NAVY}" stroke-width="3" fill="none" stroke-linecap="round"/>`; }
    return s; };
  ['manu', 'theo', 'dudu', 'profa', 'diretor', 'bia', 'leo', 'x1', 'x2', 'x3', 'x4'].forEach(n => { const c = CAST[n]; if (!c) return; const prev = c.faceFn; c.faceX = null; c.faceFn = faceExtra2; if (n === 'manu' || n === 'x2' || n === 'leo') c.freckleN = 1; if (n === 'dudu') c.faceX = (c, k, ox) => `<g transform="translate(${f(ox + 4)},22) rotate(-24)"><rect x="-13" y="-5" width="26" height="10" rx="5" fill="#f4d4a8" ${O(NAVY, 2)}/><rect x="-4" y="-5" width="8" height="10" fill="#e8b888"/></g>`; if (n === 'x4' || n === 'bia' || n === 'x2' || n === 'manu' || n === 'profa') c.lashes = 1; });
  G.CE = CE;
})(window);
