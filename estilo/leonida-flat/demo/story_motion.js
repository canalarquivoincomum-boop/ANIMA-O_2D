// story_motion.js — trecho em movimento (frases 57–60): a garagem vira sala de investigação; fios que se desenham; contador 140.
(function (G) {
  const sh = G.sh, H = G.H;
  sh(57, r => ({ set: 'garage', look: 'wary', lut: [0.7, 2.3, 0.85], so: { n: 0, door: false }, soFn: (t, lt) => ({ n: Math.min(140, Math.floor(lt * 16)), door: false }), dof: { far: 3 }, cam: [[0, 430, 300, 1.0], [3.6, 450, 270, 1.14]],
    lower: { a: 'GARAGEM DO ELIAS', b: 'BELVILLE', t: 0.4, out: 3.4 }, actors: [{ c: 'elias', x: [[0, 560], [1.6, 400], [3.4, 300]], y: 540, s: 0.95, p: [[0, 'stand'], [1.6, 'writing']], e: 'focus', look: [430, 200], hold: { h: 'R', o: 'pen', dy: 4 } }],
    deco: (t, lt) => ({ fore: G.FX.rays(150, 20, 500, 520, 120, '#ffe3a0', 0.22, 4) + G.FX.motes(t, 36, 100, 60, 900, 520, '#ffe9b0', 0.55) }) }));
  sh(58, r => ({ set: 'garage', look: 'wary', lut: [0.7, 2.3, 0.85], so: { n: 140 }, soFn: (t, lt) => ({ n: 140, strP: Math.min(1, lt / 3.2), notes: 4 }), dof: { far: 3 }, cam: [[0, 380, 220, 1.5], [3.8, 500, 200, 1.25, 'io']],
    deco: (t, lt) => ({ fore: G.FX.motes(t, 30, 100, 60, 900, 520, '#ffe9b0', 0.5) }) }));
  sh(59, r => ({ set: 'garage', look: 'sim', lut: [0.7, 2.3, 0.85], so: { n: 140, strP: 1 }, cam: [[0, 470, 250, 1.05], [4.6, 470, 235, 1.35]], count: { from: 0, to: 140, t0: 0.9, dur: 2.2, x: 512, y: 190, sz: 120, label: 'FOTOGRAFIAS' }, tr: 'w',
    actors: [{ c: 'elias', x: 470, y: 540, s: 0.95, p: [[0, 'writing'], [2.6, 'stand']], e: [[0, 'focus'], [3.2, 'worry']], look: [[0, [470, 200]], [3.4, [800, 420]]] }] }));
  sh(60, r => ({ set: 'house', so: { tod: 'dusk' }, look: 'dusk', lut: [0.7, 2.3, 0.85], cam: [[0, 460, 300, 1.2], [3, 440, 300, 1.0]], tr: 'x',
    actors: [{ c: 'elias', x: [[0, 220], [3, 640]], y: 520, s: 0.8, p: 'relax', e: 'tired', look: [900, 380] }] }));
})(window);
