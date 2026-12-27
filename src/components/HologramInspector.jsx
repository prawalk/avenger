import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { soundEngine } from '../utils/soundEngine';

const TIMEOUT_MS = 18000;

function InteractiveHdWeaponStage({
  imageUrl,
  weaponName,
  hologramTint,
  accentColor,
  isScanning,
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 11,
      ry: nx * 13,
      gx: (nx + 0.5) * 100,
      gy: (ny + 0.5) * 100,
    });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
      className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[#050507]"
      style={{ perspective: 1100 }}
    >
      <div
        className="relative w-[92%] h-[84%] border border-white/15 overflow-hidden transition-transform duration-150 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          boxShadow: `0 25px 60px rgba(0,0,0,0.85)`,
        }}
      >
        <img
          src={imageUrl}
          alt={weaponName}
          className="w-full h-full object-cover object-center brightness-95 contrast-115"
        />

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.2) 0%, transparent 48%)`,
          }}
        />

        {hologramTint && (
          <div
            className="absolute inset-0 pointer-events-none opacity-40"
            style={{
              background: `linear-gradient(180deg, ${accentColor}24, transparent 48%, ${accentColor}2e)`,
            }}
          />
        )}

        <div
          className="absolute inset-0 pointer-events-none opacity-25"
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
            background: `linear-gradient(180deg, transparent, ${accentColor}, rgba(255,255,255,0.85), ${accentColor}, transparent)`,
          }}
        />
      )}
    </div>
  );
}

function HologramInspectorStage({ hero }) {
  const [shaderMode, setShaderMode] = useState('hologram'); // 'hologram' | 'raw'
  const [viewMode, setViewMode] = useState('3d'); // '3d' | 'hd'
  const [isProjectionActive, setIsProjectionActive] = useState(false);
  const [useFallbackModel, setUseFallbackModel] = useState(false);
  const [hasAutoSwapped, setHasAutoSwapped] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);
  const [statusNotice, setStatusNotice] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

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

  // Lazy-mount Sketchfab iframe only when scrolled near Armory section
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
  const weaponName = activeGear?.name || `${hero.alias} Signature Artifact`;

  const primaryUid = hero.sketchfabWeaponUid || '';
  const fallbackUid = hero.sketchfabWeaponFallbackUid || '';
  const hasDistinctFallback = Boolean(fallbackUid && fallbackUid !== primaryUid);
  const activeUid =
    useFallbackModel && hasDistinctFallback ? fallbackUid : primaryUid;

  const embedSrc = activeUid
    ? `https://sketchfab.com/models/${activeUid}/embed?autostart=1&transparent=1&autospin=0.3&ui_theme=dark&ui_stop=0&ui_infos=0&ui_watermark=0&ui_hint=0`
    : '';

  // 18s smart timeout -> auto-swap to verified backup UID if available
  useEffect(() => {
    if (!isProjectionActive || viewMode !== '3d' || !activeUid || iframeLoaded || timedOut) {
      return;
    }

    const timer = setTimeout(() => {
      if (!hasAutoSwapped && hasDistinctFallback && !useFallbackModel) {
        setHasAutoSwapped(true);
        setUseFallbackModel(true);
        setIframeLoaded(false);
        setStatusNotice('PRIMARY STREAM SLOW — SWITCHED TO BACKUP 3D MODEL');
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

  const handleRunScan = () => {
    if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    soundEngine.playDiagnosticScan?.();
    setIsScanning(true);
    scanTimerRef.current = setTimeout(() => {
      setIsScanning(false);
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
    setStatusNotice(
      useFallbackModel ? 'PRIMARY 3D MODEL SELECTED' : 'BACKUP 3D MODEL SELECTED'
    );
  };

  const handleSwitchToHd = () => {
    soundEngine.playClick();
    setViewMode('hd');
    setTimedOut(false);
    setStatusNotice('');
  };

  const hdPreviewSrc = activeGear?.image || hero.portraitUrl;
  const hologramActive = shaderMode === 'hologram';
  const overlayAccent = '#38bdf8';

  return (
    <section
      ref={sectionRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#020203]/98 backdrop-blur-2xl flex flex-col justify-center p-4 sm:p-8'
          : 'border-t border-white/10 pt-10 mt-14'
      }
    >
      <div className="max-w-4xl w-full mx-auto">
        {/* Clean Centered Header & Minimal Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/10 mb-6">
          <div>
            <p className="font-mono-hud text-[10px] tracking-[0.3em] text-neutral-500 uppercase">
              3D WEAPON PROJECTION
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[0.08em] text-white uppercase mt-1 flex items-center gap-3">
              <span
                className="w-4 h-[2px] inline-block"
                style={{ backgroundColor: primary }}
              />
              {weaponName}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-5 font-mono-hud text-[10px] tracking-[0.2em] uppercase">
            <div className="flex items-center gap-3.5 border-r border-white/10 pr-4">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setViewMode('3d');
                  setShaderMode('hologram');
                }}
                className={`relative py-1.5 cursor-pointer transition-colors ${
                  viewMode === '3d' && hologramActive
                    ? 'text-white'
                    : 'text-neutral-500 hover:text-neutral-200'
                }`}
              >
                HOLOGRAM
                {viewMode === '3d' && hologramActive && (
                  <span className="absolute inset-x-0 bottom-0 h-px bg-white" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setViewMode('3d');
                  setShaderMode('raw');
                }}
                className={`relative py-1.5 cursor-pointer transition-colors ${
                  viewMode === '3d' && !hologramActive
                    ? 'text-white'
                    : 'text-neutral-500 hover:text-neutral-200'
                }`}
              >
                RAW 3D
                {viewMode === '3d' && !hologramActive && (
                  <span className="absolute inset-x-0 bottom-0 h-px bg-white" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-4">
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
                onClick={handleRunScan}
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

        {/* Centered Widescreen 3D Weapon Viewport */}
        <div
          className={`relative w-full overflow-hidden border border-white/15 bg-[#050507] ${
            isFullscreen ? 'h-[70vh] min-h-[420px]' : 'aspect-video min-h-[340px]'
          }`}
        >
          {viewMode === 'hd' ? (
            <InteractiveHdWeaponStage
              imageUrl={hdPreviewSrc}
              weaponName={weaponName}
              hologramTint={hologramActive}
              accentColor={overlayAccent}
              isScanning={isScanning}
            />
          ) : !isProjectionActive ? (
            <div className="relative w-full h-full flex items-center justify-center bg-[#050507]">
              <img
                src={hdPreviewSrc}
                alt={weaponName}
                className="w-full h-full object-cover object-center opacity-40"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/70" />
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setIsProjectionActive(true);
                }}
                className="relative z-10 px-6 py-2.5 bg-black/85 hover:bg-white text-white hover:text-black border border-white/60 font-mono-hud text-[11px] tracking-[0.24em] uppercase transition-colors cursor-pointer"
              >
                INITIALIZE 3D PROJECTION
              </button>
            </div>
          ) : !timedOut ? (
            <>
              <iframe
                key={`${hero.id}-${activeUid}-${retryNonce}`}
                src={embedSrc}
                title={`${hero.alias} — ${weaponName}`}
                loading="lazy"
                allow="autoplay; fullscreen; xr-spatial-tracking"
                allowFullScreen
                onLoad={() => {
                  setIframeLoaded(true);
                  setTimedOut(false);
                }}
                className="w-full h-full border-0 bg-[#050507]"
              />

              {!iframeLoaded && (
                <div className="absolute inset-0 z-20 bg-[#050507]/96 flex flex-col items-center justify-center text-center px-6">
                  <div
                    className="w-9 h-9 rounded-full border border-white/15 border-t-sky-300 animate-spin mb-4"
                  />
                  <p className="font-mono-hud text-[11px] tracking-[0.24em] text-white uppercase">
                    INITIALIZING 3D PROJECTION...
                  </p>
                  <p className="font-mono-hud text-[10px] tracking-[0.18em] text-neutral-400 uppercase mt-1.5">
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
                      onClick={handleSwitchToHd}
                      className="px-3.5 py-1.5 border border-white/20 hover:border-white/60 text-neutral-300 hover:text-white font-mono-hud text-[10px] tracking-[0.18em] cursor-pointer"
                    >
                      [ INTERACTIVE HD VIEW ]
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="relative w-full h-full flex items-center justify-center bg-[#050507]">
              <img
                src={hdPreviewSrc}
                alt={weaponName}
                className="w-full h-full object-cover object-center opacity-25"
              />
              <div className="absolute inset-0 bg-black/80" />
              <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-md">
                <p className="font-mono-hud text-[10px] tracking-[0.26em] text-amber-400 uppercase mb-2">
                  {statusNotice || '3D PROJECTION TIMED OUT'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5 mt-3 font-mono-hud text-[10px] tracking-[0.16em]">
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
                    onClick={handleSwitchToHd}
                    className="px-3.5 py-2 border border-white/25 hover:border-white text-neutral-200 hover:text-white transition-colors cursor-pointer"
                  >
                    [ INTERACTIVE HD VIEW ]
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Subtle Darkening & Hologram Overlay (never on iframe CSS filter) */}
          {viewMode === '3d' && hologramActive && (
            <>
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, rgba(56,189,248,0.12) 0%, rgba(5,5,7,0.42) 85%)',
                }}
              />
              <div
                className="absolute inset-0 pointer-events-none opacity-25"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, transparent 0px, transparent 2px, rgba(56,189,248,0.18) 3px)',
                }}
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  boxShadow: 'inset 0 0 42px rgba(5,5,7,0.85)',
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
                background: `linear-gradient(180deg, transparent, ${overlayAccent}, rgba(255,255,255,0.85), ${overlayAccent}, transparent)`,
              }}
            />
          )}
        </div>
      </div>
    </section>
  );
}

export function HologramInspector({ hero }) {
  if (!hero?.sketchfabWeaponUid) {
    return null;
  }
  return <HologramInspectorStage key={hero.id} hero={hero} />;
}
