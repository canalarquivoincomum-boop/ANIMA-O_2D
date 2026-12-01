'use strict';
const { spawn } = require('child_process');
// Envia quadros RGB para o ffmpeg. A imagem interna (ex. 384x216) é ampliada por vizinho mais próximo; --crt adiciona acabamento de TV de tubo.
function crtFilter(W, H, scale, crt) {
  const OW = W * scale, OH = H * scale, f = [`scale=${OW}:${OH}:flags=neighbor`];
  if (crt) { const sl = Math.max(2, Math.round(scale)); f.push('gblur=sigma=' + (scale * 0.32).toFixed(2), `geq=lum='lum(X,Y)*(1-0.17*lt(mod(Y,${sl}),${Math.max(1, sl / 3)}))':cb='cb(X,Y)':cr='cr(X,Y)'`, 'chromashift=crh=' + Math.round(scale * 0.5) + ':cbh=' + (-Math.round(scale * 0.5)), 'eq=saturation=1.12:contrast=1.06', 'vignette=PI/5', 'noise=alls=2:allf=t'); }
  return f.join(',');
}
function openVideo(out, W, H, o = {}) {
  if (o.fmv) return openFMV(out, W, H, o);
  return openPlain(out, W, H, o);
}
// FMV de PS1: codifica o quadro interno em MPEG-1 (blocos 16x16, taxa de CD 1x) e só depois amplia/aplica CRT, como a captura de um disco real
function openFMV(out, W, H, o) {
  const tmp = out.replace(/\.mp4$/, '') + '.fmv.mpg', gameFps = o.gameFps || 15;
  const enc = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(gameFps), '-i', '-', '-r', '30', '-c:v', 'mpeg1video', '-b:v', (o.fmvRate || 1150) + 'k', '-maxrate', (o.fmvRate || 1150) + 'k', '-bufsize', '400k', '-g', '15', '-bf', '0', '-pix_fmt', 'yuv420p', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  const encDone = new Promise((res, rej) => { enc.on('close', c => c === 0 ? res() : rej(new Error('mpeg1 saiu ' + c))); });
  return { async write(buf) { if (!enc.stdin.write(Buffer.from(buf.buffer, buf.byteOffset, buf.length))) await new Promise(r => enc.stdin.once('drain', r)); },
    async end() { enc.stdin.end(); await encDone; const args = ['-y', '-loglevel', 'error', '-i', tmp]; if (o.audio) args.push('-i', o.audio); const OW = o.outW || W * (o.scale || 5), OH = o.outH || H * (o.scale || 5);
      const vf = ['scale=' + OW + ':' + OH + ':flags=neighbor'].concat(o.crt ? ['gblur=sigma=' + ((o.scale || 5) * 0.3).toFixed(2), `geq=lum='lum(X,Y)*(1-0.15*lt(mod(Y,4),1.4))':cb='cb(X,Y)':cr='cr(X,Y)'`, 'chromashift=crh=2:cbh=-2', 'eq=saturation=1.1:contrast=1.05', 'vignette=PI/5', 'noise=alls=2:allf=t'] : []).join(',');
      args.push('-vf', vf, '-r', '30', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p'); if (o.audio) args.push('-c:a', 'aac', '-b:a', '192k', '-shortest'); args.push('-movflags', '+faststart', out);
      await new Promise((res, rej) => { const p = spawn('ffmpeg', args, { stdio: 'inherit' }); p.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg final saiu ' + c))); }); try { require('fs').unlinkSync(tmp); } catch (e) {} } };
}
function openPlain(out, W, H, o = {}) {
  const gameFps = o.gameFps || 30, outFps = o.fps || 30, args = ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(gameFps), '-i', '-'];
  if (o.audio) args.push('-i', o.audio);
  args.push('-vf', crtFilter(W, H, o.scale || 5, o.crt), '-r', String(outFps), '-c:v', 'libx264', '-preset', 'medium', '-crf', String(o.crf || 21), '-pix_fmt', 'yuv420p');
  if (o.audio) args.push('-c:a', 'aac', '-b:a', '192k', '-shortest'); args.push('-movflags', '+faststart', out);
  const p = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => { p.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg saiu com código ' + c))); p.on('error', rej); });
  return { async write(buf) { if (!p.stdin.write(Buffer.from(buf.buffer, buf.byteOffset, buf.length))) await new Promise(r => p.stdin.once('drain', r)); }, async end() { p.stdin.end(); await done; } };
}
module.exports = { openVideo, crtFilter };
