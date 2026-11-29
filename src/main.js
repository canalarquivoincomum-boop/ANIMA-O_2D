import { Game } from './game.js';

try {
  window.anima = new Game();
} catch (err) {
  console.error(err);
  const b = document.getElementById('banner');
  if (b) b.innerHTML = `<div><b>Erro ao iniciar</b><pre style="max-width:80vw;white-space:pre-wrap;text-align:left;color:#ff9b9b">${err.stack || err}</pre></div>`;
}
