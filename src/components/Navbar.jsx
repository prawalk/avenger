import React from 'react';
import { Volume2, VolumeX, RotateCcw, ShieldCheck } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

function InfinityGauntletEmblem({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <path
        d="M8 21V14.5L6.2 10V6.5H8.5V9.5H10.2V4.5H12.8V9.5H14.5V5.2H17V9.5H18.5V7.8H20V14L17.5 21H8Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="rgba(251,191,36,0.12)"
      />
      <circle cx="8.8" cy="11.2" r="1" fill="#a855f7" />
      <circle cx="11.5" cy="10.8" r="1" fill="#38bdf8" />
      <circle cx="14.3" cy="11" r="1" fill="#ef4444" />
      <circle cx="17" cy="11.7" r="0.9" fill="#f97316" />
      <circle cx="12.6" cy="14.8" r="1.6" fill="#facc15" />
      <circle cx="7.4" cy="15.5" r="1" fill="#22c55e" />
    </svg>
  );
}

function ArcReactorEmblem({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <polygon
        points="12,2.5 20.5,7.2 17.6,18.8 6.4,18.8 3.5,7.2"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="12" cy="11.5" r="5" stroke="currentColor" strokeWidth="1.3" strokeDasharray="2.5 1.8" />
      <circle cx="12" cy="11.5" r="2.2" fill="currentColor" />
      <line x1="12" y1="2.8" x2="12" y2="6.2" stroke="currentColor" strokeWidth="1.4" />
      <line x1="4.4" y1="8.2" x2="7.5" y2="9.8" stroke="currentColor" strokeWidth="1.4" />
      <line x1="19.6" y1="8.2" x2="16.5" y2="9.8" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function ShieldMjolnirEmblem({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      {/* Captain America Shield */}
      <circle cx="9.5" cy="12" r="6.5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="9.5" cy="12" r="3.4" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="9.5" cy="12" r="1.2" fill="currentColor" />
      {/* Mjolnir */}
      <rect
        x="14"
        y="4"
        width="7.5"
        height="5"
        rx="1"
        transform="rotate(25 14 4)"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="rgba(129,140,248,0.18)"
      />
      <line x1="15.5" y1="10" x2="11.5" y2="19.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function ShieldEagleEmblem({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <path
        d="M12 3.5L14.5 6.5L22 5.5L18.5 10.5L21 12L15.5 14.5L12 21L8.5 14.5L3 12L5.5 10.5L2 5.5L9.5 6.5L12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <circle cx="12" cy="11.5" r="2.2" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Navbar({
  isMuted,
  onToggleMute,
  isAmbientOn,
  onToggleAmbient,
  onOpenCompare,
  onOpenVault,
  onOpenQuiz,
  onReplayIntro,
  onGoHome,
  activeHero,
  heroCount,
  snappedCount = 0,
}) {
  const accent = activeHero?.theme?.primary || '#38bdf8';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#04060c]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Left: Brand Identity */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onGoHome();
          }}
          className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
        >
          <div
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center border p-1.5 transition-all duration-300 group-hover:scale-105 bg-slate-950/80"
            style={{
              borderColor: `${accent}66`,
              boxShadow: `0 0 20px ${accent}44`,
            }}
          >
            <img
              src="/avengers-logo.svg"
              alt="Avengers Initiative Logo"
              className="w-full h-full object-contain drop-shadow-[0_0_8px_rgba(56,189,248,0.6)]"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-xs sm:text-base font-extrabold tracking-wider text-white">
                MCU ARCHIVES
              </span>
              <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-hud tracking-widest bg-sky-500/10 text-sky-300 border border-sky-400/30">
                <ShieldCheck className="w-3 h-3" />
                LEVEL 10
              </span>
            </div>
            <p className="font-mono-hud text-[9px] sm:text-[11px] tracking-[0.2em] text-slate-400 uppercase">
              AVENGERS INITIATIVE // {heroCount - snappedCount}/{heroCount} ACTIVE
            </p>
          </div>
        </button>

        {/* Right: Modes & Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenVault();
            }}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border text-[11px] sm:text-xs font-mono-hud tracking-wider transition-all cursor-pointer ${
              snappedCount > 0
                ? 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-400/55 text-emerald-200 hover:text-white shadow-[0_0_16px_rgba(34,197,94,0.28)]'
                : 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-400/45 text-amber-200 hover:text-white'
            }`}
          >
            <InfinityGauntletEmblem className="w-4 h-4 text-amber-300" />
            <span className="hidden md:inline">
              {snappedCount > 0 ? 'TIME STONE // RESTORE' : 'INFINITY VAULT'}
            </span>
            <span className="md:hidden">VAULT</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenQuiz();
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-fuchsia-500/15 hover:bg-fuchsia-500/25 border border-fuchsia-400/45 text-[11px] sm:text-xs font-mono-hud tracking-wider text-fuchsia-200 hover:text-white transition-all cursor-pointer"
          >
            <ArcReactorEmblem className="w-4 h-4 text-sky-300" />
            <span className="hidden md:inline">VOICE QUIZ</span>
            <span className="md:hidden">QUIZ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenCompare();
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/40 text-[11px] sm:text-xs font-mono-hud tracking-wider text-indigo-200 hover:text-white transition-all cursor-pointer"
          >
            <ShieldMjolnirEmblem className="w-4 h-4 text-indigo-300" />
            <span className="hidden lg:inline">COMPARE HEROES</span>
            <span className="lg:hidden">VS</span>
          </button>

          <button
            type="button"
            onClick={onToggleAmbient}
            title="Play Alan Silvestri Avengers Main Theme (auto-ducks during quotes)"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono-hud tracking-wider transition-all cursor-pointer ${
              isAmbientOn
                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/25 shadow-[0_0_14px_rgba(16,185,129,0.22)]'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <ShieldEagleEmblem
              className={`w-4 h-4 ${isAmbientOn ? 'text-emerald-300' : 'text-slate-300'}`}
            />
            <span className="hidden xl:inline">
              {isAmbientOn ? 'AVENGERS THEME ON' : 'SOUNDTRACK'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onReplayIntro();
            }}
            title="Replay Stark HUD Intro"
            className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono-hud tracking-wider text-slate-300 hover:text-white transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>INTRO</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-mono-hud tracking-wider transition-all cursor-pointer ${
              isMuted
                ? 'bg-rose-500/10 border-rose-500/40 text-rose-300 hover:bg-rose-500/20'
                : 'bg-sky-500/10 border-sky-400/40 text-sky-200 hover:bg-sky-500/20'
            }`}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span className="hidden sm:inline">OFF</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span className="hidden sm:inline">ON</span>
                <span className="flex items-end gap-0.5 h-3 ml-0.5">
                  <span className="w-0.5 bg-sky-400 rounded-full animate-pulse h-2" />
                  <span className="w-0.5 bg-sky-300 rounded-full animate-pulse h-3" />
                  <span className="w-0.5 bg-sky-400 rounded-full animate-pulse h-1.5" />
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
