// story_sets.js — folha de cenários (só para a prévia): um plano por cenário, com Elias para dar escala.
(function (G) {
  const L = [['street', {}, 545], ['busstop', {}, 545], ['busin', {}, 556], ['workshop', {}, 540], ['garage', { n: 140, sim: true, raulPhoto: true, door: true }, 540], ['house', { sale: true }, 500], ['sea', { edge: 520 }, 520], ['bar', { glow: 1 }, 540], ['airport', { cancel: 1 }, 540], ['road', { block: 1 }, 520], ['forest', {}, 540], ['bath', { }, 548], ['room', {}, 560], ['vice', { stand: 560 }, 545], ['street', { tod: 'night' }, 545], ['plain', {}, 526]];
  L.forEach((q, i) => G.sh(i, r => ({ set: q[0], so: q[1], cam: [512, 288, 1, 1.03], actors: [{ c: 'elias', x: q[0] === 'sea' ? 300 : 420, y: q[2], s: 0.72, p: 'relax', e: 'neutral', look: [800, 300] }, { c: 'raul', x: 560, y: q[2], s: 0.72, p: 'relax', e: 'neutral', look: [300, 300], f: -1 }] })));
})(window);
