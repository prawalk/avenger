import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { curlVelocity3D } from '../core/physics';
import { createSoftGlowTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

const SAP_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const SAP_FRAG = `
uniform float uTime;
uniform float uBoost;
varying vec2 vUv;

void main() {
  float vein = sin(vUv.x * 18.0 - uTime * (1.8 + uBoost * 2.4) + sin(vUv.y * 10.0) * 1.5);
  float pulse = smoothstep(0.35, 0.98, vein);
  vec3 emerald = vec3(0.06, 0.62, 0.42);
  vec3 gold = vec3(0.96, 0.78, 0.24);
  vec3 col = mix(emerald, gold, pulse * (0.45 + uBoost * 0.55));
  gl_FragColor = vec4(col * (0.85 + uBoost * 0.9), 1.0);
}
`;

const TIMELINE_LABELS = [
  'ASGARD',
  'NEW YORK 2012',
  'LAMENTIS',
  'SACRED TIMELINE',
  'TVA',
  'CITADEL',
];

export function LokiSim() {
  const [stability, setStability] = useState(0);
  const [nodeLabel, setNodeLabel] = useState('');
  const [channeling, setChanneling] = useState(false);

  const ctrlRef = useRef({ channel: false, resetReq: false });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040507,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(45, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 0.4, 7.6);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.48,
      bloomRadius: 0.4,
      bloomThreshold: 0.65,
    });

    const coreLight = new THREE.PointLight(0x10b981, 4.0, 14);
    coreLight.position.set(0, 0.2, 1.5);
    scene.add(coreLight);

    const treeGroup = new THREE.Group();
    scene.add(treeGroup);

    const sapUniforms = { uTime: { value: 0 }, uBoost: { value: 0 } };
    const livingMat = new THREE.ShaderMaterial({
      uniforms: sapUniforms,
      vertexShader: SAP_VERT,
      fragmentShader: SAP_FRAG,
    });

    // Hourglass core trunk & soaring cosmic canopy tubes
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const spread = 1.65 + (i % 3) * 0.42;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * spread, -2.5, Math.sin(a) * spread * 0.6),
        new THREE.Vector3(Math.cos(a + 0.4) * 0.28, -0.4, Math.sin(a + 0.4) * 0.24),
        new THREE.Vector3(Math.cos(a + 0.8) * 0.26, 0.5, Math.sin(a + 0.8) * 0.22),
        new THREE.Vector3(Math.cos(a + 1.1) * spread * 1.15, 2.55, Math.sin(a + 1.1) * spread * 0.7),
      ]);
      const geo = new THREE.TubeGeometry(curve, 36, 0.045, 8, false);
      treeGroup.add(new THREE.Mesh(geo, livingMat));
    }

    // 6 canopy nodes displaying clean 1-line MCU realm labels when clicked
    const canopyNodes = TIMELINE_LABELS.map((label, i) => {
      const a = (i / TIMELINE_LABELS.length) * Math.PI * 2;
      const r = 1.75;
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.16, 1),
        new THREE.MeshBasicMaterial({ color: 0xfde047 })
      );
      mesh.position.set(Math.cos(a) * r, 2.15 + (i % 2) * 0.35, Math.sin(a) * r * 0.65);
      treeGroup.add(mesh);
      return { mesh, label, pulse: 0 };
    });

    // 6 desaturated loose timeline strands near the base ready to drag into core
    const looseStrands = Array.from({ length: 6 }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      const startPos = new THREE.Vector3(side * (2.6 + row * 0.28), -1.7 + row * 0.55, (row - 1) * 0.45);
      const anchor = new THREE.Vector3(side * 0.25, -0.7 + row * 0.28, 0);
      const tipMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8 });
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 16), tipMat);
      tip.position.copy(startPos);
      treeGroup.add(tip);

      const lineMat = new THREE.LineBasicMaterial({ color: 0x64748b });
      const lineGeo = new THREE.BufferGeometry().setFromPoints([startPos, anchor]);
      const line = new THREE.Line(lineGeo, lineMat);
      treeGroup.add(line);

      return { id: i, restPos: startPos.clone(), anchor, tip, tipMat, line, lineGeo, lineMat, woven: false };
    });

    // 3,000+ GPU cosmic particles drifting along 3D curl noise
    const PARTICLE_COUNT = 3000;
    const pPos = new Float32Array(PARTICLE_COUNT * 3);
    const pBase = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const y = (Math.random() - 0.5) * 5.2;
      const hourglassR = 0.35 + Math.abs(y) * 0.72 * Math.sqrt(Math.random());
      const a = Math.random() * Math.PI * 2;
      pPos[i * 3] = Math.cos(a) * hourglassR;
      pPos[i * 3 + 1] = y;
      pPos[i * 3 + 2] = Math.sin(a) * hourglassR * 0.75;
      pBase[i * 3] = pPos[i * 3];
      pBase[i * 3 + 1] = pPos[i * 3 + 1];
      pBase[i * 3 + 2] = pPos[i * 3 + 2];
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const glowTex = createSoftGlowTexture('#34d399', 64);
    const pMat = new THREE.PointsMaterial({
      map: glowTex,
      size: 0.09,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    treeGroup.add(new THREE.Points(pGeo, pMat));

    const curlTmp = new THREE.Vector3();
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hitPt = new THREE.Vector3();

    let grabbedStrand = null;
    let rotY = 0;
    let pointerDown = false;
    let lastX = 0;
    let movedDist = 0;

    const onKey = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        ctrlRef.current.channel = e.type === 'keydown';
        setChanneling(ctrlRef.current.channel);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);

    const onPointerDown = (e) => {
      pointerDown = true;
      lastX = e.clientX;
      movedDist = 0;
      canvas.setPointerCapture(e.pointerId);

      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);

      // Generous grab radius for loose strand tips
      let best = null;
      let bestDist = 0.75;
      looseStrands.forEach((st) => {
        if (st.woven) return;
        const worldTip = st.tip.getWorldPosition(new THREE.Vector3());
        const d = raycaster.ray.distanceToPoint(worldTip);
        if (d < bestDist) {
          bestDist = d;
          best = st;
        }
      });
      grabbedStrand = best;
    };

    const onPointerMove = (e) => {
      if (!pointerDown) return;
      const dx = e.clientX - lastX;
      movedDist += Math.abs(dx);
      lastX = e.clientX;

      if (grabbedStrand) {
        const rect = canvas.getBoundingClientRect();
        ndc.set(
          ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
          -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
        );
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.ray.intersectPlane(dragPlane, hitPt)) {
          treeGroup.worldToLocal(hitPt);
          grabbedStrand.tip.position.copy(hitPt);

          if (Math.hypot(hitPt.x, hitPt.y) < 0.85) {
            grabbedStrand.woven = true;
            grabbedStrand.tip.position.set(0, grabbedStrand.anchor.y, 0);
            grabbedStrand.tipMat.color.setHex(0x10b981);
            grabbedStrand.lineMat.color.setHex(0xfde047);
            grabbedStrand = null;
            const wovenNow = looseStrands.filter((s) => s.woven).length;
            setStability(wovenNow);
            simAudio.playHarmonicChord([220, 329.63, 440, 659.25]);
          }
        }
      } else {
        rotY += dx * 0.008;
      }
    };

    const onPointerUp = (e) => {
      if (!grabbedStrand && movedDist < 6) {
        const rect = canvas.getBoundingClientRect();
        ndc.set(
          ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
          -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
        );
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(canopyNodes.map((n) => n.mesh));
        if (hits.length > 0) {
          const found = canopyNodes.find((n) => n.mesh === hits[0].object);
          if (found) {
            found.pulse = 1.0;
            setNodeLabel(found.label);
            simAudio.playHarmonicChord([293.66, 440, 587.33]);
          }
        }
      }
      if (grabbedStrand && !grabbedStrand.woven) {
        grabbedStrand.tip.position.copy(grabbedStrand.restPos);
      }
      grabbedStrand = null;
      pointerDown = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    return {
      onFrame(dt, elapsed) {
        if (ctrlRef.current.resetReq) {
          ctrlRef.current.resetReq = false;
          looseStrands.forEach((st) => {
            st.woven = false;
            st.tip.position.copy(st.restPos);
            st.tipMat.color.setHex(0x94a3b8);
            st.lineMat.color.setHex(0x64748b);
          });
          setStability(0);
          setNodeLabel('');
        }

        if (!pointerDown) rotY += dt * 0.16;
        treeGroup.rotation.y = rotY;

        const targetBoost = ctrlRef.current.channel ? 1.0 : 0.0;
        sapUniforms.uTime.value = elapsed;
        sapUniforms.uBoost.value += (targetBoost - sapUniforms.uBoost.value) * Math.min(1, dt * 6);
        coreLight.intensity = 3.5 + sapUniforms.uBoost.value * 5.0;

        looseStrands.forEach((st) => {
          const posArr = st.lineGeo.attributes.position.array;
          posArr[0] = st.tip.position.x;
          posArr[1] = st.tip.position.y;
          posArr[2] = st.tip.position.z;
          st.lineGeo.attributes.position.needsUpdate = true;
        });

        canopyNodes.forEach((n) => {
          n.pulse = Math.max(0, n.pulse - dt * 1.4);
          const s = 1 + n.pulse * 0.9;
          n.mesh.scale.setScalar(s);
          n.mesh.rotation.y += dt * 1.5;
        });

        // Curl-noise advection for 3,000+ cosmic particles
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const bx = pBase[i * 3];
          const by = pBase[i * 3 + 1];
          const bz = pBase[i * 3 + 2];
          curlVelocity3D(bx, by, bz, elapsed * (0.5 + sapUniforms.uBoost.value * 0.6), curlTmp);
          pPos[i * 3] = bx + curlTmp.x * 0.14;
          pPos[i * 3 + 1] = by + curlTmp.y * 0.12;
          pPos[i * 3 + 2] = bz + curlTmp.z * 0.14;
        }
        pGeo.attributes.position.needsUpdate = true;

        composer.render();
      },
      onResize(w, h) {
        camera.aspect = w / Math.max(h, 1);
        camera.updateProjectionMatrix();
        studio.setSize(w, h);
        composer.setSize(w, h);
      },
      dispose() {
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('keyup', onKey);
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
      title="YGGDRASIL MULTIVERSE LOOM"
      readout={`STABILITY ${stability}/6${nodeLabel ? ` · ${nodeLabel}` : ''}`}
      hint="DRAG LOOSE STRANDS TO TRUNK · CLICK CANOPY NODES"
      setup={setup}
      controls={
        <>
          <button
            type="button"
            onPointerDown={() => {
              ctrlRef.current.channel = true;
              setChanneling(true);
            }}
            onPointerUp={() => {
              ctrlRef.current.channel = false;
              setChanneling(false);
            }}
            onPointerLeave={() => {
              ctrlRef.current.channel = false;
              setChanneling(false);
            }}
            className={`px-3 py-1.5 backdrop-blur-md border text-[10px] tracking-[0.2em] cursor-pointer ${
              channeling
                ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                : 'border-white/20 bg-black/65 text-emerald-300 hover:border-emerald-400/60'
            }`}
          >
            CHANNEL
          </button>
          <button
            type="button"
            onClick={() => {
              simAudio.playClick();
              ctrlRef.current.resetReq = true;
            }}
            className="px-3 py-1.5 backdrop-blur-md bg-black/65 border border-white/20 hover:border-white/55 text-[10px] tracking-[0.2em] text-neutral-300 cursor-pointer"
          >
            RESET
          </button>
        </>
      }
    />
  );
}
