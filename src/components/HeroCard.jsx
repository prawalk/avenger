import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Zap, ChevronRight } from 'lucide-react';
import { HeroPortrait } from './HeroArtwork';
import { soundEngine } from '../utils/soundEngine';

export function HeroCard({ hero, index, onSelect, onHoverHero }) {
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [11, -11]);
  const rotateY = useTransform(smoothX, [0, 1], [-11, 11]);
  const glareX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(smoothY, [0, 1], ['0%', '100%']);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    onHoverHero?.(hero);
    // Slightly tune hover pitch per hero index for cool tactile variety
    soundEngine.playHover(560 + (index % 6) * 55);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
    onHoverHero?.(null);
  };

  const { primary, secondary, glow } = hero.theme;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.35) }}
      style={{ perspective: 1100 }}
    >
      <motion.button
        ref={cardRef}
        type="button"
        onClick={() => {
          soundEngine.playClick();
          onSelect(hero);
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          boxShadow: isHovered
            ? `0 22px 45px -12px ${glow}, 0 0 0 1px ${primary}aa`
            : '0 10px 30px -15px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.08)',
        }}
        whileTap={{ scale: 0.97 }}
        className="group relative w-full text-left rounded-2xl overflow-hidden hud-glass transition-shadow duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
      >
        {/* Dynamic Cursor Glare */}
        <motion.div
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
          style={{
            background: useTransform(
              [glareX, glareY],
              ([x, y]) =>
                `radial-gradient(circle at ${x} ${y}, ${primary}38 0%, transparent 58%)`
            ),
          }}
        />

        {/* Animated Top Accent Bar */}
        <div
          className="h-1 w-full transition-all duration-300"
          style={{
            background: `linear-gradient(90deg, ${primary}, ${secondary})`,
            opacity: isHovered ? 1 : 0.45,
          }}
        />

        {/* Card Header Metadata */}
        <div className="px-4 pt-3.5 flex items-center justify-between text-[11px] font-mono-hud">
          <span className="text-slate-400 tracking-widest">{hero.code}</span>
          <span
            className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase border"
            style={{
              color: hero.theme.accent,
              backgroundColor: `${primary}22`,
              borderColor: `${primary}55`,
            }}
          >
            {hero.category}
          </span>
        </div>

        {/* Hero Portrait Showcase */}
        <div
          className="relative h-52 sm:h-56 w-full flex items-center justify-center px-6 pt-2 overflow-hidden"
          style={{ transform: 'translateZ(26px)' }}
        >
          {/* Ambient radial aura behind portrait */}
          <div
            className="absolute w-40 h-40 rounded-full blur-2xl transition-all duration-500 pointer-events-none"
            style={{
              backgroundColor: primary,
              opacity: isHovered ? 0.32 : 0.14,
              transform: isHovered ? 'scale(1.25)' : 'scale(0.95)',
            }}
          />
          <HeroPortrait
            hero={hero}
            className="relative z-10 w-44 h-44 sm:w-48 sm:h-48 drop-shadow-[0_10px_22px_rgba(0,0,0,0.7)] transition-transform duration-300 group-hover:scale-108"
          />
        </div>

        {/* Card Footer Info */}
        <div
          className="relative z-10 px-5 pb-5 pt-2 border-t border-white/5 bg-black/35"
          style={{ transform: 'translateZ(18px)' }}
        >
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="font-mono-hud text-[11px] tracking-[0.2em] text-slate-400 uppercase">
                {hero.realName}
              </p>
              <h3 className="font-display text-lg sm:text-xl font-bold tracking-wide text-white group-hover:text-sky-100 transition-colors">
                {hero.alias}
              </h3>
            </div>
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center border transition-all duration-300 group-hover:translate-x-0.5"
              style={{
                borderColor: isHovered ? primary : 'rgba(255,255,255,0.12)',
                backgroundColor: isHovered ? `${primary}2a` : 'rgba(255,255,255,0.03)',
                color: isHovered ? hero.theme.accent : '#94a3b8',
              }}
            >
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] font-mono-hud text-slate-400">
            <span className="flex items-center gap-1.5">
              <Zap className="w-3 h-3" style={{ color: primary }} />
              <span className="truncate max-w-[175px]">{hero.signatureTitle}</span>
            </span>
            <span
              className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 font-semibold"
              style={{ color: hero.theme.accent }}
            >
              LAUNCH
            </span>
          </div>
        </div>
      </motion.button>
    </motion.div>
  );
}
