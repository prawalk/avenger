import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { createBrushedSteelTextures, createSoftGlowTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

const HEAL_MODES = [
  { id: 'normal', label: 'NORMAL', fade: 0.008 },
  { id: 'overdrive', label: 'OVERDRIVE', fade: 0.025 },
  { id: 'paused', label: 'PAUSED', fade: 0 },
];

const BLACKBODY_FRAG_PATCH = `
  uniform sampler2D uCarveMap;
`;

export function WolverineSim() {
  const [healMode, setHealMode] = useState('normal');
  const [strikes, setStrikes] = useState(0);
  const ctrlRef = useRef({ fade: 0.008, clearReq: false });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040507,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 0.25, 5.4);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.5,
      bloomRadius: 0.36,
      bloomThreshold: 0.65,
    });

    const steelMaps = createBrushedSteelTextures(512, '#64748b');
    const sparkTex = createSoftGlowTexture('#fbbf24', 128);

    const keyLight = new THREE.DirectionalLight(0xf1f5f9, 1.5);
    keyLight.position.set(3, 5, 4);
    const rimLight = new THREE.DirectionalLight(0xfbbf24, 0.8);
    rimLight.position.set(-4, -2, 2);
    scene.add(keyLight, rimLight);

    // Offscreen carve canvas driving depth displacement + blackbody cooling glow
    const carveCanvas = document.createElement('canvas');
    carveCanvas.width = 512;
    carveCanvas.height = 320;
    const cCtx = carveCanvas.getContext('2d');
    cCtx.fillStyle = '#000000';
    cCtx.fillRect(0, 0, carveCanvas.width, carveCanvas.height);

    const carveTex = new THREE.CanvasTexture(carveCanvas);
    carveTex.minFilter = THREE.LinearFilter;
    carveTex.magFilter = THREE.LinearFilter;

    // Orbitable chamfered 3D Adamantium monolith
    const monolithGroup = new THREE.Group();
    scene.add(monolithGroup);

    const blockBody = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 2.75, 0.48),
      new THREE.MeshStandardMaterial({
        color: 0x475569,
        metalness: 0.92,
        roughness: 0.26,
        roughnessMap: steelMaps.roughnessMap,
        bumpMap: steelMaps.bumpMap,
        bumpScale: 0.014,
      })
    );
    monolithGroup.add(blockBody);

    // Front face ShaderMaterial reading uCarveMap for molten blackbody claw grooves + bevel normals
    const faceUniforms = {
      uCarveMap: { value: carveTex },
      uSteelMap: { value: steelMaps.map },
    };
    const frontFace = new THREE.Mesh(
      new THREE.PlaneGeometry(4.06, 2.6, 1, 1),
      new THREE.ShaderMaterial({
        uniforms: faceUniforms,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          ${BLACKBODY_FRAG_PATCH}
          uniform sampler2D uSteelMap;
          varying vec2 vUv;
          void main() {
            vec3 base = texture2D(uSteelMap, vUv * 1.4).rgb * 0.72;
            vec2 texel = vec2(1.0 / 512.0, 1.0 / 320.0);
            float hC = texture2D(uCarveMap, vUv).r;
            float hL = texture2D(uCarveMap, vUv - vec2(texel.x * 2.0, 0.0)).r;
            float hR = texture2D(uCarveMap, vUv + vec2(texel.x * 2.0, 0.0)).r;
            float hD = texture2D(uCarveMap, vUv - vec2(0.0, texel.y * 2.0)).r;
            float hU = texture2D(uCarveMap, vUv + vec2(0.0, texel.y * 2.0)).r;

            vec3 norm = normalize(vec3((hL - hR) * 3.5, (hD - hU) * 3.5, 1.0));
            float spec = pow(max(dot(norm, normalize(vec3(0.4, 0.5, 0.8))), 0.0), 28.0);
            vec3 steelCol = base * (1.0 - hC * 0.82) + vec3(0.85, 0.9, 0.95) * spec * 0.45;

            // Blackbody cooling ramp along molten gash interior
            vec3 ember = mix(vec3(0.18, 0.02, 0.0), vec3(0.96, 0.34, 0.04), smoothstep(0.15, 0.45, hC));
            vec3 molten = mix(ember, vec3(1.0, 0.86, 0.25), smoothstep(0.45, 0.75, hC));
            vec3 whiteHot = mix(molten, vec3(1.0, 0.99, 0.92), smoothstep(0.75, 0.98, hC));

            vec3 col = mix(steelCol, whiteHot * 1.45, smoothstep(0.06, 0.85, hC));
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      })
    );
    frontFace.position.z = 0.245;
    monolithGroup.add(frontFace);

    // Directional sparks bouncing off floor
    const MAX_SP = 220;
    const spPos = new Float32Array(MAX_SP * 3);
    const spVel = Array.from({ length: MAX_SP }, () => new THREE.Vector3());
    const spLife = new Float32Array(MAX_SP);
    for (let i = 0; i < MAX_SP; i++) spPos[i * 3 + 2] = -999;
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    scene.add(
      new THREE.Points(
        spGeo,
        new THREE.PointsMaterial({
          map: sparkTex,
          size: 0.2,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );

    let spCursor = 0;
    const emitSparks = (pt, dirX, dirY) => {
      for (let i = 0; i < 10; i++) {
        const k = spCursor % MAX_SP;
        spCursor++;
        spPos[k * 3] = pt.x;
        spPos[k * 3 + 1] = pt.y;
        spPos[k * 3 + 2] = pt.z + 0.1;
        spVel[k].set(dirX * 3 + (Math.random() - 0.5) * 4, dirY * 2 + Math.random() * 2.5, 1.5 + Math.random() * 2.5);
        spLife[k] = 0.75;
      }
    };

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let swiping = false;
    let orbiting = false;
    let prevUv = null;
    let lastClient = { x: 0, y: 0 };
    let rotX = 0.05;
    let rotY = 0.16;

    const drawClawSegment = (u1, v1, u2, v2) => {
      const x1 = u1 * carveCanvas.width;
      const y1 = (1 - v1) * carveCanvas.height;
      const x2 = u2 * carveCanvas.width;
      const y2 = (1 - v2) * carveCanvas.height;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;

      cCtx.save();
      cCtx.strokeStyle = '#ffffff';
      cCtx.lineCap = 'round';
      cCtx.lineWidth = 5.0;
      [-14, 0, 14].forEach((off) => {
        cCtx.beginPath();
        cCtx.moveTo(x1 + nx * off, y1 + ny * off);
        cCtx.lineTo(x2 + nx * off, y2 + ny * off);
        cCtx.stroke();
      });
      cCtx.restore();
      carveTex.needsUpdate = true;
    };

    const onPointerDown = (e) => {
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(frontFace);
      canvas.setPointerCapture(e.pointerId);
      lastClient = { x: e.clientX, y: e.clientY };

      if (hits.length > 0 && hits[0].uv) {
        swiping = true;
        prevUv = hits[0].uv.clone();
        simAudio.playSnikt();
        setStrikes((s) => s + 1);
      } else {
        orbiting = true;
      }
    };

    const onPointerMove = (e) => {
      if (orbiting) {
        rotY = Math.max(-0.75, Math.min(0.75, rotY + (e.clientX - lastClient.x) * 0.008));
        rotX = Math.max(-0.45, Math.min(0.45, rotX + (e.clientY - lastClient.y) * 0.008));
        lastClient = { x: e.clientX, y: e.clientY };
        return;
      }
      if (!swiping || !prevUv) return;
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(frontFace);
      if (hits.length > 0 && hits[0].uv) {
        const uv = hits[0].uv;
        drawClawSegment(prevUv.x, prevUv.y, uv.x, uv.y);
        emitSparks(hits[0].point, uv.x - prevUv.x, uv.y - prevUv.y);
        prevUv.copy(uv);
      }
    };

    const onPointerUp = () => {
      swiping = false;
      orbiting = false;
      prevUv = null;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    return {
      onFrame(dt) {
        if (ctrlRef.current.clearReq) {
          ctrlRef.current.clearReq = false;
          cCtx.fillStyle = '#000000';
          cCtx.fillRect(0, 0, carveCanvas.width, carveCanvas.height);
          carveTex.needsUpdate = true;
          setStrikes(0);
        }

        if (ctrlRef.current.fade > 0) {
          cCtx.fillStyle = `rgba(0, 0, 0, ${ctrlRef.current.fade})`;
          cCtx.fillRect(0, 0, carveCanvas.width, carveCanvas.height);
          carveTex.needsUpdate = true;
        }

        monolithGroup.rotation.set(rotX, rotY, 0);

        for (let i = 0; i < MAX_SP; i++) {
          if (spLife[i] <= 0) {
            spPos[i * 3 + 2] = -999;
            continue;
          }
          spLife[i] -= dt * 1.6;
          spVel[i].y -= 9.8 * dt;
          spPos[i * 3] += spVel[i].x * dt;
          spPos[i * 3 + 1] += spVel[i].y * dt;
          spPos[i * 3 + 2] += spVel[i].z * dt;
          if (spPos[i * 3 + 1] < -1.45) {
            spPos[i * 3 + 1] = -1.45;
            spVel[i].y = Math.abs(spVel[i].y) * 0.45;
          }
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
        carveTex.dispose();
        disposeSceneGraph(scene);
        composer.dispose();
        studio.dispose();
      },
    };
  }, []);

  return (
    <SimulationShell
      title="ADAMANTIUM CLAW MONOLITH"
      readout={`HEALING ${healMode.toUpperCase()} · SLASHES ${strikes}`}
      hint="SWIPE FACE TO CARVE CLAWS · DRAG SIDES TO ORBIT"
      setup={setup}
      controls={
        <div className="flex flex-wrap gap-1.5">
          {HEAL_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                simAudio.playClick();
                setHealMode(m.id);
                ctrlRef.current.fade = m.fade;
              }}
              className={`px-2.5 py-1.5 backdrop-blur-md border text-[9px] tracking-[0.18em] cursor-pointer ${
                healMode === m.id
                  ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                  : 'border-white/15 bg-black/65 text-neutral-400 hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              simAudio.playClick();
              ctrlRef.current.clearReq = true;
            }}
            className="px-2.5 py-1.5 backdrop-blur-md bg-black/65 border border-white/20 hover:border-white/55 text-[9px] tracking-[0.18em] text-neutral-300 cursor-pointer"
          >
            SEAL
          </button>
        </div>
      }
    />
  );
}
