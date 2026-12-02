// sc5.js — Cidade Esquisita ep.3 "Tô Bem" (derivado do sc4): mundo com perspectiva única, close = zoom de câmera, mobília com contato, escritório rico, lint de layout.
(function (G) {
  const { clamp, lerp, E, f, rnd, NAVY, shade } = G.L; const { EXPR } = G.CH; const CE = G.CE, GG = CE.G; const X = CE.X, Ex = k => Object.assign({}, EXPR[k]);
  const PH = window.PH; const SH = [];
  const HEART = { arc: 0, lid: 0.15, mc: 1, mw: 16, blush: 0.9, browY: -6, browA: 6 }, LAUGH = { arc: 1, mc: 1.2, mw: 24, mo: 0.85, blush: 0.9 }, SHK = { pup: 0.62, browY: -11, browA: 3, mo: 0.75, mround: 0.85, mw: 7, mc: 0, lid: 0 };
  const it = (c, x, y, o = {}) => Object.assign({ c, x, y }, o);
  const u_ = (c, y) => CE.U(y) * (CE.HT[c] || 1);
  const face = (c, x, y) => [x, y - 186 * u_(c, y)], chest = (c, x, y) => [x, y - 120 * u_(c, y)];
  const zc = (c, y, w = 330) => clamp(w / (125 * u_(c, y)), 1.6, 3.0);
  const FIL = `<defs><filter id="hb" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="22 0"/></filter></defs>`;
  const whip = (svg, lt, d = 0.1) => lt < d ? FIL + `<g filter="url(#hb)" transform="translate(${f((1 - lt / d) * 40)},0)">${svg}</g>` : svg;
  // plano = cenário + itens (ordenados por y) + câmera + efeitos {back, front} + HUD (tela)
  const S = (scn, items, cam, fx, o = {}) => (t, lt) => { const d = G.__D, t0 = t - lt; CE.REG = []; CE.SCNNOW = scn; CE.LTNOW = lt; CE.TNOW = t; const cmv = typeof cam === 'function' ? cam(t, lt, d) : cam;
    let arr = (typeof items === 'function' ? items(t, lt, d) : items).filter(Boolean);
    if ((scn === 'corredor' || scn === 'patio') && cmv.z0 <= 1.3 && !o.noExtras) arr = arr.concat(CE.extras(scn, t, scn === 'patio' ? 4 : 3, G.__ID ? G.__ID.charCodeAt(1) * 7 + G.__ID.charCodeAt(2) : 3, arr).map((e, i) => Object.assign(e, { hfx: { leaves: { n: (o.exn || [0, 2, 5, 1, 3, 7])[i % 6], g: 1 } } })));
    arr = arr.sort((a, b) => a.y - b.y);
    const bg = CE.SCN[scn](t, o.bgo ? o.bgo(t, lt) : {}); let fg = arr.map(i => i.prop ? i.prop : CE.item(i, t)).join('');
    let cm = typeof cam === 'function' ? cam(t, lt, d) : cam; { const hh = (G.__ID || 'x').split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0) >>> 0, 7); if (!cm.rot && cm.z0 >= 1.9 && hh % 3 === 0) cm = Object.assign({}, cm, { rot: hh % 2 ? 1.3 : -1.3 }); if (cm.z1 > cm.z0 && cm.z0 >= 1.3 && cm.z0 < 1.9 && hh % 4 === 1) cm = Object.assign({}, cm, { z0: cm.z1, z1: cm.z0 }); } const x = fx ? fx(t, lt, d, t0) : {};
    const svg = CE.cam2(bg + (x.back || ''), fg + (x.front || ''), lt, d, Object.assign({ ay: 450 }, cm)); CE.lint(G.__ID);
    return (o.whip ? whip(svg, lt, o.whip === true ? 0.1 : o.whip) : svg) + (CE.grade ? CE.grade(scn, t) : '') + (typeof x.hud === 'function' ? x.hud() : (x.hud || '')); };
  const addLine = (id, fns, ws) => { const a = PH[id][0], b = PH[id][1]; ws = ws || fns.map(() => 1); const tot = ws.reduce((p, q) => p + q, 0); let acc = 0; fns.forEach((fn, i) => { const t0 = a + (b + 0.25 - a) * acc / tot; const sid = id + String.fromCharCode(97 + i); SH.push({ id: sid, t0, t1: t0 + 1, kind: 'screen', draw: fn, sid }); acc += ws[i]; }); };
  const bfx = (list, op = {}) => (t, lt, d, t0) => ({ [op.layer || 'front']: CE.bfs(list.map(e => Object.assign({ t0: e.rel === undefined ? t0 : t0 + e.rel, t1: e.dur === undefined ? t0 + 400 : t0 + (e.rel || 0) + e.dur }, e)), t), hud: op.hud ? op.hud(t, lt, d) : '' });
  const steady = (list, op = {}) => (t, lt, d, t0) => ({ [op.layer || 'back']: CE.bfs(list.map(e => Object.assign({ t0: -3, t1: 400 }, e)), t), hud: op.hud ? op.hud(t, lt, d) : '' });
  const hud = (txt, t0, o = {}) => (t, lt) => CE.pop(o.x || 462, o.y || 250, typeof txt === 'function' ? txt(lt) : txt, lt, t0, Object.assign({ fs: 30, hold: 1.4 }, o));
  const W_ = (z0 = 1, z1 = 1.06) => ({ z0, z1, at: [288, 450] });
  const M_ = (at, z0 = 1.5, z1 = 1.6, to) => ({ at, z0, z1, to });
  const C_ = (at, z0 = 2.2, z1 = 2.34, to, dof = 3) => ({ at, z0, z1, to, dof });
  const walkTo = (c, lt, t0, x0, x1, dur, y, o = {}) => { const u = u_(c, y), w = CE.walkX(lt, t0, x0, x1, dur, u); return it(c, w.x, y, Object.assign({ walk: w.walk, flip: w.flip }, o)); };
  // auxiliares de cena
  const POSTURE = { stand: undefined };
  const corridorBack = (extra = []) => [it('x1', 56, 640, { expr: 'smile' }), it('x3', 520, 660, { flip: -1, expr: 'neutral' })].concat(extra);

  const TH = (extra = {}) => Object.assign({ seat: 'bench', flip: -1 }, extra);
  const zipSlit = (open) => open <= 0 ? '' : `<g><path d="M-3,-134 L3,-134 L${f(2 + 7 * open)},${f(-134 + 70 * open)} L${f(-2 - 7 * open)},${f(-134 + 70 * open)}Z" fill="#1d2a14" stroke="${NAVY}" stroke-width="2"/><rect x="-11" y="${f(-142 + 70 * open)}" width="22" height="32" rx="6" fill="#e8c85a" stroke="${NAVY}" stroke-width="3"/></g>`;
  const backRows = (t, ex = {}) => [it('x1', 170, 700, { seat: 'deskB', back: true }), it('x4', 300, 700, { seat: 'deskB', back: true }), it('dudu', 430, 700, { seat: 'deskB', back: true }), it('x3', 235, 840, { seat: 'deskB', back: true }), it('x2', 365, 840, { seat: 'deskB', back: true })];
  const classRows = (t, ex = {}) => [it('x1', 190, 650, { seat: 'desk', expr: ex.e1 || 'neutral' }), it('x4', 330, 650, { seat: 'desk', expr: ex.e4 || 'smile' }), it('dudu', 470, 650, { seat: 'desk', expr: ex.ed || 'neutral' })].concat(ex.r2 ? [it('x3', 260, 800, { seat: 'desk', expr: ex.e3 || 'smile' }), it('x2', 410, 800, { seat: 'desk', expr: ex.e2 || 'neutral' })] : []);
  const duoSeat = (t, ex = {}) => [it('manu', 190, 880, Object.assign({ seat: 'desk', nb: 1 }, ex.m)), it('theo', 396, 880, Object.assign({ seat: 'desk', flip: -1 }, ex.t))];  // ======================= helpers ep.3 =======================
  const LV = (n, g = 1) => ({ leaves: { n, g } }), grow = (a, b, d = 0.8) => lt => lerp(a, b, E.out(clamp(lt / d)));
  const BEAN = (b, o = {}) => ({ beanie: Object.assign({ bulge: b }, o) });
  const hudj = (...th) => () => th.map(g => typeof g === 'function' ? g() : g || '').join('');
  const bub = (wx, wy, txt, t0 = 0, o = {}) => () => { const lt = CE.LTNOW, cv = CE.CAMV; if (lt < t0) return ''; const fs = o.fs || 32, w = txt.length * fs * 0.58 + 52, h = fs + 36, k = E.spring(clamp((lt - t0) / 0.25));
    let sx = 288 + (wx - cv.tx) * cv.z, sy = cv.ay + (wy - cv.ty) * cv.z - h / 2 - 34; const ax = sx; sx = clamp(sx, w / 2 + 14, 576 - w / 2 - 14); sy = clamp(sy, 80, 560); const tx = clamp(ax - sx, -w / 2 + 26, w / 2 - 26);
    return `<g transform="translate(${f(sx)},${f(sy)}) scale(${f(k)})"><rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(h / 2)}" fill="#fffdf4" stroke="${NAVY}" stroke-width="4.5"/><path d="M${f(tx - 14)},${f(h / 2 - 2)} L${f(tx + 4)},${f(h / 2 + 30)} L${f(tx + 18)},${f(h / 2 - 2)}Z" fill="#fffdf4" stroke="${NAVY}" stroke-width="4.5"/><path d="M${f(tx - 11)},${f(h / 2 - 3)} H${f(tx + 15)}" stroke="#fffdf4" stroke-width="7"/><text x="0" y="${f(fs * 0.36)}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${fs}" fill="${o.col || '#1f2a44'}">${txt}</text></g>`; };
  const top = (c, x, y) => [x, y - 262 * u_(c, y)];
  const rain = (n, o = {}) => (t, lt) => ({ front: CE.leafRain(lt, n, o) });
  const bench2 = (t, ex = {}, y = 960) => [CE.benchP(y), it('manu', ex.mx || 205, y, Object.assign({ seat: 'bench', bx: 288, expr: 'sad', group: ex.mx ? 1 : 0 }, ex.m)), ex.noTheo ? null : it('theo', ex.tx || 375, y, Object.assign({ seat: 'bench', bx: 288, flip: -1, expr: 'worry', group: ex.mx ? 1 : 0 }, ex.t))];
  const SAD = { lid: 0.3, mc: -0.8, mw: 11, browA: 16, browY: -3, blush: 0.2 };
  const FORCED = { mc: 1, mw: 20, lid: 0.1, browA: 12, browY: -6, blush: 0.2, mo: 0.1 };
  // ======================= L01–L04: GANCHO — a regra =======================
  addLine('L01', [
    S('corredor', [it('dudu', 288, 1000, { expr: FORCED, talk: false, hfx: (t, lt) => ({ leaves: { n: 1, g: grow(0, 1, 0.9)(lt) } }) })], C_(face('dudu', 288, 1000), 2.2, 2.4), (t, lt) => ({ hud: hudj(bub(288, 1000 - 250 * u_('dudu', 1000), 'Tô bem!', 0.1)) })),
    S('corredor', [it('dudu', 150, 900, { expr: FORCED, hfx: LV(1) }), it('bia', 430, 900, { flip: -1, expr: 'worry', hfx: LV(3), look: [150, 780] })].concat(corridorBack()), W_(1.0, 1.07), (t, lt) => ({}), { whip: 0.1 }),
    S('corredor', [it('leo', 130, 880, { expr: 'sheepish', hfx: LV(4), look: [420, 780] }), it('bia', 420, 880, { flip: -1, expr: 'neutral', hfx: LV(1), look: [130, 780] })], M_([288, 700], 1.35, 1.5), (t, lt) => ({})),
    S('corredor', [it('dudu', 288, 980, { expr: 'worry', hfx: (t, lt) => ({ leaves: { n: 1, g: grow(0.2, 1.1, 1.1)(lt) } }), look: [288, 700] })], C_(top('dudu', 288, 980), 2.0, 2.25), (t, lt) => ({ front: CE.sweat(330, 640, t, 0) }))
  ], [1.0, 1.2, 1.0, 1.4]);
  addLine('L02', [
    S('corredor', [it('x1', 288, 990, { expr: 'worry', hfx: LV(1) })], C_(face('x1', 288, 990), 1.9, 2.1), (t, lt) => ({ hud: CE.pop(462, 250, '1 mentira = 1 folha', lt, 0.1, { fs: 24, hold: 2, x: 400 }) })),
    S('corredor', [it('x3', 200, 940, { expr: 'worry', hfx: LV(3), look: [400, 820] }), it('x4', 400, 940, { flip: -1, expr: 'sheepish', hfx: LV(5), look: [200, 820] })], M_([288, 700], 1.4, 1.55), (t, lt) => ({ hud: CE.pop(462, 250, 'x5', lt, 0.2, { hold: 2 }) })),
    S('corredor', [it('x2', 288, 960, { expr: 'sad', hfx: LV(14, 1.2) })], C_(top('x2', 288, 960), 1.7, 1.9), (t, lt) => ({ hud: CE.pop(462, 250, 'x14', lt, 0.1, { hold: 2 }) }))
  ], [1.0, 1.2, 1.3]);
  addLine('L03', [
    S('diretoria', [it('diretor', 288, 690, { seat: 'office', dy: 46, expr: 'happy', look: [288, 560], hfx: { bonsai: { g: 1 } } })], M_([288, 560], 1.45, 1.6), (t, lt) => ({}), { whip: 0.1 }),
    S('diretoria', [it('diretor', 288, 700, { seat: 'office', dy: 46, expr: 'sheepish', hfx: { bonsai: { g: 1.3 } } })], C_([288, 540], 1.9, 2.05), (t, lt) => ({ front: CE.sweat(340, 560, t, 0) })),
    S('corredor', (t, lt) => [walkTo('profa', lt, 0, 90, 470, 2.6, 900, { expr: 'neutral', hfx: { hat: { n: 6 } } })], W_(1.0, 1.07), (t, lt) => ({}), { whip: 0.1 }),
    S('corredor', [it('profa', 288, 1000, { expr: 'neutral', hfx: { hat: { n: 8 } }, look: [288, 700] })], C_(top('profa', 288, 1000), 2.0, 2.15), (t, lt) => ({ hud: CE.pop(462, 250, 'o ano todo', lt, 0.4, { fs: 24, hold: 2, x: 400 }) }))
  ], [1.2, 1.0, 1.4, 1.2]);
  addLine('L04', [
    S('corredor', (t, lt) => [it('dudu', 90, 800, { expr: FORCED, hfx: LV(1), look: [300, 760] }), it('x3', 270, 830, { expr: 'worry', hfx: LV(6), flip: -1 }), it('bia', 490, 820, { flip: -1, expr: 'neutral' })], W_(1.0, 1.08), (t, lt) => ({}), { whip: 0.1, exn: [0, 3, 6, 1, 4, 0] }),
    S('corredor', (t, lt) => [walkTo('manu', lt, 0, 90, 400, 2.4, 930, { expr: 'curious', look: [300, 600] })], M_([288, 700], 1.3, 1.4), (t, lt) => ({}), { exn: [2, 0, 5, 1, 7, 3] }),
    S('corredor', [it('manu', 170, 960, { expr: 'curious', look: [330, 700], pz: GG.think(0) }), it('x4', 370, 940, { flip: -1, expr: 'sheepish', hfx: LV(5) })], M_([288, 700], 1.5, 1.62), (t, lt) => ({}))
  ], [1.1, 1.2, 1.0]);
  // ======================= L05–L07: QUEM SOU EU =======================
  addLine('L05', [
    S('corredor', [it('manu', 288, 960, { expr: 'happy', talk: true })], M_(chest('manu', 288, 960), 1.5, 1.62), (t, lt) => ({ hud: CE.pop(462, 250, '12 anos', lt, 0.1, { fs: 32, x: 440 }) }), { whip: 0.1 }),
    S('corredor', [it('theo', 288, 960, { expr: 'smile' })], M_(top('theo', 288, 960), 1.6, 1.7, face('theo', 288, 960)), (t, lt) => ({ front: CE.spark(380, 560, 1.2, t, 0), hud: CE.pop(462, 250, '0 folhas', lt, 0.5, { fs: 28, x: 430, hold: 2 }) })),
    S('corredor', [it('manu', 150, 900, { expr: 'warm', look: [420, 780] }), it('theo', 420, 900, { flip: -1, expr: 'smile', look: [150, 780] })].concat(corridorBack()), W_(1.0, 1.08), (t, lt) => ({}), { exn: [3, 5, 1, 4, 2, 6] }),
    S('corredor', [it('theo', 288, 1010, { expr: 'warm', look: [288, 700] })], C_(face('theo', 288, 1010), 2.0, 2.2), (t, lt) => ({ front: CE.spark(380, 560, 1.4, t, 1) }))
  ], [1.1, 1.2, 1.4, 1.1]);
  addLine('L06', [
    S('corredor', [it('theo', 288, 960, { expr: SAD, hfx: null })], M_(chest('theo', 288, 960), 1.5, 1.62), (t, lt) => ({ hud: hudj(bub(288, 960 - 250 * u_('theo', 960), 'Tô mal.', 0.1)) })),
    S('corredor', [it('theo', 288, 960, { expr: 'worry', pz: { hL: [-8, -90], hR: [10, -92], gL: 'fist', gR: 'fist', lean: 5 } })], M_(chest('theo', 288, 960), 1.5, 1.62), (t, lt) => ({ hud: hudj(bub(288, 960 - 250 * u_('theo', 960), 'Tô com fome.', 0.1, { fs: 30 })) })),
    S('corredor', [it('manu', 150, 900, { expr: LAUGH, look: [420, 780], pz: CE.G.laugh(0) }), it('theo', 420, 900, { flip: -1, expr: 'sheepish', look: [150, 780] })], M_([288, 700], 1.4, 1.52), (t, lt) => ({ front: '' }))
  ], [1.2, 1.2, 1.0]);
  addLine('L07', [
    S('corredor', [it('manu', 288, 1010, { expr: 'smile', hfx: { buns: { k: 1.0 } } })], C_(top('manu', 288, 1010), 1.9, 2.05), (t, lt) => ({})),
    S('corredor', [it('manu', 150, 900, { expr: 'smile', hfx: { buns: { k: 1.2 } }, look: [420, 780] }), it('theo', 420, 900, { flip: -1, expr: 'curious', look: [150, 700] })], M_([288, 680], 1.4, 1.55), (t, lt) => ({ hud: CE.pop(462, 250, 'dia 10', lt, 0.2, { hold: 2, fs: 26 }) })),
    S('corredor', [it('manu', 288, 980, { expr: 'sheepish', hfx: { buns: { k: 1.35 } }, pz: { hR: [62, -192], gR: 'mitt', fgR: 1, hL: [-20, -94], headTilt: 5 } })], C_(top('manu', 288, 980), 1.8, 1.95), (t, lt) => ({ front: CE.sweat(380, 520, t, 0), hud: CE.pop(462, 250, 'dia 20', lt, 0.2, { hold: 2, fs: 26 }) })),
    S('corredor', [it('theo', 288, 1000, { expr: 'curious', look: [200, 700], pz: { headTilt: -6 } })], C_(face('theo', 288, 1000), 2.0, 2.15), (t, lt) => ({}))
  ], [1.1, 1.2, 1.4, 1.0]);
  // ======================= L08–L10: O PROBLEMA =======================
  addLine('L08', [
    S('corredor', (t, lt) => [walkTo('theo', lt, 0, 500, 300, 2.2, 880, { expr: 'neutral', hfx: BEAN(0) }), it('x3', 70, 800, { expr: 'curious', hfx: LV(2) })], W_(1.0, 1.07), (t, lt) => ({}), { whip: 0.1 }),
    S('corredor', [it('theo', 288, 960, { expr: 'resigned', hfx: BEAN(0.1), pz: { hL: [-8, -90], hR: [10, -92] } })], M_(top('theo', 288, 960), 1.55, 1.7, face('theo', 288, 960)), (t, lt) => ({ front: CE.sweat(350, 560, t, 0), hud: CE.pop(462, 250, '35°C', lt, 0.3, { fs: 30, hold: 2, x: 440 }) })),
    S('corredor', [it('manu', 288, 1000, { expr: SHK, look: [288, 720] })], C_(face('manu', 288, 1000), 2.0, 2.2), (t, lt) => ({}))
  ], [1.3, 1.2, 1.1]);
  addLine('L09', [
    S('corredor', [it('manu', 150, 900, { expr: 'worry', talk: true, look: [420, 780] }), it('theo', 420, 900, { flip: -1, expr: 'neutral', hfx: BEAN(0.1), look: [150, 780] })], M_([288, 680], 1.4, 1.5), (t, lt) => ({ hud: hudj(bub(150, 900 - 250 * u_('manu', 900), 'Tá tudo bem?', 0.05, { fs: 30 })) })),
    S('corredor', [it('theo', 288, 960, { expr: FORCED, hfx: BEAN(0.2), talk: true })], M_(face('theo', 288, 960), 1.7, 1.85), (t, lt) => ({ hud: hudj(bub(288, 960 - 270 * u_('theo', 960), 'Tô bem.', 0.05)) })),
    S('corredor', [it('theo', 288, 1000, { expr: FORCED, hfx: (t, lt) => BEAN(grow(0.2, 0.55, 0.9)(lt)) })], C_(top('theo', 288, 1000), 2.2, 2.4), (t, lt) => ({ hud: CE.pop(462, 250, '+1 folha', lt, 0.2, { fs: 26, hold: 1.5, x: 430 }) }))
  ], [1.0, 1.0, 1.1]);
  addLine('L10', [
    S('corredor', [it('theo', 288, 1000, { expr: 'worry', jit: 1.2, jf: 30, hfx: BEAN(0.55) })], C_(top('theo', 288, 1000), 2.3, 2.5), (t, lt) => ({})),
    S('corredor', [it('manu', 175, 940, { expr: 'curious', look: [380, 700], pz: { lean: 4, headTilt: -5 } }), it('theo', 385, 940, { flip: -1, expr: 'sheepish', hfx: BEAN(0.6), jit: 0.8 })], M_([288, 700], 1.5, 1.62), (t, lt) => ({}))
  ], [1.0, 1.1]);
  // ======================= L11–L13: AS TENTATIVAS =======================
  addLine('L11', [
    S('patio', [it('manu', 150, 920, { expr: 'warm', look: [420, 800], talk: true }), { prop: CE.cake(228, 920 - 96 * u_('manu', 920), u_('manu', 920), 1.0), y: 921 }, it('theo', 430, 920, { flip: -1, expr: 'neutral', hfx: BEAN(0.55), look: [190, 800] })], M_([288, 700], 1.4, 1.52), (t, lt) => ({ hud: CE.pop(462, 250, '1º bolo', lt, 0.1, { hold: 2, fs: 26, x: 430 }) }), { whip: 0.1 }),
    S('patio', [it('theo', 288, 970, { expr: { mo: 0.5, mc: 0.4, mw: 20, blush: 0.6, lid: 0.15 }, hfx: BEAN(0.55), pz: { hR: [20, -150], gR: 'fist', hL: [-20, -96] } })], M_(face('theo', 288, 970), 1.7, 1.85), (t, lt) => ({})),
    S('patio', [it('theo', 288, 970, { expr: FORCED, talk: true, hfx: BEAN(0.55) })], M_(face('theo', 288, 970), 1.8, 1.95), (t, lt) => ({ hud: hudj(bub(288, 970 - 270 * u_('theo', 970), 'Tô bem!', 0.05)) })),
    S('patio', [it('theo', 288, 1010, { expr: 'worry', hfx: (t, lt) => BEAN(grow(0.55, 0.78, 0.8)(lt)) })], C_(top('theo', 288, 1010), 2.2, 2.4), (t, lt) => ({ hud: CE.pop(462, 250, '+1 folha', lt, 0.25, { fs: 26, hold: 1.5, x: 430 }) })),
    S('patio', [it('manu', 288, 1000, { expr: 'worry', look: [288, 720] })], C_(face('manu', 288, 1000), 1.9, 2.05), (t, lt) => ({}))
  ], [1.2, 1.0, 1.0, 1.2, 0.9]);
  addLine('L12', [
    S('patio', (t, lt) => [it('manu', 200 + 80 * Math.sin(lt * 3), 930, { expr: 'happy', pz: CE.G.cheer(t, 0), flip: Math.cos(lt * 3) > 0 ? 1 : -1 }), it('theo', 430, 930, { flip: -1, expr: 'smile', hfx: BEAN(0.78), look: [220, 800] })], W_(1.0, 1.07), (t, lt) => ({}), { whip: 0.1, exn: [0, 0, 0, 0, 0, 0] }),
    S('patio', [it('theo', 288, 970, { expr: LAUGH, pz: CE.G.laugh(0), hfx: BEAN(0.85) })], M_(face('theo', 288, 970), 1.7, 1.85), (t, lt) => ({ hud: hudj(bub(288, 970 - 275 * u_('theo', 970), 'Tô bem!', 0.1)) })),
    S('patio', [it('theo', 288, 1030, { expr: 'wince', hfx: (t, lt) => BEAN(grow(0.85, 1.25, 1.0)(lt)) })], C_(top('theo', 288, 1030), 1.9, 2.1), (t, lt) => ({ hud: CE.pop(462, 250, 'balão!', lt, 0.4, { fs: 26, hold: 1.5, x: 430 }) })),
    S('patio', [it('manu', 288, 1000, { expr: 'sad', pz: { lean: 5, headDown: 4 } })], C_(face('manu', 288, 1000), 1.9, 2.05), (t, lt) => ({ front: CE.sweat(340, 560, t, 0) }))
  ], [1.4, 1.1, 1.3, 1.0]);
  addLine('L13', [
    S('salaR', duoSeat(null, { m: { expr: 'focus', pz: { hR: [20, -92], gR: 'fist' } }, t: { expr: 'worry', hfx: BEAN(0.9) } }), M_([300, 720], 1.35, 1.5), (t, lt) => ({}), { whip: 0.1 }),
    S('salaR', duoSeat(null, { m: { expr: 'focus', pz: { hR: [34, -124], gR: 'fist', hL: [-34, -70] } }, t: { expr: 'worry', hfx: BEAN(1.0), look: [190, 800] } }).concat([{ prop: CE.scissors(190 + 40 * u_('manu', 880), 880 - 128 * u_('manu', 880), u_('manu', 880) * 1.05, -18, 0.55), y: 890 }]), M_([300, 740], 1.65, 1.8), (t, lt) => ({})),
    S('salaR', [it('theo', 288, 1000, { expr: 'wince', hfx: (t, lt) => ({ leaves: { n: Math.round(lerp(4, 9, clamp(lt / 0.7))), g: 1.1 }, beanie: { bulge: 0.9 } }) })], M_(top('theo', 288, 1000), 1.7, 1.85), (t, lt) => ({ hud: CE.pop(462, 250, 'x2', lt, 0.3, { fs: 34, hold: 1.5 }) })),
    S('salaR', duoSeat(null, { m: { expr: SHK }, t: { expr: 'wince', hfx: { leaves: { n: 9, g: 1.1 }, beanie: { bulge: 1.0 } } } }), M_([300, 720], 1.4, 1.55), (t, lt) => ({}))
  ], [1.2, 1.3, 1.5, 1.1]);
  // ======================= L14–L15: PONTO MAIS BAIXO =======================
  addLine('L14', [
    S('salaR', (t) => classRows(t, { e1: 'neutral', e4: 'neutral', ed: 'neutral' }).concat([it('theo', 396, 880, { seat: 'desk', flip: -1, expr: 'worry', hfx: BEAN(1.15) })]), { at: [288, 640], z0: 1.0, z1: 1.08 }, (t, lt) => ({}), { whip: 0.1 }),
    S('salaR', [it('theo', 288, 1000, { expr: 'shock', hfx: { beanie: { torn: true } } })], C_(top('theo', 288, 1000), 1.9, 2.0), (t, lt) => ({ front: CE.leafRain(lt, 10, { speed: 220, spread: 0.2 }), hud: CE.pop(462, 250, 'RRIP!', lt, 0.0, { fs: 34, hold: 1.0 }) }))
  ], [1.0, 1.2]);
  addLine('L15', [
    S('salaR', (t) => classRows(t, { e1: SHK, e4: SHK, ed: SHK, r2: 1, e3: SHK, e2: SHK }).concat([it('theo', 110, 960, { seat: 'desk', flip: -1, expr: 'sad', hfx: { beanie: { torn: true } } })]), { at: [288, 700], z0: 1.0, z1: 1.1 }, (t, lt) => ({ front: CE.leafRain(lt, 14, { speed: 90 }) })),
    S('salaR', [it('manu', 288, 1000, { expr: 'sad', look: [380, 700] })], C_(face('manu', 288, 1000), 1.9, 2.05), (t, lt) => ({})),
    S('corredor', (t, lt) => [walkTo('theo', lt, 0, 460, 90, 1.2, 900, { expr: 'sad', hfx: { beanie: { torn: true } } })], W_(1.0, 1.05), (t, lt) => ({ front: CE.leafRain(lt, 10, { speed: 120 }) }), { whip: 0.1, exn: [0, 0, 0, 0, 0, 0] })
  ], [1.3, 1.0, 1.1]);
  // ======================= L16–L18: A VIRADA =======================
  addLine('L16', [
    S('patio', [CE.benchP(960), it('theo', 288, 960, { seat: 'bench', bx: 288, expr: 'sad', hfx: { leaves: { n: 11, g: 1.2 } }, pz: { headDown: 5 } })], M_([288, 800], 1.5, 1.35), (t, lt) => ({ front: CE.leafRain(lt, 6, { speed: 60 }) })),
    S('patio', (t, lt) => [CE.benchP(960), it('theo', 375, 960, { seat: 'bench', bx: 288, flip: -1, expr: 'sad', hfx: { leaves: { n: 11, g: 1.2 } } }), walkTo('manu', lt, 0, 40, 190, 1.2, 960, { expr: 'worry' })], { at: [288, 760], z0: 1.15, z1: 1.2 }, (t, lt) => ({}), { exn: [0, 0, 0, 0, 0, 0] })
  ], [1.0, 1.2]);
  addLine('L17', [
    S('patio', (t) => bench2(t, { m: { expr: 'worry', look: [375, 800] }, t: { expr: SAD, talk: true, hfx: { leaves: { n: 11, g: 1.2 } } } }), M_([288, 780], 1.4, 1.5), (t, lt) => ({ hud: hudj(bub(375, 960 - 270 * u_('theo', 960), 'Meu pai arrumou emprego', 0.1, { fs: 24 })) })),
    S('patio', [it('theo', 288, 1000, { expr: SAD, talk: true, hfx: { leaves: { n: 11, g: 1.2 } } })], C_(face('theo', 288, 1000), 2.0, 2.15), (t, lt) => ({ front: CE.sweat(350, 560, t, 0), hud: hudj(bub(288, 1000 - 280 * u_('theo', 1000), 'em outra cidade.', 0.05, { fs: 26 })) })),
    S('patio', (t) => bench2(t, { m: { expr: SHK }, t: { expr: SAD, hfx: { leaves: { n: 11, g: 1.2 } } } }), M_([288, 780], 1.5, 1.6), (t, lt) => ({ hud: CE.pop(288, 250, 'dia 30', lt, 0.15, { fs: 46, hold: 2.5, x: 288, s: 1.3 }) }))
  ], [1.2, 1.2, 1.2]);
  addLine('L18', [
    S('patio', (t) => bench2(t, { m: { expr: FORCED, talk: true, look: [375, 800] }, t: { expr: SAD, hfx: { leaves: { n: 11, g: 1.2 } } } }), M_([288, 780], 1.5, 1.6), (t, lt) => ({ hud: hudj(bub(205, 960 - 250 * u_('manu', 960), 'Tá, tudo bem.', 0.05, { fs: 28 })) })),
    S('patio', [it('manu', 288, 1010, { expr: FORCED, hfx: { buns: { k: 1.35 } } })], C_(face('manu', 288, 1010), 2.0, 2.15), (t, lt) => ({ front: CE.sweat(350, 560, t, 0) }))
  ], [1.0, 1.0]);
  addLine('L19', [
    S('patio', [it('manu', 288, 1010, { expr: 'shock', hfx: { buns: { k: 1.35, leaves: 1.0 } }, look: [330, 760] })], C_(top('manu', 288, 1010), 2.1, 2.25), (t, lt) => ({ front: (() => { const u = u_('manu', 1010), p = top('manu', 288, 1010); const k = clamp(lt / 1.6); return `<g transform="translate(${f(p[0] + 44 * u - Math.sin(k * 6) * 8)},${f(p[1] - 6 + k * 150)})">${CE.leaf(0, 0, 160 + k * 200, 1.0, '#7cc45a')}</g>`; })() })),
    S('patio', [it('manu', 288, 1000, { expr: 'shock', hfx: { buns: { k: 1.35, leaves: 1.0 } }, look: [330, 1000], pz: { headDown: 6 } })], M_(face('manu', 288, 1000), 1.6, 1.7), (t, lt) => ({ front: CE.leafRain(lt, 3, { x0: 200, w: 180, speed: 160, spread: 0.1 }) }))
  ], [1.1, 0.9]);
  addLine('L20', [
    S('patio', [it('manu', 288, 1010, { expr: 'realize', hfx: { buns: { k: 1.35, leaves: 1.2 } }, pz: { hR: [62, -192], gR: 'mitt', fgR: 1, hL: [-20, -94] } })], C_(top('manu', 288, 1010), 1.9, 2.0), (t, lt) => ({})),
    S('patio', [it('manu', 288, 1000, { expr: 'worry', hfx: { buns: { k: 1.4, leaves: 1.5 } } })], C_(top('manu', 288, 1000), 2.3, 2.45), (t, lt) => ({ hud: CE.pop(462, 250, 'coque = folha', lt, 0.4, { fs: 26, hold: 2, x: 400 }) })),
    S('patio', (t) => bench2(t, { m: { expr: SHK, hfx: { buns: { k: 1.4, leaves: 1.4 } }, look: [375, 800] }, t: { expr: 'curious', hfx: { leaves: { n: 11, g: 1.2 } }, look: [205, 800] } }), M_([288, 780], 1.5, 1.6), (t, lt) => ({}))
  ], [1.0, 1.2, 1.0]);
  // ======================= L21–L24: A AÇÃO =======================
  addLine('L21', [
    S('patio', (t) => bench2(t, { mx: 212, tx: 368, m: { expr: 'warm', pz: { hR: [66, -60], gR: 'mitt' }, look: [344, 840] }, t: { expr: 'curious', pz: { hR: [66, -60], gR: 'mitt' }, hfx: { leaves: { n: 11, g: 1.2 } } } }), M_([288, 800], 1.7, 1.85), (t, lt) => ({})),
    S('patio', [it('manu', 288, 1010, { expr: SAD, talk: true, hfx: { buns: { k: 1.4, leaves: 1.4 } } })], C_(face('manu', 288, 1010), 2.0, 2.15), (t, lt) => ({ hud: hudj(bub(288, 1010 - 280 * u_('manu', 1010), 'Eu não tô bem.', 0.1, { fs: 30 })) }))
  ], [1.1, 1.2]);
  addLine('L22', [
    S('patio', [it('manu', 288, 1010, { expr: 'sad', hfx: (t, lt) => ({ buns: { k: lerp(1.4, 1.1, E.out(clamp(lt / 1.0))), leaves: lerp(1.4, 0.4, clamp(lt / 1.0)) } }) })], C_(top('manu', 288, 1010), 2.0, 2.1), (t, lt) => ({ front: CE.leafRain(lt, 8, { x0: 150, w: 300, speed: 190, spread: 0.3 }) })),
    S('patio', [it('theo', 288, 1000, { expr: 'sad', talk: true, hfx: { leaves: { n: 11, g: 1.2 } } })], M_(face('theo', 288, 1000), 1.7, 1.85), (t, lt) => ({ hud: hudj(bub(288, 1000 - 280 * u_('theo', 1000), 'Eu também não.', 0.1, { fs: 30 })) })),
    S('patio', (t) => bench2(t, { mx: 212, tx: 368, m: { expr: 'sad', hfx: { buns: { k: 1.1, leaves: 0.4 } }, pz: { hR: [66, -60], gR: 'mitt' } }, t: { expr: 'sad', pz: { hR: [66, -60], gR: 'mitt' }, hfx: { leaves: { n: 8, g: 1.1 } } } }), M_([288, 800], 1.4, 1.5), (t, lt) => ({ front: CE.leafRain(lt, 10, { speed: 180 }) }))
  ], [1.2, 1.2, 1.0]);
  addLine('L23', [
    S('patio', [it('theo', 288, 1010, { expr: 'worry', hfx: (t, lt) => ({ beanie: { torn: true } }) })], C_(top('theo', 288, 1010), 1.9, 2.05), (t, lt) => ({ front: CE.leafRain(lt, 16, { x0: 120, w: 340, speed: 240, spread: 0.2 }) })),
    S('patio', [it('dudu', 150, 900, { expr: 'happy', hfx: LV(1, 0.3) }), it('x3', 300, 900, { expr: 'smile', hfx: LV(4, 0.5) }), it('bia', 440, 900, { flip: -1, expr: 'happy', hfx: LV(2, 0.4) })], M_([288, 700], 1.4, 1.5), (t, lt) => ({ front: CE.leafRain(lt, 18, { speed: 210 }) }), { exn: [0, 0, 0, 0, 0, 0] }),
    S('diretoria', [it('diretor', 288, 700, { seat: 'office', dy: 46, expr: 'happy', hfx: { bonsai: { g: 0.5 } } })], M_([288, 600], 1.5, 1.6), (t, lt) => ({ front: CE.leafRain(lt, 14, { speed: 200 }) }), { whip: 0.1 }),
    S('patio', (t) => [it('profa', 120, 880, { expr: 'happy', hfx: { hat: { n: 3 } } }), it('leo', 290, 900, { expr: 'happy', hfx: LV(2, 0.4) }), it('x2', 450, 880, { flip: -1, expr: 'happy', hfx: LV(5, 0.5) })], W_(1.0, 1.0), (t, lt) => ({ front: CE.leafRain(lt, 26, { speed: 230 }) }), { exn: [0, 0, 0, 0, 0, 0] })
  ], [1.1, 1.0, 1.0, 1.1]);
  addLine('L24', [
    S('patio', (t) => [it('dudu', 70, 860, { expr: 'happy' }), it('profa', 195, 880, { expr: 'happy' }), it('bia', 385, 880, { flip: -1, expr: 'happy' }), it('leo', 510, 860, { flip: -1, expr: 'happy' }), it('x1', 60, 650, { expr: 'happy' }), it('x4', 300, 640, { expr: 'smile' })], W_(1.0, 1.08), (t, lt) => ({ front: CE.leafRain(lt, 40, { speed: 200, spread: 0.1 }) }), { exn: [0, 0, 0, 0, 0, 0] }),
    S('patio', (t) => bench2(t, { mx: 212, tx: 368, m: { expr: 'happy', pz: { hR: [66, -60], gR: 'mitt' } }, t: { expr: 'happy', pz: { hR: [66, -60], gR: 'mitt' } } }), M_([288, 800], 1.4, 1.2), (t, lt) => ({ front: CE.leafRain(lt, 34, { speed: 200, spread: 0.1 }) }))
  ], [1.2, 1.0]);
  // ======================= L25–L26: FINAL =======================
  addLine('L25', [
    S('patio', [it('manu', 288, 1010, { expr: 'warm', hfx: {} })], C_(top('manu', 288, 1010), 1.9, 2.05), (t, lt) => ({ front: CE.leafRain(lt, 10, { speed: 140, spread: 0.1 }) })),
    S('patio', (t) => [it('dudu', 80, 860, { expr: 'smile' }), it('profa', 215, 880, { expr: 'smile' }), it('bia', 380, 880, { flip: -1, expr: 'smile' }), it('leo', 510, 860, { flip: -1, expr: 'smile' }), it('x3', 150, 650, { expr: 'smile' }), it('x4', 420, 640, { expr: 'smile' })], W_(1.0, 1.06), (t, lt) => ({}), { exn: [0, 0, 0, 0, 0, 0] }),
    S('patio', [it('theo', 288, 1010, { expr: 'warm', look: [288, 720] })], C_(face('theo', 288, 1010), 1.9, 2.05), (t, lt) => ({ front: CE.spark(380, 560, 1.4, t, 0) }))
  ], [1.1, 1.1, 1.0]);
  addLine('L26', [
    S('patio', (t) => bench2(t, { mx: 212, tx: 368, m: { expr: 'sheepish', hfx: { leaves: { n: 1, g: 0.5 } }, pz: { hR: [66, -60], gR: 'mitt' } }, t: { expr: 'sheepish', hfx: { leaves: { n: 1, g: 0.5 } }, pz: { hR: [66, -60], gR: 'mitt' } } }), M_([288, 800], 1.3, 1.5), (t, lt) => ({})),
    S('patio', [it('manu', 205, 1000, { expr: 'smile', hfx: { leaves: { n: 1, g: 0.6 } }, look: [370, 700] }), it('theo', 372, 1000, { flip: -1, expr: 'smile', hfx: { leaves: { n: 1, g: 0.6 } }, look: [205, 700] })], M_([288, 720], 1.6, 1.8), (t, lt) => ({ hud: CE.pop(288, 250, 'meio bem', lt, 0.3, { fs: 40, hold: 4, x: 288 }) }))
  ], [1.0, 1.1]);
  const final = SH.filter(s => s.draw).sort((a, b) => a.t0 - b.t0); final.forEach((s, i) => { s.t1 = i + 1 < final.length ? final[i + 1].t0 : window.DUR + 0.05; s.draw0 = s.draw; s.draw = ((d, s) => (t, lt) => { G.__D = s.t1 - s.t0; G.__ID = s.sid; return d(t, t - s.t0); })(s.draw0, s); });
  G.STORYX = { SHOTS: final };
})(window);
