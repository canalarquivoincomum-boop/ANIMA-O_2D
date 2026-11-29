// story_noir.js — vitrine do estilo Leonida Noir (use ?style=noir).
(function (G) {
  const sh = G.sh, H = G.H;
  sh(0, r => ({ set: 'bar', so: { glow: 1 }, look: 'retro', cam: [530, 214, 2.7, 2.2], lower: { a: 'BAR NO DESERTO · SAN ANDREAS', b: '2021', t: 0.6 } }));
  sh(1, r => ({ set: 'house', look: 'day', ov: 'rec', cam: [470, 290, 1.3, 1.05], lower: { a: 'LEONIDA', b: '2026', t: 0.5 }, actors: [{ c: 'jason', back: true, x: [[0, 140], [4.8, 330]], s: 0.85, y: 520, p: 'stand', look: [470, 300] }] }));
  sh(13, r => ({ set: 'busin', look: 'wary', dutch: -3, dof: { far: 4 }, cam: H.face(560, 556, 0.95, 2.0, 0.12, true, 40), actors: [{ c: 'raul', x: 560, y: 556, s: 0.95, p: 'sitIdle', e: 'flat', look: [900, 190] }] }));
  sh(15, r => ({ set: 'plain', so: { c1: '#1d2140', c2: '#3a4070', floor: 470 }, look: 'wary', cam: [512, 372, 1.7, 1.8], actors: [{ c: 'elias', x: 330, y: 560, s: 1.0, e: 'shock', look: [690, 330] }, { c: 'raul', x: 700, y: 560, s: 1.0, e: 'flat', look: [330, 330], f: -1 }] }));
  sh(57, r => ({ set: 'garage', look: 'sim', so: { n: 140, door: false }, dof: { far: 3 }, cam: [430, 270, 1.0, 1.2], lower: { a: 'GARAGEM DO ELIAS', b: 'BELVILLE', t: 0.5 }, actors: [{ c: 'elias', x: 330, y: 540, s: 0.95, p: 'writing', e: 'focus', look: [430, 200] }],
    deco: (t, lt) => ({ fore: G.FX.rays(150, 20, 500, 520, 120, '#ffe3a0', 0.26, 4) + G.FX.motes(t, 40, 100, 60, 900, 520, '#ffe9b0', 0.6) }) }));
  sh(62, r => ({ set: 'airport', so: { cancel: 1 }, look: 'wary', cam: [420, 250, 1.4, 1.5], stamp: [{ s: 'CANCELADO', x: 700, y: 320, r: -8, t: 1.0 }], actors: [{ c: 'elias', x: 620, y: 540, s: 0.9, p: 'stand', e: 'worry', look: [320, 160] }] }));
  sh(140, r => ({ set: 'sea', look: 'sim', so: { edge: 560 }, dutch: 2, cam: [560, 330, 1.2, 1.3], title: { s: 'O FIM DO MUNDO', sz: 62, sub: 'LEONIDA', y: 170, t: 0.4 }, deco: (t, lt) => ({ behind: G.boat(380, 470, 1.0, t, { still: true }) }), actors: [{ c: 'elias', x: 340, y: 470, s: 0.55, p: 'sit', e: 'dread', look: [700, 400] }, { c: 'raul', x: 430, y: 470, s: 0.55, p: 'rowing', e: 'worry', look: [700, 400], f: -1 }] }));
  sh(259, r => ({ set: 'garage', look: 'real', so: { n: 140 }, ov: 'rec', cam: [430, 290, 1.1, 1.2], actors: [{ c: 'elias', x: 450, y: 540, s: 1.0, p: 'stand', e: 'tired', dissolve: [[0, 0], [1.5, 0.05], [4, 0.85, 'lin']], look: [150, 520], seed: 2 }, { c: 'jason', back: true, x: 130, y: 560, s: 1.1, z: 2, p: 'relax', look: [450, 330] }] }));
  sh(298, r => ({ set: 'vice', look: 'dusk', so: { stand: 560 }, cam: [512, 330, 1.05, 1.12], lower: { a: 'VICE CITY', b: 'SEMANAS DEPOIS', t: 0.4 }, actors: [{ c: 'elias', x: 520, y: 545, s: 0.8, p: 'relax', e: 'flat', look: [200, 450] }] }));
})(window);
