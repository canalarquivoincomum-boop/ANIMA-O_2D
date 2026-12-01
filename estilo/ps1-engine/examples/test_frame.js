// teste rápido: um quadro da cidade ao pôr do sol
const E = require('../src'); const fs = require('fs');
const W = 384, H = 216, fb = new E.Framebuffer(W, H), scene = new E.Scene(), city = E.City.build({ seed: 7 }); scene.add(city.node);
scene.env = { ...scene.env, skyTop: [70, 90, 190], skyHor: [250, 170, 120], fog: [236, 168, 130], ambient: [0.7, 0.62, 0.7], sun: [0.75, 0.55, 0.4], dir: [0.6, 0.45, 0.5] };
city.update(2); const cam = new E.Camera(); cam.pos = [-30, 3.2, 62]; cam.target = [40, 4, 58]; cam.fov = 70;
fb.sky(scene.env.skyTop, scene.env.skyHor, 0.52, 14, [96, 88, 100]); scene.render(fb, cam); fs.writeFileSync(process.argv[2] || '/tmp/f.png', E.encodePNG(fb.data, W, H, 4)); console.log('tris', scene.stats.tris);
