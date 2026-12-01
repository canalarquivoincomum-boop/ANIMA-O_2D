'use strict';
const { clamp } = require('./math');
const FONT = require('./textures').FONT;
// Framebuffer 15 bits (5 por canal) guardado expandido em RGB 8 bits. Rasterizador de triângulos "à PS1":
//  - coordenadas de tela inteiras (vértices tremem/rastejam quando a câmera se move)
//  - textura AFIM (u,v interpolados linearmente na tela, sem divisão por z => deformação)
//  - sem z-buffer: a ordem vem do "ordering table" (ver scene.js)
//  - modulação textura × cor (128 = neutro, pode clarear até 2x), dither 4x4 e truncamento a 5 bits
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v - 7.5) / 2);
class Framebuffer {
  constructor(w, h) { this.w = w; this.h = h; this.data = new Uint8Array(w * h * 3); }
  clear(r = 0, g = 0, b = 0) { for (let i = 0; i < this.w * this.h; i++) { this.data[i * 3] = r; this.data[i * 3 + 1] = g; this.data[i * 3 + 2] = b; } }
  // céu em degradê vertical (cores em 0..255). horizon = y relativo (0..1) onde fica a cor do horizonte
  sky(top, hor, horizonY = 0.55, bands = 14, below) {
    for (let y = 0; y < this.h; y++) { const k = clamp(y / (this.h * horizonY)); const q = Math.floor(k * bands) / bands; const c = [0, 1, 2].map(i => top[i] + (hor[i] - top[i]) * q); const cc = y > this.h * horizonY ? (below || hor) : c;
      for (let x = 0; x < this.w; x++) this.put5(x, y, cc[0], cc[1], cc[2]); }
  }
  put5(x, y, r, g, b) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 3, q = v => { v = clamp(v, 0, 255) >> 3; return (v << 3) | (v >> 2); }; this.data[i] = q(r); this.data[i + 1] = q(g); this.data[i + 2] = q(b); }
  rect(x, y, w, h, c, a = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const xx = x + i, yy = y + j; if (a >= 1) this.put5(xx, yy, c[0], c[1], c[2]); else { const k = (yy * this.w + xx) * 3; if (xx < 0 || yy < 0 || xx >= this.w || yy >= this.h) continue; this.put5(xx, yy, this.data[k] * (1 - a) + c[0] * a, this.data[k + 1] * (1 - a) + c[1] * a, this.data[k + 2] * (1 - a) + c[2] * a); } } }
  line(x0, y0, x1, y1, c) { x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (;;) { this.put5(x0, y0, c[0], c[1], c[2]); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  text(str, x, y, o = {}) { const s = o.scale || 1, c = o.color || [255, 255, 255], sh = o.shadow; str = String(str).toUpperCase(); const px = (xx, yy, col) => this.rect(xx, yy, s, s, col);
    for (const pass of (sh ? [1, 0] : [0])) { let cx = x; for (const ch of str) { const g = FONT[ch] || FONT[' ']; for (let r = 0; r < 7; r++) for (let q = 0; q < 5; q++) if (g[r][q] === '#') px(cx + q * s + (pass ? s : 0), y + r * s + (pass ? s : 0), pass ? sh : c); cx += 6 * s; } } }
  // copia outro framebuffer (vizinho mais próximo) para o retângulo x,y,w,h
  blitFB(src, x, y, w, h) { for (let j = 0; j < h; j++) { const sy = Math.floor(j * src.h / h), yy = y + j; if (yy < 0 || yy >= this.h) continue; for (let i = 0; i < w; i++) { const xx = x + i; if (xx < 0 || xx >= this.w) continue; const sx = Math.floor(i * src.w / w), si = (sy * src.w + sx) * 3, di = (yy * this.w + xx) * 3; this.data[di] = src.data[si]; this.data[di + 1] = src.data[si + 1]; this.data[di + 2] = src.data[si + 2]; } } }
  letterbox(top, bottom = top) { for (let y = 0; y < top; y++) for (let x = 0; x < this.w; x++) { const i = (y * this.w + x) * 3; this.data[i] = this.data[i + 1] = this.data[i + 2] = 0; } for (let y = this.h - bottom; y < this.h; y++) for (let x = 0; x < this.w; x++) { const i = (y * this.w + x) * 3; this.data[i] = this.data[i + 1] = this.data[i + 2] = 0; } }
  // mistura uma cor sobre o quadro todo (fade, flash, tinta)
  wash(c, a) { if (a <= 0) return; for (let i = 0; i < this.w * this.h * 3; i += 3) { this.data[i] += (c[0] - this.data[i]) * a; this.data[i + 1] += (c[1] - this.data[i + 1]) * a; this.data[i + 2] += (c[2] - this.data[i + 2]) * a; } }
  textWidth(str, scale = 1) { return String(str).length * 6 * scale - scale; }
  // sprite 2D (HUD): copia textura (com alpha) em x,y com escala inteira
  blit(tex, x, y, scale = 1, tint) { for (let j = 0; j < tex.h * scale; j++) for (let i = 0; i < tex.w * scale; i++) { const k = ((Math.floor(j / scale)) * tex.w + Math.floor(i / scale)) * 4; if (tex.data[k + 3] === 0) continue; this.put5(x + i, y + j, tex.data[k] * (tint ? tint[0] : 1), tex.data[k + 1] * (tint ? tint[1] : 1), tex.data[k + 2] * (tint ? tint[2] : 1)); } }
}
// desenha um triângulo. p = { x:[3], y:[3] (inteiros), u:[3], v:[3] (texels), r,g,b:[3] (fator de modulação, 1 = neutro), f:[3] (neblina 0..1) }
// m = { tex, alpha (1 | 0.5), cutout, dither(bool), fog:[r,g,b] }
function fillTri(fb, p, m) {
  const x0 = p.x[0], y0 = p.y[0], x1 = p.x[1], y1 = p.y[1], x2 = p.x[2], y2 = p.y[2];
  const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (area === 0) return;
  const W = fb.w, H = fb.h; let minX = Math.min(x0, x1, x2), maxX = Math.max(x0, x1, x2), minY = Math.min(y0, y1, y2), maxY = Math.max(y0, y1, y2);
  if (maxX < 0 || maxY < 0 || minX >= W || minY >= H) return; minX = Math.max(0, minX); minY = Math.max(0, minY); maxX = Math.min(W - 1, maxX); maxY = Math.min(H - 1, maxY);
  const sgn = area > 0 ? 1 : -1, inv = 1 / area, tex = m.tex, data = fb.data, alpha = m.alpha === undefined ? 1 : m.alpha, fog = m.fog;
  // planos de atributos: a(px,py) = a0 + ax*(px-x0) + ay*(py-y0)
  const plane = a => { const da1 = a[1] - a[0], da2 = a[2] - a[0]; return [a[0], (da1 * (y2 - y0) - da2 * (y1 - y0)) * inv, (da2 * (x1 - x0) - da1 * (x2 - x0)) * inv]; };
  const U = tex ? plane(p.u) : null, V = tex ? plane(p.v) : null, R = plane(p.r), G = plane(p.g), B = plane(p.b), Fg = fog ? plane(p.f) : null;
  const A0 = y0 - y1, B0 = x1 - x0, A1 = y1 - y2, B1 = x2 - x1, A2 = y2 - y0, B2 = x0 - x2; // arestas (0->1),(1->2),(2->0)
  const tw = tex ? tex.w : 0, mx = tex ? tex.mask.x : 0, my = tex ? tex.mask.y : 0, td = tex ? tex.data : null, cut = tex && (m.cutout || tex.cutout);
  for (let y = minY; y <= maxY; y++) {
    const py = y + 0.5; let e0 = (A0 * (minX + 0.5 - x0) + B0 * (py - y0)) * sgn, e1 = (A1 * (minX + 0.5 - x1) + B1 * (py - y1)) * sgn, e2 = (A2 * (minX + 0.5 - x2) + B2 * (py - y2)) * sgn;
    const d0 = A0 * sgn, d1 = A1 * sgn, d2 = A2 * sgn; let idx = (y * W + minX) * 3;
    for (let x = minX; x <= maxX; x++, e0 += d0, e1 += d1, e2 += d2, idx += 3) {
      if (e0 < 0 || e1 < 0 || e2 < 0) continue;
      const dx = x + 0.5 - x0, dy = py - y0; let r, g, b;
      if (tex) { const u = Math.floor(U[0] + U[1] * dx + U[2] * dy) & mx, v = Math.floor(V[0] + V[1] * dx + V[2] * dy) & my, k = (v * tw + u) * 4; if (cut && td[k + 3] === 0) continue; r = td[k]; g = td[k + 1]; b = td[k + 2]; } else { r = g = b = 128; }
      r *= (R[0] + R[1] * dx + R[2] * dy); g *= (G[0] + G[1] * dx + G[2] * dy); b *= (B[0] + B[1] * dx + B[2] * dy);
      if (fog) { const f = clamp(Fg[0] + Fg[1] * dx + Fg[2] * dy); r += (fog[0] - r) * f; g += (fog[1] - g) * f; b += (fog[2] - b) * f; }
      if (m.blend === 'add') { r = r * alpha + data[idx]; g = g * alpha + data[idx + 1]; b = b * alpha + data[idx + 2]; } else if (alpha < 1) { r = r * alpha + data[idx] * (1 - alpha); g = g * alpha + data[idx + 1] * (1 - alpha); b = b * alpha + data[idx + 2] * (1 - alpha); }
      if (m.dither !== false) { const d = BAYER[(y & 3) * 4 + (x & 3)]; r += d; g += d; b += d; }
      r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b;
      const qr = (r | 0) >> 3, qg = (g | 0) >> 3, qb = (b | 0) >> 3; data[idx] = (qr << 3) | (qr >> 2); data[idx + 1] = (qg << 3) | (qg >> 2); data[idx + 2] = (qb << 3) | (qb >> 2);
    }
  }
}
module.exports = { Framebuffer, fillTri };
