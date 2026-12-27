import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Play,
  Square,
  Sparkles,
  Maximize2,
  X,
  Pause,
} from 'lucide-react';
import { HEROES_DATA } from '../data/heroesData';
import { HeroPortrait } from './HeroArtwork';
import { HologramInspector } from './HologramInspector';
import { HeroTacticalModule } from './HeroTacticalModule';
import { soundEngine } from '../utils/soundEngine';

const RADAR_AXES = [
  { key: 'strength', label: 'STR' },
  { key: 'speed', label: 'SPD' },
  { key: 'intelligence', label: 'INT' },
  { key: 'combat', label: 'CMB' },
  { key: 'energy', label: 'ENG' },
  { key: 'durability', label: 'DUR' },
];

function computeHexVertex(index, valuePct, radius, cx, cy) {
  const angle = (index / 6) * Math.PI * 2 - Math.PI / 2;
  const r = (Math.max(8, valuePct) / 100) * radius;
  return {
    x: cx + Math.cos(angle) * r,
    y: cy + Math.sin(angle) * r,
  };
}

function buildHexPoints(stats, radius = 92, cx = 140, cy = 140) {
  return RADAR_AXES.map(({ key }, i) => {
    const pt = computeHexVertex(i, stats?.[key] ?? 75, radius, cx, cy);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');
}

function GearSvgIcon({ type, primary, accent }) {
  switch (type) {
    case 'shield':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10">
          <circle cx="32" cy="32" r="26" fill="#dc2626" stroke="#f8fafc" strokeWidth="2" />
          <circle cx="32" cy="32" r="19" fill="#f8fafc" />
          <circle cx="32" cy="32" r="13" fill="#dc2626" />
          <circle cx="32" cy="32" r="8" fill="#1d4ed8" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10">
          <polygon points="32,6 56,20 56,44 32,58 8,44 8,20" fill={`${primary}22`} stroke={primary} strokeWidth="2.5" />
          <circle cx="32" cy="32" r="9" fill={accent} />
        </svg>
      );
  }
}

function WeaponImage({ item, primary, accent, className = 'w-full h-full object-cover' }) {
  const [failed, setFailed] = useState(false);

  if (item.image && !failed) {
    return (
      <img
        src={item.image}
        alt={item.name}
        loading="lazy"
        className={className}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center bg-black">
      <GearSvgIcon type={item.icon} primary={primary} accent={accent} />
    </div>
  );
}

function QuoteAudioVisualizer({ isPlaying, primary, secondary }) {
  const [bars, setBars] = useState(() => Array(14).fill(18));

  useEffect(() => {
    if (!isPlaying) return;
    let animId;
    const freqData = new Uint8Array(32);

    const tick = () => {
      const active = soundEngine.getQuoteFrequencyData(freqData);
      if (active) {
        const next = [];
        for (let i = 0; i < 14; i++) {
          const val = freqData[i] || 0;
          next.push(Math.max(14, Math.min(100, Math.round((val / 255) * 100))));
        }
        setBars(next);
      } else {
        const t = performance.now() * 0.01;
        setBars(
          Array.from({ length: 14 }, (_, i) =>
            Math.round(28 + 38 * Math.abs(Math.sin(t + i * 0.55)))
          )
        );
      }
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying]);

  return (
    <div
      className="flex items-end gap-[3px] h-9 px-2.5 py-1.5 bg-black/50 border border-white/10"
      aria-hidden="true"
    >
      {bars.map((pct, i) => (
        <span
          key={i}
          className="w-px transition-[height] duration-75"
          style={{
            height: `${isPlaying ? pct : 18 + (i % 3) * 8}%`,
            background: `linear-gradient(to top, ${primary}, ${secondary})`,
            opacity: isPlaying ? 0.95 : 0.35,
          }}
        />
      ))}
    </div>
  );
}

const SLIDE_INTERVAL_MS = 5000;

function HeroGalleryShowcase({ hero, parallax, activeAccent }) {
  const images =
    hero.gallery && hero.gallery.length > 0 ? hero.gallery : [hero.portraitUrl];
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedMap, setFailedMap] = useState({});

  const safeIdx = activeIdx % images.length;
  const currentSrc = images[safeIdx];

  useEffect(() => {
    if (isPaused || images.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((i) => (i + 1) % images.length);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isPaused, images.length]);

  const markFailed = (idx) => {
    setFailedMap((prev) => ({ ...prev, [idx]: true }));
  };

  return (
    <div className="lg:col-span-5 flex flex-col gap-3">
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="group relative aspect-[16/10] w-full border border-white/15 overflow-hidden bg-black"
      >
        <motion.div
          animate={{
            x: parallax.x * -0.35,
            y: parallax.y * -0.35,
            scale: 1.03,
          }}
          transition={{ type: 'spring', stiffness: 110, damping: 20 }}
          className="absolute inset-0"
        >
          <AnimatePresence mode="sync" initial={false}>
            <motion.div
              key={`${hero.id}-slide-${safeIdx}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75, ease: 'easeInOut' }}
              className="absolute inset-0"
            >
              {failedMap[safeIdx] ? (
                <HeroPortrait
                  hero={hero}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <motion.img
                  src={currentSrc}
                  alt={`${hero.alias} MCU archive still ${safeIdx + 1}`}
                  initial={{ scale: 1 }}
                  animate={{ scale: isPaused ? 1.04 : 1.09 }}
                  transition={{
                    duration: isPaused ? 0.5 : SLIDE_INTERVAL_MS / 1000 + 0.4,
                    ease: 'easeOut',
                  }}
                  onError={() => markFailed(safeIdx)}
                  className="w-full h-full object-cover object-center"
                />
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, transparent 50%, rgba(0, 0, 0, 0.72) 100%)',
          }}
        />

        <div className="absolute top-3 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2 text-[10px] font-mono-hud tracking-[0.22em] pointer-events-none">
          <span className="px-2 py-0.5 bg-black/80 border border-white/10 text-neutral-300">
            {hero.code} · {String(safeIdx + 1).padStart(2, '0')}/
            {String(images.length).padStart(2, '0')}
          </span>
          <span className="px-2 py-0.5 bg-black/80 border border-white/10 text-neutral-300 flex items-center gap-1">
            {isPaused ? (
              <>
                <Pause className="w-3 h-3" /> PAUSED
              </>
            ) : (
              hero.threatLevel
            )}
          </span>
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveIdx((i) => (i - 1 + images.length) % images.length);
              }}
              aria-label="Previous hero still"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-black/75 hover:bg-black border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveIdx((i) => (i + 1) % images.length);
              }}
              aria-label="Next hero still"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-black/75 hover:bg-black border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {images.length > 1 && (
          <div className="absolute bottom-3 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2">
            <span className="font-mono-hud text-[9px] tracking-[0.26em] uppercase text-neutral-300 bg-black/75 px-2 py-0.5 border border-white/10">
              {hero.category}
            </span>
            <div className="flex items-center gap-1.5 px-2 py-1 bg-black/75 border border-white/10">
              {images.map((_, idx) => {
                const isActive = idx === safeIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveIdx(idx);
                    }}
                    aria-label={`View gallery photo ${idx + 1}`}
                    className="h-1 transition-all cursor-pointer"
                    style={{
                      width: isActive ? 16 : 6,
                      backgroundColor: isActive ? activeAccent : 'rgba(255,255,255,0.28)',
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {images.length > 1 && (
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10 z-20 overflow-hidden">
            <motion.div
              key={`${hero.id}-bar-${safeIdx}-${isPaused ? 'pause' : 'run'}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: isPaused ? 0 : 1 }}
              transition={{
                duration: isPaused ? 0 : SLIDE_INTERVAL_MS / 1000,
                ease: 'linear',
              }}
              className="h-full w-full"
              style={{
                transformOrigin: 'left',
                backgroundColor: activeAccent,
              }}
            />
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2">
          {images.map((src, idx) => {
            const isActive = idx === safeIdx;
            return (
              <button
                key={`${hero.id}-thumb-${idx}`}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveIdx(idx);
                }}
                aria-label={`Select photo ${idx + 1}`}
                className="group relative aspect-video overflow-hidden border transition-all cursor-pointer bg-black"
                style={{
                  borderColor: isActive ? activeAccent : 'rgba(255,255,255,0.12)',
                  opacity: isActive ? 1 : 0.5,
                }}
              >
                {failedMap[idx] ? (
                  <HeroPortrait
                    hero={hero}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <img
                    src={src}
                    alt={`${hero.alias} thumbnail ${idx + 1}`}
                    loading="lazy"
                    onError={() => markFailed(idx)}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function HeroDossier({
  hero,
  onBack,
  onPrev,
  onNext,
  onReplaySignature,
  onSelectHero,
  fxOnSwitch,
  onToggleFxOnSwitch,
}) {
  const eras = useMemo(() => {
    if (hero.eras && hero.eras.length > 0) return hero.eras;
    return [
      {
        id: 'default',
        label: 'MCU STANDARD',
        stamp: 'ARCHIVE TELEMETRY LOCKED',
        accent: hero.theme.primary,
        stats: { ...hero.stats, durability: 85 },
      },
    ];
  }, [hero]);

  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [eraIdx, setEraIdx] = useState(Math.max(0, eras.length - 1));
  const [signalPulseNonce, setSignalPulseNonce] = useState(0);
  const [selectedGearIdx, setSelectedGearIdx] = useState(0);
  const [inspectedGearIdx, setInspectedGearIdx] = useState(null);

  useEffect(() => {
    soundEngine.playDossierReveal();
    return () => {
      soundEngine.stopQuoteSpeech();
    };
  }, [hero.id]);

  useEffect(() => {
    if (inspectedGearIdx === null) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setInspectedGearIdx(null);
      } else if (e.key === 'ArrowRight') {
        setInspectedGearIdx((i) => (i === null ? null : (i + 1) % hero.gear.length));
      } else if (e.key === 'ArrowLeft') {
        setInspectedGearIdx((i) =>
          i === null ? null : (i - 1 + hero.gear.length) % hero.gear.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedGearIdx, hero.gear.length]);

  const activeEra = eras[eraIdx % eras.length] || eras[0];
  const { primary, secondary, accent } = hero.theme;
  const activeAccent = activeEra?.accent || primary;

  const radarPointsStr = useMemo(
    () => buildHexPoints(activeEra.stats, 88, 140, 140),
    [activeEra]
  );

  const handleMouseMove = (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 24;
    const y = (e.clientY / window.innerHeight - 0.5) * 24;
    setParallax({ x, y });
  };

  const handleToggleQuote = () => {
    if (isSpeaking) {
      soundEngine.stopQuoteSpeech();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      soundEngine.playQuote(hero, () => setIsSpeaking(false));
    }
  };

  const handleTestSignal = () => {
    soundEngine.playDiagnosticScan?.();
    setSignalPulseNonce((n) => n + 1);
  };

  const { scrollY } = useScroll();
  const bgParallaxY = useTransform(scrollY, [0, 1800], [0, -140]);
  const watermarkY = useTransform(scrollY, [0, 1800], [0, 110]);
  const backdropStill = hero.gallery?.[0] || hero.portraitUrl;

  return (
    <motion.div
      key={hero.id}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      onMouseMove={handleMouseMove}
      className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-10"
    >
      {/* Fixed Cinema-Grade Scroll-Parallax Dossier Backdrop */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-black">
        <motion.div style={{ y: bgParallaxY }} className="absolute inset-0 scale-110">
          <img
            src={backdropStill}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center grayscale blur-[14px] opacity-[0.1]"
            style={{
              WebkitMaskImage:
                'radial-gradient(ellipse 75% 70% at 50% 42%, black 20%, transparent 90%)',
              maskImage:
                'radial-gradient(ellipse 75% 70% at 50% 42%, black 20%, transparent 90%)',
            }}
          />
        </motion.div>

        <motion.div
          style={{ y: watermarkY }}
          className="absolute inset-x-0 top-[14%] flex justify-center overflow-hidden"
        >
          <div
            className="font-display font-black uppercase tracking-[0.2em] text-white/[0.035] whitespace-nowrap select-none"
            style={{ fontSize: 'clamp(4rem, 16vw, 15rem)' }}
          >
            {hero.alias}
          </div>
        </motion.div>
      </div>

      {/* Top Dossier Navigation Hairline */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-7 pb-4 border-b border-white/10">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onBack();
          }}
          className="flex items-center gap-2.5 font-mono-hud text-[11px] tracking-[0.24em] uppercase text-neutral-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO STAGE</span>
        </button>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6 font-mono-hud text-[10px] tracking-[0.22em] uppercase">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onReplaySignature();
            }}
            className="flex items-center gap-1.5 text-neutral-300 hover:text-white transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: activeAccent }} />
            <span>REPLAY SEQUENCE</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onToggleFxOnSwitch();
            }}
            className="hidden md:flex items-center gap-1.5 text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            <span>SWITCH FX: {fxOnSwitch ? 'ON' : 'INSTANT'}</span>
          </button>

          <div className="flex items-center gap-2 pl-2 border-l border-white/10">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onPrev();
              }}
              aria-label="Previous Hero"
              className="p-1.5 text-neutral-400 hover:text-white border border-white/10 hover:border-white/30 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNext();
              }}
              aria-label="Next Hero"
              className="p-1.5 text-neutral-400 hover:text-white border border-white/10 hover:border-white/30 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Spotlight + Interactive Era Radar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start mb-8">
        <HeroGalleryShowcase
          key={hero.id}
          hero={hero}
          parallax={parallax}
          activeAccent={activeAccent}
        />

        {/* Right: Crisp Identity Tagline, Era Switcher + Live Morphing Hex Radar, Voice Trigger */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Open Identity Header + Single Crisp Tagline */}
          <div
            className="relative pl-5 border-l-2 transition-colors duration-300"
            style={{ borderColor: activeAccent }}
          >
            <h1
              className="font-display font-extrabold uppercase text-white leading-[0.95] tracking-[0.08em]"
              style={{ fontSize: 'clamp(2.2rem, 4.4vw, 3.6rem)' }}
            >
              {hero.alias}
            </h1>
            <p className="font-display text-xs sm:text-sm font-medium tracking-[0.26em] text-neutral-400 uppercase mt-2">
              {hero.realName}
            </p>
            <p className="font-body text-sm sm:text-base text-neutral-300 mt-3 max-w-xl">
              {hero.bio}
            </p>
          </div>

          {/* Interactive Era Switcher + Morphing Hexagonal Power Radar */}
          <div className="border border-white/10 bg-[#040406] p-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="font-mono-hud text-[10px] tracking-[0.26em] text-neutral-500 uppercase">
                  ERA TELEMETRY SWITCH
                </span>
                <button
                  type="button"
                  onClick={handleTestSignal}
                  className="px-2.5 py-1 border border-white/15 hover:border-white/50 font-mono-hud text-[9px] tracking-[0.22em] text-neutral-300 hover:text-white uppercase transition-colors cursor-pointer"
                >
                  TEST SIGNAL
                </button>
              </div>

              <div className="flex flex-col gap-1.5">
                {eras.map((era, idx) => {
                  const isActive = idx === eraIdx % eras.length;
                  return (
                    <button
                      key={era.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setEraIdx(idx);
                      }}
                      className={`relative text-left px-3.5 py-2.5 border transition-colors cursor-pointer flex items-center justify-between ${
                        isActive
                          ? 'bg-white/[0.06] border-white/40 text-white'
                          : 'bg-black/50 border-white/10 text-neutral-400 hover:text-white'
                      }`}
                    >
                      <span className="font-display text-xs font-semibold tracking-[0.14em] uppercase">
                        {era.label}
                      </span>
                      {isActive && (
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: activeAccent }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div
                className="pl-3 py-1 border-l-2 font-mono-hud text-[10px] tracking-[0.22em] text-neutral-200 uppercase"
                style={{ borderColor: activeAccent }}
              >
                {activeEra.stamp}
              </div>
            </div>

            {/* Minimalist Monochrome SVG Hexagonal Power Radar */}
            <div className="md:col-span-6 flex items-center justify-center relative">
              <svg viewBox="0 0 280 280" className="w-60 h-60 sm:w-64 sm:h-64 overflow-visible">
                {/* Concentric Hex Rings */}
                {[33, 66, 100].map((pct) => (
                  <polygon
                    key={pct}
                    points={RADAR_AXES.map((_, i) => {
                      const pt = computeHexVertex(i, pct, 88, 140, 140);
                      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                    }).join(' ')}
                    fill="none"
                    stroke="rgba(255,255,255,0.09)"
                    strokeWidth="1"
                  />
                ))}

                {/* Radial Axes */}
                {RADAR_AXES.map((axis, i) => {
                  const outer = computeHexVertex(i, 100, 88, 140, 140);
                  const lbl = computeHexVertex(i, 122, 88, 140, 140);
                  const val = activeEra.stats?.[axis.key] ?? 0;
                  return (
                    <g key={axis.key}>
                      <line
                        x1="140"
                        y1="140"
                        x2={outer.x}
                        y2={outer.y}
                        stroke="rgba(255,255,255,0.09)"
                        strokeWidth="1"
                      />
                      <text
                        x={lbl.x}
                        y={lbl.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className="fill-neutral-400 font-mono-hud text-[9px] tracking-[0.14em]"
                      >
                        {axis.label} {val}
                      </text>
                    </g>
                  );
                })}

                {/* Optical Test Signal Flash Ring */}
                {signalPulseNonce > 0 && (
                  <motion.circle
                    key={signalPulseNonce}
                    cx="140"
                    cy="140"
                    initial={{ r: 10, opacity: 0.9 }}
                    animate={{ r: 106, opacity: 0 }}
                    transition={{ duration: 0.75, ease: 'easeOut' }}
                    fill="none"
                    stroke={activeAccent}
                    strokeWidth="1.5"
                  />
                )}

                {/* Morphing Hexagonal Data Polygon */}
                <motion.polygon
                  animate={{ points: radarPointsStr }}
                  transition={{ type: 'spring', stiffness: 170, damping: 24 }}
                  fill="rgba(255,255,255,0.12)"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />

                {/* Vertex Nodes */}
                {RADAR_AXES.map(({ key }, i) => {
                  const pt = computeHexVertex(i, activeEra.stats?.[key] ?? 0, 88, 140, 140);
                  return (
                    <motion.circle
                      key={key}
                      animate={{ cx: pt.x, cy: pt.y }}
                      transition={{ type: 'spring', stiffness: 170, damping: 24 }}
                      r="3"
                      fill={activeAccent}
                      stroke="#ffffff"
                      strokeWidth="1"
                    />
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Open Quote Transmission + Visualizer */}
          <div className="py-4 border-y border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="font-mono-hud text-[9px] tracking-[0.28em] text-neutral-500 uppercase mb-1">
                VOICE TRANSMISSION
              </p>
              <blockquote className="font-display text-base sm:text-lg font-semibold text-white leading-snug">
                “{hero.quote}”
              </blockquote>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <QuoteAudioVisualizer
                isPlaying={isSpeaking}
                primary={activeAccent}
                secondary={secondary}
              />

              <button
                type="button"
                onClick={handleToggleQuote}
                className="flex items-center gap-2 px-4 py-2 border font-mono-hud text-[10px] tracking-[0.24em] uppercase transition-colors cursor-pointer"
                style={{
                  borderColor: isSpeaking ? activeAccent : 'rgba(255,255,255,0.25)',
                  backgroundColor: isSpeaking ? activeAccent : 'transparent',
                  color: isSpeaking ? '#000000' : '#ffffff',
                }}
              >
                {isSpeaking ? (
                  <>
                    <Square className="w-3 h-3 fill-current" />
                    <span>STOP</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" />
                    <span>PLAY QUOTE</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Field Snapshot Bar (4 single-value micro-tags) */}
      <section className="grid grid-cols-2 sm:grid-cols-4 border-y border-white/10 divide-y sm:divide-y-0 sm:divide-x divide-white/10 mb-10">
        {[
          { label: 'FIRST APPEARANCE', value: hero.firstAppearance },
          { label: 'AFFILIATION', value: hero.affiliation },
          { label: 'PRIMARY BASE', value: hero.primaryBase || hero.category },
          { label: 'STATUS', value: hero.status },
        ].map((item) => (
          <div key={item.label} className="py-3.5 px-4">
            <div className="font-mono-hud text-[9px] tracking-[0.26em] text-neutral-500 uppercase">
              {item.label}
            </div>
            <div className="font-display text-xs sm:text-sm font-semibold tracking-[0.06em] text-white mt-1 truncate">
              {item.value}
            </div>
          </div>
        ))}
      </section>

      {/* Minimal Visual Appearances Strip (YEAR · FILM only) */}
      {hero.timeline && hero.timeline.length > 0 && (
        <section className="mb-12">
          <div className="font-mono-hud text-[10px] tracking-[0.28em] text-neutral-500 uppercase mb-3">
            KEY MCU APPEARANCES
          </div>
          <div className="flex flex-wrap gap-2">
            {hero.timeline.map((ev, idx) => (
              <div
                key={`${ev.year}-${ev.film}-${idx}`}
                className="px-3.5 py-2 border border-white/10 bg-white/[0.02] flex items-center gap-2.5"
              >
                <span
                  className="font-mono-hud text-[10px] tracking-[0.2em]"
                  style={{ color: activeAccent }}
                >
                  {ev.year}
                </span>
                <span className="text-neutral-600">·</span>
                <span className="font-display text-[11px] font-semibold tracking-[0.12em] uppercase text-neutral-200">
                  {ev.film}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Weapons & Signature Gear — Visual Image + Name + 1 Tight Stat Line Only */}
      <section className="border-t border-white/10 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-2 pb-4 border-b border-white/10 mb-6">
          <div>
            <p className="font-mono-hud text-[10px] tracking-[0.32em] text-neutral-500 uppercase">
              ARMORY &amp; ARTIFACTS
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[0.08em] text-white uppercase mt-1 flex items-center gap-3">
              <span
                className="w-4 h-[2px] inline-block"
                style={{ backgroundColor: activeAccent }}
              />
              WEAPONS &amp; SIGNATURE GEAR
            </h2>
          </div>
          <span className="font-mono-hud text-[10px] tracking-[0.22em] text-neutral-500 uppercase">
            SELECT TO INSPECT
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {hero.gear.map((item, idx) => {
            const isActive = selectedGearIdx === idx;
            return (
              <motion.button
                key={item.name}
                type="button"
                whileHover={{ y: -3 }}
                onClick={() => {
                  soundEngine.playClick();
                  soundEngine.playHover(720 + idx * 90);
                  setSelectedGearIdx(idx);
                  setInspectedGearIdx(idx);
                }}
                className="group text-left border transition-colors duration-300 cursor-pointer relative flex flex-col bg-[#040406]"
                style={{
                  borderColor: isActive ? activeAccent : 'rgba(255,255,255,0.1)',
                }}
              >
                <div className="relative aspect-video w-full overflow-hidden bg-black">
                  <WeaponImage
                    item={item}
                    primary={activeAccent}
                    accent={accent}
                    className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(to top, #040406 4%, transparent 50%)',
                    }}
                  />
                  <span className="absolute top-3 right-3 z-10 px-2 py-0.5 text-[9px] font-mono-hud tracking-[0.2em] uppercase border border-white/15 bg-black/80 text-neutral-300">
                    {item.type}
                  </span>
                  <span className="absolute bottom-2.5 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1 px-2 py-0.5 bg-black/85 border border-white/20 text-[9px] font-mono-hud tracking-[0.2em] text-white">
                    <Maximize2 className="w-3 h-3" />
                    INSPECT
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <h3 className="font-display text-base font-bold tracking-[0.04em] text-white">
                    {item.name}
                  </h3>
                  <div className="pt-2.5 border-t border-white/10 font-mono-hud text-[10px] tracking-[0.18em] text-neutral-400 uppercase">
                    {item.specs}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Armory 3D Weapon Projection */}
      <HologramInspector key={`holo-${hero.id}`} hero={hero} />

      {/* Hero-Specific Interactive Tactical Console */}
      <HeroTacticalModule key={`tac-${hero.id}`} hero={hero} onSelectHero={onSelectHero} />

      {/* Compact Allies Portrait Chips & Rivals Chips */}
      {(hero.allies || hero.rivals) && (
        <section className="border-t border-white/10 pt-10 mt-14">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div>
              <p className="font-mono-hud text-[10px] tracking-[0.32em] text-neutral-500 uppercase mb-4">
                ALLIED OPERATIVES
              </p>
              <div className="flex flex-wrap gap-2.5">
                {(hero.allies || []).map((allyId) => {
                  const ally = HEROES_DATA.find((h) => h.id === allyId);
                  if (!ally) return null;
                  return (
                    <button
                      key={ally.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onSelectHero?.(ally);
                      }}
                      className="group flex items-center gap-2.5 pr-3.5 pl-1.5 py-1.5 bg-black hover:bg-white/[0.06] border border-white/15 hover:border-white/40 transition-colors cursor-pointer"
                    >
                      <div className="w-7 h-7 overflow-hidden border border-white/15">
                        <HeroPortrait
                          hero={ally}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <span className="font-display text-[11px] font-semibold tracking-[0.08em] uppercase text-neutral-300 group-hover:text-white">
                        {ally.alias}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="font-mono-hud text-[10px] tracking-[0.32em] text-neutral-500 uppercase mb-4">
                KNOWN ADVERSARIES
              </p>
              <div className="flex flex-wrap gap-2.5">
                {(hero.rivals || []).map((rival) => (
                  <span
                    key={rival}
                    className="px-3.5 py-2 border-l-2 border-rose-500/70 bg-white/[0.02] font-display text-[11px] font-semibold tracking-[0.12em] uppercase text-neutral-300"
                  >
                    {rival}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Weapon Inspection Lightbox Modal */}
      <AnimatePresence>
        {inspectedGearIdx !== null && hero.gear[inspectedGearIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setInspectedGearIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 8 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl border border-white/20 bg-[#050507] overflow-hidden"
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-black">
                <span className="font-mono-hud text-[10px] tracking-[0.26em] uppercase text-neutral-300">
                  {hero.alias} · ARMORY PLATE
                </span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setInspectedGearIdx(null);
                  }}
                  aria-label="Close weapon inspection"
                  className="p-1.5 border border-white/15 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative aspect-video w-full max-h-[380px] bg-black overflow-hidden mx-auto">
                <WeaponImage
                  item={hero.gear[inspectedGearIdx]}
                  primary={activeAccent}
                  accent={accent}
                  className="w-full h-full object-cover object-center"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(to top, #050507 4%, transparent 45%)',
                  }}
                />
                <span className="absolute top-4 left-4 px-2.5 py-1 text-[10px] font-mono-hud tracking-[0.24em] uppercase border border-white/20 bg-black/80 text-white">
                  {hero.gear[inspectedGearIdx].type}
                </span>
              </div>

              <div className="p-6 sm:p-8 bg-[#050507]">
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white uppercase mb-3">
                  {hero.gear[inspectedGearIdx].name}
                </h3>

                <div
                  className="p-4 border-l-2 bg-white/[0.02] font-mono-hud text-xs mb-6"
                  style={{ borderColor: activeAccent }}
                >
                  <div className="text-[9px] tracking-[0.25em] text-neutral-500 uppercase mb-1">
                    SPECIFICATION
                  </div>
                  <div className="text-white">
                    {hero.gear[inspectedGearIdx].specs}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <span className="font-mono-hud text-[10px] tracking-[0.22em] text-neutral-500">
                    MODULE {inspectedGearIdx + 1} OF {hero.gear.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setInspectedGearIdx(
                          (inspectedGearIdx - 1 + hero.gear.length) % hero.gear.length
                        );
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 border border-white/15 hover:border-white/40 text-[10px] font-mono-hud tracking-widest text-neutral-300 hover:text-white cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      PREV
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setInspectedGearIdx((inspectedGearIdx + 1) % hero.gear.length);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 border border-white/15 hover:border-white/40 text-[10px] font-mono-hud tracking-widest text-neutral-300 hover:text-white cursor-pointer"
                    >
                      NEXT
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
