'use strict';
const { Mesh } = require('./mesh'); const { Node, Material } = require('./scene'); const T = require('./textures'); const Models = require('./models'); const { rng } = require('./math');
const TILE = 10, PERIOD = 6;
// cidade em grade: ruas a cada 60 m (largura 10 m), calçadas, quarteirões com prédios, palmeiras, postes, praia + mar a leste (+x)
function build(o = {}) {
  const night = !!o.night, N = o.size || 24, R = rng(o.seed || 7), root = new Node({ name: 'city' }), cars = [];
  const tiles = { road: new Mesh(), roadZ: new Mesh(), inter: new Mesh(), walk: new Mesh(), lot: new Mesh(), sand: new Mesh(), water: new Mesh() };
  // ladrilho 10 m subdividido em k×k (menos deformação afim, como os jogos de PS1 faziam)
  const SUB = o.sub || 2;
  const q = (m, ix, iz, rot) => { const x0 = ix * TILE - TILE / 2, z0 = iz * TILE - TILE / 2, z1 = z0 + TILE, st = TILE / SUB;
    const uvOf = (x, z) => rot ? [(z1 - z) / TILE, (x - x0) / TILE] : [(x - x0) / TILE, (z - z0) / TILE];
    for (let i = 0; i < SUB; i++) for (let j = 0; j < SUB; j++) { const xa = x0 + i * st, xb = xa + st, za = z0 + j * st, zb = za + st;
      const bl = [xa, 0, zb], br = [xb, 0, zb], tr = [xb, 0, za], tl = [xa, 0, za], ub = [uvOf(xa, zb), uvOf(xb, zb), uvOf(xb, za), uvOf(xa, za)];
      m.tri(bl, br, tr, ub[0], ub[1], ub[2], { out: [0, 1, 0] }); m.tri(bl, tr, tl, ub[0], ub[2], ub[3], { out: [0, 1, 0] }); } };
  const mod = (a, b) => ((a % b) + b) % b;
  for (let ix = -N; ix <= N; ix++) for (let iz = -N; iz <= N; iz++) {
    const mx = mod(ix, PERIOD), mz = mod(iz, PERIOD);
    if (mx === 0 && mz === 0) q(tiles.inter, ix, iz); else if (mz === 0) q(tiles.road, ix, iz, false); else if (mx === 0) q(tiles.roadZ, ix, iz, true);
    else if (mx === 1 || mx === PERIOD - 1 || mz === 1 || mz === PERIOD - 1) q(tiles.walk, ix, iz); else q(tiles.lot, ix, iz);
  }
  const xEdge = N * TILE + TILE; for (let ix = N + 1; ix <= N + 3; ix++) for (let iz = -N; iz <= N; iz++) q(tiles.sand, ix, iz);
  for (let ix = N + 4; ix <= N + 16; ix++) for (let iz = -N - 4; iz <= N + 4; iz++) q(tiles.water, ix, iz);
  const nm = night ? [88, 88, 112] : [128, 128, 128], sh = night ? 'unlit' : 'flat';
  const mats = {
    road: new Material({ tex: T.asphalt('center'), color: nm, shading: sh }), roadZ: new Material({ tex: T.asphalt('center', 4), color: nm, shading: sh }), inter: new Material({ tex: T.asphalt('cross', 5), color: nm, shading: sh }),
    walk: new Material({ tex: T.sidewalk(), color: nm, shading: sh }), lot: new Material({ tex: T.concrete([120, 120, 118]), color: nm, shading: sh }), sand: new Material({ tex: T.sand(), color: nm, shading: sh }), water: new Material({ tex: T.water(), color: night ? [70, 80, 130] : [128, 128, 128], shading: 'unlit' })
  };
  tiles.road.done(); for (const k of Object.keys(tiles)) { const m = tiles[k]; if (m.count === undefined) m.done(); root.add(new Node({ mesh: m, mat: mats[k], name: 'ground_' + k, zBias: k === 'water' ? -0.2 : 0 })); }
  const waterNode = root.children[root.children.length - 1];
  // prédios nos quarteirões
  const blocks = []; for (let bx = -Math.floor(N / PERIOD); bx < Math.floor(N / PERIOD); bx++) for (let bz = -Math.floor(N / PERIOD); bz < Math.floor(N / PERIOD); bz++) {
    const cx = (bx * PERIOD + PERIOD / 2) * TILE, cz = (bz * PERIOD + PERIOD / 2) * TILE; blocks.push([cx, cz]);
    const parts = R() < 0.55 ? 1 : 2;
    for (let p = 0; p < parts; p++) { const w = 20 + R() * 8, d = parts === 1 ? 20 + R() * 8 : 11 + R() * 4, h = 8 + R() * R() * 46, px = cx, pz = cz + (parts === 1 ? 0 : (p ? 8.5 : -8.5));
      const shop = R() < 0.4 ? [[220, 80, 70], [60, 160, 200], [230, 190, 60], [200, 70, 170]][(R() * 4) | 0] : null; const b = Models.building(w, h, d, { seed: Math.floor(R() * 1000), night, shop }); b.pos = [px, 0, pz]; root.add(b); }
  }
  // palmeiras e postes ao longo das calçadas
  for (let ix = -N; ix <= N; ix++) for (let iz = -N; iz <= N; iz++) { const mx = mod(ix, PERIOD), mz = mod(iz, PERIOD); const onWalk = (mx === 1 || mx === PERIOD - 1 || mz === 1 || mz === PERIOD - 1) && mx !== 0 && mz !== 0;
    if (onWalk && R() < 0.22) { const p = Models.palm(Math.floor(R() * 99), 6 + R() * 3); p.pos = [ix * TILE + (R() - 0.5) * 4, 0, iz * TILE + (R() - 0.5) * 4]; root.add(p); }
    if (mx === 1 && mz === 1 || mx === PERIOD - 1 && mz === PERIOD - 1) { const l = Models.lamp(night); l.pos = [ix * TILE, 0, iz * TILE]; root.add(l); } }
  // faixas e carros: eixo x em z=60*j (dir +x / -x). pistas a ±2.5 m do centro
  const roadsZ = []; for (let j = -Math.floor(N / PERIOD); j <= Math.floor(N / PERIOD); j++) roadsZ.push(j * PERIOD * TILE);
  const palette = [[200, 40, 40], [40, 90, 200], [230, 200, 50], [240, 240, 240], [40, 160, 90], [220, 120, 30], [30, 30, 36]];
  const ncars = o.cars === undefined ? 26 : o.cars; for (let i = 0; i < ncars; i++) {
    const axis = R() < 0.5 ? 'x' : 'z', line = roadsZ[(R() * roadsZ.length) | 0], dir = R() < 0.5 ? 1 : -1, speed = 8 + R() * 10, off = R() * 400;
    const c = Models.car(palette[(R() * palette.length) | 0]); root.add(c); cars.push({ node: c, axis, line, dir, speed, off, lane: dir * 2.6, len: N * TILE * 2 });
  }
  const city = {
    node: root, cars, waterNode, N, TILE, PERIOD, blocks,
    update(t) {
      for (const c of cars) { const s = ((c.off + c.speed * t) % c.len) - c.len / 2; const a = c.dir * s; if (c.axis === 'x') { c.node.pos = [a, 0, c.line + (c.dir > 0 ? 2.6 : -2.6)]; c.node.rot[1] = c.dir > 0 ? 0 : Math.PI; } else { c.node.pos = [c.line + (c.dir > 0 ? -2.6 : 2.6), 0, a]; c.node.rot[1] = c.dir > 0 ? -Math.PI / 2 : Math.PI / 2; }
        for (const w of c.node.children) if (w.name === 'wheel') w.rot[2] = -t * c.speed * 2.4; }
      waterNode.uvOffset = [t * 0.05, t * 0.03];
    }
  };
  return city;
}
module.exports = { build, TILE, PERIOD };
