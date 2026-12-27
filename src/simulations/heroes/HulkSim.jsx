import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { voronoiFracture2D } from '../core/physics';
import { createBasaltTextures, createSmokeSpriteTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

export function HulkSim() {
  const [bpm, setBpm] = useState(68);
  const [breachedPct, setBreachedPct] = useState(0);
  const ctrlRef = useRef({ repairReq: false });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040507,
      shadows: true,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(44, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 0.7, 7.2);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.48,
      bloomRadius: 0.38,
      bloomThreshold: 0.68,
    });

    const concreteMaps = createBasaltTextures(512);
    const smokeTex = createSmokeSpriteTexture('#86efac', 128);

    const keyLight = new THREE.DirectionalLight(0xe2e8f0, 1.3);
    keyLight.position.set(3, 5, 5);
    keyLight.castShadow = true;
    const gammaLight = new THREE.PointLight(0x22c55e, 6.5, 14);
    gammaLight.position.set(0, 0, -1.2);
    scene.add(keyLight, gammaLight);

    // Steel floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 16),
      new THREE.MeshStandardMaterial({ color: 0x090c10, metalness: 0.65, roughness: 0.35 })
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.y = -2.0;
    floor.receiveShadow = true;
    scene.add(floor);

    // Pulsing molten gamma-green reactor core behind bulkhead
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0x4ade80 })
    );
    core.position.set(0, 0, -1.6);
    scene.add(core);

    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.5, 0.12, 16, 48),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9, roughness: 0.25 })
    );
    outerRing.position.set(0, 0, -1.6);
    scene.add(outerRing);

    // Reinforced frame surround
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.88, roughness: 0.3 });
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.32, 0.65), frameMat);
    topBar.position.set(0, 1.98, 0);
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.32, 0.65), frameMat);
    botBar.position.set(0, -1.84, 0);
    scene.add(topBar, botBar);

    // 24 Extruded Voronoi polygon slabs forming multi-layer bulkhead
    const cells = voronoiFracture2D(5.8, 3.5, 24);
    const slabMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.55,
      roughness: 0.52,
      bumpMap: concreteMaps.bumpMap,
      bumpScale: 0.035,
      roughnessMap: concreteMaps.roughnessMap,
    });

    const slabs = cells.map((cell) => {
      const shape = new THREE.Shape();
      cell.points.forEach(([px, py], i) => {
        const lx = px - cell.center[0];
        const ly = py - cell.center[1];
        if (i === 0) shape.moveTo(lx, ly);
        else shape.lineTo(lx, ly);
      });
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.32,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.02,
        bevelSegments: 2,
      });
      const mesh = new THREE.Mesh(geo, slabMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const home = new THREE.Vector3(cell.center[0], cell.center[1], -0.15);
      mesh.position.copy(home);
      scene.add(mesh);

      return {
        mesh,
        home,
        vel: new THREE.Vector3(),
        angVel: new THREE.Vector3(),
        cracks: 0,
        detached: false,
      };
    });

    // Billowing gamma-smoke sprites
    const smokes = Array.from({ length: 24 }, () => {
      const mat = new THREE.SpriteMaterial({
        map: smokeTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      scene.add(sp);
      return { sp, mat, vel: new THREE.Vector3(), life: 0 };
    });
    let smCursor = 0;

    const spawnSmoke = (pt) => {
      for (let i = 0; i < 4; i++) {
        const s = smokes[smCursor % smokes.length];
        smCursor++;
        s.sp.position.copy(pt);
        s.vel.set((Math.random() - 0.5) * 1.8, 0.5 + Math.random() * 1.4, (Math.random() - 0.5) * 1.2);
        s.life = 1.0;
      }
    };

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let heartRate = 68;
    let shake = 0;
    let repairing = false;

    const onClick = (e) => {
      repairing = false;
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(slabs.map((s) => s.mesh));
      if (hits.length === 0) return;

      const hitPt = hits[0].point;
      heartRate = Math.min(225, heartRate + 26);
      setBpm(Math.round(heartRate));
      shake = 0.22;
      spawnSmoke(hitPt);
      simAudio.playKineticBoom(1.1 + (heartRate - 65) / 140);

      const blastRadius = heartRate >= 150 ? 2.4 : 1.15;
      slabs.forEach((s) => {
        if (s.detached) return;
        const d = s.mesh.position.distanceTo(hitPt);
        if (d < blastRadius) {
          s.cracks += heartRate >= 140 ? 2 : 1;
          if (s.cracks >= 2 || d < 0.72) {
            s.detached = true;
            const outDir = s.mesh.position.clone().sub(hitPt).normalize();
            s.vel.set(outDir.x * 3.8 + (Math.random() - 0.5) * 2.0, 2.2 + Math.random() * 2.8, 3.8 + Math.random() * 3.5);
            s.angVel.set((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
          } else {
            s.mesh.position.z += 0.08;
          }
        }
      });

      const broken = slabs.filter((s) => s.detached).length;
      setBreachedPct(Math.round((broken / slabs.length) * 100));
    };

    canvas.addEventListener('click', onClick);

    return {
      onFrame(dt, elapsed) {
        if (ctrlRef.current.repairReq) {
          ctrlRef.current.repairReq = false;
          repairing = true;
        }

        if (repairing) {
          heartRate = Math.max(68, heartRate - dt * 65);
          setBpm(Math.round(heartRate));
          let done = true;
          slabs.forEach((s) => {
            s.mesh.position.lerp(s.home, Math.min(1, dt * 5.2));
            s.mesh.rotation.x *= Math.exp(-6 * dt);
            s.mesh.rotation.y *= Math.exp(-6 * dt);
            s.mesh.rotation.z *= Math.exp(-6 * dt);
            s.vel.set(0, 0, 0);
            s.angVel.set(0, 0, 0);
            s.cracks = 0;
            s.detached = false;
            if (s.mesh.position.distanceTo(s.home) > 0.02) done = false;
          });
          setBreachedPct(0);
          if (done) repairing = false;
        } else {
          heartRate = Math.max(68, heartRate - dt * 4.5);
          slabs.forEach((s) => {
            if (!s.detached) return;
            s.vel.y -= 13.5 * dt;
            s.mesh.position.addScaledVector(s.vel, dt);
            s.mesh.rotation.x += s.angVel.x * dt;
            s.mesh.rotation.y += s.angVel.y * dt;
            s.mesh.rotation.z += s.angVel.z * dt;
            if (s.mesh.position.y < -1.72) {
              s.mesh.position.y = -1.72;
              s.vel.y = Math.abs(s.vel.y) * 0.36;
              s.vel.x *= 0.78;
              s.vel.z *= 0.78;
              s.angVel.multiplyScalar(0.65);
            }
          });
        }

        // Reactor core pulse synced to BPM
        const pulse = 1 + Math.sin(elapsed * (heartRate / 18)) * 0.14;
        core.scale.setScalar(pulse);
        gammaLight.intensity = 5.0 + Math.sin(elapsed * 4) * 1.5;

        smokes.forEach((s) => {
          if (s.life <= 0) {
            s.mat.opacity = 0;
            return;
          }
          s.life -= dt * 0.85;
          s.sp.position.addScaledVector(s.vel, dt);
          const sc = 0.8 + (1 - s.life) * 2.0;
          s.sp.scale.set(sc, sc, 1);
          s.mat.opacity = Math.max(0, s.life * 0.45);
        });

        shake = Math.max(0, shake - dt * 0.85);
        camera.position.set((Math.random() - 0.5) * shake, 0.7 + (Math.random() - 0.5) * shake, 7.2);
        composer.render();
      },
      onResize(w, h) {
        camera.aspect = w / Math.max(h, 1);
        camera.updateProjectionMatrix();
        studio.setSize(w, h);
        composer.setSize(w, h);
      },
      dispose() {
        canvas.removeEventListener('click', onClick);
        disposeSceneGraph(scene);
        composer.dispose();
        studio.dispose();
      },
    };
  }, []);

  return (
    <SimulationShell
      title="GAMMA CONTAINMENT BULKHEAD"
      readout={`${bpm} BPM · BREACHED ${breachedPct}%`}
      hint="CLICK BULKHEAD TO SMASH VORONOI SLABS"
      setup={setup}
      controls={
        <button
          type="button"
          onClick={() => {
            simAudio.playClick();
            ctrlRef.current.repairReq = true;
          }}
          className="px-3.5 py-1.5 backdrop-blur-md bg-emerald-950/60 border border-emerald-400/60 hover:bg-emerald-500/30 text-[10px] tracking-[0.2em] text-emerald-100 cursor-pointer"
        >
          CALM / SEAL
        </button>
      }
    />
  );
}
