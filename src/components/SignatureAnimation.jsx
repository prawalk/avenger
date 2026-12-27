import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { HeroPortrait } from './HeroArtwork';
import { soundEngine } from '../utils/soundEngine';

const FALLBACK_DURATION_MS = 3800;

function getAtmosphericPreset(heroId) {
  if (['iron-man', 'doctor-strange', 'shang-chi', 'scarlet-witch'].includes(heroId)) {
    return 'embers';
  }
  if (['thor', 'daredevil', 'moon-knight', 'black-widow'].includes(heroId)) {
    return 'rain';
  }
  if (['captain-america', 'black-panther', 'winter-soldier', 'captain-marvel'].includes(heroId)) {
    return 'shaft';
  }
  return 'glint';
}

function getSubtitleHue(primaryHex) {
  return primaryHex || '#ffffff';
}

/**
 * Seamless IMAX "Pull-Through" Transition:
 * 1) Hero's colossal Montserrat name dives toward camera (scale 1 -> 2.4) and dissolves
 * 2) 2.39:1 anamorphic letterbox frame rack-focuses Hero HD still from blur(8px) scale(1.09) -> blur(0px) scale(1.02)
 * 3) Subtle anamorphic optical flare streak + organic film grain + grounded High-DPI atmospheric particles
 * 4) Real dialogue .mp3 audio synced word-by-word in Inter/Montserrat + ultra-thin hairline waveform
 * 5) On dialogue end or SKIP, letterbox bars part outward revealing HeroDossier already mounted beneath
 */
export function SignatureAnimation({ hero, onComplete }) {
  const fxCanvasRef = useRef(null);
  const audioRef = useRef(null);
  const finishedRef = useRef(false);
  const timersRef = useRef([]);
  const fallbackModeRef = useRef(false);
  const startTimeRef = useRef(0);

  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(0);

  const words = useMemo(
    () => (hero.quote || '').trim().split(/\s+/).filter(Boolean),
    [hero.quote]
  );

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  const stopAudioImmediately = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      try {
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // ignore audio cleanup issues
      }
      audioRef.current = null;
    }
  }, []);

  const beginApertureReveal = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearAllTimers();
    stopAudioImmediately();
    soundEngine.stopAllEffects();
    setIsExiting(true);

    const tExit = setTimeout(() => {
      onComplete();
    }, 460);
    timersRef.current.push(tExit);
  }, [clearAllTimers, stopAudioImmediately, onComplete]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' || e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        soundEngine.playClick();
        beginApertureReveal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [beginApertureReveal]);

  // Synchronized dialogue audio playback (no video playback, no AI voice)
  useEffect(() => {
    finishedRef.current = false;
    fallbackModeRef.current = false;
    startTimeRef.current = performance.now();

    const addTimer = (fn, ms) => {
      const id = setTimeout(fn, ms);
      timersRef.current.push(id);
      return id;
    };

    const startFallbackTimer = () => {
      if (fallbackModeRef.current || finishedRef.current) return;
      fallbackModeRef.current = true;
      const elapsed = performance.now() - startTimeRef.current;
      const remaining = Math.max(600, FALLBACK_DURATION_MS - elapsed);
      addTimer(() => beginApertureReveal(), remaining);
    };

    if (soundEngine.isMuted) {
      startFallbackTimer();
    } else {
      const mp3Path = hero.customAudioUrl || `/audio/${hero.id}.mp3?v=5`;
      try {
        const audio = new Audio(mp3Path);
        audio.preload = 'auto';
        audio.volume = 0.95;
        audioRef.current = audio;

        audio.onended = () => beginApertureReveal();
        audio.onerror = () => {
          stopAudioImmediately();
          startFallbackTimer();
        };

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            stopAudioImmediately();
            startFallbackTimer();
          });
        }
      } catch {
        startFallbackTimer();
      }
    }

    return () => {
      clearAllTimers();
      stopAudioImmediately();
      soundEngine.stopAllEffects();
    };
  }, [hero, clearAllTimers, stopAudioImmediately, beginApertureReveal]);

  // Smooth audio progress tracker
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      if (finishedRef.current) return;
      const audio = audioRef.current;
      if (audio && audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
        setProgress(Math.min(1, audio.currentTime / audio.duration));
      } else if (fallbackModeRef.current) {
        const elapsed = performance.now() - startTimeRef.current;
        setProgress(Math.min(1, elapsed / FALLBACK_DURATION_MS));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Grounded High-DPI Atmospheric Particle Depth (up to 3x DPR)
  useEffect(() => {
    const canvas = fxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const preset = getAtmosphericPreset(hero.id);
    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 3);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const count = preset === 'rain' ? 110 : 65;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      z: 0.35 + Math.random() * 0.95,
      size: preset === 'rain' ? 1 + Math.random() * 0.8 : 0.9 + Math.random() * 2.2,
      vx: preset === 'rain' ? -1.4 - Math.random() * 0.9 : (Math.random() - 0.5) * 0.35,
      vy:
        preset === 'rain'
          ? 7.5 + Math.random() * 5.5
          : preset === 'embers'
            ? -(0.35 + Math.random() * 0.75)
            : (Math.random() - 0.5) * 0.25,
      alpha: 0.14 + Math.random() * 0.42,
      phase: Math.random() * Math.PI * 2,
    }));

    const start = performance.now();
    let rafId = 0;

    const render = (now) => {
      const t = (now - start) * 0.001;
      ctx.clearRect(0, 0, w, h);

      if (hero.id === 'loki') {
        // Yggdrasil World Tree growing from interwoven emerald-green and antique-gold timeline strands
        const grow = Math.min(1, t / 2.2);
        const cx = w * 0.5;
        const baseY = h;

        // Interwoven root-to-trunk strands flanking sides and converging softly into canopy
        const trunkStrands = [
          { side: -1, spread: 0.14, hue: '#10b981' },
          { side: -1, spread: 0.08, hue: '#d4af37' },
          { side: 1, spread: 0.14, hue: '#10b981' },
          { side: 1, spread: 0.08, hue: '#d4af37' },
          { side: -1, spread: 0.22, hue: '#059669' },
          { side: 1, spread: 0.22, hue: '#059669' },
        ];

        trunkStrands.forEach((st, idx) => {
          const rootX = cx + st.side * w * (0.28 + idx * 0.03);
          const waistX = cx + st.side * w * (0.12 + st.spread * 0.35);
          const tipX = cx + st.side * w * (0.34 + idx * 0.045);
          const tipY = h * (0.08 + (idx % 3) * 0.07);

          ctx.strokeStyle = st.hue;
          ctx.globalAlpha = 0.32 + 0.28 * grow;
          ctx.lineWidth = idx < 2 ? 1.8 : 1.15;
          ctx.beginPath();
          ctx.moveTo(rootX, baseY);
          const midY = baseY - (baseY - tipY) * grow * 0.5;
          const curTipY = baseY - (baseY - tipY) * grow;
          const curTipX = rootX + (tipX - rootX) * grow;
          ctx.bezierCurveTo(
            waistX,
            baseY - h * 0.25 * grow,
            cx + st.side * w * 0.18,
            midY,
            curTipX,
            curTipY
          );
          ctx.stroke();

          // Sub-branches arching across the cosmic canopy
          if (grow > 0.35) {
            const subProg = Math.min(1, (grow - 0.35) / 0.65);
            for (let b = 0; b < 3; b++) {
              const branchStartY = baseY - (baseY - tipY) * (0.45 + b * 0.16) * grow;
              const branchStartX = cx + st.side * w * (0.15 + b * 0.05);
              const bx = branchStartX + st.side * w * (0.12 + b * 0.06) * subProg;
              const by = branchStartY - h * (0.09 + b * 0.04) * subProg;
              ctx.globalAlpha = 0.28 * subProg;
              ctx.lineWidth = 0.9;
              ctx.beginPath();
              ctx.moveTo(branchStartX, branchStartY);
              ctx.quadraticCurveTo(
                branchStartX + st.side * w * 0.04,
                branchStartY - h * 0.08 * subProg,
                bx,
                by
              );
              ctx.stroke();
            }
          }

          // Luminous emerald/gold sap pulse rising upward from roots to canopy
          const pulseT = (t * 0.55 + idx * 0.17) % 1;
          const px =
            (1 - pulseT) ** 3 * rootX +
            3 * (1 - pulseT) ** 2 * pulseT * waistX +
            3 * (1 - pulseT) * pulseT ** 2 * (cx + st.side * w * 0.18) +
            pulseT ** 3 * curTipX;
          const py =
            (1 - pulseT) ** 3 * baseY +
            3 * (1 - pulseT) ** 2 * pulseT * (baseY - h * 0.25 * grow) +
            3 * (1 - pulseT) * pulseT ** 2 * midY +
            pulseT ** 3 * curTipY;

          ctx.globalAlpha = 0.85;
          ctx.fillStyle = idx % 2 === 0 ? '#34d399' : '#f5d06f';
          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fill();
        });

        // Fine drifting gold dust motes
        ctx.globalAlpha = 1;
        particles.forEach((p) => {
          p.x += Math.sin(t * 0.9 + p.phase) * 0.25;
          p.y -= p.z * 0.45;
          if (p.y < -10) p.y = h + 10;
          ctx.fillStyle = `rgba(212, 175, 55, ${p.alpha * 0.65})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.75, 0, Math.PI * 2);
          ctx.fill();
        });

        rafId = requestAnimationFrame(render);
        return;
      }

      if (preset === 'rain') {
        // Subtle overcast sky exposure shimmer
        const lift = Math.max(0, Math.sin(t * 2.2) - 0.93) * 0.65;
        if (lift > 0) {
          ctx.fillStyle = `rgba(226, 232, 240, ${lift * 0.18})`;
          ctx.fillRect(0, 0, w, h);
        }
      }

      if (preset === 'shaft') {
        // Narrow directional light shaft catching dust motes
        const shaft = ctx.createLinearGradient(w * 0.25, 0, w * 0.62, h);
        shaft.addColorStop(0, 'rgba(255,255,255,0.055)');
        shaft.addColorStop(0.55, 'rgba(255,255,255,0.022)');
        shaft.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = shaft;
        ctx.beginPath();
        ctx.moveTo(w * 0.18, 0);
        ctx.lineTo(w * 0.42, 0);
        ctx.lineTo(w * 0.78, h);
        ctx.lineTo(w * 0.48, h);
        ctx.closePath();
        ctx.fill();
      }

      particles.forEach((p) => {
        p.x += p.vx * p.z;
        p.y += p.vy * p.z;

        if (preset === 'embers') {
          p.x += Math.sin(t * 1.4 + p.phase) * 0.25;
        }

        if (p.y < -20) p.y = h + 15;
        if (p.y > h + 20) p.y = -15;
        if (p.x < -20) p.x = w + 15;
        if (p.x > w + 20) p.x = -15;

        if (preset === 'rain') {
          ctx.strokeStyle = `rgba(203, 213, 225, ${p.alpha * 0.55})`;
          ctx.lineWidth = p.size * 0.65;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 2.2, p.y + p.vy * 2.2);
          ctx.stroke();
        } else if (preset === 'embers') {
          ctx.fillStyle = `rgba(251, 191, 36, ${p.alpha * (0.65 + 0.35 * Math.sin(t * 3 + p.phase))})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (preset === 'glint') {
          const glintAlpha = p.alpha * (0.35 + 0.65 * Math.abs(Math.sin(t * 1.8 + p.phase)));
          ctx.fillStyle = `rgba(244, 244, 245, ${glintAlpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.85, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(245, 245, 247, ${p.alpha * 0.7})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [hero.id]);

  const { primary } = hero.theme;
  const accentTint = getSubtitleHue(primary);
  const revealedWordsCount = Math.max(
    1,
    Math.ceil(words.length * Math.min(1, progress / 0.78 + 0.08))
  );

  // Subtle hairline audio waveform bars driven smoothly by voice cadence
  const waveBars = Array.from({ length: 28 }, (_, i) => {
    const centerWeight = 1 - Math.abs(i - 13.5) / 14;
    const envelope = Math.abs(Math.sin(progress * 26 + i * 0.75)) * (0.35 + 0.65 * centerWeight);
    return Math.round(14 + envelope * 86);
  });

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 bg-black overflow-hidden select-none flex flex-col justify-between"
    >
      {/* Top 2.39:1 Anamorphic Letterbox Aperture Bar (parts upward cleanly on exit) */}
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: isExiting ? '-100%' : '0%' }}
        transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-40 h-[10vh] sm:h-[12vh] w-full bg-black border-b border-white/10 flex items-center justify-between px-6 sm:px-10 shrink-0"
      >
        <div className="font-mono-hud text-[10px] tracking-[0.28em] text-neutral-400 uppercase">
          {hero.code} · {hero.realName}
        </div>
        <div className="font-mono-hud text-[10px] tracking-[0.26em] text-neutral-500 uppercase hidden sm:block">
          ANAMORPHIC 2.39:1 · OPTICAL DOSSIER PULL-THROUGH
        </div>
      </motion.div>

      {/* Center 2.39:1 Cinema Frame */}
      <div className="relative flex-1 w-full overflow-hidden bg-black flex items-center justify-center">
        {/* Anamorphic Rack-Focus & Slow Dolly Push on Sharpest Hero Still */}
        <motion.div
          initial={{ scale: 1.09, filter: 'blur(8px)', opacity: 0.35 }}
          animate={{ scale: 1.02, filter: 'blur(0px)', opacity: 0.92 }}
          transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 pointer-events-none"
        >
          <motion.div
            animate={{ scale: [1, 1.028] }}
            transition={{ duration: 8, ease: 'linear' }}
            className="w-full h-full"
          >
            <HeroPortrait
              hero={hero}
              className="w-full h-full object-cover object-center brightness-90 contrast-110"
            />
          </motion.div>

          {/* Realistic Edge Vignette */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 76% 72% at 50% 48%, transparent 32%, rgba(0,0,0,0.62) 78%, #000000 100%)',
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-44"
            style={{
              background:
                'linear-gradient(to top, rgba(0,0,0,0.9) 10%, transparent 100%)',
            }}
          />
        </motion.div>

        {/* Single Horizontal Optical Anamorphic Flare Streak */}
        <motion.div
          initial={{ x: '-35%', opacity: 0 }}
          animate={{ x: ['-35%', '30%'], opacity: [0, 0.34, 0.14] }}
          transition={{ duration: 3.4, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-x-0 top-[44%] h-px z-10 flex items-center justify-center"
        >
          <div
            className="w-[70vw] h-[2px]"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${accentTint}66 35%, rgba(255,255,255,0.75) 50%, ${accentTint}66 65%, transparent 100%)`,
              boxShadow: `0 0 28px 2px ${accentTint}45`,
            }}
          />
        </motion.div>

        {/* Subtle Organic Film Grain Overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04] z-10 mix-blend-overlay"
          style={{
            backgroundImage:
              'repeating-radial-gradient(circle at 20% 30%, rgba(255,255,255,0.35) 0, transparent 1px)',
            backgroundSize: '3px 3px',
          }}
        />

        {/* High-DPI Atmospheric Particle Canvas */}
        <canvas
          ref={fxCanvasRef}
          className="absolute inset-0 w-full h-full z-20 pointer-events-none"
        />

        {/* Shared-Element Pull-Through Hero Title (Dives toward camera and dissolves cleanly) */}
        <motion.div
          initial={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
          animate={{ scale: 2.4, opacity: 0, filter: 'blur(12px)' }}
          transition={{ duration: 1.05, ease: [0.32, 0, 0.2, 1] }}
          className="relative z-30 pointer-events-none text-center px-6"
        >
          <h2 className="font-display font-extrabold uppercase text-white tracking-[0.18em] text-4xl sm:text-6xl md:text-8xl">
            {hero.alias}
          </h2>
        </motion.div>

        {/* Word-by-Word Editorial Dialogue Subtitles + Ultra-Thin Hairline Waveform */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="absolute inset-x-0 bottom-7 sm:bottom-9 z-30 px-6 flex flex-col items-center text-center pointer-events-none"
        >
          <p className="font-body text-sm sm:text-base md:text-lg font-normal tracking-[0.12em] text-neutral-100 max-w-3xl leading-relaxed drop-shadow-[0_2px_16px_rgba(0,0,0,0.95)]">
            {words.map((word, idx) => {
              const visible = idx < revealedWordsCount;
              return (
                <span
                  key={`${word}-${idx}`}
                  className="inline-block mr-[0.38em] transition-all duration-300"
                  style={{
                    opacity: visible ? 1 : 0.14,
                    filter: visible ? 'blur(0px)' : 'blur(2px)',
                  }}
                >
                  {word}
                </span>
              );
            })}
          </p>

          {/* Ultra-Thin Hairline Audio Waveform */}
          <div className="mt-4 flex items-center justify-center gap-[3px] h-3.5" aria-hidden="true">
            {waveBars.map((hPct, i) => (
              <span
                key={i}
                className="w-px bg-white/65 transition-all duration-100"
                style={{ height: `${hPct}%` }}
              />
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom 2.39:1 Anamorphic Letterbox Aperture Bar (parts downward cleanly on exit) */}
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: isExiting ? '100%' : '0%' }}
        transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-40 h-[10vh] sm:h-[12vh] w-full bg-black border-t border-white/10 flex items-center justify-between px-6 sm:px-10 shrink-0"
      >
        {/* Razor-Thin 1px Audio Progress Line Along Lower Letterbox Edge */}
        <div className="absolute top-0 left-0 right-0 h-px bg-white/10">
          <div
            className="h-full transition-none"
            style={{
              width: `${progress * 100}%`,
              backgroundColor: accentTint,
            }}
          />
        </div>

        <div className="font-display text-[11px] sm:text-xs font-semibold tracking-[0.2em] text-neutral-300 uppercase">
          {hero.alias}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            beginApertureReveal();
          }}
          className="px-4 py-1.5 bg-transparent hover:bg-white text-neutral-300 hover:text-black border border-white/30 hover:border-white font-mono-hud text-[10px] tracking-[0.24em] uppercase transition-colors cursor-pointer"
        >
          SKIP
        </button>
      </motion.div>
    </motion.div>
  );
}
