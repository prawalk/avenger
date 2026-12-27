import React, { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { WaveGrid2D } from '../core/physics';
import { createHexVibraniumTextures, createSoftGlowTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

export function BlackPantherSim() {
  const [charge, setCharge] = useState(0);
  const ctrlRef = useRef({ dischargeReq: false, resetReq: false });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040507,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 0.35, 6.2);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.48,
      bloomRadius: 0.36,
      bloomThreshold: 0.68,
    });

    // Rim lighting & dark floor sheen
    const keyLight = new THREE.DirectionalLight(0xc4b5fd, 1.4);
    keyLight.position.set(4, 6, 5);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rimLight.position.set(-5, -2, -4);
    const waveLight = new THREE.PointLight(0xa855f7, 0, 9);
    waveLight.position.set(0, 0, 2.2);
    scene.add(keyLight, rimLight, waveLight);

    const { bumpMap, roughnessMap } = createHexVibraniumTextures(512);
    const sparkTex = createSoftGlowTexture('#c084fc', 128);

    // Curved Vibranium armor plate composed of 1,440 beveled hexagonal alloy tiles
    const cols = 40;
    const rows = 36;
    const waveGrid = new WaveGrid2D(cols, rows, 0.042, 0.25);

    const plateGroup = new THREE.Group();
    scene.add(plateGroup);

    const hexGeo = new THREE.CylinderGeometry(0.088, 0.098, 0.055, 6);
    hexGeo.rotateX(Math.PI * 0.5);
    const hexMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.88,
      roughness: 0.28,
      bumpMap,
      bumpScale: 0.014,
      roughnessMap,
    });

    const count = cols * rows;
    const inst = new THREE.InstancedMesh(hexGeo, hexMat, count);
    plateGroup.add(inst);

    // Invisible curved collider mesh for accurate raycast strike UV
    const colliderGeo = new THREE.PlaneGeometry(5.6, 4.1, 24, 20);
    const posAttr = colliderGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = -0.055 * (x * x) - 0.04 * (y * y);
      posAttr.setZ(i, z);
    }
    colliderGeo.computeVertexNormals();
    const colliderMat = new THREE.MeshBasicMaterial({ visible: false });
    const collider = new THREE.Mesh(colliderGeo, colliderMat);
    plateGroup.add(collider);

    // Precompute curved grid rest positions & normals
    const tileBase = [];
    const dummy = new THREE.Object3D();
    const baseDark = new THREE.Color('#181a24');
    const seamGlow = new THREE.Color('#a855f7');
    const hotWhite = new THREE.Color('#f5e8ff');
    const tempColor = new THREE.Color();

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const v = r / (rows - 1);
        const x = (u - 0.5) * 5.2 + (r % 2 ? 0.065 : -0.065);
        const y = (v - 0.5) * 3.8;
        const z = -0.055 * (x * x) - 0.04 * (y * y);
        const nx = 0.11 * x;
        const ny = 0.08 * y;
        const normal = new THREE.Vector3(nx, ny, 1).normalize();
        tileBase.push({ x, y, z, u, v, normal });

        dummy.position.set(x, y, z);
        dummy.lookAt(x + normal.x, y + normal.y, z + normal.z);
        dummy.updateMatrix();
        inst.setMatrixAt(r * cols + c, dummy.matrix);
        inst.setColorAt(r * cols + c, baseDark);
      }
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

    // Expanding 3D purple shockwave ring on discharge
    const ringGeo = new THREE.TorusGeometry(0.4, 0.032, 16, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd8b4fe,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const shockRing = new THREE.Mesh(ringGeo, ringMat);
    plateGroup.add(shockRing);

    // Spark particles for strikes & kinetic discharge
    const MAX_SPARKS = 260;
    const spPos = new Float32Array(MAX_SPARKS * 3);
    const spVel = [];
    const spLife = new Float32Array(MAX_SPARKS);
    for (let i = 0; i < MAX_SPARKS; i++) {
      spPos[i * 3 + 2] = -999;
      spVel.push(new THREE.Vector3());
    }
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    const spMat = new THREE.PointsMaterial({
      map: sparkTex,
      size: 0.22,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparks = new THREE.Points(spGeo, spMat);
    scene.add(sparks);

    let sparkCursor = 0;
    const spawnSparks = (origin, n = 18, speed = 4.2) => {
      for (let i = 0; i < n; i++) {
        const idx = sparkCursor % MAX_SPARKS;
        sparkCursor++;
        spPos[idx * 3] = origin.x;
        spPos[idx * 3 + 1] = origin.y;
        spPos[idx * 3 + 2] = origin.z + 0.08;
        spVel[idx].set(
          (Math.random() - 0.5) * speed,
          (Math.random() - 0.2) * speed,
          (0.4 + Math.random() * 1.1) * speed * 0.6
        );
        spLife[idx] = 0.65 + Math.random() * 0.45;
      }
    };

    let energyPct = 0;
    let ringProgress = -1;
    let shakeMag = 0;
    let rotY = 0.14;
    let rotX = 0.08;
    let targetRotY = 0.14;
    let targetRotX = 0.08;

    const pointer = { down: false, startX: 0, startY: 0, lastX: 0, lastY: 0, moved: 0 };
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const triggerDischarge = () => {
      if (energyPct < 10) return;
      const ratio = energyPct / 100;
      waveGrid.strike(0.5, 0.5, 2.4 * ratio, 5.5);
      ringProgress = 0;
      shakeMag = 0.24 * ratio;
      waveLight.intensity = 10 * ratio;
      spawnSparks(new THREE.Vector3(0, 0, 0.15), Math.round(70 + ratio * 130), 6.5);
      simAudio.playKineticBoom(0.8 + ratio * 0.9);
      energyPct = 0;
      setCharge(0);
    };

    const onKeyDown = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        triggerDischarge();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const onPointerDown = (e) => {
      pointer.down = true;
      pointer.startX = e.clientX;
      pointer.startY = e.clientY;
      pointer.lastX = e.clientX;
      pointer.lastY = e.clientY;
      pointer.moved = 0;
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (!pointer.down) return;
      const dx = e.clientX - pointer.lastX;
      const dy = e.clientY - pointer.lastY;
      pointer.moved = Math.max(pointer.moved, Math.hypot(e.clientX - pointer.startX, e.clientY - pointer.startY));
      pointer.lastX = e.clientX;
      pointer.lastY = e.clientY;

      if (pointer.moved >= 6) {
        targetRotY = Math.max(-0.72, Math.min(0.72, targetRotY + dx * 0.0065));
        targetRotX = Math.max(-0.48, Math.min(0.48, targetRotX + dy * 0.0065));
      }
    };

    const onPointerUp = (e) => {
      if (!pointer.down) return;
      pointer.down = false;
      if (pointer.moved < 6) {
        const rect = canvas.getBoundingClientRect();
        ndc.set(
          ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
          -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
        );
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObject(collider);
        if (hits.length > 0 && hits[0].uv) {
          const { uv, point } = hits[0];
          waveGrid.strike(uv.x, uv.y, 1.85, 2.8);
          waveLight.position.copy(point).add(new THREE.Vector3(0, 0, 1.2));
          waveLight.intensity = 6.5;
          energyPct = Math.min(100, energyPct + 14);
          setCharge(energyPct);
          simAudio.playKineticBoom(0.55);
          spawnSparks(point, 24, 3.6);
        }
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    return {
      onFrame(dt) {
        if (ctrlRef.current.dischargeReq) {
          ctrlRef.current.dischargeReq = false;
          triggerDischarge();
        }
        if (ctrlRef.current.resetReq) {
          ctrlRef.current.resetReq = false;
          waveGrid.curr.fill(0);
          waveGrid.prev.fill(0);
          energyPct = 0;
          setCharge(0);
          targetRotY = 0.14;
          targetRotX = 0.08;
        }

        waveGrid.step();

        rotY += (targetRotY - rotY) * Math.min(1, dt * 8);
        rotX += (targetRotX - rotX) * Math.min(1, dt * 8);
        plateGroup.rotation.set(rotX, rotY, 0);

        // Update 1,440 hexagonal tiles physically + illuminate wave seams
        const chargeNorm = energyPct / 100;
        for (let i = 0; i < count; i++) {
          const tb = tileBase[i];
          const wv = waveGrid.sample(tb.u, tb.v);
          const disp = wv * 0.24;
          dummy.position.set(
            tb.x + tb.normal.x * disp,
            tb.y + tb.normal.y * disp,
            tb.z + tb.normal.z * disp
          );
          dummy.lookAt(
            dummy.position.x + tb.normal.x,
            dummy.position.y + tb.normal.y,
            dummy.position.z + tb.normal.z
          );
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);

          const waveMag = Math.min(1, Math.abs(wv) * 1.45 + chargeNorm * 0.16);
          tempColor.copy(baseDark).lerp(seamGlow, waveMag);
          if (waveMag > 0.65) {
            tempColor.lerp(hotWhite, (waveMag - 0.65) * 2.2);
          }
          inst.setColorAt(i, tempColor);
        }
        inst.instanceMatrix.needsUpdate = true;
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

        // Expanding kinetic discharge ring
        if (ringProgress >= 0) {
          ringProgress += dt * 2.1;
          const s = 1 + ringProgress * 8.5;
          shockRing.scale.set(s, s, 1);
          shockRing.position.z = ringProgress * 1.6;
          ringMat.opacity = Math.max(0, 1 - ringProgress);
          if (ringProgress >= 1) {
            ringProgress = -1;
            ringMat.opacity = 0;
          }
        }

        // Update gravity-dragged sparks
        for (let i = 0; i < MAX_SPARKS; i++) {
          if (spLife[i] <= 0) {
            spPos[i * 3 + 2] = -999;
            continue;
          }
          spLife[i] -= dt * 1.3;
          spVel[i].y -= 7.5 * dt;
          spPos[i * 3] += spVel[i].x * dt;
          spPos[i * 3 + 1] += spVel[i].y * dt;
          spPos[i * 3 + 2] += spVel[i].z * dt;
        }
        spGeo.attributes.position.needsUpdate = true;

        waveLight.intensity = Math.max(0, waveLight.intensity - dt * 12);
        shakeMag = Math.max(0, shakeMag - dt * 0.9);
        camera.position.set(
          (Math.random() - 0.5) * shakeMag,
          0.35 + (Math.random() - 0.5) * shakeMag,
          6.2
        );

        composer.render();
      },
      onResize(w, h) {
        camera.aspect = w / Math.max(h, 1);
        camera.updateProjectionMatrix();
        studio.setSize(w, h);
        composer.setSize(w, h);
      },
      dispose() {
        window.removeEventListener('keydown', onKeyDown);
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
      title="VIBRANIUM KINETIC WAVE ARMOR"
      readout={`CHARGE ${charge}%`}
      hint="TAP PLATE TO STRIKE · DRAG TO ORBIT"
      setup={setup}
      controls={
        <>
          <button
            type="button"
            disabled={charge < 10}
            onClick={() => {
              ctrlRef.current.dischargeReq = true;
            }}
            className="px-3.5 py-1.5 backdrop-blur-md bg-purple-950/60 border border-purple-400/60 hover:bg-purple-500/30 disabled:opacity-40 text-[10px] tracking-[0.2em] text-purple-100 cursor-pointer"
          >
            DISCHARGE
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
