// dump_shots.js — lista tempos de planos/transições/ênfases para o desenho de som. uso: node dump_shots.js "s=...&style=sil" > shots.json
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
  await p.goto('file://' + path.resolve(__dirname, 'main.html') + '?' + process.argv[2]); await p.waitForFunction('window.READY===true', { timeout: 30000 });
  const o = await p.evaluate(() => G.SHOTS.map(s => ({ a: s.a, set: s.set, sale: !!((s.so||{}).sale), t0: s.t0, t1: s.t1, tr: s.tr || 'c', emph: (s.emph || []).map(m => ({ t: s.t0 + m.t, s: m.s })), count: s.count ? { t: s.t0 + (s.count.t0 || 0.3), dur: s.count.dur || 2.5 } : null, stamp: (s.stamp || []).map(m => s.t0 + (m.t || 0)), title: s.title ? s.t0 + (s.title.t || 0.2) : null })));
  console.log(JSON.stringify(o)); await b.close(); })();
