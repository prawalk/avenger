import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { createSoftGlowTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

export function CaptainMarvelSim() {
  const [chargePct, setChargePct] = useState(0);
  const [bursts, setBursts] = useState(0);
  const ctrlRef = useRef({ holding: false });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040407,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(45, width / Math.max(height, 1), 0.1, 100);
    camera.position.set(0, 1.4, 7.2);
    camera.lookAt(0, 0, 0);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.54,
      bloomRadius: 0.42,
      bloomThreshold: 0.62,
    });

    const photonTex = createSoftGlowTexture('#fde047', 64);

    // Central Binary Photon Core
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const coreMesh = new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 32), coreMat);
    const coreLight = new THREE.PointLight(0xfbbf24, 5.5, 16);
    scene.add(coreMesh, coreLight);

    const shockRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.6, 0.04, 16, 64),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0, blending: THREE.AdditiveBlending })
    );
    shockRing.rotation.x = Math.PI * 0.5;
    scene.add(shockRing);

    // 4,000+ GPU Photon Particles obeying inverse-square orbital gravity
    const COUNT = 4000;
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const radii = new Float32Array(COUNT);
    const angles = new Float32Array(COUNT);
    const yOff = new Float32Array(COUNT);
    const radVel = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      const r = 0.75 + Math.pow(Math.random(), 0.7) * 4.2;
      const a = Math.random() * Math.PI * 2;
      radii[i] = r;
      angles[i] = a;
      yOff[i] = (Math.random() - 0.5) * 0.42 * (r / 3.0);
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = yOff[i];
      pos[i * 3 + 2] = Math.sin(a) * r;

      const isBlue = i % 4 === 0;
      col[i * 3] = isBlue ? 0.35 : 1.0;
      col[i * 3 + 1] = isBlue ? 0.78 : 0.82;
      col[i * 3 + 2] = isBlue ? 1.0 : 0.25;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pMat = new THREE.PointsMaterial({
      map: photonTex,
      size: 0.14,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Points(pGeo, pMat));

    let charge = 0;
    let ringAge = -1;
    let lastSync = 0;

    const releaseBurst = () => {
      ctrlRef.current.holding = false;
      if (charge >= 0.4) {
        const power = 5.5 + charge * 9.0;
        for (let i = 0; i < COUNT; i++) {
          radVel[i] += power / (0.6 + radii[i] * 0.4);
        }
        ringAge = 0;
        simAudio.playKineticBoom(1.4);
        simAudio.playHarmonicChord([261.63, 392, 523.25, 783.99]);
        setBursts((b) => b + 1);
      }
      charge = 0;
      setChargePct(0);
    };

    const onPointerDown = (e) => {
      ctrlRef.current.holding = true;
      canvas.setPointerCapture(e.pointerId);
      simAudio.playServoWhir(1.2);
    };
    const onPointerUp = releaseBurst;

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    return {
      onFrame(dt, elapsed) {
        if (ctrlRef.current.holding) {
          charge = Math.min(1, charge + dt * 0.72);
        } else {
          charge = Math.max(0, charge - dt * 0.9);
        }

        const gravPull = 1.0 + charge * 2.8;
        for (let i = 0; i < COUNT; i++) {
          const r = radii[i];
          // Inverse-square orbital angular velocity omega ~ 1 / r^1.2
          const omega = (1.6 / Math.pow(Math.max(0.45, r), 1.15)) * (1 + charge * 1.4);
          angles[i] += omega * dt;

          // Pull toward compressed orbit during Binary charge, or let supernova wave decay
          const restR = 0.75 + ((i * 0.61803) % 1) * 4.0;
          const targetR = restR * (1 - charge * 0.58);
          radVel[i] = (radVel[i] + (targetR - r) * gravPull * 2.4 * dt) * Math.exp(-2.8 * dt);
          radii[i] = Math.max(0.35, r + radVel[i] * dt);

          pos[i * 3] = Math.cos(angles[i]) * radii[i];
          pos[i * 3 + 1] = yOff[i] * (1 - charge * 0.65);
          pos[i * 3 + 2] = Math.sin(angles[i]) * radii[i];
        }
        pGeo.attributes.position.needsUpdate = true;

        coreMesh.scale.setScalar(0.9 + charge * 0.85);
        coreMat.color.setHex(charge > 0.65 ? 0xe0f2fe : 0xfacc15);
        coreLight.color.setHex(charge > 0.65 ? 0x38bdf8 : 0xfbbf24);
        coreLight.intensity = 4.5 + charge * 8.0;

        if (ringAge >= 0) {
          ringAge += dt * 1.8;
          shockRing.scale.setScalar(1 + ringAge * 10);
          shockRing.material.opacity = Math.max(0, 1 - ringAge);
          if (ringAge >= 1) ringAge = -1;
        }

        if (elapsed - lastSync > 0.08) {
          lastSync = elapsed;
          const pct = Math.round(charge * 100);
          setChargePct((prev) => (prev === pct ? prev : pct));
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
      title="BINARY PHOTON ACCRETION WELL"
      readout={`BINARY CHARGE ${chargePct}% · SUPERNOVAS ${bursts}`}
      hint="HOLD TO COMPRESS PHOTONS · RELEASE ABOVE 40% FOR SUPERNOVA"
      setup={setup}
      controls={
        <button
          type="button"
          onPointerDown={() => {
            ctrlRef.current.holding = true;
            simAudio.playServoWhir(1.2);
          }}
          onPointerUp={() => {
            ctrlRef.current.holding = false;
          }}
          onPointerLeave={() => {
            ctrlRef.current.holding = false;
          }}
          className="px-3.5 py-1.5 backdrop-blur-md bg-amber-950/60 border border-amber-400/60 hover:bg-amber-500/30 text-[10px] tracking-[0.2em] text-amber-100 cursor-pointer"
        >
          HOLD BINARY CHARGE
        </button>
      }
    />
  );
}
