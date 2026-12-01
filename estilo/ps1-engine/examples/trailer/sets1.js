'use strict';
const K = require('./kit'); const { Scene, Node, Material, Mesh, T, Models, Props, person, ENV, mat, C, box, ground, water, crowd, skyline, palmRow, sunNode, birds, camKeys, dolly, clamp, lerp, ease, rng } = K;
const mk = (envName, extra = {}) => { const s = new Scene(); s.env = { ...s.env, ...ENV[envName], ...extra }; return s; };
const fly = (list, t) => list.forEach((b, i) => { b.pos = [b.base[0] + Math.sin(t * 0.6 + i) * 4 + t * b.sp * 0.5, b.base[1] + Math.sin(t * 2 + i * 2) * 0.8, b.base[2]]; });
const S = {};
// 1) rodovia elevada sobre a baía ao pôr do sol
S.highway = () => { const s = mk('sunset'), cars = [], R = rng(4); water(s, 800, -0.4);
  s.add(box(300, 1.2, 17, mat(C(120, 120, 128)), [0, 7, 0])); s.add(new Node({ mesh: Mesh.grid(300, 17, 30, 2, { rep: [30, 1] }), mat: new Material({ tex: T.asphalt('dash'), shading: 'flat' }), pos: [0, 7.62, 0] }));
  for (let x = -140; x <= 140; x += 24) s.add(box(2.4, 7.4, 3, mat(C(140, 140, 146)), [x, 3.3, 0])); for (const z of [-8.3, 8.3]) s.add(box(300, 0.9, 0.3, mat(C(170, 170, 176)), [0, 8.1, z]));
  for (let i = 0; i < 14; i++) { const c = (i % 4 === 0) ? Props.pickup(C(230, 230, 235)) : Models.car([[200, 40, 40], [40, 90, 200], [230, 200, 50], [240, 240, 240], [30, 30, 36], [60, 160, 90]][(R() * 6) | 0]); c.dir = i % 2 ? 1 : -1; c.off = R() * 300; c.spd = 14 + R() * 8; c.lane = c.dir * 3.6; s.add(c); cars.push(c); }
  skyline(s, -150, -260, 260, false, 9, 110); const sun = sunNode(s, 46), bd = birds(s, 14, 3);
  return { scene: s, below: [90, 60, 110], update(t) { cars.forEach(c => { const x = ((c.off + c.spd * t) % 300) - 150; c.pos = [c.dir * x, 7.62, c.lane]; c.rot[1] = c.dir > 0 ? 0 : Math.PI; c.children.forEach(w => { if (w.name === 'wheel') w.rot[2] = -t * 8; }); }); fly(bd, t); },
    cam(u, t, cam) { camKeys(dolly([-70, 15, 44], [20, 11, 40], [10, 9, -6], [60, 8, -6], 66), u, cam); sun.pos = [cam.pos[0] + 90, 22, cam.pos[2] - 60]; } }; };
// 2) cerca com arame farpado ao pôr do sol (prisão)
S.fence = () => { const s = mk('sunset', { fogNear: 20, fogFar: 120 }), sun = sunNode(s, 70); ground(s, T.concrete([150, 120, 90]), 300, 10, 0, [128, 120, 110]);
  const f = Props.fence(40, 3.4, true); f.pos = [0, 0, 0]; s.add(f); const f2 = Props.fence(60, 3.4, true); f2.pos = [0, 0, -7]; s.add(f2);
  const tower = box(4, 10, 4, mat(C(60, 54, 60)), [34, 5, -30]); s.add(tower); s.add(box(6, 2.4, 6, mat(C(40, 36, 44)), [34, 11, -30]));
  skyline(s, -170, -200, 200, false, 14, 60); palmRow(s, -60, 60, -40, 11, 6); const bd = birds(s, 8, 2);
  return { scene: s, below: [140, 110, 90], update(t) { fly(bd, t); }, cam(u, t, cam) { camKeys(dolly([-6, 1.8, 7], [-2, 3.2, 6], [10, 3.6, -20], [12, 5.4, -20], 58), u, cam); sun.pos = [cam.pos[0] + 60, 9 + u * 3, cam.pos[2] - 150]; } }; };
// 3) vista do ônibus: presa de macacão laranja olhando o pátio pela janela
S.busWindow = () => { const s = mk('room', { ambient: [0.9, 0.62, 0.42], sun: [0.8, 0.4, 0.2], fog: [60, 36, 28], fogNear: 20, fogFar: 60 }); s.add(box(4, 3, 8, mat(C(60, 44, 36)), [0, 1.5, 0], { faces: ['px', 'nx', 'py', 'ny', 'pz', 'nz'] }));
  // pátio visto pela janela (painel pintado)
  const yard = new T.Texture(64, 48); for (let y = 0; y < 48; y++) for (let x = 0; x < 64; x++) { if (y < 26) { const k = y / 26; yard.px(x, y, 250 - 40 * k, 150 + 50 * k, 100 + 70 * k); } else yard.px(x, y, 150, 120, 80); } for (let x = 0; x < 64; x += 5) yard.rect(x, 20, 1, 12, C(60, 50, 40)); for (const x of [12, 30, 44, 52]) { yard.rect(x, 30, 3, 6, C(250, 120, 30)); yard.px(x + 1, 29, 220, 170, 130); } yard.disc(40, 24, 3, C(255, 240, 200)); yard.finish();
  s.add(new Node({ mesh: Mesh.plane(2.4, 1.6), mat: new Material({ tex: yard, shading: 'unlit' }), pos: [-1.95, 1.2, 0], rot: [0, Math.PI / 2, 0] })); s.add(box(0.15, 2, 3.4, mat(C(30, 24, 20)), [-1.9, 1.7, -2], {})); s.add(box(0.15, 2, 3.4, mat(C(30, 24, 20)), [-1.9, 1.7, 2], {}));
  const p = person({ female: true, outfit: 'jumpsuit', top: C(250, 120, 20), bottom: C(250, 120, 20), skin: C(204, 148, 116), hair: C(38, 24, 20), hairStyle: 'long' }); p.pos = [-0.9, 0.0, 0]; p.rot[1] = -Math.PI / 2 - 0.25; s.add(p); p.sit(); p.pelvis.pos[1] = 0.58;
  const seat = box(0.8, 0.5, 1.1, mat(C(90, 50, 40)), [-0.9, 0.3, 0]); s.add(seat);
  return { scene: s, below: [40, 30, 24], update(t) { p.head.rot = [0.02, -0.5 + Math.sin(t * 0.8) * 0.06, 0]; }, cam(u, t, cam) { camKeys(dolly([1.4, 1.65, 1.5], [0.7, 1.62, 0.9], [-0.9, 1.55, 0], [-1.0, 1.55, 0], 44), u, cam); } }; };
// 6) aérea do mar com jet ski
S.aerialSea = () => { const s = mk('day'), wk = water(s, 900, 0), ski = Props.jetski(), ski2 = Props.jetski(C(40, 120, 230)); s.add(ski, ski2); const foam = []; for (let i = 0; i < 26; i++) { const f = new Node({ sprite: { tex: Props.Tx.glow(C(240, 250, 255)), w: 2.2, h: 2.2, unlit: true, fog: false, blend: 'add' } }); s.add(f); foam.push(f); }
  const path = (t, r, ph) => [Math.cos(t * 0.45 + ph) * r, 0.5, Math.sin(t * 0.45 + ph) * r];
  return { scene: s, noSky: true, below: [20, 120, 170], update(t) { const p = path(t, 26, 0), q = path(t * 1.1, 14, 2.4); ski.pos = p; ski.rot[1] = -(t * 0.45) + 0; ski2.pos = q; ski2.rot[1] = -(t * 0.495 + 2.4); foam.forEach((f, i) => { const tt = t - i * 0.07, pp = path(tt, 26, 0); f.pos = [pp[0], 0.4, pp[2]]; f.visible = true; }); wk.uvOffset = [t * 0.04, t * 0.02]; },
    cam(u, t, cam) { const p = path(t, 26, 0); cam.pos = [p[0] * 0.6, 60 - u * 22, p[2] * 0.6 + 8]; cam.target = [p[0], 0, p[2]]; cam.fov = 62; cam.up = [0, 0, -1]; } }; };
// 7) torres de prédios vistas de baixo com palmeiras
S.towersUp = () => { const s = mk('day'); ground(s, T.sidewalk(), 200, 10, 0); const R = rng(8); for (let i = 0; i < 7; i++) { const b = Models.building(14 + R() * 8, 70 + R() * 60, 14 + R() * 6, { seed: 20 + i, wall: [[240, 240, 245], [210, 230, 240], [255, 230, 210]][i % 3] }); b.pos = [(i - 3) * 22, 0, -20 - (i % 3) * 8]; s.add(b); } palmRow(s, -30, 30, 4, 12, 4);
  return { scene: s, below: [140, 140, 140], update() { }, cam(u, t, cam) { camKeys(dolly([-4, 1.4, 14], [4, 2.2, 10], [0, 38, -20], [4, 52, -20], 74, [0.12, 0.05]), u, cam); } }; };
// 8) pântano ao entardecer: aerobarco cruza o campo, pássaros
S.swamp = () => { const s = mk('gold', { fogNear: 12, fogFar: 90 }); ground(s, T.grass(), 300, 10, 0, [150, 130, 70], 'flat', 3); const R = rng(6); for (let i = 0; i < 90; i++) { const g = new Node({ sprite: { tex: Props.Tx.grassTall(), w: 2.6, h: 2.2, unlit: true } }); g.pos = [(R() - 0.5) * 120, 0, -R() * 80 + 6]; s.add(g); }
  for (let i = 0; i < 9; i++) { const tr = new Node({ mesh: Mesh.cyl(0.25, 0.15, 12, 5, { caps: false }), mat: mat(C(90, 70, 50)), pos: [(R() - 0.5) * 100, 6, -20 - R() * 50] }); s.add(tr); s.add(new Node({ mesh: Mesh.cyl(0.1, 2.8, 4, 6), mat: mat(C(60, 90, 50), 'flat', { doubleSided: true }), pos: [tr.pos[0], 13, tr.pos[2]] })); }
  const boat = Props.airboat(); s.add(boat); const sun = sunNode(s, 56), bd = birds(s, 16, 7); const haze = []; for (let i = 0; i < 8; i++) { const h = new Node({ sprite: { tex: Props.Tx.glow(C(255, 215, 150)), w: 36, h: 14, unlit: true, fog: false, blend: 'add' } }); h.pos = [(i - 4) * 16, 3, -45 - (i % 3) * 8]; s.add(h); haze.push(h); }
  return { scene: s, below: [150, 130, 70], update(t) { boat.pos = [-40 + t * 7, 0.3, -14]; boat.rot[1] = 0.1; fly(bd, t); }, cam(u, t, cam) { camKeys(dolly([-18, 1.6, 6], [-8, 1.8, 4], [-5, 2.6, -14], [4, 2.6, -14], 60), u, cam); sun.pos = [cam.pos[0] + 20, 8, cam.pos[2] - 120]; } }; };
// 9) praia lotada com guarda-sóis
S.beach = () => { const s = mk('day', { fogFar: 200 }); ground(s, T.sand(), 400, 10, 0, [140, 135, 125], 'flat', 3); const sea = new Node({ mesh: Mesh.grid(400, 160, 40, 16, { rep: [2, 2] }), mat: new Material({ tex: T.water(), shading: 'unlit' }), pos: [0, 0.05, 120] }); s.add(sea); const R = rng(11);
  const um = [C(230, 60, 80), C(60, 140, 230), C(250, 210, 60), C(60, 200, 130), C(250, 140, 40), C(255, 255, 255)]; for (let i = 0; i < 26; i++) { const u = Props.umbrella(um[i % 6]); u.pos = [(R() - 0.5) * 70, 0, 4 + R() * 40]; s.add(u); }
  const people = crowd(s, 46, -36, 0, 36, 44, { seed: 5, face: Math.PI }); palmRow(s, -40, 40, 52, 10, 3); skyline(s, 150, -140, 140, false, 12, 70);
  return { scene: s, below: [220, 200, 150], update(t) { people.forEach((p, i) => { p.walk(t * 4.2 * p.sp + p.ph, 0.9); p.pos[2] -= 0.012 * p.sp; if (p.pos[2] < -4) p.pos[2] = 44; }); }, cam(u, t, cam) { camKeys(dolly([-14, 1.7, -3], [14, 1.9, -1], [-4, 1.5, 12], [20, 1.5, 14], 62), u, cam); } }; };
// 10) lancha saltando diante de navio e guindastes
S.harbor = () => { const s = mk('day', { fogFar: 260 }); const wk = water(s, 900, 0); const ship = Props.cargoShip(); ship.pos = [-8, 0, -70]; s.add(ship); for (let i = 0; i < 4; i++) { const c = Props.crane(); c.pos = [-90 + i * 42, 0, -120]; s.add(c); }
  const boat = Props.speedboat(); s.add(boat); const spray = []; for (let i = 0; i < 20; i++) { const f = new Node({ sprite: { tex: Props.Tx.glow(C(240, 250, 255)), w: 1.6, h: 1.6, unlit: true, fog: false, blend: 'add' } }); s.add(f); spray.push(f); }
  return { scene: s, below: [30, 120, 170], update(t) { const x = -30 + t * 20, jump = Math.max(0, Math.sin((t - 0.35) * 3.4)) * 1.8 * (t > 0.35 && t < 1.2 ? 1 : 0); boat.pos = [x, 0.2 + jump, 6]; boat.rot[2] = Math.sin(t * 3) * 0.05 + jump * 0.08; boat.rot[1] = 0; spray.forEach((f, i) => { f.pos = [x - 2 - i * 0.7, 0.3 + (i % 3) * 0.3, 6 + Math.sin(i + t * 4) * 1.1]; }); wk.uvOffset = [t * 0.06, t * 0.03]; },
    cam(u, t, cam) { camKeys(dolly([-26, 1.2, 14], [-4, 1.4, 13], [-12, 2, 6], [6, 3, 4], 64), u, cam); } }; };
module.exports = { S, mk, fly };
