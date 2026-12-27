import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { createSoftGlowTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

export function VisionSim() {
  const [density, setDensity] = useState(1.0); // 0.01 -> 500 g/cm3 mapped via slider 0..100
  const [sliderVal, setSliderVal] = useState(40);
  const [phasing, setPhasing] = useState(false);

  const ctrlRef = useRef({ density: 1.0, phaseHold: false, beamReq: false });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040507,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(44, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 0.4, 6.2);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.48,
      bloomRadius: 0.36,
      bloomThreshold: 0.68,
    });

    const sparkTex = createSoftGlowTexture('#fde047', 128);

    const keyLight = new THREE.DirectionalLight(0xfef08a, 1.4);
    keyLight.position.set(3, 5, 4);
    const stoneLight = new THREE.PointLight(0xfacc15, 4.2, 12);
    scene.add(keyLight, stoneLight);

    // Faceted Mind Stone Crystal suspended inside golden neural lattice
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xfacc15,
      metalness: 0.15,
      roughness: 0.08,
      transmission: 0.65,
      transparent: true,
      opacity: 0.94,
      emissive: new THREE.Color(0xca8a04),
      emissiveIntensity: 0.65,
      clearcoat: 1.0,
    });
    const mindStone = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), crystalMat);
    mindStone.scale.set(0.82, 1.15, 0.65);
    scene.add(mindStone);

    const latticeMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.9,
      roughness: 0.2,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
    });
    const lattice = new THREE.Mesh(new THREE.IcosahedronGeometry(1.18, 1), latticeMat);
    scene.add(lattice);

    // Solar beam cylinder
    const beamMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 10, 16),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending })
    );
    beamMesh.rotation.z = Math.PI * 0.5;
    beamMesh.position.x = 5.0;
    scene.add(beamMesh);

    // Incoming metallic projectiles
    const projGeo = new THREE.ConeGeometry(0.1, 0.42, 8);
    projGeo.rotateZ(Math.PI * 0.5);
    const projMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.95, roughness: 0.2 });
    const projectiles = Array.from({ length: 8 }, (_, idx) => {
      const m = new THREE.Mesh(projGeo, projMat);
      m.position.set(5.5 + idx * 1.4, (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 0.6);
      scene.add(m);
      return { mesh: m, vel: new THREE.Vector3(-4.6 - Math.random() * 1.8, 0, 0), passed: false };
    });

    // Impact / shatter sparks
    const MAX_SP = 140;
    const spPos = new Float32Array(MAX_SP * 3);
    const spVel = Array.from({ length: MAX_SP }, () => new THREE.Vector3());
    const spLife = new Float32Array(MAX_SP);
    for (let i = 0; i < MAX_SP; i++) spPos[i * 3 + 2] = -999;
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    scene.add(new THREE.Points(spGeo, new THREE.PointsMaterial({ map: sparkTex, size: 0.2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
    let spIdx = 0;

    const emitSparks = (pt, n = 16) => {
      for (let i = 0; i < n; i++) {
        const k = spIdx % MAX_SP;
        spIdx++;
        spPos[k * 3] = pt.x;
        spPos[k * 3 + 1] = pt.y;
        spPos[k * 3 + 2] = pt.z;
        spVel[k].set((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 5);
        spLife[k] = 0.7;
      }
    };

    let beamLife = 0;

    return {
      onFrame(dt, elapsed) {
        if (ctrlRef.current.beamReq) {
          ctrlRef.current.beamReq = false;
          beamLife = 1.0;
          simAudio.playServoWhir(0.75);
        }

        const effectiveDensity = ctrlRef.current.phaseHold ? 0.01 : ctrlRef.current.density;
        const intangible = effectiveDensity < 0.2;
        const diamond = effectiveDensity > 50;

        crystalMat.opacity = intangible ? 0.28 : 0.94;
        latticeMat.color.setHex(intangible ? 0x38bdf8 : diamond ? 0xf8fafc : 0xd97706);
        stoneLight.color.setHex(intangible ? 0x38bdf8 : 0xfacc15);

        mindStone.rotation.y = elapsed * 0.65;
        lattice.rotation.y = -elapsed * 0.35;
        lattice.rotation.x = elapsed * 0.2;

        if (beamLife > 0) {
          beamLife = Math.max(0, beamLife - dt * 2.2);
          beamMesh.material.opacity = beamLife * 0.9;
        } else {
          beamMesh.material.opacity = 0;
        }

        projectiles.forEach((p) => {
          p.mesh.position.addScaledVector(p.vel, dt);

          // Vaporize in front of Solar Beam
          if (beamLife > 0.2 && p.mesh.position.x > 0 && Math.abs(p.mesh.position.y) < 0.5) {
            emitSparks(p.mesh.position, 14);
            p.mesh.position.set(5.8 + Math.random() * 2.0, (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 0.5);
            p.vel.set(-4.8 - Math.random() * 1.8, 0, 0);
            p.passed = false;
          }

          if (!p.passed && p.mesh.position.distanceTo(mindStone.position) < 1.15) {
            p.passed = true;
            if (intangible) {
              // Phase harmlessly straight through with subtle ripple pitch
              simAudio.playSonicPing();
            } else if (diamond) {
              simAudio.playGlassShatter();
              emitSparks(p.mesh.position, 24);
              p.mesh.position.x = 6.5 + Math.random() * 2.0;
              p.passed = false;
            } else {
              // Ricochet off solid density
              simAudio.playMetallicClang(1.3);
              emitSparks(p.mesh.position, 12);
              p.vel.x = Math.abs(p.vel.x) * 0.85;
              p.vel.y = (Math.random() - 0.5) * 4.2;
            }
          }

          if (p.mesh.position.x < -5.8 || p.mesh.position.x > 8.5) {
            p.mesh.position.set(5.8 + Math.random() * 2.5, (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 0.5);
            p.vel.set(-4.6 - Math.random() * 1.8, 0, 0);
            p.passed = false;
          }
        });

        for (let i = 0; i < MAX_SP; i++) {
          if (spLife[i] <= 0) {
            spPos[i * 3 + 2] = -999;
            continue;
          }
          spLife[i] -= dt * 1.7;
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
        disposeSceneGraph(scene);
        composer.dispose();
        studio.dispose();
      },
    };
  }, []);

  const updateDensityFromSlider = (v) => {
    setSliderVal(v);
    const d = v < 20 ? 0.01 + (v / 20) * 0.18 : v < 65 ? 1.0 + ((v - 20) / 45) * 18 : 50 + ((v - 65) / 35) * 450;
    const rounded = d < 1 ? Number(d.toFixed(2)) : Math.round(d);
    setDensity(rounded);
    ctrlRef.current.density = d;
  };

  return (
    <SimulationShell
      title="MIND STONE & MOLECULAR DENSITY"
      readout={`DENSITY ${phasing ? '0.01' : density} G/CM³`}
      hint="SLIDE DENSITY OR HOLD PHASE TO DEFY PROJECTILES"
      setup={setup}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 backdrop-blur-md bg-black/65 border border-white/15 px-2.5 py-1 text-[9px] text-neutral-300">
            DENSITY
            <input
              type="range"
              min="0"
              max="100"
              value={sliderVal}
              onChange={(e) => updateDensityFromSlider(Number(e.target.value))}
              className="w-24 accent-yellow-400 cursor-pointer"
            />
          </label>
          <button
            type="button"
            onPointerDown={() => {
              ctrlRef.current.phaseHold = true;
              setPhasing(true);
            }}
            onPointerUp={() => {
              ctrlRef.current.phaseHold = false;
              setPhasing(false);
            }}
            onPointerLeave={() => {
              ctrlRef.current.phaseHold = false;
              setPhasing(false);
            }}
            className={`px-3 py-1.5 backdrop-blur-md border text-[9px] tracking-[0.2em] cursor-pointer ${
              phasing
                ? 'border-sky-400 bg-sky-500/25 text-sky-100'
                : 'border-white/20 bg-black/65 text-sky-300 hover:border-sky-400/60'
            }`}
          >
            HOLD PHASE
          </button>
          <button
            type="button"
            onClick={() => {
              ctrlRef.current.beamReq = true;
            }}
            className="px-3 py-1.5 backdrop-blur-md bg-yellow-950/60 border border-yellow-400/60 hover:bg-yellow-500/30 text-[9px] tracking-[0.2em] text-yellow-100 cursor-pointer"
          >
            SOLAR BEAM
          </button>
        </div>
      }
    />
  );
}
