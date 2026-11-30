// snap_v.js — quadros 9:16 (540x960) de um plano cada, via ?fmt=v. uso: node snap_v.js DIR "s=...&d=data_short&fmt=v&style=sil&thumb=1" [--times a,b,c]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => { const a = process.argv.slice(2), out = a[0], q = a[1]; const opt = k => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : null; };
  const W = +(opt('w') || 540), H = Math.round(W * 16 / 9); const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage();
  p.on('pageerror', e => console.error('PAGEERROR', e.message)); await p.goto('file://' + path.resolve(__dirname, 'main.html') + '?' + q); await p.waitForFunction('window.READY===true', { timeout: 30000 }); fs.mkdirSync(out, { recursive: true });
  const shots = await p.evaluate(() => G.SHOTS.map(s => [s.a, s.k, s.t0, s.t1])); let times = opt('times') ? opt('times').split(',').map(Number) : shots.map(s => s[2] + Math.min(1.0, (s[3] - s[2]) * 0.5));
  for (const t of times) { await p.evaluate(t => render(t), t); await p.screenshot({ path: path.join(out, 't' + t.toFixed(2).padStart(7, '0') + '.png') }); } console.log('quadros', times.length, 'planos', shots.length); await b.close(); })();
