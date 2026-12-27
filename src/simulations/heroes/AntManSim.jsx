import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { createBrushedSteelTextures, createSoftGlowTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

function formatUnit(logVal) {
  if (logVal < 0.7) return `${(20 * Math.pow(0.1, logVal)).toFixed(1)} M (GIANT)`;
  if (logVal < 1.5) return '1.78 M (HUMAN)';
  if (logVal < 2.4) return `${(15 * Math.pow(0.12, logVal - 1.4)).toFixed(1)} MM (ANT)`;
  if (logVal < 3.3) return `${(400 * Math.pow(0.1, logVal - 2.3)).toFixed(0)} µM (CELL)`;
  return 'SUBATOMIC QUANTUM';
}

export function AntManSim() {
  const [scaleVal, setScaleVal] = useState(1.0);
  const [unitLabel, setUnitLabel] = useState('1.78 M (HUMAN)');
  const ctrlRef = useRef({ targetScale: 1.0 });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040507,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(48, width / Math.max(height, 1), 0.01, 220);
    camera.position.set(0, 0.3, 6.0);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.5,
      bloomRadius: 0.4,
      bloomThreshold: 0.65,
    });

    const steelMaps = createBrushedSteelTextures(256, '#334155');
    const bokehTex = createSoftGlowTexture('#c084fc', 128);

    const keyLight = new THREE.DirectionalLight(0xe2e8f0, 1.4);
    keyLight.position.set(4, 6, 5);
    const quantumLight = new THREE.PointLight(0xa855f7, 4.0, 20);
    scene.add(keyLight, quantumLight);

    const world = new THREE.Group();
    scene.add(world);

    // Tier 0: Giant-Man Dark Skyline Blocks (z ~ -12..0)
    const cityGroup = new THREE.Group();
    const bldgMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.3 });
    for (let i = 0; i < 16; i++) {
      const h = 3 + (i % 5) * 2.2;
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.3, h, 1.3), bldgMat);
      const a = (i / 16) * Math.PI * 2;
      const r = 4.2 + (i % 3) * 1.4;
      m.position.set(Math.cos(a) * r, h * 0.5 - 3.5, Math.sin(a) * r);
      cityGroup.add(m);
    }
    world.add(cityGroup);

    // Tier 1: Macro Desktop Machined Gears & Circuits
    const gearGroup = new THREE.Group();
    gearGroup.scale.setScalar(0.18);
    const gearMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.92, roughness: 0.22, bumpMap: steelMaps.bumpMap, bumpScale: 0.01 });
    for (let i = 0; i < 5; i++) {
      const g = new THREE.Mesh(new THREE.TorusGeometry(1.4 + i * 0.55, 0.14, 12, 24), gearMat);
      g.position.set(((i % 3) - 1) * 1.6, ((i % 2) - 0.5) * 1.4, -i * 0.2);
      gearGroup.add(g);
    }
    world.add(gearGroup);

    // Tier 2-3: Translucent Cellular Spheres & Double-Helix Molecular Rings
    const cellGroup = new THREE.Group();
    cellGroup.scale.setScalar(0.03);
    const cellMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.15, transmission: 0.5, transparent: true, opacity: 0.65 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.65, 2), cellMat);
      s.position.set(Math.cos(a) * 2.2, Math.sin(a * 2) * 0.8, Math.sin(a) * 1.8);
      cellGroup.add(s);
    }
    world.add(cellGroup);

    // Tier 4: Subatomic Quantum Realm Torus-Knot Fractal
    const quantumGroup = new THREE.Group();
    quantumGroup.scale.setScalar(0.0045);
    const qKnot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.5, 0.38, 128, 20),
      new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        metalness: 0.75,
        roughness: 0.18,
        emissive: new THREE.Color(0xf43f5e),
        emissiveIntensity: 0.85,
      })
    );
    quantumGroup.add(qKnot);
    world.add(quantumGroup);

    // Soft Depth-of-Field Bokeh Particles
    const BOKEH = 220;
    const bPos = new Float32Array(BOKEH * 3);
    for (let i = 0; i < BOKEH; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.2 + Math.random() * 6.5;
      bPos[i * 3] = Math.cos(a) * r;
      bPos[i * 3 + 1] = (Math.random() - 0.5) * 5.0;
      bPos[i * 3 + 2] = (Math.random() - 0.5) * 8.0;
    }
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
    scene.add(
      new THREE.Points(
        bGeo,
        new THREE.PointsMaterial({ map: bokehTex, size: 0.26, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
      )
    );

    const onWheel = (e) => {
      e.preventDefault();
      const next = Math.max(0, Math.min(4, ctrlRef.current.targetScale + (e.deltaY > 0 ? 0.22 : -0.22)));
      ctrlRef.current.targetScale = next;
      setScaleVal(Number(next.toFixed(2)));
      setUnitLabel(formatUnit(next));
    };

    canvas.addEventListener('wheel', onWheel, { passive: false });

    let curScale = 1.0;

    return {
      onFrame(dt, elapsed) {
        curScale += (ctrlRef.current.targetScale - curScale) * Math.min(1, dt * 5.2);

        // Logarithmic exponential world zoom so nested scales glide continuously past camera
        const zoomFactor = Math.pow(6.2, curScale - 1.0);
        world.scale.setScalar(zoomFactor);

        gearGroup.rotation.z = elapsed * 0.45;
        cellGroup.rotation.y = elapsed * 0.38;
        qKnot.rotation.x = elapsed * 0.55;
        qKnot.rotation.y = elapsed * 0.72;
        quantumLight.intensity = 2.0 + Math.max(0, curScale - 2.0) * 3.0;

        composer.render();
      },
      onResize(w, h) {
        camera.aspect = w / Math.max(h, 1);
        camera.updateProjectionMatrix();
        studio.setSize(w, h);
        composer.setSize(w, h);
      },
      dispose() {
        canvas.removeEventListener('wheel', onWheel);
        disposeSceneGraph(scene);
        composer.dispose();
        studio.dispose();
      },
    };
  }, []);

  return (
    <SimulationShell
      title="PYM PARTICLE CONTINUOUS SCALE DIVE"
      readout={unitLabel}
      hint="SCROLL OR SLIDE SCALE REGULATOR TO QUANTUM REALM"
      setup={setup}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: 'GIANT', val: 0 },
            { label: 'HUMAN', val: 1 },
            { label: 'ANT', val: 2.1 },
            { label: 'QUANTUM', val: 3.9 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                simAudio.playServoWhir(1.0 + preset.val * 0.25);
                ctrlRef.current.targetScale = preset.val;
                setScaleVal(preset.val);
                setUnitLabel(formatUnit(preset.val));
              }}
              className="px-2 py-1 backdrop-blur-md bg-black/65 border border-white/15 hover:border-rose-400 text-[9px] tracking-[0.16em] text-neutral-200 cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
          <input
            type="range"
            min="0"
            max="4"
            step="0.02"
            value={scaleVal}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              ctrlRef.current.targetScale = v;
              setScaleVal(v);
              setUnitLabel(formatUnit(v));
            }}
            aria-label="Scale Regulator"
            className="w-28 accent-rose-500 cursor-pointer"
          />
        </div>
      }
    />
  );
}
