// snap.js — renderiza um quadro por plano (ou tempos dados) em PNG pequeno para folha de contato.
// uso: node snap.js SAIDA_DIR s=a1 [--w 960] [--h 540] [--times 1,2,3] [--frac 0.5] [--from t --to t]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  const a = process.argv.slice(2), out = a[0], q = a[1] || 's=story'; const opt = k => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : null; };
  const W = +(opt('w') || 960), H = +(opt('h') || 540), frac = +(opt('frac') || 0.45);
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage();
  p.on('pageerror', e => console.error('PAGEERROR', e.message)); p.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await p.goto('file://' + path.resolve(__dirname, 'main.html') + '?' + q); await p.waitForFunction('window.READY===true', { timeout: 30000 });
  fs.mkdirSync(out, { recursive: true });
  let times = opt('times') ? opt('times').split(',').map(Number) : null;
  const shots = await p.evaluate(() => G.SHOTS.map(s => [s.a, s.k, s.t0, s.t1]));
  if (!times) { const f0 = +(opt('from') || 0), f1 = +(opt('to') || 1e9); times = shots.filter(s => s[2] >= f0 && s[2] < f1).map(s => s[2] + Math.min(1.2, (s[3] - s[2]) * frac)); }
  for (const t of times) { await p.evaluate(t => render(t), t); await p.screenshot({ path: path.join(out, 't' + t.toFixed(2).padStart(7, '0') + '.png') }); }
  console.log('quadros', times.length, 'planos', shots.length); await b.close();
})();
