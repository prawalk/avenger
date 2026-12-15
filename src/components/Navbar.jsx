import React from 'react';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  ShieldCheck,
  Music,
  Mic,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export function Navbar({
  isMuted,
  onToggleMute,
  isAmbientOn,
  onToggleAmbient,
  onOpenCompare,
  onOpenSquad,
  onOpenQuiz,
  onReplayIntro,
  onGoHome,
  activeHero,
  heroCount,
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
              AVENGERS INITIATIVE // {heroCount} FILES
            </p>
          </div>
        </button>

        {/* Right: Modes & Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenSquad();
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-[11px] sm:text-xs font-mono-hud tracking-wider text-amber-200 hover:text-white transition-all cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-amber-300" fill="none">
              <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" stroke="currentColor" strokeWidth="2" />
              <circle cx="12" cy="12" r="2.5" fill="currentColor" />
            </svg>
            <span className="hidden md:inline">ASSEMBLE SQUAD</span>
            <span className="md:hidden">SQUAD</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenQuiz();
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-fuchsia-500/15 hover:bg-fuchsia-500/25 border border-fuchsia-400/45 text-[11px] sm:text-xs font-mono-hud tracking-wider text-fuchsia-200 hover:text-white transition-all cursor-pointer"
          >
            <Mic className="w-3.5 h-3.5 text-fuchsia-300" />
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
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-indigo-300" fill="none">
              <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" strokeDasharray="4 2" />
              <line x1="12" y1="2" x2="12" y2="22" stroke="currentColor" strokeWidth="1.6" />
              <line x1="2" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            <span className="hidden lg:inline">COMPARE HEROES</span>
            <span className="lg:hidden">VS</span>
          </button>

          <button
            type="button"
            onClick={onToggleAmbient}
            title="Toggle Avengers Ambient Soundtrack (auto-ducks during quotes & FX)"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono-hud tracking-wider transition-all cursor-pointer ${
              isAmbientOn
                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/25'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">
              {isAmbientOn ? 'AMBIENT ON' : 'AMBIENT SOUNDTRACK'}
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
