// fx.js — efeitos de linguagem do estilo "Leonida Flat": dissolução em pixels, eco ciano (rosto duplicado), poeira no ar, raios de luz, grade de mundo-simulado.
(function (G) {
  const { f, clamp, rnd } = G.L; const FX = G.FX = {};
  // dissolve em células quadradas (p: 0 = inteiro, 1 = sumiu). bb = caixa em coordenadas do mundo. Células na borda brilham em ciano.
  FX.dissolve = (svg, p, bb, cell = 11, seed = 1) => {
    if (p <= 0) return svg; if (p >= 1) return '';
    const id = 'dz' + seed + '_' + Math.round(p * 200); let m = '', g = '';
    for (let y = bb[1]; y < bb[1] + bb[3]; y += cell) for (let x = bb[0]; x < bb[0] + bb[2]; x += cell) {
      const th = rnd(Math.floor(x / cell) * 7.3 + Math.floor(y / cell) * 3.1 + seed) * 0.82 + (1 - (y - bb[1]) / bb[3]) * 0.18 * (seed % 2 ? 1 : 0.4);
      if (th > p) m += `<rect x="${f(x)}" y="${f(y)}" width="${cell + 0.7}" height="${cell + 0.7}" fill="#fff"/>`;
      else if (th > p - 0.07) g += `<rect x="${f(x + 1)}" y="${f(y + 1)}" width="${cell - 2}" height="${cell - 2}" fill="#7ff0ff" opacity=".85"/>`;
    }
    return `<mask id="${id}" maskUnits="userSpaceOnUse" x="${bb[0]}" y="${bb[1]}" width="${bb[2]}" height="${bb[3]}">${m}</mask><g mask="url(#${id})">${svg}</g>${g}`;
  };
  // eco ciano deslocado (mesmo rosto repetido / "cópia" do mundo)
  FX.echo = (svg, dx = 9, dy = -3, op = 0.45, n = 1) => { let o = ''; for (let i = n; i >= 1; i--) o += `<g opacity="${f(op / i)}" transform="translate(${f(dx * i)},${f(dy * i)})" filter="url(#cy)">${svg}</g>`; return o + svg; };
  FX.motes = (t, n, x0, y0, x1, y1, col = '#fff6d8', op = 0.55) => { let s = ''; for (let i = 0; i < n; i++) { const x = x0 + (rnd(i * 3.7) * (x1 - x0) + Math.sin(t * 0.4 + i) * 14 + t * (5 + rnd(i) * 7)) % (x1 - x0), y = y0 + ((rnd(i * 9.1) * (y1 - y0) - t * (4 + rnd(i * 2) * 6)) % (y1 - y0) + (y1 - y0)) % (y1 - y0); s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.9 + rnd(i * 5) * 1.6)}" fill="${col}" opacity="${f(op * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i))))}"/>`; } return s; };
  FX.rays = (x, y, w, h, skew, col = '#fff3c0', op = 0.18, n = 4) => { let s = `<defs><linearGradient id="rg${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>`; for (let i = 0; i < n; i++) { const a = x + i * (w / n), bw = w / n * 0.5; s += `<path d="M${f(a)},${y} L${f(a + bw)},${y} L${f(a + bw + skew)},${y + h} L${f(a + skew - bw * 0.2)},${y + h}Z" fill="url(#rg${n})"/>`; } return s; };
  // grade de "mundo-simulado" em perspectiva (aparece além do limite do mapa)
  FX.grid = (x0, x1, yh, yb, t, col = '#8ff4ff', op = 0.55) => { let s = `<g stroke="${col}" stroke-width="1.6" opacity="${op}" fill="none">`; for (let i = 0; i < 9; i++) { const y = yh + (yb - yh) * Math.pow((i + ((t * 0.4) % 1)) / 9, 2.0); s += `<path d="M${x0},${f(y)} L${x1},${f(y)}"/>`; } const cx = (x0 + x1) / 2; for (let i = -14; i <= 14; i++) s += `<path d="M${f(cx + i * 14)},${yh} L${f(cx + i * 150)},${yb}"/>`; return s + '</g>'; };

  // ===== SILHUETA: figura chapada escura + luz de contorno colorida (sem rosto de desenho) =====
  const RIMS = { amber: '#ffb35c', cyan: '#7ff0ff', magenta: '#ff4f9a', white: '#ffffff', teal: '#38e0c0', red: '#ff5a4a' };
  FX.mgDef = '<filter id="mg" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 .18  0 0 0 0 .43  0 0 0 1 0"/></filter>';
  FX.rimDefs = () => FX.mgDef + Object.keys(RIMS).map(k => { const h = RIMS[k], r = parseInt(h.substr(1, 2), 16) / 255, g = parseInt(h.substr(3, 2), 16) / 255, b = parseInt(h.substr(5, 2), 16) / 255; return `<filter id="rm_${k}" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values="0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  0 0 0 1 0"/></filter>`; }).join('') + `<filter id="sil" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values=".14 .26 .05 0 .012  .14 .26 .05 0 .016  .18 .32 .06 0 .035  0 0 0 1 0"/></filter>`;
  FX.SX = 1, FX.SY = 1;   // silhueta mais esguia (adulto)
  FX.sil = (svg, rim = 'amber', dx = -4.2, dy = -2.6, px = 0, py = 0) => `<g transform="translate(${f(px)},${f(py)}) scale(${FX.SX},${FX.SY}) translate(${f(-px)},${f(-py)})"><g filter="url(#rm_${rim})" transform="translate(${dx},${dy})">${svg}</g><g filter="url(#sil)">${svg}</g></g>`;
  FX.rimKey = h => { for (const k in RIMS) if (RIMS[k].toLowerCase() === (h || '').toLowerCase()) return k; return 'amber'; };
  // olhos como duas luzes pequenas: mostram para onde a pessoa olha e o estado (aberto, apertado, arregalado)
  FX.glints = (x, y, s, flip, look, lid, wide, col = '#fff6d8', exv) => {
    let dx = 0, dy = 0; if (look) { const vx = (look[0] - x), vy = (look[1] - y), m = Math.max(1, Math.hypot(vx, vy)); dx = vx / m * 3.2 * s; dy = vy / m * 1.8 * s; }
    const ry = Math.max(0.5, (2.3 * (1 - lid * 1.4) + wide * 0.9)) * s, rx = (3.0 + wide * 0.7) * s, ex = exv || 12.5 * s; let o = '';
    for (const sg of [-1, 1]) { const cx = x + sg * ex + dx, cy = y + dy; o += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx * 2.2)}" ry="${f(ry * 2.4)}" fill="${col}" opacity=".18"/><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${col}"/>`; }
    return o;
  };

  // ===== TEMPERO: primeiro plano escuro desfocado, névoa e cordão que se desenha =====
  const leaf = (x, y, ang, L, w) => { const a = ang * Math.PI / 180, ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L, nx = -Math.sin(a) * w, ny = Math.cos(a) * w, mx = x + Math.cos(a) * L * 0.5, my = y + Math.sin(a) * L * 0.5 - 16; return `M${f(x)},${f(y)} Q${f(mx + nx)},${f(my + ny)} ${f(ex)},${f(ey)} Q${f(mx - nx)},${f(my - ny + 22)} ${f(x)},${f(y)}Z`; };
  FX.fronds = (t) => { let s = '', sw = Math.sin(t * 0.9) * 2.5; const L = [[-20, -30, 38, 330, 34], [-20, -30, 62, 280, 30], [-20, -30, 20, 300, 26], [0, -40, 80, 220, 26], [-20, -30, 8, 220, 22]], R = [[1044, -30, 142, 330, 34], [1044, -30, 118, 280, 30], [1044, -30, 160, 300, 26], [1024, -40, 100, 220, 26], [1044, -30, 172, 220, 22]];
    L.concat(R).forEach((q, i) => { s += `<path d="${leaf(q[0], q[1], q[2] + sw * (i % 2 ? 1 : -1), q[3], q[4])}" fill="#03050c"/>`; }); return `<g filter="url(#bl4)" opacity=".96">${s}</g>`; };
  FX.frame = (t) => `<g filter="url(#bl4)"><rect x="-40" y="-20" width="92" height="640" fill="#03050c" opacity=".92"/><rect x="990" y="-20" width="80" height="640" fill="#03050c" opacity=".92"/><path d="M-40,-20 L1070,-20 L1070,20 Q512,48 -40,20Z" fill="#03050c" opacity=".85"/></g>`;
  FX.fog = (y0, y1, col, op = 0.35) => `<defs><linearGradient id="fg${col.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset=".55" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><rect x="-700" y="${y0}" width="2500" height="${y1 - y0}" fill="url(#fg${col.slice(1)})"/>`;

  // sobrancelhas e boca como linhas de luz sobre a silhueta (emoção sem desenhar rosto)
  FX.faceMarks = (x, y, s, flip, e, col = '#fff6d8', ex = 7.4, turn = 0) => {
    if (!e) return ''; const bY = (e.browY || 0), bA = (e.browA || 0), sw = 1.7 * s; let o = '';
    for (const sg of [-1, 1]) { const cx = x + sg * ex * s + turn * 2 * s, by = y - 10 * s + bY * 0.55 * s, inner = [cx - sg * 4.6 * s, by - bA * 0.32 * s], outer = [cx + sg * 5.2 * s, by + bA * 0.26 * s];
      o += `<path d="M${f(inner[0])},${f(inner[1])} Q${f((inner[0] + outer[0]) / 2)},${f(Math.min(inner[1], outer[1]) - 1.8 * s)} ${f(outer[0])},${f(outer[1])}" stroke="${col}" stroke-width="${f(sw)}" fill="none" stroke-linecap="round" opacity=".78"/>`; }
    const mw = Math.max(3, (e.mw || 12) * 0.62) * s, my = y + 13 * s, mc = (e.mc || 0) * 4.2 * s, mo = (e.mo || 0) * 7 * s, mx = x + turn * 1.5 * s;
    if (e.mround > 0.4) o += `<ellipse cx="${f(mx)}" cy="${f(my + 2 * s)}" rx="${f(3 * s)}" ry="${f(4 * s)}" fill="${col}" opacity=".7"/>`;
    else if (mo > 0.8) o += `<path d="M${f(mx - mw)},${f(my)} Q${f(mx)},${f(my + mc - 1 * s)} ${f(mx + mw)},${f(my)} Q${f(mx)},${f(my + mo + mc + 3 * s)} ${f(mx - mw)},${f(my)}Z" fill="${col}" opacity=".62"/>`;
    else o += `<path d="M${f(mx - mw)},${f(my)} Q${f(mx)},${f(my + mc * 1.6)} ${f(mx + mw)},${f(my)}" stroke="${col}" stroke-width="${f(sw)}" fill="none" stroke-linecap="round" opacity=".6"/>`;
    return o; };
  FX.glitchBars = (t, seed = 1, op = 0.5) => { let s = ''; for (let i = 0; i < 3; i++) { const y = rnd(Math.floor(t * 12) * 3 + i + seed) * 520; s += `<rect x="0" y="${f(y)}" width="1024" height="${f(3 + rnd(i + seed) * 9)}" fill="#7ff0ff" opacity="${f(op * rnd(Math.floor(t * 12) + i))}"/>`; } return s; };
})(window);
