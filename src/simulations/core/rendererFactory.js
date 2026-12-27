import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Creates a calibrated Three.js WebGLRenderer with ACES Filmic tone mapping,
 * soft PCF shadows, DPR capped at 2, and a PMREM RoomEnvironment for crisp PBR metals.
 */
export function createStudioRenderer(canvas, width, height, options = {}) {
  const {
    exposure = 1.15,
    background = 0x040507,
    shadows = false,
    useEnvironment = true,
  } = options;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(Math.max(1, width), Math.max(1, height), false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  if (shadows) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const scene = new THREE.Scene();
  if (background !== null) {
    scene.background = new THREE.Color(background);
  }

  let pmrem = null;
  let envRT = null;
  if (useEnvironment) {
    pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const room = new RoomEnvironment();
    envRT = pmrem.fromScene(room, 0.04);
    scene.environment = envRT.texture;
    room.dispose();
  }

  return {
    renderer,
    scene,
    dpr,
    setSize(w, h) {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(Math.max(1, w), Math.max(1, h), false);
    },
    dispose() {
      if (envRT) envRT.dispose();
      if (pmrem) pmrem.dispose();
      renderer.dispose();
    },
  };
}

/**
 * Recursively disposes geometries, materials, and attached textures inside a Three.js Object3D.
 */
export function disposeSceneGraph(root) {
  if (!root) return;
  const seenTextures = new Set();
  const seenMaterials = new Set();
  const seenGeometries = new Set();

  root.traverse((obj) => {
    if (obj.geometry && !seenGeometries.has(obj.geometry)) {
      seenGeometries.add(obj.geometry);
      obj.geometry.dispose();
    }
    const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    mats.forEach((mat) => {
      if (!mat || seenMaterials.has(mat)) return;
      seenMaterials.add(mat);
      Object.values(mat).forEach((val) => {
        if (val && typeof val === 'object' && val.isTexture && !seenTextures.has(val)) {
          seenTextures.add(val);
          val.dispose();
        }
      });
      if (mat.uniforms) {
        Object.values(mat.uniforms).forEach((u) => {
          if (u?.value && typeof u.value === 'object' && u.value.isTexture && !seenTextures.has(u.value)) {
            seenTextures.add(u.value);
            u.value.dispose();
          }
        });
      }
      mat.dispose();
    });
  });
}
