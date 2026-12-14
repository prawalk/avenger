import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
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
} from 'lucide-react';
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
  fxOnSwitch,
  onToggleFxOnSwitch,
}) {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedGearIdx, setSelectedGearIdx] = useState(0);

  useEffect(() => {
    soundEngine.playDossierReveal();
    return () => {
      soundEngine.stopQuoteSpeech();
    };
  }, [hero.id]);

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
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => {
                  soundEngine.playHover(720 + idx * 90);
                  setSelectedGearIdx(idx);
                }}
                className="text-left rounded-2xl p-5 border transition-all cursor-pointer relative overflow-hidden"
                style={{
                  borderColor: isActive ? primary : 'rgba(255,255,255,0.1)',
                  background: isActive
                    ? `linear-gradient(155deg, ${primary}24, rgba(9,13,24,0.95))`
                    : 'rgba(10, 15, 28, 0.65)',
                  boxShadow: isActive ? `0 12px 32px -10px ${glow}` : 'none',
                }}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div
                    className="p-2.5 rounded-xl border"
                    style={{
                      borderColor: `${primary}44`,
                      backgroundColor: `${primary}14`,
                    }}
                  >
                    <GearSvgIcon type={item.icon} primary={primary} accent={accent} />
                  </div>
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-mono-hud tracking-wider uppercase border"
                    style={{
                      color: accent,
                      borderColor: `${primary}44`,
                      backgroundColor: `${primary}14`,
                    }}
                  >
                    {item.type}
                  </span>
                </div>

                <h3 className="font-display text-base sm:text-lg font-bold text-white mb-2">
                  {item.name}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                  {item.description}
                </p>

                <div className="pt-3 border-t border-white/10 font-mono-hud text-[11px] text-slate-400">
                  <span style={{ color: secondary }}>{item.specs}</span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>
    </motion.div>
  );
}
