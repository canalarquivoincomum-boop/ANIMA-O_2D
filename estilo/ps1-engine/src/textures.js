'use strict';
const { rng, clamp } = require('./math');
// Texturas pequenas (padrão 64x64, 32x32 ou 16x16), cor reduzida a 15 bits, amostragem "vizinho mais próximo" e repetição por máscara.
class Texture {
  constructor(w, h) { this.w = w; this.h = h; this.data = new Uint8Array(w * h * 4); this.mask = { x: w - 1, y: h - 1 }; this.cutout = false; }
  px(x, y, r, g, b, a = 255) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4; this.data[i] = r; this.data[i + 1] = g; this.data[i + 2] = b; this.data[i + 3] = a; }
  get(x, y) { const i = ((y & this.mask.y) * this.w + (x & this.mask.x)) * 4; return [this.data[i], this.data[i + 1], this.data[i + 2], this.data[i + 3]]; }
  fill(c, a = 255) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) this.px(x, y, c[0], c[1], c[2], a); return this; }
  rect(x, y, w, h, c, a = 255) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c[0], c[1], c[2], a); return this; }
  noise(amt, seed = 1, only) { const R = rng(seed); for (let i = 0; i < this.w * this.h; i++) { if (this.data[i * 4 + 3] === 0) continue; const n = (R() - 0.5) * amt; for (let k = 0; k < 3; k++) this.data[i * 4 + k] = clamp(this.data[i * 4 + k] + n, 0, 255); } return this; }
  line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) this.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c[0], c[1], c[2]); return this; }
  disc(cx, cy, r, c, a = 255) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) this.px(cx + x, cy + y, c[0], c[1], c[2], a); return this; }
  // nível de detalhe (mip): média 2x2 por nível; usado por polígonos distantes para não cintilar (os jogos de PS1 evitavam isso desenhando texturas suaves)
  mip(l) { if (!l) return this; this.mips = this.mips || {}; if (this.mips[l]) return this.mips[l]; const src = l === 1 ? this : this.mip(l - 1), w = Math.max(1, src.w >> 1), h = Math.max(1, src.h >> 1), m = new Texture(w, h); m.cutout = this.cutout;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let r = 0, g = 0, b = 0, a = 0, n = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const k = (((y * 2 + j) % src.h) * src.w + ((x * 2 + i) % src.w)) * 4; const al = src.data[k + 3]; if (al === 0) continue; r += src.data[k]; g += src.data[k + 1]; b += src.data[k + 2]; a += al; n++; } const o = (y * w + x) * 4; if (n >= 2) { m.data[o] = r / n; m.data[o + 1] = g / n; m.data[o + 2] = b / n; m.data[o + 3] = 255; } else { m.data[o + 3] = 0; } }
    this.mips[l] = m; return m; }
  // 15 bits (5 por canal) e opcionalmente poucos níveis por canal (CLUT pobre)
  finish(levels = 0) { for (let i = 0; i < this.w * this.h; i++) for (let k = 0; k < 3; k++) { let v = this.data[i * 4 + k]; if (levels) v = Math.round(v / 255 * (levels - 1)) / (levels - 1) * 255; v = (v >> 3); this.data[i * 4 + k] = (v << 3) | (v >> 2); } return this; }
}
const C = (r, g, b) => [r, g, b];
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const T = {
  Texture,
  solid: (c, n = 6, s = 1) => new Texture(16, 16).fill(c).noise(n, s).finish(),
  // eixo u ao longo da rua. lines: 'none' | 'center' (faixa dupla amarela) | 'dash' (tracejada branca) | 'cross' (faixa de pedestres)
  asphalt(lines = 'none', seed = 3) {
    const t = new Texture(64, 64).fill(C(68, 68, 74)).noise(26, seed);
    for (let i = 0; i < 40; i++) t.px((i * 37) % 64, (i * 53) % 64, 40, 40, 44);
    if (lines === 'center') { t.rect(0, 29, 64, 2, C(226, 190, 40)); t.rect(0, 33, 64, 2, C(226, 190, 40)); }
    if (lines === 'dash') { for (let x = 0; x < 64; x += 32) t.rect(x, 31, 18, 2, C(230, 230, 224)); }
    if (lines === 'cross') { for (let y = 4; y < 60; y += 10) t.rect(0, y, 64, 5, C(222, 222, 216)); }
    t.rect(0, 0, 64, 1, C(150, 150, 150)).rect(0, 63, 64, 1, C(150, 150, 150));
    return t.noise(10, seed + 1).finish();
  },
  sidewalk(seed = 5) { const t = new Texture(32, 32).fill(C(176, 172, 160)).noise(18, seed); t.rect(0, 0, 32, 1, C(120, 118, 110)); t.rect(0, 0, 1, 32, C(120, 118, 110)); t.rect(0, 16, 32, 1, C(130, 128, 120)); t.rect(16, 0, 1, 16, C(130, 128, 120)); return t.finish(); },
  grass(seed = 7) { const t = new Texture(32, 32).fill(C(70, 130, 56)).noise(40, seed); for (let i = 0; i < 40; i++) t.px((i * 13) % 32, (i * 29) % 32, 98, 156, 70); return t.finish(); },
  sand(seed = 9) { return new Texture(32, 32).fill(C(222, 200, 150)).noise(24, seed).finish(); },
  waterSoft(seed = 11) { const t = new Texture(32, 32).fill(C(52, 128, 196)).noise(10, seed); for (let i = 0; i < 18; i++) { const x = (i * 11) % 32, y = (i * 7) % 32; t.rect(x, y, 4, 1, C(110, 176, 222)); } return t.finish(); },
  water(seed = 11) { const t = new Texture(32, 32).fill(C(40, 120, 190)).noise(20, seed); for (let i = 0; i < 26; i++) { const x = (i * 11) % 32, y = (i * 7) % 32; t.rect(x, y, 3, 1, C(170, 220, 245)); } return t.finish(); },
  concrete(c = C(150, 150, 150), seed = 13) { const t = new Texture(32, 32).fill(c).noise(22, seed); return t.finish(); },
  roof(seed = 15) { const t = new Texture(32, 32).fill(C(88, 88, 92)).noise(34, seed); t.rect(0, 0, 32, 1, C(60, 60, 64)); return t.finish(); },
  // fachada de prédio: paredes + grade de janelas. lit = fração de janelas acesas (0..1), night escurece a parede
  facade(wall = C(190, 170, 140), cols = 4, rows = 4, lit = 0, night = false, seed = 17) {
    const t = new Texture(64, 64).fill(night ? mix(wall, C(10, 12, 40), 0.7) : wall).noise(18, seed); const R = rng(seed + 100), cw = 64 / cols, rh = 64 / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = Math.floor(c * cw + cw * 0.22), y = Math.floor(r * rh + rh * 0.2), w = Math.floor(cw * 0.56), h = Math.floor(rh * 0.6), on = R() < lit;
      t.rect(x - 1, y - 1, w + 2, h + 2, night ? C(8, 8, 20) : mix(wall, C(0, 0, 0), 0.45));
      t.rect(x, y, w, h, on ? C(255, 214, 110) : (night ? C(20, 30, 70) : C(86, 126, 160)));
      if (!on && !night) t.rect(x, y, w, Math.max(1, h >> 2), C(150, 190, 215));
    }
    return t.finish();
  },
  shop(c = C(220, 90, 70), seed = 19) { const t = new Texture(64, 32).fill(C(210, 200, 180)).noise(14, seed); t.rect(4, 8, 56, 20, C(60, 90, 120)); t.rect(2, 2, 60, 6, c); for (let i = 0; i < 8; i++) t.rect(4 + i * 7, 2, 4, 6, mix(c, C(255, 255, 255), 0.4)); return t.finish(); },
  trunk(seed = 21) { const t = new Texture(16, 16).fill(C(130, 92, 56)).noise(20, seed); for (let y = 0; y < 16; y += 3) t.rect(0, y, 16, 1, C(88, 60, 36)); return t.finish(); },
  // folha de palmeira (corte por alpha): ponta em cima, base embaixo
  palmLeaf(seed = 23) {
    const t = new Texture(32, 32); t.cutout = true; const R = rng(seed);
    for (let y = 0; y < 32; y++) { const k = 1 - y / 31, hw = Math.sin(Math.PI * (0.2 + 0.8 * k)) * 14 * (1 - 0.3 * k); for (let x = 0; x < 32; x++) { const dx = Math.abs(x - 15.5); const tooth = (y % 4 < 2) ? 0 : 2; if (dx < hw - tooth) { const g = 100 + R() * 36; t.px(x, y, 40, g, 50, 255); } } t.px(15, y, 90, 70, 40); t.px(16, y, 90, 70, 40); }
    return t.finish();
  },
  carGlass() { const t = new Texture(32, 16).fill(C(30, 40, 56)); t.rect(0, 0, 32, 3, C(80, 110, 140)); for (let x = 4; x < 32; x += 11) t.rect(x, 0, 1, 16, C(20, 24, 30)); return t.finish(); },
  skin(c = C(222, 170, 130)) { return new Texture(8, 8).fill(c).noise(8, 3).finish(); },
  face(skin = C(222, 170, 130), hair = C(40, 30, 24)) { const t = new Texture(16, 16).fill(skin); t.rect(0, 0, 16, 5, hair); t.rect(3, 7, 3, 2, C(255, 255, 255)); t.rect(10, 7, 3, 2, C(255, 255, 255)); t.px(4, 8, 20, 20, 30); t.px(11, 8, 20, 20, 30); t.rect(5, 12, 6, 1, C(150, 70, 60)); return t.finish(); },
  sprite(w, h) { const t = new Texture(w, h); t.cutout = true; return t; },
  sunSprite() { const t = new Texture(32, 32); t.cutout = true; t.disc(16, 16, 15, C(255, 244, 200), 255); t.disc(16, 16, 11, C(255, 252, 235), 255); return t.finish(); },
  cloud(seed = 31) { const t = new Texture(32, 16); t.cutout = true; const R = rng(seed); for (let i = 0; i < 6; i++) t.disc(5 + i * 4 + (R() * 3 | 0), 9 - (R() * 4 | 0), 4 + (R() * 3 | 0), C(250, 238, 232)); for (let x = 0; x < 32; x++) for (let y = 11; y < 16; y++) t.px(x, y, 0, 0, 0, 0); return t.finish(); },
  sign(text, fg = C(255, 90, 200), bg = C(20, 10, 40)) { const w = Math.max(32, text.length * 6 + 6), tw = 1 << Math.ceil(Math.log2(w)), t = new Texture(tw, 16).fill(bg); t.rect(0, 0, tw, 1, fg); t.rect(0, 15, tw, 1, fg); T.drawText(t, text, Math.floor((tw - text.length * 6) / 2), 4, fg); return t.finish(); },
  // texto 5x7 em uma textura
  drawText(t, str, x, y, c) { for (const ch of String(str).toUpperCase()) { const g = FONT[ch] || FONT[' ']; for (let r = 0; r < 7; r++) for (let q = 0; q < 5; q++) if (g[r][q] === '#') t.px(x + q, y + r, c[0], c[1], c[2]); x += 6; } }
};
// fonte bitmap 5x7
const F = s => s.split('|');
const FONT = {
  ' ': F('.....|.....|.....|.....|.....|.....|.....'), A: F('.###.|#...#|#...#|#####|#...#|#...#|#...#'), B: F('####.|#...#|#...#|####.|#...#|#...#|####.'), C: F('.####|#....|#....|#....|#....|#....|.####'),
  D: F('####.|#...#|#...#|#...#|#...#|#...#|####.'), E: F('#####|#....|#....|####.|#....|#....|#####'), F: F('#####|#....|#....|####.|#....|#....|#....'), G: F('.####|#....|#....|#.###|#...#|#...#|.###.'),
  H: F('#...#|#...#|#...#|#####|#...#|#...#|#...#'), I: F('.###.|..#..|..#..|..#..|..#..|..#..|.###.'), J: F('..###|...#.|...#.|...#.|...#.|#..#.|.##..'), K: F('#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#'),
  L: F('#....|#....|#....|#....|#....|#....|#####'), M: F('#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#'), N: F('#...#|##..#|#.#.#|#..##|#...#|#...#|#...#'), O: F('.###.|#...#|#...#|#...#|#...#|#...#|.###.'),
  P: F('####.|#...#|#...#|####.|#....|#....|#....'), Q: F('.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#'), R: F('####.|#...#|#...#|####.|#.#..|#..#.|#...#'), S: F('.####|#....|#....|.###.|....#|....#|####.'),
  T: F('#####|..#..|..#..|..#..|..#..|..#..|..#..'), U: F('#...#|#...#|#...#|#...#|#...#|#...#|.###.'), V: F('#...#|#...#|#...#|#...#|#...#|.#.#.|..#..'), W: F('#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#'),
  X: F('#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#'), Y: F('#...#|#...#|.#.#.|..#..|..#..|..#..|..#..'), Z: F('#####|....#|...#.|..#..|.#...|#....|#####'),
  0: F('.###.|#...#|#..##|#.#.#|##..#|#...#|.###.'), 1: F('..#..|.##..|..#..|..#..|..#..|..#..|.###.'), 2: F('.###.|#...#|....#|...#.|..#..|.#...|#####'), 3: F('####.|....#|....#|.###.|....#|....#|####.'),
  4: F('...#.|..##.|.#.#.|#..#.|#####|...#.|...#.'), 5: F('#####|#....|####.|....#|....#|#...#|.###.'), 6: F('.###.|#....|#....|####.|#...#|#...#|.###.'), 7: F('#####|....#|...#.|..#..|.#...|.#...|.#...'),
  8: F('.###.|#...#|#...#|.###.|#...#|#...#|.###.'), 9: F('.###.|#...#|#...#|.####|....#|....#|.###.'),
  '.': F('.....|.....|.....|.....|.....|.##..|.##..'), ',': F('.....|.....|.....|.....|.##..|..#..|.#...'), ':': F('.....|.##..|.##..|.....|.##..|.##..|.....'), '!': F('..#..|..#..|..#..|..#..|..#..|.....|..#..'),
  '?': F('.###.|#...#|....#|...#.|..#..|.....|..#..'), '-': F('.....|.....|.....|#####|.....|.....|.....'), '+': F('.....|..#..|..#..|#####|..#..|..#..|.....'), '/': F('....#|....#|...#.|..#..|.#...|#....|#....'),
  '%': F('##..#|##.#.|...#.|..#..|.#...|.#.##|#..##'), '$': F('..#..|.####|#.#..|.###.|..#.#|####.|..#..'), '(': F('...#.|..#..|.#...|.#...|.#...|..#..|...#.'), ')': F('.#...|..#..|...#.|...#.|...#.|..#..|.#...'),
  "'": F('..#..|..#..|.#...|.....|.....|.....|.....'), '*': F('.....|#.#.#|.###.|#####|.###.|#.#.#|.....'), '=': F('.....|.....|#####|.....|#####|.....|.....'), '<': F('...#.|..#..|.#...|#....|.#...|..#..|...#.'), '>': F('.#...|..#..|...#.|....#|...#.|..#..|.#...'),
  '#': F('.#.#.|#####|.#.#.|.#.#.|#####|.#.#.|.....'), '@': F('.###.|#...#|#.###|#.#.#|#.###|#....|.####'), '_': F('.....|.....|.....|.....|.....|.....|#####')
};
T.FONT = FONT;
module.exports = T;
