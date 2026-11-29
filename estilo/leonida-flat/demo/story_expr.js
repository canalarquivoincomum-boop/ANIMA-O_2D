// story_expr.js — folha de expressões da silhueta (olhos + sobrancelhas + boca em linhas de luz).
(function (G) {
  const L = ['neutral', 'shock', 'worry', 'sad', 'tired', 'focus', 'happy', 'dread'];
  G.shAt(2, r => ({ set: 'plain', so: { c1: '#0a0d1e', c2: '#232a52', floor: 470 }, look: 'sim', nofore: 1, cam: [760, 400, 2.3, 2.3], actors: L.map((e, i) => ({ c: i % 2 ? 'raul' : 'elias', x: 70 + i * 126, y: 560, s: 0.62, p: 'stand', e, look: [512, 300], rim: i % 2 ? 'cyan' : 'amber', idle: 0 })) }));
  G.shAt(0, r => ({ set: 'plain', so: { c1: '#0a0d1e', c2: '#232a52', floor: 470 }, look: 'sim', nofore: 1, cam: [250, 400, 2.3, 2.3],
    actors: L.map((e, i) => ({ c: i % 2 ? 'raul' : 'elias', x: 70 + i * 126, y: 560, s: 0.62, p: 'stand', e, look: [512, 300], rim: i % 2 ? 'cyan' : 'amber', idle: 0 })) }));
})(window);
