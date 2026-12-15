import React from 'react';
import { Volume2, VolumeX, RotateCcw, ShieldCheck } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

function GlobeCrosshairEmblem({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.4" />
      <ellipse cx="12" cy="12" rx="4" ry="8.5" stroke="currentColor" strokeWidth="1.1" />
      <line x1="2.5" y1="12" x2="21.5" y2="12" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
    </svg>
  );
}

function ArcReactorEmblem({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <polygon
        points="12,2.5 20.5,7.2 17.6,18.8 6.4,18.8 3.5,7.2"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle cx="12" cy="11.5" r="5" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2.5 1.8" />
      <circle cx="12" cy="11.5" r="2" fill="currentColor" />
    </svg>
  );
}

function ShieldMjolnirEmblem({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <circle cx="9.5" cy="12" r="6.2" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="9.5" cy="12" r="2.8" stroke="currentColor" strokeWidth="1.2" />
      <rect
        x="14"
        y="4"
        width="7"
        height="4.6"
        rx="0.8"
        transform="rotate(25 14 4)"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <line x1="15.5" y1="10" x2="11.5" y2="19.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function ShieldEagleEmblem({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <path
        d="M12 3.5L14.5 6.5L22 5.5L18.5 10.5L21 12L15.5 14.5L12 21L8.5 14.5L3 12L5.5 10.5L2 5.5L9.5 6.5L12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="11.5" r="2" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

export function Navbar({
  isMuted,
  onToggleMute,
  isAmbientOn,
  onToggleAmbient,
  onOpenCompare,
  onOpenIntel,
  onOpenQuiz,
  onReplayIntro,
  onGoHome,
  activeHero,
  heroCount,
}) {
  const accent = activeHero?.theme?.primary || '#38bdf8';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/90 bg-[#04060c]/90 backdrop-blur-xl">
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
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center border p-1.5 transition-all duration-300 group-hover:scale-105 bg-slate-950/90"
            style={{
              borderColor: `${accent}55`,
              boxShadow: `0 0 18px ${accent}33`,
            }}
          >
            <img
              src="/avengers-logo.svg"
              alt="Avengers Initiative Logo"
              className="w-full h-full object-contain drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-xs sm:text-base font-extrabold tracking-wider text-white">
                MCU ARCHIVES
              </span>
              <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono-hud tracking-widest bg-slate-900 text-slate-300 border border-slate-700">
                <ShieldCheck className="w-3 h-3 text-sky-400" />
                LEVEL 10
              </span>
            </div>
            <p className="font-mono-hud text-[9px] sm:text-[11px] tracking-[0.2em] text-slate-400 uppercase">
              AVENGERS INITIATIVE // {heroCount} FILES
            </p>
          </div>
        </button>

        {/* Right: Dark Military-Intelligence Obsidian Navbar Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenIntel();
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#080d18] hover:bg-slate-800/80 border border-slate-700/80 hover:border-sky-400/50 text-[11px] font-mono-hud tracking-wider text-slate-200 hover:text-white transition-all cursor-pointer"
          >
            <GlobeCrosshairEmblem className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden md:inline">GLOBAL INTEL</span>
            <span className="md:hidden">INTEL</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenQuiz();
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#080d18] hover:bg-slate-800/80 border border-slate-700/80 hover:border-sky-400/50 text-[11px] font-mono-hud tracking-wider text-slate-200 hover:text-white transition-all cursor-pointer"
          >
            <ArcReactorEmblem className="w-3.5 h-3.5 text-slate-300" />
            <span className="hidden md:inline">VOICE QUIZ</span>
            <span className="md:hidden">QUIZ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenCompare();
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#080d18] hover:bg-slate-800/80 border border-slate-700/80 hover:border-sky-400/50 text-[11px] font-mono-hud tracking-wider text-slate-200 hover:text-white transition-all cursor-pointer"
          >
            <ShieldMjolnirEmblem className="w-3.5 h-3.5 text-slate-300" />
            <span className="hidden lg:inline">COMPARE HEROES</span>
            <span className="lg:hidden">VS</span>
          </button>

          <button
            type="button"
            onClick={onToggleAmbient}
            title="Toggle Avengers Main Theme (auto-ducks during quotes & FX)"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-mono-hud tracking-wider transition-all cursor-pointer ${
              isAmbientOn
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200 hover:bg-emerald-900/60'
                : 'bg-[#080d18] border-slate-700/80 text-slate-300 hover:text-white hover:border-slate-600'
            }`}
          >
            <ShieldEagleEmblem
              className={`w-3.5 h-3.5 ${isAmbientOn ? 'text-emerald-400' : 'text-slate-400'}`}
            />
            <span className="hidden xl:inline">
              {isAmbientOn ? 'THEME ON' : 'SOUNDTRACK'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onReplayIntro();
            }}
            title="Replay Stark HUD Intro"
            className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#080d18] hover:bg-slate-800/80 border border-slate-700/80 text-[11px] font-mono-hud tracking-wider text-slate-300 hover:text-white transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>INTRO</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border text-[11px] font-mono-hud tracking-wider transition-all cursor-pointer ${
              isMuted
                ? 'bg-rose-950/40 border-rose-500/40 text-rose-300 hover:bg-rose-950/60'
                : 'bg-[#080d18] border-slate-700/80 hover:border-sky-400/50 text-sky-200'
            }`}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span className="hidden sm:inline">OFF</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-sky-400" />
                <span className="hidden sm:inline">ON</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
