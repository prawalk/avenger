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
        {/* Dynamic Cursor Glare + 3D Holographic Foil Reflection */}
        <motion.div
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
          style={{
            background: useTransform(
              [glareX, glareY],
              ([x, y]) =>
                `radial-gradient(circle at ${x} ${y}, ${primary}48 0%, transparent 56%)`
            ),
          }}
        />
        <motion.div
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-65 transition-opacity duration-300 z-20 mix-blend-color-dodge"
          style={{
            background: useTransform(
              [glareX, glareY],
              ([x, y]) =>
                `linear-gradient(125deg, transparent 15%, rgba(56,189,248,0.22) 32%, rgba(217,70,239,0.22) 48%, rgba(250,204,21,0.2) 62%, transparent 82%), radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.45) 0%, transparent 45%)`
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

        {/* Hero Real Photo Showcase with Cinematic Vignette & Neon Rim-Lighting */}
        <div
          className="relative h-64 sm:h-72 w-full overflow-hidden bg-slate-950"
          style={{ transform: 'translateZ(20px)' }}
        >
          <HeroPortrait
            hero={hero}
            className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-110"
          />

          {/* Cinematic Vignette Overlay */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 35%, transparent 38%, rgba(4, 6, 12, 0.72) 100%)',
            }}
          />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050811] via-[#050811]/75 to-transparent pointer-events-none" />

          {/* Neon Rim-Light Border */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={{
              boxShadow: isHovered
                ? `inset 0 0 34px ${primary}75, inset 0 2px 18px ${secondary}55`
                : `inset 0 0 20px ${primary}33`,
            }}
          />

          {/* Floating Card Header Metadata */}
          <div className="absolute top-3 left-3.5 right-3.5 z-10 flex items-center justify-between text-[11px] font-mono-hud">
            <span className="px-2 py-0.5 rounded-md bg-black/65 backdrop-blur-md border border-white/10 text-slate-300 tracking-widest">
              {hero.code}
            </span>
            <span
              className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase border backdrop-blur-md"
              style={{
                color: hero.theme.accent,
                backgroundColor: `${primary}35`,
                borderColor: `${primary}77`,
              }}
            >
              {hero.category}
            </span>
          </div>
        </div>

        {/* Card Footer Info */}
        <div
          className="relative z-10 px-5 pb-5 pt-3 border-t border-white/10 bg-[#050811]/95"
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
