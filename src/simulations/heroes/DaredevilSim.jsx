import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

const SONAR_VERT = `
varying vec3 vWorldPos;
varying vec3 vNormalW;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SONAR_FRAG = `
uniform vec3 uPingOrigin;
uniform float uPingRadius;
uniform float uPingLife;
uniform float uPassiveRain;
uniform float uTime;
varying vec3 vWorldPos;
varying vec3 vNormalW;

void main() {
  float d = distance(vWorldPos, uPingOrigin);
  float band = exp(-abs(d - uPingRadius) * 4.5) * uPingLife;
  float edgeHighlight = pow(1.0 - abs(dot(vNormalW, vec3(0.0, 0.35, 0.92))), 2.2);

  float rainPulse = uPassiveRain * (0.04 + 0.06 * sin(vWorldPos.x * 9.0 + uTime * 7.0) * cos(vWorldPos.z * 9.0 - uTime * 5.0));
  vec3 crimson = vec3(0.95, 0.12, 0.22);
  vec3 col = crimson * (band * (0.45 + edgeHighlight * 1.15) + max(0.0, rainPulse) * edgeHighlight);
  gl_FragColor = vec4(col, 1.0);
}
`;

export function DaredevilSim() {
  const [passiveRain, setPassiveRain] = useState(true);
  const [pings, setPings] = useState(0);
  const ctrlRef = useRef({ passiveRain: true });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x020203,
      useEnvironment: false,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(45, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 4.4, 7.6);
    camera.lookAt(0, 0.3, -0.5);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.55,
      bloomRadius: 0.38,
      bloomThreshold: 0.55,
    });

    const sonarUniforms = {
      uPingOrigin: { value: new THREE.Vector3(0, 0.4, 0) },
      uPingRadius: { value: 0 },
      uPingLife: { value: 0 },
      uPassiveRain: { value: 1 },
      uTime: { value: 0 },
    };

    const roofMat = new THREE.ShaderMaterial({
      uniforms: sonarUniforms,
      vertexShader: SONAR_VERT,
      fragmentShader: SONAR_FRAG,
    });

    // Hidden 3D Hell's Kitchen rooftop geometry (parapets, AC vents, skylight, railing)
    const rooftopGroup = new THREE.Group();
    scene.add(rooftopGroup);

    const addRoofBox = (w, h, d, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), roofMat);
      m.position.set(x, y, z);
      rooftopGroup.add(m);
      return m;
    };

    addRoofBox(9.2, 0.2, 7.2, 0, -0.1, -0.5); // floor
    addRoofBox(9.2, 0.85, 0.35, 0, 0.4, -4.0); // back parapet
    addRoofBox(0.35, 0.85, 7.2, -4.5, 0.4, -0.5); // left parapet
    addRoofBox(0.35, 0.85, 7.2, 4.5, 0.4, -0.5); // right parapet
    addRoofBox(1.5, 1.1, 1.2, -2.2, 0.55, -2.0); // HVAC unit
    addRoofBox(2.2, 0.5, 1.6, 1.4, 0.25, -1.2); // skylight frame
    addRoofBox(1.1, 1.4, 1.1, 2.8, 0.7, -2.8); // water tower pedestal

    // Patrolling threat silhouette emitting faint heartbeat pulse
    const threat = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.24, 0.9, 8, 16),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.08 })
    );
    threat.position.set(0, 0.75, -2.2);
    rooftopGroup.add(threat);

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitPt = new THREE.Vector3();

    let pingR = 0;
    let pingLife = 0;

    const emitPing = (originPt) => {
      sonarUniforms.uPingOrigin.value.copy(originPt);
      pingR = 0.05;
      pingLife = 1.0;
      simAudio.playSonicPing();
      setPings((n) => n + 1);
    };

    const onClick = (e) => {
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(groundPlane, hitPt)) {
        emitPing(hitPt);
      }
    };

    canvas.addEventListener('click', onClick);

    return {
      onFrame(dt, elapsed) {
        sonarUniforms.uTime.value = elapsed;
        sonarUniforms.uPassiveRain.value = ctrlRef.current.passiveRain ? 1.0 : 0.0;

        if (pingLife > 0) {
          pingR += dt * 7.2;
          pingLife = Math.max(0, pingLife - dt * 0.55);
        }
        sonarUniforms.uPingRadius.value = pingR;
        sonarUniforms.uPingLife.value = pingLife;

        // Threat patrols quietly along rooftop
        threat.position.x = Math.sin(elapsed * 0.55) * 2.5;
        threat.position.z = -2.2 + Math.cos(elapsed * 0.45) * 0.9;
        const dThreat = threat.position.distanceTo(sonarUniforms.uPingOrigin.value);
        const revealed = Math.exp(-Math.abs(dThreat - pingR) * 2.2) * pingLife;
        const heartbeat = Math.pow(Math.max(0, Math.sin(elapsed * 4.5)), 6) * 0.25;
        threat.material.opacity = Math.min(0.95, 0.04 + revealed * 0.9 + heartbeat);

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
      title="HELL'S KITCHEN ECHOLOCATION"
      readout={`SONAR PINGS ${pings} · RAIN ${passiveRain ? 'ON' : 'OFF'}`}
      hint="CLICK ROOFTOP TO EMIT 3D SONAR SHELL & LOCATE THREAT"
      setup={setup}
      controls={
        <button
          type="button"
          onClick={() => {
            simAudio.playClick();
            const next = !passiveRain;
            setPassiveRain(next);
            ctrlRef.current.passiveRain = next;
          }}
          className={`px-3.5 py-1.5 backdrop-blur-md border text-[10px] tracking-[0.2em] cursor-pointer ${
            passiveRain
              ? 'border-rose-400 bg-rose-500/25 text-rose-100'
              : 'border-white/20 bg-black/65 text-neutral-300'
          }`}
        >
          PASSIVE RAIN: {passiveRain ? 'ON' : 'OFF'}
        </button>
      }
    />
  );
}
