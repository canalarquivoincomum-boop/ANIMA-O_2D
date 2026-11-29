import { clamp } from '../core/rng.js';
import { gene } from './genome.js';

const TWO_PI = Math.PI * 2;
const inWindow = (h, a, b) => (a <= b ? h >= a && h < b : h >= a || h < b);

// Comportamento da Fase 1: rotina simples e personalizada (cada um tem seu ritmo e jeito).
// Nas próximas fases isto vira necessidades, emoções, memória e decisões sociais.
export class Brain {
  constructor(p) {
    this.p = p;
    const t = p.traits, g = p.genome;
    const chrono = gene(g, 'chronotype') - 0.5;
    this.sleepStart = 21 + chrono * 1.6 + (t.laziness - 0.5) * 1.4;
    this.sleepEnd = 5.7 + chrono * 1.2 + t.laziness * 1.5;
    this.gatherStart = 17.2 + (0.5 - t.sociability) * 1.4 - t.laziness * 0.5;
    this.state = 'idle';
    this.timer = p.ctx.rng.range(0.5, 4);
    this.mode = null;
    this.target = null;
    this.stuck = 0;
    this.chatT = p.ctx.rng.range(3, 10);
    this.kickCd = 0;
    this.flee = null;
    this.spot = null;
    this.chatWith = null;
  }

  currentMode(h) {
    if (inWindow(h, this.sleepStart, this.sleepEnd)) return 'sleep';
    if (inWindow(h, this.gatherStart, this.sleepStart)) return 'gather';
    return 'day';
  }

  // ---------- movimento ----------
  steer(dt, tx, tz, speedMul = 1) {
    const p = this.p, b = p.body, ctx = p.ctx, T = ctx.terrain;
    let dx = tx - b.x, dz = tz - b.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.45) return 'arrived';
    dx /= d; dz /= d;
    // evitar obstáculos (árvores, pedras, fogueira) e dar espaço aos outros
    let ax = 0, az = 0;
    const rep = (o, w) => {
      if (o === b) return;
      const ox = b.x - o.x, oz = b.z - o.z, od = Math.hypot(ox, oz) || 1e-3;
      const range = o.radius + b.radius + 0.7;
      if (od < range) { const f = ((range - od) / range) * w; ax += (ox / od) * f; az += (oz / od) * f; }
    };
    ctx.physics.staticHash.forNear(b.x, b.z, (o) => rep(o, 2.2));
    ctx.physics.dynHash.forNear(b.x, b.z, (o) => rep(o, 0.9));
    let vx = dx + ax, vz = dz + az;
    const vl = Math.hypot(vx, vz) || 1; vx /= vl; vz /= vl;
    const slope = T.slopeAt(b.x, b.z);
    let sp = p.phen.walkSpeed * speedMul * (1 - 0.5 * clamp(slope / 0.8));
    if (b.inWater) sp *= 0.55;
    sp *= d < 1.2 ? 0.6 + d * 0.3 : 1;
    const k = Math.min(1, dt * 7);
    b.vx += (vx * sp - b.vx) * k; b.vz += (vz * sp - b.vz) * k;
    if (Math.hypot(b.vx, b.vz) > 0.1) p.yaw = Math.atan2(b.vx, b.vz);
    // detectar travamento
    if (b.speed < sp * 0.25) this.stuck += dt; else this.stuck = Math.max(0, this.stuck - dt * 2);
    return this.stuck > 2.4 ? 'stuck' : 'walking';
  }

  stop(dt) {
    const b = this.p.body, k = Math.min(1, dt * 8);
    b.vx -= b.vx * k; b.vz -= b.vz * k;
  }

  freeSpot(cx, cz, rMin, rMax, tries = 14, angle = null) {
    const ctx = this.p.ctx, T = ctx.terrain, rng = ctx.rng;
    for (let i = 0; i < tries; i++) {
      const a = angle !== null ? angle + rng.gauss(0, 0.5) : rng.range(0, TWO_PI), r = rng.range(rMin, rMax);
      const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      if (!T.inBounds(x, z, 8) || T.slopeAt(x, z) > 0.5 || T.depthAt(x, z) > -0.3) continue;
      let blocked = false;
      ctx.physics.staticHash.forNear(x, z, (o) => { if (Math.hypot(o.x - x, o.z - z) < o.radius + 1.1) blocked = true; });
      if (!blocked) return { x, z };
    }
    return null;
  }

  setState(s, act, timer = 0) { this.state = s; this.p.activity = act; this.timer = timer; this.stuck = 0; }

  // ---------- ciclo principal ----------
  update(dt, ctx) {
    const p = this.p, b = p.body, t = p.traits, rng = ctx.rng;
    this.kickCd = Math.max(0, this.kickCd - dt);

    if (p.stunT > 0) { p.pose = 'fall'; p.activity = 'Atordoado'; this.stop(dt); return; }
    if (p.pose === 'fall') { p.pose = 'stand'; this.setState('idle', 'Levantando', 1.2); }

    if (this.flee) {
      this.flee.t -= dt;
      const dx = b.x - this.flee.x, dz = b.z - this.flee.z, d = Math.hypot(dx, dz) || 1;
      p.pose = 'stand'; p.activity = 'Fugindo assustado';
      this.steer(dt, b.x + (dx / d) * 10, b.z + (dz / d) * 10, 1.7);
      if (this.flee.t <= 0) { this.flee = null; this.setState('idle', 'Recuperando o fôlego', 3); }
      return;
    }

    const h = ctx.clock.hour;
    const mode = this.currentMode(h);
    if (mode !== this.mode) { this.mode = mode; this.spot = null; this.onMode(mode); }

    if (mode === 'sleep') return this.doSleep(dt);
    if (mode === 'gather') return this.doGather(dt);
    return this.doDay(dt);
  }

  onMode(mode) {
    const p = this.p, ctx = p.ctx, f = ctx.fire;
    if (p.pose === 'sleep' || p.pose === 'sit') p.pose = 'stand';
    if (mode === 'sleep') {
      this.spot = this.freeSpot(f.x, f.z, 7, 13, 18, p.homeAngle);
      this.setState('goSleep', 'Indo dormir', 0);
      this.sleepWalk = 0;
    } else if (mode === 'gather') {
      this.spot = this.freeSpot(f.x, f.z, 2.4, 3.9, 20, p.homeAngle + ctx.rng.gauss(0, 1.2));
      this.setState('goGather', 'Indo para a fogueira', 0);
      this.gatherWalk = 0;
    } else {
      this.setState('idle', 'Acordando', ctx.rng.range(1, 6));
      if (p.traits.laziness > 0.65) this.timer += ctx.rng.range(2, 8);
    }
  }

  doSleep(dt) {
    const p = this.p, ctx = p.ctx;
    if (this.state === 'goSleep') {
      this.sleepWalk += dt;
      const s = this.spot || { x: ctx.fire.x + 8, z: ctx.fire.z + 8 };
      const r = this.steer(dt, s.x, s.z);
      if (r === 'arrived' || r === 'stuck' || this.sleepWalk > 50) { this.setState('sleeping', 'Dormindo'); p.pose = 'sleep'; }
    } else { this.stop(dt); p.pose = 'sleep'; p.activity = 'Dormindo'; p.mood = clamp(p.mood + dt * 0.002, -1, 1); }
  }

  doGather(dt) {
    const p = this.p, ctx = p.ctx, f = ctx.fire, rng = ctx.rng;
    if (this.state === 'goGather') {
      this.gatherWalk += dt;
      const s = this.spot || { x: f.x + 3, z: f.z };
      const r = this.steer(dt, s.x, s.z);
      if (r === 'arrived' || this.gatherWalk > 60) { this.setState('sitting', 'Sentado junto ao fogo'); p.pose = 'sit'; this.chatT = rng.range(2, 8); }
      else if (r === 'stuck') { this.spot = this.freeSpot(f.x, f.z, 2.6, 4.5, 20); this.stuck = 0; }
      return;
    }
    // sentado: olha para o fogo e conversa
    this.stop(dt);
    p.pose = 'sit';
    p.yaw = Math.atan2(f.x - p.body.x, f.z - p.body.z);
    this.chatT -= dt;
    p.activity = this.chatWith ? 'Conversando' : 'Sentado junto ao fogo';
    if (this.chatT <= 0) {
      this.chatT = rng.range(5, 13) * (1.4 - p.traits.sociability);
      const mate = this.findChatMate();
      if (mate) {
        this.chatWith = mate; mate.brain.chatWith = p;
        p.activity = 'Conversando';
        ctx.bubble(p, '💬', 2.4);
        p.lookAt = clamp(Math.atan2(mate.x - p.x, mate.z - p.z) - p.yaw, -1.2, 1.2);
        ctx.later(1.0, () => {
          if (p.pose !== 'sit') { this.chatWith = null; mate.brain.chatWith = null; return; }
          const funny = p.traits.humor * 0.55 + mate.traits.humor * 0.25 + (p.mood + mate.mood) * 0.1 + 0.1;
          ctx.bubble(mate, '💬', 2);
          if (rng.chance(funny)) {
            p.laugh(2.6); mate.laugh(2.6); ctx.bubble(mate, '😂', 2.2); ctx.bubble(p, '😄', 2.2);
            ctx.log({ icon: '😂', text: `${mate.name} e ${p.name} riram juntos à beira do fogo`, key: 'laugh', every: 40 });
            this.spreadLaugh(mate);
          }
          this.chatWith = null; mate.brain.chatWith = null; p.lookAt = 0;
        });
      } else p.lookAt = 0;
    }
  }

  findChatMate() {
    const p = this.p; let best = null, bd = 6;
    for (const o of p.ctx.people) {
      if (o === p || o.pose !== 'sit' || o.brain.chatWith) continue;
      const d = Math.hypot(o.x - p.x, o.z - p.z);
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  }

  spreadLaugh(src) {
    const rng = this.p.ctx.rng;
    for (const o of this.p.ctx.people) {
      if (o === src || o === this.p || o.pose !== 'sit') continue;
      if (Math.hypot(o.x - src.x, o.z - src.z) < 7 && rng.chance(0.25 + o.traits.humor * 0.5)) { o.laugh(2.2); }
    }
  }

  doDay(dt) {
    const p = this.p, ctx = p.ctx, rng = ctx.rng;
    const b = p.body;
    switch (this.state) {
      case 'idle':
        this.stop(dt); p.pose = 'stand';
        p.lookAt = Math.sin(ctx.clock.t * 0.7 + p.id) * 0.6;
        this.timer -= dt;
        if (this.timer <= 0) this.pickActivity();
        break;
      case 'roam': {
        p.pose = 'stand'; p.lookAt = 0;
        const r = this.steer(dt, this.target.x, this.target.z);
        if (r === 'arrived') this.setState('idle', 'Observando em volta', rng.range(1.5, 7));
        else if (r === 'stuck') this.setState('idle', 'Procurando outro caminho', rng.range(0.5, 2));
        break;
      }
      case 'rest':
        this.stop(dt); p.pose = 'sit'; p.lookAt = Math.sin(ctx.clock.t * 0.3 + p.id) * 0.8;
        this.timer -= dt;
        if (this.timer <= 0) { p.pose = 'stand'; this.setState('idle', 'Levantando', rng.range(1, 3)); }
        break;
      case 'play': {
        p.pose = 'stand'; p.lookAt = 0;
        const ball = this.ball;
        if (!ball || !ctx.props.dynamics.includes(ball)) { this.setState('idle', 'Procurando o que fazer', 1); break; }
        this.timer -= dt;
        const bb = ball.body, d = Math.hypot(bb.x - b.x, bb.z - b.z);
        this.steer(dt, bb.x, bb.z, 1.5);
        if (d < b.radius + ball.r + 0.35 && this.kickCd <= 0) {
          let ang = rng.range(0, TWO_PI);
          const friends = ctx.people.filter((o) => o !== p && Math.hypot(o.x - b.x, o.z - b.z) < 18 && o.pose === 'stand');
          if (friends.length && rng.chance(0.7)) { const fr = rng.pick(friends); ang = Math.atan2(fr.z - b.z, fr.x - b.x); }
          const power = (3 + rng.float() * 3.5) * (0.6 + p.phen.strength / 100);
          bb.vx += Math.cos(ang) * power; bb.vz += Math.sin(ang) * power; bb.vy = 1.5 + rng.float() * 1.5; bb.grounded = false;
          this.kickCd = 1.1;
          ctx.bubble(p, '⚽', 1.4);
          if (rng.chance(0.3)) p.laugh(1.5);
        }
        if (this.timer <= 0) { p.pose = 'stand'; this.setState('idle', 'Cansou de brincar', rng.range(1, 3)); }
        break;
      }
    }
  }

  pickActivity() {
    const p = this.p, ctx = p.ctx, rng = ctx.rng, t = p.traits, f = ctx.fire;
    const balls = ctx.props.dynamics.filter((d) => d.kind === 'ball' && Math.hypot(d.body.x - p.x, d.body.z - p.z) < 40);
    const options = [
      { k: 'roam', w: 1.1 - t.laziness * 0.6 },
      { k: 'rest', w: 0.3 + t.laziness * 1.6 },
      { k: 'idle', w: 0.5 },
      { k: 'play', w: balls.length ? (p.phen.isChild ? 3 : 0.3 + t.sociability * 1.0 + t.humor * 0.5) : 0 },
      { k: 'far', w: t.wanderlust > 0.62 ? (t.wanderlust - 0.5) * 0.7 : 0 },
    ];
    const o = rng.weighted(options, (x) => Math.max(0.0001, x.w));
    if (o.k === 'roam' || o.k === 'far') {
      const far = o.k === 'far';
      const R = far ? rng.range(55, 130) : 14 + t.curiosity * 40 + rng.range(0, 14);
      const s = this.freeSpot(far ? p.x : f.x, far ? p.z : f.z, far ? R * 0.6 : 4, R, 16);
      if (s) {
        this.target = s;
        this.setState('roam', far ? 'Explorando lugares distantes' : 'Caminhando');
        if (far) ctx.log({ icon: '🧭', text: `${p.name} sentiu vontade de conhecer o que há além da aldeia`, key: `far${p.id}`, every: 120 });
      } else this.setState('idle', 'Pensativo', 2);
    } else if (o.k === 'rest') {
      this.setState('rest', t.laziness > 0.6 ? 'Descansando (de novo...)' : 'Descansando', rng.range(6, 18) * (0.6 + t.laziness));
    } else if (o.k === 'play') {
      this.ball = rng.pick(balls);
      this.setState('play', 'Brincando com a bola', rng.range(14, 40));
    } else this.setState('idle', 'Olhando em volta', rng.range(2, 6));
  }

  // chamado por eventos de fora
  startFlee(x, z, seconds) { this.flee = { x, z, t: seconds }; this.p.pose = 'stand'; }
}
