import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { createBrushedSteelTextures } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

const VAPOR_VERT = `
varying vec2 vUv;
varying vec3 vNormalV;
void main() {
  vUv = uv;
  vNormalV = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const VAPOR_FRAG = `
uniform float uTime;
uniform float uMachOpacity;
varying vec2 vUv;
varying vec3 vNormalV;

void main() {
  float edge = pow(1.0 - abs(vNormalV.z), 1.6);
  float shimmer = 0.72 + 0.28 * sin(vUv.y * 36.0 - uTime * 22.0);
  float fadeTip = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
  float alpha = uMachOpacity * (0.24 + edge * 0.65) * shimmer * fadeTip;
  gl_FragColor = vec4(vec3(0.86, 0.94, 1.0), alpha);
}
`;

export function SamWilsonSim() {
  const [machVal, setMachVal] = useState(0.82);
  const [aoaDeg, setAoaDeg] = useState(4);
  const ctrlRef = useRef({ mach: 0.82, aoaDeg: 4 });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040508,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(44, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(1.2, 1.2, 6.2);
    camera.lookAt(0, 0, 0);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.44,
      bloomRadius: 0.35,
      bloomThreshold: 0.7,
    });

    const steelMaps = createBrushedSteelTextures(512, '#334155');
    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.6);
    keyLight.position.set(4, 6, 4);
    const thrusterLight = new THREE.PointLight(0x38bdf8, 3.0, 10);
    thrusterLight.position.set(1.8, 0, 0);
    scene.add(keyLight, thrusterLight);

    // Sculpted Vibranium Delta-Wing Geometry
    const wingShape = new THREE.Shape();
    wingShape.moveTo(-1.2, 0);
    wingShape.lineTo(0.8, 2.1);
    wingShape.lineTo(1.25, 1.75);
    wingShape.lineTo(0.75, 0.25);
    wingShape.lineTo(0.75, -0.25);
    wingShape.lineTo(1.25, -1.75);
    wingShape.lineTo(0.8, -2.1);
    wingShape.closePath();

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.03,
    });
    wingGeo.rotateX(Math.PI * 0.5);

    const wingMat = new THREE.MeshPhysicalMaterial({
      color: 0x475569,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.75,
      roughnessMap: steelMaps.roughnessMap,
      bumpMap: steelMaps.bumpMap,
      bumpScale: 0.01,
    });

    const wingGroup = new THREE.Group();
    const wingMesh = new THREE.Mesh(wingGeo, wingMat);
    const trimMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.14, 0.42),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.85, roughness: 0.25 })
    );
    wingGroup.add(wingMesh, trimMesh);
    scene.add(wingGroup);

    // Translucent shimmering 3D Prandtl-Glauert Vapor Condensation Cone (Mach >= 1.0)
    const vaporUniforms = { uTime: { value: 0 }, uMachOpacity: { value: 0 } };
    const vaporCone = new THREE.Mesh(
      new THREE.ConeGeometry(2.1, 3.6, 40, 1, true),
      new THREE.ShaderMaterial({
        uniforms: vaporUniforms,
        vertexShader: VAPOR_VERT,
        fragmentShader: VAPOR_FRAG,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    vaporCone.rotation.z = Math.PI * 0.5;
    vaporCone.position.set(1.1, 0, 0);
    scene.add(vaporCone);

    // 1,000+ live velocity-field airflow streamlines
    const LINES = 1050;
    const lPos = new Float32Array(LINES * 6);
    const lCol = new Float32Array(LINES * 6);
    const streamMeta = Array.from({ length: LINES }, () => ({
      x: (Math.random() - 0.5) * 11,
      y: (Math.random() - 0.5) * 3.6,
      z: (Math.random() - 0.5) * 4.4,
      spd: 0.8 + Math.random() * 0.5,
    }));

    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.BufferAttribute(lPos, 3));
    lGeo.setAttribute('color', new THREE.BufferAttribute(lCol, 3));
    scene.add(
      new THREE.LineSegments(
        lGeo,
        new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.72 })
      )
    );

    let dragging = false;
    let startY = 0;
    let startAoa = 4;
    let wasSupersonic = false;
    let buffet = 0;

    const onPointerDown = (e) => {
      dragging = true;
      startY = e.clientY;
      startAoa = ctrlRef.current.aoaDeg;
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (!dragging) return;
      const next = Math.max(-15, Math.min(25, Math.round(startAoa + (startY - e.clientY) * 0.16)));
      ctrlRef.current.aoaDeg = next;
      setAoaDeg(next);
    };

    const onPointerUp = () => {
      dragging = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    return {
      onFrame(dt, elapsed) {
        const mach = ctrlRef.current.mach;
        const aoa = ctrlRef.current.aoaDeg;
        const aoaRad = (aoa * Math.PI) / 180;
        const isStall = Math.abs(aoa) >= 17;
        const supersonic = mach >= 1.0;

        if (supersonic && !wasSupersonic) {
          wasSupersonic = true;
          buffet = 0.12;
          simAudio.playKineticBoom(1.1);
        } else if (!supersonic && wasSupersonic && mach < 0.96) {
          wasSupersonic = false;
        }

        wingGroup.rotation.z += (-aoaRad - wingGroup.rotation.z) * Math.min(1, dt * 8);

        const vaporStrength = Math.max(0, Math.min(1, (mach - 0.98) * 1.4));
        vaporUniforms.uTime.value = elapsed;
        vaporUniforms.uMachOpacity.value = vaporStrength;
        vaporCone.scale.set(1, Math.max(0.55, 1.35 - (mach - 1) * 0.55), 1);

        // Update 1,050 velocity-field airflow streamlines
        const baseFlow = 5.5 + mach * 9.5;
        for (let i = 0; i < LINES; i++) {
          const st = streamMeta[i];
          st.x += baseFlow * st.spd * dt;
          if (st.x > 5.5) {
            st.x = -5.5;
            st.y = (Math.random() - 0.5) * 3.6;
            st.z = (Math.random() - 0.5) * 4.4;
          }

          // Deflection around wing + turbulent stall wake if |AoA| >= 17 deg
          const dWing = Math.hypot(st.x, st.z);
          const nearWing = dWing < 2.2 ? Math.exp(-dWing * 0.9) : 0;
          const wake = st.x > 0 && isStall ? Math.sin(elapsed * 16 + st.x * 4 + i) * 0.35 : 0;
          const yDeflect = st.y + nearWing * Math.sin(aoaRad) * 1.15 + wake;

          const segLen = 0.32 + mach * 0.55;
          lPos[i * 6] = st.x;
          lPos[i * 6 + 1] = yDeflect;
          lPos[i * 6 + 2] = st.z;
          lPos[i * 6 + 3] = st.x - segLen;
          lPos[i * 6 + 4] = yDeflect - nearWing * Math.sin(aoaRad) * 0.25;
          lPos[i * 6 + 5] = st.z;

          const fastMix = Math.min(1, nearWing * 0.9 + (mach - 0.4) * 0.5);
          const r = isStall && st.x > 0 ? 0.95 : 0.22 + fastMix * 0.15;
          const g = isStall && st.x > 0 ? 0.32 : 0.52 + fastMix * 0.4;
          const b = isStall && st.x > 0 ? 0.35 : 0.72 + fastMix * 0.28;
          lCol[i * 6] = r;
          lCol[i * 6 + 1] = g;
          lCol[i * 6 + 2] = b;
          lCol[i * 6 + 3] = r * 0.2;
          lCol[i * 6 + 4] = g * 0.2;
          lCol[i * 6 + 5] = b * 0.2;
        }
        lGeo.attributes.position.needsUpdate = true;
        lGeo.attributes.color.needsUpdate = true;

        buffet = Math.max(0, buffet - dt * 0.35);
        const subtleSupersonicVib = supersonic ? 0.018 : 0;
        const vib = buffet + subtleSupersonicVib;
        camera.position.set(1.2 + (Math.random() - 0.5) * vib, 1.2 + (Math.random() - 0.5) * vib, 6.2);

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

  const isStall = Math.abs(aoaDeg) >= 17;

  return (
    <SimulationShell
      title="EXO-7 SUPERSONIC WIND TUNNEL"
      readout={`MACH ${machVal.toFixed(2)} · AOA ${aoaDeg}°${isStall ? ' · STALL ALERT' : ''}`}
      hint="DRAG VERTICALLY FOR ANGLE OF ATTACK · SLIDE MACH ABOVE 1.0"
      setup={setup}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 backdrop-blur-md bg-black/65 border border-white/15 px-2.5 py-1 text-[9px] text-neutral-300">
            MACH
            <input
              type="range"
              min="0.3"
              max="1.8"
              step="0.02"
              value={machVal}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setMachVal(v);
                ctrlRef.current.mach = v;
              }}
              className="w-24 accent-sky-400 cursor-pointer"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              const target = machVal >= 1.0 ? 0.75 : 1.45;
              setMachVal(target);
              ctrlRef.current.mach = target;
            }}
            className="px-2.5 py-1.5 backdrop-blur-md bg-sky-950/60 border border-sky-400/60 hover:bg-sky-500/30 text-[9px] tracking-[0.18em] text-sky-100 cursor-pointer"
          >
            {machVal >= 1.0 ? 'SUBSONIC' : 'BREAK MACH 1'}
          </button>
        </div>
      }
    />
  );
}
