import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { soundEngine } from '../utils/soundEngine';

const MATERIAL_BY_HERO = {
  'black-panther': 'Woven Wakandan Vibranium Nanites',
  'iron-man': 'Gold-Titanium Nanotech Alloy // RT Core',
  thor: 'Dwarven Uru Metal // Bifrost Conduit',
  'captain-america': 'Proto-Adamantium Vibranium Composite',
  'spider-man': 'Stark Iron-Spider Gold-Titanium Matrix',
  'doctor-strange': 'Sanctum Brass // Astral Eldritch Lattice',
  'scarlet-witch': 'Chthonian Chaos-Magic Energy Construct',
  hulk: 'Gamma-Reinforced Unstable Polymer',
  'black-widow': 'Electro-Capacitive Titanium-Carbon Weave',
  'ant-man': 'Pym-Particle Atomic Regulator Chassis',
  'captain-marvel': 'Kree Starforce Photon-Absorbing Alloy',
  'star-lord': 'Ravager Nano-Helmet // Celestial Plasma Core',
  hawkeye: 'Carbon-Composite Recurve & Folded Steel',
  'shang-chi': 'Unknown Cosmic Ten-Ring Alloy // Dragon Scale',
  loki: 'Asgardian Uru // TVA Temporal Circuitry',
  vision: 'Vibranium-Organic Synthezoid // Mind Stone',
  'winter-soldier': 'Wakandan Black-Gold Vibranium Cybernetics',
  'sam-wilson': 'Wakandan Aerodynamic Vibranium Wing Foil',
  daredevil: 'Ballistic Carbon-Weave // Acoustic Titanium',
  'moon-knight': 'Khonshu Ceremonial Lunar Weave',
  wolverine: 'Pure Indestructible Adamantium',
  deadpool: 'Twin Adamantium Blades // .50 AE Frame',
};

function createHoloMaterial(colorHex, accentHex, isWireframe) {
  return new THREE.MeshPhongMaterial({
    color: new THREE.Color(colorHex),
    emissive: new THREE.Color(colorHex),
    emissiveIntensity: isWireframe ? 0.85 : 0.45,
    specular: new THREE.Color(accentHex),
    shininess: 90,
    transparent: true,
    opacity: isWireframe ? 0.92 : 0.42,
    wireframe: isWireframe,
    side: THREE.DoubleSide,
  });
}

function addPart(group, geometry, material, { pos = [0, 0, 0], rot = [0, 0, 0], explode = [0, 0, 0], label = '', spec = '' }) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  mesh.userData = {
    basePos: new THREE.Vector3(pos[0], pos[1], pos[2]),
    explodeVec: new THREE.Vector3(explode[0], explode[1], explode[2]),
    label,
    spec,
  };
  group.add(mesh);

  // Add subtle glowing wireframe edge overlay in solid mode
  const edges = new THREE.EdgesGeometry(geometry, 24);
  const line = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({
      color: material.specular,
      transparent: true,
      opacity: 0.48,
    })
  );
  mesh.add(line);
  return mesh;
}

function buildHeroHologram(hero, mode, primaryHex, accentHex, isWireframe) {
  const group = new THREE.Group();
  const matPrimary = createHoloMaterial(primaryHex, accentHex, isWireframe);
  const matAccent = createHoloMaterial(accentHex, '#ffffff', isWireframe);
  const matSecondary = createHoloMaterial(hero.theme.secondary || accentHex, '#ffffff', isWireframe);

  const id = hero.id;
  const gearName = mode === 'suit' ? hero.gear[0]?.name || `${hero.alias} Suit` : hero.gear[1]?.name || hero.gear[0]?.name || 'Signature Weapon';

  if (mode === 'weapon') {
    if (id === 'captain-america' || id === 'sam-wilson') {
      addPart(group, new THREE.CylinderGeometry(1.15, 1.15, 0.08, 48), matPrimary, {
        pos: [0, 0.2, 0],
        rot: [Math.PI / 2, 0, 0],
        explode: [0, 0, -0.5],
        label: 'VIBRANIUM RIM',
        spec: '100% Kinetic Impact Attenuation',
      });
      addPart(group, new THREE.TorusGeometry(0.86, 0.06, 16, 48), matSecondary, {
        pos: [0, 0.2, 0.06],
        explode: [0, 0, 0.35],
        label: 'DEFLECTOR RING',
        spec: 'Ricochet Vector Stability: 99.8%',
      });
      addPart(group, new THREE.OctahedronGeometry(0.32, 0), matAccent, {
        pos: [0, 0.2, 0.1],
        explode: [0, 0, 0.85],
        label: 'STAR CORE',
        spec: 'Proto-Adamantium Alloy Hub',
      });
      addPart(group, new THREE.BoxGeometry(0.8, 0.14, 0.12), matSecondary, {
        pos: [0, 0.2, -0.18],
        explode: [0, 0, -0.95],
        label: 'MAGNETIC HARNESS',
        spec: 'Instant Gauntlet Recall Tether',
      });
    } else if (id === 'thor') {
      addPart(group, new THREE.CylinderGeometry(0.065, 0.085, 2.35, 16), matSecondary, {
        pos: [0, 0.1, 0],
        rot: [0, 0, 0.18],
        explode: [0, -0.5, 0],
        label: 'GROOT HAFT',
        spec: 'Living Flora-Fused Shaft',
      });
      addPart(group, new THREE.BoxGeometry(0.72, 0.56, 0.32), matPrimary, {
        pos: [0.16, 0.95, 0],
        rot: [0, 0, 0.18],
        explode: [0.65, 0.45, 0],
        label: 'URU AXE BLADE',
        spec: 'Nidavellir Neutron-Star Forged',
      });
      addPart(group, new THREE.CylinderGeometry(0.24, 0.24, 0.42, 8), matAccent, {
        pos: [-0.3, 1.02, 0],
        rot: [0, 0, Math.PI / 2 + 0.18],
        explode: [-0.65, 0.45, 0],
        label: 'HAMMER POLL',
        spec: 'Odinforce Concussive Striker',
      });
      addPart(group, new THREE.TorusGeometry(0.75, 0.025, 12, 48), matAccent, {
        pos: [0, 0.95, 0],
        rot: [Math.PI / 3, 0.4, 0],
        explode: [0, 0.8, 0.4],
        label: 'BIFROST CONDUIT',
        spec: 'Inter-Realm Portal Summoner',
      });
    } else if (id === 'doctor-strange') {
      addPart(group, new THREE.TorusGeometry(1.05, 0.035, 16, 64), matPrimary, {
        pos: [0, 0.2, 0],
        explode: [0, 0, 0.5],
        label: 'OUTER MANDALA',
        spec: 'Eldritch Dimensional Seal',
      });
      addPart(group, new THREE.BoxGeometry(1.42, 1.42, 0.04), matSecondary, {
        pos: [0, 0.2, 0],
        rot: [0, 0, Math.PI / 4],
        explode: [0.55, 0.35, -0.3],
        label: 'ASTRAL SQUARE',
        spec: 'Mirror Dimension Anchor',
      });
      addPart(group, new THREE.OctahedronGeometry(0.32, 1), matAccent, {
        pos: [0, 0.2, 0.08],
        explode: [0, 0, 0.95],
        label: 'EYE OF AGAMOTTO',
        spec: 'Temporal Singularity Core',
      });
      addPart(group, new THREE.TorusGeometry(0.55, 0.025, 12, 48), matAccent, {
        pos: [0, 0.2, -0.08],
        explode: [-0.55, -0.35, -0.6],
        label: 'SLING RING',
        spec: 'Multiversal Gateway Focus',
      });
    } else if (id === 'shang-chi') {
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        addPart(group, new THREE.TorusGeometry(0.28, 0.05, 12, 32), i % 2 === 0 ? matPrimary : matAccent, {
          pos: [Math.cos(ang) * 0.95, 0.2 + Math.sin(ang) * 0.45, Math.sin(ang) * 0.65],
          rot: [ang, ang * 0.5, 0],
          explode: [Math.cos(ang) * 0.8, Math.sin(ang) * 0.6, Math.sin(ang) * 0.7],
          label: i === 0 ? 'TEN RINGS ARRAY' : i === 3 ? 'KINETIC ORBIT' : i === 6 ? 'DRAGON RESONANCE' : '',
          spec: i === 0 ? 'Cosmic Longevity & Blast Conduit' : i === 3 ? 'Telekinetic Range: 120m' : 'Ta Lo Mystic Frequency',
        });
      }
    } else if (id === 'wolverine' || id === 'black-panther' || id === 'deadpool') {
      [-0.26, 0, 0.26].forEach((offset, idx) => {
        addPart(group, new THREE.ConeGeometry(0.055, 1.85, 6), idx === 1 ? matAccent : matPrimary, {
          pos: [offset, 0.35, 0],
          rot: [0.18, 0, 0],
          explode: [offset * 1.9, 0.55, 0.4],
          label: idx === 0 ? 'OUTER BLADE' : idx === 1 ? 'PRIMARY EDGE' : 'INNER BLADE',
          spec: id === 'black-panther' ? 'Anti-Metal Vibranium Talon' : 'Pure Indestructible Adamantium',
        });
      });
      addPart(group, new THREE.BoxGeometry(0.85, 0.36, 0.48), matSecondary, {
        pos: [0, -0.55, 0.06],
        explode: [0, -0.7, -0.35],
        label: 'GAUNTLET HOUSING',
        spec: 'Sub-Dermal Actuator Mount',
      });
    } else {
      // High-tech Reactor / Blaster / Mystic Artifact Core Assembly
      addPart(group, new THREE.TorusGeometry(0.88, 0.08, 16, 48), matPrimary, {
        pos: [0, 0.2, 0],
        explode: [0, 0, 0.55],
        label: 'PRIMARY EMITTER',
        spec: `${gearName} Output Ring`,
      });
      addPart(group, new THREE.IcosahedronGeometry(0.42, 1), matAccent, {
        pos: [0, 0.2, 0],
        explode: [0, 0.65, 0],
        label: 'ENERGY CORE',
        spec: 'Zero-Point Containment Node',
      });
      addPart(group, new THREE.TorusGeometry(0.55, 0.04, 12, 36), matSecondary, {
        pos: [0, 0.2, 0],
        rot: [Math.PI / 2, 0, 0],
        explode: [0.6, -0.4, 0],
        label: 'STABILIZER COIL',
        spec: 'Harmonic Field Regulator',
      });
      addPart(group, new THREE.CylinderGeometry(0.28, 0.38, 0.7, 12), matPrimary, {
        pos: [0, -0.45, 0],
        explode: [0, -0.75, 0],
        label: 'POWER CHASSIS',
        spec: 'Thermal Dissipation Base',
      });
    }
  } else {
    // SUIT / HELMET / UNIFORM HOLOGRAPHIC ASSEMBLY
    addPart(group, new THREE.DodecahedronGeometry(0.68, 1), matPrimary, {
      pos: [0, 0.45, 0],
      explode: [0, 0.75, 0],
      label: 'CRANIAL SHELL',
      spec: `${MATERIAL_BY_HERO[id] || 'Stark Tactical Alloy'}`,
    });
    addPart(group, new THREE.BoxGeometry(0.76, 0.22, 0.52), matAccent, {
      pos: [0, 0.52, 0.44],
      explode: [0, 0.25, 0.9],
      label: 'OPTIC VISOR / HUD',
      spec: 'Biometric Target Tracking Array',
    });
    addPart(group, new THREE.CylinderGeometry(0.54, 0.78, 0.85, 8), matSecondary, {
      pos: [0, -0.35, 0],
      explode: [0, -0.65, 0],
      label: 'TORSO CHASSIS',
      spec: 'Reinforced Kinetic Armor Plate',
    });
    addPart(group, new THREE.TorusGeometry(0.32, 0.055, 14, 32), matAccent, {
      pos: [0, -0.25, 0.58],
      explode: [0, -0.1, 1.05],
      label: 'CHEST CORE NODE',
      spec: 'Primary Suit Power Conduit',
    });
    addPart(group, new THREE.BoxGeometry(0.32, 0.58, 0.44), matPrimary, {
      pos: [-0.82, -0.15, 0],
      rot: [0, 0, 0.22],
      explode: [-0.9, 0.15, 0],
      label: 'LEFT PAULDRON',
      spec: 'Articulated Shoulder Guard',
    });
    addPart(group, new THREE.BoxGeometry(0.32, 0.58, 0.44), matPrimary, {
      pos: [0.82, -0.15, 0],
      rot: [0, 0, -0.22],
      explode: [0.9, 0.15, 0],
      label: 'RIGHT PAULDRON',
      spec: 'Articulated Shoulder Guard',
    });
  }

  return group;
}

export function HologramInspector({ hero }) {
  const mountRef = useRef(null);
  const [inspectMode, setInspectMode] = useState('suit'); // 'suit' | 'weapon'
  const [isExploded, setIsExploded] = useState(false);
  const [isWireframe, setIsWireframe] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [activePin, setActivePin] = useState(null);
  const [projectedPins, setProjectedPins] = useState([]);

  const stateRef = useRef({ isExploded: false, isWireframe: false, isScanning: false });
  useEffect(() => {
    stateRef.current = { isExploded, isWireframe, isScanning };
  }, [isExploded, isWireframe, isScanning]);

  const primary = hero.theme.primary;
  const accent = hero.theme.accent;
  const materialLabel = useMemo(
    () => MATERIAL_BY_HERO[hero.id] || 'Stark Industries Nanotech Composite',
    [hero.id]
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.1, 4.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 7.2;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.25;

    // Lighting
    scene.add(new THREE.AmbientLight('#ffffff', 0.65));
    const keyLight = new THREE.DirectionalLight(primary, 2.4);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(accent, 2.2, 12);
    rimLight.position.set(-3, 2, -2);
    scene.add(rimLight);

    // Stark Projector Base Pedestal & Concentric Telemetry Rings
    const baseGroup = new THREE.Group();
    baseGroup.position.y = -1.35;

    const baseDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.65, 1.85, 0.14, 48),
      new THREE.MeshBasicMaterial({
        color: primary,
        transparent: true,
        opacity: 0.18,
        wireframe: true,
      })
    );
    baseGroup.add(baseDisc);

    const ring1 = new THREE.Mesh(
      new THREE.RingGeometry(1.2, 1.26, 64),
      new THREE.MeshBasicMaterial({ color: primary, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    ring1.rotation.x = -Math.PI / 2;
    ring1.position.y = 0.08;
    baseGroup.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.RingGeometry(1.52, 1.56, 64),
      new THREE.MeshBasicMaterial({ color: accent, side: THREE.DoubleSide, transparent: true, opacity: 0.5 })
    );
    ring2.rotation.x = -Math.PI / 2;
    ring2.position.y = 0.08;
    baseGroup.add(ring2);

    // Volumetric Light Cone
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 1.25, 2.8, 36, 1, true),
      new THREE.MeshBasicMaterial({
        color: primary,
        transparent: true,
        opacity: 0.06,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    cone.position.y = 1.45;
    baseGroup.add(cone);
    scene.add(baseGroup);

    // Hero Hologram Model
    const holoModel = buildHeroHologram(hero, inspectMode, primary, accent, isWireframe);
    scene.add(holoModel);

    // X-Ray Laser Scan Plane
    const scanPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scanPlane.rotation.x = Math.PI / 2;
    scene.add(scanPlane);

    // Orbiting Volumetric Dust Particles
    const dustCount = 90;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 3.8;
      dustPos[i * 3 + 1] = -1.2 + Math.random() * 2.8;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 3.8;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustPts = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        color: accent,
        size: 0.045,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(dustPts);

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 420;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let animId;
    let lastPinSync = 0;
    const tempVec = new THREE.Vector3();

    const animate = (now) => {
      const { isExploded: exp, isScanning: scan } = stateRef.current;

      // Gentle float & pedestal spin
      holoModel.position.y = Math.sin(now * 0.002) * 0.08;
      ring1.rotation.z = now * 0.0008;
      ring2.rotation.z = -now * 0.0005;
      dustPts.rotation.y = now * 0.0003;

      // Explode View smooth 3D interpolation
      holoModel.children.forEach((mesh) => {
        if (!mesh.userData?.basePos) return;
        const target = exp
          ? mesh.userData.basePos.clone().add(mesh.userData.explodeVec)
          : mesh.userData.basePos;
        mesh.position.lerp(target, 0.1);
      });

      // X-Ray Laser Sweep
      if (scan) {
        scanPlane.material.opacity = 0.34;
        scanPlane.position.y = Math.sin(now * 0.004) * 1.35;
      } else {
        scanPlane.material.opacity = THREE.MathUtils.lerp(scanPlane.material.opacity, 0, 0.15);
      }

      controls.update();
      renderer.render(scene, camera);

      // Project 3D callout pin coordinates to 2D overlay at ~20fps
      if (now - lastPinSync > 48) {
        lastPinSync = now;
        const w = container.clientWidth || 720;
        const h = container.clientHeight || 420;
        const pins = [];
        holoModel.children.forEach((mesh, idx) => {
          if (!mesh.userData?.label) return;
          mesh.getWorldPosition(tempVec);
          tempVec.project(camera);
          if (tempVec.z < 1) {
            const x = (tempVec.x * 0.5 + 0.5) * w;
            const y = (-tempVec.y * 0.5 + 0.5) * h;
            if (x > 24 && x < w - 24 && y > 24 && y < h - 24) {
              pins.push({
                id: `${idx}-${mesh.userData.label}`,
                label: mesh.userData.label,
                spec: mesh.userData.spec,
                x,
                y,
              });
            }
          }
        });
        setProjectedPins(pins.slice(0, 4));
      }

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      renderer.dispose();
    };
  }, [hero, inspectMode, isWireframe, primary, accent]);

  const handleToggleScan = () => {
    soundEngine.playClick();
    setIsScanning((prev) => !prev);
  };

  return (
    <section
      className="rounded-3xl hud-glass border p-5 sm:p-8 mt-6 overflow-hidden relative"
      style={{
        borderColor: `${primary}44`,
        boxShadow: `0 20px 55px -20px ${hero.theme.glow}`,
      }}
    >
      {/* Header + Suit/Weapon Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <p className="font-mono-hud text-[11px] tracking-[0.28em] text-slate-400 uppercase">
            TONY STARK WORKSHOP // INTERACTIVE 3D LAB
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5 flex items-center gap-2.5">
            <span
              className="w-2.5 h-2.5 rounded-full animate-pulse"
              style={{ backgroundColor: primary }}
            />
            STARK HOLOGRAPHIC PROJECTION LAB
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setInspectMode('suit');
              setActivePin(null);
            }}
            className={`px-3.5 py-2 rounded-xl border font-mono-hud text-xs tracking-wider uppercase cursor-pointer transition-all ${
              inspectMode === 'suit'
                ? 'text-slate-950 font-bold'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
            style={
              inspectMode === 'suit'
                ? { backgroundColor: primary, borderColor: primary }
                : undefined
            }
          >
            SUIT / UNIFORM
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setInspectMode('weapon');
              setActivePin(null);
            }}
            className={`px-3.5 py-2 rounded-xl border font-mono-hud text-xs tracking-wider uppercase cursor-pointer transition-all ${
              inspectMode === 'weapon'
                ? 'text-slate-950 font-bold'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
            style={
              inspectMode === 'weapon'
                ? { backgroundColor: primary, borderColor: primary }
                : undefined
            }
          >
            SIGNATURE WEAPON
          </button>
        </div>
      </div>

      {/* 3D WebGL Hologram Viewport */}
      <div className="relative h-[380px] sm:h-[440px] w-full rounded-2xl border border-white/10 bg-[#02050c] overflow-hidden">
        {/* Radial Projector Floor Glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 50% 82%, ${primary}2e 0%, transparent 62%)`,
          }}
        />

        {/* Three.js Canvas Mount */}
        <div
          ref={mountRef}
          className="w-full h-full cursor-grab active:cursor-grabbing"
        />

        {/* Floating Clickable 3D Callout Pins */}
        <div className="absolute inset-0 pointer-events-none">
          {projectedPins.map((pin) => {
            const selected = activePin?.label === pin.label;
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => {
                  soundEngine.playHover(840);
                  setActivePin(selected ? null : pin);
                }}
                style={{ left: `${pin.x}px`, top: `${pin.y}px` }}
                className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 group flex items-center gap-1.5 cursor-pointer"
              >
                <span
                  className="w-3 h-3 rounded-full border-2 border-white shadow-[0_0_12px_currentColor] transition-transform group-hover:scale-125"
                  style={{ backgroundColor: primary, color: primary }}
                />
                <span
                  className={`px-2 py-0.5 rounded bg-black/80 border font-mono-hud text-[9px] tracking-widest uppercase backdrop-blur-md whitespace-nowrap transition-colors ${
                    selected ? 'text-white' : 'text-slate-300 group-hover:text-white'
                  }`}
                  style={{ borderColor: selected ? primary : 'rgba(255,255,255,0.2)' }}
                >
                  {pin.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Top-Left Drag/Zoom Hint + Active Material Telemetry */}
        <div className="absolute top-3.5 left-4 pointer-events-none space-y-1">
          <div className="font-mono-hud text-[10px] tracking-[0.22em] text-slate-400">
            DRAG TO ROTATE 360° // SCROLL TO ZOOM
          </div>
          {isScanning && (
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-sky-500/20 border border-sky-400/50 font-mono-hud text-[10px] text-sky-200 animate-pulse">
              X-RAY SCAN ACTIVE // {materialLabel.toUpperCase()}
            </div>
          )}
        </div>

        {/* Selected Callout Telemetry Card */}
        {activePin && (
          <div
            className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-80 rounded-xl border bg-black/85 backdrop-blur-md p-3.5"
            style={{ borderColor: primary }}
          >
            <div className="flex items-center justify-between mb-1">
              <span
                className="font-mono-hud text-[10px] tracking-widest uppercase font-bold"
                style={{ color: accent }}
              >
                COMPONENT TELEMETRY // {activePin.label}
              </span>
              <button
                type="button"
                onClick={() => setActivePin(null)}
                className="font-mono-hud text-[10px] text-slate-400 hover:text-white cursor-pointer"
              >
                [X]
              </button>
            </div>
            <p className="text-xs text-slate-200">{activePin.spec}</p>
          </div>
        )}
      </div>

      {/* Tony Stark Workshop Control Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setIsExploded((v) => !v);
            }}
            className={`px-4 py-2 rounded-xl border font-mono-hud text-xs tracking-widest uppercase cursor-pointer transition-all ${
              isExploded
                ? 'bg-sky-500/25 border-sky-400 text-sky-100'
                : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
            }`}
          >
            [ {isExploded ? 'ASSEMBLE PARTS' : 'EXPLODE VIEW'} ]
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setIsWireframe((v) => !v);
            }}
            className={`px-4 py-2 rounded-xl border font-mono-hud text-xs tracking-widest uppercase cursor-pointer transition-all ${
              isWireframe
                ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
            }`}
          >
            [ {isWireframe ? 'SOLID HOLO' : 'WIREFRAME'} ]
          </button>

          <button
            type="button"
            onClick={handleToggleScan}
            className={`px-4 py-2 rounded-xl border font-mono-hud text-xs tracking-widest uppercase cursor-pointer transition-all ${
              isScanning
                ? 'bg-cyan-500/25 border-cyan-300 text-cyan-100 shadow-[0_0_20px_rgba(34,211,238,0.4)]'
                : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
            }`}
          >
            [ X-RAY SCAN ]
          </button>
        </div>

        <div className="font-mono-hud text-[11px] text-slate-400">
          ALLOY: <span style={{ color: accent }}>{materialLabel}</span>
        </div>
      </div>
    </section>
  );
}
