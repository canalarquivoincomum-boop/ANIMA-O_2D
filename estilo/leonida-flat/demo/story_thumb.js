// story_thumb.js — miniaturas do vídeo (use &thumb=1 para tirar as barras).
(function (G) {
  G.shAt(0, r => ({ set: 'garage', look: 'sim', lut: [0.75, 2.2, 0.9], so: { n: 140, strP: 1, door: false }, nofore: 1, cam: [470, 300, 1.12, 1.12],
    title: { s: 'SUMIU DO GTA 6', sz: 96, y: 118, t: 0.0, ls: 4, sub: 'A HISTÓRIA DE ELIAS' },
    actors: [{ c: 'elias', x: 470, y: 610, s: 1.3, p: 'holdSign', e: 'stare', look: [470, 250], rim: 'amber', hold: { h: 'B', o: 'sign', dy: -34, a: { lines: ['VOCÊ CONSEGUE', 'ME VER?'], w: 200, h: 92, sz: 24 } } }],
    deco: (t) => ({ fore: G.FX.rays(150, 20, 500, 520, 120, '#ffe3a0', 0.3, 4) }) }));
})(window);
