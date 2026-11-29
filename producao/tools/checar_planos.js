// checar_planos.js — lint DINÂMICO dos planos de um episódio (aprende com os bugs já cometidos).
// Uso: node producao/tools/checar_planos.js N        (N = 1 Pedido Fantasma, 2 Prédio das 21 Pizzas, 3 Número Errado ep.1, …)
// Verifica: (1) buracos/sobreposição na linha do tempo dos planos; (2) planos muito curtos/longos; (3) EXCEÇÕES de JavaScript ao desenhar
// qualquer instante do vídeo; (4) KIT.wordAt com índice de palavra FORA da frase (o erro de "off-by-one" que atrasa gestos);
// (5) planos que terminam depois do fim do áudio/dados (DUR). Sai com código 1 se houver erro.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const N = process.argv[2] || '1'; const ENGINE = path.resolve(__dirname, '..', 'engine');
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 576, height: 1024 } })).newPage(); const erros = new Set();
  p.on('pageerror', e => erros.add('JS: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) erros.add('console: ' + m.text().slice(0, 160)); });
  await p.goto('file://' + path.join(ENGINE, 'main_s.html') + '?s=' + N); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const out = { gaps: [], curtos: [], longos: [], wordAt: [], n: 0, dur: window.DUR }; const S = STORYX.SHOTS.slice().sort((a, b) => a.t0 - b.t0); out.n = S.length;
    if (S[0].t0 > 0.05) out.gaps.push(`começa em ${S[0].t0.toFixed(2)} s (deveria ser 0)`);
    S.forEach((s, i) => { const d = s.t1 - s.t0; if (d < 0.4) out.curtos.push(`${s.id}: ${d.toFixed(2)} s`); if (d > 4.2) out.longos.push(`${s.id}: ${d.toFixed(2)} s (${s.t0.toFixed(1)}–${s.t1.toFixed(1)})`); if (i + 1 < S.length) { const g = S[i + 1].t0 - s.t1; if (Math.abs(g) > 0.02) out.gaps.push(`${s.id} → ${S[i + 1].id}: ${g > 0 ? 'buraco' : 'sobreposição'} de ${Math.abs(g).toFixed(2)} s`); } });
    if (S[S.length - 1].t1 < window.DUR - 0.05) out.gaps.push(`o último plano termina em ${S[S.length - 1].t1.toFixed(2)} s, antes de DUR=${window.DUR}`);
    const orig = KIT.wordAt; const cnt = {}; window.WORDS.forEach(w => { cnt[w.id] = (cnt[w.id] || 0) + 1; });
    KIT.wordAt = (id, k) => { if (!(id in cnt)) out.wordAt.push(`frase inexistente '${id}'`); else if (k >= cnt[id]) out.wordAt.push(`wordAt('${id}', ${k}) mas a frase tem só ${cnt[id]} palavras (índices 0–${cnt[id] - 1})`); return orig(id, k); };
    for (let t = 0; t <= window.DUR; t += 0.2) { try { render(t); } catch (e) { out.wordAt.push(`exceção em t=${t.toFixed(1)}: ${e.message}`); break; } }
    out.wordAt = [...new Set(out.wordAt)]; return out; });
  await b.close();
  const lista = (t, a) => { console.log(`${a.length ? '[AVISO ]' : '[OK    ]'} ${t}${a.length ? ':\n   - ' + a.join('\n   - ') : ''}`); };
  console.log(`Episódio s=${N}: ${r.n} planos, ${r.dur.toFixed(1)} s`);
  lista('linha do tempo sem buracos/sobreposição', r.gaps); lista('nenhum plano < 0,4 s', r.curtos); lista('planos > 4,2 s (só com peso emocional)', r.longos);
  const e = [...erros, ...r.wordAt]; console.log(`${e.length ? '[ERRO  ]' : '[OK    ]'} sem exceções nem wordAt fora da frase${e.length ? ':\n   - ' + e.join('\n   - ') : ''}`);
  process.exit(e.length || r.gaps.length ? 1 : 0);
})();
