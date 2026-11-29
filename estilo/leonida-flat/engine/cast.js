// cast.js — elenco da história (todos 2D, mesmo motor de personagem do canal).
// Os "Elias repetidos" compartilham ROSTO (largura/altura de cabeça, pele, sobrancelha, nariz, barba) e diferem em cabelo, roupa e profissão.
(function (G) {
  const { CAST, EXPR, POSE } = G.CH;
  const FACE = { skin: '#c58a60', W: 56, H: 52, brow: '#2a1b17', nose: 1.4, stubble: 1, limb: [37, 35, 20], shoe: '#3a2b2a', sock: '#d8d2c6' };
  const mk = o => Object.assign({}, FACE, o);
  Object.assign(CAST, {
    elias: mk({ style: 'quiff', hair: '#3a2418', cloth: '#5b86b8', cloth2: '#456b98', pants: '#3c4660', torso: 'jacket' }),   // mecânico, jaqueta de oficina
    raul: mk({ style: 'cap', hair: '#3a2418', cap: '#2f8f7b', cloth: '#b5483f', cloth2: '#8f342d', pants: '#4a4f66', torso: 'shirt', shoe: '#2c2c36' }), // caminhoneiro, boné verde, camisa vermelha
    arthur: mk({ style: 'short', hair: '#4a3b30', cloth: '#ebe6da', cloth2: '#cbc4b4', pants: '#5a6078', torso: 'shirt', shoe: '#5a4036' }),     // mesmo rosto, camisa clara
    // os outros 140: mesmo rosto, outra vida
    gas: mk({ style: 'cap', hair: '#3a2418', cap: '#3e9a56', cloth: '#3e9a56', cloth2: '#2f7a42', pants: '#4a4f66', torso: 'shirt' }),
    beach: mk({ style: 'short', hair: '#2a1b17', cloth: '#f08a6c', cloth2: '#d46d50', pants: '#4fb3d9', torso: 'shirt', shoe: '#f0e7d8', stubble: 0 }),
    cop: mk({ style: 'cap', hair: '#2a1b17', cap: '#2f3f6d', cloth: '#3d5088', cloth2: '#2f3f6d', pants: '#2c3558', torso: 'shirt', shoe: '#1f1f28' }),
    chef: mk({ style: 'bald', hair: '#3a2418', cloth: '#f4f1ea', cloth2: '#d6d1c4', pants: '#3a3f55', torso: 'shirt' }),
    doc: mk({ style: 'short', hair: '#3a2418', cloth: '#f4f1ea', cloth2: '#dfe6ee', pants: '#7d8fa8', torso: 'shirt' }),
    fisher: mk({ style: 'cap', hair: '#3a2418', cap: '#e0b04a', cloth: '#6a8fa8', cloth2: '#4f7690', pants: '#6a5a40', torso: 'jacket' }),
    suit: mk({ style: 'short', hair: '#1f1a1a', cloth: '#3b3f5c', cloth2: '#2c2f48', pants: '#2c2f48', torso: 'shirt', shoe: '#1f1f28' }),
    // jogadores / protagonistas do jogo (visuais próprios, inspirados na ideia, sem copiar)
    jason: { skin: '#d9a47a', hair: '#2c2322', style: 'short', cloth: '#f1ead9', cloth2: '#cfc6b0', pants: '#4a6a9c', shoe: '#e8e8e8', sock: '#fff', W: 54, H: 50, limb: [37, 35, 20], torso: 'shirt', brow: '#1f1a1a', nose: 1.2, stubble: 1 },
    lucia: { skin: '#a96a45', hair: '#1d1416', style: 'long', cloth: '#e46a5a', cloth2: '#c2503f', pants: '#34426e', shoe: '#f0e7d8', sock: '#fff', W: 52, H: 50, limb: [35, 33, 18], torso: 'dress', brow: '#1d1416', nose: 1, lash: 1 },
    player: { skin: '#e0b08c', hair: '#2a2a3a', style: 'short', cloth: '#4a5478', cloth2: '#363e5c', pants: '#2c3050', shoe: '#e8e8e8', sock: '#fff', W: 52, H: 50, limb: [36, 34, 20], torso: 'shirt', brow: '#2a2a3a', nose: 1 },
    // moradores (variedade para ruas e ônibus)
    n1: { skin: '#e3b894', hair: '#6d4a2a', style: 'bun', cloth: '#7aa6d9', cloth2: '#5a86b9', pants: '#6a4f5e', shoe: '#4a3f3a', sock: '#fff', W: 52, H: 50, limb: [34, 33, 18], torso: 'dress', brow: '#6d4a2a', nose: 1 },
    n2: { skin: '#8a5a3d', hair: '#1c1618', style: 'short', cloth: '#f2c14a', cloth2: '#d2a02c', pants: '#2b2f45', shoe: '#2a2a30', sock: '#fff', W: 56, H: 54, limb: [37, 35, 20], torso: 'shirt', brow: '#1c1618', nose: 1.3 },
    n3: { skin: '#f0cfb0', hair: '#c9c2b8', style: 'bald', cloth: '#9a7ac4', cloth2: '#7a5aa4', pants: '#5c6178', shoe: '#4a3f3a', sock: '#d8d2c6', W: 58, H: 56, limb: [37, 35, 20], torso: 'coat', brow: '#a8a29a', nose: 1.8, mustache: '#e8e4de', wrinkle: 1 },
    n4: { skin: '#b9774f', hair: '#2a1b1d', style: 'curly', cloth: '#4fb3a9', cloth2: '#3b958d', pants: '#37466e', shoe: '#f0e7d8', sock: '#fff', W: 52, H: 50, limb: [34, 32, 18], torso: 'dress', brow: '#2a1b1d', nose: 1, lash: 1 },
    n5: { skin: '#d8a888', hair: '#bdb8b2', style: 'cap', cap: '#c9473d', cloth: '#7e9482', cloth2: '#627868', pants: '#5c6178', shoe: '#4a3f3a', sock: '#d8d2c6', W: 60, H: 54, limb: [38, 36, 21], torso: 'jacket', brow: '#8f8a85', nose: 1.7, mustache: '#cfcac4' }
  });
  Object.assign(EXPR, {
    flat: Object.assign({}, EXPR.neutral, { lid: 0.28, mc: 0, mw: 10, blush: 0.1, browA: 0 }),                       // olhar vazio (NPC / controlado)
    stare: Object.assign({}, EXPR.neutral, { pup: 0.7, lid: 0, browY: -4, mc: 0, mw: 9, blush: 0.15 }),
    laugh: Object.assign({}, EXPR.happy, { arc: 0, mo: 0.9, mc: 1.1, lid: 0.45, blush: 0.75 }),
    dread: Object.assign({}, EXPR.shock, { pup: 0.55, browA: 12, browY: -9, mo: 0.35, mround: 0.4, mw: 9 }),
    tired: Object.assign({}, EXPR.resigned, { lid: 0.5, browA: 9, mc: -0.3 }),
    smug: Object.assign({}, EXPR.neutral, { lid: 0.26, browA: -6, browY: 2, mc: 0.7, mw: 13 }),
    ponder: Object.assign({}, EXPR.focus, { browA: 8, browY: -5, lid: 0.12, mc: -0.1 }),
    cry: Object.assign({}, EXPR.sad, { mo: 0.3, mc: -1, lid: 0.35, browA: 20, blush: 0.4 })
  });
  const P0 = G.CH.POSE0, PP = o => Object.assign({}, P0, o);
  Object.assign(POSE, {
    sitIdle: PP({ hipDrop: 40, hL: [-28, -64], hR: [28, -64], fL: [-6, 0], fR: [34, 0] }),
    sitLean: PP({ hipDrop: 40, lean: 5, headDown: 3, hL: [-24, -70], hR: [26, -70], fL: [-6, 0], fR: [34, 0] }),
    armsCrossed: PP({ hL: [28, -112], hR: [-28, -112], gL: 'fist', gR: 'fist', lean: -1 }),
    handFace: PP({ hR: [14, -150], hL: [-34, -86], gR: 'mitt', lean: 1 }),
    handChest: PP({ hR: [10, -118], hL: [-34, -86], gR: 'mitt' }),
    pointL: PP({ hL: [-84, -168], hR: [34, -86], gL: 'point', lean: 2 }),
    arms: PP({ hL: [-60, -150], hR: [60, -150], gL: 'open', gR: 'open', lean: -2 }),
    handsUp: PP({ hL: [-48, -190], hR: [48, -190], gL: 'open', gR: 'open', lean: -3 }),
    run: PP({ lean: 8, hL: [-40, -94], hR: [40, -108], gL: 'fist', gR: 'fist' }),
    slump: PP({ lean: 5, headDown: 5, hL: [-30, -66], hR: [30, -66] }),
    typing: PP({ hipDrop: 40, lean: 6, headDown: 3, hL: [14, -96], hR: [30, -94], gL: 'fist', gR: 'fist', fL: [-6, 0], fR: [34, 0] }),
    rowing: PP({ hipDrop: 40, lean: 6, hL: [40, -90], hR: [52, -86], gL: 'grip', gR: 'grip', fL: [-6, 0], fR: [34, 0] }),
    writing: PP({ lean: 5, headDown: 4, hR: [46, -104], hL: [-30, -92], gR: 'pinch' }),
    holdSign: PP({ hL: [-36, -96], hR: [36, -96], gL: 'grip', gR: 'grip', lean: -1 }),
    phoneUp: PP({ hR: [40, -150], hL: [-34, -86], gR: 'grip', lean: -1 }),
    shrug: PP({ hL: [-52, -108], hR: [52, -108], gL: 'open', gR: 'open', lean: 0 })
  });
  // modo noir: proporções adultas (cabeça mais estreita, olhos menores) e expressões mais sérias
  G.applyNoir = (sil) => { Object.keys(CAST).forEach(k => { const c = CAST[k]; if (c._n) return; c._n = 1; c.W = Math.round(c.W * (sil ? 0.78 : 0.8)); if (sil && k === 'elias') c.style = 'short'; c.eyeS = 0.62; c.eyeX = 1.12; c.H = Math.round(c.H * (sil ? 0.96 : 1.04)); }); };
})(window);
