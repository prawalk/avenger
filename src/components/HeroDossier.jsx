import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Play,
  Square,
  Sparkles,
  Shield,
  Film,
  Activity,
  Cpu,
  Quote,
  Maximize2,
  X,
  Zap,
  History,
  Users,
  Skull,
  AlertTriangle,
  Crosshair,
} from 'lucide-react';
import { HEROES_DATA } from '../data/heroesData';
import { HeroPortrait } from './HeroArtwork';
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
  const [activeMissionIdx, setActiveMissionIdx] = useState(null);
  const wasAmbientOnRef = useRef(false);

  const openMissionModal = (idx) => {
    soundEngine.playClick();
    soundEngine.stopQuoteSpeech();
    setIsSpeaking(false);
    if (soundEngine.isAmbientOn) {
      wasAmbientOnRef.current = true;
      soundEngine.stopAmbient();
    } else {
      wasAmbientOnRef.current = false;
    }
    setActiveMissionIdx(idx);
  };

  const closeMissionModal = () => {
    setActiveMissionIdx(null);
    if (wasAmbientOnRef.current) {
      wasAmbientOnRef.current = false;
      soundEngine.startAmbient();
    }
  };

  useEffect(() => {
    soundEngine.playDossierReveal();
    return () => {
      soundEngine.stopQuoteSpeech();
      if (wasAmbientOnRef.current) {
        wasAmbientOnRef.current = false;
        soundEngine.startAmbient();
      }
    };
  }, [hero.id]);

  useEffect(() => {
    if (activeMissionIdx === null || !hero.timeline?.length) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveMissionIdx(null);
        if (wasAmbientOnRef.current) {
          wasAmbientOnRef.current = false;
          soundEngine.startAmbient();
        }
      } else if (e.key === 'ArrowRight') {
        setActiveMissionIdx((i) => (i === null ? null : (i + 1) % hero.timeline.length));
      } else if (e.key === 'ArrowLeft') {
        setActiveMissionIdx((i) =>
          i === null ? null : (i - 1 + hero.timeline.length) % hero.timeline.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeMissionIdx, hero.timeline]);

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

  const { primary, secondary, accent, glow } = hero.theme;

  return (
    <motion.div
      key={hero.id}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      onMouseMove={handleMouseMove}
      className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8"
    >
      {/* Top Dossier Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-white/10">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onBack();
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs sm:text-sm font-mono-hud tracking-wider text-slate-200 hover:text-white transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" style={{ color: primary }} />
          <span>BACK TO ROSTER</span>
        </button>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onReplaySignature();
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-mono-hud tracking-wider transition-all cursor-pointer"
            style={{
              borderColor: `${primary}66`,
              backgroundColor: `${primary}1f`,
              color: accent,
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>REPLAY SIGNATURE FX</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onToggleFxOnSwitch();
            }}
            title="Toggle signature move animation when clicking Prev/Next"
            className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl border text-[11px] font-mono-hud tracking-wider transition-all cursor-pointer ${
              fxOnSwitch
                ? 'bg-white/10 border-white/25 text-slate-100'
                : 'bg-white/5 border-white/10 text-slate-400'
            }`}
          >
            <span>SWITCH FX: {fxOnSwitch ? 'ON' : 'INSTANT'}</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onPrev();
              }}
              aria-label="Previous Hero"
              className="p-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-slate-200 hover:text-white transition-all cursor-pointer"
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
              className="p-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-slate-200 hover:text-white transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Spotlight + Metadata Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch mb-8">
        {/* Left: Hero Spotlight Real Photo with Parallax, Vignette & Neon Rim-Light */}
        <div
          className="lg:col-span-5 relative rounded-3xl hud-glass border overflow-hidden flex flex-col justify-end min-h-[420px] sm:min-h-[500px] bg-slate-950"
          style={{
            borderColor: `${primary}66`,
            boxShadow: `0 25px 60px -15px ${glow}`,
          }}
        >
          {/* Full-Bleed Parallax Portrait */}
          <motion.div
            animate={{
              x: parallax.x * -0.55,
              y: parallax.y * -0.55,
              scale: 1.07,
            }}
            transition={{ type: 'spring', stiffness: 110, damping: 20 }}
            className="absolute inset-0"
          >
            <HeroPortrait
              hero={hero}
              className="w-full h-full object-cover object-top"
            />
          </motion.div>

          {/* Cinematic Vignette & Bottom HUD Fade */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 35%, transparent 32%, rgba(4, 6, 12, 0.78) 100%)',
            }}
          />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#04060c] via-[#04060c]/75 to-transparent pointer-events-none" />

          {/* Neon Rim-Lighting & Subtle Holographic Reticle */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              boxShadow: `inset 0 0 55px ${primary}66, inset 0 2px 24px ${secondary}44`,
            }}
          />
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full border border-dashed pointer-events-none opacity-20"
            style={{ borderColor: primary }}
          />

          {/* Top Corner Telemetry */}
          <div className="absolute top-4 left-5 right-5 z-10 flex items-center justify-between text-[11px] font-mono-hud">
            <span className="px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-md border border-white/10 text-slate-300">
              {hero.code} // BIOMETRIC LOCK
            </span>
            <span
              className="px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-md border border-white/10"
              style={{ color: accent }}
            >
              {hero.threatLevel}
            </span>
          </div>

          {/* Bottom Badge */}
          <div className="relative z-10 p-5 flex items-center justify-between text-[11px] font-mono-hud">
            <span
              className="px-3 py-1 rounded-full border backdrop-blur-md font-semibold tracking-wider uppercase"
              style={{
                color: accent,
                backgroundColor: `${primary}33`,
                borderColor: `${primary}66`,
              }}
            >
              {hero.category}
            </span>
            <span className="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/10 text-slate-300">
              {hero.status}
            </span>
          </div>
        </div>

        {/* Right: Identity, Quote Banner, Bio & Power Stats */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Header & Bio Card */}
          <div className="rounded-3xl hud-glass border border-white/10 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className="px-3 py-0.5 rounded-full text-[11px] font-mono-hud font-semibold tracking-widest uppercase border"
                style={{
                  color: accent,
                  backgroundColor: `${primary}22`,
                  borderColor: `${primary}55`,
                }}
              >
                {hero.affiliation}
              </span>
              <span className="text-xs font-mono-hud text-slate-400 flex items-center gap-1.5 ml-1">
                <Film className="w-3.5 h-3.5" style={{ color: primary }} />
                {hero.firstAppearance}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-wide text-white mt-2">
              {hero.alias}
            </h1>
            <p
              className="font-tech text-lg sm:text-xl font-semibold tracking-wider uppercase mb-4"
              style={{ color: secondary }}
            >
              {hero.realName}
            </p>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {hero.bio}
            </p>
          </div>

          {/* Iconic Quote Banner */}
          <div
            className="relative rounded-2xl border p-5 sm:p-6 overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{
              borderColor: `${primary}55`,
              background: `linear-gradient(120deg, ${primary}1f, rgba(9,13,24,0.92))`,
            }}
          >
            <div className="flex items-start gap-3.5">
              <Quote
                className="w-7 h-7 shrink-0 mt-0.5 opacity-80"
                style={{ color: primary }}
              />
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.28em] text-slate-400 uppercase mb-1">
                  ICONIC MCU TRANSMISSION
                </p>
                <blockquote className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                  “{hero.quote}”
                </blockquote>
              </div>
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
                className="shrink-0 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border font-mono-hud text-xs tracking-wider uppercase transition-all cursor-pointer"
                style={{
                  borderColor: primary,
                  backgroundColor: isSpeaking ? primary : `${primary}26`,
                  color: isSpeaking ? '#03050a' : accent,
                  boxShadow: `0 0 20px ${primary}33`,
                }}
              >
                {isSpeaking ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>STOP VOICE</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>PLAY QUOTE</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Power Stats Visualization */}
          <div className="rounded-3xl hud-glass border border-white/10 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-sm sm:text-base font-bold tracking-wider text-white flex items-center gap-2">
                <Activity className="w-4 h-4" style={{ color: primary }} />
                POWER GRID TELEMETRY
              </h2>
              <span className="font-mono-hud text-[11px] text-slate-400">
                S.H.I.E.L.D. SCALE 0–100
              </span>
            </div>

            <div className="space-y-3.5">
              {STAT_LABELS.map((stat, idx) => {
                const value = hero.stats[stat.key];
                return (
                  <div key={stat.key}>
                    <div className="flex items-center justify-between text-xs font-mono-hud mb-1.5">
                      <span className="text-slate-300 uppercase tracking-wider">
                        {stat.label}
                      </span>
                      <span className="font-bold" style={{ color: accent }}>
                        {value} / 100
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-900/90 border border-white/10 overflow-hidden p-0.5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${value}%` }}
                        transition={{
                          duration: 0.85,
                          delay: 0.15 + idx * 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="h-full rounded-full"
                        style={{
                          background: `linear-gradient(90deg, ${primary}, ${secondary})`,
                          boxShadow: `0 0 12px ${primary}`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Weapons & Signature Gear Section */}
      <section className="rounded-3xl hud-glass border border-white/10 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <div>
            <p className="font-mono-hud text-[11px] tracking-[0.28em] text-slate-400 uppercase">
              ARMORY & ARTIFACTS
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5 mt-0.5">
              <Shield className="w-5 h-5" style={{ color: primary }} />
              WEAPONS & SIGNATURE GEAR
            </h2>
          </div>
          <span className="font-mono-hud text-xs text-slate-400 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5" style={{ color: primary }} />
            SELECT MODULE TO INSPECT
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {hero.gear.map((item, idx) => {
            const isActive = selectedGearIdx === idx;
            return (
              <motion.button
                key={item.name}
                type="button"
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => {
                  soundEngine.playClick();
                  soundEngine.playHover(720 + idx * 90);
                  setSelectedGearIdx(idx);
                  setInspectedGearIdx(idx);
                }}
                className="group text-left rounded-2xl border transition-all duration-300 cursor-pointer relative overflow-hidden flex flex-col bg-[#080d1a]/90"
                style={{
                  borderColor: isActive ? primary : 'rgba(255,255,255,0.1)',
                  boxShadow: isActive
                    ? `0 16px 38px -12px ${glow}, 0 0 0 1px ${primary}77`
                    : '0 8px 24px -12px rgba(0,0,0,0.75)',
                }}
              >
                {/* 16:9 Widescreen Weapon Image Showcase */}
                <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                  <WeaponImage
                    item={item}
                    primary={primary}
                    accent={accent}
                    className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                  />

                  {/* Subtle Dark Radial Vignette & Bottom Fade */}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle at center, transparent 48%, rgba(4, 6, 12, 0.72) 100%)',
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080d1a] via-[#080d1a]/30 to-transparent pointer-events-none" />
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                    style={{
                      boxShadow: `inset 0 0 28px ${primary}66`,
                    }}
                  />

                  {/* Top-Right Glassmorphism Category Badge */}
                  <span
                    className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full text-[10px] font-mono-hud font-semibold tracking-wider uppercase border backdrop-blur-md shadow-lg"
                    style={{
                      color: accent,
                      borderColor: `${primary}66`,
                      backgroundColor: 'rgba(4, 6, 12, 0.72)',
                    }}
                  >
                    {item.type}
                  </span>

                  {/* Subtle Inspect Prompt Pill on Hover */}
                  <span className="absolute bottom-2.5 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/75 border border-white/15 text-[10px] font-mono-hud tracking-wider text-slate-200">
                    <Maximize2 className="w-3 h-3" style={{ color: primary }} />
                    INSPECT
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-5 pt-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-white mb-2 group-hover:text-sky-100 transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 font-mono-hud text-[11px] text-slate-400">
                    <span style={{ color: secondary }}>{item.specs}</span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* S.H.I.E.L.D. Tactical Assessment + Core Superpowers & Combat Feats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-8">
        {/* S.H.I.E.L.D. Tactical Assessment */}
        {hero.tactical && (
          <section className="lg:col-span-5 rounded-3xl hud-glass border border-white/10 p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <p className="font-mono-hud text-[11px] tracking-[0.28em] text-slate-400 uppercase">
                THREAT EVALUATION
              </p>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2 mt-0.5 mb-5">
                <Crosshair className="w-5 h-5" style={{ color: primary }} />
                S.H.I.E.L.D. TACTICAL ASSESSMENT
              </h2>

              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="rounded-2xl bg-black/45 border border-white/10 p-4">
                  <div className="font-mono-hud text-[10px] tracking-widest text-slate-400 uppercase mb-1">
                    THREAT TIER
                  </div>
                  <div
                    className="inline-flex items-center px-3 py-1 rounded-full font-display text-sm font-black tracking-wider border"
                    style={{
                      color: accent,
                      borderColor: primary,
                      backgroundColor: `${primary}26`,
                      boxShadow: `0 0 18px ${primary}33`,
                    }}
                  >
                    {hero.tactical.tier}
                  </div>
                </div>

                <div className="rounded-2xl bg-black/45 border border-white/10 p-4">
                  <div className="font-mono-hud text-[10px] tracking-widest text-slate-400 uppercase mb-1">
                    COMBAT ROLE
                  </div>
                  <div className="font-display text-base font-bold text-white">
                    {hero.tactical.role}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-mono-hud text-[10px] tracking-widest text-amber-300 uppercase mb-0.5">
                  KNOWN VULNERABILITY / WEAKNESS
                </div>
                <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                  {hero.tactical.weakness}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Core Superpowers & Combat Feats */}
        {hero.powers && (
          <section className="lg:col-span-7 rounded-3xl hud-glass border border-white/10 p-6 sm:p-7">
            <p className="font-mono-hud text-[11px] tracking-[0.28em] text-slate-400 uppercase">
              ENHANCED CAPABILITIES
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2 mt-0.5 mb-5">
              <Zap className="w-5 h-5" style={{ color: primary }} />
              CORE SUPERPOWERS &amp; COMBAT FEATS
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {hero.powers.map((pw) => (
                <div
                  key={pw.name}
                  className="rounded-2xl border p-4 bg-black/40 transition-colors hover:bg-black/60"
                  style={{ borderColor: `${primary}44` }}
                >
                  <span
                    className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-mono-hud font-semibold tracking-wider uppercase border mb-2"
                    style={{
                      color: accent,
                      borderColor: `${primary}55`,
                      backgroundColor: `${primary}1e`,
                    }}
                  >
                    {pw.name}
                  </span>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {pw.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Key MCU Timeline / Mission Footage Archive */}
      {hero.timeline && (
        <section className="rounded-3xl hud-glass border border-white/10 p-6 sm:p-8 mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div>
              <p className="font-mono-hud text-[11px] tracking-[0.28em] text-slate-400 uppercase">
                S.H.I.E.L.D. ARCHIVAL FOOTAGE
              </p>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2 mt-0.5">
                <History className="w-5 h-5" style={{ color: primary }} />
                KEY MCU TIMELINE &amp; MISSION LOG
              </h2>
            </div>
            <span className="font-mono-hud text-[11px] text-slate-400">
              CLICK ANY DEPLOYMENT TO WATCH FOOTAGE
            </span>
          </div>

          <div className="relative">
            {/* Animated Neon Timeline Track behind cards on desktop */}
            <div
              className="hidden lg:block absolute top-[48px] left-6 right-6 h-0.5 rounded-full pointer-events-none opacity-65"
              style={{
                background: `linear-gradient(90deg, ${primary}22, ${primary}, ${secondary}, ${primary}22)`,
                boxShadow: `0 0 14px ${primary}`,
              }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
              {hero.timeline.map((entry, idx) => {
                const thumbSrc =
                  entry.thumbnail ||
                  (entry.youtubeId
                    ? `https://i.ytimg.com/vi/${entry.youtubeId}/hqdefault.jpg`
                    : hero.portraitUrl);
                return (
                  <motion.button
                    key={`${entry.year}-${entry.event}`}
                    type="button"
                    whileHover={{ y: -5 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => openMissionModal(idx)}
                    className="group relative text-left rounded-2xl border border-white/15 hover:border-white/40 bg-[#070b15]/95 overflow-hidden flex flex-col justify-between transition-all cursor-pointer"
                    style={{
                      boxShadow: `0 10px 28px -12px rgba(0,0,0,0.85)`,
                    }}
                  >
                    {/* 16:9 Widescreen Holographic Video Card Thumbnail */}
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                      <motion.img
                        src={thumbSrc}
                        alt={`${entry.event} (${entry.film})`}
                        loading="lazy"
                        animate={{ scale: [1, 1.08, 1] }}
                        transition={{
                          duration: 14,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: idx * 1.4,
                        }}
                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#070b15] via-black/25 to-black/50 pointer-events-none" />
                      <div
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                        style={{ boxShadow: `inset 0 0 26px ${primary}77` }}
                      />

                      {/* Animated S.H.I.E.L.D. REC Timecode Overlay */}
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/75 border border-white/15 font-mono-hud text-[9px] tracking-widest text-slate-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                        <span>REC // 0{idx + 1}:{entry.year.slice(-2)}</span>
                      </div>

                      {/* Year & Film Badge */}
                      <span
                        className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded font-mono-hud text-[10px] font-bold shadow-lg"
                        style={{
                          color: '#03050a',
                          backgroundColor: primary,
                        }}
                      >
                        {entry.year}
                      </span>

                      {/* Glowing Play Overlay on Hover */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <span
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono-hud text-[11px] font-bold tracking-wider text-white border backdrop-blur-md shadow-xl"
                          style={{
                            borderColor: primary,
                            backgroundColor: 'rgba(4, 6, 12, 0.82)',
                            boxShadow: `0 0 22px ${primary}66`,
                          }}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" style={{ color: primary }} />
                          WATCH FOOTAGE
                        </span>
                      </div>
                    </div>

                    {/* Card Details */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div
                          className="font-mono-hud text-[10px] tracking-widest uppercase mb-1 truncate"
                          style={{ color: secondary }}
                        >
                          {entry.film}
                        </div>
                        <h3 className="font-display text-sm sm:text-base font-bold text-white mb-1.5 group-hover:text-sky-100 transition-colors">
                          {entry.event}
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {entry.detail}
                        </p>
                      </div>
                      <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between font-mono-hud text-[10px] text-slate-500">
                        <span>LOG #{String(idx + 1).padStart(2, '0')}</span>
                        <span style={{ color: accent }} className="opacity-75 group-hover:opacity-100">
                          BRIEFING ▶
                        </span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Allies & Arch-Rivals */}
      {(hero.allies || hero.rivals) && (
        <section className="rounded-3xl hud-glass border border-white/10 p-6 sm:p-8 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Clickable Allies */}
            <div>
              <p className="font-mono-hud text-[11px] tracking-[0.28em] text-slate-400 uppercase">
                ROSTER NETWORK
              </p>
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2 mt-0.5 mb-4">
                <Users className="w-5 h-5" style={{ color: primary }} />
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
                      className="group flex items-center gap-2.5 pr-3.5 pl-1.5 py-1.5 rounded-full bg-black/50 hover:bg-white/10 border border-white/15 hover:border-white/40 transition-all cursor-pointer"
                    >
                      <div
                        className="w-8 h-8 rounded-full overflow-hidden border"
                        style={{ borderColor: ally.theme.primary }}
                      >
                        <HeroPortrait
                          hero={ally}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <span className="font-tech text-sm font-semibold text-slate-200 group-hover:text-white">
                        {ally.alias}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Arch-Rivals */}
            <div>
              <p className="font-mono-hud text-[11px] tracking-[0.28em] text-slate-400 uppercase">
                HOSTILE ENTITIES
              </p>
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2 mt-0.5 mb-4">
                <Skull className="w-5 h-5 text-rose-400" />
                ARCH-RIVALS &amp; THREATS
              </h2>

              <div className="flex flex-wrap gap-2.5">
                {(hero.rivals || []).map((rival) => (
                  <span
                    key={rival}
                    className="px-3.5 py-2 rounded-xl bg-rose-500/10 border border-rose-500/35 font-mono-hud text-xs tracking-wider text-rose-200"
                  >
                    {rival}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Holographic Weapon Inspection Lightbox Modal */}
      <AnimatePresence>
        {inspectedGearIdx !== null && hero.gear[inspectedGearIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setInspectedGearIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 12 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl rounded-3xl hud-glass border overflow-hidden"
              style={{
                borderColor: `${primary}88`,
                boxShadow: `0 30px 90px -15px ${glow}, inset 0 0 40px ${primary}22`,
              }}
            >
              {/* Top HUD Bar */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-black/45">
                <div className="flex items-center gap-2.5 font-mono-hud text-xs tracking-widest uppercase">
                  <span
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ backgroundColor: primary }}
                  />
                  <span className="text-slate-300">
                    {hero.alias} // ARMORY TELEMETRY
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setInspectedGearIdx(null);
                  }}
                  aria-label="Close weapon inspection"
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Large HD Weapon Image locked to 16:9 widescreen framing */}
              <div className="relative aspect-video w-full max-h-[380px] bg-slate-950 overflow-hidden mx-auto">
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
                      'radial-gradient(circle at center, transparent 52%, rgba(4, 6, 12, 0.76) 100%)',
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060a14] via-transparent to-black/30 pointer-events-none" />
                <span
                  className="absolute top-4 left-4 px-3 py-1 rounded-full text-[11px] font-mono-hud font-semibold tracking-widest uppercase border backdrop-blur-md"
                  style={{
                    color: accent,
                    borderColor: `${primary}77`,
                    backgroundColor: 'rgba(4, 6, 12, 0.78)',
                  }}
                >
                  {hero.gear[inspectedGearIdx].type}
                </span>
              </div>

              {/* Full Specs & Navigation */}
              <div className="p-6 sm:p-7 bg-[#060a14]">
                <h3 className="font-display text-2xl sm:text-3xl font-black text-white mb-2">
                  {hero.gear[inspectedGearIdx].name}
                </h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-5">
                  {hero.gear[inspectedGearIdx].description}
                </p>

                <div
                  className="p-4 rounded-2xl border bg-black/40 font-mono-hud text-xs sm:text-sm mb-5"
                  style={{ borderColor: `${primary}44` }}
                >
                  <div className="text-[10px] tracking-[0.25em] text-slate-400 uppercase mb-1">
                    SPECIFICATIONS &amp; TELEMETRY
                  </div>
                  <div style={{ color: accent }}>
                    {hero.gear[inspectedGearIdx].specs}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-mono-hud text-xs text-slate-400">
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
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-mono-hud text-slate-200 cursor-pointer"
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
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-mono-hud text-slate-200 cursor-pointer"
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

      {/* Interactive S.H.I.E.L.D. Tactical Video Briefing Modal */}
      <AnimatePresence>
        {activeMissionIdx !== null && hero.timeline?.[activeMissionIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={closeMissionModal}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/88 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.93, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl rounded-3xl hud-glass border overflow-hidden"
              style={{
                borderColor: `${primary}88`,
                boxShadow: `0 30px 95px -15px ${glow}, inset 0 0 40px ${primary}22`,
              }}
            >
              {/* Top HUD Bar */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-black/55">
                <div className="flex items-center gap-2.5 font-mono-hud text-xs tracking-widest uppercase">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  <span className="text-slate-200">
                    S.H.I.E.L.D. VIDEO BRIEFING // {hero.alias.toUpperCase()}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    closeMissionModal();
                  }}
                  aria-label="Close tactical video briefing"
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Embedded YouTube Player (16:9 Widescreen) */}
              <div className="relative aspect-video w-full bg-black">
                {hero.timeline[activeMissionIdx].youtubeId ? (
                  <iframe
                    key={hero.timeline[activeMissionIdx].youtubeId}
                    src={`https://www.youtube.com/embed/${hero.timeline[activeMissionIdx].youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                    title={`${hero.alias} — ${hero.timeline[activeMissionIdx].event}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 font-mono-hud text-xs">
                    <span>ARCHIVAL CLIP UNAVAILABLE</span>
                  </div>
                )}
              </div>

              {/* Mission Metadata & Navigation */}
              <div className="p-5 sm:p-6 bg-[#060a14]">
                <div className="flex flex-wrap items-center gap-2.5 mb-2">
                  <span
                    className="px-2.5 py-0.5 rounded-md font-mono-hud text-xs font-bold"
                    style={{ color: '#03050a', backgroundColor: primary }}
                  >
                    {hero.timeline[activeMissionIdx].year}
                  </span>
                  <span
                    className="font-mono-hud text-xs tracking-widest uppercase"
                    style={{ color: secondary }}
                  >
                    {hero.timeline[activeMissionIdx].film}
                  </span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-black text-white mb-1.5">
                  {hero.timeline[activeMissionIdx].event}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-5">
                  {hero.timeline[activeMissionIdx].detail}
                </p>

                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <span className="font-mono-hud text-xs text-slate-400">
                    DEPLOYMENT {activeMissionIdx + 1} OF {hero.timeline.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveMissionIdx(
                          (activeMissionIdx - 1 + hero.timeline.length) %
                            hero.timeline.length
                        );
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-mono-hud text-slate-200 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      PREV CLIP
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveMissionIdx(
                          (activeMissionIdx + 1) % hero.timeline.length
                        );
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-mono-hud text-slate-200 cursor-pointer"
                    >
                      NEXT CLIP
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
