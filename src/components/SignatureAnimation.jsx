import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { HeroPortrait } from './HeroArtwork';
import { soundEngine } from '../utils/soundEngine';

const FALLBACK_DURATION_MS = 3500;

/**
 * Full-screen live-action MCU clip player synced to the hero's real .mp3 dialogue.
 * Loops the 3-5s muted movie clip until the audio's 'ended' event fires (+ 300ms fade-out),
 * or falls back cleanly to a 3.5s timer when muted or if audio is unavailable.
 */
export function SignatureAnimation({ hero, onComplete }) {
  const audioRef = useRef(null);
  const finishedRef = useRef(false);
  const timersRef = useRef([]);
  const fallbackModeRef = useRef(false);
  const startTimeRef = useRef(0);

  const [mediaMode, setMediaMode] = useState('mp4'); // 'mp4' | 'gif' | 'still'
  const [impactShake, setImpactShake] = useState(false);
  const [showTitles, setShowTitles] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [progress, setProgress] = useState(0);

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
        // ignore cleanup errors
      }
      audioRef.current = null;
    }
  }, []);

  const handleSkip = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearAllTimers();
    stopAudioImmediately();
    soundEngine.stopAllEffects();
    onComplete();
  }, [clearAllTimers, stopAudioImmediately, onComplete]);

  const triggerGracefulExit = useCallback(() => {
    if (finishedRef.current) return;
    setIsFadingOut(true);
    const tFade = setTimeout(() => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      clearAllTimers();
      stopAudioImmediately();
      soundEngine.stopAllEffects();
      onComplete();
    }, 300);
    timersRef.current.push(tFade);
  }, [clearAllTimers, stopAudioImmediately, onComplete]);

  // Escape / Space keyboard shortcut to skip immediately
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' || e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSkip]);

  // Synced dialogue audio playback + entry camera impact shake
  useEffect(() => {
    finishedRef.current = false;
    fallbackModeRef.current = false;
    startTimeRef.current = performance.now();

    const addTimer = (fn, ms) => {
      const id = setTimeout(fn, ms);
      timersRef.current.push(id);
      return id;
    };

    // Subtle procedural SFX impact accent + ambient theme ducking
    soundEngine.playHeroSignature(hero);

    addTimer(() => {
      setShowTitles(true);
      setImpactShake(true);
    }, 180);

    addTimer(() => {
      setImpactShake(false);
    }, 760);

    const startFallbackTimer = () => {
      if (fallbackModeRef.current || finishedRef.current) return;
      fallbackModeRef.current = true;
      const elapsed = performance.now() - startTimeRef.current;
      const remaining = Math.max(400, FALLBACK_DURATION_MS - elapsed);
      addTimer(() => {
        triggerGracefulExit();
      }, remaining);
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

        audio.onended = () => {
          triggerGracefulExit();
        };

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
      finishedRef.current = true;
      clearAllTimers();
      stopAudioImmediately();
      soundEngine.stopAllEffects();
    };
  }, [hero, clearAllTimers, stopAudioImmediately, triggerGracefulExit]);

  // Smooth bottom dialogue progress bar
  useEffect(() => {
    let rafId;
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

  const videoSrc = hero.customVideoUrl || `/animations/${hero.id}.mp4?v=1`;
  const gifSrc = `/animations/${hero.id}.gif?v=1`;
  const { primary } = hero.theme;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: isFadingOut ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className={`fixed inset-0 z-50 flex flex-col justify-between bg-black overflow-hidden select-none ${
        impactShake ? 'animate-shake-impact' : ''
      }`}
    >
      {/* Full-Screen Live-Action Movie Clip Layer */}
      <div className="absolute inset-0">
        {mediaMode === 'mp4' ? (
          <video
            key={`vid-${hero.id}`}
            src={videoSrc}
            autoPlay
            muted
            loop
            playsInline
            onError={() => setMediaMode('gif')}
            className="w-full h-full object-cover object-center brightness-95 contrast-110"
          />
        ) : mediaMode === 'gif' ? (
          <img
            src={gifSrc}
            alt={`${hero.alias} live-action sequence`}
            onError={() => setMediaMode('still')}
            className="w-full h-full object-cover object-center brightness-95 contrast-110"
          />
        ) : (
          <motion.div
            initial={{ scale: 1.03 }}
            animate={{ scale: 1.14 }}
            transition={{ duration: 5, ease: 'easeOut' }}
            className="w-full h-full"
          >
            <HeroPortrait
              hero={hero}
              className="w-full h-full object-cover object-top brightness-90 contrast-115"
            />
          </motion.div>
        )}

        {/* Seamless Radial & Top/Bottom Black Edge Vignettes */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 45%, transparent 32%, rgba(0, 0, 0, 0.72) 78%, #000000 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-64 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, #000000 8%, rgba(0,0,0,0.75) 55%, transparent 100%)',
          }}
        />
      </div>

      {/* Top Bar: Minimal File Stamp + SKIP >> Button */}
      <div className="relative z-30 p-6 sm:p-8 flex items-start justify-between">
        <div className="font-mono-hud text-[10px] tracking-[0.28em] text-neutral-300/85 uppercase">
          {hero.code} · {hero.alias}
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              handleSkip();
            }}
            className="px-5 py-2 bg-black/80 hover:bg-white text-white hover:text-black border border-white/50 hover:border-white font-mono-hud text-xs font-semibold tracking-[0.24em] transition-all cursor-pointer backdrop-blur-md"
          >
            SKIP &gt;&gt;
          </button>
          <span className="font-mono-hud text-[9px] tracking-[0.22em] text-neutral-400 uppercase">
            ESC / SPACE
          </span>
        </div>
      </div>

      {/* Clean Bottom Hero-Move Title + Quote Subtitle */}
      <div className="relative z-30 pb-10 sm:pb-14 px-6 text-center pointer-events-none">
        {showTitles && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="max-w-3xl mx-auto"
          >
            <p
              className="font-mono-hud text-[10px] sm:text-xs tracking-[0.34em] uppercase mb-2"
              style={{ color: hero.theme.accent }}
            >
              {hero.signatureSubtitle}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-black tracking-[0.12em] text-white uppercase drop-shadow-[0_6px_30px_rgba(0,0,0,0.95)]">
              {hero.signatureTitle}
            </h2>
            <p className="mt-4 font-mono-hud text-xs sm:text-sm tracking-[0.22em] text-neutral-300 uppercase">
              “{hero.quote}”
            </p>
          </motion.div>
        )}
      </div>

      {/* Live Dialogue Progress Hairline */}
      <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/15 z-40">
        <div
          className="h-full transition-none"
          style={{
            width: `${progress * 100}%`,
            backgroundColor: primary,
          }}
        />
      </div>
    </motion.div>
  );
}
