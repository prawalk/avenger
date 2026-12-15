import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Zap, ChevronRight } from 'lucide-react';
import { HeroPortrait } from './HeroArtwork';
import { soundEngine } from '../utils/soundEngine';

function ThanosDustCanvas({ mode, primaryColor, secondaryColor }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pad = 42;
    const rectW = canvas.parentElement?.clientWidth || 280;
    const rectH = canvas.parentElement?.clientHeight || 390;
    const cw = rectW + pad * 2;
    const ch = rectH + pad * 2;
    canvas.width = cw;
    canvas.height = ch;

    const palette = [
      '#c4b299',
      '#8d7f71',
      '#57534e',
      '#a8a29e',
      primaryColor || '#94a3b8',
      secondaryColor || '#d6d3d1',
      mode === 'restoring' ? '#4ade80' : '#f59e0b',
    ];

    const particles = [];
    const count = 1350;
    for (let i = 0; i < count; i++) {
      const originX = pad + Math.random() * rectW;
      const originY = pad + Math.random() * rectH;
      // Normalized diagonal sweep order from top-right (0) to bottom-left (1)
      const diag = ((rectW - (originX - pad)) / rectW) * 0.55 + ((originY - pad) / rectH) * 0.45;
      particles.push({
        ox: originX,
        oy: originY,
        dx: 45 + Math.random() * 145,
        dy: -(25 + Math.random() * 125),
        turb: (Math.random() - 0.5) * 28,
        delay: diag * 0.62,
        dur: 0.48 + Math.random() * 0.45,
        size: 1.2 + Math.random() * 2.7,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }

    const start = performance.now();
    const totalDur = mode === 'restoring' ? 1.5 : 2.15;
    let animId;

    const tick = (now) => {
      const elapsed = (now - start) / 1000;
      ctx.clearRect(0, 0, cw, ch);

      const globalT = Math.min(1, elapsed / totalDur);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let local;
        if (mode === 'dusting') {
          local = (globalT * 1.18 - p.delay) / p.dur;
        } else {
          // Reverse Snap: flow backward from dispersed dust back onto origin
          const revT = 1 - globalT;
          local = (revT * 1.18 - p.delay) / p.dur;
        }
        if (local <= 0 || local >= 1.15) continue;

        const ease = 1 - Math.pow(1 - Math.min(1, local), 2);
        const px = p.ox + p.dx * ease + Math.sin(ease * 6 + p.turb) * 8;
        const py = p.oy + p.dy * ease + Math.cos(ease * 5 + p.turb) * 6;
        const alpha =
          local < 0.15
            ? local / 0.15
            : Math.max(0, 1 - (local - 0.15) / 0.95);

        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = p.color;
        ctx.fillRect(px, py, p.size, p.size);
      }

      ctx.globalAlpha = 1;
      if (elapsed < totalDur) {
        animId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, cw, ch);
      }
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [mode, primaryColor, secondaryColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute -inset-[42px] z-40"
      style={{ width: 'calc(100% + 84px)', height: 'calc(100% + 84px)' }}
    />
  );
}

export function HeroCard({ hero, index, onSelect, onHoverHero, snapStatus = 'normal' }) {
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
  const { primary, secondary, glow } = hero.theme;

  const glareBg = useTransform(
    [glareX, glareY],
    ([x, y]) =>
      `radial-gradient(circle at ${x} ${y}, ${primary}48 0%, transparent 56%)`
  );
  const foilBg = useTransform(
    [glareX, glareY],
    ([x, y]) =>
      `linear-gradient(125deg, transparent 15%, rgba(56,189,248,0.22) 32%, rgba(217,70,239,0.22) 48%, rgba(250,204,21,0.2) 62%, transparent 82%), radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.45) 0%, transparent 45%)`
  );

  const isBlipped = snapStatus === 'dusted';
  const isDusting = snapStatus === 'dusting';
  const isRestoring = snapStatus === 'restoring';
  const isLocked = isBlipped || isDusting;

  const handleMouseMove = (e) => {
    if (isLocked || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseEnter = () => {
    if (isLocked) return;
    setIsHovered(true);
    onHoverHero?.(hero);
    soundEngine.playHover(560 + (index % 6) * 55);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
    onHoverHero?.(null);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.35) }}
      style={{ perspective: 1100 }}
      className="relative"
    >
      {/* Real HTML5 Canvas Dust Disintegration / Reverse Time Snap Layer */}
      {(isDusting || isRestoring) && (
        <ThanosDustCanvas
          mode={isDusting ? 'dusting' : 'restoring'}
          primaryColor={primary}
          secondaryColor={secondary}
        />
      )}

      {isBlipped ? (
        <div
          title="Disintegrated by Infinity Snap — use the Time Stone to restore"
          className="relative w-full h-[388px] sm:h-[420px] rounded-2xl border border-dashed border-amber-500/25 bg-[#04060c]/85 flex flex-col items-center justify-center p-6 text-center overflow-hidden select-none"
        >
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 40%, rgba(245,158,11,0.22), transparent 68%)',
            }}
          />
          <div className="w-12 h-12 rounded-full border border-amber-500/30 bg-amber-500/5 flex items-center justify-center mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/70 animate-pulse" />
          </div>
          <div className="font-mono-hud text-[10px] tracking-[0.26em] text-amber-400/80 uppercase">
            BLIPPED // SNAP EVENT
          </div>
          <h3 className="font-display text-lg font-bold text-slate-400/80 mt-1 line-through decoration-amber-500/40">
            {hero.alias}
          </h3>
          <p className="font-mono-hud text-[10px] text-slate-500 mt-2">
            REQUIRES TIME STONE REVERSAL
          </p>
        </div>
      ) : (
        <motion.button
          ref={cardRef}
          type="button"
          disabled={isDusting}
          onClick={() => {
            if (isLocked) return;
            soundEngine.playClick();
            onSelect(hero);
          }}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          animate={
            isDusting
              ? { opacity: [1, 0.72, 0.08], filter: ['brightness(1)', 'sepia(0.6) brightness(1.25)', 'grayscale(1) blur(3px)'] }
              : isRestoring
                ? { opacity: [0.15, 1], filter: ['hue-rotate(95deg) brightness(1.4)', 'hue-rotate(0deg) brightness(1)'] }
                : { opacity: 1, filter: 'none' }
          }
          transition={{ duration: isDusting ? 1.8 : 1.2, ease: 'easeOut' }}
          style={{
            rotateX,
            rotateY,
            transformStyle: 'preserve-3d',
            boxShadow: isHovered
              ? `0 22px 45px -12px ${glow}, 0 0 0 1px ${primary}aa`
              : '0 10px 30px -15px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.08)',
          }}
          whileTap={isLocked ? undefined : { scale: 0.97 }}
          className="group relative w-full text-left rounded-2xl overflow-hidden hud-glass transition-shadow duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          {/* Dynamic Cursor Glare + 3D Holographic Foil Reflection */}
          <motion.div
            className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
            style={{ background: glareBg }}
          />
          <motion.div
            className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-65 transition-opacity duration-300 z-20 mix-blend-color-dodge"
            style={{ background: foilBg }}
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
      )}
    </motion.div>
  );
}
