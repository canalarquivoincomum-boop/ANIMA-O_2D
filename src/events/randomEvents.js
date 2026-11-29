import * as THREE from 'three';
import { bus } from '../core/events.js';
import { clamp } from '../core/rng.js';

// Acontecimentos aleatórios: dão vida ao mundo e viram "sinais" (omens) que as pessoas
// poderão interpretar quando a cultura e a crença existirem (fases futuras).
export class RandomEvents {
  constructor(ctx) {
    this.ctx = ctx;
    this.timer = ctx.rng.range(60, 140);
    this.flavorT = ctx.rng.range(10, 25);
    this.active = null;
    this.storm = null;
    this.star = null;
    this.rainbowT = 0;
    this.lastRain = 0;
    bus.on('lightning', () => {});
  }

  get env() { return this.ctx.env; }

  // Eventos disponíveis, com peso conforme estação e hora.
  catalog() {
    const c = this.ctx, h = c.clock.hour, season = c.clock.season, night = h > 21 || h < 5, day = h > 7 && h < 17;
    const w = c.env.weather;
    const calm = w.rain < 0.1;
    return [
      { k: 'rain', w: calm ? [1.6, 0.8, 1.4, 0.2][season] : 0 },
      { k: 'storm', w: calm && season !== 3 ? [0.5, 1.0, 0.5, 0][season] : 0 },
      { k: 'snow', w: calm && season === 3 ? 1.6 : 0 },
      { k: 'fog', w: calm && (h < 10 || h > 19) ? [0.7, 0.3, 1.5, 1.0][season] : 0 },
      { k: 'wind', w: calm ? 0.8 : 0 },
      { k: 'clear', w: !calm || w.cloud > 0.5 ? 1.5 : 0.3 },
      { k: 'star', w: night && w.cloud < 0.5 ? 2.2 : 0 },
      { k: 'eclipse', w: day && w.cloud < 0.5 && !this.eclipseT ? 0.07 : 0 },
    ];
  }

  trigger(k) {
    const c = this.ctx, env = c.env, rng = c.rng, season = c.clock.season;
    this.clearStorm();
    switch (k) {
      case 'clear': env.setWeather({ rain: 0, cloud: 0.12, fog: 0, wind: 0.25 }); c.log({ icon: '☀️', text: 'O céu abriu', key: 'clear', every: 30 }); break;
      case 'rain':
        env.setWeather({ rain: 0.5, cloud: 0.8, fog: 0.1, wind: 0.35 }); this.rainEnds = c.clock.t + rng.range(100, 220);
        c.log({ icon: season === 3 ? '🌨️' : '🌧️', text: season === 3 ? 'Começou a nevar' : 'Começou a chover', key: 'rain', every: 30 });
        this.reactPeople('🌧️', 0.5); this.speakSome(season === 3 ? 'snow' : 'rain', 0.2); break;
      case 'snow':
        env.setWeather({ rain: 0.55, cloud: 0.85, fog: 0.15, wind: 0.2 }); this.rainEnds = c.clock.t + rng.range(120, 260);
        c.log({ icon: '❄️', text: 'A neve cobre o mundo em silêncio', key: 'snow', every: 30 }); break;
      case 'storm':
        env.setWeather({ rain: 0.95, cloud: 1, fog: 0.2, wind: 0.85 }); this.rainEnds = c.clock.t + rng.range(80, 170);
        this.storm = { next: rng.range(2, 6) };
        c.log({ icon: '⛈️', text: 'Uma tempestade se aproxima', key: 'storm', every: 30 });
        this.reactPeople('😟', 0.6); this.speakSome('storm', 0.35); break;
      case 'fog':
        env.setWeather({ rain: 0, cloud: 0.5, fog: 0.9, wind: 0.1 }); this.fogEnds = c.clock.t + rng.range(120, 260);
        c.log({ icon: '🌫️', text: 'Uma neblina densa cobre a aldeia', key: 'fog', every: 30 }); break;
      case 'wind':
        env.setWeather({ rain: 0, cloud: 0.4, fog: 0, wind: 1 }); this.windEnds = c.clock.t + rng.range(80, 160);
        c.log({ icon: '💨', text: 'Um vento forte sopra sobre os campos', key: 'wind', every: 30 }); this.speakSome('strongWind', 0.2); break;
      case 'star': this.shootingStar(); break;
      case 'eclipse': this.startEclipse(); break;
    }
  }

  clearStorm() { this.storm = null; }

  update(dt) {
    const c = this.ctx, env = c.env, now = c.clock.t;
    // fim dos fenômenos de clima
    if (this.rainEnds && now > this.rainEnds) {
      const wasRain = env.weather.rain > 0.3;
      this.rainEnds = 0; this.storm = null;
      env.setWeather({ rain: 0, cloud: 0.25, fog: 0, wind: 0.25 });
      if (wasRain && c.clock.season !== 3) { env.rainbow = 1; this.rainbowT = 120; c.log({ icon: '🌈', text: 'A chuva passou e um arco-íris surgiu', key: 'rainbow', every: 60 }); this.reactPeople('🌈', 0.5, 'curiosity'); }
      else c.log({ icon: '🌤️', text: 'O tempo melhorou', key: 'clear', every: 30 });
    }
    if (this.fogEnds && now > this.fogEnds) { this.fogEnds = 0; env.setWeather({ fog: 0, cloud: 0.25 }); }
    if (this.windEnds && now > this.windEnds) { this.windEnds = 0; env.setWeather({ wind: 0.25 }); }
    if (this.rainbowT > 0) { this.rainbowT -= dt; if (this.rainbowT <= 0) env.rainbow = 0; }
    env.rainbow += ((this.rainbowT > 0 ? 1 : 0) - env.rainbow) * Math.min(1, dt * 0.3);

    // raios durante a tempestade
    if (this.storm) {
      this.storm.next -= dt;
      if (this.storm.next <= 0) {
        this.storm.next = c.rng.range(4, 14);
        const a = c.rng.range(0, Math.PI * 2), r = c.rng.range(8, 90);
        const st = c.rng.pick(c.settlements); env.strike(st.x + Math.cos(a) * r, st.z + Math.sin(a) * r, c.terrain);
      }
    }

    // eclipse
    if (this.eclipseT) {
      this.eclipseT -= dt;
      const total = 70, t = total - this.eclipseT;
      env.eclipse = clamp(Math.sin((t / total) * Math.PI) * 1.6, 0, 1);
      if (this.eclipseT <= 0) { this.eclipseT = 0; env.eclipse = 0; c.log({ icon: '☀️', text: 'A luz voltou ao mundo', key: 'eclipse_end', every: 10 }); }
    }
    // estrela cadente
    if (this.star) this.updateStar(dt);

    // sorteio do próximo acontecimento
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = c.rng.range(100, 320);
      const opt = c.rng.weighted(this.catalog().filter((o) => o.w > 0), (o) => o.w);
      if (opt) this.trigger(opt.k);
    }
    // miudezas do cotidiano
    this.flavorT -= dt;
    if (this.flavorT <= 0) { this.flavorT = c.rng.range(8, 24); this.flavor(); }
  }

  // Quem está acordado reage com um balão; traço de personalidade pondera quem reage.
  // alguns acordados comentam o fenômeno na própria língua
  speakSome(act, p = 0.35) {
    const c = this.ctx, awake = c.people.filter((o) => !o.dead && !o.inside && o.pose !== 'sleep' && o.pose !== 'fall' && o.age >= 3);
    for (const o of awake) if (c.rng.chance(p)) { c.later(c.rng.range(0.3, 3), () => { if (!o.dead) o.say(act, {}, c.near(o, 8)); }); }
  }

  reactPeople(icon, p, trait) {
    const c = this.ctx;
    for (const o of c.people) {
      if (o.dead || o.inside || o.pose === 'sleep' || o.pose === 'fall') continue;
      const w = trait ? 0.2 + o.traits[trait] * 0.8 : 1;
      if (c.rng.chance(p * w)) c.bubble(o, icon, 2.6 + c.rng.range(0, 1.5));
    }
  }

  flavor() {
    const c = this.ctx, awake = c.people.filter((o) => !o.dead && !o.inside && o.pose !== 'sleep' && o.pose !== 'fall');
    if (!awake.length) return;
    const o = c.rng.pick(awake), t = o.traits, h = c.clock.hour;
    const picks = [
      { w: 1, f: () => { c.bubble(o, '🤧', 1.8); o.mood -= 0.02; if (c.rng.chance(0.4)) c.log({ icon: '🤧', text: `${o.name} espirrou tão alto que os pássaros voaram`, key: 'sneeze', every: 90 }); } },
      { w: 0.5 + t.laziness + (h > 15 ? 0.6 : 0), f: () => { c.bubble(o, '🥱', 2); } },
      { w: t.humor * 1.6, f: () => { c.bubble(o, '🎵', 2.6); o.mood += 0.05; } },
      { w: t.curiosity * 1.6, f: () => { c.bubble(o, '🤔', 2.4); } },
      { w: 0.6, f: () => { c.bubble(o, '😋', 2.2); } },
      { w: t.humor, f: () => { o.laugh(2); c.bubble(o, '😂', 2); const near = awake.find((x) => x !== o && Math.hypot(x.x - o.x, x.z - o.z) < 6); if (near && c.rng.chance(0.5)) { near.laugh(1.8); c.bubble(near, '😄', 2); } } },
    ];
    c.rng.weighted(picks, (x) => Math.max(0.01, x.w)).f();
  }

  // ---- estrela cadente ----
  shootingStar() {
    const c = this.ctx, rng = c.rng, f = this.env.focus;
    const a = rng.range(0, Math.PI * 2);
    const start = new THREE.Vector3(f.x + Math.cos(a) * 900, 520 + rng.range(0, 250), f.z + Math.sin(a) * 900);
    const dir = new THREE.Vector3(-Math.cos(a) * 0.8 + rng.range(-0.3, 0.3), -0.18, -Math.sin(a) * 0.8 + rng.range(-0.3, 0.3)).normalize();
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)]);
    const line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xfff6d8, transparent: true, opacity: 1, fog: false }));
    line.frustumCulled = false;
    c.scene.add(line);
    this.star = { line, p: start, d: dir, life: 2.0, total: 2.0 };
    c.log({ icon: '🌠', text: 'Uma estrela cadente riscou o céu', key: 'star', every: 20 });
    const witnesses = c.people.filter((o) => !o.dead && !o.inside && o.pose !== 'sleep' && o.pose !== 'fall');
    for (const o of witnesses) { if (c.rng.chance(0.35 + o.traits.curiosity * 0.5)) { c.bubble(o, '😮', 3); o.lookAt = -0.4; } }
    this.speakSome('star', 0.3);
    bus.emit('omen', { type: 'shooting_star', witnesses: witnesses.map((o) => o.id) });
  }
  updateStar(dt) {
    const s = this.star;
    s.life -= dt;
    s.p.addScaledVector(s.d, 900 * dt);
    const a = s.p, b = a.clone().addScaledVector(s.d, -160);
    s.line.geometry.setFromPoints([a, b]);
    s.line.material.opacity = clamp(s.life / s.total * 1.5);
    if (s.life <= 0) { this.ctx.scene.remove(s.line); s.line.geometry.dispose(); this.star = null; }
  }

  // ---- eclipse ----
  startEclipse() {
    const c = this.ctx;
    this.eclipseT = 70;
    c.log({ icon: '🌑', text: 'A luz do dia se apagou. Algo cobre o sol!', key: 'eclipse', every: 10 });
    for (const o of c.people) { if (o.pose === 'sleep') continue; c.bubble(o, c.rng.chance(0.5 + (1 - o.traits.courage) * 0.4) ? '😨' : '😮', 4); }
    this.speakSome('sunGone', 0.4);
    bus.emit('omen', { type: 'eclipse', witnesses: c.people.map((o) => o.id) });
  }
}
