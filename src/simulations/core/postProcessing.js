import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * Calibrated post-processing stack with RenderPass -> UnrealBloomPass -> OutputPass.
 * Bloom is tuned strictly for subtle emissive glow without washing out the obsidian scene.
 */
export function createStudioComposer(renderer, scene, camera, width, height, options = {}) {
  const {
    bloomStrength = 0.42,
    bloomRadius = 0.35,
    bloomThreshold = 0.72,
  } = options;

  const w = Math.max(1, width);
  const h = Math.max(1, height);

  const composer = new EffectComposer(renderer);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  composer.setPixelRatio(dpr);
  composer.setSize(w, h);

  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(w, h),
    bloomStrength,
    bloomRadius,
    bloomThreshold
  );
  const outputPass = new OutputPass();

  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);

  return {
    composer,
    bloomPass,
    setSize(nw, nh) {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      composer.setPixelRatio(nextDpr);
      composer.setSize(Math.max(1, nw), Math.max(1, nh));
      bloomPass.resolution.set(Math.max(1, nw), Math.max(1, nh));
    },
    render() {
      composer.render();
    },
    dispose() {
      if (typeof renderPass.dispose === 'function') renderPass.dispose();
      if (typeof bloomPass.dispose === 'function') bloomPass.dispose();
      if (typeof outputPass.dispose === 'function') outputPass.dispose();
      composer.dispose();
    },
  };
}
