import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, FastForward } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const COMIC_PANELS = [
  '#9333ea',
  '#ef4444',
  '#38bdf8',
  '#f59e0b',
  '#22c55e',
  '#e11d48',
];

export function StarkIntro({ onComplete }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    soundEngine.playIntroBoot();

    const t1 = setTimeout(() => setPhase(1), 450);
    const t2 = setTimeout(() => setPhase(2), 1150);
    const t3 = setTimeout(() => onComplete(), 2100);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.08, filter: 'blur(12px)' }}
      transition={{ duration: 0.45, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#03050a] overflow-hidden select-none"
    >
      {/* Rapid Comic-Panel Color Flash Strip */}
      <div className="absolute inset-0 grid grid-cols-6 opacity-20 pointer-events-none">
        {COMIC_PANELS.map((color, idx) => (
          <motion.div
            key={color}
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{
              scaleY: [0, 1, 0.25],
              opacity: [0, 0.85, 0.12],
            }}
            transition={{
              duration: 0.9,
              delay: idx * 0.06,
              ease: 'easeOut',
            }}
            style={{ backgroundColor: color, transformOrigin: idx % 2 === 0 ? 'top' : 'bottom' }}
          />
        ))}
      </div>

      {/* HUD Grid & Scanlines */}
      <div className="absolute inset-0 hud-grid opacity-80" />
      <div className="absolute inset-0 hud-scanlines" />

      {/* Rotating Stark HUD Rings */}
      <div className="relative flex items-center justify-center w-72 h-72 sm:w-96 sm:h-96">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-full border border-sky-400/35 border-dashed"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-5 rounded-full border-2 border-t-sky-400 border-r-transparent border-b-cyan-300/60 border-l-transparent"
        />
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: [0.6, 1.08, 1], opacity: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative flex flex-col items-center justify-center text-center px-6"
        >
          <div className="w-16 h-16 rounded-2xl bg-sky-500/15 border border-sky-400/50 flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(56,189,248,0.4)]">
            <Shield className="w-8 h-8 text-sky-400" />
          </div>

          <p className="font-mono-hud text-[11px] tracking-[0.35em] text-sky-400 uppercase mb-1">
            {phase === 0
              ? 'CALIBRATING STARK HUD...'
              : phase === 1
                ? 'DECRYPTING S.H.I.E.L.D. VAULT...'
                : 'AVENGERS INITIATIVE: ONLINE'}
          </p>

          <h1 className="font-display text-2xl sm:text-3xl font-black tracking-wider text-white drop-shadow-[0_0_20px_rgba(56,189,248,0.6)]">
            MCU ARCHIVES
          </h1>

          {/* Animated Boot Bar */}
          <div className="w-48 sm:w-64 h-1.5 bg-slate-800/90 rounded-full overflow-hidden mt-4 border border-sky-500/20">
            <motion.div
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 1.85, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-gradient-to-r from-sky-500 via-cyan-300 to-blue-500 shadow-[0_0_12px_#38bdf8]"
            />
          </div>
        </motion.div>
      </div>

      {/* Skip Intro Button */}
      <button
        onClick={() => {
          soundEngine.playClick();
          onComplete();
        }}
        className="absolute bottom-8 right-8 flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/80 hover:bg-sky-500/20 border border-slate-700 hover:border-sky-400/60 text-xs font-mono-hud tracking-widest text-slate-300 hover:text-sky-200 transition-all cursor-pointer backdrop-blur-md"
      >
        <span>SKIP INTRO</span>
        <FastForward className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
}
