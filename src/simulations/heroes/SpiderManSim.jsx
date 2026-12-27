import React, { useCallback, useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import * as THREE from 'three';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { VerletChain } from '../core/physics';
import { createBrushedSteelTextures, createSoftGlowTexture } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';

const OSM_DARK_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const FLUID_MODES = [
  { id: 'standard', label: 'STANDARD', color: 0xf8fafc },
  { id: 'taser', label: 'TASER', color: 0x38bdf8 },
  { id: 'reinforced', label: 'REINFORCED', color: 0xf43f5e },
];

const NYC_ALERTS = [
  { id: 'queensborough', label: 'QUEENSBOROUGH BRIDGE — 68 MPH', lat: 40.757, lng: -73.9546, color: '#38bdf8', status: 'WEB SWING VECTOR NOMINAL' },
  { id: 'navy-yard', label: 'BROOKLYN NAVY YARD — SALVAGE', lat: 40.7019, lng: -73.9737, color: '#f43f5e', status: 'CHITAURI TECH SIGNAL DETECTED' },
  { id: 'fidi', label: 'FINANCIAL DISTRICT — SEISMIC', lat: 40.7075, lng: -74.0113, color: '#f59e0b', status: 'GAUNTLET SHOCKWAVE 4.2 HZ' },
  { id: 'midtown', label: 'MIDTOWN — STARK DRONE SWARM', lat: 40.7549, lng: -73.984, color: '#ef4444', status: 'OPTICAL SPOOFING ACTIVE' },
];

function NycTrackerPanel({ selectedId, onSelectAlert }) {
  const mapElRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    const el = mapElRef.current;
    if (!el || mapRef.current) return undefined;
    const map = L.map(el, { center: [40.758, -73.9855], zoom: 12, minZoom: 10, maxZoom: 19 });
    mapRef.current = map;

    L.tileLayer(OSM_DARK_TILES, {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
      className: 'stark-dark-tiles',
    }).addTo(map);

    NYC_ALERTS.forEach((a) => {
      const icon = L.divIcon({
        className: 'hero-tactical-pin',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        html: `<div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;"><span class="tactical-pin-ring" style="position:absolute;inset:2px;border-radius:9999px;border:1.5px solid ${a.color};"></span><span style="width:8px;height:8px;border-radius:9999px;background:${a.color};border:1px solid #fff;"></span></div>`,
      });
      const marker = L.marker([a.lat, a.lng], { icon }).addTo(map);
      marker.bindTooltip(a.label, { direction: 'top', offset: [0, -8] });
      marker.on('click', () => {
        simAudio.playClick();
        onSelectAlert(a.id);
        map.flyTo([a.lat, a.lng], 14, { duration: 1.1 });
      });
    });

    const t = setTimeout(() => map.invalidateSize(), 160);
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);

    return () => {
      clearTimeout(t);
      ro.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, [onSelectAlert]);

  const active = NYC_ALERTS.find((a) => a.id === selectedId) || NYC_ALERTS[0];

  return (
    <div className="relative w-full h-full bg-[#07090e]">
      <div ref={mapElRef} className="w-full h-full z-10" />
      <div className="absolute bottom-14 left-3 right-3 z-20 flex flex-wrap gap-1.5">
        {NYC_ALERTS.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => {
              simAudio.playClick();
              onSelectAlert(a.id);
              mapRef.current?.flyTo([a.lat, a.lng], 14, { duration: 1.1 });
            }}
            className={`px-2.5 py-1 backdrop-blur-md border text-[9px] tracking-[0.16em] cursor-pointer ${
              selectedId === a.id
                ? 'border-rose-400 bg-rose-950/70 text-white'
                : 'border-white/15 bg-black/75 text-neutral-300 hover:border-white/40'
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 z-20 backdrop-blur-md bg-black/75 border border-white/15 px-3 py-1.5 text-[10px] tracking-[0.18em] text-rose-200">
        KAREN AI // {active.status}
      </div>
    </div>
  );
}

export function SpiderManSim() {
  const [mode, setMode] = useState('web-lab'); // 'web-lab' | 'tracker'
  const [fluidId, setFluidId] = useState('standard');
  const [cableCount, setCableCount] = useState(0);
  const [pendingAnchor, setPendingAnchor] = useState(false);
  const [selectedAlertId, setSelectedAlertId] = useState(NYC_ALERTS[0].id);

  const ctrlRef = useRef({ fluidColor: 0xf8fafc, cutReq: false });

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040507,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(45, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0, 1.5, 8.2);
    camera.lookAt(0, 0.2, 0);

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.45,
      bloomRadius: 0.35,
      bloomThreshold: 0.72,
    });

    const steelMaps = createBrushedSteelTextures(512, '#1e293b');
    const sparkTex = createSoftGlowTexture('#38bdf8', 128);

    const rim = new THREE.DirectionalLight(0x94a3b8, 1.4);
    rim.position.set(4, 8, 5);
    const cityGlow = new THREE.PointLight(0xf43f5e, 2.2, 16);
    cityGlow.position.set(0, -1, 2);
    scene.add(rim, cityGlow);

    // Minimalist dark steel skyscraper monoliths rising from obsidian shadow
    const towerMat = new THREE.MeshStandardMaterial({
      color: 0x161b24,
      metalness: 0.85,
      roughness: 0.32,
      bumpMap: steelMaps.bumpMap,
      bumpScale: 0.015,
    });

    const towers = [
      [-3.1, -0.3, -0.4, 1.4, 5.2, 1.4],
      [3.1, -0.1, -0.6, 1.5, 5.6, 1.5],
      [-0.1, -0.8, -1.8, 1.6, 4.4, 1.6],
    ].map(([x, y, z, w, h, d]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), towerMat);
      m.position.set(x, y, z);
      scene.add(m);
      return m;
    });

    const anchorMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e })
    );
    anchorMarker.visible = false;
    scene.add(anchorMarker);

    const cables = [];
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let firstPoint = null;
    let pointerDown = false;
    let prevPt = null;

    // Sparks for taser mode pluck
    const MAX_SP = 100;
    const spPos = new Float32Array(MAX_SP * 3);
    const spVel = Array.from({ length: MAX_SP }, () => new THREE.Vector3());
    const spLife = new Float32Array(MAX_SP);
    for (let i = 0; i < MAX_SP; i++) spPos[i * 3 + 2] = -999;
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    scene.add(
      new THREE.Points(
        spGeo,
        new THREE.PointsMaterial({ map: sparkTex, size: 0.18, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
      )
    );
    let spIdx = 0;

    const createCable = (a, b, colorHex) => {
      const chain = new VerletChain(18, a, b);
      // Center recoil snap impulse
      chain.pluck(0.5, new THREE.Vector3(0, -0.35, 0));
      const lineGeo = new THREE.BufferGeometry().setFromPoints(chain.pos);
      const lineMat = new THREE.LineBasicMaterial({ color: colorHex });
      const line = new THREE.Line(lineGeo, lineMat);
      scene.add(line);
      cables.push({ chain, line, lineGeo, colorHex });
      setCableCount(cables.length);
    };

    const onPointerDown = (e) => {
      pointerDown = true;
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(towers);
      if (hits.length > 0) {
        const pt = hits[0].point.clone();
        simAudio.playWebThwip();
        if (!firstPoint) {
          firstPoint = pt;
          anchorMarker.position.copy(pt);
          anchorMarker.visible = true;
          setPendingAnchor(true);
        } else {
          createCable(firstPoint, pt, ctrlRef.current.fluidColor);
          firstPoint = null;
          anchorMarker.visible = false;
          setPendingAnchor(false);
        }
      }
    };

    const onPointerMove = (e) => {
      if (!pointerDown || cables.length === 0) return;
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const hitPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0.5);
      const curPt = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(hitPlane, curPt)) {
        if (prevPt && curPt.distanceTo(prevPt) > 0.05) {
          const imp = curPt.clone().sub(prevPt).multiplyScalar(0.35);
          cables.forEach((cb) => {
            for (let i = 1; i < cb.chain.count - 1; i++) {
              if (cb.chain.pos[i].distanceTo(curPt) < 0.75) {
                cb.chain.pluck(i / (cb.chain.count - 1), imp);
                if (cb.colorHex === 0x38bdf8) {
                  const k = spIdx % MAX_SP;
                  spIdx++;
                  spPos[k * 3] = curPt.x;
                  spPos[k * 3 + 1] = curPt.y;
                  spPos[k * 3 + 2] = curPt.z;
                  spVel[k].set((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 2);
                  spLife[k] = 0.45;
                }
              }
            }
          });
        }
        prevPt = curPt.clone();
      }
    };

    const onPointerUp = () => {
      pointerDown = false;
      prevPt = null;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    return {
      onFrame(dt, elapsed) {
        if (ctrlRef.current.cutReq) {
          ctrlRef.current.cutReq = false;
          cables.forEach((cb) => {
            scene.remove(cb.line);
            cb.lineGeo.dispose();
            cb.line.material.dispose();
          });
          cables.length = 0;
          firstPoint = null;
          anchorMarker.visible = false;
          setPendingAnchor(false);
          setCableCount(0);
        }

        const breeze = Math.sin(elapsed * 1.4) * 0.14;
        cables.forEach((cb) => {
          cb.chain.step(dt, -3.2, breeze);
          cb.lineGeo.setFromPoints(cb.chain.pos);
        });

        for (let i = 0; i < MAX_SP; i++) {
          if (spLife[i] <= 0) {
            spPos[i * 3 + 2] = -999;
            continue;
          }
          spLife[i] -= dt * 1.8;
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
      title={mode === 'web-lab' ? '3D VERLET WEB LAB' : 'KAREN AI // NYC TRACKER'}
      readout={mode === 'web-lab' ? `CABLES ${cableCount}${pendingAnchor ? ' · SELECT B' : ''}` : 'QUEENS / MANHATTAN'}
      hint={
        mode === 'web-lab'
          ? 'CLICK TOWER A THEN B TO SNAP WEB · DRAG ACROSS TO PLUCK'
          : undefined
      }
      hideBottomHud={mode === 'tracker'}
      topRightExtra={
        <div className="flex backdrop-blur-md bg-black/65 border border-white/15">
          {[
            { id: 'web-lab', label: 'WEB LAB' },
            { id: 'tracker', label: 'NYC TRACKER' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                simAudio.playClick();
                setMode(t.id);
              }}
              className={`px-2.5 py-1 text-[9px] tracking-[0.18em] cursor-pointer ${
                mode === t.id ? 'bg-white text-black font-bold' : 'text-neutral-300 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      }
      customStage={
        mode === 'tracker' ? (
          <NycTrackerPanel selectedId={selectedAlertId} onSelectAlert={setSelectedAlertId} />
        ) : null
      }
      setup={mode === 'web-lab' ? setup : null}
      controls={
        mode === 'web-lab' ? (
          <div className="flex flex-wrap gap-1.5">
            {FLUID_MODES.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  simAudio.playClick();
                  setFluidId(f.id);
                  ctrlRef.current.fluidColor = f.color;
                }}
                className={`px-2 py-1.5 backdrop-blur-md border text-[9px] tracking-[0.16em] cursor-pointer ${
                  fluidId === f.id
                    ? 'border-rose-400 bg-rose-500/25 text-white'
                    : 'border-white/15 bg-black/65 text-neutral-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                simAudio.playClick();
                ctrlRef.current.cutReq = true;
              }}
              className="px-2.5 py-1.5 backdrop-blur-md bg-black/65 border border-white/20 hover:border-white/55 text-[9px] tracking-[0.18em] text-neutral-200 cursor-pointer"
            >
              CUT ALL
            </button>
          </div>
        ) : null
      }
    />
  );
}
