import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { createSoftGlowTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

const HEX_MODES = [
  { id: 'stable', label: 'STABLE', stiffness: 8.5, chaos: 0.25 },
  { id: 'warp', label: 'WARP', stiffness: 4.5, chaos: 0.72 },
  { id: 'collapse', label: 'COLLAPSE', stiffness: 2.0, chaos: 1.45 },
];

export function ScarletWitchSim() {
  const [hexMode, setHexMode] = useState('warp');
  const [entropyPct, setEntropyPct] = useState(25);
  const ctrlRef = useRef({ stiffness: 4.5, chaos: 0.72 });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.18,
      background: 0x050306,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(44, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 0.2, 6.2);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.52,
      bloomRadius: 0.42,
      bloomThreshold: 0.65,
    });

    const rim = new THREE.DirectionalLight(0xfb7185, 1.5);
    rim.position.set(3, 4, 5);
    const chaosLight = new THREE.PointLight(0xe11d48, 3.2, 12);
    chaosLight.position.set(0, 0, 2.5);
    scene.add(rim, chaosLight);

    // ~1,200 suspended translucent beveled dark-crimson hexagonal reality tiles
    const cols = 40;
    const rows = 30;
    const count = cols * rows;
    const geo = new THREE.CylinderGeometry(0.088, 0.092, 0.04, 6);
    geo.rotateX(Math.PI * 0.5);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.45,
      roughness: 0.18,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.9,
    });

    const inst = new THREE.InstancedMesh(geo, mat, count);
    scene.add(inst);

    const tiles = [];
    const baseCol = new THREE.Color('#2d0914');
    const faultCol = new THREE.Color('#f43f5e');
    const hotCol = new THREE.Color('#ffe4e6');
    const cTmp = new THREE.Color();
    const dummy = new THREE.Object3D();

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = (c / (cols - 1) - 0.5) * 5.8 + (r % 2 ? 0.065 : -0.065);
        const by = (r / (rows - 1) - 0.5) * 3.9;
        const bz = -0.03 * (bx * bx + by * by);
        tiles.push({
          bx,
          by,
          bz,
          px: bx,
          py: by,
          pz: bz,
          vx: 0,
          vy: 0,
          vz: 0,
          rx: 0,
          ry: 0,
          seed: (r * 31 + c * 17) % 100,
        });
        dummy.position.set(bx, by, bz);
        dummy.updateMatrix();
        inst.setMatrixAt(r * cols + c, dummy.matrix);
        inst.setColorAt(r * cols + c, baseCol);
      }
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

    // Drifting crimson ash embers
    const ASH = 220;
    const ashPos = new Float32Array(ASH * 3);
    for (let i = 0; i < ASH; i++) {
      ashPos[i * 3] = (Math.random() - 0.5) * 7;
      ashPos[i * 3 + 1] = (Math.random() - 0.5) * 4.5;
      ashPos[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }
    const ashGeo = new THREE.BufferGeometry();
    ashGeo.setAttribute('position', new THREE.BufferAttribute(ashPos, 3));
    const ashMat = new THREE.PointsMaterial({
      map: createSoftGlowTexture('#fb7185', 64),
      size: 0.14,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Points(ashGeo, ashMat));

    const pointerWorld = new THREE.Vector3(0, 0, 0);
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

    let holding = false;
    let entropy = 0.2;
    let lastSync = 0;

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      raycaster.ray.intersectPlane(plane, pointerWorld);
      chaosLight.position.set(pointerWorld.x, pointerWorld.y, 2.2);
    };

    const onPointerDown = (e) => {
      holding = true;
      canvas.setPointerCapture(e.pointerId);
      simAudio.playHarmonicChord([196, 233.08, 293.66, 392]);
    };

    const onPointerUp = () => {
      holding = false;
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    return {
      onFrame(dt, elapsed) {
        const { stiffness, chaos } = ctrlRef.current;
        if (holding) {
          entropy = Math.min(1.5, entropy + dt * 0.85 * chaos);
        } else {
          entropy += (0.18 * chaos - entropy) * Math.min(1, dt * 1.8);
        }

        for (let i = 0; i < count; i++) {
          const t = tiles[i];
          const dx = t.px - pointerWorld.x;
          const dy = t.py - pointerWorld.y;
          const d = Math.max(0.05, Math.hypot(dx, dy));
          const push = Math.exp(-d * 1.55) * (0.45 + entropy * 1.35);

          // Force-field displacement + turbulent fracture when chaos entropy is high
          const turbX = Math.sin(elapsed * 3.8 + t.seed) * entropy * 0.65;
          const turbY = Math.cos(elapsed * 3.2 + t.seed * 1.3) * entropy * 0.65;
          const tx = t.bx + (dx / d) * push * 0.45 + turbX * (holding ? 1.2 : 0.25);
          const ty = t.by + (dy / d) * push * 0.45 + turbY * (holding ? 1.2 : 0.25);
          const tz = t.bz + push * 0.95 + Math.sin(elapsed * 5 + t.seed) * entropy * 0.4;

          t.vx = (t.vx + (tx - t.px) * stiffness * dt) * Math.exp(-4.2 * dt);
          t.vy = (t.vy + (ty - t.py) * stiffness * dt) * Math.exp(-4.2 * dt);
          t.vz = (t.vz + (tz - t.pz) * stiffness * dt) * Math.exp(-4.2 * dt);
          t.px += t.vx * dt;
          t.py += t.vy * dt;
          t.pz += t.vz * dt;

          t.rx = (t.py - t.by) * 0.9 + entropy * Math.sin(t.seed + elapsed * 3) * 0.45;
          t.ry = (t.px - t.bx) * 0.9 + entropy * Math.cos(t.seed + elapsed * 2.5) * 0.45;

          dummy.position.set(t.px, t.py, t.pz);
          dummy.rotation.set(t.rx, t.ry, 0);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);

          const stress = Math.min(1, push * 0.9 + Math.hypot(t.px - t.bx, t.py - t.by) * 1.35);
          cTmp.copy(baseCol).lerp(faultCol, stress);
          if (stress > 0.62) cTmp.lerp(hotCol, (stress - 0.62) * 2.0);
          inst.setColorAt(i, cTmp);
        }
        inst.instanceMatrix.needsUpdate = true;
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

        // Drift ash embers upward
        for (let i = 0; i < ASH; i++) {
          ashPos[i * 3 + 1] += dt * (0.3 + entropy * 0.45);
          ashPos[i * 3] += Math.sin(elapsed + i) * dt * 0.12;
          if (ashPos[i * 3 + 1] > 2.4) ashPos[i * 3 + 1] = -2.4;
        }
        ashGeo.attributes.position.needsUpdate = true;

        if (elapsed - lastSync > 0.08) {
          lastSync = elapsed;
          setEntropyPct(Math.min(100, Math.round((entropy / 1.4) * 100)));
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
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointerup', onPointerUp);
        disposeSceneGraph(scene);
        composer.dispose();
        studio.dispose();
      },
    };
  }, []);

  return (
    <SimulationShell
      title="CHAOS HEX PROBABILITY LATTICE"
      readout={`ENTROPY ${entropyPct}%`}
      hint="MOVE TO WARP REALITY · HOLD TO FRACTURE LATTICE"
      setup={setup}
      controls={
        <div className="flex gap-1.5">
          {HEX_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                simAudio.playClick();
                setHexMode(m.id);
                ctrlRef.current.stiffness = m.stiffness;
                ctrlRef.current.chaos = m.chaos;
              }}
              className={`px-2.5 py-1.5 backdrop-blur-md border text-[9px] tracking-[0.18em] cursor-pointer ${
                hexMode === m.id
                  ? 'border-rose-400 bg-rose-500/25 text-white'
                  : 'border-white/15 bg-black/65 text-neutral-400 hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      }
    />
  );
}
