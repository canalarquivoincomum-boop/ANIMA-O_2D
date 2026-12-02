// sc6.js — Cidade Esquisita ep.4 "Trinta Tchaus" (derivado do sc4): mundo com perspectiva única, close = zoom de câmera, mobília com contato, escritório rico, lint de layout.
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
    if ((scn === 'corredor' || scn === 'patio' || scn === 'rua') && cmv.z0 <= 1.3 && !o.noExtras) arr = arr.concat(CE.extras(scn, t, scn === 'patio' ? 4 : 3, G.__ID ? G.__ID.charCodeAt(1) * 7 + G.__ID.charCodeAt(2) : 3, arr).map((e, i) => Object.assign(e, { hfx: { leaves: { n: (o.exn || [0, 0, 0, 0, 0, 0])[i % 6], g: 1 } } })));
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
  const corridorBack = (extra = []) => [it('y7', 56, 640, { expr: 'smile' }), it('y19', 520, 660, { flip: -1, expr: 'neutral' })].concat(extra);

  const TH = (extra = {}) => Object.assign({ seat: 'bench', flip: -1 }, extra);
  const zipSlit = (open) => open <= 0 ? '' : `<g><path d="M-3,-134 L3,-134 L${f(2 + 7 * open)},${f(-134 + 70 * open)} L${f(-2 - 7 * open)},${f(-134 + 70 * open)}Z" fill="#1d2a14" stroke="${NAVY}" stroke-width="2"/><rect x="-11" y="${f(-142 + 70 * open)}" width="22" height="32" rx="6" fill="#e8c85a" stroke="${NAVY}" stroke-width="3"/></g>`;
  const backRows = (t, ex = {}) => [it('y2', 170, 700, { seat: 'deskB', back: true }), it('y9', 300, 700, { seat: 'deskB', back: true }), it('dudu', 430, 700, { seat: 'deskB', back: true }), it('y21', 235, 840, { seat: 'deskB', back: true }), it('y30', 365, 840, { seat: 'deskB', back: true })];
  const classRows = (t, ex = {}) => [it('y5', 190, 650, { seat: 'desk', expr: ex.e1 || 'neutral' }), it('y16', 330, 650, { seat: 'desk', expr: ex.e4 || 'smile' }), it('dudu', 470, 650, { seat: 'desk', expr: ex.ed || 'neutral' })].concat(ex.r2 ? [it('y27', 260, 800, { seat: 'desk', expr: ex.e3 || 'smile' }), it('y33', 410, 800, { seat: 'desk', expr: ex.e2 || 'neutral' })] : []);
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
  const GH = (a, b, d = 1.0, t0 = 0) => (t, lt) => lerp(a, b, E.out(clamp((lt - t0) / d)));
  const NOTE = (lines, num, t0 = 0.05) => () => CE.noteCard(lines, CE.LTNOW, t0, num);
  const road = (x, y, k, o = {}) => ({ prop: CE.f_busBack(x, y, k, o), y: y });
  const BUS_K = y => CE.U(y) * 3.0;
  // ======================= L01–L04: GANCHO — a regra =======================
  addLine('L01', [
    S('rua', (t, lt) => [it('x1', 120, 940, { expr: 'happy', look: [330, 880], talk: true }), it('x5', 230 + 95 * lt, 900, { back: true, walk: { ph: lt * 1.3, amp: 0.9 }, ghost: GH(1, 0.0, 0.55, 0.55) })], W_(1.0, 1.08), (t, lt) => ({ hud: hudj(bub(120, 940 - 270 * u_('x1', 940), 'Até amanhã!', 0.1, { fs: 28 })) }), { whip: 0.1 }),
    S('rua', [it('x1', 288, 1000, { expr: SHK, look: [470, 900] })], C_(face('x1', 288, 1000), 1.9, 2.15), (t, lt) => ({ front: CE.spark(380, 520, 1.4, t, 0), hud: CE.pop(462, 250, '?', lt, 0.15, { fs: 70, hold: 2, x: 430 }) })),
    S('rua', [it('x1', 130, 940, { expr: 'worry', look: [300, 880] }), it('x5', 400, 940, { flip: -1, expr: 'sad', ghost: 0.4, pz: { hR: [48, -176], gR: 'open' }, look: [140, 880] })], M_([288, 700], 1.35, 1.5), (t, lt) => ({ hud: CE.pop(462, 250, 'sumiu', lt, 0.4, { hold: 2, fs: 28, x: 430 }) }))
  ], [1.4, 1.1, 1.5]);
  addLine('L02', [
    S('rua', [it('x1', 170, 920, { expr: 'happy', talk: true, pz: CE.G.cheer(0, 0), look: [410, 880] }), it('x5', 410, 920, { flip: -1, expr: 'shock', ghost: GH(0.35, 1.0, 0.5, 0.45), look: [170, 880] })], W_(1.0, 1.1), (t, lt) => ({ front: CE.spark(410, 640, 1.6, t, 0) + CE.spark(300, 600, 1.2, t, 1), hud: hudj(bub(170, 920 - 270 * u_('x1', 920), 'TCHAU!', 0.05, { fs: 34, col: '#c9473b' })) })),
    S('rua', [it('x5', 288, 1000, { expr: 'happy', ghost: 1 })], C_(face('x5', 288, 1000), 1.9, 2.05), (t, lt) => ({ front: CE.spark(380, 540, 1.3, t, 1) + CE.spark(200, 600, 1.0, t, 2) }))
  ], [1.3, 1.1]);
  addLine('L03', [
    S('patio', (t, lt) => [{ prop: CE.f_broom(288, 940, u_('x1', 940) * 1.15, t), y: 941 }], W_(1.0, 1.06), (t, lt) => ({}), { whip: 0.1 }),
    S('patio', (t, lt) => [{ prop: CE.f_broom(288, 1040, u_('x1', 1040) * 1.5, t), y: 1041 }], M_([288, 800], 1.5, 1.65), (t, lt) => ({})),
    S('patio', (t, lt) => [it('dudu', 140, 900, { expr: 'shock', look: [320, 900] }), it('bia', 420, 900, { flip: -1, expr: 'curious', look: [320, 900] }), { prop: CE.f_broom(300, 940, u_('x1', 940), t), y: 941 }], M_([288, 780], 1.4, 1.5), (t, lt) => ({ hud: CE.pop(462, 250, 'sozinha!', lt, 0.4, { fs: 26, hold: 2, x: 430 }) })),
    S('patio', [it('dudu', 288, 1000, { expr: 'worry', look: [200, 1000], pz: { headTilt: -6 } })], C_(face('dudu', 288, 1000), 1.9, 2.0), (t, lt) => ({}))
  ], [1.2, 1.1, 1.3, 1.0]);
  addLine('L04', [
    S('salaB', (t, lt) => [it('profa', 230, 620, { expr: 'curious', talk: true, look: [288, 760], pz: { hR: [60, -140] } })].concat(backRows(t)), { at: [288, 640], z0: 1.1, z1: 1.2 }, (t, lt) => ({ hud: hudj(bub(230, 620 - 270 * u_('profa', 620), 'Pedro?', 0.15)) })),
    S('salaR', (t, lt) => classRows(t, { e1: 'neutral', e4: 'curious', ed: 'curious', r2: 1, e3: 'neutral', e2: 'curious' }).concat([it('x6', 130, 800, { seat: 'desk', expr: 'smile', ghost: 0.5, pz: { hR: [44, -170], gR: 'open' } })]), { at: [288, 700], z0: 1.0, z1: 1.1 }, (t, lt) => ({ hud: hudj(bub(130, 800 - 280 * u_('x6', 800), 'Presente!', 0.2, { col: '#2a6aa0' })) })),
    S('salaR', [it('x6', 288, 1000, { expr: 'smile', ghost: 0.5, talk: true })], C_(face('x6', 288, 1000), 1.8, 1.95), (t, lt) => ({ front: CE.spark(360, 540, 1.2, t, 0) }))
  ], [1.2, 1.4, 1.2]);
  // ======================= L05–L08: QUEM SOU EU =======================
  addLine('L05', [
    S('corredor', [it('manu', 288, 960, { expr: 'happy', talk: true })], M_(chest('manu', 288, 960), 1.5, 1.62), (t, lt) => ({ hud: CE.pop(462, 250, '12 anos', lt, 0.1, { fs: 32, x: 440 }) }), { whip: 0.1 }),
    S('corredor', [it('theo', 288, 960, { expr: 'sheepish' })], M_(chest('theo', 288, 960), 1.5, 1.62), (t, lt) => ({})),
    S('corredor', [it('manu', 150, 900, { expr: 'warm', look: [420, 780] }), it('theo', 420, 900, { flip: -1, expr: 'worry', look: [150, 780] })], W_(1.0, 1.08), (t, lt) => ({}))
  ], [1.4, 1.3, 1.5]);
  addLine('L06', [
    S('patio', (t, lt) => [{ prop: CE.f_table(288, 900, CE.U(900), 300), y: 899 }, { prop: CE.cake(288, 900 - 100 * CE.U(900), CE.U(900), 1.1), y: 901 }, it('manu', 120, 940, { expr: 'happy', look: [288, 880] }), it('bia', 470, 940, { flip: -1, expr: 'happy', look: [288, 880] }), it('leo', 210, 840, { expr: 'happy', look: [288, 880] }), it('theo', 380, 850, { flip: -1, expr: 'worry', look: [288, 880] }), { prop: CE.balloons(288, 900 - 100 * CE.U(900), CE.U(900), t, 5), y: 902 }], W_(1.0, 1.06), (t, lt) => ({ front: CE.confete(lt, 18, 5) }), { whip: 0.1 }),
    S('patio', (t, lt) => [{ prop: CE.f_table(180, 900, CE.U(900), 300), y: 899 }, it('manu', 135, 950, { expr: 'happy', talk: true, look: [220, 880] }), it('theo', 430, 900, { flip: 1, expr: 'neutral', ghost: GH(1, 0.15, 1.0, 0.2), walk: { ph: lt * 1.1, amp: 0.8 } })], M_([288, 780], 1.3, 1.4), (t, lt) => ({})),
    S('patio', [{ prop: CE.f_table(288, 1000, CE.U(1000) * 1.2, 300), y: 1001 }, { prop: CE.cake(288, 1000 - 108 * CE.U(1000) * 1.2, CE.U(1000) * 1.2, 1.1), y: 1002 }], M_([288, 800], 1.5, 1.6), (t, lt) => ({ hud: hudj(bub(288, 760, 'Cadê o Théo?', 0.2, { fs: 30 })) }))
  ], [1.4, 1.2, 1.0]);
  addLine('L07', [
    S('corredor', (t, lt) => [walkTo('theo', lt, 0, 420, 190, 3.0, 900, { expr: 'warm', look: [100 + 90 * lt, 700] })], W_(1.0, 1.07), (t, lt) => ({}), { whip: 0.1 }),
    S('corredor', [it('theo', 288, 1000, { expr: 'warm', look: [100, 700] })], C_(face('theo', 288, 1000), 2.2, 2.35), (t, lt) => ({ front: CE.spark(380, 540, 1.6, t, 0), hud: CE.pop(462, 250, 'click', lt, 0.5, { fs: 26, hold: 0.9, x: 420 }) })),
    S('patio', [it('theo', 288, 960, { expr: 'warm', look: [100, 880] })], M_(face('theo', 288, 960), 1.5, 1.65), (t, lt) => ({ front: CE.spark(380, 560, 1.4, t, 1) })),
    S('corredor', [it('manu', 150, 940, { expr: 'curious', look: [420, 700], pz: { lean: 4, headTilt: -5 } }), it('theo', 420, 900, { flip: -1, expr: 'warm', look: [250, 600] })], M_([288, 700], 1.4, 1.5), (t, lt) => ({}))
  ], [1.4, 1.1, 1.1, 1.2]);
  addLine('L08', [
    S('salaR', (t, lt) => duoSeat(null, { m: { expr: 'smile', look: [200, 840] }, t: { expr: 'neutral' } }).concat([{ prop: CE.noteSvg(214, 880 - 70 * CE.U(880), CE.U(880) * 1.3, -8, ''), y: 886 }]), M_([300, 760], 1.4, 1.5), (t, lt) => ({ hud: CE.pop(462, 250, 'dia 1', lt, 0.1, { fs: 26, hold: 1.5, x: 430 }) }), { whip: 0.1 }),
    S('salaR', [it('manu', 288, 1000, { expr: 'smile', pz: { hR: [24, -92], gR: 'mitt' } })], M_(chest('manu', 288, 1000), 1.6, 1.75), (t, lt) => ({ hud: CE.pop(462, 250, 'dia 2', lt, 0.1, { fs: 26, hold: 1.5, x: 430 }) })),
    S('salaR', [it('manu', 288, 1000, { expr: 'happy', hug: { col: '#ff9ec0', k: 0.6 } })], M_(chest('manu', 288, 1000), 1.5, 1.6), (t, lt) => ({ hud: CE.pop(462, 250, 'dia 3', lt, 0.1, { fs: 26, hold: 1.5, x: 430 }) })),
    S('salaR', [it('manu', 288, 1010, { expr: 'smile' })], C_(face('manu', 288, 1010), 1.8, 1.95), (t, lt) => ({ front: CE.notesFall(lt, 6, { x0: 150, w: 280, top: 200, h: 380, spread: 0.8 }) }))
  ], [1.3, 1.3, 1.3, 1.2]);
  // ======================= L09–L13 =======================
  addLine('L09', [
    S('salaR', (t) => duoSeat(null, { m: { expr: 'worry', look: [396, 840] }, t: { ghost: 0, expr: 'neutral' } }), M_([300, 760], 1.4, 1.5), (t, lt) => ({ hud: CE.pop(462, 250, 'dia 30', lt, 0.2, { fs: 34, hold: 2.5, x: 420 }) }), { whip: 0.1 }),
    S('salaR', [{ prop: CE.f_chairBack(288, 1000, CE.U(1000)), y: 999 }, { prop: CE.f_desk(288, 1000, CE.U(1000), {}), y: 1000 }], M_([288, 820], 1.5, 1.6), (t, lt) => ({ front: CE.spark(300, 700, 1.2, t, 0) })),
    S('salaR', [it('manu', 288, 1000, { expr: 'sad', look: [380, 800] })], C_(face('manu', 288, 1000), 1.9, 2.05), (t, lt) => ({}))
  ], [1.3, 1.1, 1.2]);
  addLine('L10', [
    S('rua', (t, lt) => [walkTo('manu', lt, 0, 480, 250, 1.8, 900, { expr: 'worry' })], W_(1.0, 1.06), (t, lt) => ({}), { whip: 0.1 }),
    S('rua', (t, lt) => [{ prop: CE.f_box(120, 640, CE.U(640) * 1.5), y: 641 }, { prop: CE.f_box(170, 640, CE.U(640) * 1.3, 80, 60), y: 641 }, it('manu', 330, 900, { expr: 'worry', look: [120, 600] })], M_([200, 560], 1.6, 1.75), (t, lt) => ({})),
    S('rua', (t, lt) => [{ prop: CE.f_box(288, 940, CE.U(940) * 1.2), y: 941 }, { prop: CE.f_box(380, 940, CE.U(940) * 1.0, 80, 60), y: 941 }, { prop: CE.f_box(200, 940, CE.U(940) * 0.9, 70, 56), y: 941 }], M_([288, 820], 1.6, 1.75), (t, lt) => ({}))
  ], [1.3, 1.5, 1.2]);
  addLine('L11', [
    S('corredor', [it('manu', 130, 900, { expr: 'worry', talk: true, look: [420, 780] }), it('dudu', 440, 900, { flip: -1, expr: 'neutral', pz: CE.G.shrug(0.5), look: [130, 780] })], M_([288, 700], 1.4, 1.5), (t, lt) => ({ hud: hudj(bub(130, 900 - 270 * u_('manu', 900), 'Viu o Théo?', 0.05, { fs: 28 })) }), { whip: 0.1 }),
    S('corredor', [it('bia', 150, 900, { expr: 'neutral', pz: CE.G.shrug(0.5), look: [300, 780] }), it('leo', 430, 900, { flip: -1, expr: 'neutral', pz: CE.G.shrug(0.5), look: [300, 780] }), it('theo', 288, 940, { ghost: 0.2, expr: 'sad', walk: { ph: 0.3, amp: 0.8 } })], M_([288, 700], 1.4, 1.5), (t, lt) => ({})),
    S('corredor', [it('manu', 288, 1010, { expr: 'sad', look: [288, 720] })], C_(face('manu', 288, 1010), 1.9, 2.05), (t, lt) => ({ hud: hudj(bub(288, 1010 - 280 * u_('manu', 1010), 'Nem eu.', 0.4, { fs: 30 })) }))
  ], [1.3, 1.3, 1.2]);
  addLine('L12', [
    S('rua', (t, lt) => [walkTo('manu', lt, 0, 100, 420, 1.8, 900, { expr: 'worry' }), road(300 + 100 * lt, 700 - 85 * lt, BUS_K(700 - 85 * lt) * (1 - 0.3 * lt / 1.2))], W_(1.0, 1.06), (t, lt) => ({}), { whip: 0.1 }),
    S('rua', (t, lt) => [road(288, 700 - 70 * lt, BUS_K(700) * (1 - 0.25 * lt))], M_([288, 640], 1.3, 1.45), (t, lt) => ({}), { noExtras: true }),
    S('rua', [it('manu', 288, 1000, { expr: 'sad', pz: { lean: 5, headDown: 5 } })], C_(face('manu', 288, 1000), 1.9, 2.0), (t, lt) => ({ front: CE.sweat(340, 560, t, 0) }))
  ], [1.3, 1.3, 1.1]);
  addLine('L13', [
    S('rua', (t) => [CE.benchP(930), { prop: CE.f_stopSign(470, 930, CE.U(930)), y: 929 }, it('manu', 288, 930, { seat: 'bench', bx: 288, expr: 'sad' })], M_([288, 800], 1.4, 1.5), (t, lt) => ({}), { whip: 0.1 }),
    S('rua', [it('manu', 288, 1000, { expr: 'sad', hug: { col: '#ff9ec0', k: 0 } })], M_(chest('manu', 288, 1000), 1.6, 1.75), (t, lt) => ({})),
    S('rua', [it('manu', 288, 1010, { expr: 'resigned', look: [288, 900], pz: { headDown: 6 } })], C_(face('manu', 288, 1010), 1.8, 1.95), (t, lt) => ({}))
  ], [1.2, 1.2, 1.2]);
  // ======================= L14–L17: A VIRADA =======================
  addLine('L14', [
    S('rua', [it('manu', 288, 1000, { expr: SHK, look: [288, 1100] })], C_(face('manu', 288, 1000), 1.7, 1.85), (t, lt) => ({ front: CE.notesFall(lt, 14, { x0: 150, w: 280, top: 160, h: 800, spread: 0.7 }) })),
    S('rua', (t, lt) => [CE.benchP(930), it('manu', 288, 930, { seat: 'bench', bx: 288, expr: SHK })], M_([288, 900], 1.5, 1.6), (t, lt) => ({ front: CE.notesFall(lt, 18, { x0: 120, w: 340, top: 500, h: 500, spread: 0.5 }) })),
    S('rua', [], M_([288, 900], 1.7, 1.85), (t, lt) => ({ front: [...Array(14)].map((_, i) => `<g>${''}</g>`).join('') + CE.notesFall(lt + 3, 24, { x0: 90, w: 400, top: 700, h: 220, spread: 0.01 }), hud: CE.pop(288, 250, (() => '30 → 1')(), lt, 0.2, { fs: 40, hold: 3, x: 288 }) }))
  ], [1.4, 1.4, 1.4]);
  const SEPIA = `<rect width="576" height="1024" fill="#c9a060" opacity=".22" style="mix-blend-mode:multiply"/><rect width="576" height="1024" fill="#ffe9b8" opacity=".08"/>`;
  addLine('L15', [
    S('salaR', (t, lt) => duoSeat(null, { m: { expr: 'smile', look: [200, 840] }, t: { expr: 'warm', look: [190, 860], pz: { hL: [-70, -74 + 8 * Math.sin(lt * 6)], gL: 'pinch' } } }).concat([{ prop: CE.noteSvg(220, 880 - 66 * CE.U(880), CE.U(880) * 1.4, -6, ''), y: 886 }]), M_([300, 780], 1.5, 1.65), (t, lt) => ({ front: SEPIA, hud: hudj(NOTE(['tchau pelo', 'recreio.'], 30, 0.25)) })),
    S('patio', (t, lt) => bench2(t, { mx: 212, tx: 368, m: { expr: 'smile', look: [300, 860] }, t: { expr: 'warm', look: [212, 860], pz: { hL: [-62, -84], gL: 'pinch' } } }), M_([288, 800], 1.5, 1.6), (t, lt) => ({ front: SEPIA, hud: hudj(NOTE(['tchau pelo', 'banco.'], 19, 0.25)) })),
    S('corredor', (t, lt) => [it('manu', 160, 920, { expr: 'happy', hfx: { buns: { k: 1.0 } }, look: [420, 760], flip: 1 }), it('theo', 430, 900, { flip: -1, expr: 'warm', look: [170, 780] })], M_([288, 700], 1.45, 1.55), (t, lt) => ({ front: SEPIA, hud: hudj(NOTE(['tchau pelos', 'coques.'], 7, 0.25)) }))
  ], [1.0, 1.0, 1.1]);
  addLine('L16', [
    S('rua', [it('manu', 288, 1010, { expr: 'realize', look: [288, 700] })], C_(face('manu', 288, 1010), 1.9, 2.05), (t, lt) => ({})),
    S('salaR', (t, lt) => duoSeat(null, { m: { expr: 'neutral', look: [396, 840] }, t: { ghost: 0.5, expr: 'warm', pz: { hR: [-30, -110], gR: 'mitt' } } }), M_([300, 760], 1.4, 1.5), (t, lt) => ({ front: CE.spark(400, 640, 1.2, t, 0), hud: CE.pop(462, 250, 'dia por dia', lt, 0.3, { fs: 24, hold: 2, x: 420 }) })),
    S('rua', [it('manu', 288, 1000, { expr: 'warm', look: [288, 700] })], M_(face('manu', 288, 1000), 1.7, 1.85), (t, lt) => ({ hud: CE.pop(462, 250, '30 tchaus', lt, 0.2, { fs: 30, hold: 2, x: 420 }) }))
  ], [1.3, 1.5, 1.2]);
  addLine('L17', [
    S('rua', [it('manu', 288, 1010, { expr: SAD, look: [288, 760] })], C_(face('manu', 288, 1010), 2.0, 2.3), (t, lt) => ({ front: CE.sweat(340, 560, t, 0) }))
  ], [1.0]);
  // ======================= L18–L21: A AÇÃO =======================
  addLine('L18', [
    S('rua', (t, lt) => [walkTo('manu', lt, 0, 300, 300, 1.0, 900, { expr: 'worry' }), road(288, 560, BUS_K(560) * 1.0, { brake: false })], W_(1.0, 1.05), (t, lt) => ({}), { whip: 0.1 }),
    S('rua', [it('manu', 288, 1000, { expr: LAUGH, talk: true, pz: CE.G.cheer(0, 0) })], M_(face('manu', 288, 1000), 1.6, 1.75), (t, lt) => ({ hud: hudj(bub(288, 1000 - 280 * u_('manu', 1000), 'TCHAU, THÉO!', 0.05, { fs: 34, col: '#c9473b' })) })),
    S('rua', (t, lt) => [road(288, 600, BUS_K(600) * 0.8, { brake: true })], M_([288, 560], 1.5, 1.7), (t, lt) => ({}))
  ], [1.0, 1.0, 0.9]);
  addLine('L19', [
    S('rua', (t, lt) => [road(288, 700, BUS_K(700), { brake: true })], M_([288, 600], 1.4, 1.55), (t, lt) => ({ front: '' }), { whip: 0.1 }),
    S('rua', (t, lt) => [road(288, 700, BUS_K(700), { brake: true, win: `<g transform="translate(0,-772)">${CE.item({ c: 'theo', x: 0, y: 700, k: 1.0, still: 1, group: 1, noShadow: 1, expr: 'warm', ghost: GH(0.3, 0.9, 1.0), pz: { hR: [46, -176 + 18 * Math.sin(t * 8)], gR: 'open' }, idle: 0 }, t)}</g>` })], M_([288, 450], 1.8, 2.0), (t, lt) => ({ front: CE.spark(300, 460, 1.2, t, 0) })),
    S('rua', (t, lt) => [road(288, 700, BUS_K(700), { brake: true, win: `<g transform="translate(0,-772)">${CE.item({ c: 'theo', x: 0, y: 700, k: 1.0, still: 1, group: 1, noShadow: 1, expr: 'happy', pz: { hR: [46, -176 + 18 * Math.sin(t * 8)], gR: 'open' }, idle: 0 }, t)}</g>` })], M_([288, 450], 2.0, 2.2), (t, lt) => ({ front: CE.spark(300, 460, 1.3, t, 1) })),
    S('rua', [it('manu', 288, 1000, { expr: 'happy', pz: CE.G.cheer(0, 0), look: [288, 600] })], M_(face('manu', 288, 1000), 1.6, 1.7), (t, lt) => ({ front: CE.heart(380, 500 - 14 * E.out(clamp(lt / 0.7)), 1.6) })),
    S('rua', (t, lt) => [road(288, 700, BUS_K(700), { brake: false, win: `<g transform="translate(0,-772)">${CE.item({ c: 'theo', x: 0, y: 700, k: 1.0, still: 1, group: 1, noShadow: 1, expr: 'happy', idle: 0 }, t)}</g>` })], M_([288, 480], 1.7, 1.5), (t, lt) => ({}))
  ], [1.3, 1.4, 1.3, 1.2, 1.1]);
  addLine('L20', [
    S('rua', (t, lt) => [road(288, 600 - 40 * lt, BUS_K(600) * (1 - 0.3 * lt)), it('manu', 150, 940, { expr: 'warm', pz: CE.G.cheer(t, 0), look: [350, 560] })], W_(1.0, 1.05), (t, lt) => ({}), { whip: 0.1 }),
    S('rua', [it('manu', 288, 1010, { expr: 'warm', look: [288, 700] })], C_(face('manu', 288, 1010), 1.9, 2.05), (t, lt) => ({ front: CE.notesFall(lt, 4, { x0: 150, w: 280, top: 200, h: 300, spread: 0.9 }) }))
  ], [1.2, 1.0]);
  addLine('L21', [
    S('rua', [it('manu', 288, 1000, { expr: 'happy', hug: { col: '#ff9ec0', k: 0 } })], M_(chest('manu', 288, 1000), 1.5, 1.7), (t, lt) => ({ hud: () => { const k = E.spring(clamp((CE.LTNOW - 0.15) / 0.35)); return `<g transform="translate(288,230) scale(${f(k)})"><text y="60" text-anchor="middle" font-family="Inter" font-weight="900" font-size="170" fill="#ffd35a" stroke="#2b1a5a" stroke-width="22" stroke-linejoin="round" paint-order="stroke">31</text></g>`; } }))
  ], [1.0]);
  const final = SH.filter(s => s.draw).sort((a, b) => a.t0 - b.t0); final.forEach((s, i) => { s.t1 = i + 1 < final.length ? final[i + 1].t0 : window.DUR + 0.05; s.draw0 = s.draw; s.draw = ((d, s) => (t, lt) => { G.__D = s.t1 - s.t0; G.__ID = s.sid; return d(t, t - s.t0); })(s.draw0, s); });
  G.STORYX = { SHOTS: final };
})(window);
