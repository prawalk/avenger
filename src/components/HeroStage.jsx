import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HeroPortrait } from './HeroArtwork';
import { soundEngine } from '../utils/soundEngine';

export function HeroStage({
  heroes,
  activeIndex,
  onChangeIndex,
  onSelectHero,
  onOpenRoster,
  isInteractive = true,
}) {
  const [direction, setDirection] = useState(1);
  const wheelLockRef = useRef(0);
  const touchStartXRef = useRef(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 90, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 90, damping: 24 });

  // Distinct spatial parallax depths across the 3 theatrical layers
  const glowX = useTransform(smoothX, [-0.5, 0.5], [26, -26]);
  const glowY = useTransform(smoothY, [-0.5, 0.5], [18, -18]);
  const titleX = useTransform(smoothX, [-0.5, 0.5], [18, -18]);
  const titleY = useTransform(smoothY, [-0.5, 0.5], [12, -12]);
  const figureX = useTransform(smoothX, [-0.5, 0.5], [-28, 28]);
  const figureY = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);

  const hero = heroes[activeIndex] || heroes[0];
  const { primary } = hero.theme;

  const stepHero = (delta) => {
    setDirection(delta >= 0 ? 1 : -1);
    const nextIdx = (activeIndex + delta + heroes.length) % heroes.length;
    soundEngine.playHover(520 + (nextIdx % 6) * 40);
    onChangeIndex(nextIdx);
  };

  useEffect(() => {
    if (!isInteractive) return;
    const onKeyDown = (e) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepHero(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepHero(-1);
      } else if (e.key === 'Enter') {
        soundEngine.playClick();
        onSelectHero(hero);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInteractive, activeIndex, hero.id]);

  const handleWheel = (e) => {
    if (!isInteractive) return;
    const dominant =
      Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(dominant) < 18) return;
    const now = performance.now();
    if (now - wheelLockRef.current < 480) return;
    wheelLockRef.current = now;
    stepHero(dominant > 0 ? 1 : -1);
  };

  const handleMouseMove = (e) => {
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const dx = touchStartXRef.current - endX;
    touchStartXRef.current = null;
    if (Math.abs(dx) > 45) {
      stepHero(dx > 0 ? 1 : -1);
    }
  };

  const titleLength = hero.alias.length;
  const titleFontSize =
    titleLength > 12
      ? 'clamp(2.4rem, 8.2vw, 7.2rem)'
      : 'clamp(3rem, 10.5vw, 9.5rem)';

  return (
    <section
      onWheel={handleWheel}
      onMouseMove={handleMouseMove}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative h-[calc(100vh-4rem)] min-h-[580px] w-full overflow-hidden bg-black select-none flex flex-col justify-between"
      style={{ perspective: 1400 }}
    >
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={hero.id}
          custom={direction}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 flex flex-col items-center justify-end"
        >
          {/* LAYER 1 (Deepest): Blurred Atmospheric Spotlight Glow */}
          <motion.div
            style={{ x: glowX, y: glowY }}
            className="absolute inset-0 pointer-events-none flex items-center justify-center"
          >
            <div
              className="w-[62vw] h-[52vh] rounded-full blur-[160px] opacity-[0.19]"
              style={{ backgroundColor: primary }}
            />
          </motion.div>

          {/* LAYER 2 (Mid-Back): Colossal Wide-Tracked Uppercase Title */}
          <motion.div
            style={{ x: titleX, y: titleY }}
            className="absolute inset-x-0 top-[9%] sm:top-[11%] z-10 flex flex-col items-center text-center px-6 pointer-events-none"
          >
            <div className="font-mono-hud text-[10px] sm:text-[11px] tracking-[0.34em] text-neutral-400 uppercase mb-3">
              {hero.code} · {hero.realName} · {hero.category}
            </div>
            <h1
              className="font-display font-black uppercase text-white leading-[0.95] tracking-[0.14em] max-w-[94vw] break-words"
              style={{
                fontSize: titleFontSize,
                textShadow: `0 12px 60px rgba(0,0,0,0.9)`,
              }}
            >
              {hero.alias}
            </h1>
          </motion.div>

          {/* LAYER 3 (Foreground): Seamless Edge-Masked MCU Portrait Centered on Lower Stage */}
          <motion.div
            style={{ x: figureX, y: figureY }}
            className="relative z-20 w-full max-w-[820px] h-[64vh] sm:h-[68vh] pointer-events-none flex items-end justify-center"
          >
            <div
              className="relative w-full h-full overflow-hidden"
              style={{
                WebkitMaskImage:
                  'radial-gradient(ellipse 64% 72% at 50% 56%, rgba(0,0,0,1) 36%, rgba(0,0,0,0.72) 60%, rgba(0,0,0,0) 86%)',
                maskImage:
                  'radial-gradient(ellipse 64% 72% at 50% 56%, rgba(0,0,0,1) 36%, rgba(0,0,0,0.72) 60%, rgba(0,0,0,0) 86%)',
              }}
            >
              <HeroPortrait
                hero={hero}
                className="w-full h-full object-cover object-top brightness-95 contrast-110"
              />
              {/* Bottom darkness fade */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to top, #000000 4%, rgba(0,0,0,0.58) 28%, transparent 62%)',
                }}
              />
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Center Bottom Overlay: Tagline + Double-Offset Geometric Wireframe CTA */}
      <div className="relative z-30 mt-auto pb-9 sm:pb-12 px-6 flex flex-col items-center text-center pointer-events-none">
        <p className="text-xs md:text-sm tracking-[0.28em] text-neutral-300 uppercase max-w-2xl mb-6 font-mono-hud drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
          “{hero.quote}”
        </p>

        {/* Double-Offset Geometric Wireframe CTA Button */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onSelectHero(hero);
          }}
          className="group relative pointer-events-auto px-9 py-3.5 cursor-pointer focus:outline-none"
        >
          {/* Back staggered wireframe trapezoid */}
          <span
            aria-hidden="true"
            className="absolute inset-0 translate-x-1.5 translate-y-1.5 border border-white/35 transition-transform duration-300 group-hover:translate-x-2 group-hover:translate-y-2"
            style={{
              clipPath: 'polygon(10px 0%, 100% 0%, calc(100% - 10px) 100%, 0% 100%)',
            }}
          />
          {/* Front staggered wireframe trapezoid */}
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-black/75 border border-white/85 transition-all duration-300 group-hover:bg-white group-hover:border-white"
            style={{
              clipPath: 'polygon(10px 0%, 100% 0%, calc(100% - 10px) 100%, 0% 100%)',
            }}
          />
          <span className="relative z-10 font-mono-hud text-[11px] sm:text-xs tracking-[0.3em] uppercase text-white group-hover:text-black font-semibold transition-colors duration-300">
            ENTER DOSSIER · PLAY SEQUENCE
          </span>
        </button>
      </div>

      {/* Left-Edge Vertical HUD Hero Index (01 ... 22) */}
      <div className="hidden md:flex fixed left-6 top-1/2 -translate-y-1/2 z-30 flex-col items-start gap-2.5">
        <div className="font-mono-hud text-[10px] tracking-[0.26em] text-neutral-500">
          {String(activeIndex + 1).padStart(2, '0')} /{' '}
          {String(heroes.length).padStart(2, '0')}
        </div>
        <div className="flex flex-col gap-1">
          {heroes.map((h, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setDirection(idx >= activeIndex ? 1 : -1);
                  onChangeIndex(idx);
                }}
                title={`${String(idx + 1).padStart(2, '0')} · ${h.alias}`}
                aria-label={`Feature ${h.alias}`}
                className="group py-0.5 flex items-center gap-2 cursor-pointer focus:outline-none"
              >
                <span
                  className="block h-px transition-all duration-300"
                  style={{
                    width: isActive ? 28 : 10,
                    backgroundColor: isActive ? '#ffffff' : 'rgba(255,255,255,0.22)',
                  }}
                />
                {isActive && (
                  <span className="font-mono-hud text-[9px] tracking-[0.22em] text-neutral-300 uppercase">
                    {h.alias}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onOpenRoster();
          }}
          className="mt-2 font-mono-hud text-[9px] tracking-[0.26em] text-neutral-400 hover:text-white uppercase cursor-pointer"
        >
          [ ALL FILES ]
        </button>
      </div>

      {/* Subtle Side-Edge Hairline Chevrons */}
      <button
        type="button"
        onClick={() => stepHero(-1)}
        aria-label="Previous Hero"
        className="absolute left-3 sm:left-8 top-1/2 -translate-y-1/2 z-30 md:left-auto md:right-20 md:top-auto md:bottom-11 md:translate-y-0 p-3 text-neutral-500 hover:text-white border border-transparent hover:border-white/20 transition-all cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={() => stepHero(1)}
        aria-label="Next Hero"
        className="absolute right-3 sm:right-8 top-1/2 -translate-y-1/2 z-30 md:top-auto md:bottom-11 md:translate-y-0 p-3 text-neutral-500 hover:text-white border border-transparent hover:border-white/20 transition-all cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Bottom Right Scroll / Arrow Hint */}
      <div className="hidden lg:block absolute left-8 bottom-11 z-30 font-mono-hud text-[10px] tracking-[0.25em] text-neutral-600 uppercase pointer-events-none">
        SCROLL OR ARROW KEYS TO BROWSE
      </div>
    </section>
  );
}
