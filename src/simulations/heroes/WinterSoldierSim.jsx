import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { createBrushedSteelTextures, createSoftGlowTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

function normDeg(d) {
  let a = ((d % 360) + 360) % 360;
  if (a > 180) a -= 360;
  return a;
}

export function WinterSoldierSim() {
  const [alignedCount, setAlignedCount] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [torquePct, setTorquePct] = useState(0);

  const ctrlRef = useRef({ squeezing: false, autoReq: false, resetReq: false });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040507,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 0.25, 6.2);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.46,
      bloomRadius: 0.35,
      bloomThreshold: 0.68,
    });

    const steelMaps = createBrushedSteelTextures(512, '#475569');
    const sparkTex = createSoftGlowTexture('#38bdf8', 128);

    const keyLight = new THREE.DirectionalLight(0xe2e8f0, 1.4);
    keyLight.position.set(3, 5, 5);
    const coreLight = new THREE.PointLight(0xe11d48, 3.0, 10);
    coreLight.position.set(0, 0, 2.0);
    scene.add(keyLight, coreLight);

    // Internal hydraulic pistons advancing forward when all 3 rings lock
    const pistonGroup = new THREE.Group();
    const pistonMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.94, roughness: 0.22 });
    const pistons = [0, 1, 2].map((i) => {
      const a = (i / 3) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.4, 16), pistonMat);
      p.rotation.x = Math.PI * 0.5;
      p.position.set(Math.cos(a) * 0.4, Math.sin(a) * 0.4, -0.8);
      pistonGroup.add(p);
      return p;
    });
    scene.add(pistonGroup);

    // Vertical calibration laser line (target notch angle = 0 rad = top +Y)
    const laser = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 3.8, 0.02),
      new THREE.MeshBasicMaterial({ color: 0xe11d48 })
    );
    laser.position.set(0, 1.1, 0.35);
    scene.add(laser);

    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.92,
      roughness: 0.24,
      roughnessMap: steelMaps.roughnessMap,
      bumpMap: steelMaps.bumpMap,
      bumpScale: 0.014,
    });

    // 3 concentric stacked brushed-titanium cipher rings
    const ringSpecs = [
      { id: 0, inner: 1.5, outer: 1.88, z: 0.0, initDeg: 68 },
      { id: 1, inner: 1.04, outer: 1.42, z: 0.14, initDeg: -115 },
      { id: 2, inner: 0.58, outer: 0.96, z: 0.28, initDeg: 142 },
    ];

    const rings = ringSpecs.map((spec) => {
      const grp = new THREE.Group();
      grp.position.z = spec.z;

      const body = new THREE.Mesh(
        new THREE.TorusGeometry((spec.inner + spec.outer) * 0.5, (spec.outer - spec.inner) * 0.45, 16, 64),
        titaniumMat
      );
      const seamMat = new THREE.MeshBasicMaterial({ color: 0xe11d48 });
      const notch = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, (spec.outer - spec.inner) * 0.92, 0.26),
        seamMat
      );
      notch.position.set(0, (spec.inner + spec.outer) * 0.5, 0.04);

      grp.add(body, notch);
      grp.rotation.z = (-spec.initDeg * Math.PI) / 180;
      scene.add(grp);

      return { ...spec, grp, body, seamMat, angleDeg: spec.initDeg, aligned: false };
    });

    // Sparks on magnetic detent snap
    const MAX_SP = 90;
    const spPos = new Float32Array(MAX_SP * 3);
    const spVel = Array.from({ length: MAX_SP }, () => new THREE.Vector3());
    const spLife = new Float32Array(MAX_SP);
    for (let i = 0; i < MAX_SP; i++) spPos[i * 3 + 2] = -999;
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    scene.add(new THREE.Points(spGeo, new THREE.PointsMaterial({ map: sparkTex, size: 0.2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
    let spIdx = 0;

    const spawnSnapSparks = (rMid) => {
      for (let i = 0; i < 18; i++) {
        const k = spIdx % MAX_SP;
        spIdx++;
        spPos[k * 3] = 0;
        spPos[k * 3 + 1] = rMid;
        spPos[k * 3 + 2] = 0.35;
        spVel[k].set((Math.random() - 0.5) * 4.5, (Math.random() - 0.5) * 4.5, 1 + Math.random() * 2);
        spLife[k] = 0.6;
      }
    };

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const zPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hitPt = new THREE.Vector3();

    let dragRing = null;
    let prevAngle = 0;
    let torque = 0;

    const checkSnap = (r) => {
      if (Math.abs(normDeg(r.angleDeg)) <= 4.5 && !r.aligned) {
        r.angleDeg = 0;
        r.aligned = true;
        r.grp.rotation.z = 0;
        r.seamMat.color.setHex(0x38bdf8);
        spawnSnapSparks((r.inner + r.outer) * 0.5);
        simAudio.playMetallicClang(0.85 + r.id * 0.14);
        const count = rings.filter((x) => x.aligned).length;
        setAlignedCount(count);
        if (count === 3) {
          setUnlocked(true);
          laser.material.color.setHex(0x38bdf8);
          coreLight.color.setHex(0x38bdf8);
          simAudio.playHarmonicChord([261.63, 329.63, 523.25]);
        }
      } else if (Math.abs(normDeg(r.angleDeg)) > 4.5 && r.aligned) {
        r.aligned = false;
        r.seamMat.color.setHex(0xe11d48);
        setAlignedCount(rings.filter((x) => x.aligned).length);
        setUnlocked(false);
        laser.material.color.setHex(0xe11d48);
        coreLight.color.setHex(0xe11d48);
      }
    };

    const onPointerDown = (e) => {
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(zPlane, hitPt)) {
        const dist = Math.hypot(hitPt.x, hitPt.y);
        const found = rings.find((r) => dist >= r.inner - 0.12 && dist <= r.outer + 0.12);
        if (found) {
          dragRing = found;
          prevAngle = Math.atan2(hitPt.y, hitPt.x);
          canvas.setPointerCapture(e.pointerId);
        }
      }
    };

    const onPointerMove = (e) => {
      if (!dragRing) return;
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(zPlane, hitPt)) {
        const ang = Math.atan2(hitPt.y, hitPt.x);
        let delta = ((prevAngle - ang) * 180) / Math.PI;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        prevAngle = ang;
        if (dragRing.aligned && Math.abs(delta) < 1.8) return;
        dragRing.angleDeg += delta;
        dragRing.grp.rotation.z = (-dragRing.angleDeg * Math.PI) / 180;
        checkSnap(dragRing);
      }
    };

    const onPointerUp = () => {
      dragRing = null;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    return {
      onFrame(dt) {
        if (ctrlRef.current.autoReq) {
          ctrlRef.current.autoReq = false;
          rings.forEach((r) => {
            r.angleDeg = 0;
            r.aligned = false;
            checkSnap(r);
          });
        }
        if (ctrlRef.current.resetReq) {
          ctrlRef.current.resetReq = false;
          rings.forEach((r) => {
            r.angleDeg = r.initDeg + (Math.random() - 0.5) * 40;
            r.grp.rotation.z = (-r.angleDeg * Math.PI) / 180;
            r.aligned = false;
            r.seamMat.color.setHex(0xe11d48);
          });
          setAlignedCount(0);
          setUnlocked(false);
          laser.material.color.setHex(0xe11d48);
          coreLight.color.setHex(0xe11d48);
        }

        const allLocked = rings.every((r) => r.aligned);
        if (allLocked && ctrlRef.current.squeezing) {
          torque = Math.min(1, torque + dt * 1.1);
        } else {
          torque = Math.max(0, torque - dt * 1.6);
        }
        setTorquePct((prev) => {
          const next = Math.round(torque * 100);
          return prev === next ? prev : next;
        });

        // Drive hydraulic pistons forward on unlock & compress under grip torque
        const targetZ = allLocked ? -0.25 + torque * 0.42 : -0.85;
        pistons.forEach((p) => {
          p.position.z += (targetZ - p.position.z) * Math.min(1, dt * 8);
        });

        for (let i = 0; i < MAX_SP; i++) {
          if (spLife[i] <= 0) {
            spPos[i * 3 + 2] = -999;
            continue;
          }
          spLife[i] -= dt * 1.9;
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
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        disposeSceneGraph(scene);
        composer.dispose();
        studio.dispose();
      },
    };
  }, []);

  return (
    <SimulationShell
      title="VIBRANIUM ARM CIPHER DRUM"
      readout={unlocked ? `WAKANDAN ONLINE · TORQUE ${torquePct}%` : `SEALS ${alignedCount}/3`}
      hint="DRAG EACH TITANIUM RING TO ALIGN NOTCH AT 12 O'CLOCK"
      setup={setup}
      controls={
        <div className="flex flex-wrap gap-1.5">
          {unlocked && (
            <button
              type="button"
              onPointerDown={() => {
                ctrlRef.current.squeezing = true;
                simAudio.playServoWhir(0.9);
              }}
              onPointerUp={() => {
                ctrlRef.current.squeezing = false;
              }}
              onPointerLeave={() => {
                ctrlRef.current.squeezing = false;
              }}
              className="px-3 py-1.5 backdrop-blur-md bg-sky-950/60 border border-sky-400/70 text-[9px] tracking-[0.2em] text-sky-100 cursor-pointer"
            >
              HOLD GRIP TORQUE
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              ctrlRef.current.autoReq = true;
            }}
            className="px-2.5 py-1.5 backdrop-blur-md bg-black/65 border border-sky-400/50 hover:border-sky-300 text-[9px] tracking-[0.18em] text-sky-200 cursor-pointer"
          >
            AUTO-ALIGN
          </button>
          <button
            type="button"
            onClick={() => {
              simAudio.playClick();
              ctrlRef.current.resetReq = true;
            }}
            className="px-2.5 py-1.5 backdrop-blur-md bg-black/65 border border-white/20 hover:border-white/55 text-[9px] tracking-[0.18em] text-neutral-300 cursor-pointer"
          >
            SCRAMBLE
          </button>
        </div>
      }
    />
  );
}
