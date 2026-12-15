import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

function hexToHueDeg(hex) {
  if (!hex || !hex.startsWith('#') || (hex.length !== 7 && hex.length !== 4)) {
    return 198;
  }
  const full =
    hex.length === 4
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex;
  const r = parseInt(full.slice(1, 3), 16) / 255;
  const g = parseInt(full.slice(3, 5), 16) / 255;
  const b = parseInt(full.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return 198;
  let h = 0;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return Math.round((h * 60 + 360) % 360);
}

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

    const particles = Array.from({ length: 42 }, () => ({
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

      const grad = ctx.createLinearGradient(0, h, 0, h * 0.12);
      grad.addColorStop(0, `${primaryColor}58`);
      grad.addColorStop(0.35, `${primaryColor}20`);
      grad.addColorStop(1, 'transparent');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(w * 0.32, h);
      ctx.lineTo(w * 0.68, h);
      ctx.lineTo(w * 0.92, h * 0.12);
      ctx.lineTo(w * 0.08, h * 0.12);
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

const SPIN_OPTIONS = [
  { id: 'slow', label: 'SLOW SPIN', value: '0.35' },
  { id: 'fast', label: 'FAST SPIN', value: '1.2' },
  { id: 'paused', label: 'LOCK / PAUSE', value: '0' },
];

export function HologramInspector({ hero }) {
  const [projectionType, setProjectionType] = useState('suit'); // 'suit' | 'weapon'
  const [visualMode, setVisualMode] = useState('cyan'); // 'cyan' | 'hero-sync' | 'real' | 'xray'
  const [spinMode, setSpinMode] = useState('slow');
  const [isScanning, setIsScanning] = useState(false);
  const [scanPhase, setScanPhase] = useState(0); // 0 = idle, 1 = sweeping, 2 = verified
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeCalloutId, setActiveCalloutId] = useState('chassis');

  const scanTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen]);

  const { primary, accent, glow } = hero.theme;
  const activeGear = hero.gear?.[0];

  const activeUid =
    projectionType === 'suit'
      ? hero.sketchfabSuitUid || hero.sketchfabWeaponUid
      : hero.sketchfabWeaponUid || hero.sketchfabSuitUid;

  const spinParam = SPIN_OPTIONS.find((s) => s.id === spinMode)?.value ?? '0.35';
  const embedSrc = activeUid
    ? `https://sketchfab.com/models/${activeUid}/embed?autostart=1&preload=1&autospin=${spinParam}&ui_theme=dark&ui_stop=0`
    : '';

  const activeHoloColor =
    visualMode === 'cyan'
      ? '#38bdf8'
      : visualMode === 'xray'
        ? '#fb7185'
        : primary;

  const callouts = useMemo(
    () => getCallouts(hero, projectionType, activeGear),
    [hero, projectionType, activeGear]
  );

  const selectedCallout =
    callouts.find((c) => c.id === activeCalloutId) || callouts[0];

  const leftCallouts = callouts.filter((c) => c.side.startsWith('left'));
  const rightCallouts = callouts.filter((c) => c.side.startsWith('right'));

  const heroHueShift = useMemo(() => {
    const targetHue = hexToHueDeg(primary);
    return Math.round((targetHue - 38 + 360) % 360);
  }, [primary]);

  const iframeFilterStyle = useMemo(() => {
    if (visualMode === 'cyan') {
      return {
        filter:
          'brightness(1.16) contrast(1.26) sepia(100%) hue-rotate(165deg) saturate(320%)',
      };
    }
    if (visualMode === 'hero-sync') {
      return {
        filter: `brightness(1.14) contrast(1.26) sepia(100%) hue-rotate(${heroHueShift}deg) saturate(330%)`,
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
  }, [visualMode, heroHueShift]);

  const handleRunDiagnosticScan = () => {
    if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    soundEngine.playDiagnosticScan?.();
    setIsScanning(true);
    setScanPhase(1);
    scanTimerRef.current = setTimeout(() => {
      setIsScanning(false);
      setScanPhase(2);
    }, 3000);
  };

  const alloySpec = MATERIAL_BY_HERO[hero.id] || 'Stark Adaptive Composite';

  return (
    <section
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#02050c]/96 backdrop-blur-2xl flex flex-col justify-between overflow-y-auto p-3 sm:p-6'
          : 'rounded-3xl hud-glass border overflow-hidden mt-6'
      }
      style={
        isFullscreen
          ? undefined
          : {
              borderColor: `${activeHoloColor}44`,
              boxShadow: `0 25px 75px -25px ${glow}`,
            }
      }
    >
      {/* Top Stark 3D Workshop Header */}
      <div
        className={`px-5 sm:px-7 py-4 border-b border-white/10 bg-black/65 flex flex-wrap items-center justify-between gap-3 ${
          isFullscreen ? 'rounded-t-2xl border-x border-t border-white/10' : ''
        }`}
      >
        <div>
          <p className="font-mono-hud text-[11px] tracking-[0.28em] text-sky-300 uppercase">
            MALIBU // COMPOUND — INTERACTIVE 3D HOLOGRAM CHAMBER
          </p>
          <h2 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5 flex items-center gap-2.5">
            <span
              className="w-2.5 h-2.5 rounded-full animate-pulse"
              style={{
                backgroundColor: activeHoloColor,
                boxShadow: `0 0 12px ${activeHoloColor}`,
              }}
            />
            LIVE 3D SUIT &amp; WEAPON PROJECTION
          </h2>
        </div>

        {/* Controls: Suit/Weapon Toggle + Turntable Spin + Diagnostic Scan + Fullscreen */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 rounded-xl bg-black/80 border border-white/15">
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
                  ? { backgroundColor: activeHoloColor, boxShadow: `0 0 14px ${activeHoloColor}77` }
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
                  ? { backgroundColor: activeHoloColor, boxShadow: `0 0 14px ${activeHoloColor}77` }
                  : undefined
              }
            >
              SIGNATURE WEAPON 3D
            </button>
          </div>

          <button
            type="button"
            onClick={handleRunDiagnosticScan}
            disabled={isScanning}
            className="px-3 py-1.5 rounded-xl border border-sky-400/50 bg-sky-500/15 hover:bg-sky-500/25 disabled:opacity-60 font-mono-hud text-[11px] tracking-wider text-sky-200 transition-all cursor-pointer"
          >
            {isScanning ? '[ SCANNING... ]' : '[ RUN DIAGNOSTIC SCAN ]'}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setIsFullscreen((v) => !v);
            }}
            className="px-3 py-1.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 font-mono-hud text-[11px] tracking-wider text-slate-200 transition-all cursor-pointer"
          >
            {isFullscreen ? '[ EXIT FULLSCREEN ]' : '[ FULLSCREEN LAB ]'}
          </button>
        </div>
      </div>

      {/* Second Toolbar: 4 Visual Modes + 3 Turntable Spin Controls */}
      <div
        className={`px-5 sm:px-7 py-2.5 border-b border-white/10 bg-[#050914] flex flex-wrap items-center justify-between gap-3 ${
          isFullscreen ? 'border-x border-white/10' : ''
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5 font-mono-hud text-[10px] sm:text-[11px]">
          {[
            { id: 'cyan', label: '[ STARK CYAN HOLO ]' },
            { id: 'hero-sync', label: '[ HERO-SYNC HOLO ]' },
            { id: 'real', label: '[ FULL-COLOR 3D ]' },
            { id: 'xray', label: '[ X-RAY / THERMAL ]' },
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
                className={`px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                  active
                    ? 'text-white border-sky-400/75 bg-sky-500/20'
                    : 'text-slate-400 border-white/10 bg-white/[0.03] hover:text-white hover:bg-white/10'
                }`}
                style={
                  active
                    ? {
                        borderColor: activeHoloColor,
                        backgroundColor: `${activeHoloColor}26`,
                      }
                    : undefined
                }
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 font-mono-hud text-[10px] sm:text-[11px]">
          <span className="text-slate-500 mr-1 hidden sm:inline">TURNTABLE:</span>
          {SPIN_OPTIONS.map((sp) => {
            const active = spinMode === sp.id;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSpinMode(sp.id);
                }}
                className={`px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                  active
                    ? 'text-slate-950 font-bold'
                    : 'text-slate-300 border-white/10 bg-white/[0.04] hover:bg-white/10'
                }`}
                style={
                  active
                    ? { backgroundColor: activeHoloColor, borderColor: activeHoloColor }
                    : undefined
                }
              >
                {sp.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Chamber Stage */}
      <div
        className={`relative bg-[#03060d] p-4 sm:p-6 overflow-hidden ${
          isFullscreen ? 'flex-1 border-x border-white/10 flex flex-col justify-center' : ''
        }`}
      >
        <div
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${activeHoloColor}22 0%, transparent 64%)`,
          }}
        />
        <ProjectorBeamsCanvas primaryColor={activeHoloColor} />

        <div className="relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-5 items-center">
          {/* Left Telemetry Readouts & Diagnostic Log */}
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
                    borderColor: isSelected ? activeHoloColor : 'rgba(255,255,255,0.12)',
                    backgroundColor: isSelected ? `${activeHoloColor}20` : 'rgba(6, 10, 20, 0.9)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono-hud text-[10px] tracking-widest text-slate-400">
                      {c.title}
                    </span>
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: isSelected ? activeHoloColor : '#475569',
                        boxShadow: isSelected ? `0 0 8px ${activeHoloColor}` : 'none',
                      }}
                    />
                  </div>
                  <div className="font-display text-xs font-bold truncate" style={{ color: accent }}>
                    {c.metric}
                  </div>
                </button>
              );
            })}

            {/* Live Stark Diagnostic Telemetry Card */}
            <AnimatePresence>
              {scanPhase > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-3.5 rounded-2xl border border-emerald-400/45 bg-emerald-950/35 backdrop-blur-md font-mono-hud text-[10px] space-y-1.5"
                >
                  <div className="flex items-center justify-between text-emerald-300 font-bold tracking-widest">
                    <span>{isScanning ? 'LASER SWEEP ACTIVE' : 'DIAGNOSTIC COMPLETE'}</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                  <div className="text-slate-200 flex justify-between">
                    <span>ALLOY INTEGRITY:</span>
                    <span className="text-emerald-300 font-bold">99.4%</span>
                  </div>
                  <div className="text-slate-200 flex justify-between">
                    <span>POWER CORE:</span>
                    <span className="text-emerald-300 font-bold">OPTIMAL</span>
                  </div>
                  <div className="text-slate-200 flex justify-between">
                    <span>STRUCTURAL FRACTURES:</span>
                    <span className="text-emerald-300 font-bold">0</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Center Interactive Sketchfab 3D Projection Chamber */}
          <div className="xl:col-span-6 order-1 xl:order-2 flex flex-col items-center">
            <div
              className={`relative w-full rounded-2xl overflow-hidden border bg-[#050914] shadow-2xl ${
                isFullscreen ? 'h-[58vh] min-h-[420px]' : 'h-[390px] sm:h-[470px]'
              }`}
              style={{
                borderColor: `${activeHoloColor}88`,
                boxShadow: `0 22px 65px -15px ${activeHoloColor}55, inset 0 0 32px ${activeHoloColor}2a`,
              }}
            >
              {embedSrc ? (
                <iframe
                  key={`${hero.id}-${projectionType}-${activeUid}-${spinParam}`}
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

              {/* Subtle Hologram Shaders (pointer-events-none so 360° drag & scroll zoom always work) */}
              {(visualMode === 'cyan' || visualMode === 'hero-sync') && (
                <>
                  <div
                    className="absolute inset-0 pointer-events-none opacity-42"
                    style={{
                      backgroundImage: `repeating-linear-gradient(0deg, transparent 0px, transparent 2px, ${activeHoloColor}26 3px)`,
                    }}
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      boxShadow: `inset 0 0 46px ${activeHoloColor}66, inset 2px 0 18px ${activeHoloColor}38, inset -2px 0 18px ${activeHoloColor}38`,
                    }}
                  />
                </>
              )}

              {visualMode === 'xray' && (
                <div
                  className="absolute inset-0 pointer-events-none opacity-45"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(0deg, transparent 0px, transparent 3px, rgba(244, 63, 94, 0.2) 4px)',
                  }}
                />
              )}

              {/* Diagnostic Vertical Up-and-Down Laser Scan Plane */}
              {isScanning && (
                <motion.div
                  initial={{ top: '0%' }}
                  animate={{ top: ['0%', '92%', '0%'] }}
                  transition={{ duration: 3, ease: 'easeInOut' }}
                  className="absolute inset-x-0 h-10 pointer-events-none z-20"
                  style={{
                    background: `linear-gradient(180deg, transparent, ${activeHoloColor}, rgba(255,255,255,0.9), ${activeHoloColor}, transparent)`,
                    boxShadow: `0 0 28px ${activeHoloColor}`,
                  }}
                />
              )}

              {/* Subtle Corner Targeting Brackets */}
              <div className="absolute inset-3 pointer-events-none">
                <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2" style={{ borderColor: activeHoloColor }} />
                <span className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2" style={{ borderColor: activeHoloColor }} />
                <span className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2" style={{ borderColor: activeHoloColor }} />
                <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2" style={{ borderColor: activeHoloColor }} />
              </div>

              {/* Wireframe Compass Ticks Along Top & Bottom Viewport Edges */}
              <div
                className="absolute top-1.5 inset-x-12 h-2 pointer-events-none opacity-55"
                style={{
                  backgroundImage: `repeating-linear-gradient(90deg, ${activeHoloColor} 0px, ${activeHoloColor} 1px, transparent 1px, transparent 14px)`,
                }}
              />
              <div
                className="absolute bottom-1.5 inset-x-12 h-2 pointer-events-none opacity-55"
                style={{
                  backgroundImage: `repeating-linear-gradient(90deg, ${activeHoloColor} 0px, ${activeHoloColor} 1px, transparent 1px, transparent 14px)`,
                }}
              />

              {/* Top Telemetry Pill */}
              <div className="absolute top-3.5 left-4 right-4 pointer-events-none flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded bg-black/75 border border-white/15 font-mono-hud text-[9px] tracking-[0.2em] text-slate-200 backdrop-blur-md">
                  {visualMode.toUpperCase()} // SPIN {spinParam}x
                </span>
                <span className="px-2 py-0.5 rounded bg-black/75 border border-white/15 font-mono-hud text-[9px] text-slate-300 backdrop-blur-md">
                  UID: {activeUid ? activeUid.slice(0, 8) : 'N/A'}
                </span>
              </div>
            </div>

            {/* Enhanced Multi-Ring Concentric Stark Projector Base */}
            <div className="relative w-72 sm:w-[440px] h-14 mt-4 flex items-center justify-center pointer-events-none">
              <div
                className="absolute inset-x-2 h-9 rounded-full border-2 opacity-80"
                style={{
                  borderColor: activeHoloColor,
                  boxShadow: `0 0 34px ${activeHoloColor}88, inset 0 0 22px ${activeHoloColor}66`,
                  transform: 'rotateX(72deg)',
                }}
              />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                className="w-60 sm:w-80 h-14 rounded-full border border-dashed opacity-75"
                style={{
                  borderColor: activeHoloColor,
                  transform: 'rotateX(74deg)',
                }}
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 13, repeat: Infinity, ease: 'linear' }}
                className="absolute w-40 sm:w-52 h-10 rounded-full border border-dotted opacity-85"
                style={{
                  borderColor: '#ffffff',
                  transform: 'rotateX(74deg)',
                }}
              />
              <div
                className="w-28 h-2.5 rounded-full blur-sm opacity-95"
                style={{ backgroundColor: activeHoloColor }}
              />
            </div>
          </div>

          {/* Right Telemetry Readouts */}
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
                    borderColor: isSelected ? activeHoloColor : 'rgba(255,255,255,0.12)',
                    backgroundColor: isSelected ? `${activeHoloColor}20` : 'rgba(6, 10, 20, 0.9)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono-hud text-[10px] tracking-widest text-slate-400">
                      {c.title}
                    </span>
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: isSelected ? activeHoloColor : '#475569',
                        boxShadow: isSelected ? `0 0 8px ${activeHoloColor}` : 'none',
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
      <div
        className={`px-5 sm:px-7 py-4 border-t border-white/10 bg-black/80 flex flex-col md:flex-row md:items-center justify-between gap-3 ${
          isFullscreen ? 'rounded-b-2xl border-x border-b border-white/10' : ''
        }`}
      >
        <div className="text-xs">
          <div className="flex items-center gap-2 font-mono-hud text-[10px] tracking-widest uppercase mb-0.5">
            <span style={{ color: activeHoloColor }}>{selectedCallout.title}</span>
            <span className="text-slate-600">//</span>
            <span className="text-slate-400">{selectedCallout.metric}</span>
          </div>
          <p className="text-slate-200">{selectedCallout.detail}</p>
        </div>

        <div className="shrink-0 font-mono-hud text-[10px] tracking-widest text-slate-400 uppercase md:text-right">
          <div>COMPOSITION: {alloySpec}</div>
          <div className="text-slate-500 mt-0.5">
            FEED: {projectionType === 'suit' ? 'SUIT_3D' : 'WEAPON_3D'} // SKETCHFAB
          </div>
        </div>
      </div>
    </section>
  );
}
