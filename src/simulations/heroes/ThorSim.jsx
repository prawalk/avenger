import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { createBasaltTextures, createBrushedSteelTextures, createSoftGlowTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

const CHALLENGERS = [
  { id: 'thor', label: 'THOR', mode: 'lift', status: 'WORTHY — GOD OF THUNDER' },
  { id: 'cap', label: 'CAPTAIN AMERICA', mode: 'budge', status: 'ALMOST BUDGED' },
  { id: 'vision', label: 'VISION', mode: 'lift', status: 'WORTHY — SYNTHETIC MIND' },
  { id: 'tony', label: 'IRON MAN', mode: 'stuck', status: 'ARMOR OVERLOAD — UNMOVED' },
  { id: 'hulk', label: 'HULK', mode: 'stuck', status: 'FLOOR CRACKED — UNMOVED' },
];

function buildLightningPoints(start, end, disp = 0.75, depth = 4) {
  let segs = [[start.clone(), end.clone()]];
  let curDisp = disp;
  for (let d = 0; d < depth; d++) {
    const next = [];
    segs.forEach(([a, b]) => {
      const mid = new THREE.Vector3().lerpVectors(a, b, 0.5);
      mid.x += (Math.random() - 0.5) * curDisp;
      mid.z += (Math.random() - 0.5) * curDisp;
      next.push([a, mid], [mid, b]);
      if (d < 2 && Math.random() < 0.45) {
        const br = mid.clone().add(new THREE.Vector3((Math.random() - 0.5) * curDisp * 1.4, -curDisp * 0.85, (Math.random() - 0.5) * curDisp));
        next.push([mid, br]);
      }
    });
    segs = next;
    curDisp *= 0.55;
  }
  const flat = [];
  segs.forEach(([a, b]) => {
    flat.push(a.x, a.y, a.z, b.x, b.y, b.z);
  });
  return new Float32Array(flat);
}

export function ThorSim() {
  const [challengerIdx, setChallengerIdx] = useState(0);
  const [liftPct, setLiftPct] = useState(0);
  const ctrlRef = useRef({ mode: 'lift', strikeReq: false });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040507,
      shadows: true,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 2.35, 6.4);
    camera.lookAt(0, 0.35, 0);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.52,
      bloomRadius: 0.38,
      bloomThreshold: 0.68,
    });

    const basalt = createBasaltTextures(512);
    const steel = createBrushedSteelTextures(512, '#64748b');
    const sparkTex = createSoftGlowTexture('#38bdf8', 128);

    const ambLight = new THREE.DirectionalLight(0x64748b, 0.7);
    ambLight.position.set(-3, 6, 4);
    const stormFlashLight = new THREE.PointLight(0x7dd3fc, 0, 20);
    stormFlashLight.position.set(0, 4.2, 1.2);
    stormFlashLight.castShadow = true;
    scene.add(ambLight, stormFlashLight);

    // Cracked wet basalt rock plinth
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 2.8, 0.9, 10),
      new THREE.MeshStandardMaterial({
        color: 0x1c2029,
        metalness: 0.25,
        roughness: 0.36,
        bumpMap: basalt.bumpMap,
        bumpScale: 0.06,
        roughnessMap: basalt.roughnessMap,
      })
    );
    plinth.position.y = -0.65;
    plinth.receiveShadow = true;
    scene.add(plinth);

    // Sculpted Mjolnir Hammer (Uru beveled head + etched runes + leather grip + pommel)
    const hammerGroup = new THREE.Group();
    const uruMat = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      metalness: 0.92,
      roughness: 0.24,
      clearcoat: 0.5,
      bumpMap: steel.bumpMap,
      bumpScale: 0.012,
      roughnessMap: steel.roughnessMap,
    });
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 0.74), uruMat);
    head.position.y = 0.36;
    head.castShadow = true;
    const runeBand = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.14, 0.76),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.2 })
    );
    runeBand.position.y = 0.36;

    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.075, 1.15, 16),
      new THREE.MeshStandardMaterial({ color: 0x451a03, metalness: 0.1, roughness: 0.85 })
    );
    grip.position.y = 1.25;
    const pommel = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 24), uruMat);
    pommel.position.y = 1.88;

    hammerGroup.add(head, runeBand, grip, pommel);
    hammerGroup.position.set(0, -0.2, 0);
    hammerGroup.rotation.set(0.06, 0.28, -0.1);
    scene.add(hammerGroup);

    // Diagonal storm rain streaks
    const RAIN_COUNT = 260;
    const rPos = new Float32Array(RAIN_COUNT * 6);
    for (let i = 0; i < RAIN_COUNT; i++) {
      const x = (Math.random() - 0.5) * 12;
      const y = Math.random() * 7 - 1.5;
      const z = (Math.random() - 0.5) * 6;
      rPos[i * 6] = x;
      rPos[i * 6 + 1] = y;
      rPos[i * 6 + 2] = z;
      rPos[i * 6 + 3] = x - 0.06;
      rPos[i * 6 + 4] = y - 0.32;
      rPos[i * 6 + 5] = z;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
    const rain = new THREE.LineSegments(
      rainGeo,
      new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.24 })
    );
    scene.add(rain);

    // Dynamic 3D dielectric lightning bolt mesh
    const boltGeo = new THREE.BufferGeometry();
    boltGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
    const boltMat = new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0 });
    const boltMesh = new THREE.LineSegments(boltGeo, boltMat);
    scene.add(boltMesh);

    // Sparks underneath hammer on worthiness resistance
    const MAX_SP = 120;
    const spPos = new Float32Array(MAX_SP * 3);
    const spVel = Array.from({ length: MAX_SP }, () => new THREE.Vector3());
    const spLife = new Float32Array(MAX_SP);
    for (let i = 0; i < MAX_SP; i++) spPos[i * 3 + 2] = -999;
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    scene.add(
      new THREE.Points(
        spGeo,
        new THREE.PointsMaterial({
          map: sparkTex,
          size: 0.22,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );

    let spIdx = 0;
    const spawnSparks = (origin, n = 16) => {
      for (let i = 0; i < n; i++) {
        const k = spIdx % MAX_SP;
        spIdx++;
        spPos[k * 3] = origin.x;
        spPos[k * 3 + 1] = origin.y;
        spPos[k * 3 + 2] = origin.z;
        spVel[k].set((Math.random() - 0.5) * 4.5, 1.0 + Math.random() * 2.5, (Math.random() - 0.5) * 4.5);
        spLife[k] = 0.65;
      }
    };

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let draggingHammer = false;
    let dragStartY = 0;
    let hammerY = -0.2;
    let targetHammerY = -0.2;
    let boltLife = 0;
    let shake = 0;

    const triggerLightning = (tx = 0, ty = 0.2, tz = 0) => {
      const start = new THREE.Vector3(tx + (Math.random() - 0.5) * 2.0, 4.8, tz - 0.4);
      const end = new THREE.Vector3(tx, ty, tz);
      const pts = buildLightningPoints(start, end, 0.9, 4);
      boltGeo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
      boltLife = 1.0;
      stormFlashLight.position.set(tx, ty + 1.8, tz + 0.6);
      stormFlashLight.intensity = 16;
      shake = 0.14;
      spawnSparks(end, 22);
      simAudio.playThunderCrack();
    };

    const onPointerDown = (e) => {
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects([head, grip, pommel]);
      if (hits.length > 0) {
        draggingHammer = true;
        dragStartY = e.clientY;
        canvas.setPointerCapture(e.pointerId);
      } else {
        triggerLightning(ndc.x * 3.2, 0.15, 0);
      }
    };

    const onPointerMove = (e) => {
      if (!draggingHammer) return;
      const pull = Math.max(0, Math.min(1, (dragStartY - e.clientY) / 170));
      const mode = ctrlRef.current.mode;
      if (mode === 'lift') {
        targetHammerY = -0.2 + pull * 1.95;
        setLiftPct(Math.round(pull * 100));
        if (pull > 0.72 && boltLife <= 0.1) {
          triggerLightning(0, hammerY + 0.3, 0);
        }
      } else if (mode === 'budge') {
        targetHammerY = -0.2 + Math.min(0.18, pull * 0.24);
        setLiftPct(Math.round(Math.min(14, pull * 16)));
        if (pull > 0.35 && Math.random() < 0.2) {
          spawnSparks(new THREE.Vector3(0, -0.15, 0), 4);
          shake = 0.06;
        }
      } else {
        targetHammerY = -0.2 + Math.sin(performance.now() * 0.05) * 0.025 * pull;
        setLiftPct(0);
        if (pull > 0.25 && Math.random() < 0.3) {
          spawnSparks(new THREE.Vector3(0, -0.16, 0), 6);
          shake = 0.09 * pull;
          if (Math.random() < 0.08) simAudio.playStoneScrape();
        }
      }
    };

    const onPointerUp = () => {
      if (draggingHammer) {
        draggingHammer = false;
        targetHammerY = -0.2;
        setLiftPct(0);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    return {
      onFrame(dt, elapsed) {
        if (ctrlRef.current.strikeReq) {
          ctrlRef.current.strikeReq = false;
          triggerLightning(0, hammerY + 0.35, 0);
        }

        hammerY += (targetHammerY - hammerY) * Math.min(1, dt * 8);
        hammerGroup.position.y = hammerY;
        const lifted = Math.max(0, hammerY + 0.2);
        runeBand.material.opacity = 0.18 + Math.min(0.8, lifted * 0.5 + boltLife * 0.6);

        // Animate rain streaks falling diagonally
        const arr = rainGeo.attributes.position.array;
        for (let i = 0; i < RAIN_COUNT; i++) {
          arr[i * 6] -= dt * 1.4;
          arr[i * 6 + 1] -= dt * 8.5;
          arr[i * 6 + 3] = arr[i * 6] - 0.06;
          arr[i * 6 + 4] = arr[i * 6 + 1] - 0.32;
          if (arr[i * 6 + 1] < -1.5) {
            arr[i * 6] = (Math.random() - 0.5) * 12;
            arr[i * 6 + 1] = 5.5;
            arr[i * 6 + 3] = arr[i * 6] - 0.06;
            arr[i * 6 + 4] = 5.18;
          }
        }
        rainGeo.attributes.position.needsUpdate = true;

        if (boltLife > 0) {
          boltLife = Math.max(0, boltLife - dt * 3.4);
          boltMat.opacity = boltLife;
        }
        stormFlashLight.intensity = Math.max(0, stormFlashLight.intensity - dt * 36);

        for (let i = 0; i < MAX_SP; i++) {
          if (spLife[i] <= 0) {
            spPos[i * 3 + 2] = -999;
            continue;
          }
          spLife[i] -= dt * 1.8;
          spVel[i].y -= 9.5 * dt;
          spPos[i * 3] += spVel[i].x * dt;
          spPos[i * 3 + 1] += spVel[i].y * dt;
          spPos[i * 3 + 2] += spVel[i].z * dt;
        }
        spGeo.attributes.position.needsUpdate = true;

        shake = Math.max(0, shake - dt * 0.55);
        camera.position.set((Math.random() - 0.5) * shake, 2.35 + (Math.random() - 0.5) * shake, 6.4);
        void elapsed;
        composer.render();
      },
      onResize(w, h) {
        camera.aspect = w / Math.max(h, 1);
        camera.updateProjectionMatrix();
        studio.setSize(w, h);
        composer.setSize(w, h);
      },
      dispose() {
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        disposeSceneGraph(scene);
        composer.dispose();
        studio.dispose();
      },
    };
  }, []);

  const currentChallenger = CHALLENGERS[challengerIdx];

  return (
    <SimulationShell
      title="NIDAVELLIR STORM & MJOLNIR TEST"
      readout={`${currentChallenger.status} · LIFT ${liftPct}%`}
      hint="DRAG MJOLNIR UPWARD · CLICK SKY FOR LIGHTNING"
      setup={setup}
      controls={
        <div className="flex flex-wrap items-center gap-1.5">
          {CHALLENGERS.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                simAudio.playClick();
                setChallengerIdx(idx);
                ctrlRef.current.mode = c.mode;
              }}
              className={`px-2 py-1 backdrop-blur-md border text-[9px] tracking-[0.16em] cursor-pointer ${
                challengerIdx === idx
                  ? 'border-sky-400 bg-sky-500/25 text-white'
                  : 'border-white/15 bg-black/65 text-neutral-400 hover:text-white'
              }`}
            >
              {c.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              ctrlRef.current.strikeReq = true;
            }}
            className="px-2.5 py-1 backdrop-blur-md bg-black/65 border border-sky-400/50 hover:border-sky-300 text-[9px] tracking-[0.18em] text-sky-200 cursor-pointer"
          >
            SUMMON BOLT
          </button>
        </div>
      }
    />
  );
}
