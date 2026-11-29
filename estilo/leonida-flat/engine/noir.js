// noir.js — acabamento "Leonida Noir": cor de cinema (verde-azulado nas sombras, laranja na luz), letterbox com legenda na barra, títulos com divisão RGB, créditos de local/data e carimbos.
(function (G) {
  const { f, clamp, E } = G.L; const BAR = 48;

  // LUT de cor do noir: dessatura, escurece, puxa sombras para verde-azulado e luzes para laranja. Aplicado nas cores dos cenários (o contorno azul-marinho fica).
  const cache = {}; const TP = { k: 'n', sat: 0.6, gam: 1.22, mul: 0.93 }, SP = { k: 's', sat: 0.8, gam: 2.05, mul: 0.92 };
  function toneHex(h, P) {
    P = P || TP; const ck = h + P.k; if (cache[ck]) return cache[ck]; if (h.toLowerCase() === '#1d2747') return h;
    let r = parseInt(h.substr(1, 2), 16) / 255, g = parseInt(h.substr(3, 2), 16) / 255, b = parseInt(h.substr(5, 2), 16) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let l = (mx + mn) / 2, s = 0, hh = 0, d = mx - mn;
    if (d > 1e-6) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60; }
    s *= P.sat; l = Math.pow(l, P.gam) * P.mul;
    const tgt = l < 0.45 ? 195 : 28, w = l < 0.45 ? (0.45 - l) * 0.9 : Math.max(0, l - 0.65) * 0.7; let dh = ((tgt - hh + 540) % 360) - 180; hh = (hh + dh * w + 360) % 360; if (w > 0) s = Math.min(1, s + w * 0.25);
    const q = (p, qq, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (qq - p) * 6 * t : t < 1 / 2 ? qq : t < 2 / 3 ? p + (qq - p) * (2 / 3 - t) * 6 : p; };
    let R, Gc, B; if (s < 1e-6) R = Gc = B = l; else { const qq = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - qq, h2 = hh / 360; R = q(p, qq, h2 + 1 / 3); Gc = q(p, qq, h2); B = q(p, qq, h2 - 1 / 3); }
    const o = '#' + [R, Gc, B].map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join(''); return cache[ck] = o;
  }
  G.tone = s => s.replace(/#[0-9a-fA-F]{6}\b/g, h => toneHex(h, TP));
  // cenário do estilo silhueta: sem contorno, cor mais escura e saturada
  G.silSet = (s, lut) => { const P = lut ? { k: 'l' + lut.join(','), sat: lut[0], gam: lut[1], mul: lut[2] } : SP; const gl = [];
    s.replace(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="([-\d.]+)"[^>]*fill="#(?:ffe9a8|fff3b0)"/g, (m, x, y, w, h) => { gl.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffc25a"/>`); return m; });
    const out = s.replace(/stroke="#1d2747"/g, 'stroke="none"').replace(/#[0-9a-fA-F]{6}\b/g, h => toneHex(h, P));
    return out + (gl.length ? `<g filter="url(#bl8)" opacity=".9">${gl.join('')}</g><g filter="url(#bl16)" opacity=".55">${gl.join('')}</g>` : ''); };
  const defs = `<defs><linearGradient id="nt" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#06384a" stop-opacity=".45"/><stop offset=".62" stop-color="#06384a" stop-opacity="0"/></linearGradient><radialGradient id="nw" cx=".14" cy=".06" r=".95"><stop offset="0" stop-color="#ffae5c" stop-opacity=".30"/><stop offset="1" stop-color="#ffae5c" stop-opacity="0"/></radialGradient><radialGradient id="nv" cx=".5" cy=".46" r=".78"><stop offset=".42" stop-color="#050510" stop-opacity="0"/><stop offset="1" stop-color="#050510" stop-opacity=".78"/></radialGradient></defs>`;
  const title = (s, lt) => { const m = s.title; if (!m) return ''; const u = clamp((lt - (m.t || 0.2)) / 0.45), o = clamp((m.out ? (m.out - lt) / 0.4 : 1)) * u; if (o <= 0) return ''; const y = m.y || 268, sz = m.sz || 88, sp = 3 + (1 - u) * 14, ls = m.ls === undefined ? 8 : m.ls;
    const T = (dx, c, op) => `<text x="${512 + dx}" y="${y}" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="${sz}" letter-spacing="${ls}" fill="${c}" opacity="${f(op * o)}">${m.s}</text>`;
    return T(-sp, '#00e5ff', 0.85) + T(sp, '#ff2e6e', 0.85) + `<text x="512" y="${y}" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="${sz}" letter-spacing="${ls}" fill="#fff" stroke="#05050f" stroke-width="2" paint-order="stroke" opacity="${f(o)}">${m.s}</text>` +
      (m.sub ? `<rect x="${f(512 - 150 * u)}" y="${y + 18}" width="${f(300 * u)}" height="3" fill="#ffc93c" opacity="${f(o)}"/><text x="512" y="${y + 52}" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="24" letter-spacing="9" fill="#ffc93c" opacity="${f(o)}">${m.sub}</text>` : ''); };
  const lower = (s, lt) => { const m = s.lower; if (!m) return ''; const u = E.out(clamp((lt - (m.t || 0.3)) / 0.5)), o = clamp(m.out ? (m.out - lt) / 0.4 : 1); if (u <= 0 || o <= 0) return ''; const w = 330 * u;
    return `<g opacity="${f(o)}"><rect x="40" y="${BAR + 330}" width="5" height="52" fill="#ffc93c"/><clipPath id="lw"><rect x="40" y="${BAR + 318}" width="${f(w)}" height="80"/></clipPath><g clip-path="url(#lw)"><rect x="45" y="${BAR + 330}" width="320" height="52" fill="#05050f" opacity=".72"/><text x="58" y="${BAR + 354}" font-family="Poppins" font-weight="800" font-size="22" fill="#fff" letter-spacing="2">${m.a}</text><text x="58" y="${BAR + 374}" font-family="Poppins" font-weight="800" font-size="13" fill="#ffc93c" letter-spacing="3">${m.b || ''}</text></g></g>`; };
  const counter = (s, lt) => { const m = s.count; if (!m) return ''; const u = clamp((lt - (m.t0 || 0.3)) / (m.dur || 2.5)), v = Math.round((m.from || 0) + ((m.to) - (m.from || 0)) * E.out(u)), o = clamp((lt - (m.t0 || 0.3) + 0.2) / 0.3) * clamp(m.out ? (m.out - lt) / 0.4 : 1), sz = m.sz || 120, x = m.x || 512, y = m.y || 300; if (o <= 0) return '';
    const T = (dx, c, op) => `<text x="${x + dx}" y="${y}" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="${sz}" fill="${c}" opacity="${f(op * o)}">${v}</text>`;
    return T(-3, '#00e5ff', 0.8) + T(3, '#ff2e6e', 0.8) + `<text x="${x}" y="${y}" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="${sz}" fill="#fff" stroke="#05050f" stroke-width="3" paint-order="stroke" opacity="${f(o)}">${v}</text>` + (m.label ? `<text x="${x}" y="${y + 34}" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="22" letter-spacing="8" fill="#ffc93c" opacity="${f(o)}">${m.label}</text>` : ''); };
  const stamp = (s, lt) => (s.stamp || []).map(m => { const u = clamp((lt - (m.t || 0)) / 0.18); if (u <= 0) return ''; const sc = 1 + (1 - E.out(u)) * 0.7, w = (m.w || 260), h = 64; return `<g transform="translate(${m.x},${m.y}) rotate(${m.r === undefined ? -8 : m.r}) scale(${f(sc)})" opacity="${f(0.92 * u)}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="6" fill="none" stroke="${m.c || '#e0342f'}" stroke-width="6"/><rect x="${-w / 2 + 7}" y="${-h / 2 + 7}" width="${w - 14}" height="${h - 14}" rx="3" fill="none" stroke="${m.c || '#e0342f'}" stroke-width="2"/><text y="12" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="${m.sz || 34}" letter-spacing="3" fill="${m.c || '#e0342f'}">${m.s}</text></g>`; }).join('');
  G.noirFinish = (t, s, lt, body, caps, fade) => {
    const gw = Math.sin(t * 7) * 0.4;   // balanço de câmera na mão (quase imperceptível)
    return `${defs}<g transform="translate(${f(gw)},0)">${body}</g>${G.SILMODE ? '' : '<rect width="1024" height="576" fill="#7d86a8" opacity=".12"/>'}<rect width="1024" height="576" fill="url(#nt)" opacity="${G.SILMODE ? 0.6 : 1}"/><rect width="1024" height="576" fill="url(#nw)"/>${G.SILMODE && s.look && G.LOOKS[s.look] && G.LOOKS[s.look].tint ? `<rect width="1024" height="576" fill="${G.LOOKS[s.look].tint}" opacity=".30"/>` : ''}<rect width="1024" height="576" fill="url(#nv)"/><rect width="1024" height="576" fill="url(#pg)" opacity="${G.SILMODE ? 0.2 : 0.42}"/>` +
      stamp(s, lt) + lower(s, lt) + title(s, lt) + counter(s, lt) + `<rect width="1024" height="${BAR}" fill="#04040c"/><rect y="${576 - BAR}" width="1024" height="${BAR}" fill="#04040c"/>` + caps + `<rect width="1024" height="576" fill="#04040c" opacity="${f(fade)}"/>`;
  };
})(window);
