import React from 'react';
import { Volume2, VolumeX, RotateCcw, ShieldCheck } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export function Navbar({
  isMuted,
  onToggleMute,
  onReplayIntro,
  onGoHome,
  activeHero,
  heroCount,
}) {
  const accent = activeHero?.theme?.primary || '#38bdf8';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#04060c]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Identity */}
        <button
          onClick={() => {
            soundEngine.playClick();
            onGoHome();
          }}
          className="flex items-center gap-3 text-left group cursor-pointer"
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-300 group-hover:scale-105"
            style={{
              borderColor: `${accent}66`,
              backgroundColor: `${accent}1a`,
              boxShadow: `0 0 18px ${accent}33`,
            }}
          >
            <span
              className="font-display font-black text-lg"
              style={{ color: accent }}
            >
              A
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-sm sm:text-base font-extrabold tracking-wider text-white">
                MCU ARCHIVES
              </span>
              <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-hud tracking-widest bg-sky-500/10 text-sky-300 border border-sky-400/30">
                <ShieldCheck className="w-3 h-3" />
                LEVEL 10
              </span>
            </div>
            <p className="font-mono-hud text-[10px] sm:text-[11px] tracking-[0.22em] text-slate-400 uppercase">
              AVENGERS INITIATIVE // {heroCount} FILES
            </p>
          </div>
        </button>

        {/* Right: Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => {
              soundEngine.playClick();
              onReplayIntro();
            }}
            title="Replay Stark HUD Intro"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono-hud tracking-wider text-slate-300 hover:text-white transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>HUD INTRO</span>
          </button>

          <button
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg border text-xs font-mono-hud tracking-wider transition-all cursor-pointer ${
              isMuted
                ? 'bg-rose-500/10 border-rose-500/40 text-rose-300 hover:bg-rose-500/20'
                : 'bg-sky-500/10 border-sky-400/40 text-sky-200 hover:bg-sky-500/20'
            }`}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span className="hidden xs:inline">AUDIO OFF</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span className="hidden xs:inline">AUDIO ON</span>
                {/* Live Equalizer Bars */}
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
