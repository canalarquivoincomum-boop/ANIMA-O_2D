import * as THREE from 'three';
import { clamp, lerp } from '../core/rng.js';

export const ERAS = ['Pele e couro', 'Fibra e tecido', 'Tingimento e adornos'];

const matCache = new Map();
function std(color, rough = 0.85, extra = {}) {
  const c = color instanceof THREE.Color ? color : new THREE.Color(color);
  const key = `${c.getHexString()}|${rough}|${extra.side || 0}`;
  let m = matCache.get(key);
  if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0, ...extra }); matCache.set(key, m); }
  return m;
}
const hsl = (h, s, l) => new THREE.Color().setHSL(h, s, l);

function mesh(geo, mat, parent, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = false;
  parent.add(m);
  return m;
}

// Corpo 3D procedural. As proporções vêm do fenótipo (altura, compleição, sexo, idade),
// então cada pessoa tem um corpo diferente; a roupa depende da era tecnológica.
export class PersonMesh {
  constructor(phen, look, era) {
    this.root = new THREE.Group();
    this.phase = Math.random() * 6.28;
    this.sit = 0; this.lie = 0; this.laugh = 0; this.t = Math.random() * 10;
    this.geos = [];
    this.build(phen, look, era);
  }

  g(geo) { this.geos.push(geo); return geo; }

  build(phen, look, era) {
    const H = phen.heightM, b = phen.build, male = phen.sex === 'M';
    const headScale = lerp(1.36, 1, clamp(phen.growth * 1.1 - 0.08));
    const legLen = H * 0.47, torsoLen = H * 0.33;
    const rT = H * (0.07 + 0.026 * b) * (male ? 1.1 : 0.96) * (phen.isChild ? 0.92 : 1);
    const legR = H * (0.04 + 0.02 * b), armR = H * (0.026 + 0.012 * b), armLen = H * 0.38;
    const hr = H * 0.066 * headScale;
    const skin = std(phen.skin, 0.75);
    this.dim = { H, legLen, torsoLen, rT, legR, armLen, hr };

    this.pose = new THREE.Group(); this.root.add(this.pose);
    this.hips = new THREE.Group(); this.hips.position.y = legLen; this.pose.add(this.hips);

    // pernas
    const hipX = rT * 0.5;
    const legGeo = this.g(new THREE.CapsuleGeometry(legR, Math.max(0.01, legLen - 2 * legR), 4, 10));
    this.legs = [-1, 1].map((s) => {
      const p = new THREE.Group(); p.position.set(s * hipX, 0, 0); this.hips.add(p);
      mesh(legGeo, skin, p, 0, -legLen / 2, 0);
      return p;
    });
    // tronco
    const torsoGeo = this.g(new THREE.CapsuleGeometry(rT, Math.max(0.01, torsoLen - 2 * rT), 6, 14));
    this.torso = mesh(torsoGeo, skin, this.hips, 0, torsoLen / 2, 0);
    this.torso.scale.set(1.12, 1, 0.78);
    // braços
    const armGeo = this.g(new THREE.CapsuleGeometry(armR, Math.max(0.01, armLen - 2 * armR), 4, 8));
    const shoulderY = torsoLen * 0.93;
    this.arms = [-1, 1].map((s) => {
      const p = new THREE.Group(); p.position.set(s * (rT * 1.12 + armR * 0.85), shoulderY, 0); this.hips.add(p);
      mesh(armGeo, skin, p, 0, -armLen / 2, 0);
      return p;
    });
    // pescoço e cabeça
    const neckLen = H * 0.04;
    mesh(this.g(new THREE.CylinderGeometry(H * 0.03, H * 0.034, neckLen + 0.02, 8)), skin, this.hips, 0, torsoLen + neckLen / 2 - 0.005, 0);
    this.head = new THREE.Group(); this.head.position.y = torsoLen + neckLen; this.hips.add(this.head);
    const headM = mesh(this.g(new THREE.SphereGeometry(hr, 22, 16)), skin, this.head, 0, hr * 1.05, 0);
    headM.scale.set(0.95, 1.12, 1);
    const eyeMat = std(phen.eyes.clone().multiplyScalar(0.55), 0.3);
    const eyeGeo = this.g(new THREE.SphereGeometry(hr * 0.105, 8, 6));
    [-1, 1].forEach((s) => mesh(eyeGeo, eyeMat, this.head, s * hr * 0.36, hr * 1.14, hr * 0.88));
    mesh(this.g(new THREE.SphereGeometry(hr * 0.16, 8, 6)), std(phen.skin.clone().multiplyScalar(0.9), 0.8), this.head, 0, hr * 0.98, hr * 1.0);
    const earGeo = this.g(new THREE.SphereGeometry(hr * 0.2, 8, 6));
    [-1, 1].forEach((s) => { const e = mesh(earGeo, skin, this.head, s * hr * 0.93, hr * 1.02, -hr * 0.05); e.scale.set(0.5, 1, 0.8); });

    this.buildHair(phen, look, hr);
    this.buildClothes(phen, look, era, { H, legLen, torsoLen, rT, legR, armR, armLen, shoulderY });
    this.root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  }

  buildHair(phen, look, hr) {
    const hair = std(phen.hair, 0.9);
    const style = look.hairStyle;
    const capLen = style === 'short' ? 0.5 : 0.62;
    if (style !== 'bald') {
      const cap = mesh(this.g(new THREE.SphereGeometry(hr * 1.07, 20, 14, 0, Math.PI * 2, 0, Math.PI * capLen)), hair, this.head, 0, hr * 1.04, -hr * 0.04);
      cap.scale.set(0.97, 1.13, 1.02); cap.rotation.x = -0.33;
    }
    if (style === 'long') {
      const back = mesh(this.g(new THREE.CapsuleGeometry(hr * 0.78, hr * 1.9, 4, 10)), hair, this.head, 0, hr * 0.15, -hr * 0.62);
      back.scale.set(1.12, 1, 0.5);
      [-1, 1].forEach((s) => { const l = mesh(this.g(new THREE.CapsuleGeometry(hr * 0.17, hr * 1.2, 3, 6)), hair, this.head, s * hr * 0.98, hr * 0.55, -hr * 0.1); l.scale.set(0.8, 1, 1); });
    } else if (style === 'bun') {
      mesh(this.g(new THREE.SphereGeometry(hr * 0.42, 10, 8)), hair, this.head, 0, hr * 2.0, -hr * 0.42);
    } else if (style === 'braid') {
      for (let i = 0; i < 6; i++) mesh(this.g(new THREE.SphereGeometry(hr * (0.24 - i * 0.012), 8, 6)), hair, this.head, 0, hr * 0.95 - i * hr * 0.4, -hr * (1.0 + i * 0.03));
    } else if (style === 'curly') {
      const g = this.g(new THREE.SphereGeometry(hr * 0.36, 8, 6));
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2, e = 0.45 + (i % 3) * 0.28;
        mesh(g, hair, this.head, Math.sin(a) * hr * Math.cos(e) * 1.05, hr * 1.05 + Math.sin(e) * hr * 1.05, Math.cos(a) * hr * Math.cos(e) * 0.95 - hr * 0.1);
      }
    }
    if (look.beard === 'full') { const m = mesh(this.g(new THREE.SphereGeometry(hr * 0.8, 12, 8)), hair, this.head, 0, hr * 0.42, hr * 0.5); m.scale.set(1, 0.7, 0.7); }
    else if (look.beard === 'goatee') { const m = mesh(this.g(new THREE.SphereGeometry(hr * 0.3, 8, 6)), hair, this.head, 0, hr * 0.38, hr * 0.85); m.scale.set(0.9, 1.1, 0.8); }
  }

  buildClothes(phen, look, era, d) {
    const { H, legLen, torsoLen, rT, legR, armR, armLen, shoulderY } = d;
    const C = look.cloth;
    const hipR = rT * 1.1;
    const open = { side: THREE.DoubleSide };
    const addTo = (parent, geo, mat, x, y, z) => mesh(this.g(geo), mat, parent, x, y, z);

    if (era === 0) {
      const leather = std(hsl(0.07, 0.38, look.leather), 0.95, open);
      const loin = addTo(this.hips, new THREE.CylinderGeometry(hipR * 1.05, hipR * 1.22, H * 0.2, 12, 1, true), leather, 0, -H * 0.06, 0);
      loin.scale.z = 0.8;
      if (phen.sex === 'F') { const band = addTo(this.hips, new THREE.CylinderGeometry(rT * 1.13, rT * 1.15, H * 0.085, 12, 1, true), leather, 0, torsoLen * 0.78, 0); band.scale.z = 0.8; }
      if (look.cape) { const fur = addTo(this.hips, new THREE.CylinderGeometry(rT * 1.2, rT * 1.75, H * 0.11, 12, 1, true), std(hsl(0.08, 0.15, 0.3), 1, open), 0, shoulderY - H * 0.01, 0); fur.scale.z = 0.85; }
    } else if (era === 1) {
      const raw = std(hsl(0.11, 0.18, lerp(0.58, 0.74, look.leather * 1.6 - 0.4)), 0.95, open);
      const top = torsoLen * 0.97, bottom = -H * 0.13;
      const tunic = addTo(this.hips, new THREE.CylinderGeometry(rT * 1.14, hipR * 1.38, top - bottom, 14, 1, true), raw, 0, (top + bottom) / 2, 0);
      tunic.scale.z = 0.82;
      addTo(this.hips, new THREE.TorusGeometry(rT * 1.2, H * 0.008, 6, 16), std(0x6b4d33, 1), 0, torsoLen * 0.28, 0).rotation.x = Math.PI / 2;
      this.arms.forEach((p) => addTo(p, new THREE.CylinderGeometry(armR * 1.28, armR * 1.2, armLen * 0.36, 10, 1, true), raw, 0, -armLen * 0.17, 0));
      if (look.cape) addTo(this.hips, new THREE.CylinderGeometry(rT * 1.1, rT * 1.4, H * 0.07, 12, 1, true), std(hsl(0.07, 0.2, 0.32), 1, open), 0, shoulderY, 0).scale.z = 0.85;
    } else {
      const dye = std(hsl(C.hue, C.sat, C.light), 0.85, open);
      const trouser = std(hsl((C.hue + 0.06) % 1, C.sat * 0.5, C.light * 0.62), 0.9, open);
      const accent = std(hsl(C.accentHue, Math.min(0.85, C.sat + 0.2), 0.5), 0.6);
      const top = torsoLen * 0.97, bottom = -H * 0.12;
      const tunic = addTo(this.hips, new THREE.CylinderGeometry(rT * 1.14, hipR * 1.34, top - bottom, 16, 1, true), dye, 0, (top + bottom) / 2, 0);
      tunic.scale.z = 0.82;
      const hem = addTo(this.hips, new THREE.TorusGeometry(hipR * 1.34, H * 0.01, 6, 18), accent, 0, bottom, 0); hem.rotation.x = Math.PI / 2; hem.scale.y = 0.82;
      const belt = addTo(this.hips, new THREE.TorusGeometry(rT * 1.2, H * 0.011, 6, 16), accent, 0, torsoLen * 0.27, 0); belt.rotation.x = Math.PI / 2; belt.scale.y = 0.82;
      this.arms.forEach((p) => addTo(p, new THREE.CylinderGeometry(armR * 1.3, armR * 1.18, armLen * 0.86, 10, 1, true), dye, 0, -armLen * 0.43, 0));
      this.legs.forEach((p) => addTo(p, new THREE.CylinderGeometry(legR * 1.18, legR * 1.02, legLen * 0.9, 10, 1, true), trouser, 0, -legLen * 0.5, 0));
      if (look.cape) {
        const cloak = addTo(this.hips, new THREE.CylinderGeometry(rT * 1.0, rT * 1.75, torsoLen * 1.5, 14, 1, true, Math.PI * 0.45, Math.PI * 1.1), std(hsl(C.accentHue, C.sat * 0.8, C.light * 0.8), 0.9, open), 0, torsoLen * 0.2, -0.01);
        cloak.scale.z = 0.95;
      }
      addTo(this.hips, new THREE.TorusGeometry(rT * 0.95, H * 0.007, 6, 16), accent, 0, shoulderY + H * 0.015, 0).rotation.x = Math.PI / 2;
    }
  }

  // st: { speed, pose: 'stand'|'sit'|'sleep'|'fall', laugh:0..1, yaw }
  update(dt, st) {
    const { legLen, H, legR, rT } = this.dim;
    this.t += dt;
    const sitT = st.pose === 'sit' ? 1 : 0;
    const lieT = st.pose === 'sleep' ? 1 : st.pose === 'fall' ? -1 : 0;
    const k = Math.min(1, dt * (st.pose === 'fall' ? 10 : 4.5));
    this.sit += (sitT - this.sit) * k;
    this.lie += (lieT - this.lie) * k;
    this.laugh += ((st.laugh || 0) - this.laugh) * Math.min(1, dt * 6);

    const moving = clamp(st.speed / 1.4, 0, 1.3) * (1 - Math.abs(this.sit)) * (1 - Math.abs(this.lie));
    this.phase += dt * Math.PI * 2 * (st.speed / (legLen * 1.7));
    const sw = Math.sin(this.phase) * 0.62 * moving;
    this.legs[0].rotation.x = sw * 1.0 + (-1.5 * this.sit);
    this.legs[1].rotation.x = -sw * 1.0 + (-1.5 * this.sit);
    this.arms[0].rotation.x = -sw * 0.85 - 0.35 * this.sit;
    this.arms[1].rotation.x = sw * 0.85 - 0.35 * this.sit;
    const resting = (1 - moving) * (1 - Math.abs(this.lie));
    this.arms[0].rotation.z = 0.06 + Math.sin(this.t * 1.1) * 0.01 * resting;
    this.arms[1].rotation.z = -0.06 - Math.sin(this.t * 1.1) * 0.01 * resting;
    const bob = Math.abs(Math.sin(this.phase)) * 0.022 * H * moving;
    this.hips.position.y = lerp(legLen, legR * 1.3, this.sit) + bob;
    this.hips.rotation.z = Math.sin(this.phase) * 0.03 * moving;
    this.torso.scale.set(1.12 + Math.sin(this.t * 1.8) * 0.008, 1 + Math.sin(this.t * 1.8) * 0.01, 0.78);
    this.head.rotation.x = -0.05 + Math.sin(this.t * 0.7) * 0.02 - this.laugh * 0.18 * (0.5 + 0.5 * Math.sin(this.t * 26));
    this.head.rotation.y = st.look || 0;
    this.pose.rotation.x = -Math.PI / 2 * this.lie;
    this.pose.position.y = Math.abs(this.lie) * rT * 0.85;
    this.pose.position.z = this.lie * H * 0.45;
    if (st.laugh > 0.1) this.hips.position.y += Math.abs(Math.sin(this.t * 22)) * 0.012 * this.laugh;
  }

  dispose() { for (const g of this.geos) g.dispose(); this.geos.length = 0; }
}
