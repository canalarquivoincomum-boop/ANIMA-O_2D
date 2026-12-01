'use strict';
const { spawn } = require('child_process');
// Envia quadros RGB para o ffmpeg. A imagem interna (ex. 384x216) é ampliada por vizinho mais próximo; --crt adiciona acabamento de TV de tubo.
function crtFilter(W, H, scale, crt) {
  const OW = W * scale, OH = H * scale, f = [`scale=${OW}:${OH}:flags=neighbor`];
  if (crt) { const sl = Math.max(2, Math.round(scale)); f.push('gblur=sigma=' + (scale * 0.32).toFixed(2), `geq=lum='lum(X,Y)*(1-0.17*lt(mod(Y,${sl}),${Math.max(1, sl / 3)}))':cb='cb(X,Y)':cr='cr(X,Y)'`, 'chromashift=crh=' + Math.round(scale * 0.5) + ':cbh=' + (-Math.round(scale * 0.5)), 'eq=saturation=1.12:contrast=1.06', 'vignette=PI/5', 'noise=alls=2:allf=t'); }
  return f.join(',');
}
function openVideo(out, W, H, o = {}) {
  const gameFps = o.gameFps || 30, outFps = o.fps || 30, args = ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(gameFps), '-i', '-'];
  if (o.audio) args.push('-i', o.audio);
  args.push('-vf', crtFilter(W, H, o.scale || 5, o.crt), '-r', String(outFps), '-c:v', 'libx264', '-preset', 'medium', '-crf', String(o.crf || 21), '-pix_fmt', 'yuv420p');
  if (o.audio) args.push('-c:a', 'aac', '-b:a', '192k', '-shortest'); args.push('-movflags', '+faststart', out);
  const p = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => { p.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg saiu com código ' + c))); p.on('error', rej); });
  return { async write(buf) { if (!p.stdin.write(Buffer.from(buf.buffer, buf.byteOffset, buf.length))) await new Promise(r => p.stdin.once('drain', r)); }, async end() { p.stdin.end(); await done; } };
}
module.exports = { openVideo, crtFilter };
