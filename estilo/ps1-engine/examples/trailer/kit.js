'use strict';
// kit.js — utilitários compartilhados pelos cenários do trailer (cores em 0..255).
const E = require('../../src'); const { Scene, Node, Material, Camera, Mesh, Textures: T, Models, Props, People, spline, clamp, lerp, ease, rng } = E; const { person } = People;
const ENV = {
  sunset: { skyTop: [96, 62, 150], skyHor: [255, 150, 112], fog: [248, 160, 134], fogNear: 40, fogFar: 170, ambient: [0.7, 0.62, 0.72], sun: [0.8, 0.55, 0.42], dir: [0.6, 0.35, 0.5] },
  day: { skyTop: [58, 128, 232], skyHor: [200, 226, 246], fog: [190, 216, 240], fogNear: 50, fogFar: 180, ambient: [0.78, 0.78, 0.82], sun: [0.65, 0.6, 0.5], dir: [0.4, 0.85, 0.3] },
  gold: { skyTop: [226, 168, 96], skyHor: [255, 224, 160], fog: [250, 212, 150], fogNear: 25, fogFar: 120, ambient: [0.78, 0.7, 0.62], sun: [0.8, 0.6, 0.4], dir: [0.7, 0.3, 0.4] },
  night: { skyTop: [4, 6, 26], skyHor: [66, 30, 96], fog: [34, 20, 60], fogNear: 25, fogFar: 110, ambient: [0.92, 0.9, 1.0], sun: [0.12, 0.12, 0.25], dir: [0.3, 0.8, 0.3] },
  dark: { skyTop: [10, 8, 20], skyHor: [20, 14, 36], fog: [14, 10, 28], fogNear: 8, fogFar: 40, ambient: [0.85, 0.8, 0.95], sun: [0.2, 0.2, 0.3], dir: [0.3, 0.8, 0.3] },
  storm: { skyTop: [60, 66, 76], skyHor: [120, 124, 130], fog: [110, 114, 120], fogNear: 15, fogFar: 90, ambient: [0.8, 0.8, 0.84], sun: [0.3, 0.3, 0.32], dir: [0.3, 0.8, 0.3] },
  mud: { skyTop: [120, 110, 84], skyHor: [210, 190, 140], fog: [200, 178, 130], fogNear: 20, fogFar: 100, ambient: [0.8, 0.74, 0.62], sun: [0.6, 0.5, 0.36], dir: [0.5, 0.5, 0.3] },
  room: { skyTop: [40, 24, 20], skyHor: [60, 36, 28], fog: [34, 22, 18], fogNear: 12, fogFar: 40, ambient: [0.78, 0.66, 0.58], sun: [0.5, 0.36, 0.22], dir: [0.3, 0.7, 0.4] }
};
const mat = (c, sh = 'flat', o = {}) => new Material(Object.assign({ color: c, shading: sh }, o)); const C = (r, g, b) => [r, g, b];
const box = (w, h, d, m, p, o) => new Node({ mesh: Mesh.box(w, h, d, o), mat: m, pos: p });
const memoT = (() => { const c = {}; return (k, f) => c[k] || (c[k] = f()); })();
function ground(scene, tex, size, tile, y = 0, color = [128, 128, 128], shading = 'flat', rep = 1) { const n = Math.ceil(size / tile); const nd = new Node({ mesh: memoT('gr' + size + tile + rep, () => Mesh.grid(size, size, n, n, { rep: [rep, rep] })), mat: new Material({ tex, color, shading }), pos: [0, y, 0] }); scene.add(nd); return nd; }
function water(scene, size = 600, y = 0, color = [128, 128, 128]) { const nd = ground(scene, memoT('wtex', () => T.water()), size, 12, y, color, 'unlit', 2); return nd; }
const OUTFITS = [{ outfit: 'tee', top: C(240, 240, 240), bottom: C(60, 80, 140) }, { outfit: 'tee', top: C(230, 60, 80), bottom: C(40, 40, 60) }, { outfit: 'shorts', top: C(250, 210, 60), bottom: C(60, 160, 220) }, { outfit: 'bikini', top: C(255, 90, 160), bottom: C(255, 90, 160), female: true }, { outfit: 'bikini', top: C(60, 200, 220), bottom: C(60, 200, 220), female: true }, { outfit: 'shirtless', bottom: C(240, 240, 240) }, { outfit: 'dress', top: C(250, 120, 60), bottom: C(250, 120, 60), female: true }, { outfit: 'tee', top: C(70, 200, 120), bottom: C(220, 220, 230) }];
const SKINS = [C(224, 172, 132), C(180, 124, 92), C(122, 84, 60), C(240, 200, 168), C(96, 64, 48)], HAIRS = [C(40, 28, 22), C(20, 14, 12), C(200, 160, 80), C(120, 60, 30), C(16, 16, 20), C(220, 90, 150)];
function crowd(scene, n, x0, z0, x1, z1, o = {}) { const R = rng(o.seed || 3), list = []; for (let i = 0; i < n; i++) { const of = OUTFITS[(R() * OUTFITS.length) | 0], p = person(Object.assign({}, of, { skin: SKINS[(R() * SKINS.length) | 0], hair: HAIRS[(R() * HAIRS.length) | 0], hairStyle: ['short', 'long', 'curly', 'bun', 'cap'][(R() * 5) | 0], capColor: C(...[[230, 60, 60], [60, 120, 230], [240, 240, 240]][(R() * 3) | 0]), female: of.female || R() < 0.4 })); p.pos = [x0 + R() * (x1 - x0), o.y || 0, z0 + R() * (z1 - z0)]; p.rot[1] = o.face === undefined ? R() * 6.28 : o.face + (R() - 0.5) * 0.6; p.ph = R() * 6.28; p.sp = 0.7 + R() * 0.8; scene.add(p); list.push(p); } return list; }
// prédios de fundo (skyline) em um arco ao longo de z
function skyline(scene, z, x0, x1, night = false, seed = 5, hmax = 90) { const R = rng(seed); for (let x = x0; x < x1; x += 14 + R() * 12) { const w = 12 + R() * 14, h = 20 + R() * R() * hmax, b = Models.building(w, h, 12 + R() * 8, { seed: Math.floor(R() * 999), night }); b.pos = [x, 0, z + R() * 12]; scene.add(b); } }
function palmRow(scene, x0, x1, z, step = 9, seed = 2, y = 0) { const R = rng(seed); for (let x = x0; x <= x1; x += step) { const p = Models.palm(Math.floor(R() * 99), 7 + R() * 3); p.pos = [x + (R() - 0.5) * 2, y, z + (R() - 0.5) * 2]; scene.add(p); } }
const sunNode = (scene, size = 40, color) => { const n = new Node({ sprite: { tex: T.sunSprite(), w: size, h: size, unlit: true, fog: false } }); scene.add(n); return n; };
const birds = (scene, n, seed = 1) => { const R = rng(seed), list = []; for (let i = 0; i < n; i++) { const b = new Node({ sprite: { tex: Props_Tx().bird(), w: 1.6, h: 0.8, unlit: true, fog: false } }); b.base = [R() * 60 - 30, 18 + R() * 14, R() * 60 - 10]; b.sp = 2 + R() * 2; scene.add(b); list.push(b); } return list; };
function Props_Tx() { return Props.Tx; }
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
// câmera por quadros-chave: keys = [{u, pos, target, fov, roll}]; u em 0..1
function camKeys(keys, u, cam) { let a = keys[0], b = keys[keys.length - 1]; for (let i = 0; i < keys.length - 1; i++) if (u >= keys[i].u && u <= keys[i + 1].u) { a = keys[i]; b = keys[i + 1]; break; } const k = ease(clamp((u - a.u) / Math.max(1e-6, b.u - a.u))); cam.pos = lerp3(a.pos, b.pos, k); cam.target = lerp3(a.target, b.target, k); cam.fov = lerp(a.fov || 60, b.fov || 60, k); cam.roll = lerp(a.roll || 0, b.roll || 0, k); }
const dolly = (p0, p1, t0, t1, fov = 62, roll = [0, 0]) => [{ u: 0, pos: p0, target: t0, fov, roll: roll[0] }, { u: 1, pos: p1, target: t1, fov, roll: roll[1] }];
module.exports = { E, Scene, Node, Material, Camera, Mesh, T, Models, Props, People, person, ENV, mat, C, box, ground, water, crowd, skyline, palmRow, sunNode, birds, camKeys, dolly, lerp3, spline, clamp, lerp, ease, rng, memoT, OUTFITS, SKINS, HAIRS };
