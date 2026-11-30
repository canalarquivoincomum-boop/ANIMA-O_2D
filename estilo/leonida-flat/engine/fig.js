// fig.js — figura humana ADULTA para o estilo silhueta (corpo próprio, 7,5 cabeças, ombros, pernas longas).
// Reaproveita as poses do rig antigo (alvos de mão/pé) remapeadas para as proporções adultas. Fills em cinza: o filtro "sil" converte em quase-preto com leve separação de planos.
(function (G) {
  const { f, clamp, lerp, noise1, rnd } = G.L; const CH = G.CH, P0 = CH.POSE0;
  const K = 1.72;                                                // escala das mãos (braço adulto / braço chibi)
  const G1 = '#2c2c2c', G2 = '#161616', G3 = '#4a4a4a', G0 = '#000';
  const poly = (pts, fill) => `<path d="M${pts.map(p => f(p[0]) + ',' + f(p[1])).join(' L')}Z" fill="${fill}" stroke="${fill}" stroke-width="1.5" stroke-linejoin="round"/>`;
  const el = (cx, cy, rx, ry, fill, rot = 0) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${rot ? `transform="rotate(${f(rot)} ${f(cx)} ${f(cy)})"` : ''}/>`;
  const limb = (S, Ee, W, w0, w1, fill) => { const t = CH.tube(S, Ee, W, w0, w1, 10); return `<path d="${t.d}" fill="${fill}" stroke="${fill}" stroke-width="1.2" stroke-linejoin="round"/>`; };
  function draw(o) {
    const c = CH.CAST[o.cast], s = o.s || 1, flip = o.flip || 1, t = o.t || 0, ph = o.ph || 0;
    const pose = Object.assign({}, P0, o.pose || {}), e = o.expr || {};
    const br = Math.sin(t * 2 * Math.PI / 3.3 + ph), bob = br * 1.2, sw = noise1(t * 0.32 + ph, 5) * 2.2 * (o.idle === 0 ? 0 : 1), drift = noise1(t * 0.5 + ph, 6) * 1.2;
    const hd = pose.hipDrop * 1.6; let hipBob = 0;
    const fL = pose.fL.slice(), fR = pose.fR.slice(), rL = [pose.hL[0] - (-34), pose.hL[1] - (-140 + pose.hipDrop)], rR = [pose.hR[0] - 34, pose.hR[1] - (-140 + pose.hipDrop)];
    let lean = pose.lean * 1.1;
    if (o.walk) { const p = o.walk.ph * 2 * Math.PI, a = o.walk.amp || 1; fL[0] = -10 + Math.sin(p) * 30 * a; fL[1] = -Math.max(0, Math.cos(p)) * 20 * a; fR[0] = 10 + Math.sin(p + Math.PI) * 30 * a; fR[1] = -Math.max(0, Math.cos(p + Math.PI)) * 20 * a; hipBob = -Math.abs(Math.cos(p)) * 4 * a; rL[0] += Math.sin(p + Math.PI) * 14 * a; rR[0] += Math.sin(p) * 14 * a; lean += 3 * a; }
    rL[0] += Math.sin(t * 1.3 + ph) * 1.4; rL[1] += Math.cos(t * 1.1 + ph) * 1.2; rR[0] += Math.cos(t * 1.2 + ph) * 1.4; rR[1] += Math.sin(t * 1.05 + ph) * 1.2;
    const hipY = -126 + hd + hipBob, shY = -232 + hd + bob + hipBob, hipX = 12, shX = 28;
    const hip = [[-hipX + sw * 0.6, hipY], [hipX + sw * 0.6, hipY]], sh = [[-shX + sw, shY], [shX + sw, shY]];
    const hand = (S, r) => [S[0] + r[0] * K, S[1] + r[1] * K];
    let hL = hand(sh[0], rL), hR = hand(sh[1], rR);
    if (pose.hipDrop > 30 && pose.hL[1] > -75 && pose.hR[1] > -75) { hL = [hip[0][0] + 34, hipY - 12 + bob]; hR = [hip[1][0] + 38, hipY - 10 + bob]; }   // sentado: mãos repousam nas coxas
    const eb = S => p => p[1] * 0.7 - Math.abs(p[0] - S[0]) * 0.45;   // cotovelo para baixo e perto do corpo (braço relaxado)
    const aL = CH.ik(sh[0], hL, 52, 52, eb(sh[0])), aR = CH.ik(sh[1], hR, 52, 52, eb(sh[1]));
    const lL = CH.ik(hip[0], [fL[0] * 1.1 - 6, fL[1]], 62, 62, p => p[0] * pose.kd), lR = CH.ik(hip[1], [fR[0] * 1.1 + 6, fR[1]], 62, 62, p => p[0] * pose.kd);
    const tor = c.torso, fem = tor === 'dress', hemY = tor === 'coat' ? hipY + 72 : tor === 'jacket' ? hipY + 14 : hipY + 8, hw = fem ? 34 : (tor === 'coat' ? 28 : 23);
    let s_ = '';
    // braço/perna de trás (mais escuros)
    const back = pose.farBehind ? 0 : 0;
    s_ += limb(hip[0], lL.mid, lL.end, 21, 15, G2) + el(lL.end[0] + 7, lL.end[1] - 4, 17, 6.4, G0);
    s_ += limb(sh[0], aL.mid, aL.end, 14, 10.5, G2) + el(aL.end[0], aL.end[1], 7.2, 6.2, G2);
    s_ += limb(hip[1], lR.mid, lR.end, 22, 15.5, G1) + el(lR.end[0] + 7, lR.end[1] - 4, 17.5, 6.6, G0);
    // tronco inclinado
    const ang = lean;
    s_ += `<g transform="rotate(${f(ang)} 0 ${f(hipY)})">`;
    const tx = sw * 0.8;
    const torso = [[-shX - 2 + tx, shY - 4], [-shX + 3 + tx, shY + 14], [-23 + tx, hipY - 56], [-19 + tx, hipY - 8], [-hw + tx, hemY], [hw + tx, hemY], [19 + tx, hipY - 8], [23 + tx, hipY - 56], [shX - 3 + tx, shY + 14], [shX + 2 + tx, shY - 4], [14 + tx, shY - 12], [-14 + tx, shY - 12]];
    s_ += poly(torso, G1) + poly([[-shX - 2 + tx, shY - 4], [-shX + 3 + tx, shY + 14], [-4 + tx, shY + 12], [-6 + tx, shY - 10]], G3);   // brilho suave no ombro
    s_ += `<rect x="${f(-6 + tx)}" y="${f(shY - 22)}" width="12" height="16" fill="${G1}"/>`;                                                                                                // pescoço
    s_ += '</g>';
    // braço/perna da frente
    s_ += limb(sh[1], aR.mid, aR.end, 15, 11, G1) + el(aR.end[0], aR.end[1], 7.6, 6.4, G1);
    // cabeça
    const turn = clamp((o.turn !== undefined ? o.turn : pose.headTurn) + noise1(t * 0.4 + ph, 9) * 0.07, -1, 1), tilt = pose.headTilt * 0.8 + sw * 0.5 + drift * 0.6;
    const hx = tx + pose.lean * 1.2 + turn * 3, hy = shY - 34 + pose.headDown * 0.8;
    let head = '';
    if (!o.back) head += el(0, 0, 15.5, 20.5, G1); else head += el(0, 0, 15.5, 20.5, G1);
    const st = c.style, hairC = G2;
    if (st === 'short' || st === 'quiff') head += `<path d="M-17,-2 C-19,-24 -8,-29 1,-29 C12,-29 20,-22 17,-2 C12,-14 -8,-17 -17,-2Z" fill="${hairC}"/>`;
    if (st === 'quiff') head += `<path d="M-11,-22 C-8,-36 10,-37 16,-22 C8,-27 -3,-28 -11,-22Z" fill="${hairC}"/>`;
    if (st === 'cap') head += `<path d="M-17.5,-4 C-19,-28 17,-31 18,-6 Q0,-12 -17.5,-4Z" fill="${hairC}"/><path d="M4,-9 Q24,-9 31,-3 Q22,-1 4,-4Z" fill="${hairC}"/>`;
    if (st === 'bun') head += `<path d="M-17,-2 C-19,-24 -8,-29 1,-29 C12,-29 20,-22 17,-2 C12,-14 -8,-17 -17,-2Z" fill="${hairC}"/>` + el(-1, -33, 8, 7, hairC);
    if (st === 'long') head += `<path d="M-18,4 C-22,-26 -8,-30 2,-30 C14,-30 23,-24 18,6 L20,34 Q10,40 6,30 L6,-4 C0,-13 -10,-14 -12,-4 L-12,32 Q-18,38 -20,30Z" fill="${hairC}"/>`;
    if (st === 'curly') head += el(0, -6, 25, 25, hairC);
    s_ += `<g transform="translate(${f(hx)},${f(hy)}) rotate(${f(tilt)})">${head}</g>`;
    const J = { hipY, shY, hL, hR, elbL: aL.mid, elbR: aR.mid, head: [hx, hy + 3], eyeEx: 7.4, sh };
    const body = `<g transform="translate(${f(o.x)},${f(o.y)}) scale(${f(flip * s * 0.94)},${f(s * 0.94)})">${s_}${o.propsFn ? o.propsFn(J) : ''}</g>`;
    return { svg: `<ellipse cx="${f(o.x)}" cy="${f(o.y + 2)}" rx="${f(40 * s)}" ry="${f(7 * s)}" fill="#000" opacity=".35"/>` + body, J };
  }
  G.FIG = { draw };
  // desenha um personagem conforme o estilo ativo (silhueta ou cartoon)
  G.chr = o => { if (!G.SILMODE) return G.CH.drawChar(o).svg; const r = draw(o), ss = (o.s || 1) * 0.94, fl = o.flip || 1; return G.FX.sil(r.svg, o.rim || 'amber', fl * -3.4 * (o.s || 1), -2.2 * (o.s || 1), o.x, o.y) + G.FX.glints(o.x + fl * ss * r.J.head[0], o.y + ss * r.J.head[1], ss, fl, o.look, 0.05, 0, '#fff6d8', r.J.eyeEx * ss); };
})(window);
