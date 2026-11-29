import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { clamp, lerp, smooth } from '../core/rng.js';
import { bus } from '../core/events.js';

const col = (h) => new THREE.Color(h);
const FOG_DAY = col(0xb9d0e6), FOG_DUSK = col(0xd98a5c), FOG_NIGHT = col(0x060a16), FOG_STORM = col(0x59616b);
const SUN_LOW = col(0xff8b45), SUN_HIGH = col(0xfff3df);
const SEASON_TINT = [col(0xffffff), col(0xfff7dd), col(0xffc890), col(0xdfe8f2)];

// Céu, sol/lua, estrelas, nuvens, clima (chuva/neve/neblina/vento), relâmpagos e vaga-lumes.
export class Environment {
  constructor(scene, renderer, camera) {
    this.scene = scene; this.renderer = renderer; this.camera = camera;
    this.weather = { rain: 0, cloud: 0.2, fog: 0, wind: 0.25 };
    this.target = { rain: 0, cloud: 0.2, fog: 0, wind: 0.25 };
    this.flash = 0;
    this.eclipse = 0;
    this.rainbow = 0;
    this.dayFactor = 1;
    this.sunDir = new THREE.Vector3(0, 1, 0);
    this.seasonTint = new THREE.Color(1, 1, 1);
    this.windTime = 0;
    this.focus = new THREE.Vector3();
    this.tintables = [];

    this.sky = new Sky();
    this.sky.scale.setScalar(4500);
    const u = this.sky.material.uniforms;
    u.turbidity.value = 5; u.rayleigh.value = 1.6; u.mieCoefficient.value = 0.004; u.mieDirectionalG.value = 0.82;
    scene.add(this.sky);

    this.sun = new THREE.DirectionalLight(0xfff2dd, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -60; sc.right = 60; sc.top = 60; sc.bottom = -60; sc.near = 1; sc.far = 500;
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.06;
    scene.add(this.sun, this.sun.target);

    this.moon = new THREE.DirectionalLight(0x8ea4ff, 0.4);
    scene.add(this.moon, this.moon.target);
    this.hemi = new THREE.HemisphereLight(0xbfd8ff, 0x4a5a3a, 0.6);
    scene.add(this.hemi);
    scene.fog = new THREE.FogExp2(0xb9d0e6, 0.0014);

    this.moonMesh = new THREE.Mesh(new THREE.SphereGeometry(90, 24, 16), new THREE.MeshBasicMaterial({ color: 0xe8ecff, fog: false }));
    scene.add(this.moonMesh);
    this.buildStars();
    this.buildClouds();
    this.buildPrecip();
    this.buildFireflies();
    this.buildRainbow();
    this.bolt = null;
  }

  buildStars() {
    const n = 1800, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection();
      v.y = Math.abs(v.y) * 0.95 + 0.05;
      v.normalize().multiplyScalar(3200);
      p.set([v.x, v.y, v.z], i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    this.scene.add(this.stars);
  }

  buildClouds() {
    this.cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.92, flatShading: true });
    this.clouds = new THREE.Group();
    const blob = new THREE.IcosahedronGeometry(1, 1);
    for (let k = 0; k < 34; k++) {
      const cl = new THREE.Group();
      const parts = 5 + Math.floor(Math.random() * 5);
      for (let i = 0; i < parts; i++) {
        const m = new THREE.Mesh(blob, this.cloudMat);
        const s = 10 + Math.random() * 16;
        m.scale.set(s * 1.5, s * 0.55, s);
        m.position.set((i - parts / 2) * 14 + Math.random() * 8, Math.random() * 4, (Math.random() - 0.5) * 16);
        cl.add(m);
      }
      cl.position.set((Math.random() - 0.5) * 900, 95 + Math.random() * 40, (Math.random() - 0.5) * 900);
      cl.userData = { rank: Math.random(), speed: 1 + Math.random() };
      this.clouds.add(cl);
    }
    this.scene.add(this.clouds);
  }

  buildPrecip() {
    this.N = 5000;
    this.dropPos = new Float32Array(this.N * 3);
    for (let i = 0; i < this.N; i++) this.dropPos.set([(Math.random() - 0.5) * 70, Math.random() * 40, (Math.random() - 0.5) * 70], i * 3);
    const lp = new Float32Array(this.N * 6);
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
    this.rain = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xb8c8e0, transparent: true, opacity: 0.45, fog: true }));
    this.rain.frustumCulled = false; this.rain.visible = false;
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.N * 3), 3));
    this.snow = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.9 }));
    this.snow.frustumCulled = false; this.snow.visible = false;
    this.scene.add(this.rain, this.snow);
  }

  buildFireflies() {
    const n = 160, p = new Float32Array(n * 3);
    this.ffBase = [];
    for (let i = 0; i < n; i++) this.ffBase.push({ x: (Math.random() - 0.5) * 190, z: (Math.random() - 0.5) * 190, h: 0.5 + Math.random() * 2.2, ph: Math.random() * 6.28 });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.fireflies = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xd9ff6a, size: 0.28, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.fireflies.frustumCulled = false;
    this.scene.add(this.fireflies);
  }

  buildRainbow() {
    this.rainbowGroup = new THREE.Group();
    const cols = [0xff3b3b, 0xff9a2e, 0xffe14a, 0x4fd16a, 0x3aa8ff, 0x4b5be0, 0x9a4bd1];
    this.rainbowMats = cols.map((c, i) => {
      const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, fog: false, depthWrite: false });
      const t = new THREE.Mesh(new THREE.TorusGeometry(520 - i * 9, 5, 6, 90, Math.PI), m);
      this.rainbowGroup.add(t);
      return m;
    });
    this.scene.add(this.rainbowGroup);
  }

  registerTint(material) { this.tintables.push(material); }

  setWeather(t) { Object.assign(this.target, t); }
  get raining() { return this.weather.rain > 0.15; }
  get snowing() { return this.raining && this.season === 3; }
  weatherName() {
    const w = this.weather;
    if (w.rain > 0.7) return this.season === 3 ? 'Nevasca' : 'Tempestade';
    if (w.rain > 0.15) return this.season === 3 ? 'Neve' : 'Chuva';
    if (w.fog > 0.5) return 'Neblina';
    if (w.cloud > 0.6) return 'Nublado';
    if (w.wind > 0.7) return 'Ventania';
    return 'Céu aberto';
  }

  // Relâmpago real: clarão, raio desenhado e evento no barramento.
  strike(x, z, terrain) {
    const y = terrain.heightAt(x, z);
    const pts = [];
    let cx = x + (Math.random() - 0.5) * 30, cz = z + (Math.random() - 0.5) * 30, cy = 140;
    for (let i = 0; i < 12; i++) {
      pts.push(new THREE.Vector3(cx, cy, cz));
      const t = (i + 1) / 12;
      cx = lerp(cx, x, 0.35) + (Math.random() - 0.5) * 9 * (1 - t);
      cz = lerp(cz, z, 0.35) + (Math.random() - 0.5) * 9 * (1 - t);
      cy = lerp(140, y, t);
    }
    pts.push(new THREE.Vector3(x, y, z));
    if (this.bolt) { this.scene.remove(this.bolt); this.bolt.geometry.dispose(); }
    this.bolt = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xe8f0ff, fog: false }));
    this.scene.add(this.bolt);
    this.boltLife = 0.22;
    this.flash = 1;
    bus.emit('lightning', { x, z, y });
  }

  update(dt, clock, focus) {
    this.focus.copy(focus);
    this.season = clock.season;
    this.windTime += dt * (0.6 + this.weather.wind * 1.8);
    // clima suave
    for (const k of Object.keys(this.weather)) this.weather[k] += (this.target[k] - this.weather[k]) * Math.min(1, dt * 0.35);

    // sol e lua
    const a = ((clock.hour - 6) / 24) * Math.PI * 2;
    this.sunDir.set(Math.cos(a), Math.sin(a), 0.35).normalize();
    const e = this.sunDir.y;
    const day = this.dayFactor = smooth(-0.1, 0.22, e) * (1 - 0.93 * this.eclipse);
    const overcast = clamp(this.weather.cloud * 0.6 + this.weather.rain * 0.5);
    const warm = 1 - smooth(0.0, 0.45, e);
    this.sun.color.copy(SUN_HIGH).lerp(SUN_LOW, warm);
    this.sun.intensity = 3.4 * day * (1 - 0.75 * overcast);
    this.sun.position.copy(focus).addScaledVector(this.sunDir, 160);
    this.sun.target.position.copy(focus);
    this.moon.position.copy(focus).addScaledVector(this.sunDir, -160);
    this.moon.target.position.copy(focus);
    this.moon.intensity = 0.9 * (1 - day) * (1 - 0.6 * overcast);
    this.moonMesh.position.copy(this.camera.position).addScaledVector(this.sunDir, -2600);
    this.moonMesh.visible = -e > 0.02;
    const skyE = e + (-0.14 - e) * Math.sqrt(this.eclipse); // no eclipse o céu escurece como no crepúsculo
    this.sky.material.uniforms.sunPosition.value.set(this.sunDir.x, skyE, this.sunDir.z).normalize().multiplyScalar(1000);
    this.sky.material.uniforms.rayleigh.value = lerp(0.4, 1.8, day) + warm * 1.2 * day;
    this.sky.position.copy(this.camera.position);

    // luz ambiente + flash de relâmpago
    this.flash = Math.max(0, this.flash - dt * 3.2);
    this.hemi.intensity = lerp(0.25, 0.7, day) * (1 - 0.35 * overcast) + this.flash * 1.4;
    this.hemi.color.set(0xbfd8ff).lerp(col(0x3a4a86), 1 - day);
    this.renderer.toneMappingExposure = lerp(0.95, 0.52, day) * (1 + this.flash * 0.6);

    // neblina
    const fog = this.scene.fog;
    fog.color.copy(FOG_DAY).lerp(FOG_DUSK, warm * day).lerp(FOG_NIGHT, 1 - day).lerp(FOG_STORM, overcast * 0.7 * day);
    fog.color.addScalar(this.flash * 0.35);
    fog.density = 0.00125 + this.weather.fog * 0.0075 + this.weather.rain * 0.0016;
    this.scene.background = null;

    // estrelas, nuvens
    this.stars.material.opacity = clamp((1 - day) * (1 - this.weather.cloud * 0.8) * 1.2);
    this.stars.position.copy(this.camera.position);
    this.updateClouds(dt, day, overcast);
    this.updatePrecip(dt);
    this.updateFireflies(dt, day);

    // sazonalidade
    this.seasonTint.copy(SEASON_TINT[clock.season]);
    const next = SEASON_TINT[(clock.season + 1) % 4], f = clamp((clock.yearFrac * 4 - clock.season - 0.7) / 0.3);
    this.seasonTint.lerp(next, f);
    for (const m of this.tintables) m.color.copy(this.seasonTint);

    // arco-íris: aparece oposto ao sol quando a chuva passa e o sol está baixo
    const rb = this.rainbow * smooth(0.05, 0.25, e) * (1 - smooth(0.55, 0.8, e));
    this.rainbowGroup.visible = rb > 0.01;
    if (this.rainbowGroup.visible) {
      const hx = -this.sunDir.x, hz = -this.sunDir.z, hl = Math.hypot(hx, hz) || 1;
      this.rainbowGroup.position.set(focus.x + (hx / hl) * 620, -30, focus.z + (hz / hl) * 620);
      this.rainbowGroup.lookAt(focus.x, -30, focus.z);
      for (const m of this.rainbowMats) m.opacity = 0.42 * rb;
    }
    if (this.bolt) {
      this.boltLife -= dt;
      if (this.boltLife <= 0) { this.scene.remove(this.bolt); this.bolt.geometry.dispose(); this.bolt = null; }
    }
  }

  updateClouds(dt, day, overcast) {
    const cover = clamp(this.weather.cloud);
    const c = col(0xffffff).lerp(col(0x5d6470), overcast);
    this.cloudMat.color.copy(c);
    this.cloudMat.opacity = 0.55 + 0.4 * cover;
    const wind = 2 + this.weather.wind * 10;
    for (const cl of this.clouds.children) {
      cl.position.x += dt * wind * cl.userData.speed;
      if (cl.position.x > 500) cl.position.x = -500;
      cl.visible = cl.userData.rank < 0.15 + cover * 0.85;
    }
    this.clouds.position.set(this.camera.position.x * 0.9, 0, this.camera.position.z * 0.9);
  }

  updatePrecip(dt) {
    const w = this.weather;
    const active = w.rain > 0.12;
    const snow = active && this.season === 3;
    this.rain.visible = active && !snow;
    this.snow.visible = snow;
    if (!active) return;
    const count = Math.floor(this.N * clamp(w.rain * 1.1));
    const f = this.focus;
    const sp = snow ? 2.2 : 26;
    const wind = w.wind * 4;
    const p = this.dropPos;
    const line = this.rain.geometry.attributes.position.array;
    const pts = this.snow.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      let x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
      y -= sp * dt * (snow ? 1 : 1 + (i % 5) * 0.06);
      x += wind * dt + (snow ? Math.sin(this.windTime + i) * dt * 0.6 : 0);
      if (y < 0) { y += 40; }
      if (x > 35) x -= 70;
      p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z;
      const wx = f.x + x, wz = f.z + z, wy = Math.max(0, f.y - 8) + y;
      if (snow) { pts[i * 3] = wx; pts[i * 3 + 1] = wy; pts[i * 3 + 2] = wz; }
      else {
        line[i * 6] = wx; line[i * 6 + 1] = wy; line[i * 6 + 2] = wz;
        line[i * 6 + 3] = wx - wind * 0.03; line[i * 6 + 4] = wy + 0.9; line[i * 6 + 5] = wz;
      }
    }
    const g = snow ? this.snow.geometry : this.rain.geometry;
    g.setDrawRange(0, snow ? count : count * 2);
    g.attributes.position.needsUpdate = true;
  }

  updateFireflies(dt, day) {
    const on = (1 - day) * (1 - this.weather.rain) * (this.season === 3 ? 0 : 1);
    this.fireflies.material.opacity = clamp(on * 1.1);
    this.fireflies.visible = on > 0.02;
    if (!this.fireflies.visible) return;
    const p = this.fireflies.geometry.attributes.position.array;
    const t = this.windTime;
    for (let i = 0; i < this.ffBase.length; i++) {
      const b = this.ffBase[i];
      const x = b.x + Math.sin(t * 0.5 + b.ph) * 2.2, z = b.z + Math.cos(t * 0.43 + b.ph * 1.7) * 2.2;
      p[i * 3] = x; p[i * 3 + 2] = z;
      p[i * 3 + 1] = (this.terrainRef ? Math.max(this.terrainRef.heightAt(x, z), this.terrainRef.waterLevel) : 0) + b.h + Math.sin(t * 1.3 + b.ph) * 0.3;
    }
    this.fireflies.geometry.attributes.position.needsUpdate = true;
  }
}
