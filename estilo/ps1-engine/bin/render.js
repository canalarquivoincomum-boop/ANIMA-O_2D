#!/usr/bin/env node
'use strict';
// uso: node bin/render.js cena.js --out video.mp4 [--preset wide|tall|ps1] [--scale 5] [--game-fps 15] [--fps 30] [--crt] [--audio a.wav]
//      node bin/render.js cena.js --png /pasta --times 1,5,9 [--scale 4]     (quadros de prévia)
const path = require('path'), fs = require('fs'); const E = require('../src'); const { openVideo } = require('../src/video');
const a = process.argv.slice(2), flag = k => a.includes('--' + k), opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const PRESETS = { wide: [384, 216], tall: [216, 384], ps1: [320, 240] };
(async () => {
  const file = path.resolve(a[0]), mod = require(file), [W, H] = PRESETS[opt('preset', mod.preset || 'wide')], scale = +opt('scale', mod.scale || 5), gameFps = +opt('game-fps', mod.gameFps || 30);
  const dur = +opt('duration', mod.duration), setup = mod.setup({ E, W, H, seed: +opt('seed', 1) }), fb = new E.Framebuffer(W, H);
  if (opt('png')) { fs.mkdirSync(opt('png'), { recursive: true }); for (const t of opt('times', '0').split(',').map(Number)) { setup(t, fb); fs.writeFileSync(path.join(opt('png'), 't' + t.toFixed(2).padStart(6, '0') + '.png'), E.encodePNG(fb.data, W, H, scale)); } return; }
  const total = Math.round(dur * gameFps), v = openVideo(path.resolve(opt('out', 'out/video.mp4')), W, H, { gameFps, fps: +opt('fps', 30), scale, crt: flag('crt'), audio: opt('audio'), fmv: flag('fmv') || !!mod.fmv, outW: mod.outW, outH: mod.outH });
  const t0 = Date.now(); for (let i = 0; i < total; i++) { setup(i / gameFps, fb); await v.write(fb.data); if (i % 60 === 0) process.stderr.write(`\rquadro ${i}/${total} `); }
  await v.end(); process.stderr.write(`\nok ${total} quadros em ${((Date.now() - t0) / 1000).toFixed(1)} s\n`);
})().catch(e => { console.error(e); process.exit(1); });
