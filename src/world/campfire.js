import * as THREE from 'three';
import { Body } from '../physics/physics.js';

// Fogueira: o coração da aldeia. Luz bruxuleante, chamas animadas, tora e pedras ao redor.
export class Campfire {
  constructor(scene, terrain, physics, x, z) {
    this.x = x; this.z = z; this.lit = true; this.t = Math.random() * 10; this.fuel = 8; this.game = null;
    const y = terrain.heightAt(x, z);
    this.group = new THREE.Group();
    this.group.position.set(x, y, z);

    const stone = new THREE.MeshStandardMaterial({ color: 0x77736c, roughness: 1, flatShading: true });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2 + Math.random() * 0.08, 0), stone);
      s.position.set(Math.cos(a) * 0.7, 0.1, Math.sin(a) * 0.7);
      s.castShadow = true; s.receiveShadow = true;
      this.group.add(s);
    }
    const wood = new THREE.MeshStandardMaterial({ color: 0x4a3322, roughness: 1 });
    for (let i = 0; i < 4; i++) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.0, 6), wood);
      l.position.set(0, 0.2, 0);
      l.rotation.set(Math.PI / 2 - 0.3, (i / 4) * Math.PI * 2, 0.0, 'YXZ');
      l.castShadow = true;
      this.group.add(l);
    }
    this.flames = [];
    const mats = [0xff4a0f, 0xff8a1c, 0xffc83d].map((c, i) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.8 - i * 0.12, fog: false, blending: THREE.AdditiveBlending, depthWrite: false }));
    for (let i = 0; i < 9; i++) {
      const layer = i < 5 ? 0 : i < 8 ? 1 : 2;
      const r = [0.2, 0.15, 0.1][layer], h = [0.95, 0.75, 0.55][layer] * (0.8 + Math.random() * 0.45);
      const f = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mats[layer]);
      const a = (i / 5) * Math.PI * 2, rad = layer === 0 ? 0.22 : layer === 1 ? 0.1 : 0;
      f.position.set(Math.cos(a) * rad, 0.3 + h / 2, Math.sin(a) * rad);
      f.userData = { h, base: 0.3, ph: i * 1.3, x: f.position.x, z: f.position.z };
      this.group.add(f); this.flames.push(f);
    }
    this.light = new THREE.PointLight(0xff8a3a, 90, 48, 2);
    this.light.position.set(0, 1.0, 0);
    this.group.add(this.light);
    scene.add(this.group);

    this.body = new Body({ kind: 'fire', x, z, radius: 0.95, height: 1, mass: 1e6, isStatic: true, owner: this });
    physics.add(this.body);
  }
  setLit(v) { this.lit = v; }
  feed(n) { this.fuel = Math.min(14, this.fuel + n); }
  // Consome lenha: mais rápido à noite. Sem lenha, o fogo morre.
  update2(dt, settlement) {
    const h = settlement.game.clock.hour, night = h > 16.5 || h < 6.5;
    const rate = night ? 1 / 85 : 1 / 240;
    const wet = settlement.game.env.weather.rain > 0.5 ? 1.5 : 1;
    this.fuel = Math.max(0, this.fuel - dt * rate * wet);
    this.lit = this.fuel > 0;
  }
  update(dt) {
    this.t += dt;
    const k = this.lit ? 1 : 0;
    this.light.intensity += ((this.lit ? 70 + Math.sin(this.t * 17) * 10 + Math.sin(this.t * 7.3) * 8 : 0) - this.light.intensity) * Math.min(1, dt * 4);
    for (const f of this.flames) {
      const s = k * (0.85 + Math.sin(this.t * 9 + f.userData.ph) * 0.18 + Math.sin(this.t * 23 + f.userData.ph) * 0.07);
      f.scale.set(1 - 0.12 * Math.sin(this.t * 6 + f.userData.ph), Math.max(0.001, s), 1 - 0.12 * Math.cos(this.t * 6.5 + f.userData.ph));
      f.position.y = f.userData.base + (f.userData.h * Math.max(0.001, s)) / 2;
      f.position.x = f.userData.x + Math.sin(this.t * 5 + f.userData.ph) * 0.05; f.position.z = f.userData.z + Math.cos(this.t * 4.3 + f.userData.ph) * 0.05;
      f.rotation.y += dt * 2;
    }
  }
}
