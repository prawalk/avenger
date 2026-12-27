import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { stepSpring } from '../core/physics';
import { createBrushedSteelTextures, createSoftGlowTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

const STANCES = ['GUARD', 'WHIP', 'DRAGON'];

export function ShangChiSim() {
  const [stance, setStance] = useState('WHIP');
  const [pulses, setPulses] = useState(0);
  const ctrlRef = useRef({ stance: 'WHIP', pulseReq: false });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040507,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(45, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 0.35, 6.4);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.46,
      bloomRadius: 0.36,
      bloomThreshold: 0.68,
    });

    const steelMaps = createBrushedSteelTextures(256, '#d97706');
    const sparkTex = createSoftGlowTexture('#fde047', 128);

    const keyLight = new THREE.DirectionalLight(0xfef3c7, 1.5);
    keyLight.position.set(4, 5, 5);
    const jadeLight = new THREE.PointLight(0x10b981, 2.2, 12);
    jadeLight.position.set(-2, -1, 2);
    const goldLight = new THREE.PointLight(0xf59e0b, 3.2, 12);
    scene.add(keyLight, jadeLight, goldLight);

    // 10 beveled bronze-gold metallic torus rings obeying coupled 3D spring-damper physics
    const ringGeo = new THREE.TorusGeometry(0.38, 0.085, 20, 48);
    const ringMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      metalness: 0.94,
      roughness: 0.18,
      clearcoat: 0.9,
      bumpMap: steelMaps.bumpMap,
      bumpScale: 0.008,
      emissive: new THREE.Color(0xb45309),
      emissiveIntensity: 0.24,
    });

    const rings = Array.from({ length: 10 }, (_, idx) => {
      const mesh = new THREE.Mesh(ringGeo, ringMat);
      scene.add(mesh);
      return {
        idx,
        mesh,
        pos: new THREE.Vector3((idx - 4.5) * 0.25, 0, 0),
        vel: new THREE.Vector3(),
        target: new THREE.Vector3(),
      };
    });

    // Additive translucent ribbon trail
    const TRAIL = 36;
    const trailPts = Array.from({ length: TRAIL }, () => new THREE.Vector3());
    const trailGeo = new THREE.BufferGeometry().setFromPoints(trailPts);
    const trailLine = new THREE.Line(
      trailGeo,
      new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.65 })
    );
    scene.add(trailLine);

    // Kinetic golden shockwave ring on click
    const shockMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.03, 12, 64),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0, blending: THREE.AdditiveBlending })
    );
    scene.add(shockMesh);

    // Sparks
    const MAX_SP = 150;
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
          size: 0.2,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    let spIdx = 0;
    const emitSparks = (pt, n = 4) => {
      for (let i = 0; i < n; i++) {
        const k = spIdx % MAX_SP;
        spIdx++;
        spPos[k * 3] = pt.x;
        spPos[k * 3 + 1] = pt.y;
        spPos[k * 3 + 2] = pt.z;
        spVel[k].set((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
        spLife[k] = 0.6;
      }
    };

    const cursorWorld = new THREE.Vector3(0, 0, 0);
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    let shockAge = -1;
    let ringBurst = 0;

    const triggerPulse = () => {
      ringBurst = 1.0;
      shockAge = 0;
      shockMesh.position.copy(cursorWorld);
      rings.forEach((r) => {
        const dir = r.pos.clone().sub(cursorWorld).normalize();
        if (dir.lengthSq() < 0.01) dir.set(Math.random() - 0.5, Math.random() - 0.5, 0.2).normalize();
        r.vel.addScaledVector(dir, 9.5);
        emitSparks(r.pos, 6);
      });
      simAudio.playMetallicClang(1.38);
      simAudio.playHarmonicChord([293.66, 440, 587.33, 880]);
      setPulses((n) => n + 1);
    };

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      raycaster.ray.intersectPlane(plane, cursorWorld);
    };

    const onClick = () => {
      triggerPulse();
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('click', onClick);

    return {
      onFrame(dt, elapsed) {
        if (ctrlRef.current.pulseReq) {
          ctrlRef.current.pulseReq = false;
          triggerPulse();
        }

        const curStance = ctrlRef.current.stance;
        ringBurst = Math.max(0, ringBurst - dt * 1.6);
        goldLight.position.copy(cursorWorld).add(new THREE.Vector3(0, 0, 1.5));

        rings.forEach((r, i) => {
          if (curStance === 'GUARD') {
            const a = (i / 10) * Math.PI * 2 + elapsed * 1.4;
            const rad = 1.15 + ringBurst * 1.4;
            r.target.set(
              cursorWorld.x + Math.cos(a) * rad,
              cursorWorld.y + Math.sin(a) * rad * 0.72,
              Math.sin(a * 2 + elapsed) * 0.45
            );
            stepSpring(r.pos, r.target, r.vel, 85, 9, dt, r.pos);
            r.mesh.lookAt(cursorWorld);
          } else if (curStance === 'WHIP') {
            const leader = i === 0 ? cursorWorld : rings[i - 1].pos;
            r.target.copy(leader).add(new THREE.Vector3(i === 0 ? 0 : -0.32, Math.sin(elapsed * 5 + i * 0.6) * 0.14, 0));
            stepSpring(r.pos, r.target, r.vel, 110, 10, dt, r.pos);
            r.mesh.rotation.set(elapsed * 2 + i, elapsed * 1.5, i * 0.3);
          } else {
            // DRAGON double-helix counter-rotating vortex
            const helix = i % 2 === 0 ? 1 : -1;
            const a = elapsed * 2.6 * helix + i * 0.65;
            const rad = 0.85 + Math.sin(elapsed * 2 + i) * 0.35 + ringBurst * 1.6;
            r.target.set(
              cursorWorld.x + Math.cos(a) * rad,
              cursorWorld.y + ((i - 4.5) * 0.32),
              Math.sin(a) * rad
            );
            stepSpring(r.pos, r.target, r.vel, 75, 8.5, dt, r.pos);
            r.mesh.rotation.set(a, elapsed * 1.8, 0.5);
          }

          r.mesh.position.copy(r.pos);
        });

        // Inter-ring clash sparks
        for (let i = 0; i < rings.length - 1; i++) {
          if (rings[i].pos.distanceTo(rings[i + 1].pos) < 0.42 && Math.random() < 0.12) {
            emitSparks(rings[i].pos, 2);
          }
        }

        // Update trailing golden silk ribbon
        for (let i = TRAIL - 1; i > 0; i--) {
          trailPts[i].copy(trailPts[i - 1]);
        }
        trailPts[0].copy(rings[0].pos);
        trailGeo.setFromPoints(trailPts);

        if (shockAge >= 0) {
          shockAge += dt * 2.2;
          const sc = 1 + shockAge * 6.5;
          shockMesh.scale.setScalar(sc);
          shockMesh.material.opacity = Math.max(0, 1 - shockAge);
          if (shockAge >= 1) shockAge = -1;
        }

        for (let i = 0; i < MAX_SP; i++) {
          if (spLife[i] <= 0) {
            spPos[i * 3 + 2] = -999;
            continue;
          }
          spLife[i] -= dt * 1.8;
          spPos[i * 3] += spVel[i].x * dt;
          spPos[i * 3 + 1] += spVel[i].y * dt;
          spPos[i * 3 + 2] += spVel[i].z * dt;
        }
        spGeo.attributes.position.needsUpdate = true;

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
        canvas.removeEventListener('click', onClick);
        disposeSceneGraph(scene);
        composer.dispose();
        studio.dispose();
      },
    };
  }, []);

  return (
    <SimulationShell
      title="TEN RINGS RIGID-BODY SANDBOX"
      readout={`STANCE ${stance} · PULSES ${pulses}`}
      hint="MOVE TO GUIDE RINGS · CLICK FOR KINETIC PULSE"
      setup={setup}
      controls={
        <div className="flex gap-1.5">
          {STANCES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                simAudio.playClick();
                setStance(s);
                ctrlRef.current.stance = s;
              }}
              className={`px-2.5 py-1.5 backdrop-blur-md border text-[9px] tracking-[0.18em] cursor-pointer ${
                stance === s
                  ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                  : 'border-white/15 bg-black/65 text-neutral-400 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              ctrlRef.current.pulseReq = true;
            }}
            className="px-2.5 py-1.5 backdrop-blur-md bg-black/65 border border-white/20 hover:border-white/55 text-[9px] tracking-[0.18em] text-neutral-200 cursor-pointer"
          >
            PULSE
          </button>
        </div>
      }
    />
  );
}
