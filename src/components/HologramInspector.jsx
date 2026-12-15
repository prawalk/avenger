import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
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

function getCallouts(hero, projectionType, gearItem) {
  const alloy = MATERIAL_BY_HERO[hero.id] || 'Stark Adaptive Composite';
  if (projectionType === 'suit') {
    return [
      {
        id: 'chassis',
        side: 'left-top',
        anchor: { x: 34, y: 28 },
        title: 'CRANIAL / OPTIC MATRIX',
        metric: 'MK-IX HUD LOCK',
        detail: `${hero.alias} tactical visor & neural link calibration at 99.8% coherence.`,
      },
      {
        id: 'armor',
        side: 'left-bottom',
        anchor: { x: 38, y: 66 },
        title: 'CHASSIS ALLOY',
        metric: alloy.split('//')[0].trim().slice(0, 24).toUpperCase(),
        detail: `Structural lattice verified: ${alloy}. Zero micro-fractures under Mach stress.`,
      },
      {
        id: 'core',
        side: 'right-top',
        anchor: { x: 56, y: 38 },
        title: 'ENERGY CONDUIT',
        metric: `OUTPUT ${hero.stats.energy}%`,
        detail: `Sub-surface power distribution routing kinetic & directed energy across suit nodes.`,
      },
      {
        id: 'telemetry',
        side: 'right-bottom',
        anchor: { x: 64, y: 70 },
        title: 'COMBAT TELEMETRY',
        metric: `${hero.threatLevel}`,
        detail: `Field survivability rating ${hero.stats.combat}/100 with active inertial dampening.`,
      },
    ];
  }

  return [
    {
      id: 'emitter',
      side: 'left-top',
      anchor: { x: 36, y: 30 },
      title: 'PRIMARY EMITTER',
      metric: gearItem?.type?.toUpperCase() || 'WEAPON MODULE',
      detail: gearItem?.description || `${hero.alias} offensive focal array at peak discharge.`,
    },
    {
      id: 'lattice',
      side: 'left-bottom',
      anchor: { x: 40, y: 66 },
      title: 'MOLECULAR MATRIX',
      metric: alloy.split('//')[0].trim().slice(0, 24).toUpperCase(),
      detail: `Reinforced molecular core forged from ${alloy} for sustained combat output.`,
    },
    {
      id: 'harmonic',
      side: 'right-top',
      anchor: { x: 60, y: 34 },
      title: 'KINETIC VECTOR',
      metric: `STR ${hero.stats.strength} // CMB ${hero.stats.combat}`,
      detail: `Stabilized recoil & trajectory guidance calibrated for ${hero.alias}'s strike profile.`,
    },
    {
      id: 'signature',
      side: 'right-bottom',
      anchor: { x: 64, y: 68 },
      title: 'OUTPUT SIGNATURE',
      metric: `ENERGY ${hero.stats.energy}%`,
      detail: `Harmonic signature locked to ${hero.code} combat frequency with zero drift.`,
    },
  ];
}

// Sobel edge-detection blueprint canvas for STARK BLUEPRINT mode
function BlueprintEdgeCanvas({ imageSrc, primaryColor }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas || !imageSrc) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled || !canvasRef.current) return;
      const w = 480;
      const h = 270;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Cover-crop draw to match aspect-video center framing
      const scale = Math.max(w / img.width, h / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = (w - dw) / 2;
      const dy = (h - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);

      try {
        const src = ctx.getImageData(0, 0, w, h);
        const d = src.data;
        const gray = new Float32Array(w * h);
        for (let i = 0; i < w * h; i++) {
          const idx = i * 4;
          gray[i] = 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
        }

        const out = ctx.createImageData(w, h);
        const od = out.data;

        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const p = y * w + x;
            const gx =
              -gray[p - w - 1] +
              gray[p - w + 1] -
              2 * gray[p - 1] +
              2 * gray[p + 1] -
              gray[p + w - 1] +
              gray[p + w + 1];
            const gy =
              -gray[p - w - 1] -
              2 * gray[p - w] -
              gray[p - w + 1] +
              gray[p + w - 1] +
              2 * gray[p + w] +
              gray[p + w + 1];
            const mag = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 1.15);
            const oidx = p * 4;
            const lum = gray[p];
            if (mag > 42) {
              od[oidx] = 110;
              od[oidx + 1] = Math.min(255, 195 + mag * 0.24);
              od[oidx + 2] = 255;
              od[oidx + 3] = Math.min(255, Math.round(mag * 1.2));
            } else {
              // Deep CAD blueprint tint
              od[oidx] = 6;
              od[oidx + 1] = Math.round(18 + lum * 0.16);
              od[oidx + 2] = Math.round(42 + lum * 0.28);
              od[oidx + 3] = 215;
            }
          }
        }
        ctx.putImageData(out, 0, 0);
      } catch {
        // Ignore CORS canvas taint errors gracefully
      }
    };
    img.src = imageSrc;

    return () => {
      cancelled = true;
    };
  }, [imageSrc, primaryColor]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full object-cover pointer-events-none mix-blend-screen opacity-95"
    />
  );
}

// Rising volumetric projector rays beneath the floating hologram plane
function ProjectorBeamsCanvas({ primaryColor }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const particles = Array.from({ length: 38 }, () => ({
      x: 0.16 + Math.random() * 0.68,
      y: Math.random(),
      speed: 0.002 + Math.random() * 0.004,
      size: 1 + Math.random() * 2,
      alpha: 0.2 + Math.random() * 0.6,
    }));

    const render = () => {
      const w = canvas.clientWidth || 640;
      const h = canvas.clientHeight || 420;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);

      // Rising volumetric trapezoid cone from emitter base at bottom
      const grad = ctx.createLinearGradient(0, h, 0, h * 0.15);
      grad.addColorStop(0, `${primaryColor}55`);
      grad.addColorStop(0.45, `${primaryColor}18`);
      grad.addColorStop(1, 'transparent');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(w * 0.34, h);
      ctx.lineTo(w * 0.66, h);
      ctx.lineTo(w * 0.9, h * 0.16);
      ctx.lineTo(w * 0.1, h * 0.16);
      ctx.closePath();
      ctx.fill();

      // Floating holographic motes rising upward
      particles.forEach((p) => {
        p.y -= p.speed;
        if (p.y < 0.12) {
          p.y = 0.98;
          p.x = 0.2 + Math.random() * 0.6;
        }
        const px = p.x * w;
        const py = p.y * h;
        ctx.fillStyle = primaryColor;
        ctx.globalAlpha = p.alpha * (p.y > 0.2 ? 0.75 : (p.y - 0.12) * 8);
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [primaryColor]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}

export function HologramInspector({ hero }) {
  const [projectionType, setProjectionType] = useState('suit'); // 'suit' | 'weapon'
  const [weaponIndex, setWeaponIndex] = useState(0);
  const [visualMode, setVisualMode] = useState('hologram'); // 'hologram' | 'xray' | 'blueprint'
  const [activeCalloutId, setActiveCalloutId] = useState('chassis');
  const [rot, setRot] = useState({ x: 5, y: -7 });
  const [zoom, setZoom] = useState(1);
  const [fallbackLevel, setFallbackLevel] = useState(0);

  const stageRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, baseX: 5, baseY: -7 });

  const { primary, secondary, accent, glow } = hero.theme;
  const gearList = hero.gear || [];
  const safeWeaponIdx = gearList.length ? weaponIndex % gearList.length : 0;
  const activeGear = gearList[safeWeaponIdx] || gearList[0];

  const primarySuitPath = `/images/suits/${hero.id}-suit.jpg?v=1`;
  const primaryWeaponPath = activeGear?.image || hero.portraitUrl;

  const currentImgSrc = useMemo(() => {
    if (projectionType === 'suit') {
      if (fallbackLevel === 0) return primarySuitPath;
      if (fallbackLevel === 1 && hero.gallery?.[0]) return hero.gallery[0];
      return hero.portraitUrl;
    }
    if (fallbackLevel === 0) return primaryWeaponPath;
    if (fallbackLevel === 1 && hero.gallery?.[1]) return hero.gallery[1];
    return hero.portraitUrl;
  }, [projectionType, fallbackLevel, primarySuitPath, primaryWeaponPath, hero]);

  const callouts = useMemo(
    () => getCallouts(hero, projectionType, activeGear),
    [hero, projectionType, activeGear]
  );

  const selectedCallout =
    callouts.find((c) => c.id === activeCalloutId) || callouts[0];

  const leftCallouts = callouts.filter((c) => c.side.startsWith('left'));
  const rightCallouts = callouts.filter((c) => c.side.startsWith('right'));

  // Interactive 3D drag-to-orbit + subtle mouse tilt
  const handlePointerDown = (e) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseX: rot.x,
      baseY: rot.y,
    };
  };

  const handlePointerMove = (e) => {
    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setRot({
        x: Math.max(-22, Math.min(22, dragRef.current.baseX - dy * 0.14)),
        y: Math.max(-34, Math.min(34, dragRef.current.baseY + dx * 0.18)),
      });
      return;
    }

    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setRot({
      x: Number((-ny * 14).toFixed(2)),
      y: Number((nx * 18).toFixed(2)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handlePointerLeave = () => {
    dragRef.current.active = false;
    setRot({ x: 5, y: -7 });
  };

  // Visual shader filters for the 3 authentic projection modes
  const imageFilterStyle = useMemo(() => {
    if (visualMode === 'xray') {
      return {
        filter: 'invert(0.92) hue-rotate(175deg) contrast(1.55) saturate(1.9) brightness(1.04)',
      };
    }
    if (visualMode === 'blueprint') {
      return {
        filter: 'grayscale(1) contrast(1.65) brightness(0.65)',
      };
    }
    return {
      filter: 'contrast(1.08) saturate(1.14) brightness(1.03)',
    };
  }, [visualMode]);

  const alloySpec = MATERIAL_BY_HERO[hero.id] || 'Stark Adaptive Composite';

  return (
    <section
      className="rounded-3xl hud-glass border overflow-hidden mt-6"
      style={{
        borderColor: `${primary}44`,
        boxShadow: `0 25px 75px -25px ${glow}`,
      }}
    >
      {/* Top Workshop Bar */}
      <div className="px-5 sm:px-7 py-4 border-b border-white/10 bg-black/55 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono-hud text-[11px] tracking-[0.28em] text-sky-300 uppercase">
            STARK INDUSTRIES // PHOTOREALISTIC HOLOGRAM LAB
          </p>
          <h2 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5 flex items-center gap-2.5">
            <span
              className="w-2.5 h-2.5 rounded-full animate-pulse"
              style={{ backgroundColor: primary, boxShadow: `0 0 12px ${primary}` }}
            />
            SUIT &amp; WEAPON PROJECTION STAGE
          </h2>
        </div>

        {/* Target Switcher + Mode Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 rounded-xl bg-black/70 border border-white/15">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setProjectionType('suit');
                setFallbackLevel(0);
                setActiveCalloutId('chassis');
              }}
              className={`px-3 py-1.5 rounded-lg font-mono-hud text-[11px] tracking-wider transition-all cursor-pointer ${
                projectionType === 'suit'
                  ? 'text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
              style={
                projectionType === 'suit'
                  ? { backgroundColor: primary, boxShadow: `0 0 14px ${primary}77` }
                  : undefined
              }
            >
              SUIT / UNIFORM
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setProjectionType('weapon');
                setFallbackLevel(0);
                setActiveCalloutId('emitter');
              }}
              className={`px-3 py-1.5 rounded-lg font-mono-hud text-[11px] tracking-wider transition-all cursor-pointer ${
                projectionType === 'weapon'
                  ? 'text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
              style={
                projectionType === 'weapon'
                  ? { backgroundColor: primary, boxShadow: `0 0 14px ${primary}77` }
                  : undefined
              }
            >
              SIGNATURE WEAPON
            </button>
          </div>

          {/* 3 Photorealistic Visual Modes */}
          <div className="flex flex-wrap items-center gap-1.5 font-mono-hud text-[11px]">
            {[
              { id: 'hologram', label: '[ HOLOGRAM ]' },
              { id: 'xray', label: '[ X-RAY / THERMAL ]' },
              { id: 'blueprint', label: '[ STARK BLUEPRINT ]' },
            ].map((m) => {
              const active = visualMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setVisualMode(m.id);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                    active
                      ? 'text-white border-sky-400/70 bg-sky-500/20 shadow-[0_0_14px_rgba(56,189,248,0.28)]'
                      : 'text-slate-300 border-white/15 bg-white/5 hover:bg-white/10'
                  }`}
                  style={
                    active
                      ? { borderColor: primary, backgroundColor: `${primary}28` }
                      : undefined
                  }
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Photorealistic 3D Stage + Non-Overlapping Outer Callout Columns */}
      <div className="relative bg-[#03060d] p-4 sm:p-6 overflow-hidden">
        {/* Radial Depth Backdrop & volumetric rays */}
        <div
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${primary}22 0%, transparent 64%)`,
          }}
        />
        <ProjectorBeamsCanvas primaryColor={primary} />

        {/* Weapon Selector Pills when inspecting Signature Weapon */}
        {projectionType === 'weapon' && gearList.length > 1 && (
          <div className="relative z-20 flex flex-wrap items-center justify-center gap-2 mb-4">
            {gearList.map((g, i) => {
              const isSel = i === safeWeaponIdx;
              return (
                <button
                  key={g.name}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setWeaponIndex(i);
                    setFallbackLevel(0);
                  }}
                  className={`px-3 py-1 rounded-full font-mono-hud text-[10px] tracking-wider uppercase border transition-all cursor-pointer ${
                    isSel ? 'text-slate-950 font-bold' : 'text-slate-300 border-white/15 bg-black/60 hover:text-white'
                  }`}
                  style={isSel ? { backgroundColor: primary, borderColor: primary } : undefined}
                >
                  {g.name}
                </button>
              );
            })}
          </div>
        )}

        {/* 12-Column Responsive Layout: Left Callouts | Center 3D Photo Stage | Right Callouts */}
        <div className="relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-5 items-center">
          {/* Left Outer Callout Stack (Never Overlaps Image) */}
          <div className="xl:col-span-3 flex flex-col gap-3 order-2 xl:order-1">
            {leftCallouts.map((c) => {
              const isSelected = c.id === selectedCallout.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveCalloutId(c.id);
                  }}
                  className="relative text-left p-3.5 rounded-2xl border backdrop-blur-md transition-all cursor-pointer"
                  style={{
                    borderColor: isSelected ? primary : 'rgba(255,255,255,0.12)',
                    backgroundColor: isSelected ? `${primary}22` : 'rgba(6, 10, 20, 0.85)',
                    boxShadow: isSelected ? `0 0 22px ${primary}35` : 'none',
                  }}
                >
                  {/* Angled Stark Connector Indicator */}
                  <span
                    className="hidden xl:block absolute -right-5 top-1/2 -translate-y-1/2 w-5 h-[2px]"
                    style={{
                      background: isSelected
                        ? `linear-gradient(90deg, ${primary}, #ffffff)`
                        : 'rgba(255,255,255,0.22)',
                    }}
                  />
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono-hud text-[10px] tracking-widest text-slate-400">
                      {c.title}
                    </span>
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: isSelected ? primary : '#475569',
                        boxShadow: isSelected ? `0 0 8px ${primary}` : 'none',
                      }}
                    />
                  </div>
                  <div className="font-display text-xs font-bold truncate" style={{ color: accent }}>
                    {c.metric}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Center 3D Mouse-Tilting Photorealistic Holographic Glass Plane */}
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerLeave}
            className="xl:col-span-6 order-1 xl:order-2 flex flex-col items-center justify-center py-2 select-none cursor-grab active:cursor-grabbing"
            style={{ perspective: 1200 }}
          >
            <div
              className="relative w-full max-w-2xl aspect-video transition-transform duration-150 ease-out"
              style={{
                transformStyle: 'preserve-3d',
                transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg) scale(${zoom})`,
              }}
            >
              {/* Back Depth Telemetry Frame */}
              <div
                className="absolute -inset-2 rounded-2xl border pointer-events-none"
                style={{
                  transform: 'translateZ(-28px)',
                  borderColor: `${primary}40`,
                  background: `linear-gradient(135deg, ${primary}12, transparent)`,
                }}
              />

              {/* Main Photorealistic Glass Plane */}
              <div
                className="relative w-full h-full rounded-2xl overflow-hidden border bg-slate-950 shadow-2xl"
                style={{
                  transform: 'translateZ(10px)',
                  borderColor: `${primary}99`,
                  boxShadow: `0 20px 60px -15px ${glow}, 0 0 28px ${primary}44, inset 0 0 24px ${primary}44`,
                }}
              >
                <img
                  src={currentImgSrc}
                  alt={
                    projectionType === 'suit'
                      ? `${hero.alias} MCU Suit`
                      : activeGear?.name || `${hero.alias} Weapon`
                  }
                  crossOrigin="anonymous"
                  onError={() => setFallbackLevel((l) => Math.min(l + 1, 2))}
                  style={imageFilterStyle}
                  className="w-full h-full object-cover object-center transition-all duration-500"
                />

                {/* STARK BLUEPRINT Sobel Edge Shader Overlay */}
                {visualMode === 'blueprint' && (
                  <BlueprintEdgeCanvas
                    imageSrc={currentImgSrc}
                    primaryColor={primary}
                  />
                )}

                {/* X-RAY Thermal Heatmap Hotspot Pulse */}
                {visualMode === 'xray' && (
                  <div
                    className="absolute inset-0 pointer-events-none mix-blend-screen opacity-75"
                    style={{
                      background: `radial-gradient(circle at ${selectedCallout.anchor.x}% ${selectedCallout.anchor.y}%, rgba(255,95,40,0.65) 0%, rgba(56,189,248,0.22) 28%, transparent 62%)`,
                    }}
                  />
                )}

                {/* HOLOGRAM Micro-Scanlines & Chromatic Edge Sheen */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-45"
                  style={{
                    backgroundImage: `repeating-linear-gradient(0deg, transparent 0px, transparent 2px, ${primary}18 3px)`,
                  }}
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(125deg, rgba(255,255,255,0.12) 0%, transparent 32%, transparent 72%, rgba(56,189,248,0.12) 100%)',
                    boxShadow: `inset 0 0 38px ${secondary}55`,
                  }}
                />

                {/* Sweeping Vertical Laser Scanner Beam (Blueprint / X-Ray) */}
                {(visualMode === 'blueprint' || visualMode === 'xray') && (
                  <motion.div
                    initial={{ left: '-8%' }}
                    animate={{ left: ['-8%', '108%'] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-y-0 w-10 pointer-events-none"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${
                        visualMode === 'xray' ? '#fb7185' : '#38bdf8'
                      }, transparent)`,
                      opacity: 0.75,
                    }}
                  />
                )}

                {/* Single Active Pinpoint Target Reticle on Photo */}
                <div
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-300"
                  style={{
                    left: `${selectedCallout.anchor.x}%`,
                    top: `${selectedCallout.anchor.y}%`,
                    transform: 'translate(-50%, -50%) translateZ(22px)',
                  }}
                >
                  <div
                    className="w-8 h-8 rounded-full border-2 animate-ping opacity-55"
                    style={{ borderColor: accent }}
                  />
                  <div
                    className="absolute inset-1.5 rounded-full border"
                    style={{
                      borderColor: '#ffffff',
                      backgroundColor: `${primary}55`,
                      boxShadow: `0 0 14px ${primary}`,
                    }}
                  />
                </div>
              </div>

              {/* Front Floating HUD Bracket Layer */}
              <div
                className="absolute inset-2 rounded-xl border border-dashed pointer-events-none opacity-45"
                style={{
                  transform: 'translateZ(30px)',
                  borderColor: primary,
                }}
              >
                <div className="absolute top-2.5 left-3 font-mono-hud text-[9px] tracking-[0.22em] text-sky-200 bg-black/70 px-2 py-0.5 rounded border border-white/10">
                  {visualMode.toUpperCase()} // DRAG 3D STAGE
                </div>
                <div className="absolute bottom-2.5 right-3 font-mono-hud text-[9px] tracking-[0.2em] text-slate-200 bg-black/70 px-2 py-0.5 rounded border border-white/10">
                  {projectionType === 'suit' ? `${hero.alias.toUpperCase()} UNIFORM` : activeGear?.name?.toUpperCase()}
                </div>
              </div>
            </div>

            {/* Glowing Circular Stark Projector Ring Base Underneath */}
            <div className="relative w-72 sm:w-96 h-11 mt-5 flex items-center justify-center pointer-events-none">
              <div
                className="absolute inset-x-4 h-7 rounded-full border-2 opacity-75"
                style={{
                  borderColor: primary,
                  boxShadow: `0 0 28px ${primary}88, inset 0 0 20px ${primary}66`,
                  transform: 'rotateX(70deg)',
                }}
              />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="w-48 sm:w-64 h-12 rounded-full border border-dashed opacity-70"
                style={{
                  borderColor: accent,
                  transform: 'rotateX(72deg)',
                }}
              />
              <div
                className="w-24 h-2 rounded-full blur-sm opacity-90"
                style={{ backgroundColor: primary }}
              />
            </div>

            {/* Quick Zoom Controls */}
            <div className="mt-1 flex items-center gap-2 font-mono-hud text-[10px]">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setZoom((z) => Math.max(0.88, Number((z - 0.1).toFixed(2))));
                }}
                className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 cursor-pointer"
              >
                - ZOOM
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setZoom(1);
                  setRot({ x: 5, y: -7 });
                }}
                className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-sky-300 cursor-pointer"
              >
                RESET {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setZoom((z) => Math.min(1.18, Number((z + 0.1).toFixed(2))));
                }}
                className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 cursor-pointer"
              >
                + ZOOM
              </button>
            </div>
          </div>

          {/* Right Outer Callout Stack (Never Overlaps Image) */}
          <div className="xl:col-span-3 flex flex-col gap-3 order-3">
            {rightCallouts.map((c) => {
              const isSelected = c.id === selectedCallout.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveCalloutId(c.id);
                  }}
                  className="relative text-left p-3.5 rounded-2xl border backdrop-blur-md transition-all cursor-pointer"
                  style={{
                    borderColor: isSelected ? primary : 'rgba(255,255,255,0.12)',
                    backgroundColor: isSelected ? `${primary}22` : 'rgba(6, 10, 20, 0.85)',
                    boxShadow: isSelected ? `0 0 22px ${primary}35` : 'none',
                  }}
                >
                  <span
                    className="hidden xl:block absolute -left-5 top-1/2 -translate-y-1/2 w-5 h-[2px]"
                    style={{
                      background: isSelected
                        ? `linear-gradient(90deg, #ffffff, ${primary})`
                        : 'rgba(255,255,255,0.22)',
                    }}
                  />
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono-hud text-[10px] tracking-widest text-slate-400">
                      {c.title}
                    </span>
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: isSelected ? primary : '#475569',
                        boxShadow: isSelected ? `0 0 8px ${primary}` : 'none',
                      }}
                    />
                  </div>
                  <div className="font-display text-xs font-bold truncate" style={{ color: accent }}>
                    {c.metric}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Selected Callout Spec + Material Telemetry */}
      <div className="px-5 sm:px-7 py-4 border-t border-white/10 bg-black/75 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="text-xs">
          <div className="flex items-center gap-2 font-mono-hud text-[10px] tracking-widest uppercase mb-0.5">
            <span style={{ color: primary }}>{selectedCallout.title}</span>
            <span className="text-slate-600">//</span>
            <span className="text-slate-400">{selectedCallout.metric}</span>
          </div>
          <p className="text-slate-200">{selectedCallout.detail}</p>
        </div>

        <div className="shrink-0 font-mono-hud text-[10px] tracking-widest text-slate-400 uppercase md:text-right">
          <div>COMPOSITION: {alloySpec}</div>
          <div className="text-slate-500 mt-0.5">
            ANCHOR NODE [{selectedCallout.anchor.x}%, {selectedCallout.anchor.y}%]
          </div>
        </div>
      </div>
    </section>
  );
}
