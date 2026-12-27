import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Play,
  Square,
  Sparkles,
  Film,
  Maximize2,
  X,
  Pause,
} from 'lucide-react';
import { HEROES_DATA } from '../data/heroesData';
import { HeroPortrait } from './HeroArtwork';
import { HologramInspector } from './HologramInspector';
import { HeroTacticalModule } from './HeroTacticalModule';
import { soundEngine } from '../utils/soundEngine';

function GearSvgIcon({ type, primary, accent }) {
  switch (type) {
    case 'shield':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10">
          <circle cx="32" cy="32" r="26" fill="#dc2626" stroke="#f8fafc" strokeWidth="2" />
          <circle cx="32" cy="32" r="19" fill="#f8fafc" />
          <circle cx="32" cy="32" r="13" fill="#dc2626" />
          <circle cx="32" cy="32" r="8" fill="#1d4ed8" />
          <polygon points="32,25 34,30 39,30 35,33 36,38 32,35 28,38 29,33 25,30 30,30" fill="#fff" />
        </svg>
      );
    case 'reactor':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10">
          <polygon points="32,8 52,22 44,50 20,50 12,22" fill="none" stroke={primary} strokeWidth="3" />
          <circle cx="32" cy="31" r="10" fill={accent} />
          <circle cx="32" cy="31" r="15" fill="none" stroke={primary} strokeWidth="2" strokeDasharray="4 3" />
        </svg>
      );
    case 'axe':
    case 'hammer':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10">
          <line x1="32" y1="14" x2="32" y2="56" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <rect x="14" y="12" width="36" height="18" rx="4" fill="#cbd5e1" stroke={primary} strokeWidth="2.5" />
          <polyline points="20,20 32,24 44,18" fill="none" stroke={accent} strokeWidth="2" />
        </svg>
      );
    case 'portal':
    case 'eye':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10">
          <circle cx="32" cy="32" r="22" fill="none" stroke={primary} strokeWidth="3" strokeDasharray="6 4" />
          <path d="M12 32 Q32 14 52 32 Q32 50 12 32 Z" fill="none" stroke={accent} strokeWidth="2.2" />
          <circle cx="32" cy="32" r="6" fill="#22c55e" />
        </svg>
      );
    case 'web':
    case 'spider':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10">
          <circle cx="32" cy="32" r="22" fill="none" stroke={primary} strokeWidth="2" />
          <circle cx="32" cy="32" r="12" fill="none" stroke={accent} strokeWidth="1.5" />
          <line x1="10" y1="32" x2="54" y2="32" stroke={primary} strokeWidth="1.5" />
          <line x1="32" y1="10" x2="32" y2="54" stroke={primary} strokeWidth="1.5" />
          <line x1="16" y1="16" x2="48" y2="48" stroke={primary} strokeWidth="1.5" />
          <line x1="48" y1="16" x2="16" y2="48" stroke={primary} strokeWidth="1.5" />
        </svg>
      );
    case 'cassette':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10">
          <rect x="8" y="16" width="48" height="32" rx="4" fill="#1e1b4b" stroke={primary} strokeWidth="2.5" />
          <circle cx="22" cy="32" r="6" fill="none" stroke={accent} strokeWidth="2.5" />
          <circle cx="42" cy="32" r="6" fill="none" stroke={accent} strokeWidth="2.5" />
          <rect x="24" y="40" width="16" height="4" fill={primary} />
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
    <div className="w-full h-full flex items-center justify-center bg-slate-950/90">
      <GearSvgIcon type={item.icon} primary={primary} accent={accent} />
    </div>
  );
}

function QuoteAudioVisualizer({ isPlaying, primary, secondary }) {
  const [bars, setBars] = useState(() => Array(14).fill(18));

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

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
        // Gentle fallback ripple if audio is still starting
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
    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isPlaying]);

  return (
    <div
      className="flex items-end gap-[3px] h-9 px-2.5 py-1.5 rounded-xl bg-black/45 border border-white/10"
      aria-hidden="true"
    >
      {bars.map((pct, i) => (
        <span
          key={i}
          className="w-1 rounded-full transition-[height] duration-75"
          style={{
            height: `${isPlaying ? pct : 18 + (i % 3) * 8}%`,
            background: `linear-gradient(to top, ${primary}, ${secondary})`,
            opacity: isPlaying ? 0.95 : 0.35,
            boxShadow: isPlaying ? `0 0 8px ${primary}` : 'none',
          }}
        />
      ))}
    </div>
  );
}

const STAT_LABELS = [
  { key: 'strength', label: 'Strength' },
  { key: 'speed', label: 'Speed' },
  { key: 'intelligence', label: 'Intelligence' },
  { key: 'combat', label: 'Combat' },
  { key: 'energy', label: 'Energy Projection' },
];

const SLIDE_INTERVAL_MS = 5000;

function HeroGalleryShowcase({ hero, parallax }) {
  const images =
    hero.gallery && hero.gallery.length > 0 ? hero.gallery : [hero.portraitUrl];
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedMap, setFailedMap] = useState({});

  const { primary } = hero.theme;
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
      {/* Sharp Editorial 16:10 HD Showcase Frame */}
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="group relative aspect-[16/10] w-full border border-white/15 overflow-hidden bg-black"
      >
        {/* Subtle Parallax Layer + 5s Auto-Crossfade + Ken Burns Slow-Zoom */}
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

        {/* Subtle Edge Fade into Black */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, transparent 50%, rgba(0, 0, 0, 0.72) 100%)',
          }}
        />

        {/* Top Corner Minimal Archival Counter */}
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

        {/* Manual Prev / Next Arrows on Hover */}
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

        {/* Bottom Minimal Dot Indicators */}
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
                      backgroundColor: isActive ? primary : 'rgba(255,255,255,0.28)',
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* 5-Second Auto-Cycle Progress Hairline */}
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
                backgroundColor: primary,
              }}
            />
          </div>
        )}
      </div>

      {/* Sharp Thumbnail Strip */}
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
                  borderColor: isActive ? primary : 'rgba(255,255,255,0.12)',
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

      {/* Minimal Archival Status Hairline */}
      <div className="border-y border-white/10 py-2.5 flex items-center justify-between text-[10px] font-mono-hud tracking-[0.2em] text-neutral-400">
        <span>OPTICAL ARCHIVE · 16:10 HD</span>
        <span className="text-white">{hero.status}</span>
      </div>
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
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [isSpeaking, setIsSpeaking] = useState(false);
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

  const { primary, secondary, accent } = hero.theme;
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
        <motion.div
          style={{ y: bgParallaxY }}
          className="absolute inset-0 scale-110"
        >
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

        {/* Huge Faint Typographic Watermark */}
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

        {/* Faint Vertical Exhibition Light Shafts */}
        <div
          className="absolute top-0 left-[22%] w-40 h-full opacity-[0.04]"
          style={{
            background:
              'linear-gradient(to bottom, transparent, rgba(255,255,255,0.8) 35%, transparent)',
          }}
        />
        <div
          className="absolute top-0 right-[24%] w-56 h-full opacity-[0.03]"
          style={{
            background:
              'linear-gradient(to bottom, transparent, rgba(255,255,255,0.8) 45%, transparent)',
          }}
        />
      </div>

      {/* Top Dossier Navigation Hairline */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-4 border-b border-white/10">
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
            <Sparkles className="w-3.5 h-3.5" style={{ color: primary }} />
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

      {/* Main Spotlight + Editorial Identity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start mb-12">
        {/* Left: Crisp 16:10 5-Second Auto-Cycling HD Gallery */}
        <HeroGalleryShowcase key={hero.id} hero={hero} parallax={parallax} />

        {/* Right: Editorial Bio, Quote Transmission & Power Grid */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          {/* Open Editorial Header & Bio */}
          <div className="relative pl-5 border-l-2" style={{ borderColor: primary }}>
            <div className="flex flex-wrap items-center gap-3 font-mono-hud text-[10px] tracking-[0.26em] text-neutral-400 uppercase mb-3">
              <span>{hero.affiliation}</span>
              <span className="text-neutral-600">·</span>
              <span className="flex items-center gap-1.5">
                <Film className="w-3 h-3" />
                {hero.firstAppearance}
              </span>
            </div>

            <h1
              className="font-display font-black uppercase text-white leading-[0.95] tracking-[0.06em]"
              style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.8rem)' }}
            >
              {hero.alias}
            </h1>
            <p className="font-display text-xs sm:text-sm font-medium tracking-[0.28em] text-neutral-400 uppercase mt-2 mb-5">
              {hero.realName}
            </p>

            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-2xl">
              {hero.bio}
            </p>
          </div>

          {/* Open Quote Transmission */}
          <div className="py-5 border-y border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="font-mono-hud text-[9px] tracking-[0.28em] text-neutral-500 uppercase mb-1">
                ICONIC MCU TRANSMISSION
              </p>
              <blockquote className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                “{hero.quote}”
              </blockquote>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <QuoteAudioVisualizer
                isPlaying={isSpeaking}
                primary={primary}
                secondary={secondary}
              />

              <button
                type="button"
                onClick={handleToggleQuote}
                className="flex items-center gap-2 px-4 py-2.5 border font-mono-hud text-[10px] tracking-[0.24em] uppercase transition-colors cursor-pointer"
                style={{
                  borderColor: isSpeaking ? primary : 'rgba(255,255,255,0.25)',
                  backgroundColor: isSpeaking ? primary : 'transparent',
                  color: isSpeaking ? '#000000' : '#ffffff',
                }}
              >
                {isSpeaking ? (
                  <>
                    <Square className="w-3 h-3 fill-current" />
                    <span>STOP VOICE</span>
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

          {/* Editorial Power Grid Telemetry */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-mono-hud text-[11px] tracking-[0.28em] text-neutral-300 uppercase">
                POWER GRID TELEMETRY
              </h2>
              <span className="font-mono-hud text-[10px] tracking-[0.2em] text-neutral-500">
                S.H.I.E.L.D. SCALE 0–100
              </span>
            </div>

            <div className="space-y-3.5">
              {STAT_LABELS.map((stat, idx) => {
                const value = hero.stats[stat.key];
                return (
                  <div key={stat.key}>
                    <div className="flex items-center justify-between text-[11px] font-mono-hud mb-1.5">
                      <span className="text-neutral-400 uppercase tracking-[0.2em]">
                        {stat.label}
                      </span>
                      <span className="text-white font-bold">{value}</span>
                    </div>
                    <div className="h-[3px] w-full bg-white/10 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${value}%` }}
                        transition={{
                          duration: 0.85,
                          delay: 0.12 + idx * 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="h-full"
                        style={{ backgroundColor: primary }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Weapons & Signature Gear — Open Editorial Gallery */}
      <section className="border-t border-white/10 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-2 pb-4 border-b border-white/10 mb-6">
          <div>
            <p className="font-mono-hud text-[10px] tracking-[0.32em] text-neutral-500 uppercase">
              ARMORY &amp; ARTIFACTS
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[0.08em] text-white uppercase mt-1 flex items-center gap-3">
              <span
                className="w-4 h-[2px] inline-block"
                style={{ backgroundColor: primary }}
              />
              WEAPONS &amp; SIGNATURE GEAR
            </h2>
          </div>
          <span className="font-mono-hud text-[10px] tracking-[0.22em] text-neutral-500 uppercase">
            SELECT MODULE TO INSPECT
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
                  borderColor: isActive ? primary : 'rgba(255,255,255,0.1)',
                }}
              >
                <div className="relative aspect-video w-full overflow-hidden bg-black">
                  <WeaponImage
                    item={item}
                    primary={primary}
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

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-base font-bold text-white mb-2">
                      {item.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed mb-4">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 font-mono-hud text-[10px] tracking-wider text-neutral-400">
                    {item.specs}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Editorial Luxury: S.H.I.E.L.D. Tactical Assessment + Core Superpowers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-white/10 pt-10 mt-14">
        {/* S.H.I.E.L.D. Tactical Assessment (Open Editorial Column) */}
        {hero.tactical && (
          <section className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div>
              <p className="font-mono-hud text-[10px] tracking-[0.32em] text-neutral-500 uppercase">
                THREAT EVALUATION
              </p>
              <h2 className="font-display text-xl font-bold tracking-[0.06em] text-white uppercase mt-1 mb-6 flex items-center gap-3">
                <span
                  className="w-4 h-[2px] inline-block"
                  style={{ backgroundColor: primary }}
                />
                S.H.I.E.L.D. ASSESSMENT
              </h2>

              <div className="grid grid-cols-2 border-y border-white/10 divide-x divide-white/10 mb-6">
                <div className="py-4 pr-4">
                  <div className="font-mono-hud text-[9px] tracking-[0.26em] text-neutral-500 uppercase mb-1.5">
                    THREAT TIER
                  </div>
                  <div className="font-display text-base font-black tracking-[0.12em] text-white">
                    {hero.tactical.tier}
                  </div>
                </div>
                <div className="py-4 pl-5">
                  <div className="font-mono-hud text-[9px] tracking-[0.26em] text-neutral-500 uppercase mb-1.5">
                    COMBAT ROLE
                  </div>
                  <div className="font-display text-base font-bold text-neutral-200">
                    {hero.tactical.role}
                  </div>
                </div>
              </div>
            </div>

            {/* Understated Vulnerability Note with Thin Left Accent Stripe Only */}
            <div className="pl-4 py-1 border-l-2 border-rose-500/75">
              <div className="font-mono-hud text-[9px] tracking-[0.26em] text-rose-400 uppercase mb-1">
                KNOWN VULNERABILITY / WEAKNESS
              </div>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                {hero.tactical.weakness}
              </p>
            </div>
          </section>
        )}

        {/* Core Superpowers & Combat Feats (Clean Hairline Rows) */}
        {hero.powers && (
          <section className="lg:col-span-7">
            <p className="font-mono-hud text-[10px] tracking-[0.32em] text-neutral-500 uppercase">
              ENHANCED CAPABILITIES
            </p>
            <h2 className="font-display text-xl font-bold tracking-[0.06em] text-white uppercase mt-1 mb-6 flex items-center gap-3">
              <span
                className="w-4 h-[2px] inline-block"
                style={{ backgroundColor: primary }}
              />
              CORE SUPERPOWERS &amp; COMBAT FEATS
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 border-t border-white/10 pt-5">
              {hero.powers.map((pw) => (
                <div
                  key={pw.name}
                  className="pb-5 border-b border-white/10"
                >
                  <div className="font-mono-hud text-[10px] tracking-[0.24em] uppercase text-white mb-1.5 flex items-center gap-2">
                    <span
                      className="w-1.5 h-1.5 inline-block"
                      style={{ backgroundColor: primary }}
                    />
                    {pw.name}
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                    {pw.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Armory 3D Weapon Projection */}
      <HologramInspector key={`holo-${hero.id}`} hero={hero} />

      {/* Hero-Specific Interactive Tactical Console */}
      <HeroTacticalModule key={`tac-${hero.id}`} hero={hero} onSelectHero={onSelectHero} />

      {/* Allies & Arch-Rivals — Clean Editorial Network */}
      {(hero.allies || hero.rivals) && (
        <section className="border-t border-white/10 pt-10 mt-14">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div>
              <p className="font-mono-hud text-[10px] tracking-[0.32em] text-neutral-500 uppercase">
                ROSTER NETWORK
              </p>
              <h2 className="font-display text-lg font-bold tracking-[0.08em] text-white uppercase mt-1 mb-5">
                TRUSTED ALLIES (CLICK TO JUMP)
              </h2>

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
                      <span className="font-mono-hud text-[11px] tracking-wider uppercase text-neutral-300 group-hover:text-white">
                        {ally.alias}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="font-mono-hud text-[10px] tracking-[0.32em] text-neutral-500 uppercase">
                HOSTILE ENTITIES
              </p>
              <h2 className="font-display text-lg font-bold tracking-[0.08em] text-white uppercase mt-1 mb-5">
                ARCH-RIVALS &amp; THREATS
              </h2>

              <div className="flex flex-wrap gap-2.5">
                {(hero.rivals || []).map((rival) => (
                  <span
                    key={rival}
                    className="px-3.5 py-2 border-l-2 border-rose-500/70 bg-white/[0.02] font-mono-hud text-[11px] tracking-[0.18em] uppercase text-neutral-300"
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
                  {hero.alias} · ARMORY TELEMETRY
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
                  primary={primary}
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
                <h3 className="font-display text-2xl sm:text-3xl font-black text-white uppercase mb-2">
                  {hero.gear[inspectedGearIdx].name}
                </h3>
                <p className="text-sm sm:text-base text-neutral-300 leading-relaxed mb-5">
                  {hero.gear[inspectedGearIdx].description}
                </p>

                <div className="p-4 border-l-2 bg-white/[0.02] font-mono-hud text-xs mb-6" style={{ borderColor: primary }}>
                  <div className="text-[9px] tracking-[0.25em] text-neutral-500 uppercase mb-1">
                    SPECIFICATIONS &amp; TELEMETRY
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
