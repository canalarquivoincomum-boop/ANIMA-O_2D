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
  FX.glitchBars = (t, seed = 1, op = 0.5) => { let s = ''; for (let i = 0; i < 3; i++) { const y = rnd(Math.floor(t * 12) * 3 + i + seed) * 520; s += `<rect x="0" y="${f(y)}" width="1024" height="${f(3 + rnd(i + seed) * 9)}" fill="#7ff0ff" opacity="${f(op * rnd(Math.floor(t * 12) + i))}"/>`; } return s; };
})(window);
