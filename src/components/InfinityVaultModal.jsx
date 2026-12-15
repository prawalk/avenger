import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const INFINITY_STONES = [
  {
    id: 'space',
    name: 'SPACE STONE',
    vessel: 'The Tesseract',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.55)',
    effectDesc: 'Opens an unstable cerulean portal warp across the UI.',
  },
  {
    id: 'mind',
    name: 'MIND STONE',
    vessel: 'Loki Scepter / Vision',
    color: '#facc15',
    glow: 'rgba(250, 204, 21, 0.55)',
    effectDesc: 'Projects golden neural synaptic waves across the dashboard.',
  },
  {
    id: 'reality',
    name: 'REALITY STONE',
    vessel: 'The Aether',
    color: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.55)',
    effectDesc: 'Fractures the archive into crimson Aether glitch cubes.',
  },
  {
    id: 'power',
    name: 'POWER STONE',
    vessel: 'The Orb of Morag',
    color: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.55)',
    effectDesc: 'Releases a massive violet shockwave with cosmic bass impact.',
  },
  {
    id: 'time',
    name: 'TIME STONE',
    vessel: 'Eye of Agamotto',
    color: '#22c55e',
    glow: 'rgba(34, 197, 94, 0.55)',
    effectDesc: 'Spins glowing green Eldritch clock runes in reverse tempo.',
  },
  {
    id: 'soul',
    name: 'SOUL STONE',
    vessel: 'Sanctum of Vormir',
    color: '#f97316',
    glow: 'rgba(249, 115, 22, 0.55)',
    effectDesc: 'Opens the amber astral conduit of the Soulworld.',
  },
];

export function InfinityVaultModal({
  onClose,
  onTriggerStoneFX,
  onInitiateSnap,
  onReverseSnap,
  snappedCount,
  totalHeroes,
}) {
  const [selectedStoneId, setSelectedStoneId] = useState('power');
  const activeStone =
    INFINITY_STONES.find((s) => s.id === selectedStoneId) || INFINITY_STONES[0];

  const isSnapped = snappedCount > 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/88 backdrop-blur-xl"
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        transition={{ type: 'spring', stiffness: 270, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl rounded-3xl hud-glass border overflow-hidden shadow-2xl"
        style={{
          borderColor: `${activeStone.color}66`,
          boxShadow: `0 30px 90px -20px ${activeStone.glow}`,
        }}
      >
        {/* Top Vault Header */}
        <div className="px-6 py-4 border-b border-white/10 bg-[#050812]/95 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Custom Infinity Gauntlet 6-Stone Emblem */}
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center border bg-black/70"
              style={{
                borderColor: `${activeStone.color}66`,
                boxShadow: `0 0 18px ${activeStone.glow}`,
              }}
            >
              <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
                <path
                  d="M10 27V18L8 12V7H11V11H13V5H16V11H18V6H21V11H23V9H25V17L22 27H10Z"
                  stroke="#fbbf24"
                  strokeWidth="1.6"
                  fill="rgba(251,191,36,0.14)"
                />
                <circle cx="11" cy="14" r="1.4" fill="#a855f7" />
                <circle cx="15" cy="13.5" r="1.4" fill="#38bdf8" />
                <circle cx="19" cy="14" r="1.4" fill="#ef4444" />
                <circle cx="22.5" cy="15" r="1.3" fill="#f97316" />
                <circle cx="16.5" cy="18.5" r="2.2" fill="#facc15" />
                <circle cx="9.5" cy="19.5" r="1.4" fill="#22c55e" />
              </svg>
            </div>
            <div>
              <p className="font-mono-hud text-[10px] tracking-[0.28em] text-amber-300 uppercase">
                Nidavellir Containment Chamber // Omega Access
              </p>
              <h2 className="font-display text-lg sm:text-2xl font-black tracking-wide text-white">
                INFINITY VAULT // THE SNAP
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Close Infinity Vault"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Vault Content */}
        <div className="p-5 sm:p-7 bg-[#03050b] max-h-[82vh] overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left: Interactive 6-Stone Orbital Matrix */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {INFINITY_STONES.map((stone) => {
                const isSelected = stone.id === activeStone.id;
                return (
                  <motion.button
                    key={stone.id}
                    type="button"
                    whileHover={{ y: -4, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      setSelectedStoneId(stone.id);
                      soundEngine.playStoneEffect(stone.id);
                      onTriggerStoneFX(stone.id);
                    }}
                    className="group relative rounded-2xl p-4 border text-left transition-all cursor-pointer overflow-hidden bg-slate-950/90"
                    style={{
                      borderColor: isSelected ? stone.color : 'rgba(255,255,255,0.12)',
                      boxShadow: isSelected
                        ? `0 0 28px ${stone.glow}, inset 0 0 20px ${stone.color}22`
                        : 'none',
                    }}
                  >
                    {/* Glowing Faceted Stone Crystal */}
                    <div className="flex items-center justify-between mb-3">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center border"
                        style={{
                          borderColor: `${stone.color}88`,
                          background: `radial-gradient(circle at 35% 30%, #ffffff, ${stone.color} 55%, rgba(0,0,0,0.85))`,
                          boxShadow: `0 0 22px ${stone.glow}`,
                        }}
                      >
                        <div className="w-3.5 h-5 rotate-12 rounded-sm bg-white/35 blur-[0.5px]" />
                      </div>
                      <span
                        className="font-mono-hud text-[9px] tracking-widest uppercase px-2 py-0.5 rounded border"
                        style={{
                          color: stone.color,
                          borderColor: `${stone.color}44`,
                          backgroundColor: `${stone.color}18`,
                        }}
                      >
                        ACTIVATE
                      </span>
                    </div>

                    <div className="font-display text-xs sm:text-sm font-black text-white">
                      {stone.name}
                    </div>
                    <div className="font-mono-hud text-[10px] text-slate-400 mt-0.5">
                      {stone.vessel}
                    </div>
                    <p className="text-[11px] text-slate-300 mt-2 leading-snug">
                      {stone.effectDesc}
                    </p>
                  </motion.button>
                );
              })}
            </div>

            {/* Right: Infinity Gauntlet Decimation Control */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl border border-amber-400/30 bg-gradient-to-b from-slate-900/90 to-black/95 p-6 relative overflow-hidden">
              <div
                className="absolute -top-20 -right-20 w-56 h-56 rounded-full blur-3xl opacity-25 pointer-events-none"
                style={{ backgroundColor: isSnapped ? '#22c55e' : '#f59e0b' }}
              />

              <div className="relative z-10">
                <div className="font-mono-hud text-[10px] tracking-[0.26em] text-amber-300 uppercase mb-1">
                  URu GAUNTLET PROTOCOL // {snappedCount}/{totalHeroes} DUSTED
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-black text-white">
                  {isSnapped ? 'THE BLIP IS ACTIVE' : 'DECIMATION EVENT'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                  {isSnapped
                    ? `${snappedCount} Avengers have disintegrated into ash across the main grid. Channel the green Time Stone to reverse entropy and bring everyone back.`
                    : 'Channel all six Infinity Stones to disintegrate 50% of the Avengers roster into drifting ash particles across the main dashboard.'}
                </p>

                {/* Central Gauntlet Ring Status */}
                <div className="my-6 flex items-center justify-center">
                  <div className="relative w-32 h-32 rounded-full border border-amber-400/35 flex items-center justify-center bg-black/70 shadow-[0_0_40px_rgba(245,158,11,0.2)]">
                    <svg viewBox="0 0 64 64" className="w-20 h-20" fill="none">
                      <path
                        d="M22 54V36L17 24V14H22V22H26V10H32V22H36V12H42V22H46V18H50V34L44 54H22Z"
                        stroke={isSnapped ? '#22c55e' : '#fbbf24'}
                        strokeWidth="2.2"
                        fill={isSnapped ? 'rgba(34,197,94,0.16)' : 'rgba(251,191,36,0.16)'}
                      />
                      <circle cx="22" cy="27" r="2.6" fill="#a855f7" />
                      <circle cx="30" cy="26" r="2.6" fill="#38bdf8" />
                      <circle cx="38" cy="27" r="2.6" fill="#ef4444" />
                      <circle cx="45" cy="29" r="2.4" fill="#f97316" />
                      <circle cx="33" cy="36" r="4.2" fill="#facc15" />
                      <circle cx="19" cy="38" r="2.6" fill="#22c55e" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="relative z-10 flex flex-col gap-3">
                {!isSnapped ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playInfinitySnap();
                      onInitiateSnap();
                    }}
                    className="w-full py-3.5 px-5 rounded-2xl font-display text-xs sm:text-sm font-black tracking-[0.18em] text-slate-950 bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-400 hover:brightness-110 transition-all shadow-[0_0_32px_rgba(251,191,36,0.45)] cursor-pointer"
                  >
                    [ INITIATE THE SNAP ]
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playReverseSnap();
                      onReverseSnap();
                    }}
                    className="w-full py-3.5 px-5 rounded-2xl font-display text-xs sm:text-sm font-black tracking-[0.16em] text-slate-950 bg-gradient-to-r from-emerald-300 via-green-400 to-teal-300 hover:brightness-110 transition-all shadow-[0_0_32px_rgba(34,197,94,0.5)] cursor-pointer"
                  >
                    [ USE TIME STONE: REVERSE SNAP ]
                  </button>
                )}

                <div className="text-center font-mono-hud text-[10px] text-slate-400">
                  TIP: CLICK ANY OF THE 6 STONES TO TRIGGER ITS COSMIC EFFECT
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
