import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CONFIG } from './config.js';
import { RNG, clamp } from './core/rng.js';
import { Clock } from './core/clock.js';
import { bus } from './core/events.js';
import { Terrain } from './world/terrain.js';
import { Environment } from './world/environment.js';
import { Grass, Water } from './world/vegetation.js';
import { Props } from './world/props.js';
import { Campfire } from './world/campfire.js';
import { Physics } from './physics/physics.js';
import { Phonology } from './language/phonology.js';
import { foundVillage } from './people/population.js';
import { RandomEvents } from './events/randomEvents.js';
import { UI } from './ui/ui.js';

const TERRAIN_TOOLS = ['raise', 'lower', 'flatten', 'smooth'];
const BRUSH_TOOLS = [...TERRAIN_TOOLS, 'remove', 'push', 'tree', 'rock', 'lightning'];
const KIND_LABEL = { tree: 'numa árvore', rock: 'numa pedra', log: 'num tronco', boulder: 'num rochedo', ball: 'na bola', fire: 'na fogueira' };

export class Game {
  constructor() {
    const params = new URLSearchParams(location.search);
    this.seed = params.has('seed') ? Number(params.get('seed')) >>> 0 : Math.floor(Math.random() * 1e9);
    this.rng = new RNG(this.seed);

    // ---- renderização ----
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    document.body.prepend(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.25, 7000);
    this.camera.position.set(11, 5.2, 13);

    // ---- mundo ----
    this.clock = new Clock(CONFIG.time);
    this.terrain = new Terrain(CONFIG.world, this.rng.fork());
    this.physics = new Physics(this.terrain, CONFIG.physics);
    this.env = new Environment(this.scene, this.renderer, this.camera);
    this.env.terrainRef = this.terrain;
    this.scene.add(this.terrain.mesh); this.env.registerTint(this.terrain.material);
    this.water = new Water(this.terrain, this.env); this.scene.add(this.water.mesh);
    this.grass = new Grass(this.terrain, this.env); this.scene.add(this.grass.mesh);
    this.props = new Props(this.scene, this.terrain, this.physics, this.env, this.rng.fork());
    this.fire = new Campfire(this.scene, this.terrain, this.physics, 0, 0);
    this.grass.fire = this.fire;
    this.props.populate({ x: 0, z: 0 });

    // ---- contexto compartilhado pelos sistemas ----
    this.timers = [];
    this.logTimes = new Map();
    this.speed = 1; this.paused = false; this.acc = 0; this.fps = 60; this._fpsT = 0; this._fpsN = 0;
    this.ctx = {
      scene: this.scene, terrain: this.terrain, physics: this.physics, props: this.props, clock: this.clock, rng: this.rng,
      env: this.env, fire: this.fire, era: 0, people: [], phon: new Phonology(this.rng.fork()),
      bubble: (person, text, dur = 2.5) => bus.emit('bubble', { person, text, dur }),
      log: (o) => this.log(o),
      later: (sec, fn) => this.timers.push({ t: sec, fn }),
    };
    this.people = this.ctx.people = foundVillage(this.ctx, CONFIG.people.families);
    for (let i = 0; i < 2; i++) this.props.spawnDynamic('ball', 5 + i * 2, 5 - i);
    this.events = new RandomEvents(this.ctx);
    this.physics.onCollision = (a, b, rel, j) => this.onCollision(a, b, rel, j);
    bus.on('lightning', (e) => this.onLightning(e));

    // ---- câmera e entrada ----
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 2.2, 0);
    this.controls.enableDamping = true; this.controls.dampingFactor = 0.09;
    this.controls.maxPolarAngle = Math.PI * 0.485; this.controls.minDistance = 2.5; this.controls.maxDistance = 260;
    this.controls.mouseButtons = { LEFT: -1, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.ROTATE };
    this.controls.zoomSpeed = 1.1;
    this.controls.update();

    this.tool = 'observe'; this.brush = 8; this.power = 1;
    this.selected = null; this.hovered = null; this.following = false;
    this.pointer = new THREE.Vector2(); this.pointerDown = false; this.pointerInside = false;
    this.ray = new THREE.Raycaster(); this.hit = null; this.strokeTarget = 0; this.holdT = 0; this.grassDirty = 0; this.keys = new Set();

    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.68, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd36b, transparent: true, opacity: 0.9, depthWrite: false }));
    this.ring.visible = false; this.scene.add(this.ring);
    this.cursor = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 72 }, () => new THREE.Vector3())), new THREE.LineBasicMaterial({ color: 0xffb454 }));
    this.cursor.frustumCulled = false; this.cursor.visible = false; this.scene.add(this.cursor);

    this.ui = new UI(this);
    this.ui.setTool(this.tool); this.ui.setBrush(this.brush);
    this.bindInput();
    this.grass.rebuild(0, 0);
    this.last = performance.now();
    this.frames = 0;
    requestAnimationFrame((t) => this.frame(t));
  }

  // ---------- utilidades ----------
  log(o) {
    if (o.key) {
      const last = this.logTimes.get(o.key);
      if (last !== undefined && this.clock.t - last < (o.every || 0)) return;
      this.logTimes.set(o.key, this.clock.t);
    }
    bus.emit('log', { icon: o.icon, text: o.text, stamp: this.clock.stamp() });
  }
  setSpeed(v) { if (v === 0) this.paused = true; else { this.paused = false; this.speed = v; } }
  setEra(e) { this.ctx.era = e; for (const p of this.people) p.refresh(); this.log({ icon: '🧵', text: ['Os povos se vestem de peles e couro', 'Aprenderam a tecer fibras', 'Dominam o tingimento e os adornos'][e] }); }
  setTool(t) { this.tool = t; this.ui.setTool(t); this.cursor.visible = BRUSH_TOOLS.includes(t); this.strokeTarget = null; }
  setBrush(r) { this.brush = clamp(r, 2, 30); this.ui.setBrush(this.brush); }
  select(p) { this.selected = p || null; this.ring.visible = !!p; if (!p) this.following = false; }
  toggleFollow() { this.following = !!this.selected && !this.following; }

  // ---------- física: reações às colisões ----------
  onCollision(a, b, rel, j) {
    const pairs = [[a, b], [b, a]];
    for (const [x, y] of pairs) {
      if (x.kind !== 'person') continue;
      const p = x.owner;
      if (p.stunT > 0 || p.pose === 'sleep') continue;
      const thr = 55 + 110 * p.phen.agility;
      if (j > thr && this.rng.chance(0.55)) {
        const what = y.kind === 'person' ? `em ${y.owner.name}` : KIND_LABEL[y.kind] || 'em algo';
        p.stun(1.2 + this.rng.float() * 1.4, `tropeçou ${what}`);
        for (const o of this.people) {
          if (o === p || o.pose === 'sleep' || o.pose === 'fall') continue;
          if (Math.hypot(o.x - p.x, o.z - p.z) < 9 && this.rng.chance(0.12 + o.traits.humor * 0.55)) { o.laugh(2); this.ctx.bubble(o, '😂', 2); }
        }
      }
    }
  }

  onLightning({ x, z }) {
    const R = this.ctx, rng = this.rng;
    for (const p of this.people) {
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < 7) {
        const k = 8 / Math.max(1, d);
        p.body.vx += ((p.x - x) / (d || 1)) * k; p.body.vz += ((p.z - z) / (d || 1)) * k;
        p.stun(3.2, 'foi derrubado pelo estrondo de um raio'); p.brain.startFlee(x, z, 6 + rng.range(0, 4)); p.brain.flee.t += 3.2;
      } else if (d < 45) {
        const brave = p.traits.courage;
        R.bubble(p, brave < 0.5 ? '😱' : '😮', 2.6);
        if (brave < 0.4 && p.pose !== 'sleep' && d < 32) p.brain.startFlee(x, z, 4 + rng.range(0, 3));
      }
    }
    this.physics.query(x, z, 9, (b) => {
      if (b.isStatic || b.kind === 'person') return;
      const d = Math.hypot(b.x - x, b.z - z) || 1;
      b.vx += ((b.x - x) / d) * 6; b.vz += ((b.z - z) / d) * 6; b.vy = 3; b.grounded = false;
    });
    const tree = this.props.statics.filter((e) => (e.type === 'conifer' || e.type === 'broadleaf') && Math.hypot(e.x - x, e.z - z) < 3.6)
      .sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
    if (tree) {
      this.props.removeStatic(tree);
      const lg = this.props.spawnDynamic('log', tree.x, tree.z);
      lg.body.vy = 4; lg.body.vx = rng.range(-2, 2); lg.body.vz = rng.range(-2, 2);
      this.log({ icon: '🌳', text: 'Um raio partiu uma árvore ao meio!', key: 'bolt_tree', every: 10 });
    }
  }

  // ---------- entrada ----------
  bindInput() {
    const cv = this.renderer.domElement;
    addEventListener('resize', () => {
      this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix();
      this.renderer.setSize(innerWidth, innerHeight);
    });
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    cv.addEventListener('pointermove', (e) => { this.setPointer(e); this.pointerInside = true; });
    cv.addEventListener('pointerleave', () => { this.pointerInside = false; });
    cv.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      cv.setPointerCapture?.(e.pointerId);
      this.setPointer(e); this.pointerDown = true; this.holdT = 0;
      this.updateHit();
      this.onPress();
    });
    addEventListener('pointerup', () => { this.pointerDown = false; this.strokeTarget = null; });
    addEventListener('keydown', (e) => {
      if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      if (k === ' ') { this.paused = !this.paused; e.preventDefault(); }
      else if (k === 'f') this.toggleFollow();
      else if (k === 'escape') this.select(null);
      else if (k === '[') this.setBrush(this.brush - 1.5);
      else if (k === ']') this.setBrush(this.brush + 1.5);
      else if (['1', '2', '3', '4'].includes(k)) this.setSpeed([1, 4, 16, 64][+k - 1]);
      else if (k === 'v') this.setTool('observe');
      else this.keys.add(k);
    });
    addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
  }

  setPointer(e) {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  }

  updateHit() {
    this.ray.setFromCamera(this.pointer, this.camera);
    this.hit = this.terrain.raycast(this.ray.ray);
  }

  pickPerson() {
    this.ray.setFromCamera(this.pointer, this.camera);
    const ray = this.ray.ray, c = new THREE.Vector3();
    let best = null, bd = Infinity;
    for (const p of this.people) {
      c.set(p.x, p.body.y + p.phen.heightM * 0.5, p.z);
      const r = Math.max(0.5, p.phen.heightM * 0.45);
      if (ray.distanceSqToPoint(c) < r * r) {
        const d = ray.origin.distanceToSquared(c);
        if (d < bd) { bd = d; best = p; }
      }
    }
    return best;
  }

  onPress() {
    const t = this.tool, h = this.hit;
    if (t === 'observe') { this.select(this.pickPerson()); return; }
    if (!h) return;
    if (t === 'flatten') this.strokeTarget = h.y;
    this.applyPoint(h, true);
  }

  // Ferramentas "de ponto": acontecem uma vez no clique (ou continuamente ao segurar, quando faz sentido).
  applyPoint(h, first) {
    const t = this.tool, T = this.terrain, rng = this.rng;
    const spot = () => {
      if (first) return { x: h.x, z: h.z };
      const a = rng.range(0, Math.PI * 2), r = Math.sqrt(rng.float()) * this.brush;
      return { x: h.x + Math.cos(a) * r, z: h.z + Math.sin(a) * r };
    };
    if (t === 'tree') { const s = spot(); if (T.depthAt(s.x, s.z) < -0.35 && T.inBounds(s.x, s.z, 5)) this.props.plantTree(s.x, s.z); }
    else if (t === 'rock') { const s = spot(); if (T.inBounds(s.x, s.z, 5)) this.props.placeRock(s.x, s.z); }
    else if (first && (t === 'ball' || t === 'log' || t === 'boulder')) {
      const o = this.props.spawnDynamic(t, h.x, h.z); o.body.y = h.y + 2.2; o.body.grounded = false;
    } else if (first && t === 'push') this.shockwave(h);
    else if (first && t === 'lightning') this.env.strike(h.x, h.z, T);
  }

  shockwave(h) {
    const R = this.brush * 1.6 + 4, power = this.power;
    this.physics.query(h.x, h.z, R, (b) => {
      if (b.isStatic) return;
      const dx = b.x - h.x, dz = b.z - h.z, d = Math.hypot(dx, dz) || 0.1;
      const falloff = 1 - Math.min(1, d / R);
      const dv = Math.min(14, (11 * power * falloff) / Math.sqrt(Math.max(1, b.mass / 20)));
      b.vx += (dx / d) * dv; b.vz += (dz / d) * dv; b.vy = dv * 0.45; b.grounded = false;
      if (b.kind === 'person' && dv > 3.2) b.owner.stun(1.5 + dv * 0.15, 'foi atirado por uma força invisível');
    });
    this.log({ icon: '👋', text: 'Uma força invisível varreu o chão', key: 'push', every: 8 });
  }

  // ---------- simulação ----------
  simStep(dt) {
    this.clock.advance(dt);
    for (let i = this.timers.length - 1; i >= 0; i--) { this.timers[i].t -= dt; if (this.timers[i].t <= 0) { const f = this.timers[i].fn; this.timers.splice(i, 1); f(); } }
    const h = this.clock.hour;
    this.fire.setLit(h > 16.3 || h < 6.4 || this.env.weather.cloud > 0.9);
    for (const p of this.people) p.update(dt);
    this.physics.step(dt);
    this.events.update(dt);
  }

  frame(now) {
    requestAnimationFrame((t) => this.frame(t));
    const dtReal = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    this._fpsT += dtReal; this._fpsN++;
    if (this._fpsT > 0.5) { this.fps = Math.round(this._fpsN / this._fpsT); this._fpsT = 0; this._fpsN = 0; }

    const step = CONFIG.sim.step;
    if (!this.paused) {
      this.acc += dtReal * this.speed;
      let n = 0;
      while (this.acc >= step && n < CONFIG.sim.maxStepsPerFrame) { this.simStep(step); this.acc -= step; n++; }
      if (n >= CONFIG.sim.maxStepsPerFrame) this.acc = 0;
    }
    const alpha = this.paused ? 1 : clamp(this.acc / step);
    const dtVis = this.paused ? 0 : dtReal * Math.min(this.speed, 3);

    this.handleHeldTools(dtReal);
    this.moveCamera(dtReal);
    for (const p of this.people) p.syncMesh(dtVis, alpha);
    this.props.update(dtVis, alpha);
    this.fire.update(this.paused ? 0 : dtReal);
    this.water.update(dtReal);
    this.env.update(this.paused ? 0 : dtReal, this.clock, this.controls.target);
    this.grass.update(dtReal, this.controls.target);
    this.updateOverlays();
    this.ui.frame(dtReal);
    this.renderer.render(this.scene, this.camera);
    if (++this.frames === 3) this.ui.hideBanner();
  }

  handleHeldTools(dt) {
    const t = this.tool;
    if (!this.pointerDown && !this.pointerInside) return;
    if (!this.pointerDown) { this.updateHit(); return; }
    this.updateHit();
    const h = this.hit;
    if (t === 'observe' || !h) return;
    if (TERRAIN_TOOLS.includes(t)) {
      const region = this.terrain.modify(h.x, h.z, this.brush, 2.4 * this.power * dt, t, this.strokeTarget ?? h.y);
      if (region) this.onTerrainChanged(region);
    } else if (t === 'remove') {
      this.props.removeNear(h.x, h.z, this.brush);
    } else if (t === 'tree' || t === 'rock') {
      this.holdT += dt;
      if (this.holdT > 0.3) { this.holdT -= 0.12; this.applyPoint(h, false); }
    }
  }

  onTerrainChanged(region) {
    this.props.resnap(region);
    this.fire.group.position.y = this.terrain.heightAt(this.fire.x, this.fire.z);
    this.grassDirty = performance.now();
  }

  moveCamera(dt) {
    const c = this.camera, ct = this.controls.target;
    const fwd = new THREE.Vector3(ct.x - c.position.x, 0, ct.z - c.position.z).normalize();
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const dist = c.position.distanceTo(ct);
    const sp = Math.max(8, dist * 0.9) * dt;
    const mv = new THREE.Vector3();
    if (this.keys.has('w') || this.keys.has('arrowup')) mv.add(fwd);
    if (this.keys.has('s') || this.keys.has('arrowdown')) mv.sub(fwd);
    if (this.keys.has('d') || this.keys.has('arrowright')) mv.add(right);
    if (this.keys.has('a') || this.keys.has('arrowleft')) mv.sub(right);
    if (mv.lengthSq() > 0) { if (this.following) this.following = false; mv.normalize().multiplyScalar(sp); c.position.add(mv); ct.add(mv); }
    const rot = (this.keys.has('e') ? 1 : 0) - (this.keys.has('q') ? 1 : 0);
    if (rot) {
      const off = c.position.clone().sub(ct); off.applyAxisAngle(THREE.Object3D.DEFAULT_UP, rot * dt * 1.4); c.position.copy(ct).add(off);
    }
    if (this.following && this.selected) {
      const p = this.selected, goal = new THREE.Vector3(p.x, p.body.y + p.phen.heightM * 0.6, p.z);
      const d = goal.clone().sub(ct).multiplyScalar(Math.min(1, dt * 4));
      ct.add(d); c.position.add(d);
    }
    const half = this.terrain.half - 12;
    const cx = clamp(ct.x, -half, half) - ct.x, cz = clamp(ct.z, -half, half) - ct.z;
    if (cx || cz) { ct.x += cx; ct.z += cz; c.position.x += cx; c.position.z += cz; }
    this.controls.update();
    const ground = this.terrain.heightAt(c.position.x, c.position.z) + 1.3;
    if (c.position.y < ground) c.position.y = ground;
  }

  updateOverlays() {
    const p = this.selected;
    if (p) {
      this.ring.visible = true;
      this.ring.position.set(p.mesh.root.position.x, p.body.y + 0.06, p.mesh.root.position.z);
      const s = Math.max(0.8, p.phen.radius * 2.2); this.ring.scale.set(s, 1, s);
    }
    if (this.tool === 'observe' && this.pointerInside && !this.pointerDown) this.hovered = this.pickPerson(); else this.hovered = null;
    this.renderer.domElement.style.cursor = this.hovered ? 'pointer' : (this.tool === 'observe' ? 'default' : 'crosshair');
    if (this.cursor.visible && this.hit && this.pointerInside) {
      const pts = this.cursor.geometry.attributes.position;
      const r = this.tool === 'lightning' ? 1.2 : this.brush;
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * Math.PI * 2, x = this.hit.x + Math.cos(a) * r, z = this.hit.z + Math.sin(a) * r;
        pts.setXYZ(i, x, Math.max(this.terrain.heightAt(x, z), this.terrain.waterLevel) + 0.15, z);
      }
      pts.needsUpdate = true;
    } else if (this.cursor.visible && !this.pointerInside) { /* mantém o último */ }
    if (this.grassDirty && performance.now() - this.grassDirty > 160) { this.grass.invalidate(); this.grassDirty = 0; }
  }
}
