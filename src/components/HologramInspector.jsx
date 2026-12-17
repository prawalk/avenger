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

function getWeaponCallouts(hero, gearItem) {
  const alloy = MATERIAL_BY_HERO[hero.id] || 'Stark Adaptive Composite';
  return [
    {
      id: 'emitter',
      side: 'left',
      title: 'PRIMARY ARTIFACT',
      metric: gearItem?.name?.toUpperCase() || 'SIGNATURE WEAPON',
      detail:
        gearItem?.description ||
        `${hero.alias} primary combat artifact in interactive 360° projection.`,
    },
    {
      id: 'lattice',
      side: 'left',
      title: 'FORGE COMPOSITION',
      metric: alloy.split('//')[0].trim().toUpperCase(),
      detail: `Verified structural matrix: ${alloy}. Thermal and kinetic stress nominal.`,
    },
    {
      id: 'kinetic',
      side: 'right',
      title: 'KINETIC PROFILE',
      metric: `STR ${hero.stats.strength} · CMB ${hero.stats.combat}`,
      detail: `Calibrated for ${hero.alias}'s field combat doctrine with zero structural fatigue.`,
    },
    {
      id: 'signature',
      side: 'right',
      title: 'OUTPUT TELEMETRY',
      metric: gearItem?.type?.toUpperCase() || 'WEAPON SYSTEM',
      detail: gearItem?.specs || `Signature harmonic output locked to ${hero.code}.`,
    },
  ];
}

const SPIN_OPTIONS = [
  { id: 'slow', label: 'SLOW', value: '0.35' },
  { id: 'fast', label: 'FAST', value: '1.2' },
  { id: 'paused', label: 'PAUSE', value: '0' },
];

export function HologramInspector({ hero }) {
  const [visualMode, setVisualMode] = useState('hologram'); // 'hologram' | 'hero-tint' | 'raw' | 'xray'
  const [spinMode, setSpinMode] = useState('slow');
  const [isScanning, setIsScanning] = useState(false);
  const [scanPhase, setScanPhase] = useState(0); // 0 = idle, 1 = active, 2 = complete
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeCalloutId, setActiveCalloutId] = useState('emitter');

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

  const { primary } = hero.theme;
  const activeGear = hero.gear?.[0];
  const weaponUid = hero.sketchfabWeaponUid || '';
  const spinParam = SPIN_OPTIONS.find((s) => s.id === spinMode)?.value ?? '0.35';

  const embedSrc = weaponUid
    ? `https://sketchfab.com/models/${weaponUid}/embed?autostart=1&preload=1&autospin=${spinParam}&ui_theme=dark&ui_stop=0`
    : '';

  const activeAccent =
    visualMode === 'hologram'
      ? '#38bdf8'
      : visualMode === 'xray'
        ? '#f43f5e'
        : primary;

  const callouts = useMemo(
    () => getWeaponCallouts(hero, activeGear),
    [hero, activeGear]
  );

  const selectedCallout =
    callouts.find((c) => c.id === activeCalloutId) || callouts[0];

  const leftCallouts = callouts.filter((c) => c.side === 'left');
  const rightCallouts = callouts.filter((c) => c.side === 'right');

  const heroHueShift = useMemo(() => {
    const targetHue = hexToHueDeg(primary);
    return Math.round((targetHue - 38 + 360) % 360);
  }, [primary]);

  const iframeFilterStyle = useMemo(() => {
    if (visualMode === 'hologram') {
      return {
        filter:
          'brightness(1.14) contrast(1.25) sepia(100%) hue-rotate(165deg) saturate(310%)',
      };
    }
    if (visualMode === 'hero-tint') {
      return {
        filter: `brightness(1.12) contrast(1.25) sepia(100%) hue-rotate(${heroHueShift}deg) saturate(320%)`,
      };
    }
    if (visualMode === 'xray') {
      return {
        filter: 'invert(0.94) contrast(1.65) hue-rotate(175deg) saturate(210%)',
      };
    }
    return { filter: 'none' };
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
          ? 'fixed inset-0 z-50 bg-[#020203]/98 backdrop-blur-2xl flex flex-col justify-between overflow-y-auto p-4 sm:p-8'
          : 'border-t border-white/10 pt-10 mt-14'
      }
    >
      {/* Editorial Section Header + Slim Minimalist Hairline Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5 pb-4 border-b border-white/10">
        <div>
          <p className="font-mono-hud text-[10px] tracking-[0.32em] text-neutral-500 uppercase">
            STARK WEAPONS LAB · 360° PROJECTION
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[0.08em] text-white uppercase mt-1 flex items-center gap-3">
            <span
              className="w-4 h-[2px] inline-block"
              style={{ backgroundColor: primary }}
            />
            ARMORY // 3D WEAPON PROJECTION
          </h2>
        </div>

        {/* Slim Single Toolbar with Hairline Tabs */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 font-mono-hud text-[10px] tracking-[0.22em] uppercase">
          {/* Shader Modes */}
          <div className="flex items-center gap-4 border-r border-white/10 pr-4">
            {[
              { id: 'hologram', label: 'HOLOGRAM' },
              { id: 'hero-tint', label: 'HERO TINT' },
              { id: 'raw', label: 'RAW 3D' },
              { id: 'xray', label: 'X-RAY' },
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
                  className={`relative py-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'text-neutral-500 hover:text-neutral-200'
                  }`}
                >
                  {m.label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-px bg-white" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Turntable Spin */}
          <div className="flex items-center gap-3 border-r border-white/10 pr-4">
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
                  className={`relative py-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'text-neutral-500 hover:text-neutral-200'
                  }`}
                >
                  {sp.label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-px bg-white" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Scan & Fullscreen */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleRunDiagnosticScan}
              disabled={isScanning}
              className="py-1.5 text-neutral-300 hover:text-white disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isScanning ? 'SCANNING...' : 'SCAN'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIsFullscreen((v) => !v);
              }}
              className="py-1.5 text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
              {isFullscreen ? 'EXIT FULLSCREEN' : 'FULLSCREEN'}
            </button>
          </div>
        </div>
      </div>

      {/* Main 3D Chamber Grid */}
      <div className={`py-7 ${isFullscreen ? 'flex-1 flex flex-col justify-center' : ''}`}>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
          {/* Left Editorial Telemetry Column */}
          <div className="xl:col-span-3 flex flex-col divide-y divide-white/10 border-y border-white/10 order-2 xl:order-1">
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
                  className={`relative text-left py-4 px-3 transition-colors cursor-pointer ${
                    isSelected ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                  }`}
                >
                  {isSelected && (
                    <span
                      className="absolute left-0 top-3 bottom-3 w-[2px]"
                      style={{ backgroundColor: primary }}
                    />
                  )}
                  <div className="font-mono-hud text-[9px] tracking-[0.25em] text-neutral-500 uppercase">
                    {c.title}
                  </div>
                  <div className="font-display text-xs font-bold text-white truncate mt-1">
                    {c.metric}
                  </div>
                </button>
              );
            })}

            <AnimatePresence>
              {scanPhase > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-4 px-3 font-mono-hud text-[10px] space-y-1.5 bg-white/[0.02]"
                >
                  <div className="text-emerald-400 tracking-[0.22em] uppercase">
                    {isScanning ? 'LASER SWEEP ACTIVE' : 'DIAGNOSTIC COMPLETE'}
                  </div>
                  <div className="text-neutral-300 flex justify-between">
                    <span>ALLOY INTEGRITY</span>
                    <span className="text-white">99.4%</span>
                  </div>
                  <div className="text-neutral-300 flex justify-between">
                    <span>POWER CORE</span>
                    <span className="text-white">OPTIMAL</span>
                  </div>
                  <div className="text-neutral-300 flex justify-between">
                    <span>FRACTURES</span>
                    <span className="text-white">0</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Center Interactive Sketchfab 3D Weapon Viewport */}
          <div className="xl:col-span-6 order-1 xl:order-2 flex flex-col items-center">
            <div
              className={`relative w-full overflow-hidden border border-white/15 bg-[#030305] ${
                isFullscreen ? 'h-[60vh] min-h-[420px]' : 'h-[390px] sm:h-[460px]'
              }`}
            >
              {embedSrc ? (
                <iframe
                  key={`${hero.id}-weapon-${weaponUid}-${spinParam}`}
                  src={embedSrc}
                  title={`${hero.alias} Signature Weapon 3D`}
                  allow="autoplay; fullscreen; xr-spatial-tracking"
                  allowFullScreen
                  style={iframeFilterStyle}
                  className="w-full h-full border-0 transition-[filter] duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-mono-hud text-xs text-neutral-500">
                  3D WEAPON MODEL UNAVAILABLE
                </div>
              )}

              {(visualMode === 'hologram' || visualMode === 'hero-tint') && (
                <>
                  <div
                    className="absolute inset-0 pointer-events-none opacity-35"
                    style={{
                      backgroundImage: `repeating-linear-gradient(0deg, transparent 0px, transparent 2px, ${activeAccent}22 3px)`,
                    }}
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      boxShadow: `inset 0 0 42px ${activeAccent}40`,
                    }}
                  />
                </>
              )}

              {isScanning && (
                <motion.div
                  initial={{ top: '0%' }}
                  animate={{ top: ['0%', '92%', '0%'] }}
                  transition={{ duration: 3, ease: 'easeInOut' }}
                  className="absolute inset-x-0 h-8 pointer-events-none z-20"
                  style={{
                    background: `linear-gradient(180deg, transparent, ${activeAccent}, rgba(255,255,255,0.85), ${activeAccent}, transparent)`,
                  }}
                />
              )}

              <div className="absolute top-3 left-3 right-3 pointer-events-none flex items-center justify-between font-mono-hud text-[9px] tracking-[0.22em] text-neutral-300">
                <span className="px-2 py-0.5 bg-black/80 border border-white/10">
                  {visualMode.toUpperCase()} · SPIN {spinParam}X
                </span>
                <span className="px-2 py-0.5 bg-black/80 border border-white/10">
                  {activeGear?.name?.toUpperCase() || 'ARTIFACT'}
                </span>
              </div>
            </div>

            {/* Minimal Circular Emitter Ring Base */}
            <div className="relative w-64 sm:w-96 h-10 mt-4 flex items-center justify-center pointer-events-none">
              <div
                className="absolute inset-x-4 h-6 rounded-full border opacity-60"
                style={{
                  borderColor: activeAccent,
                  transform: 'rotateX(74deg)',
                }}
              />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="w-48 sm:w-64 h-10 rounded-full border border-dashed border-white/25"
                style={{ transform: 'rotateX(75deg)' }}
              />
            </div>
          </div>

          {/* Right Editorial Telemetry Column */}
          <div className="xl:col-span-3 flex flex-col divide-y divide-white/10 border-y border-white/10 order-3">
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
                  className={`relative text-left py-4 px-3 transition-colors cursor-pointer ${
                    isSelected ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                  }`}
                >
                  {isSelected && (
                    <span
                      className="absolute left-0 top-3 bottom-3 w-[2px]"
                      style={{ backgroundColor: primary }}
                    />
                  )}
                  <div className="font-mono-hud text-[9px] tracking-[0.25em] text-neutral-500 uppercase">
                    {c.title}
                  </div>
                  <div className="font-display text-xs font-bold text-white truncate mt-1">
                    {c.metric}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Clean Editorial Spec Readout Bar */}
      <div className="py-4 border-y border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="text-xs">
          <div className="font-mono-hud text-[10px] tracking-[0.24em] text-neutral-400 uppercase mb-0.5">
            {selectedCallout.title} · {selectedCallout.metric}
          </div>
          <p className="text-neutral-200">{selectedCallout.detail}</p>
        </div>
        <div className="shrink-0 font-mono-hud text-[10px] tracking-[0.2em] text-neutral-500 uppercase md:text-right">
          {alloySpec}
        </div>
      </div>
    </section>
  );
}
