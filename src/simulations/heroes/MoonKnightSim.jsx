import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { createBasaltTextures, createBrushedSteelTextures, createSoftGlowTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

function personaFromArc(arcFrac) {
  if (arcFrac < 0.34) return { name: 'STEVEN GRANT', hex: 0xe2e8f0 };
  if (arcFrac < 0.68) return { name: 'MARC SPECTOR', hex: 0x93c5fd };
  return { name: 'JAKE LOCKLEY', hex: 0xfb7185 };
}

export function MoonKnightSim() {
  const [persona, setPersona] = useState('MARC SPECTOR');
  const [dartCount, setDartCount] = useState(0);
  const ctrlRef = useRef({ resetReq: false });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x030407,
      shadows: true,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(44, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 2.2, 8.2);
    camera.lookAt(0, 0.5, -0.5);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.45,
      bloomRadius: 0.38,
      bloomThreshold: 0.7,
    });

    const stoneMaps = createBasaltTextures(512);
    const silverMaps = createBrushedSteelTextures(256, '#e2e8f0');
    const sparkTex = createSoftGlowTexture('#e2e8f0', 128);

    const moonLight = new THREE.DirectionalLight(0x93c5fd, 2.4);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(1024, 1024);
    const fill = new THREE.AmbientLight(0x1e293b, 0.35);
    scene.add(moonLight, fill);

    // Temple floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 16),
      new THREE.MeshStandardMaterial({
        color: 0x16181f,
        roughness: 0.72,
        bumpMap: stoneMaps.bumpMap,
        bumpScale: 0.04,
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.y = -0.8;
    floor.receiveShadow = true;
    scene.add(floor);

    // Egyptian temple monoliths & obelisk relief
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x2a2d38,
      roughness: 0.75,
      bumpMap: stoneMaps.bumpMap,
      bumpScale: 0.045,
    });
    const monoliths = [
      [-2.8, 0.7, -1.5, 0.85, 3.0, 0.85],
      [-1.1, 0.95, -2.5, 0.9, 3.5, 0.9],
      [1.2, 0.95, -2.5, 0.9, 3.5, 0.9],
      [2.8, 0.7, -1.5, 0.85, 3.0, 0.85],
      [0, 0.5, -0.5, 0.75, 2.6, 0.75],
    ].map(([x, y, z, w, h, d]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneMat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
      return m;
    });

    // Draggable 3D Moon in the sky arc
    const moonMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(0.55, 28, 28), moonMat);
    scene.add(moonMesh);

    // Crescent Dart geometry
    const dartShape = new THREE.Shape();
    dartShape.absarc(0, 0, 0.24, -Math.PI * 0.6, Math.PI * 0.6, false);
    dartShape.absarc(-0.08, 0, 0.17, Math.PI * 0.55, -Math.PI * 0.55, true);
    const dartGeo = new THREE.ExtrudeGeometry(dartShape, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01 });
    const dartMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.96,
      roughness: 0.16,
      roughnessMap: silverMaps.roughnessMap,
    });

    const thrownDarts = [];

    // Sparks on dart stone impact
    const MAX_SP = 90;
    const spPos = new Float32Array(MAX_SP * 3);
    const spVel = Array.from({ length: MAX_SP }, () => new THREE.Vector3());
    const spLife = new Float32Array(MAX_SP);
    for (let i = 0; i < MAX_SP; i++) spPos[i * 3 + 2] = -999;
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    scene.add(new THREE.Points(spGeo, new THREE.PointsMaterial({ map: sparkTex, size: 0.2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
    let spIdx = 0;

    const emitSparks = (pt) => {
      for (let i = 0; i < 16; i++) {
        const k = spIdx % MAX_SP;
        spIdx++;
        spPos[k * 3] = pt.x;
        spPos[k * 3 + 1] = pt.y;
        spPos[k * 3 + 2] = pt.z;
        spVel[k].set((Math.random() - 0.5) * 4, 1 + Math.random() * 2.5, (Math.random() - 0.5) * 4);
        spLife[k] = 0.65;
      }
    };

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let arcFrac = 0.5;
    let draggingMoon = false;

    const applyMoonArc = (frac) => {
      arcFrac = Math.max(0.05, Math.min(0.95, frac));
      const ang = Math.PI - arcFrac * Math.PI;
      const mx = Math.cos(ang) * 4.6;
      const my = 1.4 + Math.sin(ang) * 2.4;
      moonMesh.position.set(mx, my, -4.5);
      moonLight.position.set(mx * 1.4, my * 1.6, 2.5);

      const p = personaFromArc(arcFrac);
      moonLight.color.setHex(p.hex);
      moonMat.color.setHex(p.hex);
      setPersona((prev) => (prev === p.name ? prev : p.name));
    };
    applyMoonArc(0.5);

    const onPointerDown = (e) => {
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);

      if (raycaster.ray.distanceToPoint(moonMesh.position) < 0.95) {
        draggingMoon = true;
        canvas.setPointerCapture(e.pointerId);
        return;
      }

      const hits = raycaster.intersectObjects(monoliths);
      if (hits.length > 0) {
        const pt = hits[0].point;
        const dart = new THREE.Mesh(dartGeo, dartMat);
        dart.position.set(0, 0.4, 4.8);
        scene.add(dart);
        thrownDarts.push({ mesh: dart, target: pt.clone(), stuck: false });
        simAudio.playMetallicClang(1.65);
      }
    };

    const onPointerMove = (e) => {
      if (!draggingMoon) return;
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
      applyMoonArc(nx);
    };

    const onPointerUp = () => {
      draggingMoon = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    return {
      onFrame(dt) {
        if (ctrlRef.current.resetReq) {
          ctrlRef.current.resetReq = false;
          thrownDarts.forEach((d) => scene.remove(d.mesh));
          thrownDarts.length = 0;
          setDartCount(0);
          applyMoonArc(0.5);
        }

        thrownDarts.forEach((d) => {
          if (d.stuck) return;
          d.mesh.position.lerp(d.target, Math.min(1, dt * 16));
          d.mesh.rotation.z += dt * 24;
          if (d.mesh.position.distanceTo(d.target) < 0.14) {
            d.stuck = true;
            d.mesh.position.copy(d.target);
            emitSparks(d.target);
            simAudio.playStoneScrape();
            setDartCount(thrownDarts.filter((x) => x.stuck).length);
          }
        });

        for (let i = 0; i < MAX_SP; i++) {
          if (spLife[i] <= 0) {
            spPos[i * 3 + 2] = -999;
            continue;
          }
          spLife[i] -= dt * 1.8;
          spVel[i].y -= 8.0 * dt;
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
      title="KHONSHU LUNAR SHADOW TEMPLE"
      readout={`AVATAR: ${persona} · DARTS ${dartCount}`}
      hint="DRAG MOON ACROSS SKY · CLICK PILLARS TO WHIP DARTS"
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
          RESET TEMPLE
        </button>
      }
    />
  );
}
