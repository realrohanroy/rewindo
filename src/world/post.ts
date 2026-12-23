import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { FullScreenQuad, Pass } from 'three/examples/jsm/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

/** high: everything. medium: no ambient occlusion. low: straight to the screen, with small shadow maps. */
export type Quality = 'low' | 'medium' | 'high';

/** `?quality=low|medium|high` overrides the guess. The stage also steps down by itself if frames are slow. */
export function guessQuality(): { quality: Quality; fixed: boolean } {
  const asked = new URLSearchParams(window.location.search).get('quality');
  if (asked === 'low' || asked === 'medium' || asked === 'high') return { quality: asked, fixed: true };
  const phone = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  return { quality: phone ? (cores >= 8 ? 'medium' : 'low') : cores >= 6 ? 'high' : 'medium', fixed: false };
}

/** Renders the scene once into its own target, keeping the depth so ambient occlusion costs no second render. */
class ScenePass extends Pass {
  target: THREE.WebGLRenderTarget;
  private quad: FullScreenQuad;
  constructor(
    private scene: THREE.Scene,
    private camera: THREE.Camera,
    samples: number,
  ) {
    super();
    const depth = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
    this.target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples, depthTexture: depth });
    this.quad = new FullScreenQuad(
      new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: { t: { value: this.target.texture } },
        // One bad pixel (not-a-number) would be blurred across the whole frame by bloom, so drop it here.
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
        fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main() { vec3 c = texture2D( t, vUv ).rgb; if ( ! ( c.r + c.g + c.b < 1e4 ) ) c = vec3( 0.0 ); gl_FragColor = vec4( max( c, 0.0 ), 1.0 ); }',
      }),
    );
  }
  setSize(w: number, h: number) {
    this.target.setSize(w, h);
  }
  render(renderer: THREE.WebGLRenderer, write: THREE.WebGLRenderTarget) {
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(write);
    this.quad.render(renderer);
  }
  dispose() {
    this.target.dispose();
    this.quad.material.dispose();
    this.quad.dispose();
  }
}

export class Post {
  private composer: EffectComposer;
  private passes: Pass[] = [];
  private ao: GTAOPass | null = null;
  private bloom: UnrealBloomPass;

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, quality: Quality) {
    this.composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }));
    const main = new ScenePass(scene, camera, quality === 'high' ? 4 : 2);
    this.add(main);
    if (quality === 'high') {
      this.ao = new GTAOPass(scene, camera, 1, 1, { depthTexture: main.target.depthTexture! });
      this.ao.blendIntensity = 0.9;
      this.add(this.ao);
    }
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.35, 0.55, 1.0);
    this.add(this.bloom);
    this.add(new OutputPass());
  }

  private add(p: Pass) {
    this.passes.push(p);
    this.composer.addPass(p);
  }

  /** Rooms and open ground need different reach: a hand on a table, or a player on a field. */
  tune(o: { aoRadius: number; bloom: number; threshold: number }) {
    this.ao?.updateGtaoMaterial({ radius: o.aoRadius, distanceExponent: 1.4, thickness: 1, scale: 1.15, samples: 12, distanceFallOff: 1 });
    this.bloom.strength = o.bloom;
    this.bloom.threshold = o.threshold;
  }

  setSize(w: number, h: number, ratio: number) {
    this.composer.setPixelRatio(ratio);
    this.composer.setSize(w, h);
  }

  render() {
    this.composer.render();
  }

  dispose() {
    this.passes.forEach((p) => p.dispose());
    this.composer.dispose();
  }
}
