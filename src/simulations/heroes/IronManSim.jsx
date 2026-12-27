import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { createBrushedSteelTextures, createSmokeSpriteTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

const PLASMA_VERT = `
varying vec3 vPos;
varying vec3 vNorm;
void main() {
  vPos = position;
  vNorm = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const PLASMA_FRAG = `
uniform float uTime;
uniform float uOutput;
uniform float uHeat;
varying vec3 vPos;
varying vec3 vNorm;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}

void main() {
  float speed = 1.4 + uOutput * 2.6;
  float n = noise(vPos * 3.8 + vec3(0.0, uTime * speed, uTime * 0.8)) * 0.65
          + noise(vPos * 8.2 - vec3(uTime * speed * 0.7)) * 0.35;
  float fresnel = pow(1.0 - abs(vNorm.z), 2.2);
  vec3 cyanCore = mix(vec3(0.12, 0.68, 1.0), vec3(0.92, 0.99, 1.0), smoothstep(0.35, 0.85, n + fresnel * 0.4));
  vec3 overheat = vec3(1.0, 0.42, 0.1);
  vec3 col = mix(cyanCore, overheat, clamp(uHeat * 0.7, 0.0, 0.8)) * (1.0 + uOutput * 0.8);
  gl_FragColor = vec4(col, 1.0);
}
`;

export function IronManSim() {
  const [explodePct, setExplodePct] = useState(0);
  const [outputPct, setOutputPct] = useState(80);
  const [tempReadout, setTempReadout] = useState(320);

  const ctrlRef = useRef({
    explode: 0,
    output: 0.8,
    heat: 0,
    ventReq: false,
    nanoReq: false,
  });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.18,
      background: 0x040507,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0.6, 1.2, 5.2);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.6;
    controls.maxDistance = 9.0;

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.46,
      bloomRadius: 0.38,
      bloomThreshold: 0.68,
    });

    const steelMaps = createBrushedSteelTextures(512, '#475569');
    const steamTex = createSmokeSpriteTexture('#e0f2fe', 128);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.2);
    keyLight.position.set(4, 6, 4);
    const coreLight = new THREE.PointLight(0x38bdf8, 4.5, 10);
    scene.add(keyLight, coreLight);

    const reactorGroup = new THREE.Group();
    scene.add(reactorGroup);

    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.9,
      roughness: 0.28,
      roughnessMap: steelMaps.roughnessMap,
      bumpMap: steelMaps.bumpMap,
      bumpScale: 0.012,
    });
    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.94,
      roughness: 0.22,
    });
    const finMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.88,
      roughness: 0.3,
      emissive: new THREE.Color(0xf97316),
      emissiveIntensity: 0,
    });
    const irisMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      metalness: 0.1,
      roughness: 0.08,
      transmission: 0.65,
      transparent: true,
      opacity: 0.78,
    });

    // Sub-components tracked for smooth spring explode separation
    const parts = [];
    const addPart = (mesh, explodeDir) => {
      parts.push({ mesh, base: mesh.position.clone(), dir: explodeDir });
      reactorGroup.add(mesh);
    };

    // 1. Machined titanium outer housing + inner containment rings
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.14, 24, 64), titaniumMat);
    addPart(outerRing, new THREE.Vector3(0, 0, -0.9));

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.085, 20, 56), titaniumMat);
    addPart(innerRing, new THREE.Vector3(0, 0, 0.65));

    const backPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.14, 48), titaniumMat);
    backPlate.rotation.x = Math.PI * 0.5;
    backPlate.position.z = -0.35;
    addPart(backPlate, new THREE.Vector3(0, 0, -1.55));

    // 2. 10 Electromagnetic copper induction coils
    const coilGroup = new THREE.Group();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 14, 28), copperMat);
      coil.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0.05);
      coil.lookAt(0, 0, 0.05);
      addPart(coil, new THREE.Vector3(Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0.25));
    }
    reactorGroup.add(coilGroup);

    // 3. 12 radial coolant fins
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.26), finMat);
      fin.position.set(Math.cos(a) * 0.68, Math.sin(a) * 0.68, -0.05);
      fin.rotation.z = a + Math.PI * 0.5;
      addPart(fin, new THREE.Vector3(Math.cos(a) * 0.72, Math.sin(a) * 0.72, -0.55));
    }

    // 4. 8 beveled glass iris blades
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.04), irisMat);
      blade.position.set(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.42);
      blade.rotation.z = a + 0.5;
      addPart(blade, new THREE.Vector3(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 1.35));
    }

    // 5. Custom GLSL FBM Volumetric Plasma Core
    const plasmaUniforms = {
      uTime: { value: 0 },
      uOutput: { value: 0.8 },
      uHeat: { value: 0 },
    };
    const plasmaCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 48, 48),
      new THREE.ShaderMaterial({
        uniforms: plasmaUniforms,
        vertexShader: PLASMA_VERT,
        fragmentShader: PLASMA_FRAG,
      })
    );
    addPart(plasmaCore, new THREE.Vector3(0, 0, 0.05));

    // Gold-titanium nanites (InstancedMesh) swarming onto housing seams on NANO PULSE
    const NANITE_COUNT = 120;
    const naniteMesh = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.032, 0),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.95, roughness: 0.18 }),
      NANITE_COUNT
    );
    const naniteState = Array.from({ length: NANITE_COUNT }, (_, i) => {
      const a = (i / NANITE_COUNT) * Math.PI * 2;
      return {
        pos: new THREE.Vector3(Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0.08),
        target: new THREE.Vector3(Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0.08),
        phase: i * 0.3,
      };
    });
    const dummy = new THREE.Object3D();
    reactorGroup.add(naniteMesh);

    // Steam vent sprites
    const vents = Array.from({ length: 22 }, () => {
      const mat = new THREE.SpriteMaterial({
        map: steamTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      scene.add(sp);
      return { sp, mat, vel: new THREE.Vector3(), life: 0 };
    });

    let curExplode = 0;
    let nanoTimer = 0;
    let lastUiSync = 0;

    return {
      onFrame(dt, elapsed) {
        controls.update();

        const targetExp = ctrlRef.current.explode;
        curExplode += (targetExp - curExplode) * Math.min(1, dt * 8);

        const out = ctrlRef.current.output;
        if (out > 1.0) {
          ctrlRef.current.heat = Math.min(1, ctrlRef.current.heat + (out - 1.0) * dt * 1.15);
        } else {
          ctrlRef.current.heat = Math.max(0, ctrlRef.current.heat - dt * 0.32);
        }

        if (ctrlRef.current.ventReq) {
          ctrlRef.current.ventReq = false;
          ctrlRef.current.heat = 0;
          ctrlRef.current.output = Math.min(0.85, ctrlRef.current.output);
          setOutputPct(Math.round(ctrlRef.current.output * 100));
          simAudio.playPortalCrackle();
          vents.forEach((v, idx) => {
            const a = (idx / vents.length) * Math.PI * 2;
            v.sp.position.set(Math.cos(a) * 0.65, Math.sin(a) * 0.65, 0.3);
            v.vel.set(Math.cos(a) * 2.2, Math.sin(a) * 2.2, 1.5);
            v.life = 1.0;
          });
        }

        if (ctrlRef.current.nanoReq) {
          ctrlRef.current.nanoReq = false;
          nanoTimer = 1.8;
          simAudio.playServoWhir(1.3);
          naniteState.forEach((n) => {
            n.pos.set((Math.random() - 0.5) * 4.5, (Math.random() - 0.5) * 4.0, 2.2 + Math.random() * 1.5);
          });
        }

        // Separate sub-components cleanly by explode ratio
        parts.forEach((p) => {
          p.mesh.position.copy(p.base).addScaledVector(p.dir, curExplode * 1.15);
        });

        // Rotate containment rings proportionally to output
        outerRing.rotation.z += dt * (0.4 + out * 1.6);
        innerRing.rotation.z -= dt * (0.7 + out * 2.2);

        // Update plasma shader & coolant fin heat glow
        plasmaUniforms.uTime.value = elapsed;
        plasmaUniforms.uOutput.value = out;
        plasmaUniforms.uHeat.value = ctrlRef.current.heat;
        finMat.emissiveIntensity = ctrlRef.current.heat * 2.8;
        coreLight.intensity = 3.2 + out * 3.8;
        coreLight.color.setHex(ctrlRef.current.heat > 0.55 ? 0xfb923c : 0x38bdf8);

        // Swarm nanites smoothly into housing seams
        nanoTimer = Math.max(0, nanoTimer - dt);
        naniteState.forEach((n, i) => {
          n.pos.lerp(n.target, Math.min(1, dt * (nanoTimer > 0 ? 4.2 : 8.5)));
          dummy.position.copy(n.pos);
          dummy.rotation.set(elapsed + n.phase, elapsed * 0.8, 0);
          const sc = nanoTimer > 0 ? 1.45 : 0.9;
          dummy.scale.setScalar(sc);
          dummy.updateMatrix();
          naniteMesh.setMatrixAt(i, dummy.matrix);
        });
        naniteMesh.instanceMatrix.needsUpdate = true;

        // Vent steam plume
        vents.forEach((v) => {
          if (v.life <= 0) {
            v.mat.opacity = 0;
            return;
          }
          v.life -= dt * 1.1;
          v.sp.position.addScaledVector(v.vel, dt);
          const sc = 0.6 + (1 - v.life) * 1.8;
          v.sp.scale.set(sc, sc, 1);
          v.mat.opacity = Math.max(0, v.life * 0.65);
        });

        if (elapsed - lastUiSync > 0.1) {
          lastUiSync = elapsed;
          setTempReadout(Math.round(280 + out * 180 + ctrlRef.current.heat * 620));
        }

        composer.render();
      },
      onResize(w, h) {
        camera.aspect = w / Math.max(h, 1);
        camera.updateProjectionMatrix();
        studio.setSize(w, h);
        composer.setSize(w, h);
      },
      dispose() {
        controls.dispose();
        disposeSceneGraph(scene);
        composer.dispose();
        studio.dispose();
      },
    };
  }, []);

  return (
    <SimulationShell
      title="MARK LXXXV ARC REACTOR"
      readout={`OUTPUT ${outputPct}% · ${tempReadout}K`}
      hint="DRAG TO ORBIT · SCROLL ZOOM · SLIDE TO EXPLODE"
      setup={setup}
      controls={
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 backdrop-blur-md bg-black/65 border border-white/15 px-2.5 py-1 text-[9px] text-neutral-300">
            EXPLODE
            <input
              type="range"
              min="0"
              max="100"
              value={explodePct}
              onChange={(e) => {
                const v = Number(e.target.value);
                setExplodePct(v);
                ctrlRef.current.explode = v / 100;
              }}
              className="w-20 accent-sky-400 cursor-pointer"
            />
          </label>
          <label className="flex items-center gap-2 backdrop-blur-md bg-black/65 border border-white/15 px-2.5 py-1 text-[9px] text-neutral-300">
            POWER
            <input
              type="range"
              min="20"
              max="120"
              value={outputPct}
              onChange={(e) => {
                const v = Number(e.target.value);
                setOutputPct(v);
                ctrlRef.current.output = v / 100;
              }}
              className="w-20 accent-sky-400 cursor-pointer"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              ctrlRef.current.nanoReq = true;
            }}
            className="px-2.5 py-1.5 backdrop-blur-md bg-black/65 border border-amber-400/50 hover:border-amber-300 text-[9px] tracking-[0.18em] text-amber-200 cursor-pointer"
          >
            NANO PULSE
          </button>
          <button
            type="button"
            onClick={() => {
              ctrlRef.current.ventReq = true;
            }}
            className="px-2.5 py-1.5 backdrop-blur-md bg-black/65 border border-sky-400/50 hover:border-sky-300 text-[9px] tracking-[0.18em] text-sky-200 cursor-pointer"
          >
            VENT CORE
          </button>
        </div>
      }
    />
  );
}
