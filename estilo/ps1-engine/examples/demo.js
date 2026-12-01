'use strict';
// DEMO — "LEONIDA 3D" no PS1: título, voo ao pôr do sol, perseguição, a pé com HUD e noite com neon.
const preset = 'wide', duration = 26, gameFps = 15;
function setup({ E, W, H }) {
  const { Scene, Node, Material, Camera, Textures: T, Models, City, Framebuffer, spline, clamp, ease, lerp } = E; const { hud } = require('../src/hud');
  const SUNSET = { skyTop: [58, 76, 170], skyHor: [255, 160, 110], fog: [238, 160, 128], fogNear: 28, fogFar: 108, ambient: [0.72, 0.64, 0.72], sun: [0.78, 0.55, 0.4], dir: [0.6, 0.45, 0.5] };
  const NIGHT = { skyTop: [4, 6, 26], skyHor: [58, 30, 86], fog: [34, 22, 60], fogNear: 22, fogFar: 92, ambient: [0.9, 0.9, 1.0], sun: [0.1, 0.1, 0.2], dir: [0.3, 0.8, 0.3] };
  function world(night, seed) { const s = new Scene(), c = City.build({ night, seed, cars: night ? 14 : 26 }); s.add(c.node); s.env = { ...s.env, ...(night ? NIGHT : SUNSET) };
    const hero = Models.car([214, 36, 40]); s.add(hero);
    const sun = new Node({ sprite: { tex: T.sunSprite(), w: night ? 0.1 : 34, h: 34, unlit: true, fog: false } }); const moon = new Node({ sprite: { tex: T.sunSprite(), w: 18, h: 18, unlit: true, fog: false } }); s.add(sun); if (night) s.add(moon);
    const clouds = []; for (let i = 0; i < 7; i++) { const cl = new Node({ sprite: { tex: T.cloud(i + 3), w: 38, h: 19, unlit: true, fog: false, alpha: 1 } }); s.add(cl); clouds.push(cl); }
    const npcs = []; for (let i = 0; i < 6; i++) { const h = Models.human({ shirt: [[200, 60, 80], [60, 180, 140], [230, 200, 60], [90, 90, 220], [240, 140, 50], [160, 80, 200]][i], pants: [[40, 40, 70], [90, 70, 50]][i % 2], skin: [[222, 170, 130], [180, 120, 90], [120, 80, 60]][i % 3] }); s.add(h); npcs.push(h); }
    return { s, c, hero, sun, moon, clouds, npcs };
  }
  const D = world(false, 7), N = world(true, 11), cam = new Camera();
  const hero = Models.human({ shirt: [40, 120, 220], pants: [30, 30, 50], hair: [30, 20, 16] }), lucia = Models.human({ shirt: [230, 80, 120], pants: [220, 220, 230], skin: [190, 130, 100], hair: [20, 14, 14] });
  D.s.add(hero); N.s.add(lucia); const nightHero = Models.human({ shirt: [40, 120, 220], pants: [30, 30, 50], hair: [30, 20, 16] }); N.s.add(nightHero);
  const sky = (W_, e, below) => W_.fb.sky(e.skyTop, e.skyHor, 0.52, 14, below);
  const heroCar = (w, t, x0, spd, z, tt) => { const x = x0 + spd * tt; w.hero.pos = [x, 0, z + Math.sin(tt * 0.9) * 0.5]; w.hero.rot[1] = Math.sin(tt * 0.9) * 0.05; for (const k of w.hero.children) if (k.name === 'wheel') k.rot[2] = -tt * spd * 2.4; return w.hero.pos; };
  const place = (w, cam_) => { const d = [0.8, 0.22, -0.55]; w.sun.pos = [cam_.pos[0] + d[0] * 95, 14 + d[1] * 30, cam_.pos[2] + d[2] * 95]; w.moon.pos = [cam_.pos[0] - 40, 40, cam_.pos[2] - 60]; w.clouds.forEach((c, i) => { c.pos = [cam_.pos[0] + 80 * Math.cos(i * 0.95 + 0.4), 36 + (i % 3) * 7, cam_.pos[2] + 80 * Math.sin(i * 0.95 + 0.4)]; }); };
  const crowd = (w, t, base, lane) => w.npcs.forEach((n, i) => { const ph = t * 5.2 + i * 1.3, spd = 1.7 + (i % 3) * 0.3, dir = i % 2 ? 1 : -1; n.pos = [base + ((i * 17 + spd * dir * t) % 70), 0, lane + (i % 2 ? 1.2 : -1.2) + (i > 2 ? 60 : 0)]; n.rot[1] = dir > 0 ? Math.PI / 2 : -Math.PI / 2; n.walk(ph, 1); });
  const render = (w, t_, cam_, below) => { const fbx = w.fb; w.fb.sky(w.s.env.skyTop, w.s.env.skyHor, 0.52, 14, below); w.s.render(fbx, cam_); };
  D.fb = N.fb = null;
  return function frame(t, fb) {
    D.fb = fb; N.fb = fb; fb.clear(0, 0, 0);
    if (t < 3.0) {                                              // 1) tela de carregamento + título
      const k = t / 3.0, sc = 6, title = 'LEONIDA', tw = fb.textWidth(title, sc), a = clamp((t - 0.7) / 0.7), x = Math.floor((W - tw) / 2), y = Math.floor(H / 2 - 26);
      if (a > 0) { fb.text(title, x, y, { scale: sc, color: [255 * a, 214 * a, 70 * a], shadow: [180 * a, 24 * a, 60 * a] }); const s2 = 'ONE MORE JOB', w2 = fb.textWidth(s2, 2); fb.text(s2, Math.floor((W - w2) / 2), y + 56, { scale: 2, color: [120 * a, 224 * a, 255 * a], shadow: [0, 30 * a, 60 * a] }); }
      fb.text('LOADING', 8, H - 22, { color: [200, 200, 200] }); fb.rect(8, H - 12, 120, 5, [60, 60, 60]); fb.rect(8, H - 12, Math.floor(120 * ease(clamp(k * 1.1))), 5, [240, 240, 240]); return;
    }
    if (t < 9.5) {                                              // 2) voo pelo pôr do sol
      const tt = t - 3.0, u = tt / 6.5; D.c.update(t); cam.pos = [lerp(-95, 70, u), lerp(3.4, 8.5, ease(u)), 62 + Math.sin(u * 3) * 1.5]; cam.target = [cam.pos[0] + 40, 3.8 + u * 3, 62 - Math.sin(u * 3) * 3 + 6]; cam.fov = 72; place(D, cam); D.hero.visible = false; hero.visible = false; D.npcs.forEach(n => n.visible = false);
      render(D, t, cam, [92, 84, 96]); fb.text('LEONIDA - 1986', 8, 8, { color: [255, 255, 255], shadow: [0, 0, 0] }); return;
    }
    if (t < 15.5) {                                             // 3) perseguição (câmera atrás do carro)
      const tt = t - 9.5; D.c.update(t); D.hero.visible = true; const p = heroCar(D, t, -40, 24, 62.6, tt); D.npcs.forEach(n => n.visible = false); hero.visible = false;
      const shake = Math.sin(tt * 40) * 0.04; cam.pos = [p[0] - 9.5, 3.7 + shake, p[2] + Math.sin(tt * 0.9) * 1.1]; cam.target = [p[0] + 8, 1.5, p[2]]; cam.fov = 70 + Math.sin(tt * 2) * 1.2; place(D, cam);
      render(D, t, cam, [92, 84, 96]); hud(fb, { money: 1280 + tt * 20, health: 0.85, stars: tt > 2 ? 3 : 1, minimap: { x: p[0], z: p[2], yaw: -Math.PI / 2 }, caption: tt > 1.2 && tt < 4.4 ? 'GET AWAY FROM THE COPS!' : '' }); return;
    }
    if (t < 20.5) {                                             // 4) a pé, terceira pessoa
      const tt = t - 15.5; D.c.update(t); D.hero.visible = false; D.npcs.forEach(n => n.visible = true); hero.visible = true; const x = -5 + tt * 3.1; hero.pos = [x, 0, 70]; hero.rot[1] = Math.PI / 2; hero.walk(tt * 6.2, 1); crowd(D, t, -30, 69);
      cam.pos = [x - 6.5, 2.7, 70 + 2.2 + Math.sin(tt * 0.6) * 0.5]; cam.target = [x + 3, 1.7, 70]; cam.fov = 66; place(D, cam); render(D, t, cam, [96, 88, 100]); hud(fb, { money: 1650, health: 1, stars: 0, minimap: { x, z: 70, yaw: -Math.PI / 2 }, caption: tt < 3.5 ? 'PRESS X TO ENTER VEHICLE' : '' }); return;
    }
    {                                                           // 5) noite com neon: órbita em volta do carro
      const tt = t - 20.5; N.c.update(t); N.hero.visible = true; N.hero.pos = [70, 0, 62.6]; N.hero.rot[1] = 0.3; hero.visible = false; D.s.visible = false; nightHero.pos = [67.4, 0, 65.6]; nightHero.rot[1] = -2.2; nightHero.walk(0, 0); lucia.pos = [72.5, 0, 65.4]; lucia.rot[1] = 2.4; lucia.walk(0, 0);
      N.npcs.forEach(n => n.visible = false); const ang = tt * 0.5 + 0.4; cam.pos = [70 + Math.cos(ang) * 13, 3 + tt * 0.25, 62.6 + Math.sin(ang) * 13]; cam.target = [70, 1.6, 62.6]; cam.fov = 64; place(N, cam);
      N.fb = fb; fb.sky(NIGHT.skyTop, NIGHT.skyHor, 0.52, 14, [20, 16, 36]); N.s.render(fb, cam);
      const k = clamp((t - 24.0) / 1.6); if (k > 0) { fb.rect(0, 0, W, H, [0, 0, 0], k); const m = 'TO BE CONTINUED'; fb.text(m, Math.floor((W - fb.textWidth(m, 2)) / 2), Math.floor(H / 2 - 7), { scale: 2, color: [255, 255, 255].map(v => v * k), shadow: [0, 0, 0] }); }
    }
  };
}
module.exports = { preset, duration, gameFps, setup };
