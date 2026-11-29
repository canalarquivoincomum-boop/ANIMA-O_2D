// helpers.js — atalhos de câmera, carro com motorista, textos e peças reaproveitadas pelos atos da história.
(function (G) {
  const { f } = G.L; const W = G.W; const N = '#1d2747';
  const H = G.H = {};
  H.cu = (x, s, floor, z, dz = 0.08, dy = 0, ax = 0) => [x + ax, floor - 205 * s + dy, z, z + dz];          // close no rosto (cam)
  H.mid = (x, s, floor, z, dz = 0.06) => [x, floor - 140 * s, z, z + dz];                                       // plano médio (cintura para cima)
  // carro com motorista: devolve {behind,front} para usar em deco; o motorista aparece pela janela (recorte)
  H.driver = (x, y, k, col, who, t, o = {}) => {
    const id = 'drv' + Math.round(x), flip = o.flip || 1;
    const car = W.car(x, y, k, col, flip, { moving: o.moving, t });
    const ch = G.CH.drawChar({ cast: who, x: x + flip * 6 * k, y: y + 16 * k, s: k * 0.36, t, pose: G.CH.POSE.drive, expr: G.CH.EXPR[o.e || 'neutral'], look: o.look, flip: 1, light: null }).svg;
    const clip = `<clipPath id="${id}"><rect x="${x - 70 * k}" y="${y - 64 * k}" width="${140 * k}" height="${28 * k}"/></clipPath>`;
    return car + clip + `<g clip-path="url(#${id})">${ch}</g>`;
  };
  // câmera: rosto na parte de cima do quadro (a legenda ocupa o rodapé). sit=true para personagem sentado
  H.face = (x, floor, s, z, dz = 0.1, sit = false, up = 62) => [x, floor - (G.SILMODE ? (sit ? 190 : 250) : (sit ? 168 : 208)) * s + up / z, z, z + dz];
  H.fade = (t, t0, d) => Math.max(0, Math.min(1, (t - t0) / d));
})(window);
