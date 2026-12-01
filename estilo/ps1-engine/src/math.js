'use strict';
// Matrizes 4x4 em array linha-maior (m[r*4+c]); vetores coluna. Mundo destro: x direita, y cima, z para o espectador.
const mat = {
  ident: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul(a, b) { const o = new Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { let s = 0; for (let k = 0; k < 4; k++) s += a[r * 4 + k] * b[k * 4 + c]; o[r * 4 + c] = s; } return o; },
  // M = T * Ry * Rx * Rz * S
  trs(p, r, s) {
    const cx = Math.cos(r[0]), sx = Math.sin(r[0]), cy = Math.cos(r[1]), sy = Math.sin(r[1]), cz = Math.cos(r[2]), sz = Math.sin(r[2]);
    const Ry = [cy, 0, sy, 0, 0, 1, 0, 0, -sy, 0, cy, 0, 0, 0, 0, 1], Rx = [1, 0, 0, 0, 0, cx, -sx, 0, 0, sx, cx, 0, 0, 0, 0, 1], Rz = [cz, -sz, 0, 0, sz, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    const R = mat.mul(Ry, mat.mul(Rx, Rz));
    for (let i = 0; i < 3; i++) { R[i * 4] *= s[0]; R[i * 4 + 1] *= s[1]; R[i * 4 + 2] *= s[2]; }
    R[3] = p[0]; R[7] = p[1]; R[11] = p[2]; return R;
  },
  // matriz de vista: x direita, y cima, z = profundidade (positiva à frente). roll em radianos.
  lookAt(eye, target, up, roll = 0) {
    let f = vec.norm(vec.sub(target, eye)); let r = vec.norm(vec.cross(f, up)); if (vec.len(r) < 1e-6) r = [1, 0, 0]; let u = vec.cross(r, f);
    if (roll) { const c = Math.cos(roll), s = Math.sin(roll); const r2 = vec.add(vec.mul(r, c), vec.mul(u, s)), u2 = vec.sub(vec.mul(u, c), vec.mul(r, s)); r = r2; u = u2; }
    return [r[0], r[1], r[2], -vec.dot(r, eye), u[0], u[1], u[2], -vec.dot(u, eye), f[0], f[1], f[2], -vec.dot(f, eye), 0, 0, 0, 1];
  }
};
const vec = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
};
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k);
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// spline Catmull-Rom por pontos [[x,y,z],...], t em 0..1
function spline(pts, t) { const n = pts.length - 1, x = clamp(t) * n, i = Math.min(n - 1, Math.floor(x)), k = x - i; const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)]; return [0, 1, 2].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * k + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * k * k + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * k * k * k)); }
module.exports = { mat, vec, clamp, lerp, ease, rng, spline };
