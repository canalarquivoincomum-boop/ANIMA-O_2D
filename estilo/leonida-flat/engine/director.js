// director.js — monta planos (shots) a partir do roteiro alinhado e desenha cada quadro: render(t).
// Plano = { a: índice da frase onde começa, set, so, cam, actors, deco, tr, grade, ov, shake, ... }  (tempos locais em segundos desde o início do plano)
(function (G) {
  const { clamp, lerp, E, f, noise1, track } = G.L; const CH = G.CH; const Wd = G.W;
  const Q = new URLSearchParams(location.search); const VERT = Q.get('fmt') === 'v'; G.VERT = VERT; G.VW = VERT ? 300 : 900;
  const STY = Q.get('style') || 'flat', SIL = STY === 'sil', NOIR = STY === 'noir' || SIL;
  G.SILMODE = SIL; if (NOIR) { G.CH.setStyle('noir'); if (G.applyNoir) G.applyNoir(SIL); }
  const FR = G.FRASES.frases, WORDS = G.WORDS; G.DUR = G.FRASES.dur;
  const SC = window.innerWidth / 1024;
  // ---------- linha do tempo ----------
  G.wordT = (i, k) => { const w = WORDS.find(w => w.frase === i && w.k === k); return w ? w.ini : FR[i].ini; };   // tempo absoluto da palavra k da frase i
  const SH = G.SHOTS = [];
  G.sh = (a, cfg, k) => { SH.push({ a, cfg, k: k || 0 }); };
  G.shAt = (at, cfg) => { SH.push({ a: -1, at, cfg, k: 0 }); };           // cfg objeto, ou função (r)=>objeto  onde r(i,k)=tempo local da palavra
  G.build = () => {
    SH.forEach(s => { s.t0 = s.at !== undefined ? s.at : Math.max(0, (s.k ? G.wordT(s.a, s.k) : FR[s.a].ini) - 0.06); });
    SH.sort((x, y) => x.t0 - y.t0);
    SH.forEach((s, i) => { s.t1 = i < SH.length - 1 ? SH[i + 1].t0 : G.DUR; s.r = (fi, k = 0) => G.wordT(fi, k) - s.t0; s.fi0 = s.a; s.d = s.t1 - s.t0; Object.assign(s, typeof s.cfg === 'function' ? s.cfg(s.r, s) : s.cfg); });
  };
  // ---------- valores por keyframe ----------
  const V = (v, lt) => { if (!Array.isArray(v)) return v; if (!Array.isArray(v[0])) return v; if (lt <= v[0][0]) return v[0][1]; for (let i = 1; i < v.length; i++) { if (lt <= v[i][0]) { const a = v[i - 1], b = v[i], u = E[b[2] || 'io']((lt - a[0]) / Math.max(1e-6, b[0] - a[0])); return Array.isArray(a[1]) ? a[1].map((x, k) => lerp(x, b[1][k], u)) : lerp(a[1], b[1], u); } } return v[v.length - 1][1]; };
  const trackOf = (v, res, d = 0.28) => { if (!Array.isArray(v)) return res(v); return track(v.map(k => ({ t: k[0], v: k[1], d: k[2] === undefined ? d : k[2], e: 'io' })), 0, res); };
  const poseAt = (v, lt) => { if (!Array.isArray(v)) return CH.POSE[v] || v; return track(v.map(k => ({ t: k[0], v: k[1], d: k[2] === undefined ? 0.34 : k[2], e: 'io' })), lt, n => CH.POSE[n] || n); };
  const exprAt = (v, lt) => { if (!Array.isArray(v)) return CH.EXPR[v] || v; return track(v.map(k => ({ t: k[0], v: k[1], d: k[2] === undefined ? 0.22 : k[2], e: 'io' })), lt, n => CH.EXPR[n] || n); };
  const isKF = v => Array.isArray(v) && Array.isArray(v[0]) && typeof v[0][0] === 'number';
  const lookAt = (v, lt) => { if (!v) return null; if (isKF(v)) return V(v, lt); return v; };

  // ---------- atores ----------
  function actor(a, lt, t, S) {
    const x = V(a.x, lt), y = a.y === undefined ? S.floor : V(a.y, lt), x0 = V(a.x, 0), x1 = V(a.x, Math.max(0, lt - 0.05));
    const sp = Math.abs(x - x1) / 0.05, walking = a.walk !== false && sp > 14, amp = clamp(sp / 150, 0.4, 1);
    const pose = poseAt(a.p || 'stand', lt); let expr = exprAt(a.e || 'neutral', lt);
    if (a.talk) for (const w of a.talk) if (lt >= w[0] && lt < w[1]) { const m = 0.22 + 0.42 * Math.abs(Math.sin((lt - w[0]) * 21)); expr = Object.assign({}, expr, { mo: Math.max(expr.mo, m), mc: Math.max(expr.mc, 0.25), arc: 0 }); break; }
    let look = lookAt(a.look, lt); if (typeof look === 'string') { const o = S._actors[look]; look = o ? [o.x, o.y - 150 * (o.s || 1)] : null; }
    const dir = a.f === undefined ? 1 : V(a.f, lt);
    const o = { cast: a.c, x, y, s: a.s || 1, flip: dir, t: t + (a.ph || 0), ph: a.ph || 0, pose, expr, look: look || undefined, back: a.back, turn: a.turn !== undefined ? V(a.turn, lt) : undefined, idle: a.idle,
      walk: walking ? { ph: Math.abs(x - x0) / 62, amp } : undefined, propsFn: a.hold ? G.holdFn(a.hold) : undefined, fade: a.fade ? { R: V(a.fade.R || 0, lt), L: V(a.fade.L || 0, lt), body: V(a.fade.body || 0, lt) } : undefined, squash: a.squash ? V(a.squash, lt) : 0, lag: undefined, bodyless: a.bodyless, light: a.light !== undefined ? a.light : (S._look && G.LOOKS[S._look] ? { ox: 1, oy: -0.7, rim: G.LOOKS[S._look].rim } : undefined) };
    if (a.vis !== undefined && V(a.vis, lt) <= 0) return '';
    const r = SIL ? G.FIG.draw(o) : CH.drawChar(o); let svg = r.svg;
    if (SIL) { const lk = (S._look && G.LOOKS[S._look]) ? G.LOOKS[S._look].rim : '#ffb35c'; const RD = { elias: 'amber', raul: 'cyan', arthur: 'cyan', jason: 'white', lucia: 'magenta', player: 'white' }, rk = a.rim || RD[a.c] || G.FX.rimKey(lk); const ssc = (a.s || 1) * 0.94, fl = o.flip || 1, hx = x + fl * ssc * r.J.head[0], hy = y + ssc * r.J.head[1];
      svg = G.FX.sil(svg, rk, fl * -4.2 * (a.s || 1), -2.6 * (a.s || 1), x, y);
      if (!a.back) svg += G.FX.glints(hx, hy, ssc, fl, look, Math.min(0.9, expr.lid + (expr.arc > 0.5 ? 0.7 : 0)), expr.pup < 0.8 ? 1 : 0, a.eye || (a.c === 'raul' || a.c === 'arthur' ? '#c8f8ff' : '#fff6d8'), r.J.eyeEx * ssc) + G.FX.faceMarks(hx, hy, ssc, fl, expr, a.eye || (a.c === 'raul' || a.c === 'arthur' ? '#c8f8ff' : '#fff6d8'), r.J.eyeEx, o.turn || 0); }
    if (a.echo) svg = G.FX.echo(svg, a.echo[0] || 9, a.echo[1] || -3, a.echo[2] === undefined ? 0.45 : a.echo[2], a.echo[3] || 1);
    if (a.dissolve !== undefined) { const p = V(a.dissolve, lt), k = a.s || 1; svg = G.FX.dissolve(svg, p, [x - 95 * k, y - 300 * k, 190 * k, 330 * k], a.cell || 11, a.seed || 1); }
    if (a.op !== undefined) { const op = V(a.op, lt); svg = `<g opacity="${f(op)}">${svg}</g>`; }
    return svg;
  }
  // ---------- câmera ----------
  function camAt(s, lt, t) {
    let k = s.cam || [512, 288, 1, 1.06]; let out;
    if (typeof k[0] === 'number') { const u = E.io(clamp(lt / Math.max(0.5, s.d))); out = { cx: k[0] + (k[4] || 0) * u, cy: k[1] + (k[5] || 0) * u, z: lerp(k[2], k[3] === undefined ? k[2] : k[3], u) }; }
    else { out = [lt, ...k[k.length - 1].slice(1)]; if (lt <= k[0][0]) out = k[0]; else for (let i = 1; i < k.length; i++) if (lt <= k[i][0]) { const a = k[i - 1], b = k[i], u = E[b[4] || 'io']((lt - a[0]) / Math.max(1e-6, b[0] - a[0])); out = [lt, lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; break; } out = { cx: out[1], cy: out[2], z: out[3] }; }
    let sx = 0, sy = 0; (s.shake || []).forEach(h => { const d = lt - h[0]; if (d >= 0 && d < h[2]) { const am = h[1] * Math.exp(-d / h[2] * 3); sx += noise1(t * 47, 21) * am; sy += noise1(t * 53, 22) * am; } });
    return { cx: out.cx + noise1(t * 0.7, 1) * 1.3 + sx, cy: out.cy + noise1(t * 0.6, 2) * 1.1 + sy, z: out.z * (1 + noise1(t * 0.4, 3) * 0.003) };
  }
  const layerT = (c, fac) => { const sl = 1 + (c.z - 1) * fac, X = c.cx * fac + (1 - fac) * 512, Y = c.cy * fac + (1 - fac) * 288; return `translate(512,288) scale(${f(sl)}) translate(${f(-X)},${f(-Y)})`; };
  const BLR = [2, 4, 6, 8, 12, 16, 24, 40];
  const fxDefs = (G.FX ? G.FX.rimDefs() : '') + `<filter id="cy" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values="0 0 0 0 .25  0 0 0 0 .95  0 0 0 0 1  0 0 0 1 0"/></filter>`;
  const blurDefs = fxDefs + BLR.map(n => `<filter id="bl${n}" filterUnits="userSpaceOnUse" x="-3000" y="-3000" width="7000" height="7000"><feGaussianBlur stdDeviation="${n}"/></filter>`).join('') + `<filter id="wh" filterUnits="userSpaceOnUse" x="-500" y="-500" width="2100" height="1600"><feGaussianBlur stdDeviation="46 1"/></filter>`;
  const bw = (px, s) => px ? `<g filter="url(#bl${px})">${s}</g>` : s;

  function shotSVG(t, s) {
    const lt = t - s.t0;
    if (s.draw) return s.draw(t, lt, s);
    const S = G.SETS[s.set](t, s.soFn ? s.soFn(t, lt) : (s.so || {})); S._actors = {}; S._look = s.look;
    (s.actors || []).forEach(a => { const x = V(a.x, lt), y = a.y === undefined ? S.floor : V(a.y, lt); S._actors[a.c + (a.id || '')] = { x, y, s: a.s || 1 }; if (a.id) S._actors[a.id] = { x, y, s: a.s || 1 }; });
    if (SIL) { const T = x => G.silSet(x, s.lut); S.far = T(S.far); S.mid = T(S.mid); S.near = T(S.near); S.fore = T(S.fore || ''); const OUT = { street: 1, busstop: 1, vice: 1, house: 1, sea: 1, road: 1, forest: 1 }, tn = (G.LOOKS[s.look] || {}).tint || '#3a4a7a'; S.far += G.FX.fog(300, 430, tn, 0.3); S.mid += G.FX.fog(330, 450, tn, 0.18); S.fore = (S.fore || '') + (s.nofore ? '' : (OUT[s.set] ? G.FX.fronds(t) : G.FX.frame(t))); } else if (NOIR) { S.far = G.tone(S.far); S.mid = G.tone(S.mid); S.near = G.tone(S.near); S.fore = G.tone(S.fore || ''); }
    const dc = s.deco ? s.deco(t, lt, S) : {}; const cam = camAt(s, lt, t);
    const acts = (s.actors || []).slice().sort((p, q) => (p.z || V(p.y === undefined ? S.floor : p.y, lt)) - (q.z || V(q.y === undefined ? S.floor : q.y, lt)));
    const back = acts.filter(a => a.z === -1), mid = acts.filter(a => a.z !== -1 && a.z !== 2), front = acts.filter(a => a.z === 2);
    const A = l => l.map(a => actor(a, lt, t, S)).join('');
    const near = (dc.nearBack || '') + S.near + (dc.behind || '') + A(back) + A(mid) + (dc.front || '');
    return bw((s.dof || {}).far, `<g transform="${layerT(cam, 0.42)}">${S.far}${dc.far || ''}</g>`) + bw((s.dof || {}).mid, `<g transform="${layerT(cam, 0.78)}">${S.mid}${dc.mid || ''}</g>`) + (SIL && s.look && G.LOOKS[s.look] ? G.LOOKS[s.look].ov(t) : '') + `<g transform="${layerT(cam, 1)}">${near}</g>` + `<g transform="${layerT(cam, 1.35)}">${S.fore || ''}${A(front)}${dc.fore || ''}</g>`;
  }
  // ---------- legendas ----------
  const cv = document.createElement('canvas').getContext('2d'); cv.font = '800 30px Poppins';
  const clean = s => s.replace(/[.,:;?!]+$/, '');
  let chunks = null;
  function buildChunks() {
    chunks = []; let cur = [], cw = 0; const MAXW = 700, SP = 30 * 0.3, wid = w => cv.measureText(clean(w.w)).width + 4;
    WORDS.forEach((w, i) => { const ww = wid(w); if (cur.length && (cw + SP + ww > MAXW || cur.length >= 4 || WORDS[i - 1].frase !== w.frase || /[,.:?!]$/.test(WORDS[i - 1].w))) { chunks.push(cur); cur = []; cw = 0; } cur.push(i); cw += (cur.length > 1 ? SP : 0) + ww; });
    if (cur.length) chunks.push(cur);
  }
  function captions(t, y, size = 30) {
    if (!chunks) buildChunks(); let ch = null;
    for (let i = 0; i < chunks.length; i++) { const a = WORDS[chunks[i][0]], b = WORDS[chunks[i][chunks[i].length - 1]], nx = chunks[i + 1] ? WORDS[chunks[i + 1][0]].ini : 1e9; if (t >= a.ini - 0.04 && t < Math.min(b.fim + 0.25, nx - 0.01)) { ch = chunks[i]; break; } }
    if (!ch) return '';
    const ws = ch.map(i => WORDS[i]), txt = ws.map(w => clean(w.w)), wd = txt.map(s => cv.measureText(s).width + 4), SP = 9, total = wd.reduce((a, b) => a + b, 0) + SP * (txt.length - 1); let x = 512 - total / 2, out = '';
    txt.forEach((s, k) => { const act = t >= ws[k].ini - 0.02 && (k === txt.length - 1 || t < ws[k + 1].ini - 0.02); out += `<text x="${f(x + wd[k] / 2)}" y="${y}" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="${size}" fill="${act ? '#ffc93c' : '#ffffff'}" stroke="#1a2038" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${s}</text>`; x += wd[k] + SP; });
    return out;
  }

  // ---------- legendas verticais (Shorts): 2–3 palavras, grandes, zona segura ----------
  let vch = null; const cv2 = document.createElement('canvas').getContext('2d'); cv2.font = '800 27px Poppins';
  function capsV(t) {
    if (!vch) { vch = []; let cur = []; WORDS.forEach((w, i) => { cur.push(i); const nx = WORDS[i + 1]; const wsum = cur.reduce((a, j) => a + cv2.measureText(clean(WORDS[j].w)).width + 9, 0); if (!nx || /[,.:?!]$/.test(w.w) || cur.length >= 3 || wsum + cv2.measureText(clean(nx.w)).width > 270) { vch.push(cur); cur = []; } }); }
    let ch = null; for (let i = 0; i < vch.length; i++) { const a = WORDS[vch[i][0]], b = WORDS[vch[i][vch[i].length - 1]], nx = vch[i + 1] ? WORDS[vch[i + 1][0]].ini : 1e9; if (t >= a.ini - 0.03 && t < Math.min(b.fim + 0.3, nx - 0.005)) { ch = vch[i]; break; } }
    if (!ch) return '';
    const ws = ch.map(i => WORDS[i]), txt = ws.map(w => clean(w.w).toUpperCase()), wd = txt.map(s => cv2.measureText(s).width), SP = 8, total = wd.reduce((a, b) => a + b, 0) + SP * (txt.length - 1); let x = 162 - total / 2, out = '';
    txt.forEach((s, k) => { const act = t >= ws[k].ini - 0.02 && (k === txt.length - 1 || t < ws[k + 1].ini - 0.02), pop = act ? 1 + 0.16 * Math.max(0, 1 - (t - ws[k].ini) / 0.14) : 1, cx = x + wd[k] / 2;
      out += `<text x="0" y="0" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="27" fill="${act ? '#ffd23c' : '#ffffff'}" stroke="#05060f" stroke-width="7" stroke-linejoin="round" paint-order="stroke" transform="translate(${f(cx)},418) scale(${f(pop)})">${s}</text>`; x += wd[k] + SP; });
    return out;
  }
  // ---------- overlays ----------
  function overlay(s, t, lt) {
    let o = '';
    (s.stamps || []).forEach(m => { const u = clamp((lt - (m.t || 0)) / 0.5) * (m.out ? clamp((m.out - lt) / 0.4) : 1); if (u > 0) o += `<text x="${m.x}" y="${m.y}" text-anchor="${m.a || 'middle'}" font-family="Poppins" font-weight="800" font-size="${m.sz || 54}" fill="${m.c || '#fff'}" stroke="#1a2038" stroke-width="${(m.sz || 54) / 6}" paint-order="stroke" stroke-linejoin="round" opacity="${f(u)}" transform="rotate(${m.r || 0} ${m.x} ${m.y})">${m.s}</text>`; });
    if (s.look && G.LOOKS[s.look] && !SIL) o += G.LOOKS[s.look].ov(t);
    if (s.grade) o += `<rect width="1024" height="576" fill="${s.grade.c}" opacity="${f(s.grade.a)}"/>`;
    if ((s.ov || '').includes('rec')) o += `<g fill="none" stroke="#fff" stroke-width="3" opacity=".8"><path d="M24,56 v-32 h32 M968,24 h32 v32 M1000,520 v32 h-32 M56,552 h-32 v-32"/></g>` + `<circle cx="64" cy="48" r="7" fill="#ff3b3b" opacity="${f(0.5 + 0.5 * Math.sin(t * 5))}"/><text x="80" y="54" font-family="Poppins" font-weight="800" font-size="16" fill="#fff" opacity=".9">REC</text>`;
    if ((s.ov || '').includes('vhs')) o += `<rect width="1024" height="576" fill="#2a1a4a" opacity=".12"/>` + [0, 1, 2, 3, 4, 5].map(i => `<rect y="${f(((t * 60 + i * 97) % 576))}" width="1024" height="2" fill="#fff" opacity=".07"/>`).join('');
    if ((s.ov || '').includes('scan')) for (let y = 0; y < 576; y += 4) o += `<rect y="${y}" width="1024" height="1.4" fill="#000" opacity=".12"/>`;
    return o;
  }
  const grade = `<defs><radialGradient id="vg" cx="50%" cy="48%" r="78%"><stop offset="0.55" stop-color="#1a1530" stop-opacity="0"/><stop offset="1" stop-color="#1a1530" stop-opacity=".36"/></radialGradient><linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0a20" stop-opacity="0"/><stop offset="1" stop-color="#0a0a20" stop-opacity=".55"/></linearGradient><pattern id="pg" width="256" height="256" patternUnits="userSpaceOnUse"><image href="grain.png" width="256" height="256"/></pattern></defs>`;
  function shotAt(t) { for (const s of SH) if (t >= s.t0 && t < s.t1) return s; return SH[SH.length - 1]; }
  const NOCAP = Q.get('nocap') === '1' || VERT;
  G.shotSVG = shotSVG;
  G.panel = (x, y, w, h, cfg, t, t0) => { const m = Object.assign({ t0: t0 || 0, d: 99 }, cfg); const id = 'pn' + Math.round(x * 3 + y * 5 + w * 7); return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${x},${y}) scale(${w / 1024}) ">${shotSVG(t, m)}</g></g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#1d2747" stroke-width="4"/>`; };
  G.render = function (t) {
    const s = shotAt(t), idx = SH.indexOf(s), lt = t - s.t0; let body = shotSVG(t, s); if (s.dutch) body = `<g transform="rotate(${s.dutch} 512 288) translate(512,288) scale(1.14) translate(-512,-288)">${body}</g>`; body += overlay(s, t, lt); let extra = '';
    const tr = s.tr || 'c', d = { c: 0, w: 0.16, f: 0.5, i: 0.6, x: 0.35, g: 0.22 }[tr] || 0;
    if (idx > 0 && d > 0 && lt < d) {
      const prev = SH[idx - 1], u = clamp(lt / d), pb = shotSVG(t, prev) + overlay(prev, t, t - prev.t0);
      if (tr === 'x') body = `<g>${pb}</g><g opacity="${f(E.ease(u))}">${body}</g>`;
      else if (tr === 'i') { const fc = s.irisAt || [512, 250]; body = `<g>${pb}</g><clipPath id="ir"><circle cx="${fc[0]}" cy="${fc[1]}" r="${f(E.out(u) * 1100)}"/></clipPath><g clip-path="url(#ir)">${body}</g>`; }
      else if (tr === 'w') { const k = u < 0.5 ? pb : body, a = u < 0.5 ? u * 2 : (1 - u) * 2; body = `<g filter="url(#wh)" transform="translate(${f((u < 0.5 ? -1 : 1) * (1 - Math.abs(a - 1)) * 0)},0)">${k}</g>`; }
      else if (tr === 'g') { const k = u < 0.5 ? pb : body, j = (1 - u), s1 = Math.sin(t * 190) * 34 * j, band = (i, h) => { const y = ((Math.sin(t * 60 + i * 7) * 0.5 + 0.5) * 520); return `<clipPath id="gb${i}"><rect x="0" y="${f(y)}" width="1024" height="${h}"/></clipPath><g clip-path="url(#gb${i})" transform="translate(${f(Math.sin(t * 130 + i) * 60 * j)},0)">${k}</g>`; };
        body = `<g transform="translate(${f(s1 * 0.3)},0)">${k}</g>` + band(1, 46) + band(2, 28) + band(3, 64) + `<g opacity="${f(0.55 * j)}" filter="url(#cy)" transform="translate(${f(-14 * j)},0)">${k}</g>`; }
      else if (tr === 'f') { body = `<g>${u < 0.5 ? pb : body}</g><rect width="1024" height="576" fill="#06061a" opacity="${f(1 - Math.abs(u * 2 - 1))}"/>`; }
    }
    const fadeOut = VERT ? 0 : clamp((t - (G.DUR - 2.5)) / 1.8), fadeIn = clamp(1 - t / 0.5);
    const inner = NOIR ? G.noirFinish(t, s, lt, body, NOCAP ? '' : captions(t, 562, 26), Math.max(fadeOut, 0))
      : `${body}${grade}<rect width="1024" height="576" fill="url(#vg)"/><rect width="1024" height="576" fill="url(#pg)" opacity=".3"/>${NOCAP ? '' : `<rect y="440" width="1024" height="136" fill="url(#cb)"/>${captions(t, 534)}`}<rect width="1024" height="576" fill="#06061a" opacity="${f(Math.max(fadeOut, fadeIn * 0))}"/>`;
    if (VERT) return document.getElementById('r').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${innerWidth}" height="${innerHeight}" viewBox="0 0 324 576"><defs>${blurDefs}</defs><clipPath id="scr"><rect width="1024" height="576"/></clipPath><clipPath id="win"><rect width="324" height="576"/></clipPath><g clip-path="url(#win)"><g transform="translate(-350,0)"><g clip-path="url(#scr)">${inner}</g></g>${NOIR ? '' : ''}${capsV(t)}</g></svg>`;
    return document.getElementById('r').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${innerWidth}" height="${innerHeight}" viewBox="0 0 1024 576"><defs>${blurDefs}</defs><clipPath id="scr"><rect width="1024" height="576"/></clipPath><g clip-path="url(#scr)">${inner}</g></svg>`;
  };
})(window);
