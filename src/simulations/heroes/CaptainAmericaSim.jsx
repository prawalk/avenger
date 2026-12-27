import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { traceBounceTrajectory } from '../core/physics';
import { createBrushedSteelTextures, createSoftGlowTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

function buildVibraniumShield(steelMaps) {
  const group = new THREE.Group();

  // Domed multi-ring Lathe profile
  const makeBand = (rStart, rEnd, colorHex) => {
    const pts = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const r = rStart + (rEnd - rStart) * t;
      const y = (1 - (r / 0.56) * (r / 0.56)) * 0.12;
      pts.push(new THREE.Vector2(r, y));
    }
    const geo = new THREE.LatheGeometry(pts, 48);
    const mat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      roughnessMap: steelMaps.roughnessMap,
      bumpMap: steelMaps.bumpMap,
      bumpScale: 0.008,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    return mesh;
  };

  group.add(makeBand(0.45, 0.56, 0xb91c1c));
  group.add(makeBand(0.35, 0.45, 0xdce4ef));
  group.add(makeBand(0.24, 0.35, 0xb91c1c));
  group.add(makeBand(0.0, 0.24, 0x1d4ed8));

  // Beveled 3D extruded star in center
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? 0.18 : 0.075;
    const ang = (i / 10) * Math.PI * 2 - Math.PI * 0.5;
    const x = Math.cos(ang) * rad;
    const y = Math.sin(ang) * rad;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008 });
  starGeo.rotateX(-Math.PI * 0.5);
  const starMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    metalness: 0.92,
    roughness: 0.18,
    clearcoat: 1.0,
  });
  const starMesh = new THREE.Mesh(starGeo, starMat);
  starMesh.position.y = 0.105;
  group.add(starMesh);

  return group;
}

export function CaptainAmericaSim() {
  const [hits, setHits] = useState(0);
  const [targetsLeft, setTargetsLeft] = useState(3);
  const ctrlRef = useRef({ resetReq: false });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040507,
      shadows: true,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(44, width / Math.max(height, 1), 0.1, 90);
    camera.position.set(0, 6.4, 9.6);
    camera.lookAt(0, 0.4, -1.5);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.44,
      bloomRadius: 0.35,
      bloomThreshold: 0.72,
    });

    const steelMaps = createBrushedSteelTextures(512, '#334155');
    const sparkTex = createSoftGlowTexture('#fde047', 128);

    // Ballistic range lighting
    const topLight = new THREE.DirectionalLight(0xe2e8f0, 1.5);
    topLight.position.set(3, 10, 4);
    topLight.castShadow = true;
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-6, 4, -8);
    const sparkLight = new THREE.PointLight(0xfbbf24, 0, 8);
    scene.add(topLight, rimLight, sparkLight);

    // Reflective dark steel floor
    const floorGeo = new THREE.PlaneGeometry(24, 22);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0b0e14,
      metalness: 0.72,
      roughness: 0.22,
      roughnessMap: steelMaps.roughnessMap,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI * 0.5;
    floor.receiveShadow = true;
    scene.add(floor);

    // Steel range walls + angled ricochet pylons
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x161b24,
      metalness: 0.85,
      roughness: 0.32,
      bumpMap: steelMaps.bumpMap,
      bumpScale: 0.02,
    });

    const makeWall = (w, h, d, x, y, z, ry = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      m.receiveShadow = true;
      m.castShadow = true;
      scene.add(m);
      return m;
    };

    makeWall(0.3, 2.2, 14, -5.8, 1.1, -1.5);
    makeWall(0.3, 2.2, 14, 5.8, 1.1, -1.5);
    makeWall(11.9, 2.2, 0.3, 0, 1.1, -8.5);
    makeWall(1.8, 2.0, 0.35, -2.5, 1.0, -3.2, 0.55);
    makeWall(1.8, 2.0, 0.35, 2.6, 1.0, -4.4, -0.52);

    // Reflective plane equations matching walls & angled pylons for exact ray reflection
    const planes = [
      { point: new THREE.Vector3(-5.6, 0.55, -1.5), normal: new THREE.Vector3(1, 0, 0) },
      { point: new THREE.Vector3(5.6, 0.55, -1.5), normal: new THREE.Vector3(-1, 0, 0) },
      { point: new THREE.Vector3(0, 0.55, -8.3), normal: new THREE.Vector3(0, 0, 1) },
      {
        point: new THREE.Vector3(-2.5, 0.55, -3.2),
        normal: new THREE.Vector3(Math.sin(0.55), 0, Math.cos(0.55)).normalize(),
        boundsCheck: (p) => Math.hypot(p.x - -2.5, p.z - -3.2) < 1.15,
      },
      {
        point: new THREE.Vector3(2.6, 0.55, -4.4),
        normal: new THREE.Vector3(Math.sin(-0.52), 0, Math.cos(-0.52)).normalize(),
        boundsCheck: (p) => Math.hypot(p.x - 2.6, p.z - -4.4) < 1.15,
      },
    ];

    // Armored target drones
    const drones = [
      { x: -3.2, z: -6.2, alive: true, phase: 0 },
      { x: 0.4, z: -5.4, alive: true, phase: 1.8 },
      { x: 3.4, z: -6.6, alive: true, phase: 3.2 },
    ].map((d) => {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 1),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.9, roughness: 0.25 })
      );
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e })
      );
      grp.add(body, core);
      grp.position.set(d.x, 0.65, d.z);
      scene.add(grp);
      return { ...d, mesh: grp };
    });

    // Shield instance
    const shield = buildVibraniumShield(steelMaps);
    const launchOrigin = new THREE.Vector3(0, 0.55, 3.6);
    shield.position.copy(launchOrigin);
    scene.add(shield);

    // Dotted 3-bounce trajectory preview line
    const previewPts = Array.from({ length: 4 }, () => new THREE.Vector3());
    const previewGeo = new THREE.BufferGeometry().setFromPoints(previewPts);
    const previewMat = new THREE.LineDashedMaterial({
      color: 0x38bdf8,
      dashSize: 0.28,
      gapSize: 0.16,
      transparent: true,
      opacity: 0.72,
    });
    const previewLine = new THREE.Line(previewGeo, previewMat);
    scene.add(previewLine);

    // Sparks buffer (gravity-arcing & bouncing off floor y=0.04)
    const MAX_SPARKS = 220;
    const spPos = new Float32Array(MAX_SPARKS * 3);
    const spVel = Array.from({ length: MAX_SPARKS }, () => new THREE.Vector3());
    const spLife = new Float32Array(MAX_SPARKS);
    for (let i = 0; i < MAX_SPARKS; i++) spPos[i * 3 + 2] = -999;
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    const spMat = new THREE.PointsMaterial({
      map: sparkTex,
      size: 0.24,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Points(spGeo, spMat));

    let spIdx = 0;
    const emitSparks = (pt, n = 26) => {
      sparkLight.position.copy(pt).add(new THREE.Vector3(0, 0.3, 0));
      sparkLight.intensity = 9;
      for (let i = 0; i < n; i++) {
        const k = spIdx % MAX_SPARKS;
        spIdx++;
        spPos[k * 3] = pt.x;
        spPos[k * 3 + 1] = pt.y;
        spPos[k * 3 + 2] = pt.z;
        spVel[k].set((Math.random() - 0.5) * 7, 1.8 + Math.random() * 4.5, (Math.random() - 0.5) * 7);
        spLife[k] = 0.7 + Math.random() * 0.45;
      }
    };

    const aimDir = new THREE.Vector3(0, 0, -1);
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.55);
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const hitPoint = new THREE.Vector3();

    let flight = null; // { pathPts, segIdx, segT, hitStop }
    let totalHits = 0;

    const updateAimPreview = () => {
      const { points } = traceBounceTrajectory(launchOrigin, aimDir, planes, 3, 24);
      const flat = [];
      for (let i = 0; i < 4; i++) {
        const p = points[Math.min(i, points.length - 1)];
        flat.push(p.x, p.y, p.z);
      }
      previewGeo.setAttribute('position', new THREE.Float32BufferAttribute(flat, 3));
      previewLine.computeLineDistances();
    };
    updateAimPreview();

    const onPointerMove = (e) => {
      if (flight) return;
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
        const d = hitPoint.sub(launchOrigin);
        d.y = 0;
        if (d.z > -0.1) d.z = -0.1;
        if (d.lengthSq() > 0.01) {
          aimDir.copy(d).normalize();
          updateAimPreview();
        }
      }
    };

    const onClick = () => {
      if (flight) return;
      const { points } = traceBounceTrajectory(launchOrigin, aimDir, planes, 3, 24);
      const returnPath = [...points, launchOrigin.clone()];
      flight = { path: returnPath, idx: 0, t: 0, hitStop: 0 };
      simAudio.playMetallicClang(1.2);
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('click', onClick);

    return {
      onFrame(dt, elapsed) {
        if (ctrlRef.current.resetReq) {
          ctrlRef.current.resetReq = false;
          drones.forEach((d) => {
            d.alive = true;
            d.mesh.visible = true;
          });
          setTargetsLeft(drones.length);
          totalHits = 0;
          setHits(0);
        }

        // Hover living drones
        drones.forEach((d) => {
          if (!d.alive) return;
          d.mesh.position.y = 0.65 + Math.sin(elapsed * 2.5 + d.phase) * 0.14;
          d.mesh.rotation.y += dt * 1.4;
        });

        // Flight kinematics + 30ms impact hit-stop + target shatter check
        if (flight) {
          if (flight.hitStop > 0) {
            flight.hitStop -= dt;
          } else {
            const p0 = flight.path[flight.idx];
            const p1 = flight.path[flight.idx + 1];
            if (!p1) {
              flight = null;
              shield.position.copy(launchOrigin);
            } else {
              const segLen = Math.max(0.2, p0.distanceTo(p1));
              flight.t += (dt * 18.5) / segLen;
              shield.rotation.y += dt * 28;

              if (flight.t >= 1) {
                shield.position.copy(p1);
                if (flight.idx < flight.path.length - 2) {
                  emitSparks(p1, 28);
                  simAudio.playMetallicClang(0.92 + flight.idx * 0.15);
                  flight.hitStop = 0.03; // 30ms crisp hit-stop
                }
                flight.idx++;
                flight.t = 0;
              } else {
                shield.position.lerpVectors(p0, p1, flight.t);
              }

              // Drone collision check
              drones.forEach((d) => {
                if (d.alive && shield.position.distanceTo(d.mesh.position) < 0.92) {
                  d.alive = false;
                  d.mesh.visible = false;
                  emitSparks(d.mesh.position, 42);
                  simAudio.playGlassShatter();
                  totalHits++;
                  setHits(totalHits);
                  setTargetsLeft(drones.filter((x) => x.alive).length);
                  flight.hitStop = 0.03;
                }
              });
            }
          }
        } else {
          shield.rotation.y += dt * 0.45;
        }

        // Update gravity-arcing floor-bouncing sparks
        for (let i = 0; i < MAX_SPARKS; i++) {
          if (spLife[i] <= 0) {
            spPos[i * 3 + 2] = -999;
            continue;
          }
          spLife[i] -= dt * 1.4;
          spVel[i].y -= 14.5 * dt;
          spPos[i * 3] += spVel[i].x * dt;
          spPos[i * 3 + 1] += spVel[i].y * dt;
          spPos[i * 3 + 2] += spVel[i].z * dt;
          if (spPos[i * 3 + 1] < 0.05) {
            spPos[i * 3 + 1] = 0.05;
            spVel[i].y = Math.abs(spVel[i].y) * 0.42;
          }
        }
        spGeo.attributes.position.needsUpdate = true;
        sparkLight.intensity = Math.max(0, sparkLight.intensity - dt * 24);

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
      title="VIBRANIUM SHIELD RICOCHET RANGE"
      readout={`TARGETS ${3 - targetsLeft}/3 · HITS ${hits}`}
      hint="AIM 3-BOUNCE VECTOR · CLICK TO LAUNCH SHIELD"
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
          RESET DRONES
        </button>
      }
    />
  );
}
