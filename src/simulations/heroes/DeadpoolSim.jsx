import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { createSoftGlowTexture, createStencilTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

const SLAB_SPECS = [
  { lines: ['CGI BUDGET', '$14.50 REMAINING'], x: -2.1, y: 0.78 },
  { lines: ['PG-13 RATING', '1 ALLOWED F-BOMB'], x: 2.0, y: 0.82 },
  { lines: ['CAMEO CLAUSE', 'STAN LEE TRIBUTE'], x: -1.9, y: -0.68 },
  { lines: ['ORIGINS 2009', 'DO NOT MENTION'], x: 2.1, y: -0.64 },
];

export function DeadpoolSim() {
  const [slicedCount, setSlicedCount] = useState(0);
  const [noteOpen, setNoteOpen] = useState(false);
  const ctrlRef = useRef({ resetReq: false });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040507,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(44, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 0.25, 6.8);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.48,
      bloomRadius: 0.36,
      bloomThreshold: 0.68,
    });

    const sparkTex = createSoftGlowTexture('#fb7185', 128);
    const keyLight = new THREE.DirectionalLight(0xf1f5f9, 1.5);
    keyLight.position.set(3, 5, 5);
    const redLight = new THREE.PointLight(0xdc2626, 2.8, 14);
    redLight.position.set(0, 0, 2);
    scene.add(keyLight, redLight);

    // Steel floor for bouncing sliced slab halves
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 14),
      new THREE.MeshStandardMaterial({ color: 0x07090d, metalness: 0.75, roughness: 0.3 })
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.y = -2.1;
    scene.add(floor);

    const seamMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const slabs = [];
    const spawnSlabs = () => {
      slabs.forEach((s) => {
        scene.remove(s.group);
      });
      slabs.length = 0;

      SLAB_SPECS.forEach((spec, idx) => {
        const tex = createStencilTexture(spec.lines, '#dc2626');
        const mat = new THREE.MeshStandardMaterial({ map: tex, metalness: 0.65, roughness: 0.28 });
        const group = new THREE.Group();

        const topHalf = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.55, 0.16), mat);
        topHalf.position.y = 0.275;
        const topSeam = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.04, 0.18), seamMat);
        topSeam.position.y = -0.26;
        topSeam.visible = false;
        topHalf.add(topSeam);

        const botHalf = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.55, 0.16), mat);
        botHalf.position.y = -0.275;
        const botSeam = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.04, 0.18), seamMat);
        botSeam.position.y = 0.26;
        botSeam.visible = false;
        botHalf.add(botSeam);

        group.add(topHalf, botHalf);
        group.position.set(spec.x, spec.y, 0);
        scene.add(group);

        slabs.push({
          idx,
          group,
          topHalf,
          botHalf,
          topSeam,
          botSeam,
          home: new THREE.Vector3(spec.x, spec.y, 0),
          sliced: false,
          vTop: new THREE.Vector3(),
          vBot: new THREE.Vector3(),
          rTop: new THREE.Vector3(),
          rBot: new THREE.Vector3(),
        });
      });
    };
    spawnSlabs();

    // Katana slash trail
    const TRAIL = 12;
    const trailPts = Array.from({ length: TRAIL }, () => new THREE.Vector3(0, 0, -99));
    const trailGeo = new THREE.BufferGeometry().setFromPoints(trailPts);
    const trailLine = new THREE.Line(
      trailGeo,
      new THREE.LineBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.88 })
    );
    scene.add(trailLine);

    // Sparks along molten cut seam
    const MAX_SP = 120;
    const spPos = new Float32Array(MAX_SP * 3);
    const spVel = Array.from({ length: MAX_SP }, () => new THREE.Vector3());
    const spLife = new Float32Array(MAX_SP);
    for (let i = 0; i < MAX_SP; i++) spPos[i * 3 + 2] = -999;
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    scene.add(new THREE.Points(spGeo, new THREE.PointsMaterial({ map: sparkTex, size: 0.2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
    let spIdx = 0;

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const zPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hitPt = new THREE.Vector3();
    let prevPt = null;
    let totalSliced = 0;

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(zPlane, hitPt)) {
        for (let i = TRAIL - 1; i > 0; i--) trailPts[i].copy(trailPts[i - 1]);
        trailPts[0].copy(hitPt).setZ(0.25);
        trailGeo.setFromPoints(trailPts);

        if (prevPt && hitPt.distanceTo(prevPt) > 0.24) {
          const swipeAngle = Math.atan2(hitPt.y - prevPt.y, hitPt.x - prevPt.x);
          slabs.forEach((s) => {
            if (s.sliced) return;
            if (s.group.position.distanceTo(hitPt) < 1.05) {
              s.sliced = true;
              s.group.rotation.z = swipeAngle * 0.35;
              s.topSeam.visible = true;
              s.botSeam.visible = true;
              s.vTop.set((Math.random() - 0.5) * 2.4, 2.2 + Math.random() * 1.4, 0.8);
              s.vBot.set((Math.random() - 0.5) * 2.4, -0.8, 0.5);
              s.rTop.set(Math.random() * 4, Math.random() * 3, 2.8);
              s.rBot.set(-Math.random() * 4, -Math.random() * 3, -2.8);
              for (let k = 0; k < 20; k++) {
                const idx = spIdx % MAX_SP;
                spIdx++;
                spPos[idx * 3] = s.group.position.x + (Math.random() - 0.5) * 1.6;
                spPos[idx * 3 + 1] = s.group.position.y;
                spPos[idx * 3 + 2] = 0.2;
                spVel[idx].set((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 5, 2 + Math.random() * 2);
                spLife[idx] = 0.7;
              }
              simAudio.playSnikt();
              totalSliced++;
              setSlicedCount(totalSliced);
            }
          });
        }
        prevPt = hitPt.clone();
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);

    return {
      onFrame(dt, elapsed) {
        if (ctrlRef.current.resetReq) {
          ctrlRef.current.resetReq = false;
          spawnSlabs();
          totalSliced = 0;
          setSlicedCount(0);
        }

        slabs.forEach((s) => {
          if (!s.sliced) {
            s.group.position.y = s.home.y + Math.sin(elapsed * 1.5 + s.idx) * 0.08;
            return;
          }
          s.vTop.y -= 9.8 * dt;
          s.vBot.y -= 9.8 * dt;
          s.topHalf.position.addScaledVector(s.vTop, dt);
          s.botHalf.position.addScaledVector(s.vBot, dt);
          s.topHalf.rotation.x += s.rTop.x * dt;
          s.topHalf.rotation.z += s.rTop.z * dt;
          s.botHalf.rotation.x += s.rBot.x * dt;
          s.botHalf.rotation.z += s.rBot.z * dt;

          const floorLocal = -2.0 - s.group.position.y;
          if (s.topHalf.position.y < floorLocal) {
            s.topHalf.position.y = floorLocal;
            s.vTop.y = Math.abs(s.vTop.y) * 0.35;
          }
          if (s.botHalf.position.y < floorLocal) {
            s.botHalf.position.y = floorLocal;
            s.vBot.y = Math.abs(s.vBot.y) * 0.35;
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
        canvas.removeEventListener('pointermove', onPointerMove);
        disposeSceneGraph(scene);
        composer.dispose();
        studio.dispose();
      },
    };
  }, []);

  return (
    <SimulationShell
      title="FOURTH-WALL 3D SLAB SLICER"
      readout={`SLABS SLICED ${slicedCount}`}
      hint="SWIPE FAST ACROSS SLABS TO BISECT · CLICK REDACTION"
      setup={setup}
      topRightExtra={
        <button
          type="button"
          onClick={() => {
            simAudio.playClick();
            setNoteOpen((v) => !v);
          }}
          className="px-2.5 py-1 backdrop-blur-md bg-black/80 border border-rose-500/50 text-[9px] tracking-[0.18em] text-rose-200 cursor-pointer"
        >
          {noteOpen ? 'HIDE DEV NOTE' : 'REDACTED DEV NOTE'}
        </button>
      }
      controls={
        <div className="flex items-center gap-2">
          {noteOpen && (
            <div className="backdrop-blur-md bg-black/85 border border-rose-500/40 px-3 py-1.5 text-[9px] tracking-[0.12em] text-emerald-300">
              {`// WADE: "STOP INSPECTING THE WEBGL SCENE GRAPH, NERD."`}
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              simAudio.playClick();
              ctrlRef.current.resetReq = true;
            }}
            className="px-3.5 py-1.5 backdrop-blur-md bg-black/65 border border-white/20 hover:border-white/55 text-[10px] tracking-[0.2em] text-neutral-200 cursor-pointer"
          >
            RESET SLABS
          </button>
        </div>
      }
    />
  );
}
