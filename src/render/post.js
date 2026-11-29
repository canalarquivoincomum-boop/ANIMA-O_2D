import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// Brilho (fogo, raios, sol), vinheta suave e antisserrilhado de 4x. "low" desliga tudo.
const Vignette = {
  uniforms: { tDiffuse: { value: null }, strength: { value: 0.32 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float strength; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - 0.5; float v = smoothstep(0.85, 0.25, length(d) * 1.25);
      c.rgb *= mix(1.0 - strength, 1.0, v); gl_FragColor = c; }`,
};

export class Post {
  constructor(game) {
    this.g = game;
    this.on = game.quality !== 'low';
    if (this.on) this.build();
  }
  build() {
    const g = this.g, r = g.renderer;
    const size = r.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: g.quality === 'high' ? 4 : 0 });
    this.composer = new EffectComposer(r, rt);
    this.composer.addPass(new RenderPass(g.scene, g.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.32, 0.6, 0.9);
    this.composer.addPass(this.bloom);
    this.vig = new ShaderPass(Vignette); this.composer.addPass(this.vig);
    this.composer.addPass(new OutputPass());
    this.resize();
  }
  setQuality(q) {
    const g = this.g; g.quality = q;
    if (q === 'low') { this.on = false; return; }
    if (this.composer) { this.composer.dispose?.(); this.composer = null; }
    this.on = true; this.build();
  }
  resize() { if (this.composer) this.composer.setSize(innerWidth, innerHeight); }
  render(dt) {
    const g = this.g;
    if (this.on && this.composer) {
      // mais brilho à noite (fogo), menos de dia (evita névoa clara no sol)
      this.bloom.strength = 0.22 + 0.4 * (1 - g.env.dayFactor);
      this.composer.render(dt);
    } else g.renderer.render(g.scene, g.camera);
  }
}
