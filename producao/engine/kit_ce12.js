// kit_ce12.js — Ep.3 "Tô Bem": efeitos presos à CABEÇA (via hatFn: acompanham giro/inclinação, nunca flutuam):
// folhas que nascem (hfx.leaves), gorro de lã que incha/rasga (hfx.beanie), bonsai (hfx.bonsai), chapéu da professora (hfx.hat),
// coques de Manu maiores/folhas nos coques (hfx.buns). + chuva de folhas, bolo e tesoura.
(function (G) {
  const { clamp, lerp, E, f, rnd, NAVY, shade } = G.L; const CE = G.CE, CH = G.CH; const O = (c = NAVY, w = 3) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const GREENS = ['#5fae4a', '#7cc45a', '#4a9a44', '#8ed05e', '#3f8a40'];
  // folha: ponta em (0,0) apontando para cima (-y); s = tamanho
  const leaf = (x, y, ang, s, col, sw = 0) => `<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang + sw)}) scale(${f(s)})"><path d="M0,0 C14,-8 16,-28 0,-44 C-16,-28 -14,-8 0,0Z" fill="${col}" ${O(NAVY, 2.8)}/><path d="M0,-3 V-38 M0,-14 l8,-8 M0,-14 l-8,-8 M0,-26 l6,-6 M0,-26 l-6,-6" stroke="${shade(col, -0.3)}" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
  const sprout = (x, y, k, t, seed, col) => `<g><path d="M${f(x)},${f(y)} q${f(3 * k)},${f(-12 * k)} ${f(2 * k)},${f(-22 * k)}" stroke="#3f7a3a" stroke-width="${f(4 * k)}" fill="none" stroke-linecap="round"/>${leaf(x + 2 * k, y - 20 * k, -30 + Math.sin(t * 2 + seed) * 6, 0.62 * k, col)}${leaf(x + 2 * k, y - 20 * k, 32 + Math.sin(t * 2.3 + seed) * 6, 0.58 * k, shade(col, -0.1))}${leaf(x + 2 * k, y - 22 * k, 2 + Math.sin(t * 1.7 + seed) * 4, 0.5 * k, shade(col, 0.1))}</g>`;
  CE.leaf = leaf;
  // folhas na cabeça: n brotinhos espalhados na coroa; g = crescimento 0..1.4
  const crown = (c, n, g, t, o = {}) => { const W = c.W, H = c.H; let s = ''; const k0 = 0.8 + 0.5 * g;
    for (let i = 0; i < n; i++) { const a = (rnd(i * 3.7 + 1) - 0.5) * 1.5, r = (0.75 + 0.2 * rnd(i * 5.3)) , x = Math.sin(a) * W * 0.78, y = -H * (0.82 + 0.28 * Math.cos(a)) * (o.low ? 0.95 : 1.0);
      s += sprout(x, y, k0 * (0.7 + 0.5 * rnd(i * 2.1 + 4)) * clamp(g * 1.2 - i * 0.03, 0.05, 1.3), t, i * 1.3, GREENS[i % 5]); } return s; };
  const bonsai = (c, g, t) => { const H = c.H; const sw = Math.sin(t * 1.2) * 1.5; return `<g transform="translate(0,${f(-H * 0.95)}) rotate(${f(sw)}) scale(${f(0.7 + 0.5 * g)})"><path d="M0,0 C-8,-14 10,-22 2,-40 C-2,-52 6,-56 4,-66" stroke="#6a4326" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M0,0 C-8,-14 10,-22 2,-40 C-2,-52 6,-56 4,-66" stroke="${NAVY}" stroke-width="2.4" fill="none" opacity=".5"/>` + [[-34, -62, 30], [30, -70, 34], [0, -92, 36], [-22, -88, 26], [26, -48, 24]].map((p, i) => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${p[2]}" ry="${p[2] * 0.62}" fill="${GREENS[i % 5]}" ${O(NAVY, 3)}/>`).join('') + `</g>`; };
  // gorro de lã: bulge = quanto inchou; torn = rasgado com folhas explodindo
  const beanie = (c, o, t) => { const W = c.W, H = c.H, b = o.bulge || 0, col = o.col || '#e8a43a', dark = shade(col, -0.22), up = 1 + b * 0.55, sw = Math.sin(t * 5) * b * 1.2;
    let s = `<g transform="rotate(${f(sw)})">`;
    if (o.torn) { // gorro rasgado: pedaços caídos + folhagem
      s += crown(c, 9, 1.3, t, { low: true });
      s += `<path d="M${-W * 1.02},${-H * 0.18} Q${-W * 1.05},${-H * 0.62} ${-W * 0.55},${-H * 0.7} L${-W * 0.35},${-H * 0.42} L${-W * 0.18},${-H * 0.66} L${W * 0.1},${-H * 0.4} Q${W * 0.9},${-H * 0.72} ${W * 1.02},${-H * 0.18} Q0,${-H * 0.02} ${-W * 1.02},${-H * 0.18}Z" fill="${col}" ${O(NAVY, 3.2)}/>`; return s + '</g>'; }
    s += crown(c, Math.round(b * 7), b * 1.1, t, { low: true });
    s += `<path d="M${-W * 1.02},${-H * 0.16} C${-W * 1.1},${-H * (0.9 * up)} ${-W * 0.5},${-H * (1.45 * up)} 0,${-H * (1.45 * up)} C${W * 0.5},${-H * (1.45 * up)} ${W * 1.1},${-H * (0.9 * up)} ${W * 1.02},${-H * 0.16} Q0,${-H * 0.0} ${-W * 1.02},${-H * 0.16}Z" fill="${col}" ${O(NAVY, 3.4)}/>`;
    s += `<path d="M${-W * 0.7},${-H * 0.28} Q${-W * 0.7},${-H * 1.0} ${-W * 0.5},${-H * 1.3} M${-W * 0.25},${-H * 0.2} V${-H * 1.38} M${W * 0.25},${-H * 0.2} V${-H * 1.38} M${W * 0.7},${-H * 0.28} Q${W * 0.7},${-H * 1.0} ${W * 0.5},${-H * 1.3}" stroke="${dark}" stroke-width="3.4" fill="none" opacity=".7"/>`;
    s += `<path d="M${-W * 1.04},${-H * 0.3} Q0,${-H * 0.12} ${W * 1.04},${-H * 0.3} L${W * 1.04},${-H * 0.04} Q0,${H * 0.1} ${-W * 1.04},${-H * 0.04}Z" fill="${dark}" ${O(NAVY, 3.2)}/>`;
    s += `<circle cx="0" cy="${f(-H * 1.5 * up)}" r="${f(12 + 4 * b)}" fill="${shade(col, 0.28)}" ${O(NAVY, 3)}/>`; return s + '</g>'; };
  const wideHat = (c, o, t) => { const W = c.W, H = c.H; return crown(c, o.n || 5, 1.0, t) + `<ellipse cx="0" cy="${f(-H * 0.72)}" rx="${f(W * 1.45)}" ry="${f(H * 0.2)}" fill="#6a4a8a" ${O(NAVY, 3.4)}/><path d="M${-W * 0.8},${-H * 0.76} C${-W * 0.8},${-H * 1.6} ${W * 0.8},${-H * 1.6} ${W * 0.8},${-H * 0.76}Z" fill="#7a5a9a" ${O(NAVY, 3.4)}/><path d="M${-W * 0.8},${-H * 0.9} Q0,${-H * 0.78} ${W * 0.8},${-H * 0.9}" stroke="#e8c85a" stroke-width="7" fill="none"/>`; };
  const buns = (c, o, t) => { const W = c.W, H = c.H, k = o.k || 1; let s = ''; [-1, 1].forEach(sd => { const x = sd * W * 0.8, y = -H * 0.88; s += `<ellipse cx="${f(x)}" cy="${f(y - 4)}" rx="${f(30 * k)}" ry="${f(27 * k)}" fill="${c.hair}" ${O(NAVY, 3.4)}/><path d="M${f(x - 14 * k)},${f(y - 12 * k)} Q${f(x)},${f(y - 22 * k)} ${f(x + 12 * k)},${f(y - 12 * k)}" stroke="${shade(c.hair, 0.4)}" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>`; if (o.leaves) s += sprout(x, y - 24 * k, 1.0 * o.leaves, t, sd * 2.2, GREENS[sd > 0 ? 1 : 0]) + (o.leaves > 1 ? sprout(x - sd * 14, y - 22 * k, 0.8, t, sd, GREENS[2]) : ''); }); return s; };
  const FX = { leaves: (c, o, t) => (o.n === 0 || (o.g === 0)) ? '' : crown(c, o.n === undefined ? 3 : o.n, o.g === undefined ? 1 : o.g, t), beanie, bonsai: (c, o, t) => bonsai(c, o.g === undefined ? 1 : o.g, t), hat: wideHat, buns };
  const orig = CE.item;
  CE.item = (it, t) => { const hf = typeof it.hfx === 'function' ? it.hfx(t, CE.LTNOW) : it.hfx; if (!hf) return orig(it, t);
    const cc = CH.CAST[it.c], h0 = cc.hatFn; const tt = CE.TNOW === undefined ? t : CE.TNOW;
    cc.hatFn = (c, turn, e) => (h0 ? h0(c, turn, e) : '') + Object.keys(hf).map(k => FX[k] ? FX[k](c, hf[k], tt) : '').join('');
    const r = orig(it, t); cc.hatFn = h0; return r; };
  // chuva de folhas (camada de efeito, coords de mundo 576x1024): n folhas caindo com oscilação
  CE.leafRain = (lt, n, o = {}) => { let s = ''; const x0 = o.x0 === undefined ? -20 : o.x0, w = o.w || 620, top = o.top === undefined ? -80 : o.top, h = o.h || 1100, sp = o.speed || 150;
    for (let i = 0; i < n; i++) { const r1 = rnd(i * 3.1 + 2), r2 = rnd(i * 7.7 + 5), r3 = rnd(i * 5.3 + 9); const y = top + ((lt * sp * (0.6 + r2 * 0.8) + r3 * h) % h), x = x0 + r1 * w + Math.sin(lt * (1.5 + r2) + i) * 26; const st = clamp((lt - r3 * (o.spread || 0.8)) / 0.2); if (st <= 0) continue;
      s += `<g opacity="${f(st)}">${leaf(x, y, Math.sin(lt * 3 + i) * 60 + r1 * 360, 0.55 + r2 * 0.45, GREENS[i % 5])}</g>`; } return s; };
  CE.cake = (x, y, u, k = 1) => `<g transform="translate(${f(x)},${f(y)}) scale(${f(u * k)})"><ellipse cx="0" cy="18" rx="46" ry="10" fill="#f4f1ea" ${O(NAVY, 3)}/><path d="M-30,18 L-24,-12 Q0,-22 24,-12 L30,18 Q0,28 -30,18Z" fill="#f0b25a" ${O(NAVY, 3)}/><path d="M-26,-4 Q0,-16 26,-4 L24,-12 Q0,-22 -24,-12Z" fill="#fff3e0" ${O(NAVY, 3)}/><path d="M-12,-12 l4,-10 M0,-14 l0,-12 M12,-12 l-3,-10" stroke="#e8793a" stroke-width="5" stroke-linecap="round"/></g>`;
  CE.scissors = (x, y, u, ang = 0, open = 0.3) => `<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)}) scale(${f(u)})"><g transform="rotate(${f(-open * 40)})"><path d="M0,0 L56,-8 L0,6Z" fill="#cfd6e4" ${O(NAVY, 3)}/><ellipse cx="-16" cy="12" rx="13" ry="9" fill="none" stroke="#e0584a" stroke-width="7"/></g><g transform="rotate(${f(open * 40)})"><path d="M0,0 L56,8 L0,-6Z" fill="#aab4c6" ${O(NAVY, 3)}/><ellipse cx="-16" cy="-12" rx="13" ry="9" fill="none" stroke="#e0584a" stroke-width="7"/></g><circle r="5" fill="#556" /></g>`;
  G.CE = CE;
})(window);
