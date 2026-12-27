import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export function Navbar({
  isMuted,
  onToggleMute,
  isAmbientOn,
  onToggleAmbient,
  isRosterOpen,
  onOpenRoster,
  onOpenCompare,
  onOpenIntel,
  onOpenInfiltrate,
  hasOmegaClearance,
  onGoHome,
  activeSection,
}) {
  const navItems = [
    {
      id: 'roster',
      label: 'ROSTER',
      active: isRosterOpen || activeSection === 'roster',
      onClick: () => {
        soundEngine.playClick();
        onOpenRoster();
      },
    },
    {
      id: 'intel',
      label: 'GLOBAL INTEL',
      active: activeSection === 'intel',
      onClick: () => {
        soundEngine.playClick();
        onOpenIntel();
      },
    },
    {
      id: 'infiltrate',
      label: 'INFILTRATE',
      active: activeSection === 'infiltrate',
      onClick: () => {
        soundEngine.playClick();
        onOpenInfiltrate();
      },
    },
    {
      id: 'compare',
      label: 'COMPARE',
      active: activeSection === 'compare',
      onClick: () => {
        soundEngine.playClick();
        onOpenCompare();
      },
    },
    {
      id: 'soundtrack',
      label: isAmbientOn ? 'SOUNDTRACK · ON' : 'SOUNDTRACK',
      active: isAmbientOn,
      onClick: onToggleAmbient,
    },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-black/75 backdrop-blur-xl">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Crisp Monochrome White Avengers Emblem + Optional LVL-10 OMEGA Stamp */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onGoHome();
            }}
            className="flex items-center gap-3 group cursor-pointer focus:outline-none"
            aria-label="MCU Archives Home"
          >
            <img
              src="/avengers-logo.svg"
              alt="Avengers Emblem"
              className="w-7 h-7 object-contain brightness-0 invert opacity-90 group-hover:opacity-100 transition-opacity"
            />
            <span className="hidden sm:inline font-display text-[11px] font-semibold tracking-[0.26em] text-neutral-300 group-hover:text-white uppercase transition-colors">
              MCU ARCHIVES
            </span>
          </button>

          {hasOmegaClearance && (
            <span
              title="Unlocked via S.H.I.E.L.D. Black Archive Breach"
              className="hidden md:inline-flex items-center px-2 py-0.5 border border-sky-300/30 bg-sky-950/25 font-mono-hud text-[9px] tracking-[0.22em] text-sky-200 uppercase"
            >
              LVL-10 OMEGA
            </span>
          )}
        </div>

        {/* Center: Wide-Tracked Minimalist Uppercase Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="flex items-center gap-4 sm:gap-7 md:gap-9 overflow-x-auto no-scrollbar py-1"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`relative py-2 font-display text-[10px] sm:text-[11px] font-semibold tracking-[0.22em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                item.active
                  ? 'text-white'
                  : 'text-neutral-400 hover:text-neutral-100'
              }`}
            >
              {item.label}
              {item.active && (
                <span className="absolute inset-x-0 bottom-0 h-px bg-white" />
              )}
            </button>
          ))}
        </nav>

        {/* Right: Minimal Audio Mute/Unmute Toggle */}
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          className="flex items-center gap-2 font-mono-hud text-[10px] tracking-[0.22em] uppercase text-neutral-400 hover:text-white transition-colors cursor-pointer shrink-0"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4 text-neutral-500" />
              <span className="hidden sm:inline">MUTED</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-white" />
              <span className="hidden sm:inline">AUDIO</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
