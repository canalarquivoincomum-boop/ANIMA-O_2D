'use strict';
// Personagens articulados no nível de um jogo "realista" de PS1 (várias centenas de triângulos): cabeça esférica com rosto texturizado 32x32,
// pescoço, tronco em 2 blocos, braços e pernas com cotovelo/joelho, mãos e pés. Poses por rotação das juntas.
const { Mesh } = require('./mesh'); const { Node, Material } = require('./scene'); const T = require('./textures'); const { rng } = require('./math');
const memo = (() => { const c = {}; return (k, f) => c[k] || (c[k] = f()); })();
const C = (r, g, b) => [r, g, b];
function faceTex(o) {   // 32x32: pele sombreada, olhos, sobrancelhas, nariz, boca, óculos/lenço/barba opcionais; cabelo no topo
  const k = JSON.stringify([o.skin, o.hair, o.glasses, o.mask, o.beard, o.lip, o.brow, o.female, o.hairStyle]); return memo('face' + k, () => {
    const t = new T.Texture(32, 32), s = o.skin, sh = s.map(v => v * 0.82), hl = s.map(v => Math.min(255, v * 1.08)); t.fill(s);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { if (x < 4 || x > 27) t.px(x, y, ...sh); }
    t.rect(0, 0, 32, o.hairStyle === 'bald' ? 0 : 7, o.hair); if (o.hairStyle === 'long' || o.hairStyle === 'curly') { t.rect(0, 0, 4, 32, o.hair); t.rect(28, 0, 4, 32, o.hair); }
    if (o.hairStyle === 'cap') { t.rect(0, 0, 32, 9, o.capColor || C(230, 230, 230)); t.rect(0, 9, 32, 2, sh); }
    t.rect(7, 12, 6, 3, C(246, 246, 246)); t.rect(19, 12, 6, 3, C(246, 246, 246)); t.rect(9, 12, 3, 3, C(46, 30, 24)); t.rect(21, 12, 3, 3, C(46, 30, 24)); t.px(10, 12, 255, 255, 255); t.px(22, 12, 255, 255, 255);
    const br = o.brow || o.hair; t.rect(7, 10, 6, 1, br); t.rect(19, 10, 6, 1, br); t.rect(15, 14, 2, 6, sh); t.rect(14, 19, 4, 1, sh);
    t.rect(11, 23, 10, 2, o.lip || (o.female ? C(190, 70, 80) : C(150, 80, 70))); t.rect(12, 25, 8, 1, sh);
    if (o.glasses) { t.rect(5, 11, 10, 5, C(20, 20, 26)); t.rect(17, 11, 10, 5, C(20, 20, 26)); t.rect(15, 12, 2, 1, C(20, 20, 26)); t.rect(6, 11, 3, 1, C(90, 90, 110)); t.rect(18, 11, 3, 1, C(90, 90, 110)); }
    if (o.beard) { t.rect(4, 22, 24, 9, o.hair.map(v => v * 0.9)); t.rect(11, 23, 10, 2, o.lip || C(150, 80, 70)); }
    if (o.mask) { t.rect(0, 17, 32, 15, o.mask); for (let i = 0; i < 40; i++) t.px((i * 7) % 32, 18 + (i * 5) % 13, 240, 200, 200); }
    return t.finish(); });
}
function person(o = {}) {
  const skin = o.skin || C(224, 172, 132), hair = o.hair || C(40, 28, 22), top = o.top || C(60, 120, 200), bottom = o.bottom || C(40, 40, 60), shoes = o.shoes || C(30, 30, 34), fem = !!o.female, sc = o.scale || 1, outfit = o.outfit || 'tee';
  const bare = outfit === 'bikini' || outfit === 'shirtless', full = outfit === 'jumpsuit' || outfit === 'uniform';
  const col = c => new Material({ color: c, shading: 'gouraud' }), skinM = col(skin), topM = col(top), botM = col(bottom), shoeM = col(shoes), hairM = col(hair);
  const armC = (outfit === 'tee' || bare || outfit === 'dress') ? skinM : topM, legC = (outfit === 'shorts' || bare || outfit === 'dress') ? skinM : botM;
  const root = new Node({ scale: [sc, sc, sc] }), pelvis = new Node({ pos: [0, 0.95, 0] }); root.add(pelvis);
  const sw = fem ? 0.86 : 1, B = (w, h, d, m, p) => new Node({ mesh: memo('b' + w + h + d, () => Mesh.box(w, h, d)), mat: m, pos: p });
  const cyl = (r0, r1, h, m, p, n = 6) => new Node({ mesh: memo('c' + r0 + r1 + h + n, () => Mesh.cyl(r0, r1, h, n, { smooth: true })), mat: m, pos: p });
  pelvis.add(B(0.34 * (fem ? 1.04 : 1), 0.2, 0.22, outfit === 'dress' ? topM : botM, [0, 0, 0]));
  const torso = new Node({ pos: [0, 0.1, 0] }); pelvis.add(torso);
  torso.add(B(0.32 * sw, 0.26, 0.2, bare && outfit !== 'bikini' ? skinM : topM, [0, 0.13, 0])); torso.add(B(0.38 * sw, 0.28, 0.22, outfit === 'bikini' ? skinM : (bare ? skinM : topM), [0, 0.39, 0]));
  if (outfit === 'bikini') { torso.add(B(0.39 * sw, 0.1, 0.225, topM, [0, 0.42, 0.005])); pelvis.add(B(0.35, 0.1, 0.225, botM, [0, -0.02, 0])); }
  if (outfit === 'uniform') torso.add(B(0.11, 0.08, 0.03, new Material({ color: C(230, 200, 60), shading: 'unlit' }), [0.1, 0.45, 0.115]));
  if (o.chain) torso.add(B(0.2, 0.012, 0.01, new Material({ color: C(240, 200, 60), shading: 'unlit' }), [0, 0.5, 0.115]));
  const neck = cyl(0.05, 0.055, 0.1, skinM, [0, 0.58, 0]); torso.add(neck);
  const head = new Node({ pos: [0, 0.69, 0] }); torso.add(head);
  head.add(new Node({ mesh: memo('head', () => Mesh.sphere(0.12, 5, 8)), mat: new Material({ tex: faceTex({ skin, hair, glasses: o.glasses, mask: o.mask, beard: o.beard, female: fem, hairStyle: o.hairStyle, capColor: o.capColor, lip: o.lip }), shading: 'gouraud' }), scale: [1, 1.18, 1.02] }));
  // textura da esfera dá a volta; a frente (+z) recebe o rosto num painel plano levemente à frente
  head.add(new Node({ mesh: memo('faceplane', () => Mesh.plane(0.2, 0.26)), mat: new Material({ tex: faceTex({ skin, hair, glasses: o.glasses, mask: o.mask, beard: o.beard, female: fem, hairStyle: o.hairStyle, capColor: o.capColor, lip: o.lip }), shading: 'gouraud', cutout: false }), pos: [0, -0.13, 0.108], zBias: 0.05 }));
  const hs = o.hairStyle || (fem ? 'long' : 'short');
  if (hs === 'long') { head.add(B(0.25, 0.1, 0.27, hairM, [0, 0.1, -0.01])); head.add(B(0.26, 0.3, 0.08, hairM, [0, -0.04, -0.12])); }
  else if (hs === 'curly') head.add(new Node({ mesh: memo('curly', () => Mesh.sphere(0.16, 4, 6)), mat: hairM, pos: [0, 0.04, -0.02] }));
  else if (hs === 'short') head.add(B(0.25, 0.08, 0.26, hairM, [0, 0.12, -0.01])); else if (hs === 'bun') { head.add(B(0.25, 0.08, 0.26, hairM, [0, 0.12, -0.01])); head.add(new Node({ mesh: memo('bun', () => Mesh.sphere(0.06, 3, 5)), mat: hairM, pos: [0, 0.2, -0.1] })); }
  else if (hs === 'cap') { head.add(B(0.26, 0.09, 0.27, new Material({ color: o.capColor || C(230, 230, 230), shading: 'flat' }), [0, 0.11, -0.01])); head.add(B(0.2, 0.02, 0.12, new Material({ color: o.capColor || C(230, 230, 230), shading: 'flat' }), [0, 0.07, 0.16])); }
  const limb = (px, py, up, lo, m, mlo, r0, r1, hand, name) => { const sh = new Node({ pos: [px, py, 0] }), u = cyl(r0, r1, up, m, [0, -up / 2, 0]), el = new Node({ pos: [0, -up, 0] }), l = cyl(r1, r1 * 0.85, lo, mlo, [0, -lo / 2, 0]); sh.add(u, el); el.add(l); if (hand) el.add(B(0.07, 0.09, 0.04, hand === 'foot' ? skinM : skinM, [0, -lo - 0.04, 0])); sh.el = el; return sh; };
  const sx = 0.22 * sw + 0.04, lA = limb(-sx, 0.5, 0.29, 0.27, armC, o.armLow || armC, 0.05, 0.043, true), rA = limb(sx, 0.5, 0.29, 0.27, armC, o.armLow || armC, 0.05, 0.043, true);
  torso.add(lA, rA);
  const hx = 0.095, lL = limb(-hx, -0.08, 0.44, 0.42, legC, legC, 0.075, 0.058, false), rL = limb(hx, -0.08, 0.44, 0.42, legC, legC, 0.075, 0.058, false);
  for (const l of [lL, rL]) l.el.add(B(0.09, 0.07, 0.2, shoeM, [0, -0.45, 0.04])); pelvis.add(lL, rL);
  const P = { root, pelvis, torso, head, lA, rA, lL, rL };
  // pose: ângulos em radianos. a: [ombroX, ombroZ, cotovelo], l: [quadrilX, quadrilZ, joelho]
  const set = (j, a) => { j.rot[0] = a[0] || 0; j.rot[2] = a[1] || 0; if (j.el) j.el.rot[0] = a[2] || 0; };
  root.pose = (p) => { set(lA, p.lA || [0, 0.08, 0]); set(rA, p.rA || [0, -0.08, 0]); set(lL, p.lL || [0, 0.02, 0]); set(rL, p.rL || [0, -0.02, 0]); torso.rot = p.torso || [0, 0, 0]; head.rot = p.head || [0, 0, 0]; pelvis.pos[1] = 0.95 + (p.y || 0); pelvis.rot = p.pelvis || [0, 0, 0]; };
  root.stand = (t = 0) => root.pose({ lA: [Math.sin(t * 1.4) * 0.05, 0.08, -0.1], rA: [-Math.sin(t * 1.4) * 0.05, -0.08, -0.1], torso: [0, 0, Math.sin(t) * 0.015], head: [Math.sin(t * 0.7) * 0.05, Math.sin(t * 0.5) * 0.2, 0] });
  root.walk = (ph, amp = 1) => { const s = Math.sin(ph) * 0.6 * amp, c = Math.cos(ph); root.pose({ lA: [-s * 0.8, 0.08, -0.25 - Math.max(0, -s) * 0.4], rA: [s * 0.8, -0.08, -0.25 - Math.max(0, s) * 0.4], lL: [s, 0.02, Math.max(0, -s) * 0.9], rL: [-s, -0.02, Math.max(0, s) * 0.9], y: -Math.abs(c) * 0.03 * amp, torso: [0.04, -s * 0.12, 0] }); };
  root.dance = (ph, amp = 1) => { const s = Math.sin(ph), s2 = Math.sin(ph * 2); root.pose({ lA: [-1.4 + s * 0.6 * amp, 0.4, -0.5 + s2 * 0.4], rA: [-1.4 - s * 0.6 * amp, -0.4, -0.5 - s2 * 0.4], lL: [0.1 + s * 0.2, 0.05, 0.2 + Math.max(0, s) * 0.5], rL: [0.1 - s * 0.2, -0.05, 0.2 + Math.max(0, -s) * 0.5], pelvis: [0, s * 0.25 * amp, s2 * 0.1], torso: [0, -s * 0.2 * amp, -s2 * 0.08], head: [0, s * 0.2, s2 * 0.1], y: -0.04 - Math.abs(s2) * 0.04 }); };
  root.armsUp = (ph) => root.pose({ lA: [-2.7 + Math.sin(ph) * 0.2, 0.3, -0.2], rA: [-2.7 - Math.sin(ph) * 0.2, -0.3, -0.2], lL: [0.05, 0.05, 0.1], rL: [0.05, -0.05, 0.1], torso: [0, 0, Math.sin(ph * 0.5) * 0.08], y: -Math.abs(Math.sin(ph)) * 0.05 });
  root.sit = () => root.pose({ lA: [-0.6, 0.1, -0.9], rA: [-0.6, -0.1, -0.9], lL: [-1.5, 0.05, 1.5], rL: [-1.5, -0.05, 1.5], y: -0.45, torso: [0.05, 0, 0] });
  root.drive = (ph = 0) => root.pose({ lA: [-1.2, 0.05, -0.9 + Math.sin(ph) * 0.1], rA: [-1.2, -0.05, -0.9 - Math.sin(ph) * 0.1], lL: [-1.4, 0.05, 1.5], rL: [-1.4, -0.05, 1.5], y: -0.45 });
  root.point = () => root.pose({ lA: [0, 0.1, -0.1], rA: [-1.5, -0.1, 0], torso: [0, -0.2, 0], head: [0, -0.3, 0] });
  Object.assign(root, P); root.stand(0); return root;
}
module.exports = { person, faceTex };
