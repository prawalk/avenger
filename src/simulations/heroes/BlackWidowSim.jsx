import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { createBrushedSteelTextures, createSoftGlowTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

function distPtToSeg3D(p, a, b) {
  const ab = new THREE.Vector3().subVectors(b, a);
  const ap = new THREE.Vector3().subVectors(p, a);
  const lenSq = Math.max(1e-5, ab.lengthSq());
  const t = Math.max(0, Math.min(1, ap.dot(ab) / lenSq));
  const closest = a.clone().addScaledVector(ab, t);
  return p.distanceTo(closest);
}

export function BlackWidowSim() {
  const [sector, setSector] = useState(1);
  const [status, setStatus] = useState('STEALTH');
  const [trips, setTrips] = useState(0);
  const ctrlRef = useRef({ sector: 1, resetReq: false });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040507,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(46, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 1.95, 6.2);
    camera.lookAt(0, 0.4, -2.5);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.55,
      bloomRadius: 0.36,
      bloomThreshold: 0.66,
    });

    const steelMaps = createBrushedSteelTextures(512, '#1e293b');
    const dustTex = createSoftGlowTexture('#f87171', 64);

    const ambient = new THREE.DirectionalLight(0x475569, 0.8);
    ambient.position.set(0, 6, 4);
    const alarmLight = new THREE.PointLight(0xef4444, 1.8, 16);
    alarmLight.position.set(0, 2.5, -2.5);
    scene.add(ambient, alarmLight);

    // Glossy reflective dark corridor floor & walls
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 16),
      new THREE.MeshStandardMaterial({
        color: 0x090b10,
        metalness: 0.88,
        roughness: 0.14,
        roughnessMap: steelMaps.roughnessMap,
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.set(0, -0.4, -2.5);
    scene.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x11151d, metalness: 0.82, roughness: 0.32, bumpMap: steelMaps.bumpMap, bumpScale: 0.015 });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.2, 16), wallMat);
    leftWall.position.set(-3.4, 1.2, -2.5);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.2, 16), wallMat);
    rightWall.position.set(3.4, 1.2, -2.5);
    scene.add(leftWall, rightWall);

    // Rear Vault Lock Target Gate
    const vaultMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    const vaultRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.06, 16, 48), vaultMat);
    vaultRing.position.set(0, 0.65, -7.8);
    scene.add(vaultRing);

    // Sweeping volumetric crimson laser beams
    const laserMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.88 });
    const beams = [0, 1, 2, 3].map((i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 7.2, 8), laserMat);
      scene.add(m);
      return {
        mesh: m,
        z: -1.4 - i * 1.65,
        phase: i * 1.4,
        pA: new THREE.Vector3(),
        pB: new THREE.Vector3(),
      };
    });

    // 1,000+ drifting dust motes invisible until entering a laser beam volume
    const DUST = 1100;
    const dPos = new Float32Array(DUST * 3);
    const dCol = new Float32Array(DUST * 3);
    for (let i = 0; i < DUST; i++) {
      dPos[i * 3] = (Math.random() - 0.5) * 6.4;
      dPos[i * 3 + 1] = -0.2 + Math.random() * 2.6;
      dPos[i * 3 + 2] = 1.5 - Math.random() * 9.0;
    }
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    dGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
    const dMat = new THREE.PointsMaterial({
      map: dustTex,
      size: 0.12,
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Points(dGeo, dMat));

    // Stealth Tracker Orb guided by pointer
    const tracker = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    tracker.position.set(0, 0.55, 2.2);
    scene.add(tracker);

    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.55);
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const hitPt = new THREE.Vector3();
    const tmpP = new THREE.Vector3();

    let alarmFlash = 0;
    let clearFlash = 0;
    let cooldown = 0;

    const resetTracker = () => {
      tracker.position.set(0, 0.55, 2.2);
    };

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(floorPlane, hitPt)) {
        tracker.position.x = Math.max(-2.9, Math.min(2.9, hitPt.x));
        tracker.position.z = Math.max(-7.8, Math.min(2.4, hitPt.z));
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);

    return {
      onFrame(dt, elapsed) {
        if (ctrlRef.current.resetReq) {
          ctrlRef.current.resetReq = false;
          resetTracker();
          ctrlRef.current.sector = 1;
          setSector(1);
          setStatus('STEALTH');
          setTrips(0);
        }

        cooldown = Math.max(0, cooldown - dt);
        alarmFlash = Math.max(0, alarmFlash - dt * 1.8);
        clearFlash = Math.max(0, clearFlash - dt * 1.5);

        const speed = 1.1 + (ctrlRef.current.sector - 1) * 0.65;
        beams.forEach((b, idx) => {
          const swingY = 0.55 + Math.sin(elapsed * speed + b.phase) * 0.72;
          const tilt = Math.cos(elapsed * speed * 0.8 + idx) * 0.25;
          b.mesh.position.set(0, swingY, b.z);
          b.mesh.rotation.z = Math.PI * 0.5 + tilt;
          b.pA.set(-3.3, swingY - Math.sin(tilt) * 3.3, b.z);
          b.pB.set(3.3, swingY + Math.sin(tilt) * 3.3, b.z);
        });

        // Illuminate only dust motes inside laser beam volume
        for (let i = 0; i < DUST; i++) {
          dPos[i * 3 + 1] += dt * 0.08;
          if (dPos[i * 3 + 1] > 2.5) dPos[i * 3 + 1] = -0.2;
          tmpP.set(dPos[i * 3], dPos[i * 3 + 1], dPos[i * 3 + 2]);
          let glow = 0.015;
          for (let j = 0; j < beams.length; j++) {
            const d = distPtToSeg3D(tmpP, beams[j].pA, beams[j].pB);
            if (d < 0.34) {
              glow = Math.max(glow, (1 - d / 0.34) * 1.15);
            }
          }
          dCol[i * 3] = glow;
          dCol[i * 3 + 1] = glow * 0.16;
          dCol[i * 3 + 2] = glow * 0.22;
        }
        dGeo.attributes.position.needsUpdate = true;
        dGeo.attributes.color.needsUpdate = true;

        // Collision check against laser beams & rear vault gate
        if (cooldown <= 0) {
          let tripped = false;
          for (let j = 0; j < beams.length; j++) {
            if (distPtToSeg3D(tracker.position, beams[j].pA, beams[j].pB) < 0.24) {
              tripped = true;
              break;
            }
          }
          if (tripped) {
            cooldown = 0.6;
            alarmFlash = 1.0;
            simAudio.playSonicPing();
            setTrips((t) => t + 1);
            setStatus('ALARM RESET');
            resetTracker();
          } else if (tracker.position.z < -7.2) {
            cooldown = 0.9;
            clearFlash = 1.0;
            simAudio.playHarmonicChord([329.63, 440, 659.25]);
            ctrlRef.current.sector = Math.min(3, ctrlRef.current.sector + 1);
            setSector(ctrlRef.current.sector);
            setStatus(`SECTOR ${ctrlRef.current.sector} CLEARED`);
            resetTracker();
          }
        }

        alarmLight.color.setHex(clearFlash > 0.2 ? 0x10b981 : 0xef4444);
        alarmLight.intensity = 1.6 + alarmFlash * 6.5 + clearFlash * 5.0;
        vaultRing.rotation.z += dt * 1.4;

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
        disposeSceneGraph(scene);
        composer.dispose();
        studio.dispose();
      },
    };
  }, []);

  return (
    <SimulationShell
      title="RED ROOM LASER CORRIDOR"
      readout={`SECTOR ${sector}/3 · ${status} · TRIPS ${trips}`}
      hint="GUIDE TRACKER TO REAR VAULT · AVOID LASER BEAMS"
      setup={setup}
      controls={
        <button
          type="button"
          onClick={() => {
            simAudio.playClick();
            ctrlRef.current.resetReq = true;
          }}
          className="px-3.5 py-1.5 backdrop-blur-md bg-black/65 border border-white/20 hover:border-white/55 text-[10px] tracking-[0.2em] text-neutral-200 cursor-pointer"
        >
          RESET SECTOR
        </button>
      }
    />
  );
}
