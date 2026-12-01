// sc4.js — Cidade Esquisita ep.2 "Borboletas" v4: mundo com perspectiva única, close = zoom de câmera, mobília com contato, escritório rico, lint de layout.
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
    if ((scn === 'corredor' || scn === 'patio') && cmv.z0 <= 1.3 && !o.noExtras) arr = arr.concat(CE.extras(scn, t, scn === 'patio' ? 4 : 3, G.__ID ? G.__ID.charCodeAt(1) * 7 + G.__ID.charCodeAt(2) : 3, arr));
    arr = arr.sort((a, b) => a.y - b.y);
    const bg = CE.SCN[scn](t, o.bgo ? o.bgo(t, lt) : {}); let fg = arr.map(i => i.prop ? i.prop : CE.item(i, t)).join('');
    let cm = typeof cam === 'function' ? cam(t, lt, d) : cam; { const hh = (G.__ID || 'x').split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0) >>> 0, 7); if (!cm.rot && cm.z0 >= 1.9 && hh % 3 === 0) cm = Object.assign({}, cm, { rot: hh % 2 ? 1.3 : -1.3 }); if (cm.z1 > cm.z0 && cm.z0 >= 1.3 && cm.z0 < 1.9 && hh % 4 === 1) cm = Object.assign({}, cm, { z0: cm.z1, z1: cm.z0 }); } const x = fx ? fx(t, lt, d, t0) : {};
    const svg = CE.cam2(bg + (x.back || ''), fg + (x.front || ''), lt, d, Object.assign({ ay: 450 }, cm)); CE.lint(G.__ID);
    return (o.whip ? whip(svg, lt, o.whip === true ? 0.1 : o.whip) : svg) + (CE.grade ? CE.grade(scn, t) : '') + (x.hud || ''); };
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
  const duoSeat = (t, ex = {}) => [it('manu', 190, 880, Object.assign({ seat: 'desk', nb: 1 }, ex.m)), it('theo', 396, 880, Object.assign({ seat: 'desk', flip: -1 }, ex.t))];
  // ======================= L01–L02: GANCHO — a regra explode =======================
  addLine('L01', [
    S('corredor', [it('leo', 250, 1010, { expr: X(0, [[0, Ex('neutral')]]), pz: {} })], C_(face('leo', 250, 1010), 2.5, 2.7, undefined, 3), (t, lt, d, t0) => ({ front: CE.bfs([{ x: 300, y: 790, t0: t0 + 0.25, t1: t0 + 1.1, rate: 6, col: ['azul'], vy: 80, A: 14, dir: 0.6, sc: 1.7, life: 1.4 }], t) + CE.heart(168, 560 - 20 * E.out(clamp(lt / 0.7)), 1.7 * E.spring(clamp((lt - 0.15) / 0.3))) })),
    S('corredor', (t, lt) => [it('leo', 130, 830, { expr: HEART, look: [430, 740] }), it('bia', 430, 850, { flip: -1, expr: 'smile', look: [130, 740] })].concat(corridorBack()), W_(1.0, 1.07), (t, lt, d, t0) => ({ back: CE.bfs([{ x: 150, y: 640, t0: t0, t1: t0 + 4, rate: 14, col: ['azul', 'amarela'], tx: 430, ty: 650, dur: 1.1, life: 1.4, hump: 70, A: 20, sc: 1.1 }], t) }), { whip: 0.1 }),
    S('corredor', [it('leo', 150, 900, { expr: HEART, look: [420, 780] }), it('bia', 420, 900, { flip: -1, expr: 'smile', look: [150, 780] })], M_([288, 700], 1.35, 1.5), (t, lt, d, t0) => ({ front: CE.bfs([{ x: 150, y: 700, t0: t0 + 0.05, t1: t0 + 0.7, rate: 110, col: ['azul', 'azul', 'amarela'], vy: 170, vx: 300, A: 50, sc: 1.2, life: 2.4 }], t), hud: CE.pop(462, 250, 'x3', lt, 0.2, { hold: 3 }) })),
    S('corredor', (t, lt) => [it('bia', 288, 960, { expr: X(lt, [[0, Ex('neutral')], [0.3, HEART, 0.2]]), look: [150, 800] })], C_(face('bia', 288, 960), 2.1, 2.25), steady([{ x: 150, y: 700, rate: 18, col: ['azul', 'amarela'], tx: 288, ty: 640, dur: 1.2, life: 1.5, hump: 60, A: 20, sc: 1.2 }]) )
  ], [0.9, 1.0, 1.2, 1.6]);
  addLine('L02', [
    S('corredor', [it('leo', 288, 960, { expr: HEART })], C_(face('leo', 288, 960), 1.7, 1.9, undefined, 2), (t, lt, d, t0) => ({ back: CE.bfs([{ x: 288, y: 760, t0: t0, t1: t0 + 3, rate: 20 + 40 * 1, col: ['azul', 'azul', 'amarela'], vy: 90, vx: 130, A: 40, sc: 1.4, life: 2 }], t), hud: CE.pop(462, 250, 'x' + Math.floor(10 + 60 * clamp(lt / 1.0)), lt, 0.02, { hold: 4, fs: 34 }) })),
    S('corredor', [it('leo', 288, 880, { expr: HEART }), it('x1', 70, 650, { expr: SHK, pz: GG.flinch(0, 0) }), it('x3', 510, 680, { flip: -1, expr: SHK })], W_(1.0, 1.08), (t, lt, d, t0) => ({ back: CE.bfs([{ x: 288, y: 760, t0: t0 - 1, t1: t0 + 6, rate: 70, col: ['azul', 'azul', 'amarela', 'lilas'], vy: 50, vx: 230, A: 100, sc: 1.2, life: 3 }], t), hud: CE.pop(462, 250, 'x99', lt, 0.05, { hold: 3, fs: 36 }) }), { whip: 0.1 })
  ], [1.0, 1.4]);
  // ======================= L03–L05 =======================
  addLine('L03', [
    S('corredor', [it('x3', 120, 800, { expr: HEART, look: [260, 760] }), it('x1', 270, 810, { flip: -1, expr: HEART, look: [120, 760] }), it('x4', 398, 840, { expr: 'smile', look: [520, 800] }), it('dudu', 522, 850, { flip: -1, expr: 'sheepish', look: [410, 800] })], W_(1.0, 1.06), steady([{ x: 120, y: 700, rate: 8, col: ['lilas'], tx: 270, ty: 630, dur: 1.5, life: 2, hump: 60, sc: 1.0 }, { x: 270, y: 700, rate: 8, col: ['verde'], tx: 120, ty: 630, dur: 1.5, life: 2, hump: 60, sc: 1.0 }, { x: 520, y: 720, rate: 9, col: ['azul', 'verde'], tx: 410, ty: 650, dur: 1.5, life: 2, hump: 60, sc: 1.0 }]), { whip: 0.1 }),
    S('corredor', [it('x3', 170, 940, { expr: HEART, look: [400, 820] }), it('x1', 410, 940, { flip: -1, expr: HEART, look: [170, 820] })], M_([288, 720], 1.45, 1.6), steady([{ x: 170, y: 700, rate: 8, col: ['lilas'], tx: 410, ty: 700, dur: 1.5, life: 2, hump: 70, sc: 1.2 }, { x: 410, y: 700, rate: 8, col: ['verde'], tx: 170, ty: 700, dur: 1.5, life: 2, hump: 70, sc: 1.2 }], { layer: 'back' })),
    S('corredor', [it('dudu', 170, 940, { expr: X(0, [[0, Ex('smile')]]), look: [400, 820], pz: { hR: [24, -140] } }), it('x4', 400, 950, { flip: -1, expr: 'smile', look: [170, 820] })], M_([288, 740], 1.5, 1.66), steady([{ x: 170, y: 690, rate: 9, col: ['azul', 'verde'], vy: 50, A: 40, vx: 60, sc: 1.3, life: 3 }], { layer: 'back' }))
  ], [1.1, 1.1, 1.1]);
  addLine('L04', [
    S('diretoria', [it('diretor', 288, 690, { seat: 'office', dy: 46, expr: HEART, look: [288, 560], pz: { hL: [-30, -100] } })], M_([288, 620], 1.6, 1.78), (t, lt, d, t0) => ({ back: CE.bfs([{ x: 288, y: 520, t0: t0, t1: t0 + 5, rate: 10, col: ['verde', 'amarela'], tx: -40, ty: 300, dur: 1.4, life: 1.6, hump: 50, A: 16, sc: 1.2 }], t) + CE.heart(432, 560 - 8 * Math.sin(t * 4), 1.5) }), { whip: 0.1 }),
    S('corredor', [it('x1', 60, 800, { expr: 'curious', look: [560, 700] }), it('x3', 500, 830, { flip: -1, expr: SHK })], W_(1.0, 1.05), steady([{ x: 20, y: 720, rate: 16, col: ['verde', 'amarela'], tx: 560, ty: 620, dur: 1.5, life: 1.8, hump: 30, A: 12, sc: 1.1 }], { layer: 'back' }), { whip: 0.1 }),
    S('salaB', (t, lt) => [it('profa', 200, 620, { expr: X(lt, [[0, Ex('neutral')], [1.0, Ex('curious'), 0.3]]), pz: { hR: [66, -150 + 6 * Math.sin(t * 5)], gR: 'open' }, look: [288, 760] })].concat(backRows(t)), { at: [288, 640], z0: 1.1, z1: 1.2 }, (t, lt, d, t0) => ({ back: CE.bfs([{ x: 40, y: 470, t0: t0 - 0.5, t1: t0 + 5, rate: 14, col: ['verde', 'amarela'], tx: 200, ty: 400, dur: 1.3, life: 1.6, hump: 50, A: 14, sc: 1.1 }], t) }), { whip: 0.1 }),
    S('salaB', (t, lt) => [it('profa', 288, 1000, { expr: X(lt, [[0, Ex('curious')], [0.35, SHK, 0.1]]), pz: GG.flinch(lt, 0.3), look: [288, 700] })], C_(face('profa', 288, 1000), 2.0, 2.15), (t, lt, d, t0) => ({ back: CE.bfs([{ x: 288, y: 780, t0: t0, t1: t0 + 3, rate: 30, col: ['verde', 'amarela'], vy: 60, vx: 130, A: 50, sc: 1.4, life: 2 }], t), hud: CE.pop(462, 250, '5 min', lt, 0.05, { hold: 2 }) }))
  ], [1.3, 1.0, 1.1, 1.2]);
  addLine('L05', [
    S('corredor', (t, lt) => [walkTo('bia', lt, 0, 190, 290, 2.2, 880, { expr: HEART }), walkTo('leo', lt, 0, 340, 440, 2.2, 880, { expr: HEART, flip: 1 }), it('x1', 40, 720, { expr: 'worry', flip: 1, look: [300, 800] }), it('x2', 540, 740, { flip: -1, expr: 'worry', look: [300, 800] })], W_(1.0, 1.06), steady([{ x: (ts) => 330 + ts * 0, y: 640, rate: 50, col: ['azul', 'rosa', 'amarela'], vy: 24, vx: 100, A: 40, sc: 1.15, life: 3 }], { layer: 'back' }), { whip: 0.1 }),
    S('corredor', (t, lt) => [walkTo('bia', lt, 0, 150, 230, 1.5, 960, { expr: HEART }), walkTo('leo', lt, 0, 330, 410, 1.5, 960, { expr: HEART })], M_([288, 700], 1.35, 1.5), steady([{ x: 290, y: 700, rate: 80, col: ['azul', 'rosa', 'amarela', 'lilas'], vy: 18, vx: 110, A: 70, sc: 1.4, life: 3 }], { layer: 'back' })),
    S('corredor', (t, lt) => [it('bia', 90, 880, { expr: 'smile', look: [300, 760] }), it('leo', 240, 880, { flip: -1, expr: 'smile', look: [90, 760] }), walkTo('manu', lt, 0, 620, 380, 1.4, 920, { expr: 'sheepish', flip: -1 }), walkTo('x3', lt, 0, 760, 520, 1.4, 940, { expr: 'sheepish', flip: -1 })], W_(1.0, 1.07), steady([{ x: 165, y: 640, rate: 40, col: ['azul', 'rosa'], vy: 14, vx: 70, A: 40, sc: 1.1, life: 3 }], { layer: 'back', hud: hud('licença!', 0.2, { fs: 24, x: 452, y: 250 }) }))
  ], [1.2, 1.3, 1.4]);
  // ======================= L06–L11 =======================
  addLine('L06', [
    S('corredor', [it('manu', 288, 960, { expr: 'happy', pz: { hR: [60, -160], gR: 'mitt' }, talk: true })], M_(chest('manu', 288, 960), 1.5, 1.62), bfx([{ x: 190, y: 700, rel: 0.4, dur: 1.2, rate: 8, col: ['rosa'], vy: 60, A: 14, dir: -1, sc: 1.2, life: 2 }, { x: 390, y: 700, rel: 0.4, dur: 1.2, rate: 8, col: ['rosa'], vy: 60, A: 14, dir: 1, sc: 1.2, life: 2 }], { hud: hud('12 anos', 0.1, { fs: 32, x: 440, y: 250 }) }), { whip: 0.1 }),
    S('corredor', [it('manu', 288, 900, { expr: 'sheepish', pz: { hL: [-24, -150], hR: [24, -150] } }), ...corridorBack()], W_(1.0, 1.08), bfx([{ x: 288, y: 740, rel: 0, dur: 2, rate: 40, col: ['rosa'], vy: 100, vx: 150, A: 40, sc: 1.2, life: 2.2 }])),
    S('corredor', [it('manu', 288, 1040, { expr: X(0, [[0, Ex('smile')]]) })], C_(face('manu', 288, 1040), 2.0, 2.2), bfx([{ x: 288, y: 700, rel: 0, dur: 3, rate: 22, col: ['rosa'], vy: 70, vx: 70, A: 30, sc: 1.4, life: 2.2 }]))
  ], [1.2, 1.0, 1.9]);
  addLine('L07', [
    S('corredor', [it('manu', 150, 900, { expr: X(0, [[0, Ex('curious')]]), look: [470, 700] }), it('theo', 470, 660, { flip: -1, expr: 'neutral', look: [150, 780] })], M_([300, 700], 1.2, 1.3, [300, 720]), (t, lt) => ({ front: CE.heart(260, 520 - 14 * E.out(clamp(lt / 0.8)), 1.5 * E.spring(clamp(lt / 0.4))) }), { whip: 0.1 }),
    S('sala', [...classRows(0, { e1: 'neutral' }).filter(i => i.c !== 'dudu'), it('theo', 470, 650, { seat: 'desk', expr: 'neutral', look: [200, 900], turn: 0 })], M_([440, 620], 1.5, 1.62), (t, lt) => ({ front: CE.spark(470, 520, 1.4, t, 1) + CE.spark(520, 560, 1, t, 2) }), { whip: 0.1 })
  ], [1, 1.3]);
  addLine('L08', [
    S('corredor', (t, lt) => [walkTo('theo', lt, 0, 560, 330, 1.3, 800, { expr: 'neutral', flip: -1 }), it('manu', 150, 940, { expr: 'sheepish', look: [400, 780] })], W_(1.0, 1.06), undefined, { whip: 0.1 }),
    S('corredor', [it('manu', 288, 1060, { expr: HEART, turn: -0.5 })], { at: [268, 790], z0: 2.7, z1: 2.9, dof: 3 }, bfx([{ x: 200, y: 800, rel: 0.2, dur: 0.6, rate: 3, col: ['rosa'], vy: 80, A: 16, dir: -0.6, sc: 1.8, life: 2 }], { hud: hud('x1', 0.25, { fs: 30 }) })),
    S('corredor', [it('manu', 288, 1060, { expr: HEART })], { at: [288, 790], z0: 2.3, z1: 2.4, dof: 3 }, bfx([{ x: 230, y: 640, rel: 0.1, dur: 0.7, rate: 4, col: ['rosa', 'lilas'], vy: 90, A: 20, dir: -0.5, sc: 1.6, life: 2 }, { x: 350, y: 640, rel: 0.1, dur: 0.7, rate: 4, col: ['rosa', 'lilas'], vy: 90, A: 20, dir: 0.5, sc: 1.6, life: 2 }], { hud: hud('x2', 0.3, { fs: 30 }) })),
    S('corredor', [it('manu', 288, 940, { back: true, expr: 'neutral', noShadow: false }), { prop: CE.f_bpFront(288, 940, u_('manu', 940), '#ff9ec0', 0, 0), y: 941 }], M_([288, 720], 1.6, 1.74), bfx([{ x: 288, y: 820, rel: 0.1, dur: 0.9, rate: 4, col: ['rosa'], vy: 80, A: 30, dir: 0.6, sc: 1.4, life: 2 }], { hud: hud('x3', 0.3, { fs: 30 }) }))
  ], [1.2, 1.1, 1.0, 1.3]);
  addLine('L09', [
    S('corredor', (t, lt) => [walkTo('theo', lt, 0, 480, 120, 1.7, 900, { expr: X(lt, [[0, Ex('neutral')], [0.9, { lid: 0.3, mc: 0, mw: 10 }, 0.4]]), flip: -1 }), it('manu', 130, 1000, { expr: 'curious', look: [300, 820], k: 1 })], M_([270, 760], 1.3, 1.4, [230, 760]), (t, lt) => ({ hud: CE.pop(462, 250, 'x0', lt, 0.5, { fs: 34, col: '#9fb4ff', hold: 1.2 }) }), { whip: 0.1 }),
    S('corredor', [it('manu', 288, 980, { expr: X(0, [[0, Ex('curious')], [0.5, Ex('sad'), 0.3]]), look: [420, 760] })], C_(face('manu', 288, 980), 2.0, 2.15))
  ], [1.2, 1]);
  addLine('L10', [
    S('corredor', [it('theo', 288, 1000, { expr: X(0, [[0, Ex('neutral')]]) })], { at: [288, 640], z0: 2.2, z1: 2.4, dof: 3 }, (t, lt, d, t0) => ({ front: CE.sweat(340, 560, t) + CE.sweat(238, 580, t, 0.5) }), { whip: 0.1 }),
    S('patio', [it('theo', 400, 900, { expr: { lid: 0.3, browA: 10, mc: -0.3, mw: 12 } }), it('x1', 120, 760, { expr: 'happy', walk: { ph: 0, amp: 0 } }), it('x3', 230, 800, { expr: 'smile' })], W_(1.0, 1.06), (t, lt) => ({ front: CE.sweat(420, 640, t), hud: CE.pop(462, 250, '35°C', lt, 0.1, { fs: 30, col: '#ff6a5a', hold: 1.6 }) }), { whip: 0.1 }),
    S('corredor', (t, lt) => [walkTo('theo', lt, 0, 400, 180, 1.6, 900, { back: true, flip: -1, expr: 'neutral' })], M_([288, 700], 1.5, 1.58), (t, lt) => ({ front: CE.f_bpFront(lerp(400, 180, clamp(lt / 1.6)), 900, u_('theo', 900), '#6a7a9a', 0.6, t) })),
    S('corredor', [it('theo', 288, 1040, { back: true })], { at: [288, 770], z0: 2.1, z1: 2.3, dof: 2 }, (t) => ({ front: CE.f_bpFront(288, 1040, u_('theo', 1040), '#6a7a9a', 1, t) }))
  ], [1.2, 1.3, 1.2, 1.3]);
  addLine('L11', [
    S('corredor', [it('dudu', 130, 900, { expr: 'smile', look: [430, 790], pz: { hR: [66, -150], gR: 'point' } }), it('x4', 296, 910, { expr: 'curious', look: [430, 790] }), it('theo', 470, 920, { flip: -1, expr: 'neutral', look: [200, 800] })], W_(1.0, 1.06), (t, lt) => ({ front: `<g transform="translate(250,400) scale(${f(E.spring(clamp(lt / 0.3)))})"><ellipse rx="80" ry="48" fill="#fff" stroke="${NAVY}" stroke-width="4"/><text y="13" font-family="Inter" font-weight="900" font-size="32" fill="#5aa8d8" text-anchor="middle">frio?</text></g>` }), { whip: 0.1 }),
    S('corredor', [it('dudu', 190, 960, { expr: 'happy', look: [400, 820], pz: { hL: [-50, -130], hR: [50, -130] } }), it('x3', 410, 970, { flip: -1, expr: 'happy', look: [190, 820] })], M_([300, 740], 1.45, 1.58), (t) => ({ front: CE.spark(300, 440, 1.7, t, 1, '#bfe0ff') }))
  ], [1.1, 0.9]);
  // ======================= L12–L16: sala de aula (o gatilho) =======================
  function duoSeatFn(em, et, ob = {}) { return (t, lt) => [it('manu', 190, 880, Object.assign({ seat: 'desk', nb: 1, expr: em || X(lt, [[0, Ex('sheepish')], [0.6, HEART, 0.3]]), look: [396, 780], turn: 0 }, ob.m)), it('theo', 396, 880, Object.assign({ seat: 'desk', flip: -1, expr: et || X(lt, [[0, Ex('worry')], [0.7, Ex('sheepish'), 0.3]]), look: [190, 780], turn: 0 }, ob.t))]; }
  addLine('L12', [
    S('salaB', (t, lt) => [it('profa', 200, 620, { expr: 'neutral', pz: { hR: [70, -150 + 20 * Math.sin(t * 6)], gR: 'pinch' }, look: [288, 760] }), ...backRows(t)], { at: [288, 640], z0: 1.12, z1: 1.2 }, undefined, { whip: 0.1 }),
    S('salaR', (t, lt) => [...classRows(0), it('manu', 190, 880, { seat: 'desk', nb: 1, expr: 'curious', look: [470, 900], turn: 0 }), walkTo('theo', lt, 0, 640, 410, 1.1, 880, { flip: -1, expr: 'worry' })], W_(1.0, 1.06)),
    S('salaR', duoSeatFn(), M_([290, 740], 1.4, 1.55), (t, lt) => ({ front: CE.heart(290, 540 - 18 * E.out(clamp(lt / 0.9)), 1.6 * E.spring(clamp(lt / 0.4))) }))
  ], [1.1, 1.3, 1.1]);
  addLine('L13', [
    S('salaR', [], { at: [288, 110], z0: 3.0, z1: 3.3, dof: 0 }, (t, lt) => ({ hud: CE.pop(462, 250, '2 min', lt, 0.1, { hold: 1.2 }) }), { whip: 0.1, bgo: (t, lt) => ({ clk: 140 }) }),
    S('salaR', (t, lt) => [...classRows(0).map(i => Object.assign({}, i, { pz: GG.flinch(lt, 0.05), expr: SHK })), it('manu', 190, 880, { seat: 'desk', nb: 1, expr: 'sheepish', turn: 0, look: [396, 780] }), it('theo', 396, 880, { seat: 'desk', flip: -1, expr: SHK, turn: 0, look: [190, 780] })], W_(1.0, 1.07), (t, lt, d, t0) => ({ back: CE.bfs([{ x: 190, y: 640, t0: t0, t1: t0 + 6, rate: 60, col: ['rosa', 'rosa', 'lilas'], vy: 60, vx: 220, A: 100, sc: 1.2, life: 3 }], t) }))
  ], [1.0, 1.5]);
  // L14: o DUDU grita (a frase é da turma contra a Manu); a Manu REAGE com vergonha, o Théo se assusta
  const shoutBubble = (x, y, lt) => `<g transform="translate(${x},${y}) scale(${f(E.spring(clamp(lt / 0.3)))})"><ellipse rx="190" ry="76" fill="#fffdf4" stroke="${NAVY}" stroke-width="5"/><path d="M40,66 L70,128 L90,70Z" fill="#fffdf4" stroke="${NAVY}" stroke-width="5"/><path d="M44,64 L84,68" stroke="#fffdf4" stroke-width="9"/><text x="0" y="-6" font-family="Inter" font-weight="900" font-size="36" fill="#c9473b" text-anchor="middle">A MANU GOSTA</text><text x="0" y="34" font-family="Inter" font-weight="900" font-size="36" fill="#c9473b" text-anchor="middle">DO THÉO!</text></g>`;
  const SHAME = { lid: 0.25, mc: -0.3, mw: 12, browA: 16, browY: -4, blush: 1.8, mo: 0.15, pup: 0.9 };
  addLine('L14', [
    S('salaR', (t, lt) => [it('dudu', 440, 700, { expr: X(lt, [[0, Ex('smile')], [0.15, LAUGH]]), say: ['L14'], flip: -1, look: [190, 860], turn: 0, pz: { hR: [-76, -196], gR: 'point', lean: -3 } }), it('x4', 300, 650, { seat: 'desk', expr: 'smile' }), it('x1', 160, 650, { seat: 'desk', expr: 'curious' })], M_([420, 600], 1.5, 1.66), (t, lt) => ({ front: shoutBubble(360, 380, lt) }), { whip: 0.1 }),
    S('salaR', (t, lt) => [it('manu', 288, 1000, { seat: 'desk', nb: 1, expr: X(lt, [[0, Ex('neutral')], [0.18, SHK, 0.1], [0.6, SHAME, 0.35]]), pz: { headDown: 2 + 4 * clamp(lt), lean: lt > 0.2 ? -2 : 0 }, turn: 0 })], C_([288, 770], 2.0, 2.15)),
    S('salaR', duoSeatFn(X(0, [[0, Ex('neutral')], [0.2, SHAME, 0.3]]), X(0, [[0, Ex('neutral')], [0.2, SHK, 0.1]]), { m: { pz: { headDown: 5 } } }), M_([290, 720], 1.35, 1.45))
  ], [1.0, 0.9, 0.9]);
  addLine('L15', [
    S('salaR', (t, lt) => [it('x1', 160, 650, { seat: 'desk', expr: LAUGH, pz: GG.laugh(t) }), it('x4', 300, 650, { seat: 'desk', expr: LAUGH, pz: GG.laugh(t + 1) }), it('dudu', 440, 650, { seat: 'desk', expr: LAUGH, pz: GG.laugh(t + 2) }), it('manu', 190, 900, { seat: 'desk', nb: 1, expr: SHAME, pz: { headDown: 6 }, turn: 0 }), it('theo', 396, 900, { seat: 'desk', flip: -1, expr: 'neutral', pz: { headDown: 3 }, turn: 0 })], W_(1.0, 1.07)),
    S('salaR', [it('manu', 288, 1000, { seat: 'desk', nb: 1, expr: { lid: 0.3, mc: 0.1, mw: 10, blush: 1.8, browA: 16 }, pz: { hL: [-6, -130], hR: [6, -130], headDown: 7 }, turn: 0 })], C_([288, 770], 2.1, 2.25)),
    S('salaR', (t, lt) => [it('theo', 288, 1000, { seat: 'desk', flip: -1, expr: X(lt, [[0, Ex('neutral')], [0.6, { lid: 0.2, mc: 0.3, mw: 12, blush: 1.6, browA: 10, tint: 1, tintK: 1 }, 0.4]]), turn: 0 })], C_([288, 770], 2.1, 2.25), (t) => ({ front: CE.sweat(330, 640, t) })),
    S('salaR', [it('theo', 288, 1000, { seat: 'desk', flip: -1, expr: { lid: 0.2, mc: 0.3, mw: 12, blush: 1.4 }, turn: 0 })], M_([288, 740], 1.5, 1.6), (t, lt) => ({ hud: CE.pop(462, 250, 'x0', lt, 0.3, { fs: 34, col: '#9fb4ff', hold: 1.5 }) }))
  ], [1.4, 1.0, 1.1, 1.2]);
  addLine('L16', [
    S('salaR', [it('manu', 288, 1000, { seat: 'desk', nb: 1, expr: X(0, [[0, Ex('neutral')], [0.5, { browA: 16, browY: -3, mc: -0.85, mw: 11, lid: 0.28 }, 0.4]]), turn: 0 })], C_([288, 770], 2.1, 2.25)),
    S('salaR', (t, lt) => [it('manu', 190, 900, { seat: 'desk', nb: 1, expr: Ex('sad'), turn: 0 }), it('theo', 396, 900, { seat: 'desk', flip: -1, expr: 'neutral', turn: 0 })], M_([290, 700], 1.3, 1.2), (t, lt) => { const u = clamp(lt / 1.1), p = [lerp(300, 262, u) + Math.sin(u * 9) * 18 * (1 - u), lerp(300, 770, E.in(u))]; return { front: CE.bf(p[0], p[1], 1.3, lt, 3, 'rosa', { rate: 4, rot: Math.sin(u * 9) * 24, glow: false }) }; })
  ], [1.1, 1.2]);
  // ======================= L17–L20: três tentativas =======================
  addLine('L17', [
    S('corredor', [it('manu', 288, 940, { expr: 'sheepish' }), { prop: CE.f_coats(288, 940, u_('manu', 940), 1), y: 941 }], M_([288, 720], 1.5, 1.6), (t, lt) => ({ hud: CE.pop(462, 250, 'x1', lt, 0.4, { fs: 30 }) }), { whip: 0.1 }),
    S('corredor', [it('manu', 288, 940, { expr: 'worry' }), { prop: CE.f_coats(288, 940, u_('manu', 940), 2), y: 941 }], M_([288, 720], 1.5, 1.6), (t, lt) => ({ hud: CE.pop(462, 250, 'x2', lt, 0.1, { fs: 30 }) })),
    S('corredor', [it('manu', 288, 940, { expr: 'resigned' }), { prop: CE.f_coats(288, 940, u_('manu', 940), 3), y: 941 }], M_([288, 720], 1.5, 1.6), steady([{ x: 288, y: 800, rate: 26, col: ['rosa'], vy: 30, A: 90, vx: 140, sc: 1.2, life: 3 }], { layer: 'back', hud: hud('x3', 0.05, { fs: 30 }) }))
  ], [1, 1.1, 1.5]);
  addLine('L18', [
    S('patio', [it('manu', 288, 1010, { expr: X(0, [[0, Ex('worry')], [0.7, { pup: 1.1, lid: 0.1, mc: 0.1, mw: 8, mo: 0, browA: 14, browY: -8, blush: 1.2, puff: 1.0 }, 0.5]]), pz: { lean: -2 } })], M_(chest('manu', 288, 1010), 1.5, 1.6), undefined, { whip: 0.1 }),
    S('patio', (t, lt) => [it('manu', 288, 1060, { expr: { pup: 1.1, mc: 0.1, mw: 8, mo: 0, blush: 1.2, puff: 1.0 + 0.3 * clamp(lt), tint: 2, tintK: clamp(lt / 1.1), lid: 0.2 + 0.4 * clamp(lt / 1.1) } })], C_(face('manu', 288, 1060), 2.0, 2.15), (t, lt) => ({ hud: CE.pop(462, 250, Math.min(30, Math.floor(lt * 21)) + ' s', lt, 0.02, { fs: 34, hold: 5, col: '#ffd36a' }) })),
    S('patio', (t, lt) => [it('manu', 288, 960, { expr: X(lt, [[0, { puff: 1.3, tint: 2, tintK: 1, pup: 1 }], [0.1, { pup: 0.5, mo: 0.9, mw: 26, mround: 0.9, browY: -12 }, 0.1]]), pz: { lean: -4 } })], M_(chest('manu', 288, 960), 1.4, 1.55), (t, lt, d, t0) => ({ front: CE.bfs([{ x: 288, y: 780, t0: t0, t1: t0 + 0.3, rate: 160, col: ['rosa', 'rosa', 'lilas', 'amarela'], vy: 170, vx: 290, A: 50, sc: 1.5, life: 2.6 }], t) })),
    S('patio', [it('manu', 288, 900, { expr: X(0, [[0, SHK], [0.6, Ex('sheepish'), 0.3]]) }), it('x1', 70, 640, { expr: 'curious', look: [288, 800] }), it('x2', 510, 650, { flip: -1, expr: 'curious', look: [288, 800] })], W_(1.0, 1.07), steady([{ x: 288, y: 740, rate: 60, col: ['rosa', 'rosa', 'lilas'], vy: 70, vx: 170, A: 80, sc: 1.2, life: 3.4 }], { layer: 'back' }))
  ], [1.1, 1.3, 1.0, 1.4]);
  const bay = (t, op = {}) => ({ prop: CE.f_stallDoor(288, op.occ, op.xray, op.open || 0), y: 581 });
  const stalls = (t, op = {}) => [bay(t, op), { prop: CE.f_stallDoor(186, false, false, 0), y: 581 }, { prop: CE.f_stallDoor(390, false, false, 0), y: 581 }];
  addLine('L19', [
    S('banheiro', (t, lt) => [walkTo('manu', lt, 0, 30, 250, 1.1, 700, { expr: X(lt, [[0, Ex('worry')], [1.0, Ex('sad'), 0.3]]) })].concat(stalls(t, { open: clamp(lt / 0.8) })), { at: [288, 560], z0: 1.15, z1: 1.3, to: [260, 580] }, undefined, { whip: 0.1 }),
    S('banheiro', (t, lt) => [it('manu', 288, 576, { seat: 'toilet0', pose: 'sit2', expr: X(lt, [[0, Ex('worry')], [0.9, Ex('sad'), 0.4]]), pz: { headDown: 3, hL: [-30, -60], hR: [30, -60] }, noShadow: true })].concat(stalls(t, { xray: true, occ: true })), { at: [288, 480], z0: 1.9, z1: 2.1 }, steady([{ x: 288, y: 520, rate: 10, col: ['rosa'], vy: 26, A: 34, vx: 60, sc: 0.9, life: 3 }], { layer: 'back' }), { whip: 0.1 }),
    S('banheiro', (t, lt) => [walkTo('theo', lt, 0, 10, 190, 1.0, 760, { expr: { browA: 12, browY: -6, mc: -0.2, mw: 12 } })].concat(stalls(t, { occ: true })), { at: [288, 600], z0: 1.2, z1: 1.28, to: [250, 640] }, undefined, { whip: 0.1 }),
    S('banheiro', (t, lt) => [it('theo', 215, 720, { expr: X(lt, [[0, { browA: 12, browY: -6, mc: -0.2, mw: 12 }], [0.3, { browA: 12, mc: 0.1, mw: 14, mo: 0.4 }, 0.1]]), say: ['L19'], look: [288, 560], pz: { hR: [64, -150 + 6 * Math.sin(t * 18)], gR: 'fist' } }), it('manu', 288, 576, { pose: 'sit2', expr: X(lt, [[0, Ex('worry')], [0.8, Ex('sad'), 0.3]]), noShadow: true, pz: { headDown: 3, hL: [-30, -60], hR: [30, -60] } })].concat(stalls(t, { xray: true, occ: true })), { at: [250, 500], z0: 1.55, z1: 1.7, to: [270, 520] })
  ], [1.0, 1.3, 1.1, 1.3]);
  addLine('L20', [
    S('banheiro', (t, lt) => [it('theo', 288, 940, { expr: { browA: 14, browY: -7, mc: -0.35, mw: 12, mo: 0.15, blush: 1.2 }, jit: 1.4, jf: 46 })], C_(face('theo', 288, 940), 2.2, 2.4), (t) => ({ front: CE.sweat(340, 700, t) }))
  ], [1]);
  // ======================= L21–L22: recreio =======================
  addLine('L21', [
    S('patio', (t, lt) => [it('x1', 90, 700, { expr: 'happy', pz: GG.cheer(t) }), it('dudu', 190, 740, { expr: LAUGH, pz: GG.laugh(t) }), it('x4', 450, 720, { flip: -1, expr: 'happy' }), it('bia', 270, 880, { expr: HEART, look: [400, 800] }), it('leo', 400, 880, { flip: -1, expr: HEART, look: [270, 800] })], W_(1.0, 1.06), steady([{ x: 335, y: 660, rate: 8, col: ['rosa', 'azul'], vy: 30, A: 30, sc: 1.1, life: 3 }], { layer: 'back' }), { whip: 0.1 }),
    S('patio', (t, lt) => [walkTo('manu', lt, 0, 560, 360, 1.5, 940, { expr: X(lt, [[0, Ex('worry')], [0.9, Ex('resigned'), 0.5]]), flip: -1 })], M_([400, 740], 1.4, 1.5, [330, 740]))
  ], [1, 1]);
  const benchItems = (t, ex = {}, y = 960) => [CE.benchP(y), it('manu', 205, y, Object.assign({ seat: 'bench', bx: 288, expr: 'sad' }, ex.m)), ex.theo ? it('theo', 375, y, Object.assign({ seat: 'bench', bx: 288, flip: -1, expr: 'worry' }, ex.theo)) : null];
  addLine('L22', [
    S('patio', (t) => benchItems(t, {}, 880).concat([it('x1', 70, 640, { expr: 'happy' }), it('dudu', 500, 650, { flip: -1, expr: LAUGH })]), W_(1.0, 1.08), steady([{ x: 288, y: 720, rate: 34, col: ['rosa', 'lilas'], vy: 20, vx: 110, A: 70, sc: 1.2, life: 3.6 }], { layer: 'back' })),
    S('patio', (t) => benchItems(t), M_([288, 760], 1.6, 1.72), steady([{ x: 220, y: 700, rate: 26, col: ['rosa', 'lilas'], vy: 20, vx: 80, A: 50, sc: 1.3, life: 3.2 }], { layer: 'back' })),
    S('patio', [it('manu', 288, 1050, { expr: X(0, [[0, Ex('sad')], [0.8, Ex('resigned'), 0.5]]) })], C_(face('manu', 288, 1050), 2.0, 2.15)),
    S('patio', (t) => benchItems(t, { m: { expr: X(0, [[0, Ex('resigned')], [0.9, Ex('warm'), 0.5]]) } }), M_([288, 760], 1.5, 1.65), (t, lt, d, t0) => ({ back: CE.bfs([{ x: 220, y: 720, t0: -3, t1: 400, rate: 34, col: ['rosa'], vy: 18, vx: 90, A: 60, sc: 1.2, life: 3.4 }], t), front: CE.spark(150, 640, 1.4, t, 1) + CE.spark(330, 600, 1.2, t, 2) }))
  ], [1.3, 1.1, 1.2, 1.4]);
  // ======================= L23–L28: a virada (banco único, mochila abraçada no tronco, zíper de verdade) =======================
  const PK = { k: 0.4 };
  addLine('L23', [
    S('patio', (t, lt) => { const w = CE.walkX(lt, 0, 640, 385, 1.5, u_('theo', 960)); return [CE.benchP(960), it('manu', 205, 960, { seat: 'bench', expr: 'sad', look: [560, 800] }), lt < 1.5 ? it('theo', w.x, 960, { flip: -1, walk: w.walk, expr: 'worry', hug: PK }) : it('theo', 385, 960, TH({ expr: 'worry', hug: PK }))]; }, W_(1.0, 1.06), undefined, { whip: 0.1 }),
    S('patio', (t) => [CE.benchP(1000), it('manu', 190, 1000, { seat: 'bench', expr: 'curious', look: [380, 840] }), it('theo', 375, 1000, TH({ expr: { lid: 0.2, mc: 0.1, mw: 11, browA: 10, blush: 1.2 }, hug: PK }))], M_([290, 790], 1.6, 1.75, [300, 780])),
    S('patio', [CE.benchP(1130), it('theo', 288, 1130, TH({ expr: { lid: 0.2, mc: 0.1, mw: 11, browA: 10, blush: 1.4 }, hug: PK }))], { at: [288, 800], z0: 2.2, z1: 2.5, dof: 3 }),
    S('patio', (t) => benchItems(t, { m: { expr: X(0, [[0, Ex('curious')], [0.6, Ex('sheepish'), 0.3]]), look: [375, 840] }, theo: { expr: 'worry', look: [205, 840], hug: PK } }), M_([290, 760], 1.5, 1.62))
  ], [1.3, 1.1, 1.1, 1.1]);
  addLine('L24', [
    S('patio', (t) => [CE.benchP(1130), it('theo', 288, 1130, TH({ expr: { lid: 0.2, mc: 0.1, mw: 11, browA: 10, blush: 1.6 }, hug: PK, jit: 1.6, jf: 44 }))], { at: [288, 690], z0: 3.1, z1: 3.4, dof: 3, ins: true }, undefined, { whip: 0.1 }),
    S('patio', (t) => [CE.benchP(1050), it('theo', 288, 1050, TH({ expr: { lid: 0.2, mc: 0.1, mw: 11, browA: 10, blush: 1.6 }, hug: { k: 1 }, jit: 2.2, jf: 40 }))], { at: [288, 880], z0: 2.7, z1: 2.9, dof: 3, ins: true }),
    S('patio', [CE.benchP(1130), it('theo', 288, 1130, TH({ expr: X(0, [[0, { lid: 0.2, blush: 1.4, mc: 0.1, mw: 11 }], [0.8, { lid: 0.3, blush: 2.0, mc: -0.1, mw: 11, browA: 12, tint: 1, tintK: 0.9 }, 0.6]]), hug: { k: 1 } }))], { at: [288, 780], z0: 2.2, z1: 2.4, dof: 3 }, (t) => ({ front: CE.sweat(220, 640, t) + CE.sweat(360, 650, t, 0.4) + CE.sweat(300, 580, t, 0.7) })),
    S('patio', [CE.benchP(1130), it('theo', 288, 1130, TH({ expr: { lid: 0.7, lidB: 0.3, mc: 0, mw: 7, mo: 0, blush: 2.0, browA: 14, browY: -3, nose: 0.6, puff: 1.15, tint: 2, tintK: 0.9 }, hug: { k: 1 } }))], { at: [288, 780], z0: 2.4, z1: 2.55, dof: 3 }),
    S('patio', (t) => benchItems(t, { m: { expr: X(0, [[0, Ex('curious')], [0.6, Ex('worry'), 0.3]]), look: [375, 840] }, theo: { expr: { lid: 0.3, blush: 1.8, mc: -0.1, mw: 11, tint: 1, tintK: 1 }, look: [205, 840], hug: { k: 1 }, jit: 1.2 } }), M_([288, 760], 1.7, 1.8))
  ], [1.0, 1.0, 1.1, 1.0, 1.0]);
  addLine('L25', [
    S('patio', [it('manu', 288, 1130, { expr: X(0, [[0, Ex('curious')], [0.4, { pup: 0.6, browY: -12, browA: 3, mo: 0.4, mw: 10, lid: 0 }, 0.12]]) })], { at: [288, 780], z0: 2.1, z1: 2.4, dof: 3 }, undefined, { whip: 0.1 }),
    S('patio', [CE.benchP(1010), it('theo', 288, 1010, TH({ expr: { lid: 0.2, blush: 1.4, mc: 0.1, mw: 11 }, hug: { k: 1 }, jit: 1 }))], M_([288, 800], 1.6, 1.7), (t, lt) => ({ front: CE.sweat(330, 700, t), hud: CE.pop(462, 250, '35°C', lt, 0.02, { fs: 32, col: '#ff6a5a', hold: 1.4 }) })),
    S('patio', (t) => benchItems(t, { m: { expr: X(0, [[0, Ex('curious')], [0.6, Ex('happy'), 0.3]]), look: [375, 840] }, theo: { expr: { lid: 0.2, blush: 1.4, mc: 0.1, mw: 11 }, look: [205, 840], hug: { k: 1 } } }), M_([288, 760], 1.5, 1.62), (t, lt) => ({ front: CE.heart(290, 520 - 12 * E.out(clamp(lt / 0.8)), 1.5 * E.spring(clamp(lt / 0.4))) })),
    S('patio', (t) => [CE.benchP(1050), it('theo', 288, 1050, TH({ expr: 'neutral', hug: { k: 1 }, jit: 2 }))], { at: [288, 900], z0: 2.5, z1: 2.7, dof: 3, ins: true })
  ], [1.0, 0.9, 1.1, 0.6]);
  addLine('L26', [
    S('patio', [it('manu', 288, 1130, { expr: X(0, [[0, Ex('worry')], [0.6, { pup: 1, mc: 0.1, mw: 18, mo: 0.9, mround: 0.7, browY: -4 }, 0.5]]) })], { at: [288, 780], z0: 2.1, z1: 2.3, dof: 3 }),
    S('patio', (t, lt) => benchItems(t, { m: { expr: X(0, [[0, Ex('warm')], [0.3, Ex('smile')]]), say: ['L26'], look: [375, 840], pz: { hR: [86, -118 + 4 * Math.sin(t * 6)], gR: 'mitt' } }, theo: { expr: { lid: 0.3, blush: 1.4, mc: 0.1, mw: 11 }, look: [205, 840], hug: { k: 1 }, jit: 1 } }), M_([288, 760], 1.55, 1.68), undefined, { whip: 0.1 })
  ], [1.2, 1.1]);
  addLine('L27', [
    S('patio', [CE.benchP(1130), it('theo', 288, 1130, TH({ expr: X(0, [[0, { lid: 0.2, blush: 1.4, mc: 0.1, mw: 11 }], [0.6, { lid: 0.95, blush: 1.4, mc: 0.1, mw: 11, browA: 8 }, 0.3]]), pz: { hL: [-30, -100], hR: [30, -100] } }))], { at: [288, 780], z0: 2.2, z1: 2.4, dof: 3 }),
    S('patio', (t, lt) => [CE.benchP(1130), it('theo', 288, 1130, TH({ expr: { lid: 0.95, blush: 1.4, mc: 0.1, mw: 11 }, tx: zipSlit(E.io(clamp(lt / 0.9))), pz: { hL: [-26, -100], hR: [26, -100] } }))], { at: [288, 840], z0: 2.9, z1: 3.0, dof: 3, ins: true })
  ], [1.1, 1.1]);
  const fan = (x, y, cols, rate, o = {}) => [{ x: x - 30, y, col: cols, rate, dir: -1, vx: o.vx || 150, vy: o.vy || 100, A: 30, sc: o.sc || 1.3, life: o.life || 3 }, { x: x + 30, y, col: cols, rate, dir: 1, vx: o.vx || 150, vy: o.vy || 100, A: 30, sc: o.sc || 1.3, life: o.life || 3 }];
  addLine('L28', [
    S('patio', (t, lt) => [CE.benchP(1010), it('theo', 375, 1010, TH({ expr: X(lt, [[0, { lid: 0.95, blush: 1.4 }], [0.2, { arc: 1, mc: 1.1, mw: 18, mo: 0.6, blush: 1.4 }, 0.2]]), tx: zipSlit(1) })), it('manu', 190, 1010, { seat: 'bench', expr: SHK, look: [375, 800] })], M_([288, 800], 1.5, 1.5), (t, lt, d, t0) => ({ front: CE.bfs(fan(375, 800, ['azul', 'azul', 'amarela'], 70).map(e => Object.assign(e, { t0: t0, t1: t0 + 0.5 })), t) }), { whip: 0.1 }),
    S('patio', (t) => [CE.benchP(1010), it('manu', 190, 1010, { seat: 'bench', expr: SHK, look: [375, 740] }), it('theo', 375, 1010, TH({ expr: 'happy', look: [205, 740], tx: zipSlit(1) }))], M_([288, 780], 1.5, 1.38), (t, lt, d, t0) => ({ back: CE.bfs([{ x: 375, y: 700, t0: -3, t1: 400, rate: 60, col: ['azul', 'azul', 'amarela'], vy: 90, vx: 190, A: 80, sc: 1.2, life: 4 }], t) })),
    S('patio', (t, lt) => [CE.benchP(880), it('manu', 205, 880, { seat: 'bench', expr: SHK, pz: GG.cheer(t) }), it('theo', 375, 880, TH({ expr: 'happy', tx: zipSlit(1) })), it('x1', 70, 640, { expr: 'happy', pz: GG.cheer(t) }), it('dudu', 190, 650, { expr: LAUGH, pz: GG.cheer(t + 1) }), it('x4', 410, 650, { flip: -1, expr: 'happy', pz: GG.cheer(t + 2) }), it('x3', 510, 640, { flip: -1, expr: LAUGH, pz: GG.cheer(t + 3) })], W_(1.0, 1.08), (t, lt) => ({ back: CE.confete(lt, 40) + CE.bfs([{ x: 288, y: 640, t0: -3, t1: 400, rate: 90, col: ['azul', 'azul', 'rosa', 'amarela'], vy: 60, vx: 240, A: 110, sc: 1.2, life: 4 }], t) }))
  ], [0.9, 1.0, 1.1]);
  addLine('L29', [
    S('patio', [it('manu', 288, 1020, { expr: 'happy', pose: 'stand' })], M_(chest('manu', 288, 1020), 1.5, 1.6), steady([{ x: 288, y: 800, rate: 60, col: ['rosa', 'rosa', 'lilas'], vy: 50, vx: 170, A: 90, sc: 1.3, life: 4 }], { layer: 'back' }), { whip: 0.1 }),
    S('patio', [it('theo', 288, 1020, { expr: 'happy', pz: { hL: [-30, -150], hR: [30, -150] } })], M_(chest('theo', 288, 1020), 1.5, 1.6), steady([{ x: 288, y: 800, rate: 60, col: ['azul', 'azul', 'amarela'], vy: 50, vx: 170, A: 90, sc: 1.3, life: 4 }], { layer: 'back' })),
    S('patio', [it('manu', 130, 940, { expr: 'happy', look: [440, 800] }), it('theo', 450, 940, { flip: -1, expr: 'happy', look: [130, 800] })], W_(1.0, 1.07), steady([{ x: 150, y: 740, rate: 24, col: ['rosa'], tx: 440, ty: 600, dur: 2.0, life: 2.6, hump: 120, sc: 1.3 }, { x: 440, y: 740, rate: 24, col: ['azul'], tx: 150, ty: 600, dur: 2.0, life: 2.6, hump: 120, sc: 1.3 }], { layer: 'back' })),
    S('patio', [it('manu', 200, 980, { expr: 'happy', look: [400, 800] }), it('theo', 400, 980, { flip: -1, expr: 'happy', look: [200, 800] })], M_([288, 740], 1.2, 1.3), (t) => ({ front: CE.bfs([{ x: 200, y: 780, t0: -3, t1: 400, rate: 40, col: ['rosa', 'azul'], tx: 288, ty: 480, dur: 1.6, life: 3, hump: 100, A: 40, sc: 1.3 }, { x: 400, y: 780, t0: -3, t1: 400, rate: 40, col: ['azul', 'rosa'], tx: 288, ty: 480, dur: 1.6, life: 3, hump: 100, A: 40, sc: 1.3 }], t) + [...Array(12)].map((_, i) => CE.spark(120 + (i * 47) % 380, 380 + (i * 61) % 360, 1.3, t, i)).join('') }))
  ], [1.0, 1.0, 1.1, 1.2]);
  addLine('L30', [
    S('patio', (t) => [it('diretor', 70, 860, { expr: HEART }), it('profa', 195, 880, { expr: HEART }), it('bia', 385, 880, { flip: -1, expr: HEART }), it('leo', 510, 860, { flip: -1, expr: HEART }), it('x1', 60, 650, { expr: 'happy' }), it('dudu', 300, 640, { expr: 'smile' })], W_(1.0, 1.06), (t, lt) => ({ back: CE.confete(lt, 30, 8) + CE.bfs([{ x: 150, y: 700, t0: -3, t1: 400, rate: 22, col: ['verde', 'amarela'], vy: 40, vx: 100, A: 70, sc: 1.2, life: 3.5 }, { x: 450, y: 700, t0: -3, t1: 400, rate: 22, col: ['azul', 'rosa'], vy: 40, vx: 100, A: 70, sc: 1.2, life: 3.5 }], t) }), { whip: 0.1 }),
    S('patio', [it('manu', 288, 1010, { expr: 'smile' })], M_(chest('manu', 288, 1010), 1.5, 1.62), steady([{ x: 288, y: 780, rate: 40, col: ['rosa', 'azul', 'lilas', 'amarela'], vy: 40, vx: 140, A: 90, sc: 1.3, life: 4 }], { layer: 'back' }))
  ], [1.2, 1.4]);
  addLine('L31', [
    S('patio', (t, lt) => [it('theo', 288, 1010, { expr: X(lt, [[0, { lid: 0.7, mc: 0.1, mw: 16, mo: 0.6 }], [1.0, Ex('smile'), 0.5]]) })], M_(chest('theo', 288, 1010), 1.5, 1.62), steady([{ x: 288, y: 780, rate: 30, col: ['azul', 'rosa'], vy: 40, vx: 120, A: 80, sc: 1.2, life: 3.6 }], { layer: 'back', hud: hud('2 anos', 0.5, { fs: 32, hold: 5 }) })),
    S('patio', (t) => benchItems(t, { m: { expr: 'happy', look: [360, 800] }, theo: { expr: 'happy', look: [220, 800] } }), { at: [288, 750], z0: 1.5, z1: 1.0 }, (t, lt) => ({ back: CE.bfs([{ x: 288, y: 780, t0: -3, t1: 400, rate: 30, col: ['azul', 'rosa'], vy: 40, vx: 120, A: 80, sc: 1.2, life: 3.6 }], t), hud: lt > 0.8 ? `<g opacity="${f(clamp((lt - 0.8) / 0.6))}"><rect x="76" y="118" width="424" height="112" rx="30" fill="#1f2a44" opacity=".8"/><text x="288" y="170" font-family="Inter" font-weight="900" font-size="44" fill="#fffaf0" stroke="${NAVY}" stroke-width="9" paint-order="stroke" text-anchor="middle">CIDADE ESQUISITA</text><text x="288" y="214" font-family="Inter" font-weight="800" font-size="28" fill="#ffc93c" stroke="${NAVY}" stroke-width="7" paint-order="stroke" text-anchor="middle">Regra nº 2</text></g>` : '' }))
  ], [1.0, 1.1]);
  const final = SH.filter(s => s.draw).sort((a, b) => a.t0 - b.t0); final.forEach((s, i) => { s.t1 = i + 1 < final.length ? final[i + 1].t0 : window.DUR + 0.05; s.draw0 = s.draw; s.draw = ((d, s) => (t, lt) => { G.__D = s.t1 - s.t0; G.__ID = s.sid; return d(t, t - s.t0); })(s.draw0, s); });
  G.STORYX = { SHOTS: final };
})(window);
