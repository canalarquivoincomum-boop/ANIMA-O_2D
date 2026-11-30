// kit_ce3.js — física dos grilos (saltos balísticos em superfícies), luz (raios, foco, mute), gestos e câmera em 2 camadas (paralaxe).
(function (G) {
  const { f, rnd, noise1, E, clamp, lerp, shade, NAVY } = G.L; const CE = G.CE;
  const fr = x => x - Math.floor(x);
  // ---------- grilos com física ----------
  // superfície: {x0,x1,y,h?,sc:[min,max]} (área horizontal: y..y+h) ou {x0,y0,x1,y1,sc:[..]} (segmento inclinado)
  // cada grilo vive numa superfície; salta de p_k para p_{k+1} em arco parabólico (g), pousa com 'squash', descansa e às vezes canta.
  const hopPos = (c, t, S) => {
    const T = c.T, k = Math.floor((t + c.ph) / T), tl = (t + c.ph) - k * T, HD = c.hd;
    const P = kk => lerp(c.x0, c.x1, fr(Math.sin(kk * 12.9898 + c.seed * 78.233) * 43758.5453));
    const a = P(k), b = P(k + 1), u = tl < HD ? tl / HD : 1; const ex = u < 1 ? E.ease(u) : 1; const x = lerp(a, b, ex);
    const arc = u < 1 ? 4 * u * (1 - u) : 0; const rest = u >= 1 ? tl - HD : 0;
    const land = u >= 1 && rest < 0.12 ? Math.exp(-rest * 28) : 0;
    return { x, arc, dir: b >= a ? 1 : -1, land, rest, k, u };
  };
  CE.hop = (n, surfs, t, seed = 0, o = {}) => {
    const tot = surfs.reduce((a, s) => a + (s.w || 1), 0); const list = [];
    for (let i = 0; i < n; i++) {
      let r = rnd(seed + i * 4.7) * tot, s = surfs[0]; for (const q of surfs) { r -= (q.w || 1); if (r <= 0) { s = q; break; } }
      const d = rnd(seed + i * 9.1 + 3), seg = s.x1 !== undefined && s.y0 !== undefined;
      const c = { seed: seed + i, T: 1.3 + 2.4 * rnd(seed + i * 2.3), ph: rnd(seed + i * 6.7) * 9, hd: 0.34 + 0.2 * rnd(seed + i * 1.9), x0: s.x0, x1: s.x1, d, s, seg };
      const hp = hopPos(c, t, s); const sc = lerp(s.sc[0], s.sc[1], d) * (o.k || 1);
      let y = seg ? lerp(s.y0, s.y1, (hp.x - s.x0) / (s.x1 - s.x0)) : s.y + (s.h || 0) * d; const rot = seg ? Math.atan2(s.y1 - s.y0, s.x1 - s.x0) * 180 / Math.PI : 0;
      const hh = (o.h || 46) * sc * (0.7 + rnd(seed + i * 8.3) * 0.8); list.push({ x: hp.x, y, sc, hp, hh, c, rot, d });
    }
    list.sort((a, b) => a.y - b.y); let out = '';
    list.forEach((q, i) => { const { hp } = q; const sq = 1 + 0.25 * hp.land; const air = hp.arc * q.hh;
      out += `<ellipse cx="${f(q.x)}" cy="${f(q.y + 8 * q.sc)}" rx="${f(15 * q.sc * (1 - 0.35 * hp.arc))}" ry="${f(3.2 * q.sc)}" fill="#000" opacity="${f(0.2 * (1 - 0.6 * hp.arc))}"/>`;
      const chirp = hp.rest > 0.3 && Math.sin(t * 2.2 + q.c.seed) > 0.55 && (o.chirp !== false);
      out += `<g transform="translate(${f(q.x)},${f(q.y - air)}) rotate(${f(q.rot + (hp.u < 1 ? (hp.dir > 0 ? -1 : 1) * (hp.u - 0.5) * 40 : 0))}) scale(${f(sq)},${f(1 / sq)}) translate(${f(-q.x)},${f(-(q.y - air))})">${CE.grilo(q.x, q.y - air, q.sc, t + q.c.seed, q.c.seed, { flip: hp.dir, chirp, col: ['#4f7a2c', '#5f8a34', '#3f6a28', '#6a8f3a'][i % 4] })}</g>`; });
    return out;
  };
  // saída em cadeia: chão → banco → peitoril → janela → fora; cada grilo tem atraso. path = [[x,y],[x,y],...]; cada trecho é um salto (arco) de 0.42 s e uma pausa curta
  CE.leave = (n, from, path, t, t0, seed = 0, o = {}) => {
    let out = ''; const arr = [];
    for (let i = 0; i < n; i++) { const r1 = rnd(seed + i * 3.3), r2 = rnd(seed + i * 5.9), r3 = rnd(seed + i * 7.7); const delay = t0 + r1 * (o.spread || 1.6); const lt = t - delay; if (lt < -0.05) { arr.push({ i, pos: [lerp(from[0], from[2], r2), lerp(from[1], from[3], r3)], arc: 0, dir: -1, sc: 0.5 + r3 * 0.2, op: 1 }); continue; }
      const pts = [[lerp(from[0], from[2], r2), lerp(from[1], from[3], r3)]].concat(path.map(p => [p[0] + (r2 - 0.5) * 44, p[1] + (r3 - 0.5) * 10])); const leg = 0.46; const L = Math.floor(lt / leg), u = (lt % leg) / leg; if (L >= pts.length - 1) continue;
      const A = pts[Math.max(0, L)], B = pts[Math.min(pts.length - 1, L + 1)]; const hgt = Math.min(150, 30 + Math.abs(B[1] - A[1]) * 0.7 + 30 * r1); const x = lerp(A[0], B[0], E.ease(u)) + Math.sin(u * Math.PI) * (r1 - 0.5) * 70, y = lerp(A[1], B[1], E.ease(u)) - 4 * u * (1 - u) * hgt;
      arr.push({ i, pos: [x, y], arc: 4 * u * (1 - u), dir: B[0] >= A[0] ? 1 : -1, sc: 0.52 + r3 * 0.18, op: L === pts.length - 2 ? 1 - E.ease(clamp((u - 0.3) / 0.7)) * 0.9 : 1 }); }
    arr.sort((a, b) => a.pos[1] - b.pos[1]); arr.forEach(q => { out += `<g opacity="${f(q.op)}">${CE.grilo(q.pos[0], q.pos[1], q.sc, t + q.i, q.i, { flip: q.dir, chirp: false })}</g>`; }); return out; };
  // ---------- luz ----------
  CE.rays = (x0, y0, w0, x1, y1, w1, col = '#fff1c0', op = 0.34, t = 0) => { const id = 'ry' + Math.floor(x0 * 3 + y0);
    return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"><stop offset="0" stop-color="${col}" stop-opacity="${f(op)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>` +
      [0, 1, 2].map(i => `<polygon points="${f(x0 + i * w0 / 3)},${y0} ${f(x0 + (i + 1) * w0 / 3 - 8)},${y0} ${f(x1 + (i + 1) * w1 / 3 + Math.sin(t * 0.6 + i) * 6)},${y1} ${f(x1 + i * w1 / 3)},${y1}" fill="url(#${id})" opacity="${f(0.75 + 0.25 * Math.sin(t * 0.8 + i * 2))}"/>`).join('') +
      [...Array(14)].map((_, i) => { const px = lerp(x0, x1 + w1, rnd(i * 3.1)) + Math.sin(t * 0.5 + i) * 8, py = lerp(y0, y1, ((rnd(i * 7.3) + t * 0.03 * (1 + rnd(i))) % 1)); return `<circle cx="${f(px)}" cy="${f(py)}" r="${f(1.4 + rnd(i) * 1.8)}" fill="#fff" opacity="${f(0.35 + 0.35 * Math.sin(t * 1.6 + i))}"/>`; }).join(''); };
  CE.spot = (cx, cy, r, col = '#fff6d8', op = 0.3) => `<defs><radialGradient id="sp${Math.floor(cx)}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#sp${Math.floor(cx)})"/>`;
  CE.mute = (col = '#6b5a52', op = 0.2) => `<rect x="-300" y="-300" width="1200" height="1700" fill="${col}" opacity="${op}"/>`;
  CE.sombra = (x, y, s = 1) => `<ellipse cx="${f(x)}" cy="${f(y + 6)}" rx="${f(64 * s)}" ry="${f(12 * s)}" fill="#1a1226" opacity=".25"/>`;
  // ---------- gestos (sobrescrevem pose; use em P(..., {pz: ...})) ----------
  CE.G = {
    talk: (t, ph = 0, k = 1) => ({ hR: [56 + 10 * Math.sin(2.3 * t + ph) * k, -166 + 16 * Math.sin(3.1 * t + ph) * k], gR: 'open', hL: [-38 + 5 * Math.sin(1.7 * t + ph), -92 + 10 * Math.sin(2.7 * t + ph + 1) * k], headTilt: 3 * Math.sin(1.9 * t + ph) * k, lean: 1.5 * Math.sin(1.3 * t + ph) }),
    laugh: (t) => ({ lean: 2.5 * Math.sin(t * 17), headTilt: 5 * Math.sin(t * 13), hL: [-10, -74 + 3 * Math.sin(t * 17)], hR: [12, -76 + 3 * Math.sin(t * 17 + 1)] }),
    cheer: (t, ph = 0) => ({ hR: [46, -196 + 26 * Math.sin(t * 6 + ph)], hL: [-46, -196 + 26 * Math.sin(t * 6 + ph + 1.2)], gR: 'open', gL: 'open', lean: 2 * Math.sin(t * 6 + ph) }),
    shrug: (lt) => { const k = E.out(clamp(lt / 0.35)); return { hL: [-60 * k - 34 * (1 - k), -112 * k - 86 * (1 - k)], hR: [60 * k + 34 * (1 - k), -112 * k - 86 * (1 - k)], gL: 'mitt', gR: 'mitt', headTilt: 6 * k }; },
    flinch: (lt, t0 = 0) => { const k = lt > t0 ? Math.exp(-(lt - t0) * 5) : 0; return { lean: -6 * k, headTilt: -8 * k, hR: [30, -130 - 30 * k] }; },
    think: (t) => ({ hR: [24, -150], gR: 'pinch', headTilt: -4, lean: 1 })
  };
  // ---------- câmera em 2 camadas: fundo anda menos (paralaxe), micro-tremor de câmera na mão, giro opcional ----------
  CE.cam = (bg, fg, lt, d, o = {}) => { const z0 = o.z0 || 1, rate = o.rate === undefined ? 0.05 : o.rate, k = clamp(lt / Math.max(d, 0.01)); const z = z0 + rate * d * E.ease(k) * (o.lin ? 1 / Math.max(E.ease(k), 1e-6) * k : 1);
    const cx0 = o.cx0 === undefined ? 288 : o.cx0, cy0 = o.cy0 === undefined ? 512 : o.cy0, cx1 = o.cx === undefined ? cx0 : o.cx, cy1 = o.cy === undefined ? cy0 : o.cy; const cx = lerp(cx0, cx1, E.ease(k)), cy = lerp(cy0, cy1, E.ease(k));
    const hx = noise1(lt * 0.9, 31) * (o.shake === undefined ? 1.6 : o.shake), hy = noise1(lt * 0.8, 32) * (o.shake === undefined ? 1.6 : o.shake); const rot = (o.rot || 0) * E.ease(k) + noise1(lt * 0.5, 33) * 0.25;
    const lay = (svg, fac) => { const zz = 1 + (z - 1) * fac, ccx = clamp(lerp(288, cx, fac) + hx * fac, 288 / zz, 576 - 288 / zz), ccy = clamp(lerp(512, cy, fac) + hy * fac, 512 / zz, 1024 - 512 / zz); return `<g transform="translate(288,512) rotate(${f(rot * fac)}) scale(${f(zz)}) translate(${f(-ccx)},${f(-ccy)})">${svg}</g>`; };
    return lay(bg, o.par === undefined ? 0.6 : o.par) + lay(fg, 1); };
  G.CE = CE;
})(window);
