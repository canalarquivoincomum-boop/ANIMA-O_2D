'use strict';
const { vec } = require('./math');
// Malha de triângulos: pos(9/tri), uv(6/tri, 0..1), col(9/tri: brilho "assado" por vértice, 1 = neutro), nrm(9/tri).
// Convenção: triângulos CCW vistos de fora (mundo destro, y para cima).
class Mesh {
  constructor() { this.pos = []; this.uv = []; this.col = []; this.nrm = []; this.radius = 0; }
  tri(a, b, c, ua, ub, uc, o = {}) {   // o.out = direção "para fora" (corrige o enrolamento), o.n = [na,nb,nc] normais, o.c = [ca,cb,cc] brilhos
    const out = o.out; let n = vec.norm(vec.cross(vec.sub(b, a), vec.sub(c, a)));
    let nn = o.n, cc = o.c || [1, 1, 1];
    if (out && vec.dot(n, out) < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; if (nn) nn = [nn[0], nn[2], nn[1]]; cc = [cc[0], cc[2], cc[1]]; n = vec.mul(n, -1); }
    if (!nn) nn = [n, n, n];
    this.pos.push(...a, ...b, ...c); this.uv.push(...ua, ...ub, ...uc); this.col.push(...cc.map(v => [v, v, v]).flat()); this.nrm.push(...nn[0], ...nn[1], ...nn[2]); return this;
  }
  // quad BL, BR, TR, TL (CCW de fora). uv: [u0,v0,u1,v1] em 0..1 (v para baixo na textura); padrão cobre tudo, TL=(0,0)
  quad(bl, br, tr, tl, o = {}) {
    const [ru, rv] = o.rep || [1, 1], u0 = o.u0 || 0, v0 = o.v0 || 0;
    const UBL = [u0, v0 + rv], UBR = [u0 + ru, v0 + rv], UTR = [u0 + ru, v0], UTL = [u0, v0];
    this.tri(bl, br, tr, UBL, UBR, UTR, o); this.tri(bl, tr, tl, UBL, UTR, UTL, o); return this;
  }
  done() { let r = 0; for (let i = 0; i < this.pos.length; i += 3) r = Math.max(r, Math.hypot(this.pos[i], this.pos[i + 1], this.pos[i + 2])); this.radius = r; this.pos = Float32Array.from(this.pos); this.uv = Float32Array.from(this.uv); this.col = Float32Array.from(this.col); this.nrm = Float32Array.from(this.nrm); this.count = this.pos.length / 9; return this; }
  static merge(list) { const m = new Mesh(); for (const a of list) { m.pos.push(...a.pos); m.uv.push(...a.uv); m.col.push(...a.col); m.nrm.push(...a.nrm); } return m.done(); }
  // deslocado/escalado (para montar peças)
  moved(p, s = [1, 1, 1]) { const m = new Mesh(); for (let i = 0; i < this.pos.length; i += 3) m.pos.push(this.pos[i] * s[0] + p[0], this.pos[i + 1] * s[1] + p[1], this.pos[i + 2] * s[2] + p[2]); m.uv = Array.from(this.uv); m.col = Array.from(this.col); m.nrm = Array.from(this.nrm); return m.done(); }

  // caixa centrada. rep: (face)=>[ru,rv] repete a textura; faces: 'px','nx','py','ny','pz','nz'
  static box(w, h, d, o = {}) {
    const x = w / 2, y = h / 2, z = d / 2, m = new Mesh(), rep = o.rep || (() => [1, 1]);
    const F = {
      pz: [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]], nz: [[x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]],
      px: [[x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]], nx: [[-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]],
      py: [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]], ny: [[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]]
    };
    for (const k of (o.faces || Object.keys(F))) m.quad(...F[k], { rep: rep(k), c: o.shade && o.shade[k] ? [o.shade[k], o.shade[k], o.shade[k]] : null });
    return m.done();
  }
  // plano horizontal (normal +y) subdividido em nx×nz tiles — evita o "empenamento" afim e o descarte por z-near
  static grid(w, d, nx, nz, o = {}) {
    const m = new Mesh(), rep = o.rep || [1, 1];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x0 = -w / 2 + i * w / nx, x1 = x0 + w / nx, z0 = -d / 2 + j * d / nz, z1 = z0 + d / nz;
      m.quad([x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0], { rep });
    }
    return m.done();
  }
  // cilindro/cone (eixo y). r0 embaixo, r1 em cima
  static cyl(r0, r1, h, n = 8, o = {}) {
    const m = new Mesh(), y0 = -h / 2, y1 = h / 2, [ru, rv] = o.rep || [1, 1];
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1), mid = [Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)];
      const A = [r0 * c0, y0, r0 * s0], B = [r0 * c1, y0, r0 * s1], C = [r1 * c1, y1, r1 * s1], D = [r1 * c0, y1, r1 * s0];
      const nA = o.smooth ? [c0, 0, s0] : mid, nB = o.smooth ? [c1, 0, s1] : mid;
      m.tri(A, B, C, [i / n * ru, rv], [(i + 1) / n * ru, rv], [(i + 1) / n * ru, 0], { out: mid, n: [nA, nB, nB] });
      m.tri(A, C, D, [i / n * ru, rv], [(i + 1) / n * ru, 0], [i / n * ru, 0], { out: mid, n: [nA, nB, nA] });
      if (o.caps !== false) {
        if (r1 > 0) m.tri([0, y1, 0], D, C, [0.5, 0.5], [0.5 + 0.5 * c0, 0.5 + 0.5 * s0], [0.5 + 0.5 * c1, 0.5 + 0.5 * s1], { out: [0, 1, 0] });
        if (r0 > 0) m.tri([0, y0, 0], A, B, [0.5, 0.5], [0.5 + 0.5 * c0, 0.5 + 0.5 * s0], [0.5 + 0.5 * c1, 0.5 + 0.5 * s1], { out: [0, -1, 0] });
      }
    }
    return m.done();
  }
  static sphere(r, lat = 6, lon = 8) {
    const m = new Mesh(), P = (i, j) => { const th = i / lat * Math.PI, ph = j / lon * Math.PI * 2; return [r * Math.sin(th) * Math.cos(ph), r * Math.cos(th), r * Math.sin(th) * Math.sin(ph)]; };
    for (let i = 0; i < lat; i++) for (let j = 0; j < lon; j++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1), u = j / lon, u1 = (j + 1) / lon, v = i / lat, v1 = (i + 1) / lat, N = p => vec.norm(p);
      if (i > 0) m.tri(a, b, d, [u, v], [u, v1], [u1, v], { out: a, n: [N(a), N(b), N(d)] });
      if (i < lat - 1) m.tri(d, b, c, [u1, v], [u, v1], [u1, v1], { out: a, n: [N(d), N(b), N(c)] });
    }
    return m.done();
  }
  // duas lâminas cruzadas verticais (folhagem, placas); dupla face na material
  static cross(w, h) { const m = new Mesh(), x = w / 2; m.quad([-x, 0, 0], [x, 0, 0], [x, h, 0], [-x, h, 0]); m.quad([0, 0, -x], [0, 0, x], [0, h, x], [0, h, -x]); return m.done(); }
  // lâmina simples (normal +z) com base em y=0
  static plane(w, h, o = {}) { const m = new Mesh(), x = w / 2; m.quad([-x, 0, 0], [x, 0, 0], [x, h, 0], [-x, h, 0], o); return m.done(); }
  // fronde de palmeira: folha curvada saindo da origem para +x, com queda
  static frond(len, wid, drop) {
    const m = new Mesh(), n = 3; let prev = null;
    for (let i = 0; i <= n; i++) { const t = i / n, x = len * t, y = -drop * t * t, hw = wid * Math.sin(Math.PI * (0.15 + 0.85 * t) ) * (1 - 0.35 * t); const L = [x, y, -hw], R = [x, y, hw]; if (prev) { const v0 = (i - 1) / n, v1 = t; m.tri(prev[0], prev[1], R, [0, 1 - v0], [1, 1 - v0], [1, 1 - v1], { out: [0, 1, 0] }); m.tri(prev[0], R, L, [0, 1 - v0], [1, 1 - v1], [0, 1 - v1], { out: [0, 1, 0] }); } prev = [L, R]; }
    return m.done();
  }
}
module.exports = { Mesh };
