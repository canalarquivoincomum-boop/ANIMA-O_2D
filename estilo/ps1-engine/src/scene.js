'use strict';
const { mat, vec, clamp } = require('./math');
const { fillTri } = require('./raster');
class Material {
  // shading: 'flat' (luz por face) | 'gouraud' (luz por vértice) | 'unlit' (luminoso/sem luz)
  constructor(o = {}) { this.tex = o.tex || null; this.color = o.color || [128, 128, 128]; this.shading = o.shading || 'flat'; this.doubleSided = !!o.doubleSided; this.alpha = o.alpha === undefined ? 1 : o.alpha; this.blend = o.blend || 'mix'; this.cutout = !!o.cutout; this.fog = o.fog !== false; this.dither = o.dither !== false; }
}
class Node {
  constructor(o = {}) { this.pos = o.pos || [0, 0, 0]; this.rot = o.rot || [0, 0, 0]; this.scale = o.scale || [1, 1, 1]; this.mesh = o.mesh || null; this.mat = o.mat || null; this.sprite = o.sprite || null; this.children = []; this.visible = true; this.zBias = o.zBias || 0; this.uvOffset = null; this.name = o.name || ''; this.tint = null; }
  add(...c) { for (const n of c) this.children.push(n); return this; }
  local() { return mat.trs(this.pos, this.rot, this.scale); }
}
class Camera { constructor() { this.pos = [0, 5, 10]; this.target = [0, 0, 0]; this.up = [0, 1, 0]; this.fov = 65; this.roll = 0; this.near = 0.35; } }
const SKY_DAY = { name: 'day', skyTop: [70, 130, 220], skyHor: [200, 220, 240], fog: [196, 214, 236], fogNear: 30, fogFar: 105, ambient: [0.78, 0.78, 0.82], sun: [0.62, 0.58, 0.5], dir: [0.45, 0.8, 0.4] };
class Scene {
  constructor() { this.root = new Node(); this.env = Object.assign({}, SKY_DAY); this.sprites2d = []; this.stats = {}; }
  add(...ns) { for (const n of ns) this.root.add(n); return ns[0]; }
  // desenha a cena em fb
  render(fb, cam, o = {}) {
    const env = this.env, W = fb.w, H = fb.h, cx = W / 2, cy = H / 2, fl = (H / 2) / Math.tan(cam.fov * Math.PI / 360), ax = cam.aspect ? (W / H) / cam.aspect : 1;
    const view = mat.lookAt(cam.pos, cam.target, cam.up, cam.roll), near = cam.near, far = env.fogFar + (env.drawExtra === undefined ? 12 : env.drawExtra), far2 = far * far;
    const L = vec.norm(env.dir), otStep = o.otStep === undefined ? 0.35 : o.otStep, list = [];
    const snap = o.snap === undefined ? 1 : o.snap;   // 1 = pixel inteiro (PS1). 0 = subpixel (desliga o tremor de vértices)
    let culled = 0;
    const visit = (node, parent) => {
      if (!node.visible) return; const world = mat.mul(parent, node.local());
      if (node.mesh) this.meshTris(node, world, view, cam, L, list, { cx, cy, fl, ax, near, far, far2, W, H, snap, otStep });
      if (node.sprite) this.spriteTris(node, world, view, cam, list, { cx, cy, fl, ax, near, far, W, H, otStep });
      for (const c of node.children) visit(c, world);
    };
    visit(this.root, mat.ident());
    list.sort((a, b) => b.key - a.key);   // do mais longe para o mais perto; empates mantêm a ordem de envio (como o ordering table)
    const fogc = env.fog;
    for (const t of list) fillTri(fb, t.p, t.m);
    this.stats = { tris: list.length };
  }
  meshTris(node, world, view, cam, L, list, k) {
    const mesh = node.mesh, m = node.mat, env = this.env, { cx, cy, fl, ax, near, far, far2, snap, otStep } = k;
    // distância do nó (descarte rápido para objetos pequenos)
    const wx = world[3], wy = world[7], wz = world[11], dxc = wx - cam.pos[0], dyc = wy - cam.pos[1], dzc = wz - cam.pos[2];
    if (mesh.radius < 60 && Math.hypot(dxc, dyc, dzc) - mesh.radius * Math.max(...node.scale) > far) return;
    const P = mesh.pos, UV = mesh.uv, CO = mesh.col, NR = mesh.nrm, n = mesh.count, tex = m.tex, tw = tex ? tex.w : 1, th = tex ? tex.h : 1;
    const MV = mat.mul(view, world), ox = node.uvOffset ? node.uvOffset[0] * tw : 0, oy = node.uvOffset ? node.uvOffset[1] * th : 0;
    const wv = new Float64Array(9), vz = [0, 0, 0], sx = [0, 0, 0], sy = [0, 0, 0], ws = new Float64Array(9);
    const cr = m.color[0] / 128, cg = m.color[1] / 128, cb = m.color[2] / 128, tint = node.tint, fogOn = m.fog && env.fog;
    for (let i = 0; i < n; i++) {
      let anyNear = false, allFar = true, dmax = 0;
      for (let v = 0; v < 3; v++) {
        const o = i * 9 + v * 3, x = P[o], y = P[o + 1], z = P[o + 2];
        const px = world[0] * x + world[1] * y + world[2] * z + world[3], py = world[4] * x + world[5] * y + world[6] * z + world[7], pz = world[8] * x + world[9] * y + world[10] * z + world[11];
        ws[v * 3] = px; ws[v * 3 + 1] = py; ws[v * 3 + 2] = pz;
        const vx = view[0] * px + view[1] * py + view[2] * pz + view[3], vy = view[4] * px + view[5] * py + view[6] * pz + view[7], vzz = view[8] * px + view[9] * py + view[10] * pz + view[11];
        wv[v * 3] = vx; wv[v * 3 + 1] = vy; wv[v * 3 + 2] = vzz; vz[v] = vzz; if (vzz < near) anyNear = true; if (vzz < far) allFar = false;
      }
      if (anyNear || allFar) continue;            // PS1: polígono que cruza o plano de corte some (sem clipping)
      // normal de face (mundo)
      const e1x = ws[3] - ws[0], e1y = ws[4] - ws[1], e1z = ws[5] - ws[2], e2x = ws[6] - ws[0], e2y = ws[7] - ws[1], e2z = ws[8] - ws[2];
      let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      const toCam = (cam.pos[0] - ws[0]) * nx + (cam.pos[1] - ws[1]) * ny + (cam.pos[2] - ws[2]) * nz;
      if (!m.doubleSided && toCam <= 0) continue; if (m.doubleSided && toCam < 0) { nx = -nx; ny = -ny; nz = -nz; }
      // projeção com vértices em pixels inteiros
      for (let v = 0; v < 3; v++) { const z = wv[v * 3 + 2], fx = cx + fl * ax * wv[v * 3] / z, fy = cy - fl * wv[v * 3 + 1] / z; sx[v] = snap ? Math.round(fx) : fx; sy[v] = snap ? Math.round(fy) : fy; }
      if (Math.max(sx[0], sx[1], sx[2]) < 0 || Math.min(sx[0], sx[1], sx[2]) >= k.W || Math.max(sy[0], sy[1], sy[2]) < 0 || Math.min(sy[0], sy[1], sy[2]) >= k.H) continue;
      const rr = [0, 0, 0], gg = [0, 0, 0], bb = [0, 0, 0], ff = [0, 0, 0];
      for (let v = 0; v < 3; v++) {
        let lit = 1, lr = 1, lg = 1, lb = 1;
        if (m.shading !== 'unlit') {
          let ln;
          if (m.shading === 'gouraud') { const o = i * 9 + v * 3, x = NR[o], y = NR[o + 1], z = NR[o + 2]; let vx = world[0] * x + world[1] * y + world[2] * z, vy = world[4] * x + world[5] * y + world[6] * z, vzn = world[8] * x + world[9] * y + world[10] * z; const l = Math.hypot(vx, vy, vzn) || 1; ln = (vx * L[0] + vy * L[1] + vzn * L[2]) / l; if (m.doubleSided && toCam < 0) ln = -ln; }
          else ln = nx * L[0] + ny * L[1] + nz * L[2];
          const d = Math.max(0, ln); lr = env.ambient[0] + env.sun[0] * d; lg = env.ambient[1] + env.sun[1] * d; lb = env.ambient[2] + env.sun[2] * d;
        }
        const baked = CO[i * 9 + v * 3];
        rr[v] = cr * lr * baked * (tint ? tint[0] : 1); gg[v] = cg * lg * baked * (tint ? tint[1] : 1); bb[v] = cb * lb * baked * (tint ? tint[2] : 1);
        ff[v] = fogOn ? clamp((vz[v] - env.fogNear) / (env.fogFar - env.fogNear)) : 0;
      }
      const u = [0, 0, 0], vv = [0, 0, 0]; let useTex = tex; if (tex) { for (let v = 0; v < 3; v++) { u[v] = UV[i * 6 + v * 2] * tw + ox; vv[v] = UV[i * 6 + v * 2 + 1] * th + oy; }
        if (m.mip !== false && tw > 8) { const ta = Math.abs((u[1] - u[0]) * (vv[2] - vv[0]) - (u[2] - u[0]) * (vv[1] - vv[0])), sa = Math.abs((sx[1] - sx[0]) * (sy[2] - sy[0]) - (sx[2] - sx[0]) * (sy[1] - sy[0])), ratio = Math.sqrt(ta / Math.max(sa, 1)); if (ratio > 1.5) { const lod = Math.min(3, Math.floor(Math.log2(ratio / 1.0))); if (lod > 0) { useTex = tex.mip(lod); const k = 1 / (1 << lod); for (let v = 0; v < 3; v++) { u[v] *= k; vv[v] *= k; } } } } }
      const key = Math.floor(((vz[0] + vz[1] + vz[2]) / 3 - node.zBias) / otStep);
      list.push({ key, p: { x: sx.slice(), y: sy.slice(), u, v: vv, r: rr, g: gg, b: bb, f: ff }, m: { tex: useTex, alpha: m.alpha, blend: m.blend, cutout: m.cutout, dither: m.dither, fog: fogOn ? env.fog : null } });
    }
  }
  spriteTris(node, world, view, cam, list, k) {
    const s = node.sprite, env = this.env, x = world[3], y = world[7], z = world[11];
    const vx = view[0] * x + view[1] * y + view[2] * z + view[3], vy = view[4] * x + view[5] * y + view[6] * z + view[7], vzz = view[8] * x + view[9] * y + view[10] * z + view[11];
    if (vzz < cam.near || vzz > k.far) return; const hw = s.w / 2, h = s.h, pt = (dx, dy) => [Math.round(k.cx + k.fl * k.ax * (vx + dx) / vzz), Math.round(k.cy - k.fl * (vy + dy) / vzz)];
    const bl = pt(-hw, 0), br = pt(hw, 0), tr = pt(hw, h), tl = pt(-hw, h), tex = s.tex, f = clamp((vzz - env.fogNear) / (env.fogFar - env.fogNear)) * (s.fog === false ? 0 : 1), c = s.unlit ? 1.0 : 1.05;
    const mk = (a, b, cc, ua, ub, uc) => ({ key: Math.floor((vzz - node.zBias) / k.otStep), p: { x: [a[0], b[0], cc[0]], y: [a[1], b[1], cc[1]], u: [ua[0] * tex.w, ub[0] * tex.w, uc[0] * tex.w], v: [ua[1] * tex.h, ub[1] * tex.h, uc[1] * tex.h], r: [c, c, c], g: [c, c, c], b: [c, c, c], f: [f, f, f] }, m: { tex, cutout: true, alpha: s.alpha === undefined ? 1 : s.alpha, blend: s.blend || 'mix', fog: f > 0 ? env.fog : null } });
    list.push(mk(bl, br, tr, [0, 1], [1, 1], [1, 0])); list.push(mk(bl, tr, tl, [0, 1], [1, 0], [0, 0]));
  }
}
module.exports = { Scene, Node, Material, Camera, SKY_DAY };
