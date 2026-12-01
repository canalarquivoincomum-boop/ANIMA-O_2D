// kit_ce11.js — motor de GESTOS e REAÇÕES (ep.2 v5): cada personagem ganha, automaticamente, uma pose de braços/mãos
// coerente com a emoção do plano (choque→mãos à boca/abertas, coração→mãos ao peito/bochecha, vergonha→mão na nuca,
// preocupação→abraça o próprio braço, riso→mão na barriga, fala→gesto de ênfase), variada por plano e por personagem,
// com entrada suave (0,25 s) e um "tranco" de reação no início do plano. Mãos acima do queixo são desenhadas À FRENTE da cabeça.
(function (G) {
  const { clamp, lerp, E } = G.L; const CE = G.CE, CH = G.CH;
  const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  const moodOf = e => { if (!e) return 'neutral'; if (e.arc > 0.5) return 'laugh'; if (e.mo > 0.5 && e.browY < -8) return 'shock'; if (e.blush > 0.8 && e.mc > 0.9) return 'heart';
    if (e.mc < -0.4) return 'worry'; if (e.mc > 0.5 && e.browA > 8) return 'shy'; if (e.mc > 0.8) return 'smile'; if (e.browA > 6 && e.browY < -3) return 'curious'; return 'neutral'; };
  const G_ = {
    shock: [{ hL: [-50, -150], hR: [50, -150], gL: 'open', gR: 'open', fgL: 1, fgR: 1, lean: -6, headTilt: -4 }, { hR: [18, -146], hL: [-34, -104], gR: 'mitt', fgR: 1, lean: -5 }, { hL: [-26, -168], hR: [26, -168], gL: 'fist', gR: 'fist', fgL: 1, fgR: 1, lean: -6 }],
    heart: [{ hL: [-12, -116], hR: [12, -120], gL: 'fist', gR: 'fist', lean: 2, headTilt: 5 }, { hR: [38, -150], hL: [-26, -96], gR: 'mitt', fgR: 1, headTilt: -6, lean: 2 }, { hL: [-16, -112], hR: [34, -100], gL: 'mitt', headTilt: 4 }],
    shy: [{ hR: [44, -180], hL: [-16, -98], gR: 'mitt', fgR: 1, headTilt: 5, lean: 2 }, { hL: [-6, -84], hR: [8, -86], gL: 'mitt', gR: 'mitt', headDown: 4, lean: 3 }],
    worry: [{ hL: [22, -104], hR: [-18, -108], gL: 'fist', gR: 'fist', lean: 3, headDown: 3 }, { hL: [-8, -112], hR: [10, -114], gL: 'fist', gR: 'fist', lean: 2, headDown: 2 }],
    laugh: [{ hR: [14, -100], hL: [-48, -124], gL: 'open', lean: -4, headTilt: -5 }, { hL: [-50, -112], hR: [50, -112], gL: 'open', gR: 'open', lean: -3 }],
    smile: [{ hL: [-46, -96], hR: [46, -96], lean: 0 }, { hL: [22, -112], hR: [-22, -116], gL: 'fist', gR: 'fist', lean: 1 }, { hL: [-38, -126], hR: [38, -126], gL: 'fist', gR: 'fist', headTilt: 3 }, { hL: [-30, -70], hR: [30, -70], lean: 2, headTilt: -3 }],
    curious: [{ hR: [18, -158], hL: [-26, -100], gR: 'pinch', fgR: 1, headTilt: -6 }, { hL: [20, -110], hR: [-20, -114], gL: 'fist', gR: 'fist', headTilt: 5 }],
    neutral: [{ hL: [-44, -96], hR: [44, -96] }, { hL: [-36, -128], hR: [36, -128], gL: 'fist', gR: 'fist' }, { hL: [-20, -80], hR: [20, -82], lean: 1 }, { hL: [20, -112], hR: [-22, -116], gL: 'fist', gR: 'fist', lean: -1 }]
  };
  const orig = CE.item;
  CE.item = (it, t) => {
    if (!CE.GEST_ON || it.back || it.walk || it.hug || it.jit || it.still || (it.pz && (it.pz.hL || it.pz.hR)) || it.seat === 'toilet' || it.seat === 'office' || it.pose && it.pose !== 'stand') return orig(it, t);
    const ex = typeof it.expr === 'string' ? CH.EXPR[it.expr] : it.expr; const m = it.talk ? 'talk' : moodOf(ex), id = it.c + '|' + (G.__ID || '');
    const lt = CE.LTNOW === undefined ? 9 : CE.LTNOW, k = E.out(clamp(lt / 0.25)), jolt = Math.exp(-lt * 9);
    const seated = /desk|bench|chair/.test(it.seat || ''); let g;
    if (m === 'talk') { const ph = hash(id) % 7; const b = Math.sin(t * 5.2 + ph); g = { hR: [58 + 6 * b, -148 + 22 * Math.max(0, b)], gR: b > 0.4 ? 'open' : 'mitt', hL: [-40, -100], lean: -1 }; }
    else { const L = G_[m]; g = Object.assign({}, L[hash(id) % L.length]); }
    if (seated) { g = Object.assign({}, g); const ok = m === 'shock' || m === 'heart' || m === 'shy' || m === 'curious'; if (!ok) return orig(it, t); if (g.hL && g.hL[1] > -120) g.hL = [-34, -70]; if (g.hR && g.hR[1] > -120) delete g.hR; }
    const base = { hL: [-34, -86], hR: [34, -86], lean: 0, headTilt: 0, headDown: 0 }, pz = Object.assign({}, it.pz || {});
    ['hL', 'hR'].forEach(h => { if (g[h]) pz[h] = [lerp(base[h][0], g[h][0], k), lerp(base[h][1], g[h][1], k)]; });
    ['gL', 'gR', 'fgL', 'fgR'].forEach(h => { if (g[h] !== undefined && k > 0.3) pz[h] = g[h]; });
    ['lean', 'headTilt', 'headDown'].forEach(h => { if (g[h] !== undefined) pz[h] = g[h] * k; });
    if (m === 'shock') pz.lean = (pz.lean || 0) - 5 * jolt; if (m === 'heart') pz.headTilt = (pz.headTilt || 0) + 4 * jolt * Math.sin(lt * 18);
    return orig(Object.assign({}, it, { pz }), t); };
  CE.GEST_ON = true;
  G.CE = CE;
})(window);
