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
  { id: 'slow', label: 'SLOW', value: '0.3' },
  { id: 'fast', label: 'FAST', value: '1.2' },
  { id: 'paused', label: 'PAUSE', value: '0' },
];

const TIMEOUT_MS = 18000;

function InteractiveHdWeaponStage({
  imageUrl,
  weaponName,
  visualMode,
  activeAccent,
  isScanning,
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 12,
      ry: nx * 14,
      gx: (nx + 0.5) * 100,
      gy: (ny + 0.5) * 100,
    });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
      className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[#030305]"
      style={{ perspective: 1100 }}
    >
      <div
        className="relative w-[90%] h-[82%] border border-white/15 overflow-hidden transition-transform duration-150 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          boxShadow: `0 25px 60px rgba(0,0,0,0.85), 0 0 36px ${activeAccent}22`,
        }}
      >
        <img
          src={imageUrl}
          alt={weaponName}
          className={`w-full h-full object-cover object-center transition-all duration-300 ${
            visualMode === 'xray'
              ? 'invert contrast-150'
              : visualMode === 'raw'
                ? 'contrast-105'
                : 'brightness-95 contrast-125'
          }`}
        />

        {/* Optical Specular Glass Reflection Tracking Mouse */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.22) 0%, transparent 48%)`,
          }}
        />

        {/* Scanline / Hologram Wash Overlay */}
        {visualMode !== 'raw' && (
          <div
            className="absolute inset-0 pointer-events-none opacity-45"
            style={{
              background: `linear-gradient(180deg, ${activeAccent}24, transparent 45%, ${activeAccent}2e)`,
            }}
          />
        )}

        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, transparent 0px, transparent 2px, rgba(255,255,255,0.06) 3px)',
          }}
        />
      </div>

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
    </div>
  );
}

export function HologramInspector({ hero }) {
  const [visualMode, setVisualMode] = useState('hologram'); // 'hologram' | 'hero-tint' | 'raw' | 'xray'
  const [spinMode, setSpinMode] = useState('slow');
  const [viewMode, setViewMode] = useState('3d'); // '3d' | 'hd'
  const [isProjectionActive, setIsProjectionActive] = useState(false);
  const [useFallbackModel, setUseFallbackModel] = useState(false);
  const [hasAutoSwapped, setHasAutoSwapped] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);
  const [statusNotice, setStatusNotice] = useState('');

  const [isScanning, setIsScanning] = useState(false);
  const [scanPhase, setScanPhase] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeCalloutId, setActiveCalloutId] = useState('emitter');

  const sectionRef = useRef(null);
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

  // Lazy-mount the Sketchfab iframe only when the Armory section nears the viewport
  useEffect(() => {
    if (isProjectionActive) return;
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsProjectionActive(true);
          observer.disconnect();
        }
      },
      { rootMargin: '220px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isProjectionActive]);

  const { primary } = hero.theme;
  const activeGear = hero.gear?.[0];
  const primaryUid = hero.sketchfabWeaponUid || '';
  const fallbackUid = hero.sketchfabWeaponFallbackUid || '';
  const hasDistinctFallback = Boolean(fallbackUid && fallbackUid !== primaryUid);
  const activeUid =
    useFallbackModel && hasDistinctFallback ? fallbackUid : primaryUid;

  const spinParam = SPIN_OPTIONS.find((s) => s.id === spinMode)?.value ?? '0.3';

  // Lighter, faster Sketchfab embed parameters (no preload=1, clean HUD)
  const embedSrc = activeUid
    ? `https://sketchfab.com/models/${activeUid}/embed?autostart=1&autospin=${spinParam}&ui_theme=dark&ui_stop=0&ui_infos=0&ui_watermark=0&ui_hint=0`
    : '';

  // 18-second smart WebGL timeout with automatic swap to verified backup UID
  useEffect(() => {
    if (!isProjectionActive || viewMode !== '3d' || !activeUid || iframeLoaded || timedOut) {
      return;
    }

    const timer = setTimeout(() => {
      if (!hasAutoSwapped && hasDistinctFallback && !useFallbackModel) {
        setHasAutoSwapped(true);
        setUseFallbackModel(true);
        setIframeLoaded(false);
        setStatusNotice('PRIMARY MODEL SLOW — SWITCHED TO VERIFIED BACKUP');
      } else {
        setTimedOut(true);
        setStatusNotice('3D UPLINK TIMED OUT AFTER 18S');
      }
    }, TIMEOUT_MS);

    return () => clearTimeout(timer);
  }, [
    isProjectionActive,
    viewMode,
    activeUid,
    iframeLoaded,
    timedOut,
    hasAutoSwapped,
    hasDistinctFallback,
    useFallbackModel,
    retryNonce,
  ]);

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

  const handleRetryUplink = () => {
    soundEngine.playClick();
    setViewMode('3d');
    setIsProjectionActive(true);
    setIframeLoaded(false);
    setTimedOut(false);
    setStatusNotice('');
    setRetryNonce((n) => n + 1);
  };

  const handleSwapBackup = () => {
    if (!hasDistinctFallback) return;
    soundEngine.playClick();
    setViewMode('3d');
    setIsProjectionActive(true);
    setUseFallbackModel((prev) => !prev);
    setIframeLoaded(false);
    setTimedOut(false);
    setStatusNotice(useFallbackModel ? 'PRIMARY 3D MODEL SELECTED' : 'BACKUP 3D MODEL SELECTED');
  };

  const handleSwitchToHdView = () => {
    soundEngine.playClick();
    setViewMode('hd');
    setTimedOut(false);
    setStatusNotice('');
  };

  const alloySpec = MATERIAL_BY_HERO[hero.id] || 'Stark Adaptive Composite';
  const hdPreviewSrc = activeGear?.image || hero.portraitUrl;

  return (
    <section
      ref={sectionRef}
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
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[0.12em] text-white uppercase mt-1 flex items-center gap-3">
            <span
              className="w-4 h-[2px] inline-block"
              style={{ backgroundColor: primary }}
            />
            ARMORY // 3D WEAPON PROJECTION
          </h2>
        </div>

        {/* Slim Single Toolbar with Hairline Tabs */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-5 font-mono-hud text-[10px] tracking-[0.2em] uppercase">
          {/* Render Mode: 3D vs Interactive HD Glass Stage */}
          <div className="flex items-center gap-3 border-r border-white/10 pr-4">
            <button
              type="button"
              onClick={handleRetryUplink}
              className={`relative py-1.5 transition-colors cursor-pointer ${
                viewMode === '3d'
                  ? 'text-white'
                  : 'text-neutral-500 hover:text-neutral-200'
              }`}
            >
              3D WEBGL
              {viewMode === '3d' && (
                <span className="absolute inset-x-0 bottom-0 h-px bg-white" />
              )}
            </button>
            <button
              type="button"
              onClick={handleSwitchToHdView}
              className={`relative py-1.5 transition-colors cursor-pointer ${
                viewMode === 'hd'
                  ? 'text-white'
                  : 'text-neutral-500 hover:text-neutral-200'
              }`}
            >
              HD VIEW
              {viewMode === 'hd' && (
                <span className="absolute inset-x-0 bottom-0 h-px bg-white" />
              )}
            </button>
          </div>

          {/* Overlay Shader Modes */}
          <div className="flex items-center gap-3.5 border-r border-white/10 pr-4">
            {[
              { id: 'hologram', label: 'HOLOGRAM' },
              { id: 'hero-tint', label: 'HERO TINT' },
              { id: 'raw', label: 'RAW' },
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
          {viewMode === '3d' && (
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
                      if (isProjectionActive) {
                        setIframeLoaded(false);
                        setTimedOut(false);
                      }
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
          )}

          {/* Backup Swap, Scan & Fullscreen */}
          <div className="flex items-center gap-3.5">
            {hasDistinctFallback && (
              <button
                type="button"
                onClick={handleSwapBackup}
                className="py-1.5 text-neutral-300 hover:text-white transition-colors cursor-pointer"
              >
                {useFallbackModel ? 'PRIMARY 3D' : 'BACKUP 3D'}
              </button>
            )}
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
                  <div className="font-display text-xs font-bold tracking-[0.06em] text-white truncate mt-1">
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

          {/* Center Interactive Sketchfab 3D Weapon Viewport (Zero CSS Filters on iframe) */}
          <div className="xl:col-span-6 order-1 xl:order-2 flex flex-col items-center">
            <div
              className={`relative w-full overflow-hidden border border-white/15 bg-[#030305] ${
                isFullscreen ? 'h-[60vh] min-h-[420px]' : 'h-[390px] sm:h-[460px]'
              }`}
            >
              {viewMode === 'hd' ? (
                <InteractiveHdWeaponStage
                  imageUrl={hdPreviewSrc}
                  weaponName={activeGear?.name || hero.alias}
                  visualMode={visualMode}
                  activeAccent={activeAccent}
                  isScanning={isScanning}
                />
              ) : !isProjectionActive ? (
                /* Standby Preview Backdrop until scrolled near or clicked */
                <div className="relative w-full h-full flex items-center justify-center">
                  <img
                    src={hdPreviewSrc}
                    alt={activeGear?.name || hero.alias}
                    className="w-full h-full object-cover object-center opacity-45 contrast-115"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/70" />
                  <div className="relative z-10 flex flex-col items-center text-center px-6">
                    <span className="font-mono-hud text-[10px] tracking-[0.28em] text-neutral-400 uppercase mb-3">
                      WEBGL HOLOGRAM STANDBY
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setIsProjectionActive(true);
                      }}
                      className="px-6 py-2.5 bg-black/85 hover:bg-white text-white hover:text-black border border-white/70 font-mono-hud text-[11px] font-medium tracking-[0.24em] uppercase transition-colors cursor-pointer"
                    >
                      INITIALIZE 3D PROJECTION
                    </button>
                  </div>
                </div>
              ) : embedSrc && !timedOut ? (
                <>
                  <iframe
                    key={`${hero.id}-${activeUid}-${retryNonce}-${spinParam}`}
                    src={embedSrc}
                    title={`${hero.alias} Signature Weapon 3D`}
                    loading="lazy"
                    allow="autoplay; fullscreen; xr-spatial-tracking"
                    allowFullScreen
                    onLoad={() => {
                      setIframeLoaded(true);
                      setTimedOut(false);
                    }}
                    className="w-full h-full border-0"
                  />

                  {/* Initializing WebGL Stream Overlay (before iframe onLoad fires) */}
                  {!iframeLoaded && (
                    <div className="absolute inset-0 z-20 bg-[#040407]/95 flex flex-col items-center justify-center text-center px-6">
                      <div
                        className="w-10 h-10 rounded-full border border-white/15 border-t-white animate-spin mb-4"
                        style={{ borderTopColor: activeAccent }}
                      />
                      <p className="font-mono-hud text-[11px] tracking-[0.26em] text-white uppercase">
                        INITIALIZING 3D PROJECTION...
                      </p>
                      <p className="font-mono-hud text-[10px] tracking-[0.2em] text-neutral-400 uppercase mt-1.5">
                        {statusNotice || 'STREAMING WEBGL GEOMETRY'}
                      </p>
                      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                        {hasDistinctFallback && (
                          <button
                            type="button"
                            onClick={handleSwapBackup}
                            className="px-3.5 py-1.5 border border-white/20 hover:border-white/60 text-neutral-300 hover:text-white font-mono-hud text-[10px] tracking-[0.18em] cursor-pointer"
                          >
                            [ SWITCH BACKUP MODEL ]
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleSwitchToHdView}
                          className="px-3.5 py-1.5 border border-white/20 hover:border-white/60 text-neutral-300 hover:text-white font-mono-hud text-[10px] tracking-[0.18em] cursor-pointer"
                        >
                          [ INTERACTIVE HD VIEW ]
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                /* 18s Timeout or Missing Model Clean Recovery View */
                <div className="relative w-full h-full flex items-center justify-center">
                  <img
                    src={hdPreviewSrc}
                    alt={activeGear?.name || hero.alias}
                    className="w-full h-full object-cover object-center opacity-25"
                  />
                  <div className="absolute inset-0 bg-black/80" />
                  <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-md">
                    <p className="font-mono-hud text-[10px] tracking-[0.28em] text-amber-400 uppercase mb-2">
                      {statusNotice || '3D PROJECTION UNAVAILABLE'}
                    </p>
                    <p className="text-xs text-neutral-300 mb-5 leading-relaxed">
                      WebGL model took longer than expected to respond. Retry the uplink, swap to the backup mesh, or inspect the interactive HD plate.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2.5 font-mono-hud text-[10px] tracking-[0.16em]">
                      <button
                        type="button"
                        onClick={handleRetryUplink}
                        className="px-3.5 py-2 border border-white/50 bg-white/10 hover:bg-white hover:text-black text-white transition-colors cursor-pointer"
                      >
                        [ RETRY 3D UPLINK ]
                      </button>
                      {hasDistinctFallback && (
                        <button
                          type="button"
                          onClick={handleSwapBackup}
                          className="px-3.5 py-2 border border-white/25 hover:border-white text-neutral-200 hover:text-white transition-colors cursor-pointer"
                        >
                          [ SWITCH BACKUP MODEL ]
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleSwitchToHdView}
                        className="px-3.5 py-2 border border-white/25 hover:border-white text-neutral-200 hover:text-white transition-colors cursor-pointer"
                      >
                        [ INTERACTIVE HD VIEW ]
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Lightweight pointer-events-none Hologram Overlays (never applied on iframe CSS filter) */}
              {viewMode === '3d' && visualMode !== 'raw' && (
                <>
                  <div
                    className="absolute inset-0 pointer-events-none opacity-25 mix-blend-screen"
                    style={{
                      background:
                        visualMode === 'xray'
                          ? 'radial-gradient(circle at 50% 50%, rgba(244,63,94,0.38), rgba(15,23,42,0.55))'
                          : `radial-gradient(circle at 50% 50%, ${activeAccent}35, transparent 78%)`,
                    }}
                  />
                  <div
                    className="absolute inset-0 pointer-events-none opacity-30"
                    style={{
                      backgroundImage: `repeating-linear-gradient(0deg, transparent 0px, transparent 2px, ${activeAccent}22 3px)`,
                    }}
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      boxShadow: `inset 0 0 38px ${activeAccent}38`,
                    }}
                  />
                </>
              )}

              {isScanning && viewMode === '3d' && (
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

              <div className="absolute top-3 left-3 right-3 pointer-events-none flex items-center justify-between font-mono-hud text-[9px] tracking-[0.22em] text-neutral-300 z-30">
                <span className="px-2 py-0.5 bg-black/80 border border-white/10">
                  {viewMode === 'hd'
                    ? `HD PLATE · ${visualMode.toUpperCase()}`
                    : `${visualMode.toUpperCase()} · SPIN ${spinParam}X`}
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
                  <div className="font-display text-xs font-bold tracking-[0.06em] text-white truncate mt-1">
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
          <p className="text-neutral-200 leading-relaxed">{selectedCallout.detail}</p>
        </div>
        <div className="shrink-0 font-mono-hud text-[10px] tracking-[0.2em] text-neutral-500 uppercase md:text-right">
          {alloySpec}
        </div>
      </div>
    </section>
  );
}
