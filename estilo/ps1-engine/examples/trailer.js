'use strict';
// TRAILER — "LEONIDA" como se fosse a abertura em FMV de um jogo realista de PS1 (fim dos anos 90).
// Estrutura de ritmo e tipos de plano seguem o mapa do trailer de referência; cidade, personagens, nomes e música são originais.
const preset = 'ps1', duration = 90.1, gameFps = 15, fmv = true, outW = 1920, outH = 1080;
function setup({ E, W, H }) {
  const K = require('./trailer/kit'); const { Framebuffer, Camera } = E; const { clamp, lerp, ease } = K;
  const SETS = Object.assign({}, require('./trailer/sets1').S, require('./trailer/sets2').S, require('./trailer/sets3').S, require('./trailer/sets4').S); SETS.bigSign2 = SETS.bigSign('LEONIDA'); SETS.bigSign1 = SETS.bigSign('LEONIDA');
  const cache = {}, getSet = k => cache[k] || (cache[k] = SETS[k]()); const cam = new Camera(); cam.aspect = 16 / 9;
  // [t0, t1, set, opções]  — tempos do mapa do trailer de referência
  const SHOTS = [
    [0, 2.7, 'card'], [2.7, 5.0, 'highway'], [5.0, 6.5, 'fence'], [6.5, 8.5, 'busWindow'], [8.5, 10.9, 'office'], [10.9, 18.4, 'aerialSea'], [18.4, 19.2, 'towersUp'], [19.2, 21.7, 'swamp'], [21.7, 23.3, 'beach'], [23.3, 24.8, 'harbor'],
    [24.8, 27.4, 'nightCar'], [27.4, 29.0, 'barrio'], [29.0, 30.0, 'club'], [30.0, 32.6, 'closeup2'], [32.6, 34.1, 'neonStrip'], [34.1, 35.7, 'clubCrowd'], [35.7, 37.4, 'causeway'], [37.4, 39.8, 'poolRoof'], [39.8, 41.3, 'bigSign1'],
    [41.3, 42.4, 'harbor', { vert: 'yacht' }], [42.4, 43.9, 'poolRoof', { vert: 'pool' }], [43.9, 45.5, 'nightCar', { vert: 'car' }], [45.5, 46.5, 'aerialNight'], [46.5, 47.5, 'club', { vert: 'live' }], [47.5, 48.6, 'storeCCTV'], [48.6, 49.9, 'storeCop'],
    [49.9, 52.2, 'gasStorm', { vert: 'storm' }], [52.2, 54.0, 'truckClimb'], [54.0, 55.0, 'lawn'], [55.0, 57.3, 'mudParty'], [57.3, 59.5, 'nightgown', { vert: 'gown' }], [59.5, 60.5, 'flash'], [60.5, 62.5, 'carInterior'], [62.5, 63.6, 'carWoman'],
    [63.6, 64.6, 'crash', { news: 'NO OVERTURNING ZONE!|CRASH SHUTS DOWN COAST HIGHWAY' }], [64.6, 65.6, 'mugshot'], [65.6, 66.7, 'bikes'], [66.7, 67.7, 'intersection', { news: 'DIRT-BIKE MENACE|POLICE CAN\'T CATCH RIDERS' }], [67.7, 68.7, 'manCar', { mag: true }],
    [68.7, 70.3, 'storeAisle'], [70.3, 72.8, 'drift'], [72.8, 76.5, 'bedroom'], [76.5, 82.0, 'storeExit'], [82.0, 90.1, 'bigSign2', { title: true }]
  ];
  const sub = new Framebuffer(102, 240), cams = new Camera(); cams.aspect = 9 / 16 * (240 / 102) * (102 / 240) * 0 + (102 / 240) * (4 / 3) * (1.0);   // proporção exibida do recorte vertical
  cams.aspect = 9 / 16;
  const renderSet = (set, u, tl, fb_, c, extra) => { c.up = [0, 1, 0]; c.roll = 0; set.cam(u, tl, c); set.update(tl, u); if (set.scene.env && !set.noSky) fb_.sky(set.scene.env.skyTop, set.scene.env.skyHor, 0.52, 14, set.below); else fb_.clear(...(set.below || [0, 0, 0])); set.scene.render(fb_, c); };
  const T0 = 1999;
  const ui = {
    hearts(fb, t, n = 7, x0 = 70) { for (let i = 0; i < n; i++) { const k = (t * 0.9 + i / n) % 1, x = x0 + Math.sin(i * 2.1 + t * 3) * 6 + (i % 3) * 3, y = 200 - k * 150; fb.text('<3', x | 0, y | 0, { color: [255, 70 + i * 12, 130], shadow: [60, 0, 20] }); } },
    phone(fb, o) { fb.rect(0, 0, fb.w, 12, [0, 0, 0], 0.45); fb.text(o.top || 'LIVE', 4, 3, { color: [255, 255, 255] }); fb.rect(0, fb.h - 40, fb.w, 40, [0, 0, 0], 0.5); fb.text(o.user, 4, fb.h - 36, { color: [255, 255, 255], shadow: [0, 0, 0] }); const lines = o.cap.split('|'); lines.forEach((l, i) => fb.text(l, 4, fb.h - 26 + i * 8, { color: [235, 235, 240] })); },
  };
  const card = (fb, t) => { fb.clear(0, 0, 0); const a = clamp(t / 0.4) * (1 - clamp((t - 2.2) / 0.5)); const lines = ['THIS TRAILER IS INTENDED', 'FOR MATURE AUDIENCES', '', 'CONTAINS VIOLENCE, STRONG', 'LANGUAGE AND ADULT THEMES']; lines.forEach((l, i) => fb.text(l, Math.floor((fb.w - fb.textWidth(l)) / 2), 78 + i * 12, { color: [230 * a, 230 * a, 230 * a] })); };
  const mugshot = (fb, t) => { fb.clear(40, 52, 80); fb.rect(0, 0, fb.w, 14, [20, 24, 40]); // distintivo + foto + faixa de notícia
    const cx = 92, cy = 112, r = 52; for (let a = 0; a < 6.28; a += 0.05) { fb.line(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, [220, 180, 60]); } for (let k = 0; k < 5; k++) { const a = -1.57 + k * 1.2566; fb.line(cx, cy, cx + Math.cos(a) * 60, cy + Math.sin(a) * 60, [250, 220, 90]); fb.rect(cx + Math.cos(a) * 60 - 2, cy + Math.sin(a) * 60 - 2, 5, 5, [250, 240, 160]); } fb.rect(cx - 30, cy - 8, 60, 16, [60, 50, 20]); fb.text('COUNTY', cx - 18, cy - 5, { color: [250, 230, 150] }); fb.text('CORRECTIONS', cx - 33, cy + 2, { color: [250, 230, 150] });
    fb.rect(190, 40, 100, 130, [220, 220, 224]); const face = require('../src/people').faceTex({ skin: [236, 200, 170], hair: [60, 200, 90], female: false, hairStyle: 'short', brow: [60, 200, 90] }); for (let y = 0; y < 100; y++) for (let x = 0; x < 90; x++) { const k = ((Math.floor(y * 32 / 100)) * 32 + Math.floor(x * 32 / 90)) * 4; fb.put5(195 + x, 45 + y, face.data[k], face.data[k + 1], face.data[k + 2]); } fb.rect(195, 150, 90, 14, [250, 130, 30]); fb.text('INMATE 0451', 205, 154, { color: [30, 20, 10] });
    fb.rect(0, 190, fb.w, 24, [210, 30, 40]); fb.text('LIVE', 6, 197, { color: [255, 255, 255] }); fb.text('MUGSHOT MAN CONFESSES: TATTOO', 36, 193, { color: [255, 255, 255] }); fb.text('IS A WRITTEN CONFESSION', 36, 202, { color: [255, 255, 255] }); };
  const flash = (fb, t) => { fb.clear(0, 0, 0); for (let y = 0; y < fb.h; y += 2) for (let x = 0; x < fb.w; x += 2) { const v = ((x * 13 + y * 7 + Math.floor(t * 20) * 31) % 17) / 17; fb.rect(x, y, 2, 2, [255 * (0.4 + 0.6 * Math.sin(x * 0.05 + t * 9)) * v, 30 * v, 120 * (1 - v)]); } fb.wash([255, 255, 255], 0.2 * Math.abs(Math.sin(t * 22))); };
  const newsBar = (fb, text, t) => { const [h1, h2] = text.split('|'); fb.rect(0, 176, fb.w, 40, [0, 0, 0], 0.35); fb.rect(0, 180, 40, 14, [210, 30, 40]); fb.text('LIVE', 6, 184, { color: [255, 255, 255] }); fb.rect(40, 180, fb.w - 40, 14, [240, 240, 244]); fb.text(h1, 46, 184, { color: [200, 20, 30] }); fb.rect(0, 194, fb.w, 14, [30, 40, 90]); fb.text(h2, 6 - ((t * 20) % 40), 198, { color: [255, 255, 255] }); fb.text('CHANNEL 8 NEWS  10:34 PM', 6, 164, { color: [255, 255, 255], shadow: [0, 0, 0] }); };
  const cctv = (fb, t) => { for (let y = 0; y < fb.h; y += 3) fb.rect(0, y, fb.w, 1, [0, 0, 0], 0.25); fb.wash([110, 130, 110], 0.28); fb.text('CAM 03', 8, 8, { color: [240, 240, 240], shadow: [0, 0, 0] }); const s = 7 + Math.floor(t); fb.text('07/14/99  02:41:' + String(s % 60).padStart(2, '0'), 8, fb.h - 16, { color: [240, 240, 240], shadow: [0, 0, 0] }); if (Math.floor(t * 2) % 2 === 0) { fb.rect(fb.w - 28, 8, 6, 6, [240, 30, 30]); fb.text('REC', fb.w - 20, 8, { color: [240, 240, 240] }); } };
  const magazine = (fb, t) => { const x = 206, y = 16; fb.rect(x - 2, y - 2, 104, 140, [10, 10, 10]); fb.rect(x, y, 100, 136, [250, 250, 240]); fb.rect(x, y, 100, 20, [230, 60, 70]); fb.text('HIGH LIFE', x + 12, y + 6, { scale: 1, color: [255, 255, 255] }); fb.rect(x + 8, y + 26, 84, 70, [240, 190, 90]); fb.text('STREET', x + 12, y + 104, { color: [30, 30, 30] }); fb.text('STYLE ISSUE', x + 12, y + 114, { color: [200, 40, 50] }); };
  const dim = (fb, k) => { for (let i = 0; i < fb.w * fb.h * 3; i++) fb.data[i] = fb.data[i] * k; };
  return function frame(t, fb) {
    let sh = SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1]; const [t0, t1, key, o = {}] = sh, tl = t - t0, u = clamp(tl / (t1 - t0));
    if (key === 'card') { card(fb, tl); return; } if (key === 'mugshot') { mugshot(fb, tl); return; } if (key === 'flash') { flash(fb, tl); return; }
    const set = getSet(key);
    if (o.vert) {   // clipe vertical de rede social: fundo escurecido + recorte 9:16 com interface
      renderSet(set, u, tl, fb, cam, o); dim(fb, 0.32); renderSet(set, u, tl, sub, cams, o); fb.blitFB(sub, Math.floor((fb.w - 102) / 2), 0, 102, 240);
      const x0 = Math.floor((fb.w - 102) / 2); const cap = { yacht: ['@yacht.week', 'MORE SUNSCREEN|PLEASE! #SUMMER99'], pool: ['@poolboy_lenny', 'CHECK FOR GUESTS|BEFORE THE PARTY'], car: ['@roadtrip.rae', 'SOMEONE CALL THE|TOW TRUCK PLEASE'], live: ['@club_nights', 'BEST SONG RIGHT NOW|WE NEEDED THIS!'], storm: ['@storm_watch', 'NOBODY GOES OUT|IN THIS STORM!'], gown: ['@hood_watch', 'NEIGHBORHOOD WATCH|STAY INSIDE FOLKS'] }[o.vert]; const sf = new (require('../src').Framebuffer)(102, 240); // UI no recorte
      const ov = new (require('../src').Framebuffer)(102, 240); for (let i = 0; i < ov.data.length; i++) ov.data[i] = 0; ui.phone(sub, { top: o.vert === 'live' ? 'LIVE' : 'FOR YOU', user: cap[0], cap: cap[1] }); if (o.vert === 'live') ui.hearts(sub, tl); fb.blitFB(sub, x0, 0, 102, 240);
    } else { renderSet(set, u, tl, fb, cam, o); }
    if (set.cctv) cctv(fb, tl); if (o.news) newsBar(fb, o.news, tl); if (o.mag) magazine(fb, tl);
    if (o.title) { const k = clamp((tl - 1.2) / 0.8); if (k > 0) { const s = 'COMING SOON'; fb.text(s, Math.floor((fb.w - fb.textWidth(s, 2)) / 2), 196, { scale: 2, color: [255 * k, 236 * k, 190 * k], shadow: [90 * k, 20 * k, 30 * k] }); } fb.wash([0, 0, 0], clamp((tl - 6.4) / 1.4)); }
    // entradas e saídas: fade do preto no começo e piscadas de impacto em cortes selecionados
    if (t < 3.4) fb.wash([0, 0, 0], clamp(1 - (t - 2.7) / 0.6)); const fl = [18.4, 29.0, 45.5, 59.5].find(x => t >= x && t < x + 0.12); if (fl !== undefined) fb.wash([255, 255, 255], 0.5 * (1 - (t - fl) / 0.12));
  };
}
module.exports = { preset, duration, gameFps, fmv, outW, outH, setup };
