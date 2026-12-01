'use strict';
const { Mesh } = require('./mesh'); const { Node, Material } = require('./scene'); const T = require('./textures'); const { rng } = require('./math');
const cache = {}; const memo = (k, f) => cache[k] || (cache[k] = f());
const M = {
  // palmeira low-poly: tronco em 3 segmentos levemente inclinados + 7 frondes
  palm(seed = 1, h = 7) {
    const R = rng(seed), n = new Node(), trunkM = new Material({ tex: memo('trunk', () => T.trunk()), shading: 'flat' }), leafM = new Material({ tex: memo('leaf', () => T.palmLeaf()), shading: 'unlit', color: [118, 128, 110], doubleSided: true, cutout: true });
    let y = 0, x = 0, z = 0; const lean = (R() - 0.5) * 0.8, segs = 3, sh = h / segs;
    for (let i = 0; i < segs; i++) { const seg = new Node({ mesh: memo('trunkSeg' + i, () => Mesh.cyl(0.32 - i * 0.05, 0.27 - i * 0.05, sh, 6, { caps: false, rep: [1, 1] })), mat: trunkM, pos: [x, y + sh / 2, z] }); n.add(seg); y += sh; x += lean * 0.5; z += lean * 0.2; }
    const top = new Node({ pos: [x, y, z] }); n.add(top);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + R() * 0.3; top.add(new Node({ mesh: memo('frond', () => Mesh.frond(3.2, 0.9, 1.4)), mat: leafM, rot: [0, a, 0], pos: [0, 0, 0] })); }
    return n;
  },
  // prédio: caixa com fachada repetida (uv por andares/janelas) + teto
  building(w, h, d, o = {}) {
    const R = rng(o.seed || 1), floors = Math.max(2, Math.round(h / 3.2)), cols = Math.max(2, Math.round(Math.max(w, d) / 5)), n = new Node();
    const wall = o.wall || [[205, 170, 130], [150, 190, 200], [210, 120, 140], [225, 215, 190], [120, 150, 190]][(R() * 5) | 0], night = !!o.night, lit = night ? 0.45 : 0.12;
    const tex = T.facade(wall, 4, 4, lit, night, (o.seed || 1) * 7); const fm = new Material({ tex, shading: night ? 'unlit' : 'flat', color: night ? [150, 150, 150] : [128, 128, 128] });
    const repA = [Math.max(1, Math.round(w / 8)), Math.max(1, floors / 4)], repB = [Math.max(1, Math.round(d / 8)), Math.max(1, floors / 4)];
    const body = Mesh.box(w, h, d, { faces: ['px', 'nx', 'pz', 'nz'], rep: f => (f === 'px' || f === 'nx') ? repB : repA });
    n.add(new Node({ mesh: body, mat: fm, pos: [0, h / 2, 0] }));
    n.add(new Node({ mesh: Mesh.box(w, 0.4, d, { faces: ['py'] }), mat: new Material({ tex: memo('roof', () => T.roof()), color: night ? [70, 70, 90] : [128, 128, 128], shading: night ? 'unlit' : 'flat' }), pos: [0, h + 0.2, 0] }));
    if (o.shop) n.add(new Node({ mesh: Mesh.box(w * 0.98, 3, 0.4, { faces: ['pz'] }), mat: new Material({ tex: T.shop(o.shop, (o.seed || 1) + 3), shading: night ? 'unlit' : 'flat' }), pos: [0, 1.7, d / 2 + 0.2] }));
    if (night && R() < 0.6) { const words = ['BAR', 'HOTEL', '24H', 'CLUB', 'PIZZA', 'MOTEL', 'DISCO', 'CAFE'], cols = [[255, 70, 190], [60, 230, 255], [255, 220, 60], [120, 255, 120]]; const s = new Node({ mesh: Mesh.plane(Math.min(9, w * 0.5), 2.2), mat: new Material({ tex: T.sign(words[(R() * words.length) | 0], cols[(R() * cols.length) | 0]), shading: 'unlit', color: [150, 150, 150] }), pos: [0, Math.min(h * 0.55, 9), d / 2 + 0.35], zBias: 0.1 }); n.add(s); }
    return n;
  },
  // carro: carroceria + cabine com vidros + 4 rodas + faróis. Frente em +x.
  car(color = [200, 40, 40], o = {}) {
    const n = new Node(), paint = memo('paint' + color, () => T.solid(color, 10, color[0])), pm = new Material({ tex: paint, shading: 'gouraud' }), gm = new Material({ tex: memo('glass', () => T.carGlass()), shading: 'flat', color: [140, 140, 150] }), wm = new Material({ color: [26, 26, 28], shading: 'flat' }), lm = new Material({ color: [255, 240, 170], shading: 'unlit' }), rm = new Material({ color: [220, 30, 30], shading: 'unlit' });
    n.add(new Node({ mesh: memo('carBody', () => Mesh.box(4.3, 0.8, 1.9)), mat: pm, pos: [0, 0.65, 0] }));
    n.add(new Node({ mesh: memo('carCabin', () => Mesh.box(2.1, 0.7, 1.7, { faces: ['px', 'nx', 'pz', 'nz'] })), mat: gm, pos: [-0.2, 1.4, 0] }));
    n.add(new Node({ mesh: memo('carRoof', () => Mesh.box(2.1, 0.08, 1.7, { faces: ['py'] })), mat: pm, pos: [-0.2, 1.79, 0] }));
    for (const sx of [-1.4, 1.4]) for (const sz of [-0.95, 0.95]) { const w = new Node({ mesh: memo('wheel', () => Mesh.cyl(0.42, 0.42, 0.3, 8)), mat: wm, pos: [sx, 0.42, sz], rot: [Math.PI / 2, 0, 0] }); w.name = 'wheel'; n.add(w); }
    n.add(new Node({ mesh: memo('lamp', () => Mesh.box(0.1, 0.22, 0.4)), mat: lm, pos: [2.16, 0.75, 0.6] })); n.add(new Node({ mesh: memo('lamp', () => Mesh.box(0.1, 0.22, 0.4)), mat: lm, pos: [2.16, 0.75, -0.6] }));
    n.add(new Node({ mesh: memo('lamp', () => Mesh.box(0.1, 0.22, 0.4)), mat: rm, pos: [-2.16, 0.75, 0.6] })); n.add(new Node({ mesh: memo('lamp', () => Mesh.box(0.1, 0.22, 0.4)), mat: rm, pos: [-2.16, 0.75, -0.6] }));
    return n;
  },
  lamp(night = false) { const n = new Node(); n.add(new Node({ mesh: memo('pole', () => Mesh.cyl(0.08, 0.08, 6, 5, { caps: false })), mat: new Material({ color: [70, 70, 76] }), pos: [0, 3, 0] })); n.add(new Node({ mesh: memo('head', () => Mesh.box(0.9, 0.18, 0.3)), mat: new Material({ color: night ? [255, 235, 160] : [190, 190, 190], shading: night ? 'unlit' : 'flat' }), pos: [0.4, 6.05, 0] })); return n; },
  // personagem blocky com articulações: use node.pose(phase, amp) para caminhar
  human(o = {}) {
    const skin = o.skin || [222, 170, 130], shirt = o.shirt || [60, 120, 200], pants = o.pants || [40, 40, 60], hair = o.hair || [40, 30, 24];
    const n = new Node(), body = new Node({ pos: [0, 0.9, 0] }); n.add(body); const mk = (w, h, d, c, p, name) => { const nd = new Node({ mesh: Mesh.box(w, h, d), mat: new Material({ color: c, shading: 'gouraud' }), pos: p, name }); return nd; };
    const torso = mk(0.6, 0.75, 0.32, shirt, [0, 0.45, 0], 'torso'); body.add(torso);
    const head = new Node({ pos: [0, 1.1, 0] }); head.add(new Node({ mesh: memo('head8', () => Mesh.box(0.38, 0.4, 0.38)), mat: new Material({ tex: memo('skin' + skin, () => T.skin(skin)), shading: 'gouraud' }), pos: [0, 0, 0] }));
    head.add(new Node({ mesh: memo('face', () => Mesh.plane(0.36, 0.38)), mat: new Material({ tex: memo('faceT' + skin + hair, () => T.face(skin, hair)), shading: 'unlit' }), pos: [0, -0.19, 0.195], zBias: 0.05 }));
    head.add(new Node({ mesh: memo('hairb', () => Mesh.box(0.4, 0.14, 0.4)), mat: new Material({ color: hair, shading: 'flat' }), pos: [0, 0.2, -0.01] })); body.add(head);
    const limb = (w, h, c, px, py) => { const piv = new Node({ pos: [px, py, 0] }); piv.add(new Node({ mesh: Mesh.box(w, h, w), mat: new Material({ color: c, shading: 'gouraud' }), pos: [0, -h / 2, 0] })); return piv; };
    const armL = limb(0.16, 0.7, shirt, -0.4, 0.8), armR = limb(0.16, 0.7, shirt, 0.4, 0.8), legL = limb(0.22, 0.9, pants, -0.15, 0.05), legR = limb(0.22, 0.9, pants, 0.15, 0.05);
    body.add(armL, armR, legL, legR);
    n.walk = (phase, amp = 1) => { const s = Math.sin(phase) * 0.7 * amp; armL.rot[0] = s; armR.rot[0] = -s; legL.rot[0] = -s; legR.rot[0] = s; body.pos[1] = 0.9 + Math.abs(Math.cos(phase)) * 0.05 * amp; };
    return n;
  }
};
module.exports = M;
