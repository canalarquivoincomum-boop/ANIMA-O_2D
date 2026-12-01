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
  const S = (scn, items, cam, fx, o = {}) => (t, lt) => { const d = G.__D, t0 = t - lt; CE.REG = [];
    const arr = (typeof items === 'function' ? items(t, lt, d) : items).filter(Boolean).sort((a, b) => a.y - b.y);
    const bg = CE.SCN[scn](t, o.bgo ? o.bgo(t, lt) : {}); let fg = arr.map(i => i.prop ? i.prop : CE.item(i, t)).join('');
    const cm = typeof cam === 'function' ? cam(t, lt, d) : cam; const x = fx ? fx(t, lt, d, t0) : {};
    const svg = CE.cam2(bg + (x.back || ''), fg + (x.front || ''), lt, d, Object.assign({ ay: 450 }, cm)); CE.lint(G.__ID);
    return (o.whip ? whip(svg, lt, o.whip === true ? 0.1 : o.whip) : svg) + (x.hud || ''); };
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
  const classRows = (t, ex = {}) => [it('x1', 118, 660, { seat: 'desk', expr: ex.e1 || 'neutral' }), it('x4', 298, 660, { seat: 'desk', expr: ex.e4 || 'smile' }), it('dudu', 478, 660, { seat: 'desk', flip: -1, expr: ex.ed || 'neutral' }), it('x3', 20, 760, { seat: 'desk', expr: ex.e3 || 'smile' }), it('x2', 293, 760, { seat: 'desk', flip: -1, expr: ex.e2 || 'neutral' })];
  const duoSeat = (t, ex = {}) => [it('manu', 190, 880, Object.assign({ seat: 'desk', nb: 1 }, ex.m)), it('theo', 396, 880, Object.assign({ seat: 'desk', flip: -1 }, ex.t))];
  // ======================= L01–L02: GANCHO — a regra explode =======================
  addLine('L01', [
    S('corredor', [it('leo', 250, 1010, { expr: X(0, [[0, Ex('neutral')]]), pz: {} })], C_(face('leo', 250, 1010), 2.5, 2.7, undefined, 3), (t, lt, d, t0) => ({ front: CE.bfs([{ x: 300, y: 790, t0: t0 + 0.25, t1: t0 + 1.1, rate: 6, col: ['azul'], vy: 80, A: 14, dir: 0.6, sc: 1.7, life: 1.4 }], t) + CE.heart(168, 560 - 20 * E.out(clamp(lt / 0.7)), 1.7 * E.spring(clamp((lt - 0.15) / 0.3))) })),
    S('corredor', (t, lt) => [it('leo', 130, 830, { expr: HEART, look: [430, 740] }), it('bia', 430, 850, { flip: -1, expr: 'smile', look: [130, 740] })].concat(corridorBack()), W_(1.0, 1.07), (t, lt, d, t0) => ({ back: CE.bfs([{ x: 150, y: 640, t0: t0, t1: t0 + 4, rate: 14, col: ['azul', 'amarela'], tx: 430, ty: 650, dur: 1.1, life: 1.4, hump: 70, A: 20, sc: 1.1 }], t) }), { whip: 0.1 }),
    S('corredor', [it('leo', 150, 900, { expr: HEART, look: [420, 780] }), it('bia', 420, 900, { flip: -1, expr: 'smile', look: [150, 780] })], M_([288, 700], 1.35, 1.5), (t, lt, d, t0) => ({ front: CE.bfs([{ x: 150, y: 700, t0: t0 + 0.05, t1: t0 + 0.7, rate: 110, col: ['azul', 'azul', 'amarela'], vy: 170, vx: 300, A: 50, sc: 1.2, life: 2.4 }], t) + `<circle cx="150" cy="700" r="${f(30 + 480 * E.out(clamp((lt - 0.05) / 0.5)))}" fill="none" stroke="#fff" stroke-width="${f(12 * (1 - clamp((lt - 0.05) / 0.5)))}" opacity="${f(1 - clamp((lt - 0.05) / 0.5))}"/>`, hud: CE.pop(462, 250, 'x3', lt, 0.2, { hold: 3 }) })),
    S('corredor', (t, lt) => [it('bia', 288, 960, { expr: X(lt, [[0, Ex('neutral')], [0.3, HEART, 0.2]]), look: [150, 800] })], C_(face('bia', 288, 960), 2.1, 2.25), steady([{ x: 150, y: 700, rate: 18, col: ['azul', 'amarela'], tx: 288, ty: 640, dur: 1.2, life: 1.5, hump: 60, A: 20, sc: 1.2 }]) )
  ], [0.9, 1.0, 1.2, 1.6]);
  addLine('L02', [
    S('corredor', [it('leo', 288, 960, { expr: HEART })], C_(face('leo', 288, 960), 1.7, 1.9, undefined, 2), (t, lt, d, t0) => ({ back: CE.bfs([{ x: 288, y: 760, t0: t0, t1: t0 + 3, rate: 20 + 40 * 1, col: ['azul', 'azul', 'amarela'], vy: 90, vx: 130, A: 40, sc: 1.4, life: 2 }], t), hud: CE.pop(462, 250, 'x' + Math.floor(10 + 60 * clamp(lt / 1.0)), lt, 0.02, { hold: 4, fs: 34 }) })),
    S('corredor', [it('leo', 288, 880, { expr: HEART }), it('x1', 70, 650, { expr: SHK, pz: GG.flinch(0, 0) }), it('x3', 510, 680, { flip: -1, expr: SHK })], W_(1.0, 1.08), (t, lt, d, t0) => ({ back: CE.bfs([{ x: 288, y: 760, t0: t0 - 1, t1: t0 + 6, rate: 70, col: ['azul', 'azul', 'amarela', 'lilas'], vy: 50, vx: 230, A: 100, sc: 1.2, life: 3 }], t), hud: CE.pop(462, 250, 'x99', lt, 0.05, { hold: 3, fs: 36 }) }), { whip: 0.1 })
  ], [1.0, 1.4]);
  // ======================= L03–L05 =======================
  addLine('L03', [
    S('corredor', [it('x3', 120, 800, { expr: HEART, look: [260, 760] }), it('x1', 270, 810, { flip: -1, expr: HEART, look: [120, 760] }), it('x4', 410, 840, { expr: 'smile', look: [520, 800] }), it('dudu', 520, 850, { flip: -1, expr: 'sheepish', look: [410, 800] })], W_(1.0, 1.06), steady([{ x: 120, y: 700, rate: 8, col: ['lilas'], tx: 270, ty: 630, dur: 1.5, life: 2, hump: 60, sc: 1.0 }, { x: 270, y: 700, rate: 8, col: ['verde'], tx: 120, ty: 630, dur: 1.5, life: 2, hump: 60, sc: 1.0 }, { x: 520, y: 720, rate: 9, col: ['azul', 'verde'], tx: 410, ty: 650, dur: 1.5, life: 2, hump: 60, sc: 1.0 }]), { whip: 0.1 }),
    S('corredor', [it('x3', 170, 940, { expr: HEART, look: [400, 820] }), it('x1', 410, 940, { flip: -1, expr: HEART, look: [170, 820] })], M_([288, 720], 1.45, 1.6), steady([{ x: 170, y: 700, rate: 8, col: ['lilas'], tx: 410, ty: 700, dur: 1.5, life: 2, hump: 70, sc: 1.2 }, { x: 410, y: 700, rate: 8, col: ['verde'], tx: 170, ty: 700, dur: 1.5, life: 2, hump: 70, sc: 1.2 }], { layer: 'back' })),
    S('corredor', [it('dudu', 170, 940, { expr: X(0, [[0, Ex('smile')]]), look: [400, 820], pz: { hR: [24, -140] } }), it('x4', 400, 950, { flip: -1, expr: 'smile', look: [170, 820] })], M_([288, 740], 1.5, 1.66), steady([{ x: 170, y: 690, rate: 9, col: ['azul', 'verde'], vy: 50, A: 40, vx: 60, sc: 1.3, life: 3 }], { layer: 'back' }))
  ], [1.1, 1.1, 1.1]);
  addLine('L04', [
    S('diretoria', [it('diretor', 288, 690, { seat: 'office', dy: 46, expr: HEART, look: [288, 560], pz: { hL: [-30, -100] } })], W_(1.0, 1.07), (t, lt, d, t0) => ({ front: CE.bfs([{ x: 288, y: 520, t0: t0, t1: t0 + 5, rate: 10, col: ['verde', 'amarela'], tx: -40, ty: 360, dur: 1.4, life: 1.6, hump: 50, A: 16, sc: 1.2 }], t) + CE.heart(432, 560 - 8 * Math.sin(t * 4), 1.5) }), { whip: 0.1 }),
    S('corredor', [it('x1', 60, 800, { expr: 'curious', look: [560, 700] }), it('x3', 500, 830, { flip: -1, expr: SHK })], W_(1.0, 1.05), steady([{ x: 20, y: 720, rate: 16, col: ['verde', 'amarela'], tx: 560, ty: 620, dur: 1.5, life: 1.8, hump: 30, A: 12, sc: 1.1 }], { layer: 'back' }), { whip: 0.1 }),
    S('sala', [it('profa', 388, 600, { expr: X(0, [[0, Ex('neutral')]]), look: [560, 760] }), ...classRows(0)], M_([288, 560], 1.12, 1.22), steady([{ x: -20, y: 330, rate: 12, col: ['verde', 'amarela'], tx: 388, ty: 400, dur: 1.2, life: 1.5, hump: 40, A: 14, sc: 1.2 }], { layer: 'back' }), { whip: 0.1 }),
    S('sala', (t, lt) => [it('profa', 288, 900, { expr: X(lt, [[0, Ex('curious')], [0.5, SHK, 0.1]]), pz: GG.flinch(lt, 0.4), look: [288, 700] })], C_(face('profa', 288, 900), 2.0, 2.15), (t, lt, d, t0) => ({ front: CE.bfs([{ x: 288, y: 780, t0: t0, t1: t0 + 3, rate: 30, col: ['verde', 'amarela'], vy: 60, vx: 130, A: 50, sc: 1.4, life: 2 }], t), hud: CE.pop(462, 250, '5 min', lt, 0.05, { hold: 2 }) }))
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
    S('corredor', [it('manu', 150, 900, { expr: X(0, [[0, Ex('curious')]]), look: [470, 700] }), it('theo', 470, 660, { flip: -1, expr: 'neutral', look: [150, 780] })], M_([288, 700], 1.25, 1.35, [330, 720]), (t, lt) => ({ front: CE.heart(260, 520 - 14 * E.out(clamp(lt / 0.8)), 1.5 * E.spring(clamp(lt / 0.4))) }), { whip: 0.1 }),
    S('sala', [...classRows(0, { e1: 'neutral' }).filter(i => i.c !== 'dudu'), it('theo', 478, 660, { seat: 'desk', flip: -1, expr: 'neutral', look: [200, 900] })], M_([440, 620], 1.5, 1.62), (t, lt) => ({ front: CE.spark(470, 520, 1.4, t, 1) + CE.spark(520, 560, 1, t, 2) }), { whip: 0.1 })
  ], [1, 1.3]);
  addLine('L08', [
    S('corredor', (t, lt) => [walkTo('theo', lt, 0, 560, 330, 1.3, 800, { expr: 'neutral', flip: -1 }), it('manu', 150, 940, { expr: 'sheepish', look: [400, 780] })], W_(1.0, 1.06), undefined, { whip: 0.1 }),
    S('corredor', [it('manu', 288, 1060, { expr: HEART, turn: -0.5 })], { at: [212, 790], z0: 3.2, z1: 3.4, dof: 3 }, bfx([{ x: 200, y: 800, rel: 0.2, dur: 0.6, rate: 3, col: ['rosa'], vy: 80, A: 16, dir: -0.6, sc: 1.8, life: 2 }], { hud: hud('x1', 0.25, { fs: 30 }) })),
    S('corredor', [it('manu', 288, 1060, { expr: HEART })], { at: [288, 790], z0: 2.3, z1: 2.4, dof: 3 }, bfx([{ x: 230, y: 640, rel: 0.1, dur: 0.7, rate: 4, col: ['rosa', 'lilas'], vy: 90, A: 20, dir: -0.5, sc: 1.6, life: 2 }, { x: 350, y: 640, rel: 0.1, dur: 0.7, rate: 4, col: ['rosa', 'lilas'], vy: 90, A: 20, dir: 0.5, sc: 1.6, life: 2 }], { hud: hud('x2', 0.3, { fs: 30 }) })),
    S('corredor', [it('manu', 288, 940, { back: true, expr: 'neutral', noShadow: false }), { prop: CE.f_bpFront(288, 940, u_('manu', 940), '#ff9ec0', 0, 0), y: 941 }], M_([288, 720], 1.6, 1.74), bfx([{ x: 288, y: 820, rel: 0.1, dur: 0.9, rate: 4, col: ['rosa'], vy: 80, A: 30, dir: 0.6, sc: 1.4, life: 2 }], { hud: hud('x3', 0.3, { fs: 30 }) }))
  ], [1.2, 1.1, 1.0, 1.3]);
  addLine('L09', [
    S('corredor', (t, lt) => [walkTo('theo', lt, 0, 480, 120, 1.7, 900, { expr: X(lt, [[0, Ex('neutral')], [0.9, { lid: 0.3, mc: 0, mw: 10 }, 0.4]]), flip: -1 }), it('manu', 40, 1040, { expr: 'curious', look: [300, 820], k: 1 })], M_([300, 760], 1.35, 1.45, [220, 760]), (t, lt) => ({ hud: CE.pop(462, 250, 'x0', lt, 0.5, { fs: 34, col: '#9fb4ff', hold: 1.2 }) }), { whip: 0.1 }),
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
  addLine('L12', [
    S('sala', [it('profa', 388, 600, { expr: 'neutral', look: [450, 760], pz: { hR: [70, -150], gR: 'pinch' } }), ...classRows(0)], M_([288, 560], 1.1, 1.2), (t, lt) => ({ front: [['#ff7fb0', 150], ['#5aa8ff', 430]].map(([c, x], i) => `<g transform="translate(${x},${f(470 - 8 * Math.abs(Math.sin(lt * 4 + i)))}) rotate(${i ? 6 : -6})"><rect x="-28" y="-14" width="56" height="28" fill="#fffdf4" stroke="${NAVY}" stroke-width="3"/><rect x="-28" y="-14" width="56" height="8" fill="${c}"/></g>`).join('') }), { whip: 0.1 }),
    S('sala', (t, lt) => [...classRows(0).slice(0, 3), it('x3', 20, 760, { seat: 'desk', expr: 'smile' }), it('x2', 293, 760, { seat: 'desk', flip: -1, expr: 'neutral' }), it('manu', 190, 880, { seat: 'desk', nb: 1, expr: 'curious', look: [470, 900] }), walkTo('theo', lt, 0, 640, 410, 1.1, 880, { flip: -1, expr: 'worry' })], W_(1.0, 1.06)),
    S('sala', duoSeatFn(), M_([290, 740], 1.4, 1.55), (t, lt) => ({ front: CE.heart(290, 540 - 18 * E.out(clamp(lt / 0.9)), 1.6 * E.spring(clamp(lt / 0.4))) }))
  ], [1.1, 1.3, 1.1]);
  function duoSeatFn(em, et) { return (t, lt) => [it('manu', 190, 880, { seat: 'desk', nb: 1, expr: em || X(lt, [[0, Ex('sheepish')], [0.6, HEART, 0.3]]), look: [396, 780] }), it('theo', 396, 880, { seat: 'desk', flip: -1, expr: et || X(lt, [[0, Ex('worry')], [0.7, Ex('sheepish'), 0.3]]), look: [190, 780] })]; }
  addLine('L13', [
    S('sala', [], { at: [288, 180], z0: 3.0, z1: 3.3, dof: 0 }, (t, lt) => ({ hud: CE.pop(462, 250, '2 min', lt, 0.1, { hold: 1.2 }) }), { whip: 0.1, bgo: (t, lt) => ({ clk: 140 }) }),
    S('sala', (t, lt) => [...classRows(0).map(i => Object.assign({}, i, { pz: GG.flinch(lt, 0.05), expr: SHK })), it('manu', 190, 880, { seat: 'desk', nb: 1, expr: 'sheepish' }), it('theo', 396, 880, { seat: 'desk', flip: -1, expr: SHK })], W_(1.0, 1.07), (t, lt, d, t0) => ({ front: CE.bfs([{ x: 190, y: 700, t0: t0, t1: t0 + 6, rate: 80, col: ['rosa', 'rosa', 'lilas'], vy: 60, vx: 220, A: 100, sc: 1.2, life: 3 }], t) + `<circle cx="190" cy="700" r="${f(30 + 600 * E.out(clamp(lt / 0.5)))}" fill="none" stroke="#fff" stroke-width="${f(10 * (1 - clamp(lt / 0.5)))}" opacity="${f(1 - clamp(lt / 0.5))}"/>` }))
  ], [1.0, 1.5]);
  addLine('L14', [
    S('sala', (t, lt) => [it('dudu', 478, 700, { expr: X(lt, [[0, Ex('smile')], [0.2, LAUGH]]), say: ['L14'], pz: { hR: [-66, -190], gR: 'point', lean: -3 }, flip: -1, look: [200, 860] }), it('x4', 298, 660, { seat: 'desk', expr: 'smile' }), it('x1', 118, 660, { seat: 'desk', expr: 'smile' })], M_([420, 640], 1.5, 1.65), undefined, { whip: 0.1 }),
    S('sala', duoSeatFn(X(0, [[0, Ex('happy')], [0.4, SHK, 0.1]]), Ex('neutral')), M_([290, 700], 1.35, 1.45), (t, lt) => ({ hud: `<g transform="translate(288,250) scale(${f(E.spring(clamp(lt / 0.3)))})"><ellipse rx="210" ry="84" fill="#fffdf4" stroke="${NAVY}" stroke-width="5"/><path d="M-60,76 L-86,134 L-20,84Z" fill="#fffdf4" stroke="${NAVY}" stroke-width="5"/><path d="M-62,74 L-30,82" stroke="#fffdf4" stroke-width="8"/><text x="0" y="-6" font-family="Inter" font-weight="900" font-size="36" fill="#c9473b" text-anchor="middle">A MANU GOSTA</text><text x="0" y="36" font-family="Inter" font-weight="900" font-size="36" fill="#c9473b" text-anchor="middle">DO THÉO!</text></g>` }))
  ], [1.2, 1.3]);
  addLine('L15', [
    S('sala', (t, lt) => [it('x1', 118, 660, { seat: 'desk', expr: LAUGH, pz: GG.laugh(t) }), it('x4', 298, 660, { seat: 'desk', expr: LAUGH, pz: GG.laugh(t + 1) }), it('dudu', 478, 660, { seat: 'desk', flip: -1, expr: LAUGH, pz: GG.laugh(t + 2) }), it('x3', 20, 760, { seat: 'desk', expr: LAUGH, pz: GG.laugh(t + 3) }), it('x2', 293, 760, { seat: 'desk', flip: -1, expr: LAUGH, pz: GG.laugh(t + 4) }), it('manu', 190, 900, { seat: 'desk', nb: 1, expr: { lid: 0.3, mc: 0.5, mw: 14, blush: 1.4 }, pz: { headDown: 5 } }), it('theo', 396, 900, { seat: 'desk', flip: -1, expr: 'neutral', pz: { headDown: 4 } })], W_(1.0, 1.07)),
    S('sala', [it('manu', 288, 980, { seat: 'desk', expr: { lid: 0.3, mc: 0.5, mw: 14, blush: 1.4 }, pz: { headDown: 6 } })], C_([288, 760], 2.1, 2.25)),
    S('sala', (t, lt) => [it('theo', 288, 980, { seat: 'desk', flip: -1, expr: X(lt, [[0, Ex('neutral')], [0.6, { lid: 0.2, mc: 0.3, mw: 12, blush: 1.6, browA: 10, tint: 1, tintK: 1 }, 0.4]]) })], C_([288, 760], 2.1, 2.25), (t) => ({ front: CE.sweat(330, 640, t) })),
    S('sala', [it('theo', 288, 980, { seat: 'desk', flip: -1, expr: { lid: 0.2, mc: 0.3, mw: 12, blush: 1.4 } })], M_([288, 740], 1.5, 1.6), (t, lt) => ({ front: CE.sparkRow ? '' : '', hud: CE.pop(462, 250, 'x0', lt, 0.3, { fs: 34, col: '#9fb4ff', hold: 1.5 }) }))
  ], [1.4, 1.0, 1.1, 1.2]);
  addLine('L16', [
    S('sala', [it('manu', 288, 980, { seat: 'desk', expr: X(0, [[0, Ex('neutral')]]) })], C_([288, 760], 2.1, 2.25)),
    S('sala', (t, lt) => { const u = clamp(lt / 1.1); return [it('manu', 190, 900, { seat: 'desk', nb: 1, expr: Ex('sad') }), it('theo', 396, 900, { seat: 'desk', flip: -1, expr: 'neutral' })]; }, M_([290, 700], 1.3, 1.2), (t, lt) => { const u = clamp(lt / 1.1), p = [lerp(300, 262, u) + Math.sin(u * 9) * 18 * (1 - u), lerp(300, 770, E.in(u))]; return { front: CE.bf(p[0], p[1], 1.3, lt, 3, 'rosa', { rate: 4, rot: Math.sin(u * 9) * 24, glow: false }) }; })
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
    S('patio', (t, lt) => [it('manu', 288, 960, { expr: X(lt, [[0, { puff: 1.3, tint: 2, tintK: 1, pup: 1 }], [0.1, { pup: 0.5, mo: 0.9, mw: 26, mround: 0.9, browY: -12 }, 0.1]]), pz: { lean: -4 } })], M_(chest('manu', 288, 960), 1.4, 1.55), (t, lt, d, t0) => ({ front: CE.bfs([{ x: 288, y: 780, t0: t0, t1: t0 + 0.3, rate: 160, col: ['rosa', 'rosa', 'lilas', 'amarela'], vy: 170, vx: 290, A: 50, sc: 1.5, life: 2.6 }], t) + `<circle cx="288" cy="780" r="${f(30 + 560 * E.out(clamp(lt / 0.5)))}" fill="none" stroke="#fff" stroke-width="${f(12 * (1 - clamp(lt / 0.5)))}" opacity="${f(1 - clamp(lt / 0.5))}"/>` })),
    S('patio', [it('manu', 288, 900, { expr: X(0, [[0, SHK], [0.6, Ex('sheepish'), 0.3]]) }), it('x1', 70, 640, { expr: 'curious', look: [288, 800] }), it('x2', 510, 650, { flip: -1, expr: 'curious', look: [288, 800] })], W_(1.0, 1.07), steady([{ x: 288, y: 740, rate: 60, col: ['rosa', 'rosa', 'lilas'], vy: 70, vx: 170, A: 80, sc: 1.2, life: 3.4 }], { layer: 'back' }))
  ], [1.1, 1.3, 1.0, 1.4]);
  addLine('L19', [
    S('banheiro', (t, lt) => [walkTo('manu', lt, 0, 40, 288, 1.1, 780, { expr: 'worry' })], W_(1.0, 1.06), undefined, { whip: 0.1 }),
    S('boxeInt', [it('manu', 288, 900, { seat: 'toilet', expr: 'worry', pz: { headDown: 3 } })], M_([288, 740], 1.6, 1.72), steady([{ x: 288, y: 720, rate: 12, col: ['rosa'], vy: 30, A: 50, vx: 80, sc: 1.2, life: 3.2 }], { layer: 'back' }), { whip: 0.1 }),
    S('banheiro', (t, lt) => [walkTo('theo', lt, 0, 20, 140, 1.0, 860, { expr: { browA: 12, browY: -6, mc: -0.2, mw: 12 } })], W_(1.0, 1.06), (t, lt, d, t0) => ({ front: CE.bfs([{ x: 288, y: 520, t0: t0, t1: t0 + 3, rate: 8, col: ['rosa'], vx: 100, vy: 0, A: 12, g: 0, sc: 1.1, life: 2, dir: 1 }], t) }), { bgo: () => ({ occ: 1, feet: 1 }), whip: 0.1 }),
    S('banheiro', [it('theo', 170, 900, { expr: X(0, [[0, { browA: 12, browY: -6, mc: -0.2, mw: 12 }], [0.3, { browA: 12, mc: 0.1, mw: 14, mo: 0.4 }, 0.1]]), say: ['L19'], look: [340, 640], pz: { hR: [70, -170], gR: 'mitt' } })], M_([250, 700], 1.4, 1.5), undefined, { bgo: () => ({ occ: 1, feet: 1 }) })
  ], [1.0, 1.4, 1.1, 1.1]);
  addLine('L20', [
    S('banheiro', [it('theo', 288, 1060, { expr: { browA: 14, browY: -7, mc: -0.35, mw: 12, mo: 0.15, blush: 1.2 } })], C_(face('theo', 288, 1060), 2.2, 2.35), (t) => ({ front: CE.sweat(340, 760, t) }))
  ], [1]);
  // ======================= L21–L22: recreio =======================
  addLine('L21', [
    S('patio', (t, lt) => [it('x1', 90, 700, { expr: 'happy', pz: GG.cheer(t) }), it('dudu', 190, 740, { expr: LAUGH, pz: GG.laugh(t) }), it('x4', 450, 720, { flip: -1, expr: 'happy' }), it('bia', 270, 880, { expr: HEART, look: [400, 800] }), it('leo', 400, 880, { flip: -1, expr: HEART, look: [270, 800] })], W_(1.0, 1.06), steady([{ x: 335, y: 660, rate: 8, col: ['rosa', 'azul'], vy: 30, A: 30, sc: 1.1, life: 3 }], { layer: 'back' }), { whip: 0.1 }),
    S('patio', (t, lt) => [walkTo('manu', lt, 0, 560, 360, 1.5, 940, { expr: X(lt, [[0, Ex('worry')], [0.9, Ex('resigned'), 0.5]]), flip: -1 })], M_([400, 740], 1.4, 1.5, [330, 740]))
  ], [1, 1]);
  const benchItems = (t, ex = {}, y = 960) => [it('manu', 205, y, Object.assign({ seat: 'bench', bx: 288, expr: 'sad' }, ex.m)), ex.theo ? it('theo', 375, y, Object.assign({ seat: 'bench', bx: 288, flip: -1, expr: 'worry' }, ex.theo)) : null];
  addLine('L22', [
    S('patio', (t) => benchItems(t, {}, 880).concat([it('x1', 70, 640, { expr: 'happy' }), it('dudu', 500, 650, { flip: -1, expr: LAUGH })]), W_(1.0, 1.08), steady([{ x: 288, y: 720, rate: 34, col: ['rosa', 'lilas'], vy: 20, vx: 110, A: 70, sc: 1.2, life: 3.6 }], { layer: 'back' })),
    S('patio', (t) => benchItems(t), M_([288, 760], 1.6, 1.72), steady([{ x: 220, y: 700, rate: 26, col: ['rosa', 'lilas'], vy: 20, vx: 80, A: 50, sc: 1.3, life: 3.2 }], { layer: 'back' })),
    S('patio', [it('manu', 288, 1050, { expr: X(0, [[0, Ex('sad')], [0.8, Ex('resigned'), 0.5]]) })], C_(face('manu', 288, 1050), 2.0, 2.15)),
    S('patio', (t) => benchItems(t, { m: { expr: X(0, [[0, Ex('resigned')], [0.9, Ex('warm'), 0.5]]) } }), M_([288, 760], 1.5, 1.65), (t, lt, d, t0) => ({ back: CE.bfs([{ x: 220, y: 720, t0: -3, t1: 400, rate: 34, col: ['rosa'], vy: 18, vx: 90, A: 60, sc: 1.2, life: 3.4 }], t), front: CE.spark(150, 640, 1.4, t, 1) + CE.spark(330, 600, 1.2, t, 2) }))
  ], [1.3, 1.1, 1.2, 1.4]);
  // ======================= L23–L25: a virada =======================
  const bpHug = (x, y, u, col, k, t) => ({ prop: CE.f_bpFront(x, y, u, col, k, t, { h: 70, sc: 0.95 }), y: y + 1 });
  addLine('L23', [
    S('patio', (t, lt) => { const w = CE.walkX(lt, 0, 640, 380, 1.5, u_('theo', 960)); return [it('manu', 200, 960, { seat: 'bench', bx: 288, expr: 'sad', look: [560, 800] }), lt < 1.5 ? it('theo', w.x, 960, { flip: -1, walk: w.walk, expr: 'worry', pz: { hL: [20, -110], hR: [30, -100] } }) : it('theo', 360, 960, { seat: 'bench', bx: 288, flip: -1, expr: 'worry', pz: { hL: [20, -90], hR: [30, -90] } })]; }, W_(1.0, 1.06), undefined, { whip: 0.1 }),
    S('patio', (t) => [it('theo', 288, 960, { seat: 'bench', bx: 288, flip: -1, expr: { lid: 0.2, mc: 0.1, mw: 11, browA: 10, blush: 1.2 }, pz: { hL: [20, -90], hR: [-20, -90], gL: 'fist', gR: 'fist' } }), bpHug(288, 960, u_('theo', 960), '#6a7a9a', 0.5, t)], M_(chest('theo', 288, 960), 1.7, 1.82)),
    S('patio', [it('theo', 288, 1130, { expr: { lid: 0.2, mc: 0.1, mw: 11, browA: 10, blush: 1.4 } })], { at: [288, 780], z0: 2.1, z1: 2.4, dof: 3 }),
    S('patio', (t) => benchItems(t, { m: { expr: X(0, [[0, Ex('curious')], [0.6, Ex('sheepish'), 0.3]]), look: [360, 800] }, theo: { expr: 'worry', look: [220, 800] } }), M_([288, 760], 1.5, 1.62))
  ], [1.3, 1.1, 1.1, 1.1]);
  const zipClose = (t, lt, shake, open) => { const sh = Math.sin(t * 38) * shake, zy = 330 + 380 * open; return `<g transform="translate(${f(sh)},0)"><rect x="110" y="200" width="356" height="700" rx="36" fill="#6f8a5a" stroke="${NAVY}" stroke-width="7"/><path d="M122,250 Q288,230 454,250 M122,420 Q288,400 454,420 M122,590 Q288,570 454,590 M122,760 Q288,740 454,760" stroke="#566e46" stroke-width="6" fill="none" opacity=".7"/><rect x="${f(288 - 5)}" y="200" width="10" height="${f(zy - 200)}" fill="#2a3a20"/>${[...Array(Math.max(0, 18 - Math.floor((zy - 230) / 38)))].map((_, i) => `<path d="M270,${230 + (Math.floor((zy - 230) / 38) + i + 2) * 38} h36" stroke="#e8e8f0" stroke-width="6" stroke-linecap="round"/>`).join('')}<rect x="266" y="${f(zy)}" width="44" height="64" rx="10" fill="#e8c85a" stroke="${NAVY}" stroke-width="5"/><circle cx="288" cy="${f(zy + 32)}" r="8" fill="#b8962a" stroke="${NAVY}" stroke-width="3"/></g>`; };
  const insertBg = (inner) => (t, lt) => `<defs><linearGradient id="ib" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd2ee"/><stop offset="1" stop-color="#f7ecd2"/></linearGradient></defs><rect width="576" height="1024" fill="url(#ib)"/>` + inner(t, lt);
  addLine('L24', [
    (t, lt) => insertBg((tt, l) => zipClose(tt, l, lt > 0.2 ? 2.4 : 0.6, 0))(t, lt),
    S('patio', (t) => [it('theo', 288, 1010, { seat: 'bench', bx: 288, flip: -1, expr: { lid: 0.2, mc: 0.1, mw: 11, browA: 10, blush: 1.6 }, pz: { hL: [20, -90], hR: [-20, -90], gL: 'fist', gR: 'fist' } }), bpHug(288, 1010, u_('theo', 1010), '#6a7a9a', 1, t)], { at: [288, 800], z0: 2.2, z1: 2.3, dof: 3 }),
    S('patio', [it('theo', 288, 1130, { expr: X(0, [[0, { lid: 0.2, blush: 1.4, mc: 0.1, mw: 11 }], [0.8, { lid: 0.3, blush: 2.0, mc: -0.1, mw: 11, browA: 12, tint: 1, tintK: 0.8 }, 0.6]]) })], { at: [288, 780], z0: 2.2, z1: 2.4, dof: 3 }, (t) => ({ front: CE.sweat(210, 560, t) + CE.sweat(370, 580, t, 0.4) + CE.sweat(300, 500, t, 0.7) })),
    S('patio', [it('theo', 288, 1130, { expr: { lid: 0.7, lidB: 0.3, mc: 0, mw: 7, mo: 0, blush: 2.0, browA: 14, browY: -3, nose: 0.6, puff: 1.15, tint: 2, tintK: 0.7 } })], { at: [288, 780], z0: 2.4, z1: 2.5, dof: 3 }),
    S('patio', (t) => benchItems(t, { m: { expr: X(0, [[0, Ex('curious')], [0.6, Ex('worry'), 0.3]]), look: [360, 800] }, theo: { expr: { lid: 0.3, blush: 1.8, mc: -0.1, mw: 11, tint: 1, tintK: 1 }, look: [220, 800] } }), M_([288, 760], 1.7, 1.8))
  ], [1.0, 1.0, 1.1, 1.0, 1.0]);
  addLine('L25', [
    S('patio', [it('manu', 288, 1130, { expr: X(0, [[0, Ex('curious')], [0.4, { pup: 0.6, browY: -12, browA: 3, mo: 0.4, mw: 10, lid: 0 }, 0.12]]) })], { at: [288, 780], z0: 2.1, z1: 2.4, dof: 3 }, undefined, { whip: 0.1 }),
    S('patio', [it('theo', 288, 1010, { seat: 'bench', bx: 288, flip: -1, expr: { lid: 0.2, blush: 1.4, mc: 0.1, mw: 11 } }), bpHug(288, 1010, u_('theo', 1010), '#6a7a9a', 1, 1)], M_([288, 800], 1.6, 1.7), (t, lt) => ({ hud: CE.pop(462, 250, '35°C', lt, 0.02, { fs: 32, col: '#ff6a5a', hold: 1.4 }) })),
    S('patio', (t) => benchItems(t, { m: { expr: X(0, [[0, Ex('curious')], [0.6, Ex('happy'), 0.3]]), look: [360, 800] }, theo: { expr: { lid: 0.2, blush: 1.4, mc: 0.1, mw: 11 }, look: [220, 800] } }), M_([288, 760], 1.5, 1.62), (t, lt) => ({ front: CE.heart(290, 520 - 12 * E.out(clamp(lt / 0.8)), 1.5 * E.spring(clamp(lt / 0.4))) })),
    S('patio', (t) => [it('theo', 288, 1010, { seat: 'bench', bx: 288, flip: -1, expr: 'neutral', pz: { hL: [20, -90], hR: [-20, -90] } }), bpHug(288, 1010, u_('theo', 1010), '#6a7a9a', 1, t)], { at: [288, 700], z0: 2.3, z1: 2.45, dof: 3 })
  ], [1.0, 0.9, 1.1, 0.6]);
  // ======================= L26–L31 =======================
  addLine('L26', [
    S('patio', [it('manu', 288, 1130, { expr: X(0, [[0, Ex('worry')], [0.6, { pup: 1, mc: 0.1, mw: 18, mo: 0.9, mround: 0.7, browY: -4 }, 0.5]]) })], { at: [288, 780], z0: 2.1, z1: 2.3, dof: 3 }),
    S('patio', (t) => benchItems(t, { m: { expr: X(0, [[0, Ex('warm')], [0.3, Ex('smile')]]), say: ['L26'], look: [360, 800], pz: { hR: [64, -126], gR: 'mitt' } }, theo: { expr: { lid: 0.3, blush: 1.4, mc: 0.1, mw: 11 }, look: [220, 800] } }), M_([288, 760], 1.55, 1.68), undefined, { whip: 0.1 })
  ], [1.2, 1.1]);
  addLine('L27', [
    S('patio', [it('theo', 288, 1130, { expr: X(0, [[0, { lid: 0.2, blush: 1.4, mc: 0.1, mw: 11 }], [0.6, { lid: 0.95, blush: 1.4, mc: 0.1, mw: 11, browA: 8 }, 0.3]]) })], { at: [288, 780], z0: 2.2, z1: 2.4, dof: 3 }),
    (t, lt) => insertBg((tt, l) => zipClose(tt, l, 0, E.io(clamp(lt / 0.9))))(t, lt)
  ], [1.1, 1.1]);
  const blueBurst = (op = {}) => (t, lt, d, t0) => ({ front: CE.bfs([{ x: 360, y: 760, t0: t0, t1: t0 + 0.4, rate: 170, col: ['azul', 'azul', 'amarela'], vy: 170, vx: 290, A: 60, sc: 1.5, life: 3.0 }], t) + `<circle cx="360" cy="760" r="${f(30 + 620 * E.out(clamp(lt / 0.5)))}" fill="none" stroke="#fff" stroke-width="${f(12 * (1 - clamp(lt / 0.5)))}" opacity="${f(1 - clamp(lt / 0.5))}"/>` });
  addLine('L28', [
    S('patio', (t) => benchItems(t, { m: { expr: SHK, look: [360, 800] }, theo: { expr: X(0, [[0, { lid: 0.95, blush: 1.4 }], [0.2, { arc: 1, mc: 1.1, mw: 18, mo: 0.6, blush: 1.4 }, 0.2]]) } }), M_([288, 800], 1.45, 1.5), blueBurst(), { whip: 0.1 }),
    S('patio', (t) => benchItems(t, { m: { expr: SHK, look: [360, 700] }, theo: { expr: 'happy', look: [220, 700] } }), M_([288, 760], 1.5, 1.35), steady([{ x: 360, y: 720, rate: 70, col: ['azul', 'azul', 'amarela'], vy: 60, vx: 200, A: 90, sc: 1.3, life: 4 }], { layer: 'back' })),
    S('patio', (t, lt) => benchItems(t, { m: { expr: SHK, pz: GG.cheer(t) }, theo: { expr: 'happy' } }, 880).concat([it('x1', 70, 640, { expr: 'happy', pz: GG.cheer(t) }), it('dudu', 190, 650, { expr: LAUGH, pz: GG.cheer(t + 1) }), it('x4', 410, 650, { flip: -1, expr: 'happy', pz: GG.cheer(t + 2) }), it('x3', 510, 640, { flip: -1, expr: LAUGH, pz: GG.cheer(t + 3) })]), W_(1.0, 1.08), (t, lt) => ({ back: CE.confete(lt, 40) + CE.bfs([{ x: 288, y: 700, t0: -3, t1: 400, rate: 90, col: ['azul', 'azul', 'rosa', 'amarela'], vy: 40, vx: 240, A: 110, sc: 1.2, life: 4 }], t) }))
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
