// grade.js — "looks" por fase da história: a cor conta onde estamos (mundo normal -> mundo suspeito -> simulação -> mundo real).
(function (G) {
  const { f } = G.L; const FX = G.FX;
  const rad = (id, cx, cy, r, c, a0, a1 = 0) => `<defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${c}" stop-opacity="${a0}"/><stop offset="1" stop-color="${c}" stop-opacity="${a1}"/></radialGradient></defs><rect width="1024" height="576" fill="url(#${id})"/>`;
  const LOOKS = G.LOOKS = {
    // mundo normal: manhã quente, sol no canto, poeira dourada
    day: { tint: '#d98a4a', rim: '#fff1c8', ov: t => rad('lkd', 0.85, 0.05, 0.9, '#ffe9a8', 0.22) + FX.motes(t, 26, 0, 40, 1024, 480) },
    // mundo suspeito: dia lavado, frio, sombras azuladas
    wary: { tint: '#4a6a8a', rim: '#dff1ff', ov: t => `<rect width="1024" height="576" fill="#9aa8c8" opacity=".16"/>` + rad('lkw', 0.5, 0.5, 0.8, '#5a6cb0', 0, 0.2) },
    // a simulação aparece: ciano, grade fraca, falhas raras
    sim: { tint: '#1f6a86', rim: '#9ff4ff', ov: t => `<rect width="1024" height="576" fill="#3f5fae" opacity=".14"/>` + FX.grid(0, 1024, 330, 576, t, '#8ff4ff', 0.12) + (Math.sin(t * 2.3) > 0.97 ? FX.glitchBars(t, 3, 0.5) : '') },
    dusk: { tint: '#a8386a', rim: '#ffc79a', ov: t => `<rect width="1024" height="576" fill="#e0709a" opacity=".12"/>` + rad('lku', 0.2, 0.9, 0.9, '#ffb36a', 0.28) + FX.motes(t, 18, 0, 100, 1024, 520, '#ffd9b0', 0.4) },
    night: { tint: '#101a48', rim: '#9fb4ff', ov: t => `<rect width="1024" height="576" fill="#0d1236" opacity=".46"/>` },
    // mundo real do jogador: quarto escuro, brilho de tela azul-quente
    real: { tint: '#26305a', rim: '#ffd9a8', ov: t => `<rect width="1024" height="576" fill="#12132e" opacity=".26"/>` + rad('lkr', 0.5, 0.35, 0.6, '#9fd4ff', 0.12 + 0.03 * Math.sin(t * 4)) },
    // memória: sépia, bordas escuras
    memory: { tint: '#a8763e', rim: '#f3d9a8', ov: t => `<rect width="1024" height="576" fill="#a8763e" opacity=".32"/>` + rad('lkm', 0.5, 0.5, 0.75, '#000', 0, 0.55) },
    // retro (foto de 2021 no bar): quente, granulado e linhas
    retro: { tint: '#8a5a2a', rim: '#ffd9a8', ov: t => `<rect width="1024" height="576" fill="#a8734a" opacity=".16"/>` + Array.from({ length: 144 }, (_, i) => `<rect y="${i * 4}" width="1024" height="1.4" fill="#000" opacity=".1"/>`).join('') }
  };
})(window);
