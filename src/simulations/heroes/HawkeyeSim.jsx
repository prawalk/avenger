import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { solveBallisticPoint } from '../core/physics';
import { createBrushedSteelTextures, createSmokeSpriteTexture, createSoftGlowTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

const ARROWHEADS = [
  { id: 'emp', label: 'EMP', color: 0x38bdf8 },
  { id: 'pym', label: 'PYM SHRINK', color: 0xec4899 },
  { id: 'sonic', label: 'SONIC', color: 0xa855f7 },
  { id: 'explosive', label: 'EXPLOSIVE', color: 0xf97316 },
];

export function HawkeyeSim() {
  const [arrowType, setArrowType] = useState('explosive');
  const [windMps, setWindMps] = useState(1.2);
  const [drawPct, setDrawPct] = useState(0);
  const ctrlRef = useRef({ arrowType: 'explosive', wind: 1.2, resetReq: false });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040507,
      shadows: true,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(45, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 2.5, 8.6);
    camera.lookAt(0, 0.7, -1.8);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.48,
      bloomRadius: 0.36,
      bloomThreshold: 0.7,
    });

    const steelMaps = createBrushedSteelTextures(512, '#334155');
    const sparkTex = createSoftGlowTexture('#fb923c', 128);
    const smokeTex = createSmokeSpriteTexture('#94a3b8', 128);

    // Bay Floodlights (turn off on EMP impact)
    const floodLight1 = new THREE.PointLight(0xe0f2fe, 5.5, 18);
    floodLight1.position.set(-2.5, 4.2, -1.5);
    const floodLight2 = new THREE.PointLight(0xe0f2fe, 5.5, 18);
    floodLight2.position.set(2.5, 4.2, -2.5);
    const empEmergency = new THREE.PointLight(0x1d4ed8, 0, 18);
    empEmergency.position.set(0, 3.5, -1.0);
    scene.add(floodLight1, floodLight2, empEmergency);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.MeshStandardMaterial({ color: 0x0a0d12, metalness: 0.7, roughness: 0.28 })
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.y = -0.5;
    floor.receiveShadow = true;
    scene.add(floor);

    // Distance strip markers
    for (let z = 1; z >= -6; z -= 2.3) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(8, 0.02, 0.08),
        new THREE.MeshBasicMaterial({ color: 0x334155 })
      );
      strip.position.set(0, -0.49, z);
      scene.add(strip);
    }

    // Steel Target Crates
    const crateMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.86,
      roughness: 0.3,
      bumpMap: steelMaps.bumpMap,
      bumpScale: 0.015,
    });
    const crateHomes = [
      new THREE.Vector3(-1.8, 0.0, -3.2),
      new THREE.Vector3(0.1, 0.0, -4.1),
      new THREE.Vector3(2.1, 0.0, -2.8),
    ];
    const crates = crateHomes.map((pos) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), crateMat);
      mesh.position.copy(pos);
      mesh.castShadow = true;
      scene.add(mesh);
      return { mesh, home: pos.clone(), vel: new THREE.Vector3(), scale: 1, targetScale: 1 };
    });

    // Shatterable Glass Panels
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      metalness: 0.1,
      roughness: 0.08,
      transparent: true,
      opacity: 0.45,
      clearcoat: 1.0,
    });
    const glassPanels = [
      new THREE.Vector3(-1.2, 0.65, -2.1),
      new THREE.Vector3(1.5, 0.65, -1.9),
    ].map((pos) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.06), glassMat);
      m.position.copy(pos);
      scene.add(m);
      return { mesh: m, home: pos.clone(), shattered: false };
    });

    // Shards for Sonic shatter
    const shards = Array.from({ length: 36 }, () => {
      const m = new THREE.Mesh(new THREE.TetrahedronGeometry(0.14), glassMat);
      m.visible = false;
      scene.add(m);
      return { mesh: m, vel: new THREE.Vector3(), rot: new THREE.Vector3(), life: 0 };
    });

    // Parabolic trajectory preview line
    const ARC_PTS = 24;
    const arcGeo = new THREE.BufferGeometry().setFromPoints(Array.from({ length: ARC_PTS }, () => new THREE.Vector3()));
    const arcLine = new THREE.Line(
      arcGeo,
      new THREE.LineDashedMaterial({ color: 0xa855f7, dashSize: 0.22, gapSize: 0.12, transparent: true, opacity: 0.85 })
    );
    arcLine.visible = false;
    scene.add(arcLine);

    // Arrow projectile
    const arrowMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    arrowMesh.rotation.x = Math.PI * 0.5;
    arrowMesh.visible = false;
    scene.add(arrowMesh);

    // Expanding Sonic / Pym wave sphere
    const waveSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xa855f7, wireframe: true, transparent: true, opacity: 0 })
    );
    scene.add(waveSphere);

    // Sparks + Smoke
    const MAX_SP = 140;
    const spPos = new Float32Array(MAX_SP * 3);
    const spVel = Array.from({ length: MAX_SP }, () => new THREE.Vector3());
    const spLife = new Float32Array(MAX_SP);
    for (let i = 0; i < MAX_SP; i++) spPos[i * 3 + 2] = -999;
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    scene.add(new THREE.Points(spGeo, new THREE.PointsMaterial({ map: sparkTex, size: 0.24, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
    let spIdx = 0;

    const smokes = Array.from({ length: 14 }, () => {
      const mat = new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0, depthWrite: false });
      const s = new THREE.Sprite(mat);
      scene.add(s);
      return { s, mat, vel: new THREE.Vector3(), life: 0 };
    });

    const origin = new THREE.Vector3(0, 0.6, 4.2);
    const launchVel = new THREE.Vector3(0, 5.5, -10);
    const GRAVITY = 9.8;

    let drawing = false;
    let startPos = { x: 0, y: 0 };
    let arrowFlight = null; // { t, type, vel }
    let empTimer = 0;
    let waveAge = -1;
    let shake = 0;

    const updatePreview = () => {
      const pts = [];
      for (let i = 0; i < ARC_PTS; i++) {
        const t = (i / (ARC_PTS - 1)) * 1.45;
        pts.push(solveBallisticPoint(origin, launchVel, GRAVITY, ctrlRef.current.wind, t));
      }
      arcGeo.setFromPoints(pts);
      arcLine.computeLineDistances();
    };

    const triggerImpact = (pt, type) => {
      if (type === 'emp') {
        empTimer = 4.0;
        simAudio.playThunderCrack();
        waveSphere.material.color.setHex(0x38bdf8);
        waveSphere.position.copy(pt);
        waveAge = 0;
      } else if (type === 'pym') {
        simAudio.playServoWhir(1.5);
        waveSphere.material.color.setHex(0xec4899);
        waveSphere.position.copy(pt);
        waveAge = 0;
        crates.forEach((c) => {
          if (c.mesh.position.distanceTo(pt) < 2.2) c.targetScale = 0.25;
        });
      } else if (type === 'sonic') {
        simAudio.playSonicPing();
        waveSphere.material.color.setHex(0xa855f7);
        waveSphere.position.copy(pt);
        waveAge = 0;
        glassPanels.forEach((gp) => {
          if (!gp.shattered && gp.mesh.position.distanceTo(pt) < 3.4) {
            gp.shattered = true;
            gp.mesh.visible = false;
            simAudio.playGlassShatter();
            shards.forEach((sh) => {
              sh.mesh.visible = true;
              sh.mesh.position.copy(gp.mesh.position).add(new THREE.Vector3((Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8, 0));
              sh.vel.set((Math.random() - 0.5) * 5, 1 + Math.random() * 3, (Math.random() - 0.5) * 4);
              sh.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
              sh.life = 2.0;
            });
          }
        });
      } else {
        // EXPLOSIVE
        simAudio.playKineticBoom(1.4);
        shake = 0.22;
        crates.forEach((c) => {
          const d = c.mesh.position.distanceTo(pt);
          if (d < 3.2) {
            const dir = c.mesh.position.clone().sub(pt).normalize();
            c.vel.add(new THREE.Vector3(dir.x * 5, 4.5, dir.z * 5));
          }
        });
        for (let i = 0; i < 45; i++) {
          const k = spIdx % MAX_SP;
          spIdx++;
          spPos[k * 3] = pt.x;
          spPos[k * 3 + 1] = pt.y + 0.1;
          spPos[k * 3 + 2] = pt.z;
          spVel[k].set((Math.random() - 0.5) * 8, 2 + Math.random() * 6, (Math.random() - 0.5) * 8);
          spLife[k] = 1.0;
        }
        smokes.forEach((sm, i) => {
          sm.s.position.copy(pt);
          sm.vel.set((Math.random() - 0.5) * 2.2, 0.8 + i * 0.12, (Math.random() - 0.5) * 2.2);
          sm.life = 1.0;
        });
      }
    };

    const onPointerDown = (e) => {
      if (arrowFlight) return;
      drawing = true;
      startPos = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
      arcLine.visible = true;
      updatePreview();
    };

    const onPointerMove = (e) => {
      if (!drawing) return;
      const dx = (e.clientX - startPos.x) / 140;
      const dy = (e.clientY - startPos.y) / 140;
      const power = Math.min(1, Math.hypot(dx, dy));
      setDrawPct(Math.round(power * 100));
      launchVel.set(-dx * 6.5, 3.8 + dy * 5.8, -(7.5 + power * 7.5));
      updatePreview();
    };

    const onPointerUp = () => {
      if (!drawing) return;
      drawing = false;
      arcLine.visible = false;
      setDrawPct(0);
      arrowFlight = { t: 0, type: ctrlRef.current.arrowType, vel: launchVel.clone() };
      arrowMesh.visible = true;
      simAudio.playArrowSnap();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    return {
      onFrame(dt) {
        if (ctrlRef.current.resetReq) {
          ctrlRef.current.resetReq = false;
          empTimer = 0;
          crates.forEach((c) => {
            c.mesh.position.copy(c.home);
            c.vel.set(0, 0, 0);
            c.targetScale = 1;
          });
          glassPanels.forEach((gp) => {
            gp.shattered = false;
            gp.mesh.visible = true;
          });
          shards.forEach((s) => {
            s.life = 0;
            s.mesh.visible = false;
          });
        }

        if (empTimer > 0) {
          empTimer = Math.max(0, empTimer - dt);
          floodLight1.intensity = 0.25;
          floodLight2.intensity = 0.25;
          empEmergency.intensity = 2.8 + Math.sin(empTimer * 18) * 1.4;
        } else {
          floodLight1.intensity = 5.5;
          floodLight2.intensity = 5.5;
          empEmergency.intensity = 0;
        }

        if (arrowFlight) {
          arrowFlight.t += dt * 1.15;
          const pos = solveBallisticPoint(origin, arrowFlight.vel, GRAVITY, ctrlRef.current.wind, arrowFlight.t);
          arrowMesh.position.copy(pos);
          if (pos.y <= -0.15 || arrowFlight.t > 1.8) {
            arrowMesh.visible = false;
            triggerImpact(new THREE.Vector3(pos.x, Math.max(-0.4, pos.y), pos.z), arrowFlight.type);
            arrowFlight = null;
          }
        }

        crates.forEach((c) => {
          c.scale += (c.targetScale - c.scale) * Math.min(1, dt * 6);
          c.mesh.scale.setScalar(c.scale);
          if (c.vel.lengthSq() > 0.001 || c.mesh.position.y > c.home.y) {
            c.vel.y -= GRAVITY * dt;
            c.mesh.position.addScaledVector(c.vel, dt);
            if (c.mesh.position.y < c.home.y) {
              c.mesh.position.y = c.home.y;
              c.vel.y = Math.abs(c.vel.y) * 0.3;
              c.vel.x *= 0.72;
              c.vel.z *= 0.72;
            }
          }
        });

        shards.forEach((sh) => {
          if (sh.life <= 0) return;
          sh.life -= dt;
          sh.vel.y -= GRAVITY * dt;
          sh.mesh.position.addScaledVector(sh.vel, dt);
          sh.mesh.rotation.x += sh.rot.x * dt;
          sh.mesh.rotation.y += sh.rot.y * dt;
          if (sh.mesh.position.y < -0.45) {
            sh.mesh.position.y = -0.45;
            sh.vel.y = Math.abs(sh.vel.y) * 0.35;
          }
          if (sh.life <= 0) sh.mesh.visible = false;
        });

        if (waveAge >= 0) {
          waveAge += dt * 2.1;
          waveSphere.scale.setScalar(1 + waveAge * 8.5);
          waveSphere.material.opacity = Math.max(0, (1 - waveAge) * 0.65);
          if (waveAge >= 1) waveAge = -1;
        }

        for (let i = 0; i < MAX_SP; i++) {
          if (spLife[i] <= 0) {
            spPos[i * 3 + 2] = -999;
            continue;
          }
          spLife[i] -= dt * 1.4;
          spVel[i].y -= GRAVITY * dt;
          spPos[i * 3] += spVel[i].x * dt;
          spPos[i * 3 + 1] += spVel[i].y * dt;
          spPos[i * 3 + 2] += spVel[i].z * dt;
        }
        spGeo.attributes.position.needsUpdate = true;

        smokes.forEach((sm) => {
          if (sm.life <= 0) {
            sm.mat.opacity = 0;
            return;
          }
          sm.life -= dt * 0.75;
          sm.s.position.addScaledVector(sm.vel, dt);
          const sc = 0.7 + (1 - sm.life) * 2.2;
          sm.s.scale.set(sc, sc, 1);
          sm.mat.opacity = Math.max(0, sm.life * 0.5);
        });

        shake = Math.max(0, shake - dt * 0.8);
        camera.position.set((Math.random() - 0.5) * shake, 2.5 + (Math.random() - 0.5) * shake, 8.6);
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
      title="TRICK ARROW BALLISTICS BAY"
      readout={`DRAW ${drawPct}% · WIND ${windMps.toFixed(1)} M/S`}
      hint="PULL BACK TO AIM 3D ARC · RELEASE TO FIRE"
      setup={setup}
      controls={
        <div className="flex flex-wrap items-center gap-1.5">
          {ARROWHEADS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                simAudio.playClick();
                setArrowType(a.id);
                ctrlRef.current.arrowType = a.id;
              }}
              className={`px-2 py-1 backdrop-blur-md border text-[9px] tracking-[0.16em] cursor-pointer ${
                arrowType === a.id
                  ? 'border-purple-400 bg-purple-500/25 text-white'
                  : 'border-white/15 bg-black/65 text-neutral-400 hover:text-white'
              }`}
            >
              {a.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const nextW = windMps > 2 ? -1.8 : windMps + 1.4;
              setWindMps(Number(nextW.toFixed(1)));
              ctrlRef.current.wind = nextW;
            }}
            className="px-2 py-1 backdrop-blur-md bg-black/65 border border-white/15 text-[9px] text-neutral-300 cursor-pointer"
          >
            WIND
          </button>
          <button
            type="button"
            onClick={() => {
              simAudio.playClick();
              ctrlRef.current.resetReq = true;
            }}
            className="px-2.5 py-1 backdrop-blur-md bg-black/65 border border-white/20 hover:border-white/55 text-[9px] tracking-[0.16em] text-neutral-200 cursor-pointer"
          >
            RESET BAY
          </button>
        </div>
      }
    />
  );
}
