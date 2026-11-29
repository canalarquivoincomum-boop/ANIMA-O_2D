// story_demo.js — 8 planos de vitrine do estilo (mesma ação, com e sem os recursos novos).
(function (G) {
  const sh = G.sh, H = G.H, CH = G.CH; const N = '#1d2747';
  const L = (name) => name;
  sh(11, r => ({ set: 'street', look: 'day', cam: [512, 330, 1.0, 1.08], actors: [{ c: 'elias', x: [[0, 560], [3.2, 360]], y: 545, s: 0.7, p: 'relax', e: 'neutral' }] }));
  sh(13, r => ({ set: 'busin', look: 'day', so: { speed: 1 }, cam: H.face(560, 556, 0.95, 2.0, 0.12, true), actors: [{ c: 'raul', x: 560, y: 556, s: 0.95, p: 'sitIdle', e: 'flat', look: [900, 190] }],
    deco: (t, lt) => ({ near: '', fore: G.FX ? G.FX.rays(40, 40, 700, 420, 140, '#fff3c0', 0.2, 5) : '' }) }));
  sh(36, r => ({ set: 'plain', so: { c1: '#f2e4c8', c2: '#fbf3e2', floor: 470 }, look: 'sim', cam: [512, 290, 1.0, 1.08], actors: ['gas', 'beach', 'cop', 'chef', 'elias'].map((c, i) => ({ c, x: 130 + i * 190, y: 520, s: 0.95, p: 'relax', e: ['happy', 'warm', 'neutral', 'smile', 'curious'][i], look: [512, 270], ph: i * 0.7, echo: i === 4 ? null : [10, -3, 0.5, 2] })) }));
  sh(57, r => ({ set: 'garage', look: 'wary', so: { n: 140, door: true, sim: false }, cam: [430, 270, 1.0, 1.2], actors: [{ c: 'elias', x: 330, y: 540, s: 0.95, p: 'writing', e: 'focus', look: [430, 200] }] }));
  sh(137, r => ({ set: 'sea', look: 'sim', so: { edge: 560 }, cam: [560, 330, 1.2, 1.3], deco: (t, lt) => ({ behind: G.boat(380, 470, 1.0, t, { still: true }) }), actors: [{ c: 'elias', x: 340, y: 470, s: 0.55, p: 'sit', e: 'dread', look: [700, 400] }, { c: 'raul', x: 430, y: 470, s: 0.55, p: 'rowing', e: 'worry', look: [700, 400], f: -1 }] }));
  sh(147, r => ({ set: 'street', look: 'night', so: { tod: 'night' }, cam: [512, 330, 1.05, 1.1], actors: [{ c: 'raul', x: [[0, 380], [3, 380]], y: 545, s: 0.8, p: 'stand', e: 'flat', dissolve: [[0, 0], [1.2, 0], [3.2, 1, 'lin']], seed: 3 }, { c: 'elias', x: 600, y: 545, s: 0.8, p: 'stand', e: 'worry', look: [380, 400] }] }));
  sh(259, r => ({ set: 'garage', look: 'real', so: { n: 140, door: false, sim: false }, ov: 'rec', cam: [430, 290, 1.1, 1.2], actors: [{ c: 'elias', x: 450, y: 540, s: 1.0, p: 'stand', e: 'tired', dissolve: [[0, 0], [1.5, 0.05], [4, 0.85, 'lin']], look: [150, 520], seed: 2 }, { c: 'jason', back: true, x: 130, y: 560, s: 1.1, z: 2, p: 'relax', look: [450, 330] }] }));
  sh(298, r => ({ set: 'vice', look: 'dusk', so: { stand: 560 }, cam: [512, 330, 1.05, 1.12], actors: [{ c: 'elias', x: 520, y: 545, s: 0.8, p: 'relax', e: 'flat', look: [200, 450] }] }));
})(window);
