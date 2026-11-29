// story_hook.js — ABERTURA reescrita para prender: teaser (0–4,5 s) + gancho em planos curtos com palavras de impacto.
(function (G) {
  const sh = G.sh, shAt = G.shAt, H = G.H, FX = G.FX; const DK = { c1: '#04050d', c2: '#121733', floor: 480 };
  const W = G.W;
  // ===== TEASER (antes da voz): 6 flashes do que vem aí =====
  shAt(0, r => ({ set: 'plain', so: DK, look: 'sim', nofore: 1, cam: [[0, 512, 330, 1.35], [0.95, 512, 322, 1.6]], ov: 'vhs',
    actors: [{ c: 'elias', x: 512, y: 560, s: 1.1, p: 'holdSign', e: 'stare', look: [512, 250], hold: { h: 'B', o: 'sign', dy: -34, a: { lines: ['VOCÊ CONSEGUE', 'ME VER?'], w: 190, h: 86, sz: 22 } } }] }));
  shAt(0.95, r => ({ set: 'garage', look: 'sim', lut: [0.7, 2.3, 0.85], tr: 'g', so: { n: 140, strP: 1 }, cam: [[0, 430, 250, 1.5], [0.85, 450, 235, 2.3, 'in']], ov: 'rec' }));
  shAt(1.8, r => ({ set: 'garage', look: 'real', lut: [0.7, 2.3, 0.85], tr: 'g', so: { n: 140 }, ov: 'rec', cam: [[0, 440, 300, 1.2], [0.85, 450, 290, 1.5]],
    actors: [{ c: 'elias', x: 450, y: 540, s: 1.0, p: 'stand', e: 'tired', dissolve: [[0, 0], [0.8, 0.9, 'lin']], look: [150, 520], seed: 2 }, { c: 'jason', back: true, x: 130, y: 560, s: 1.1, z: 2, p: 'relax', look: [450, 330] }] }));
  shAt(2.65, r => ({ set: 'plain', so: DK, look: 'sim', tr: 'g', cam: [512, 360, 1.5, 1.7], actors: [{ c: 'elias', x: 330, y: 560, s: 1.0, p: 'stand', e: 'stare', look: [690, 300], echo: [10, -3, 0.5, 2] }, { c: 'raul', x: 700, y: 560, s: 1.0, p: 'stand', e: 'stare', f: -1, look: [330, 300], echo: [-10, -3, 0.5, 2] }] }));
  shAt(3.4, r => ({ set: 'sea', look: 'sim', lut: [0.7, 2.2, 0.85], so: { edge: 520, tod: 'dusk' }, tr: 'g', cam: [[0, 560, 330, 1.5], [0.7, 560, 335, 1.25]], deco: (t) => ({ behind: G.boat(380, 470, 0.9, t, { still: true }) }) }));
  shAt(4.05, r => ({ set: 'plain', so: DK, look: 'sim', tr: 'g', nofore: 1, cam: [512, 300, 1.0, 1.04], title: { s: 'ELIAS', sz: 118, sub: 'O HOMEM QUE SUMIU DO GTA 6', y: 270, t: 0.05, ls: 14 } }));

  // ===== GANCHO (frases 0–9), cortes a cada ~1,5–3 s, palavra de impacto em cada frase =====
  sh(0, r => ({ set: 'bar', so: { glow: 1 }, look: 'retro', tr: 'g', cam: [[0, 600, 214, 2.0], [4.5, 530, 214, 2.7]], lower: { a: 'BAR NO DESERTO', b: 'SAN ANDREAS · 2021', t: 0.6, out: 4 }, emph: [{ s: 'ESCONDEU', t: r(0, 4), dur: 1.3, y: 330, c: '#ffc93c' }] }));
  sh(0, r => ({ set: 'bar', so: { glow: 1 }, look: 'retro', cam: [[0, 520, 200, 4.2], [2.0, 520, 200, 3.4]], tr: 'x' }), 6);
  sh(1, r => ({ set: 'house', so: { tod: 'dusk' }, lut: [0.7, 2.3, 0.85], look: 'dusk', ov: 'rec', tr: 'g', cam: [[0, 470, 290, 1.4], [4.8, 470, 285, 1.1]], count: { from: 2021, to: 2026, t0: 0.15, dur: 1.4, x: 512, y: 200, sz: 124, label: 'CINCO ANOS DEPOIS', out: 3.8 },
    actors: [{ c: 'jason', back: true, x: [[0, 140], [4.8, 340]], s: 0.85, y: 520, p: 'stand', look: [470, 300] }] }));
  sh(2, r => ({ set: 'house', so: { tod: 'dusk' }, lut: [0.7, 2.3, 0.85], look: 'dusk', ov: 'rec', tr: 'g', dutch: -2, cam: [[0, 400, 330, 1.4], [2.4, 400, 330, 1.95]], emph: [{ s: 'DESAPARECIDO', t: r(2, 4), dur: 1.6, y: 250, c: '#ff4f6a', sz: 84 }],
    actors: [{ c: 'jason', back: true, x: 230, s: 0.9, y: 520, look: [350, 330], p: 'relax' }] }));
  sh(3, r => ({ set: 'garage', look: 'sim', lut: [0.7, 2.3, 0.85], so: { n: 140, door: true }, ov: 'rec', tr: 'g', cam: [[0, 430, 250, 1.0], [3.4, 430, 250, 1.35]], lower: { a: 'GARAGEM', b: 'BELVILLE', t: 0.5, out: 3 }, emph: [{ s: 'INVESTIGAÇÃO', t: r(3, 5), dur: 1.5, y: 250, sz: 78 }],
    actors: [{ c: 'jason', back: true, x: 130, y: 560, s: 1.15, z: 2, look: [430, 200], p: 'relax' }] }));
  sh(4, r => ({ set: 'garage', look: 'sim', lut: [0.7, 2.3, 0.85], so: { n: 140, door: true }, ov: 'rec', tr: 'g', cam: [[0, 330, 230, 2.0], [2.4, 330, 230, 2.5]], deco: () => ({ fore: FX.motes(0, 0, 0, 0, 1, 1) }), emph: [{ s: 'IDÊNTICAS', t: r(4, 5), dur: 1.4, y: 480, sz: 70, c: '#7ff0ff' }] }));
  sh(4, r => ({ set: 'street', look: 'sim', lut: [0.7, 2.3, 0.85], tr: 'g', cam: [600, 380, 1.5, 1.6], ov: 'rec', deco: (t, lt) => ({ behind: W.car(380, 452, 0.7, '#7aa6d9', 1) + FX.dissolve(W.car(620, 455, 0.8, '#e8553d', 1), Math.min(1, Math.max(0, (lt - 0.35) / 0.9)), [520, 380, 200, 90], 9, 5) }) }), 6);
  sh(4, r => ({ set: 'garage', look: 'sim', lut: [0.7, 2.3, 0.85], so: { n: 140, door: true }, ov: 'rec', tr: 'g', cam: [850, 180, 3.4, 3.8], deco: (t, lt) => ({ mid: `<g opacity="${Math.min(1, Math.max(0, (lt - 0.4) / 0.3)).toFixed(2)}"><path d="M820,70 l90,100 M910,70 l-90,100" stroke="#e0342f" stroke-width="9" stroke-linecap="round"/></g>` }) }), 11);
  sh(5, r => ({ set: 'garage', look: 'sim', lut: [0.7, 2.3, 0.85], so: { n: 140, door: true }, ov: 'rec', tr: 'g', cam: [[0, 470, 215, 1.6], [2.6, 470, 215, 2.4]], emph: [{ s: 'VIDEOGAME', t: r(5, 8), dur: 1.5, y: 470, sz: 84, c: '#ffc93c' }],
    deco: () => ({ mid: `<g transform="translate(430,170) rotate(-3)">` + W.R(0, 0, 130, 100, '#fffbe8', 3, 3.2) + `<g transform="translate(65,50) scale(2)">${G.OBJ.controller()}</g></g>` }) }));
  const split = (t, lt, s, on) => { const S = G.SETS.plain(t, s.so); return S.far + S.mid + `<g transform="translate(60,92)">${G.houseScene(0, 0, 400, 300, t, { tod: 'dusk' })}${W.R(0, 0, 400, 300, 'none', 0, 5)}</g><g transform="translate(564,92)">${W.R(0, 0, 400, 300, '#6a4630', 0, 5)}${W.R(20, 20, 360, 260, '#a8734a', 0, 0)}<g transform="translate(120,60)">${W.R(-10, -10, 180, 140, '#3a2418', 3, 3.4)}${G.houseScene(0, 0, 160, 120, t, {})}</g></g>` + on(t, lt); };
  sh(6, r => ({ set: 'plain', so: DK, look: 'sim', tr: 'g', cam: [[0, 512, 288, 1.0], [3.6, 512, 288, 1.08]], draw: (t, lt, s) => split(t, lt, s, () => W.T(260, 440, '2026', 40, '#7ff0ff') + W.T(764, 440, '2021', 40, '#ffb35c')), emph: [{ s: 'COMO?', t: r(6, 8), dur: 1.4, y: 250, sz: 96, c: '#ffc93c' }] }));
  sh(8, r => ({ set: 'plain', so: DK, look: 'sim', tr: 'g', cam: [[0, 512, 288, 1.0], [3, 512, 288, 1.1]], draw: (t, lt, s) => split(t, lt, s, (t2, l2) => `<path d="M460,242 Q512,${190 - 20 * Math.sin(t * 5)} 564,242" stroke="#e0342f" stroke-width="7" fill="none" stroke-linecap="round" opacity="${(0.65 + 0.35 * Math.sin(t * 6)).toFixed(2)}"/><circle cx="460" cy="242" r="9" fill="#e0342f"/><circle cx="564" cy="242" r="9" fill="#e0342f"/>`), emph: [{ s: 'LIGADOS?', t: r(8, 5), dur: 1.4, y: 480, sz: 70, c: '#ff4f6a' }] }));
  sh(9, r => ({ set: 'garage', look: 'sim', lut: [0.7, 2.3, 0.85], so: { n: 140 }, tr: 'f', cam: [[0, 500, 250, 1.02], [3.5, 500, 250, 1.12]], stamp: [{ s: 'HISTÓRIA FICTÍCIA', x: 512, y: 270, r: -4, t: 0.3, w: 430, sz: 38, c: '#ffffff' }] }));
})(window);
