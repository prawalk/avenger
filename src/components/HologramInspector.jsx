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
        title: '3D MESH TELEMETRY',
        metric: 'SKETCHFAB REAL-TIME 3D',
        detail: `Interactive 360° orbit model locked for ${hero.alias}. Drag inside chamber to rotate or scroll to zoom.`,
      },
      {
        id: 'armor',
        side: 'left-bottom',
        title: 'CHASSIS ALLOY',
        metric: alloy.split('//')[0].trim().slice(0, 24).toUpperCase(),
        detail: `Primary armor composition: ${alloy}. Thermal stress dispersion rated nominal.`,
      },
      {
        id: 'core',
        side: 'right-top',
        title: 'ENERGY OUTPUT',
        metric: `POWER RATING ${hero.stats.energy}%`,
        detail: `Sub-surface power routing across ${hero.alias}'s suit architecture at peak stability.`,
      },
      {
        id: 'combat',
        side: 'right-bottom',
        title: 'THREAT INDEX',
        metric: hero.threatLevel,
        detail: `Combat efficiency ${hero.stats.combat}/100 | Tactical classification: ${hero.tactical?.role || 'Striker'}.`,
      },
    ];
  }

  return [
    {
      id: 'emitter',
      side: 'left-top',
      title: 'ACTIVE ARMAMENT',
      metric: gearItem?.name?.slice(0, 26).toUpperCase() || 'SIGNATURE GEAR',
      detail: gearItem?.description || `${hero.alias} primary combat artifact in interactive 3D projection.`,
    },
    {
      id: 'lattice',
      side: 'left-bottom',
      title: 'FORGE COMPOSITION',
      metric: alloy.split('//')[0].trim().slice(0, 24).toUpperCase(),
      detail: `Artifact structure analyzed: ${alloy}.`,
    },
    {
      id: 'kinetic',
      side: 'right-top',
      title: 'KINETIC PROFILE',
      metric: `STR ${hero.stats.strength} // CMB ${hero.stats.combat}`,
      detail: `Calibrated for ${hero.alias}'s combat doctrine with zero structural fatigue.`,
    },
    {
      id: 'signature',
      side: 'right-bottom',
      title: 'SPECS & READOUT',
      metric: gearItem?.type?.toUpperCase() || 'TACTICAL HARDWARE',
      detail: gearItem?.specs || `Signature energy output calibrated to ${hero.code}.`,
    },
  ];
}

// Rising volumetric projector cone & motes beneath the floating 3D chamber
function ProjectorBeamsCanvas({ primaryColor }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const particles = Array.from({ length: 40 }, () => ({
      x: 0.16 + Math.random() * 0.68,
      y: Math.random(),
      speed: 0.002 + Math.random() * 0.004,
      size: 1 + Math.random() * 2,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const render = () => {
      const w = canvas.clientWidth || 640;
      const h = canvas.clientHeight || 480;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);

      // Upward volumetric light cone emerging from bottom emitter base
      const grad = ctx.createLinearGradient(0, h, 0, h * 0.14);
      grad.addColorStop(0, `${primaryColor}58`);
      grad.addColorStop(0.35, `${primaryColor}20`);
      grad.addColorStop(1, 'transparent');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(w * 0.34, h);
      ctx.lineTo(w * 0.66, h);
      ctx.lineTo(w * 0.92, h * 0.14);
      ctx.lineTo(w * 0.08, h * 0.14);
      ctx.closePath();
      ctx.fill();

      particles.forEach((p) => {
        p.y -= p.speed;
        if (p.y < 0.12) {
          p.y = 0.98;
          p.x = 0.2 + Math.random() * 0.6;
        }
        ctx.fillStyle = primaryColor;
        ctx.globalAlpha = p.alpha * (p.y > 0.22 ? 0.72 : (p.y - 0.12) * 7);
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.size, 0, Math.PI * 2);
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
  const [visualMode, setVisualMode] = useState('hologram'); // 'hologram' | 'real' | 'xray'
  const [activeCalloutId, setActiveCalloutId] = useState('chassis');

  const { primary, accent, glow } = hero.theme;
  const activeGear = hero.gear?.[0];

  const activeUid =
    projectionType === 'suit'
      ? hero.sketchfabSuitUid || hero.sketchfabWeaponUid
      : hero.sketchfabWeaponUid || hero.sketchfabSuitUid;

  const embedSrc = activeUid
    ? `https://sketchfab.com/models/${activeUid}/embed?autostart=1&autospin=0.35&ui_theme=dark&ui_stop=0`
    : '';

  const callouts = useMemo(
    () => getCallouts(hero, projectionType, activeGear),
    [hero, projectionType, activeGear]
  );

  const selectedCallout =
    callouts.find((c) => c.id === activeCalloutId) || callouts[0];

  const leftCallouts = callouts.filter((c) => c.side.startsWith('left'));
  const rightCallouts = callouts.filter((c) => c.side.startsWith('right'));

  // Visual shader filter applied directly to the live Sketchfab 3D iframe
  const iframeFilterStyle = useMemo(() => {
    if (visualMode === 'hologram') {
      return {
        filter:
          'brightness(1.15) contrast(1.25) sepia(100%) hue-rotate(165deg) saturate(320%)',
      };
    }
    if (visualMode === 'xray') {
      return {
        filter: 'invert(0.94) contrast(1.65) hue-rotate(175deg) saturate(210%)',
      };
    }
    return {
      filter: 'none',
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
      {/* Top Stark 3D Chamber Control Bar */}
      <div className="px-5 sm:px-7 py-4 border-b border-white/10 bg-black/60 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono-hud text-[11px] tracking-[0.28em] text-sky-300 uppercase">
            STARK INDUSTRIES // INTERACTIVE 3D HOLOGRAM CHAMBER
          </p>
          <h2 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5 flex items-center gap-2.5">
            <span
              className="w-2.5 h-2.5 rounded-full animate-pulse"
              style={{ backgroundColor: primary, boxShadow: `0 0 12px ${primary}` }}
            />
            LIVE 3D SUIT &amp; WEAPON PROJECTION
          </h2>
        </div>

        {/* 3D Target Switcher + Stark Hologram Shaders */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center p-1 rounded-xl bg-black/75 border border-white/15">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setProjectionType('suit');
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
              SUIT / CHARACTER 3D
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setProjectionType('weapon');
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
              SIGNATURE WEAPON 3D
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 font-mono-hud text-[11px]">
            {[
              { id: 'hologram', label: '[ STARK HOLOGRAM ]' },
              { id: 'real', label: '[ REAL 3D ]' },
              { id: 'xray', label: '[ X-RAY SCAN ]' },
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
                      ? 'text-white border-sky-400/75 bg-sky-500/20 shadow-[0_0_14px_rgba(56,189,248,0.28)]'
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

      {/* Main 3D Chamber Layout: Left Telemetry | Center Interactive Sketchfab 3D Embed | Right Telemetry */}
      <div className="relative bg-[#03060d] p-4 sm:p-6 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${primary}22 0%, transparent 64%)`,
          }}
        />
        <ProjectorBeamsCanvas primaryColor={visualMode === 'hologram' ? '#38bdf8' : primary} />

        <div className="relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-5 items-center">
          {/* Left Telemetry Readouts (Strictly Outside 3D Viewport) */}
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
                  className="text-left p-3.5 rounded-2xl border backdrop-blur-md transition-all cursor-pointer"
                  style={{
                    borderColor: isSelected ? primary : 'rgba(255,255,255,0.12)',
                    backgroundColor: isSelected ? `${primary}22` : 'rgba(6, 10, 20, 0.88)',
                    boxShadow: isSelected ? `0 0 22px ${primary}35` : 'none',
                  }}
                >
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

          {/* Center Live Sketchfab 3D Projection Chamber */}
          <div className="xl:col-span-6 order-1 xl:order-2 flex flex-col items-center">
            <div
              className="relative w-full h-[380px] sm:h-[460px] rounded-2xl overflow-hidden border bg-[#050914] shadow-2xl"
              style={{
                borderColor:
                  visualMode === 'hologram' ? 'rgba(56, 189, 248, 0.7)' : `${primary}88`,
                boxShadow:
                  visualMode === 'hologram'
                    ? '0 22px 65px -15px rgba(56, 189, 248, 0.45), inset 0 0 32px rgba(56, 189, 248, 0.25)'
                    : `0 22px 65px -15px ${glow}, inset 0 0 28px ${primary}33`,
              }}
            >
              {embedSrc ? (
                <iframe
                  key={`${hero.id}-${projectionType}-${activeUid}`}
                  src={embedSrc}
                  title={`${hero.alias} 3D ${projectionType} hologram`}
                  allow="autoplay; fullscreen; xr-spatial-tracking"
                  allowFullScreen
                  style={iframeFilterStyle}
                  className="w-full h-full border-0 transition-[filter] duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-mono-hud text-xs text-slate-400">
                  3D MODEL FEED UNAVAILABLE
                </div>
              )}

              {/* Non-Blocking Pointer-Events-None Stark Hologram Shader Overlays */}
              {visualMode === 'hologram' && (
                <>
                  {/* Horizontal Holographic Scanlines */}
                  <div
                    className="absolute inset-0 pointer-events-none opacity-45"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(0deg, transparent 0px, transparent 2px, rgba(56, 189, 248, 0.16) 3px)',
                    }}
                  />
                  {/* Chromatic Cyan Rim Glow */}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      boxShadow:
                        'inset 0 0 46px rgba(56, 189, 248, 0.42), inset 2px 0 18px rgba(34, 211, 238, 0.28), inset -2px 0 18px rgba(59, 130, 246, 0.28)',
                    }}
                  />
                  {/* Sweeping Vertical Laser Scanline */}
                  <motion.div
                    initial={{ left: '-8%' }}
                    animate={{ left: ['-8%', '108%'] }}
                    transition={{ duration: 3.1, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-y-0 w-10 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent, rgba(56, 189, 248, 0.42), transparent)',
                    }}
                  />
                </>
              )}

              {visualMode === 'xray' && (
                <>
                  <div
                    className="absolute inset-0 pointer-events-none opacity-45"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(0deg, transparent 0px, transparent 3px, rgba(244, 63, 94, 0.18) 4px)',
                    }}
                  />
                  <motion.div
                    initial={{ top: '-8%' }}
                    animate={{ top: ['-8%', '108%'] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-x-0 h-8 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent, rgba(251, 113, 133, 0.55), transparent)',
                    }}
                  />
                </>
              )}

              {/* Corner HUD Status Badge (pointer-events-none) */}
              <div className="absolute top-3 left-3 right-3 pointer-events-none flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-md bg-black/75 border border-white/15 font-mono-hud text-[9px] tracking-[0.2em] text-sky-300 backdrop-blur-md">
                  {visualMode === 'hologram'
                    ? 'STARK HOLOGRAM'
                    : visualMode === 'xray'
                      ? 'X-RAY THERMAL SCAN'
                      : 'REAL 3D TEXTURES'}{' '}
                  // DRAG 360° &amp; SCROLL ZOOM
                </span>
                <span className="px-2 py-1 rounded-md bg-black/75 border border-white/15 font-mono-hud text-[9px] text-slate-300 backdrop-blur-md">
                  UID: {activeUid ? activeUid.slice(0, 8) : 'N/A'}
                </span>
              </div>
            </div>

            {/* Volumetric Emitter Pedestal Ring Beneath the 3D Chamber */}
            <div className="relative w-72 sm:w-[420px] h-12 mt-4 flex items-center justify-center pointer-events-none">
              <div
                className="absolute inset-x-4 h-8 rounded-full border-2 opacity-80"
                style={{
                  borderColor: visualMode === 'hologram' ? '#38bdf8' : primary,
                  boxShadow:
                    visualMode === 'hologram'
                      ? '0 0 32px rgba(56,189,248,0.85), inset 0 0 22px rgba(56,189,248,0.65)'
                      : `0 0 30px ${primary}88, inset 0 0 20px ${primary}66`,
                  transform: 'rotateX(72deg)',
                }}
              />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
                className="w-56 sm:w-72 h-14 rounded-full border border-dashed opacity-75"
                style={{
                  borderColor: accent,
                  transform: 'rotateX(74deg)',
                }}
              />
              <div
                className="w-28 h-2 rounded-full blur-sm opacity-95"
                style={{ backgroundColor: visualMode === 'hologram' ? '#38bdf8' : primary }}
              />
            </div>
          </div>

          {/* Right Telemetry Readouts (Strictly Outside 3D Viewport) */}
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
                  className="text-left p-3.5 rounded-2xl border backdrop-blur-md transition-all cursor-pointer"
                  style={{
                    borderColor: isSelected ? primary : 'rgba(255,255,255,0.12)',
                    backgroundColor: isSelected ? `${primary}22` : 'rgba(6, 10, 20, 0.88)',
                    boxShadow: isSelected ? `0 0 22px ${primary}35` : 'none',
                  }}
                >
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

      {/* Bottom Selected Telemetry + Alloy Bar */}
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
            PROJECTION FEED: {projectionType === 'suit' ? 'SUIT_3D' : 'WEAPON_3D'} // SKETCHFAB
          </div>
        </div>
      </div>
    </section>
  );
}
