// sets_a.js — cenários exteriores (rua, ponto de ônibus, Vice City) e ônibus/oficina por dentro.
// Cada set devolve { far, mid, near, fore }. Regra dos 3 planos: fundo longe, plano médio, chão/objetos do personagem.
(function (G) {
  const { f, rnd, shade, mix, clamp } = G.L; const { P, R, C, E, T, PAL } = G.W; const W = G.W; const N = '#1d2747';
  const SETS = G.SETS = G.SETS || {};

  function palmRow(x0, x1, y, step, h, t, seed, col) { let s = ''; for (let x = x0, i = 0; x < x1; x += step, i++) s += W.palm(x + rnd(seed + i) * 30, y, h * (0.85 + rnd(seed + i * 3) * 0.3), Math.sin(t * 1.4 + i) * 1.2, (rnd(i + seed) - 0.5) * 16, col); return s; }

  // ---------- RUA (Belville) ----------
  SETS.street = (t, so = {}) => {
    const tod = so.tod || 'day', night = tod === 'night' || tod === 'pink';
    const far = W.sky(-700, 1800, -100, 380, tod, t) + W.cloud(120, 90, 1.1, '#fff', t) + W.cloud(560, 60, 0.8, '#fff', t) + W.cloud(980, 110, 1.2, '#fff', t) + W.cloud(1400, 70, 0.9, '#fff', t) +
      W.skyline(-700, 1800, 372, 5, tod);
    let mid = '';
    const bs = [['#f6b8a8', 150, 96], ['#bfe3d0', 120, 130], ['#f7e0a0', 170, 84], ['#b9c8ef', 130, 150], ['#f2c6dc', 160, 100], ['#d9d2f0', 120, 120], ['#f9cfa0', 150, 90], ['#c6e6ee', 140, 140]];
    let x = -640; bs.concat(bs).forEach((b, i) => { mid += W.building(x, 372, b[1], b[2] + 40, night ? shade(b[0], -0.1) : b[0], { lit: night, seed: i, awning: ['#e8553d', '#3a7bd5', '#e0b04a'][i % 3] }); mid += W.palm(x + b[1] + 18, 372, 120 + (i % 3) * 18, Math.sin(t * 1.3 + i), (i % 2 ? 8 : -8)); x += b[1] + 40; });
    let near = W.sidewalk(-700, 1800, 372, 408) + W.road(-700, 1800, 408, 470) + W.crosswalk(430, 410, 468, 150) + W.sidewalk(-700, 1800, 470, 600);
    near += W.lamp(80, 560, 1, night) + W.lamp(980, 560, 1, night) + W.lamp(1500, 560, 1, night) + (so.light ? W.trafficLight(1130, 410, 0.8, so.light) : '');
    near += W.bush(300, 470, 1) + W.bush(1300, 470, 1);
    return { far, mid, near, fore: '', floor: 545, sc: 1 };
  };

  // ---------- PONTO DE ÔNIBUS ----------
  SETS.busstop = (t, so = {}) => {
    const base = SETS.street(t, so);
    const near = base.near + W.busStopSign(300, 520, 1.1) + W.bench(470, 548, 1.5) + R(560, 330, 170, 150, '#f1e4c4', 4, 3) + R(574, 344, 142, 80, '#c6e6ee', 4, 2.6) + T(645, 458, 'ABRIGO', 14, N);
    return { far: base.far, mid: base.mid, near: near.replace('', ''), fore: '', floor: 545, sc: 1 };
  };

  // ---------- VICE CITY (rosa/azul de fim de tarde) ----------
  SETS.vice = (t, so = {}) => {
    const tod = so.tod || 'pink'; const far = W.sky(-700, 1800, -100, 380, tod, t) + W.skyline(-700, 1800, 372, 11, tod);
    let mid = palmRow(-640, 1800, 372, 90, 170, t, 3, '#2f9a8a'); let x = -600;
    for (let i = 0; i < 10; i++) { const w = 120 + (i % 3) * 30, h = 120 + (i % 4) * 26; mid += W.building(x, 372, w, h, ['#f2a6c0', '#7fd1d1', '#f7d28a', '#b9a6e8'][i % 4], { lit: true, seed: i + 40, awning: ['#e8553d', '#2f9a8a'][i % 2] }); x += w + 50; }
    let near = W.sidewalk(-700, 1800, 372, 408) + W.road(-700, 1800, 408, 470, { col: '#6a6584' }) + W.sidewalk(-700, 1800, 470, 600);
    if (so.stand) near += `<g transform="translate(${so.stand},548)">` + R(-60, -120, 120, 120, '#e8553d', 6, 3) + R(-70, -134, 140, 20, '#fff', 4, 3) + T(0, -118, 'BANCA', 14, N) + R(-52, -96, 104, 54, '#f7e0a0', 3, 2.6) + [0, 1, 2, 3].map(i => R(-48 + i * 25, -92, 20, 28, ['#b9c8ef', '#f2c6dc', '#bfe3d0', '#f9cfa0'][i], 2, 2)).join('') + '</g>';
    near += W.lamp(100, 560, 1, true) + W.lamp(960, 560, 1, true) + W.busStopSign(700, 520, 1.1);
    return { far, mid, near, fore: '', floor: 545, sc: 1 };
  };

  // ---------- ÔNIBUS por dentro ----------
  SETS.busin = (t, so = {}) => {
    const sp = so.speed === undefined ? 1 : so.speed; const off = (t * 160 * sp) % 400;
    let far = R(-300, -100, 1700, 700, '#e8dcc2', 0, 0); // parede
    // janelas com cidade passando (recorte)
    const wins = [60, 380, 700, 1020]; wins.forEach((x0, i) => {
      far += `<clipPath id="bw${i}"><rect x="${x0}" y="110" width="270" height="170" rx="14"/></clipPath><g clip-path="url(#bw${i})">${W.sky(x0, x0 + 270, 110, 280, so.tod || 'day', t)}`;
      for (let k = -1; k < 4; k++) { const bx = x0 + k * 140 - (off * 0.7 % 140); far += R(bx, 190 + (k % 2) * 14, 110, 120, PAL[(k + 8) % 8], 0, 0) + W.windows(bx + 8, 200 + (k % 2) * 14, 94, 70, 3, 3, false, k + 3, 0, 0.5); }
      far += R(x0, 262, 270, 40, '#7d8499', 0, 0) + `</g>` + R(x0, 110, 270, 170, 'none', 14, 5, '#8a7a62');
    });
    let mid = R(-300, 300, 1700, 40, '#d6c9ac', 0, 3) + R(-300, 330, 1700, 270, '#7a8aa8', 0, 0) + R(-300, 330, 1700, 14, '#5d6c8a', 0, 0);
    // bancos
    let near = ''; [150, 560, 970].forEach((x0, i) => { near += R(x0, 360, 130, 120, '#d95f4a', 14, 3) + R(x0 - 10, 468, 170, 28, '#b94a38', 10, 3) + R(x0 + 20, 496, 12, 30, '#5b6075', 0, 2) + R(x0 + 110, 496, 12, 30, '#5b6075', 0, 2); });
    near += R(405, 80, 10, 440, '#c9ccd8', 4, 3) + R(1050, 80, 10, 440, '#c9ccd8', 4, 3);
    const fore = so.noPole ? '' : '';
    return { far, mid, near, fore, floor: 556, sc: 1, seatY: 470 };
  };

  // ---------- OFICINA (onde Elias trabalha) ----------
  SETS.workshop = (t, so = {}) => {
    let far = R(-300, -100, 1700, 720, '#d9dde6', 0, 0) + R(-300, 330, 1700, 270, '#aab0c0', 0, 0);
    for (let i = 0; i < 12; i++) far += R(-280 + i * 150, 110, 110, 70, '#c3cad8', 4, 2.4) + `<path d="M${-280 + i * 150},${150} l110,0" stroke="${N}" stroke-width="1.8" opacity=".5"/>`;
    // parede de ferramentas
    let mid = R(60, 120, 420, 190, '#8d93a8', 6, 3);
    for (let i = 0; i < 9; i++) mid += R(76 + i * 44, 140, 14, 80 + (i % 3) * 20, ['#e8553d', '#e0b04a', '#3a7bd5'][i % 3], 4, 2.2) + C(83 + i * 44, 134, 6, '#c8ccd8', 2);
    mid += R(60, 120, 420, 190, 'none', 6, 3);
    // carro no elevador
    mid += W.car(760, 400, 1.55, so.carCol || '#7aa6d9', 1) + R(640, 404, 240, 14, '#5b6075', 3, 2.6) + R(700, 418, 14, 70, '#5b6075', 2, 2.4) + R(810, 418, 14, 70, '#5b6075', 2, 2.4);
    // máquina de café
    let near = R(1010, 300, 130, 230, '#e8553d', 8, 3) + R(1030, 320, 90, 60, '#2b2f48', 6, 2.6) + R(1050, 410, 50, 8, '#c9ccd8', 2, 2) + R(1060, 380, 30, 30, '#fff', 4, 2.4) + T(1075, 342, 'CAFÉ', 14, '#ffd24a') + R(-300, 530, 1700, 80, '#8f95a8', 0, 0) + `<path d="M-300,530 L1700,530" stroke="${N}" stroke-width="3"/>`;
    near += R(160, 470, 200, 70, '#5b6075', 6, 3) + R(150, 456, 220, 18, '#b9895c', 4, 3);
    return { far, mid, near, fore: '', floor: 540, sc: 1 };
  };
})(window);
