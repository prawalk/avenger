import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createSoftGlowTexture } from '../core/proceduralTextures';
import { disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

export function DoctorStrangeSim() {
  const [portalOpen, setPortalOpen] = useState(false);
  const [timeRate, setTimeRate] = useState(1.0);
  const [loopPct, setLoopPct] = useState(0);

  const ctrlRef = useRef({
    openReq: false,
    closeReq: false,
    timeRate: 1.0,
  });

  const setup = useCallback(({ canvas, width, height }) => {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      stencil: true,
      powerPreference: 'high-performance',
    });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(Math.max(1, width), Math.max(1, height), false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040507);

    const camera = new THREE.PerspectiveCamera(45, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 0, 6.4);

    // Note: use direct WebGLRenderer with stencil portal mask so the Mirror Dimension
    // renders strictly inside the circular Sling Ring aperture cleanly!
    const emberTex = createSoftGlowTexture('#fb923c', 128);

    const mirrorLight = new THREE.DirectionalLight(0x93c5fd, 1.8);
    mirrorLight.position.set(3, 5, 4);
    const portalLight = new THREE.PointLight(0xf59e0b, 3.2, 10);
    scene.add(mirrorLight, portalLight);

    // Stencil Portal Mask Disc (writes stencil = 1 inside portal radius)
    const portalMaskGeo = new THREE.CircleGeometry(1.72, 64);
    const portalMaskMat = new THREE.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: THREE.AlwaysStencilFunc,
      stencilZPass: THREE.ReplaceStencilOp,
    });
    const portalMask = new THREE.Mesh(portalMaskGeo, portalMaskMat);
    portalMask.renderOrder = 1;
    portalMask.scale.setScalar(0.001);
    scene.add(portalMask);

    // Recursive Escher Mirror Dimension blocks visible strictly where stencil == 1
    const mirrorGroup = new THREE.Group();
    const blockMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.92,
      roughness: 0.15,
      emissive: new THREE.Color(0x1e293b),
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: THREE.EqualStencilFunc,
    });
    const blockGeo = new THREE.BoxGeometry(0.62, 1.65, 0.62);
    const mirrorBlocks = [];
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(blockGeo, blockMat);
      const a = (i / 24) * Math.PI * 2;
      const r = 0.8 + (i % 4) * 0.68;
      m.position.set(Math.cos(a) * r, ((i % 3) - 1) * 1.15, -2.5 - (i % 5) * 0.75);
      m.rotation.set(i * 0.4, i * 0.7, i * 0.25);
      mirrorGroup.add(m);
      mirrorBlocks.push(m);
    }
    scene.add(mirrorGroup);

    // Rotating Eldritch portal rim
    const ringGeo = new THREE.TorusGeometry(1.72, 0.04, 16, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const eldritchRing = new THREE.Mesh(ringGeo, ringMat);
    eldritchRing.renderOrder = 3;
    scene.add(eldritchRing);

    // Faint dotted Sling Ring guide circle (fades away once portal opens)
    const guidePts = Array.from({ length: 65 }, (_, i) => {
      const a = (i / 64) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * 1.72, Math.sin(a) * 1.72, 0.1);
    });
    const guideGeo = new THREE.BufferGeometry().setFromPoints(guidePts);
    const guideMat = new THREE.LineDashedMaterial({ color: 0xf59e0b, dashSize: 0.14, gapSize: 0.16, transparent: true, opacity: 0.4 });
    const guideLine = new THREE.Line(guideGeo, guideMat);
    guideLine.computeLineDistances();
    scene.add(guideLine);

    // 2,500 additive ember particles obeying tangential ejection, drag & floor bounce
    const COUNT = 2500;
    const pos = new Float32Array(COUNT * 3);
    const vel = Array.from({ length: COUNT }, () => new THREE.Vector3());
    const life = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) pos[i * 3 + 2] = -999;

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({
      map: emberTex,
      size: 0.14,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const embers = new THREE.Points(pGeo, pMat);
    embers.renderOrder = 4;
    scene.add(embers);

    let cursorIdx = 0;
    const emitEmbers = (x, y, vx, vy, n = 14) => {
      for (let i = 0; i < n; i++) {
        const idx = cursorIdx % COUNT;
        cursorIdx++;
        pos[idx * 3] = x + (Math.random() - 0.5) * 0.14;
        pos[idx * 3 + 1] = y + (Math.random() - 0.5) * 0.14;
        pos[idx * 3 + 2] = 0.12 + (Math.random() - 0.5) * 0.18;
        vel[idx].set(
          vx + (Math.random() - 0.5) * 1.6,
          vy + (Math.random() - 0.5) * 1.6,
          (Math.random() - 0.5) * 0.8
        );
        life[idx] = 0.65 + Math.random() * 0.65;
      }
    };

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const tracePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.1);
    const traceHit = new THREE.Vector3();

    let isTracing = false;
    let tracedSectors = new Set();
    let isOpen = false;
    let openScale = 0;
    let prevAngle = 0;
    let simTime = 0;
    let parallaxX = 0;
    let parallaxY = 0;

    const openNow = () => {
      isOpen = true;
      setPortalOpen(true);
      setLoopPct(100);
      simAudio.playPortalCrackle();
    };

    const closeNow = () => {
      isOpen = false;
      tracedSectors.clear();
      setPortalOpen(false);
      setLoopPct(0);
    };

    const onPointerDown = (e) => {
      isTracing = true;
      canvas.setPointerCapture(e.pointerId);
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(tracePlane, traceHit)) {
        prevAngle = Math.atan2(traceHit.y, traceHit.x);
      }
    };

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      parallaxX = nx * 0.45;
      parallaxY = ny * 0.32;

      if (!isTracing || isOpen) return;
      ndc.set(nx, ny);
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(tracePlane, traceHit)) {
        const ang = Math.atan2(traceHit.y, traceHit.x);
        const tangentX = -Math.sin(ang) * 2.8;
        const tangentY = Math.cos(ang) * 2.8;
        emitEmbers(traceHit.x, traceHit.y, tangentX, tangentY, 18);

        if (traceHit.length() > 0.7 && traceHit.length() < 2.8) {
          const sec = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16);
          tracedSectors.add(sec);
          const pct = Math.min(100, Math.round((tracedSectors.size / 12) * 100));
          setLoopPct(pct);
          if (Math.abs(ang - prevAngle) > 0.2) {
            simAudio.playPortalCrackle();
            prevAngle = ang;
          }
          if (tracedSectors.size >= 12) openNow();
        }
      }
    };

    const onPointerUp = () => {
      isTracing = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    return {
      onFrame(dt) {
        if (ctrlRef.current.openReq) {
          ctrlRef.current.openReq = false;
          openNow();
        }
        if (ctrlRef.current.closeReq) {
          ctrlRef.current.closeReq = false;
          closeNow();
        }

        const tScale = ctrlRef.current.timeRate;
        simTime += dt * tScale;

        openScale += ((isOpen ? 1 : 0.001) - openScale) * Math.min(1, dt * 6);
        portalMask.scale.setScalar(openScale);
        eldritchRing.scale.setScalar(openScale);
        ringMat.opacity = isOpen ? 0.85 : 0;
        guideMat.opacity = isOpen ? 0 : 0.36;

        // Parallax camera offset peering into Mirror Dimension
        camera.position.x += (parallaxX - camera.position.x) * Math.min(1, dt * 5);
        camera.position.y += (parallaxY - camera.position.y) * Math.min(1, dt * 5);
        camera.lookAt(0, 0, -1.2);

        mirrorBlocks.forEach((b, i) => {
          b.rotation.x += dt * tScale * (0.25 + (i % 3) * 0.14);
          b.rotation.y += dt * tScale * (0.3 - (i % 2) * 0.18);
        });
        mirrorGroup.rotation.z = simTime * 0.18;

        // When portal is open, continuously whip tangential embers around aperture ring
        if (isOpen) {
          for (let k = 0; k < 4; k++) {
            const a = simTime * 6.5 + k * 1.57;
            emitEmbers(
              Math.cos(a) * 1.72,
              Math.sin(a) * 1.72,
              -Math.sin(a) * 2.8 * tScale,
              Math.cos(a) * 2.8 * tScale,
              4
            );
          }
        }

        // Update 2,500 embers forward or backward in time
        const stepDt = dt * tScale;
        for (let i = 0; i < COUNT; i++) {
          if (life[i] <= 0) {
            pos[i * 3 + 2] = -999;
            continue;
          }
          life[i] -= Math.abs(stepDt) * 0.9;
          vel[i].y -= 3.8 * stepDt;
          pos[i * 3] += vel[i].x * stepDt;
          pos[i * 3 + 1] += vel[i].y * stepDt;
          pos[i * 3 + 2] += vel[i].z * stepDt;
          if (pos[i * 3 + 1] < -2.3) {
            pos[i * 3 + 1] = -2.3;
            vel[i].y = Math.abs(vel[i].y) * 0.45;
          }
        }
        pGeo.attributes.position.needsUpdate = true;

        renderer.clear();
        renderer.render(scene, camera);
      },
      onResize(w, h) {
        camera.aspect = w / Math.max(h, 1);
        camera.updateProjectionMatrix();
        const ndpr = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(ndpr);
        renderer.setSize(Math.max(1, w), Math.max(1, h), false);
      },
      dispose() {
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        disposeSceneGraph(scene);
        renderer.dispose();
      },
    };
  }, []);

  return (
    <SimulationShell
      title="SLING RING PORTAL & MIRROR DIMENSION"
      readout={portalOpen ? `TIME ${timeRate.toFixed(1)}X · PORTAL OPEN` : `LOOP TRACE ${loopPct}%`}
      hint={portalOpen ? 'MOVE TO PEER INTO MIRROR · SCRUB TIME RING' : 'TRACE A CIRCLE OR CLICK OPEN PORTAL'}
      setup={setup}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          {!portalOpen ? (
            <button
              type="button"
              onClick={() => {
                ctrlRef.current.openReq = true;
              }}
              className="px-3.5 py-1.5 backdrop-blur-md bg-amber-950/60 border border-amber-400/60 hover:bg-amber-500/30 text-[10px] tracking-[0.2em] text-amber-100 cursor-pointer"
            >
              OPEN PORTAL
            </button>
          ) : (
            <>
              <label className="flex items-center gap-2 backdrop-blur-md bg-black/65 border border-emerald-400/40 px-2.5 py-1 text-[9px] text-emerald-200">
                TIME RING
                <input
                  type="range"
                  min="-1.5"
                  max="1.5"
                  step="0.1"
                  value={timeRate}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setTimeRate(v);
                    ctrlRef.current.timeRate = v;
                  }}
                  className="w-24 accent-emerald-400 cursor-pointer"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  simAudio.playClick();
                  ctrlRef.current.closeReq = true;
                }}
                className="px-3 py-1.5 backdrop-blur-md bg-black/65 border border-white/25 hover:border-white/60 text-[10px] tracking-[0.2em] text-neutral-200 cursor-pointer"
              >
                CLOSE
              </button>
            </>
          )}
        </div>
      }
    />
  );
}
