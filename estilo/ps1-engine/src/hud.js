'use strict';
// HUD no estilo dos anos 90: dinheiro, barra de vida, estrelas de procurado, minimapa redondo.
function hud(fb, s) {
  const W = fb.w, H = fb.h, sc = 1;
  fb.text('$' + String(Math.floor(s.money)).padStart(8, '0'), W - 62, 6, { color: [120, 235, 120], shadow: [0, 40, 0] });
  const bw = 48; fb.rect(W - 62, 17, bw + 2, 7, [0, 0, 0]); fb.rect(W - 61, 18, Math.floor(bw * s.health), 5, [220, 50, 50]); fb.text('HP', W - 80, 17, { color: [255, 255, 255], shadow: [0, 0, 0] });
  for (let i = 0; i < 6; i++) { const on = i < s.stars; fb.text('*', W - 62 + i * 8, 28, { color: on ? [255, 220, 40] : [70, 70, 70], shadow: [0, 0, 0] }); }
  if (s.minimap) { const r = 24, cx = 8 + r, cy = H - 8 - r; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = x * x + y * y; if (d > r * r) continue; const edge = d > (r - 1.5) * (r - 1.5); const wx = s.minimap.x + x * 3.2 * Math.cos(s.minimap.yaw) - y * 3.2 * Math.sin(s.minimap.yaw), wz = s.minimap.z + x * 3.2 * Math.sin(s.minimap.yaw) + y * 3.2 * Math.cos(s.minimap.yaw);
      const mx = ((wx % 60) + 60) % 60, mz = ((wz % 60) + 60) % 60, road = mx < 5.5 || mx > 54.5 || mz < 5.5 || mz > 54.5; fb.put5(cx + x, cy + y, ...(edge ? [250, 250, 250] : road ? [180, 180, 190] : [52, 60, 76])); }
    fb.rect(cx - 1, cy - 2, 3, 5, [255, 80, 60]); fb.put5(cx, cy - 3, 255, 255, 255); }
  if (s.caption) fb.text(s.caption, Math.floor(W / 2 - fb.textWidth(s.caption) / 2), H - 18, { color: [255, 255, 255], shadow: [0, 0, 0] });
}
module.exports = { hud };
