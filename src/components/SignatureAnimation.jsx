import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { HeroPortrait } from './HeroArtwork';
import { soundEngine } from '../utils/soundEngine';

const JARVIS_TELEMETRY = [
  'STARK OS v14.8 // KERNEL ACTIVE',
  'MARK LXXXV // NANOTECH INTEGRITY: 100%',
  'ARC REACTOR OUTPUT: 400% OVERDRIVE',
  'TARGET ACQUISITION: LOCKED',
  'REPULSOR CAPACITORS: CHARGED',
  'FLIGHT STABILIZERS: NOMINAL',
  'COUNTERMEASURES: ARMED',
  'ORBITAL UPLINK: ENCRYPTED',
];

const FALLBACK_DURATION_MS = 3000;

/**
 * Full-screen movie-grade Signature Move VFX synced to the hero's full .mp3 dialogue.
 * Sustains ambient Canvas/HUD VFX until audio 'ended' + 300ms smooth fade-out,
 * or falls back to a 3-second timer when muted or if audio fails to load.
 */
export function SignatureAnimation({ hero, onComplete }) {
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const finishedRef = useRef(false);
  const timersRef = useRef([]);
  const fallbackModeRef = useRef(false);
  const startTimeRef = useRef(0);

  const [shakeMode, setShakeMode] = useState('none');
  const [showTitle, setShowTitle] = useState(false);
  const [climaxActive, setClimaxActive] = useState(false);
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

  // Keyboard shortcuts: Escape or Space to Skip immediately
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

  // Audio playback & synchronized climax choreography
  useEffect(() => {
    finishedRef.current = false;
    fallbackModeRef.current = false;
    startTimeRef.current = performance.now();

    const addTimer = (fn, ms) => {
      const id = setTimeout(fn, ms);
      timersRef.current.push(id);
      return id;
    };

    // Play procedural signature SFX buildup
    soundEngine.playHeroSignature(hero);

    const impactDelay =
      hero.id === 'hulk'
        ? 1100
        : hero.id === 'captain-america'
          ? 1220
          : 1200;

    const shakeType =
      hero.id === 'hulk' || hero.id === 'thor' || hero.id === 'ant-man' || hero.id === 'shang-chi'
        ? 'seismic'
        : hero.id === 'scarlet-witch' || hero.id === 'vision' || hero.id === 'loki' || hero.id === 'deadpool'
          ? 'glitch'
          : 'impact';

    addTimer(() => {
      setShakeMode(shakeType);
      setShowTitle(true);
      setClimaxActive(true);
    }, impactDelay);

    addTimer(() => {
      setShakeMode('none');
    }, impactDelay + 800);

    const startFallbackTimer = () => {
      if (fallbackModeRef.current || finishedRef.current) return;
      fallbackModeRef.current = true;
      const elapsed = performance.now() - startTimeRef.current;
      const remaining = Math.max(300, FALLBACK_DURATION_MS - elapsed);
      addTimer(() => {
        triggerGracefulExit();
      }, remaining);
    };

    // If muted, fall back to clean 3-second timer
    if (soundEngine.isMuted) {
      startFallbackTimer();
    } else {
      const mp3Path = hero.customAudioUrl || `/audio/${hero.id}.mp3?v=3`;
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

  // Continuous 60FPS HTML5 Canvas VFX Engine (sustains until ended/skip)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const startTime = performance.now();

    const particles = Array.from({ length: 240 }, (_, i) => {
      const angle = (i / 240) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      return {
        angle,
        speed: 2 + Math.random() * 16,
        size: 1.2 + Math.random() * 3.2,
        orbitOffset: Math.random() * Math.PI * 2,
        radialJitter: (Math.random() - 0.5) * 28,
        sparkLen: 14 + Math.random() * 38,
        tone: Math.random(),
      };
    });

    const drawRealisticLightning = (x1, y1, x2, y2, displace, color, width, depth = 0) => {
      if (displace < 5) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = color;
        ctx.lineWidth = width * 2.4;
        ctx.globalAlpha = 0.35;
        ctx.shadowColor = color;
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(0.8, width * 0.7);
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
        return;
      }
      const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
      const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * displace;
      drawRealisticLightning(x1, y1, midX, midY, displace / 1.85, color, width, depth);
      drawRealisticLightning(midX, midY, x2, y2, displace / 1.85, color, width, depth);

      if (depth < 2 && Math.random() > 0.72) {
        const bx = midX + (Math.random() - 0.5) * displace * 2.2;
        const by = midY + Math.random() * displace * 1.8;
        drawRealisticLightning(midX, midY, bx, by, displace / 2.2, color, width * 0.55, depth + 1);
      }
    };

    const drawAdditiveRing = (cx, cy, r, color, lw, alpha) => {
      if (r <= 0 || alpha <= 0) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.shadowColor = color;
      ctx.shadowBlur = 28;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    const veins = Array.from({ length: 14 }, (_, idx) => ({
      angle: (idx / 14) * Math.PI * 2 + 0.12,
      zigs: Array.from({ length: 8 }, () => (Math.random() - 0.5) * 42),
    }));

    const fractures = Array.from({ length: 14 }, (_, idx) => ({
      angle: (idx / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.2,
      offsets: Array.from({ length: 7 }, () => (Math.random() - 0.5) * 48),
      branchAt: 2 + Math.floor(Math.random() * 3),
      branchDir: Math.random() > 0.5 ? 0.5 : -0.5,
    }));

    const renderFrame = (now) => {
      const elapsed = now - startTime;

      // Update live bottom progress bar smoothly at 60fps
      const audio = audioRef.current;
      if (audio && !fallbackModeRef.current && Number.isFinite(audio.duration) && audio.duration > 0) {
        setProgress(Math.min(1, audio.currentTime / audio.duration));
      } else if (fallbackModeRef.current) {
        setProgress(Math.min(1, elapsed / FALLBACK_DURATION_MS));
      } else {
        setProgress(Math.min(0.15, (elapsed / 2000) * 0.15));
      }

      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.hypot(cx, cy);

      ctx.clearRect(0, 0, w, h);

      if (hero.id === 'iron-man') {
        const charge = Math.min(1, elapsed / 1200);
        const pulse = 1 + 0.08 * Math.sin(elapsed * 0.008);
        const coreR = (24 + charge * 48) * pulse;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, coreR * 2.8);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.22, '#7dd3fc');
        grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.3)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (elapsed >= 1200) {
          const bt = Math.min(1, (elapsed - 1200) / 1400);
          const loopPhase = ((elapsed - 1200) * 0.0007) % 1;
          if (bt < 0.32) {
            ctx.fillStyle = `rgba(224, 242, 254, ${(0.32 - bt) * 2.1})`;
            ctx.fillRect(0, 0, w, h);
          }
          drawAdditiveRing(cx, cy, loopPhase * maxR * 1.15, '#38bdf8', 10 * (1 - loopPhase), 0.75 * (1 - loopPhase));

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          particles.slice(0, 120).forEach((p) => {
            const pLoop = ((elapsed * 0.0008 + p.tone) % 1);
            const d1 = pLoop * p.speed * 42;
            const d2 = d1 + p.sparkLen * 1.4;
            ctx.strokeStyle = p.tone > 0.4 ? '#ffffff' : '#38bdf8';
            ctx.lineWidth = p.size * 0.85;
            ctx.globalAlpha = (1 - pLoop) * 0.7;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(p.angle) * d1, cy + Math.sin(p.angle) * d1);
            ctx.lineTo(cx + Math.cos(p.angle) * d2, cy + Math.sin(p.angle) * d2);
            ctx.stroke();
          });
          ctx.restore();
        }
      } else if (hero.id === 'black-panther') {
        const charge = Math.min(1, elapsed / 1200);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        veins.forEach((v, idx) => {
          const reach = elapsed < 1200 ? charge * maxR * 0.55 : maxR * 0.95;
          const pulse = 0.35 + 0.65 * Math.sin(elapsed * 0.008 + idx);
          ctx.strokeStyle = idx % 2 === 0 ? '#a855f7' : '#e9d5ff';
          ctx.shadowColor = '#9333ea';
          ctx.shadowBlur = 18;
          ctx.lineWidth = elapsed >= 1200 ? 3.2 : 2.5;
          ctx.globalAlpha = pulse * charge * 0.8;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          for (let s = 1; s <= v.zigs.length; s++) {
            const dist = (s / v.zigs.length) * reach;
            const px = cx + Math.cos(v.angle) * dist - Math.sin(v.angle) * v.zigs[s - 1];
            const py = cy + Math.sin(v.angle) * dist + Math.cos(v.angle) * v.zigs[s - 1];
            ctx.lineTo(px, py);
          }
          ctx.stroke();
        });
        ctx.restore();

        if (elapsed >= 1200) {
          const wave1 = ((elapsed - 1200) * 0.00065) % 1;
          const wave2 = ((elapsed - 1200) * 0.00065 + 0.5) % 1;
          drawAdditiveRing(cx, cy, wave1 * maxR * 1.1, '#c084fc', 14 * (1 - wave1), 1 - wave1);
          drawAdditiveRing(cx, cy, wave2 * maxR * 1.1, '#9333ea', 10 * (1 - wave2), 0.85 * (1 - wave2));

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          particles.slice(0, 140).forEach((p) => {
            const pLoop = ((elapsed * 0.0007 + p.tone) % 1);
            const d = pLoop * p.speed * 46;
            ctx.fillStyle = p.tone > 0.5 ? '#f3e8ff' : '#a855f7';
            ctx.globalAlpha = (1 - pLoop) * 0.75;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(p.angle) * d, cy + Math.sin(p.angle) * d, p.size, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.restore();
        }
      } else if (hero.id === 'thor') {
        if (elapsed > 250 && Math.random() > 0.72) {
          ctx.fillStyle = 'rgba(14, 165, 233, 0.12)';
          ctx.fillRect(0, 0, w, h);
          const sx = cx + (Math.random() - 0.5) * w * 0.85;
          drawRealisticLightning(sx, 0, cx + (Math.random() - 0.5) * 220, cy + (Math.random() - 0.5) * 140, 120, '#38bdf8', 2.8);
        }

        if (elapsed >= 1200) {
          const bt = (elapsed - 1200) / 1400;
          if (bt < 0.2) {
            ctx.fillStyle = `rgba(240, 249, 255, ${(0.2 - bt) * 3.5})`;
            ctx.fillRect(0, 0, w, h);
          }
          const wave = ((elapsed - 1200) * 0.0006) % 1;
          const bifrost = ['#ef4444', '#f59e0b', '#22c55e', '#0ea5e9', '#a855f7'];
          bifrost.forEach((col, i) => {
            const rw = (wave + i * 0.06) % 1;
            drawAdditiveRing(cx, cy, rw * maxR * 0.95, col, 5, (1 - rw) * 0.8);
          });
        }
      } else if (hero.id === 'doctor-strange') {
        const portalR =
          elapsed < 1200
            ? 38 + (elapsed / 1200) * 155
            : Math.min(maxR * 0.52, 193 + Math.sin((elapsed - 1200) * 0.003) * 18);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        drawAdditiveRing(cx, cy, portalR, '#f59e0b', 5, 0.75);

        particles.forEach((p, idx) => {
          const spinSpeed = 0.0045 + p.tone * 0.004;
          const ang = p.orbitOffset + elapsed * spinSpeed;
          const rad = portalR + p.radialJitter * (elapsed < 1200 ? 0.6 : 1.15);
          const rx = cx + Math.cos(ang) * rad;
          const ry = cy + Math.sin(ang) * rad;
          const tailLen = p.sparkLen * 1.2;
          const tx = rx - Math.sin(ang) * tailLen + Math.cos(ang) * 8;
          const ty = ry + Math.cos(ang) * tailLen + Math.sin(ang) * 8;

          ctx.strokeStyle = idx % 3 === 0 ? '#fef3c7' : idx % 2 === 0 ? '#f59e0b' : '#fb923c';
          ctx.lineWidth = idx % 5 === 0 ? 2.8 : 1.5;
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(tx, ty);
          ctx.stroke();
        });
        ctx.restore();
      } else if (hero.id === 'captain-america') {
        const loop = ((elapsed * 0.00075) % 1);
        drawAdditiveRing(cx, cy, loop * maxR * 0.85, '#60a5fa', 6 * (1 - loop), (1 - loop) * 0.85);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        particles.slice(0, 80).forEach((p) => {
          const pLoop = ((elapsed * 0.0009 + p.tone) % 1);
          const dist = pLoop * p.speed * 34;
          const px = cx + Math.cos(p.angle) * dist;
          const py = cy + Math.sin(p.angle) * dist;
          ctx.strokeStyle = p.tone > 0.4 ? '#fef08a' : '#60a5fa';
          ctx.lineWidth = 2;
          ctx.globalAlpha = (1 - pLoop) * 0.8;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + Math.cos(p.angle) * 14, py + Math.sin(p.angle) * 14);
          ctx.stroke();
        });
        ctx.restore();
      } else if (hero.id === 'spider-man') {
        for (let r = 0; r < 4; r++) {
          const rt = ((elapsed * 0.0007 + r * 0.25) % 1);
          drawAdditiveRing(cx, cy, rt * maxR * 0.9, r % 2 === 0 ? '#ef4444' : '#38bdf8', 5 * (1 - rt), (1 - rt) * 0.85);
        }
      } else if (hero.id === 'scarlet-witch') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let r = 0; r < 6; r++) {
          const phase = (elapsed * 0.0011 + r / 6) % 1;
          const rad = phase * maxR * 0.95;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(elapsed * 0.0012 + r * 0.45);
          ctx.strokeStyle = r % 2 === 0 ? '#e11d48' : '#fb7185';
          ctx.shadowColor = '#e11d48';
          ctx.shadowBlur = 22;
          ctx.lineWidth = 3.5;
          ctx.globalAlpha = (1 - phase) * 0.85;
          ctx.beginPath();
          for (let s = 0; s <= 6; s++) {
            const ang = (s / 6) * Math.PI * 2;
            const hx = Math.cos(ang) * rad;
            const hy = Math.sin(ang) * rad;
            if (s === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.stroke();
          ctx.restore();
        }
        particles.slice(0, 120).forEach((p) => {
          const ang = p.orbitOffset + elapsed * 0.002;
          const rad = 60 + ((elapsed * 0.14 * p.speed * 0.15) % (maxR * 0.9));
          ctx.fillStyle = p.tone > 0.4 ? '#fb7185' : '#e11d48';
          ctx.globalAlpha = 0.72;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, p.size * 1.1, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      } else if (hero.id === 'hulk') {
        if (elapsed >= 1100) {
          const bt = Math.min(1, (elapsed - 1100) / 1400);
          if (bt < 0.18) {
            ctx.fillStyle = `rgba(134, 239, 172, ${(0.18 - bt) * 2.4})`;
            ctx.fillRect(0, 0, w, h);
          }
          const wave = ((elapsed - 1100) * 0.0006) % 1;
          drawAdditiveRing(cx, cy, wave * maxR * 1.1, '#22c55e', 14 * (1 - wave), (1 - wave) * 0.85);

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = '#4ade80';
          ctx.shadowColor = '#22c55e';
          ctx.shadowBlur = 24;
          const pulse = 0.45 + 0.55 * Math.sin(elapsed * 0.008);
          fractures.forEach((f) => {
            const reach = Math.min(1, bt * 2.4) * maxR * 0.92;
            ctx.lineWidth = 3.5;
            ctx.globalAlpha = pulse * 0.75;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            f.offsets.forEach((off, segIdx) => {
              const dist = ((segIdx + 1) / f.offsets.length) * reach;
              ctx.lineTo(
                cx + Math.cos(f.angle) * dist - Math.sin(f.angle) * off,
                cy + Math.sin(f.angle) * dist + Math.cos(f.angle) * off
              );
            });
            ctx.stroke();
          });
          ctx.restore();
        }
      } else if (hero.id === 'black-widow') {
        if (Math.random() > 0.75) {
          const fromLeft = Math.random() > 0.5;
          drawRealisticLightning(
            fromLeft ? 0 : w,
            cy + (Math.random() - 0.5) * 280,
            cx,
            cy,
            85,
            Math.random() > 0.4 ? '#38bdf8' : '#ef4444',
            2.6
          );
        }
        const wave = ((elapsed * 0.0008) % 1);
        drawAdditiveRing(cx, cy, wave * maxR * 0.75, '#38bdf8', 5 * (1 - wave), (1 - wave) * 0.8);
      } else if (hero.id === 'ant-man') {
        for (let r = 0; r < 6; r++) {
          const dir = elapsed < 1200 ? -1 : 1;
          const raw = ((elapsed * 0.0009 * dir + r / 6) % 1 + 1) % 1;
          drawAdditiveRing(cx, cy, raw * maxR * 0.95, r % 2 === 0 ? '#f43f5e' : '#38bdf8', 4, (1 - raw) * 0.8);
        }
      } else if (hero.id === 'captain-marvel') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        particles.forEach((p, idx) => {
          const pLoop = ((elapsed * 0.0009 + p.tone) % 1);
          const d1 = pLoop * p.speed * 46;
          const d2 = d1 + p.sparkLen * 2.1;
          ctx.strokeStyle = idx % 2 === 0 ? '#eab308' : '#38bdf8';
          ctx.lineWidth = idx % 4 === 0 ? 3 : 1.5;
          ctx.globalAlpha = (1 - pLoop) * 0.8;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(p.angle) * d1, cy + Math.sin(p.angle) * d1);
          ctx.lineTo(cx + Math.cos(p.angle) * d2, cy + Math.sin(p.angle) * d2);
          ctx.stroke();
        });
        ctx.restore();
        const wave = ((elapsed * 0.00075) % 1);
        drawAdditiveRing(cx, cy, wave * maxR, '#fef08a', 10 * (1 - wave), (1 - wave) * 0.85);
      } else if (hero.id === 'star-lord') {
        const wave = ((elapsed * 0.00085) % 1);
        drawAdditiveRing(cx, cy, wave * maxR * 0.8, '#d946ef', 6 * (1 - wave), (1 - wave) * 0.8);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        particles.slice(0, 90).forEach((p) => {
          const pLoop = ((elapsed * 0.0008 + p.tone) % 1);
          const d = pLoop * p.speed * 40;
          ctx.fillStyle = p.tone > 0.5 ? '#eab308' : '#d946ef';
          ctx.globalAlpha = (1 - pLoop) * 0.8;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(p.angle) * d, cy + Math.sin(p.angle) * d, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      } else if (hero.id === 'hawkeye') {
        // High-speed purple arrow streaks locking onto bullseye targets
        const targets = [
          { x: w * 0.25, y: h * 0.3, t: 220 },
          { x: w * 0.76, y: h * 0.34, t: 540 },
          { x: cx, y: cy, t: 950 },
        ];
        targets.forEach((tg) => {
          if (elapsed >= tg.t) {
            const lt = Math.min(1, (elapsed - tg.t) / 450);
            drawAdditiveRing(tg.x, tg.y, 44 * (1.6 - lt * 0.6), '#c084fc', 3, 0.9);
            drawAdditiveRing(tg.x, tg.y, 20, '#7e22ce', 3, 0.95);
            if (lt < 0.7) {
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              ctx.strokeStyle = '#e9d5ff';
              ctx.lineWidth = 3.5;
              ctx.beginPath();
              ctx.moveTo(0, tg.y + 80);
              ctx.lineTo(tg.x * Math.min(1, lt * 2.2), tg.y + 80 * (1 - Math.min(1, lt * 2.2)));
              ctx.stroke();
              ctx.restore();
            }
          }
        });
        const wave = (elapsed * 0.00075) % 1;
        drawAdditiveRing(cx, cy, wave * maxR * 0.8, '#a855f7', 5 * (1 - wave), (1 - wave) * 0.75);
      } else if (hero.id === 'shang-chi') {
        // 10 glowing golden rings orbiting in 3D tilted ellipse then slamming forward
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const slamPhase = elapsed >= 1180;
        const ringCount = 10;
        for (let i = 0; i < ringCount; i++) {
          const ang = (i / ringCount) * Math.PI * 2 + elapsed * 0.0045;
          const orbitR = slamPhase ? 165 + Math.sin(elapsed * 0.008 + i) * 35 : 130;
          const rx = cx + Math.cos(ang) * orbitR * 1.45;
          const ry = cy + Math.sin(ang) * orbitR * 0.55;
          ctx.strokeStyle = i % 2 === 0 ? '#f59e0b' : '#fef08a';
          ctx.shadowColor = '#d97706';
          ctx.shadowBlur = 22;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 28, 18, ang * 0.4, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        if (slamPhase) {
          const wave = ((elapsed - 1180) * 0.0007) % 1;
          drawAdditiveRing(cx, cy, wave * maxR * 1.15, '#fbbf24', 16 * (1 - wave), 1 - wave);
        }
      } else if (hero.id === 'loki') {
        // Emerald illusion shatter + glowing golden timeline branches pulsing outward
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        fractures.forEach((f, idx) => {
          const reach = Math.min(1, elapsed / 1300) * maxR * 0.95;
          const pulse = 0.45 + 0.55 * Math.sin(elapsed * 0.006 + idx);
          ctx.strokeStyle = idx % 2 === 0 ? '#10b981' : '#f59e0b';
          ctx.shadowColor = idx % 2 === 0 ? '#10b981' : '#fbbf24';
          ctx.shadowBlur = 18;
          ctx.lineWidth = 3;
          ctx.globalAlpha = pulse * 0.85;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          f.offsets.forEach((off, segIdx) => {
            const dist = ((segIdx + 1) / f.offsets.length) * reach;
            ctx.lineTo(
              cx + Math.cos(f.angle) * dist - Math.sin(f.angle) * off,
              cy + Math.sin(f.angle) * dist + Math.cos(f.angle) * off
            );
          });
          ctx.stroke();
        });
        ctx.restore();
        const wave = (elapsed * 0.0007) % 1;
        drawAdditiveRing(cx, cy, wave * maxR * 0.9, '#10b981', 8 * (1 - wave), (1 - wave) * 0.85);
      } else if (hero.id === 'vision') {
        // Golden Mind Stone laser beam slicing horizontally across the HUD
        const beamAngle = Math.sin(elapsed * 0.003) * 0.28;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(cx, cy - 35);
        ctx.rotate(beamAngle);
        ctx.strokeStyle = '#eab308';
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 35;
        ctx.lineWidth = elapsed >= 1100 ? 18 + Math.sin(elapsed * 0.04) * 5 : 4;
        ctx.beginPath();
        ctx.moveTo(-w, 0);
        ctx.lineTo(w, 0);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-w, 0);
        ctx.lineTo(w, 0);
        ctx.stroke();
        ctx.restore();
        const wave = (elapsed * 0.0008) % 1;
        drawAdditiveRing(cx, cy - 35, wave * maxR * 0.75, '#fde047', 6 * (1 - wave), (1 - wave) * 0.8);
      } else if (hero.id === 'winter-soldier') {
        // Cybernetic crosshair sweep + crimson star pulse
        const sweepX = cx + Math.sin(elapsed * 0.0035) * (w * 0.25);
        const sweepY = cy + Math.cos(elapsed * 0.0025) * (h * 0.16);
        drawAdditiveRing(sweepX, sweepY, 64, '#ef4444', 3, 0.85);
        drawAdditiveRing(sweepX, sweepY, 26, '#cbd5e1', 2, 0.9);
        const wave = (elapsed * 0.00075) % 1;
        drawAdditiveRing(cx, cy, wave * maxR * 0.85, '#94a3b8', 7 * (1 - wave), (1 - wave) * 0.8);
      } else if (hero.id === 'sam-wilson') {
        // Supersonic blue/red Vibranium wing contrails streaking across screen
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        particles.slice(0, 140).forEach((p, idx) => {
          const pLoop = ((elapsed * 0.0012 + p.tone) % 1);
          const sx = pLoop * w * 1.2 - w * 0.1;
          const sy = (idx / 140) * h;
          ctx.strokeStyle = idx % 3 === 0 ? '#ef4444' : idx % 2 === 0 ? '#2563eb' : '#f8fafc';
          ctx.lineWidth = 2.5;
          ctx.globalAlpha = 0.7;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - 95, sy + 18);
          ctx.stroke();
        });
        ctx.restore();
        const wave = (elapsed * 0.0008) % 1;
        drawAdditiveRing(cx, cy, wave * maxR * 0.9, '#3b82f6', 8 * (1 - wave), (1 - wave) * 0.8);
      } else if (hero.id === 'daredevil') {
        // Pitch-black screen lit ONLY by pulsing red sonar soundwaves!
        ctx.fillStyle = 'rgba(2, 2, 5, 0.72)';
        ctx.fillRect(0, 0, w, h);
        for (let r = 0; r < 5; r++) {
          const rt = ((elapsed * 0.00065 + r * 0.2) % 1);
          drawAdditiveRing(cx, cy, rt * maxR * 0.95, '#dc2626', 4.5 * (1 - rt * 0.5), (1 - rt) * 0.95);
        }
      } else if (hero.id === 'moon-knight') {
        // Swirling silver crescent moon particles & lunar rings
        const wave = (elapsed * 0.0007) % 1;
        drawAdditiveRing(cx, cy, wave * maxR * 0.88, '#e2e8f0', 8 * (1 - wave), (1 - wave) * 0.85);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        particles.slice(0, 110).forEach((p) => {
          const ang = p.orbitOffset + elapsed * 0.003;
          const rad = 110 + p.radialJitter * 3;
          ctx.fillStyle = '#f8fafc';
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      } else if (hero.id === 'wolverine') {
        // Metallic SNIKT sparks flying off 3 glowing Adamantium claw slashes
        const wave = (elapsed * 0.00085) % 1;
        drawAdditiveRing(cx, cy, wave * maxR * 0.85, '#eab308', 8 * (1 - wave), (1 - wave) * 0.8);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        particles.slice(0, 120).forEach((p) => {
          const pLoop = ((elapsed * 0.001 + p.tone) % 1);
          const d = pLoop * p.speed * 44;
          ctx.strokeStyle = p.tone > 0.4 ? '#fef08a' : '#f8fafc';
          ctx.lineWidth = 2;
          ctx.globalAlpha = (1 - pLoop) * 0.85;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(p.angle) * d, cy + Math.sin(p.angle) * d);
          ctx.lineTo(cx + Math.cos(p.angle) * (d + 18), cy + Math.sin(p.angle) * (d + 18));
          ctx.stroke();
        });
        ctx.restore();
      } else if (hero.id === 'deadpool') {
        // Comic halftone pop bursts & chaotic crimson-white sparks
        const wave = (elapsed * 0.00095) % 1;
        drawAdditiveRing(cx, cy, wave * maxR * 0.9, '#dc2626', 10 * (1 - wave), (1 - wave) * 0.9);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        particles.slice(0, 100).forEach((p, i) => {
          const pLoop = ((elapsed * 0.0009 + p.tone) % 1);
          const d = pLoop * p.speed * 42;
          ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#ffffff';
          ctx.globalAlpha = (1 - pLoop) * 0.85;
          ctx.fillRect(cx + Math.cos(p.angle) * d, cy + Math.sin(p.angle) * d, p.size * 2.2, p.size * 2.2);
        });
        ctx.restore();
      }

      if (!finishedRef.current) {
        animId = requestAnimationFrame(renderFrame);
      }
    };

    animId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [hero]);

  const shakeClass =
    shakeMode === 'seismic'
      ? 'animate-shake-seismic'
      : shakeMode === 'impact'
        ? 'animate-shake-impact'
        : shakeMode === 'glitch'
          ? 'animate-glitch-skew'
          : '';

  const renderMovieOverlay = () => {
    switch (hero.id) {
      case 'iron-man':
        return (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div
              className="absolute inset-4 sm:inset-8 rounded-3xl border border-sky-400/35 pointer-events-none"
              style={{ boxShadow: 'inset 0 0 80px rgba(56, 189, 248, 0.18)' }}
            />
            <motion.svg
              viewBox="0 0 400 400"
              className="w-[320px] h-[320px] sm:w-[460px] sm:h-[460px] opacity-85"
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
            >
              <circle cx="200" cy="200" r="185" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="30 12 6 12" />
              <circle cx="200" cy="200" r="150" fill="none" stroke="#7dd3fc" strokeWidth="1" strokeDasharray="4 8" />
            </motion.svg>
            <motion.svg
              viewBox="0 0 400 400"
              className="absolute w-[250px] h-[250px] sm:w-[360px] sm:h-[360px] opacity-90"
              animate={{ rotate: -360 }}
              transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
            >
              <circle cx="200" cy="200" r="165" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="45 25 10 25" />
              <circle cx="200" cy="200" r="120" fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="18 10" />
            </motion.svg>

            <motion.div
              initial={{ x: -120, y: -90, scale: 1.8, opacity: 0 }}
              animate={{ x: 0, y: 0, scale: [1.8, 1.1, 1], opacity: 1 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="absolute w-28 h-28 flex items-center justify-center"
            >
              <div className="w-24 h-24 rounded-full border-2 border-sky-300/90 shadow-[0_0_25px_#38bdf8]" />
              <div className="absolute w-32 h-[1px] bg-sky-400/70" />
              <div className="absolute h-32 w-[1px] bg-sky-400/70" />
              <div className="absolute w-4 h-4 rounded-full bg-white shadow-[0_0_20px_#38bdf8]" />
            </motion.div>

            <div className="hidden sm:flex flex-col gap-1.5 absolute left-10 top-1/2 -translate-y-1/2 font-mono-hud text-[11px] text-sky-300/90 tracking-widest bg-slate-950/55 border border-sky-400/30 rounded-xl p-3.5 backdrop-blur-sm">
              <div className="text-rose-400 font-bold mb-1">J.A.R.V.I.S. // HUD LINK</div>
              {JARVIS_TELEMETRY.map((line, idx) => (
                <motion.div
                  key={line}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: [0.3, 1, 0.75], x: 0 }}
                  transition={{ delay: idx * 0.08, duration: 0.4 }}
                >
                  &gt; {line}
                </motion.div>
              ))}
            </div>

            <div className="hidden sm:flex flex-col items-end gap-2 absolute right-10 top-1/2 -translate-y-1/2 bg-slate-950/55 border border-sky-400/30 rounded-xl p-3.5 backdrop-blur-sm">
              <span className="font-mono-hud text-[10px] tracking-[0.22em] text-sky-300">
                VOICE &amp; REPULSOR TELEMETRY
              </span>
              <div className="flex items-end gap-1 h-14">
                {Array.from({ length: 16 }).map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{
                      height: ['20%', `${35 + ((i * 23) % 65)}%`, '25%'],
                    }}
                    transition={{
                      duration: 0.35 + (i % 4) * 0.1,
                      repeat: Infinity,
                      repeatType: 'reverse',
                    }}
                    className="w-1.5 rounded-full bg-gradient-to-t from-sky-500 to-cyan-200"
                  />
                ))}
              </div>
              <span className="font-mono-hud text-[11px] text-rose-400 font-semibold">
                {climaxActive ? 'STATUS: REPULSOR DISCHARGED' : 'LOCKING TARGET...'}
              </span>
            </div>
          </div>
        );

      case 'black-panther':
        return (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(rgba(168, 85, 247, 0.16) 1px, transparent 1px), radial-gradient(rgba(192, 132, 252, 0.12) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
              backgroundPosition: '0 0, 12px 12px',
            }}
          />
        );

      case 'captain-america':
        return (
          <motion.svg
            viewBox="0 0 200 200"
            className="w-40 h-40 sm:w-52 sm:h-52 drop-shadow-[0_0_40px_rgba(37,99,235,0.95)]"
            initial={{ x: '-55vw', y: '-35vh', scale: 0.45, rotate: 0 }}
            animate={{
              x: ['-55vw', '-30vw', '32vw', '0vw'],
              y: ['-35vh', '-22vh', '18vh', '0vh'],
              scale: [0.45, 0.85, 1.0, 1.35],
              rotate: [0, 480, 960, 1440],
            }}
            transition={{ duration: 1.35, times: [0, 0.35, 0.65, 1], ease: 'easeInOut' }}
          >
            <circle cx="100" cy="100" r="92" fill="#dc2626" stroke="#f8fafc" strokeWidth="4" />
            <circle cx="100" cy="100" r="72" fill="#f8fafc" />
            <circle cx="100" cy="100" r="52" fill="#dc2626" />
            <circle cx="100" cy="100" r="34" fill="#1d4ed8" />
            <polygon
              points="100,70 108,90 130,91 112,104 118,125 100,113 82,125 88,104 70,91 92,90"
              fill="#ffffff"
            />
          </motion.svg>
        );

      case 'spider-man':
        return (
          <svg viewBox="0 0 1000 600" className="w-full h-full absolute inset-0 pointer-events-none">
            {[
              'M 0,0 Q 250,150 500,300',
              'M 1000,0 Q 750,150 500,300',
              'M 0,600 Q 250,450 500,300',
              'M 1000,600 Q 750,450 500,300',
              'M 500,0 L 500,300',
              'M 0,300 L 500,300',
              'M 1000,300 L 500,300',
            ].map((d, i) => (
              <motion.path
                key={i}
                d={d}
                fill="none"
                stroke="#ffffff"
                strokeWidth="3"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0.95 }}
                animate={{ pathLength: 1, opacity: [0.95, 1, 0.35] }}
                transition={{ duration: 0.42, delay: i * 0.1, ease: 'easeOut' }}
              />
            ))}
          </svg>
        );

      case 'star-lord':
        return (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.92 }}
            transition={{ duration: 0.45 }}
            className="absolute bottom-24 sm:bottom-28 flex flex-col items-center"
          >
            <div className="w-64 sm:w-72 h-32 rounded-2xl border-2 border-fuchsia-400/80 bg-slate-950/80 p-3.5 backdrop-blur-md shadow-[0_0_50px_rgba(217,70,239,0.55)]">
              <div className="text-[10px] font-mono-hud tracking-[0.25em] text-amber-300 mb-2">
                AWESOME MIX VOL. 2 // PLAY
              </div>
              <div className="h-16 rounded-xl bg-slate-900/90 border border-fuchsia-500/40 flex items-center justify-around px-6">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
                  className="w-9 h-9 rounded-full border-4 border-dashed border-fuchsia-400"
                />
                <div className="w-14 h-5 rounded bg-amber-400/20 border border-amber-300/40" />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
                  className="w-9 h-9 rounded-full border-4 border-dashed border-amber-400"
                />
              </div>
            </div>
          </motion.div>
        );

      case 'moon-knight':
        return (
          <motion.svg
            viewBox="0 0 300 300"
            className="w-64 h-64 sm:w-80 sm:h-80 drop-shadow-[0_0_40px_rgba(255,255,255,0.85)]"
            initial={{ scale: 0.5, opacity: 0, rotate: -25 }}
            animate={{ scale: [0.5, 1.08, 1], opacity: 1, rotate: 0 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
          >
            <path
              d="M175 45 A105 105 0 1 0 175 255 A82 82 0 1 1 175 45 Z"
              fill="#f8fafc"
              stroke="#94a3b8"
              strokeWidth="2"
            />
          </motion.svg>
        );

      case 'wolverine':
        return (
          <svg viewBox="0 0 1000 600" className="w-full h-full absolute inset-0 pointer-events-none">
            {[
              'M 180,520 L 760,70',
              'M 240,550 L 820,100',
              'M 300,580 L 880,130',
            ].map((d, i) => (
              <motion.path
                key={i}
                d={d}
                fill="none"
                stroke="#fef08a"
                strokeWidth="12"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: [0, 1, 0.85] }}
                transition={{ duration: 0.32, delay: 0.95 + i * 0.08, ease: 'easeOut' }}
                style={{ filter: 'drop-shadow(0 0 16px #eab308)' }}
              />
            ))}
          </svg>
        );

      case 'deadpool':
        return (
          <svg viewBox="0 0 1000 600" className="w-full h-full absolute inset-0 pointer-events-none">
            <motion.path
              d="M 160,110 L 840,490"
              stroke="#ef4444"
              strokeWidth="14"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.35, delay: 0.45 }}
            />
            <motion.path
              d="M 840,110 L 160,490"
              stroke="#f8fafc"
              strokeWidth="14"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.35, delay: 0.6 }}
            />
          </svg>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: isFadingOut ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#03050a] overflow-hidden select-none ${shakeClass}`}
    >
      {/* Optional Drop-In Custom Video Clip Support */}
      {hero.customVideoUrl && (
        <video
          src={hero.customVideoUrl}
          autoPlay
          playsInline
          muted={soundEngine.isMuted}
          onEnded={triggerGracefulExit}
          className="absolute inset-0 w-full h-full object-cover z-0"
        />
      )}

      {/* Real Hero Action Scene Dramatic Backdrop */}
      <motion.div
        initial={{ scale: 1.04, opacity: 0.2, filter: 'brightness(0.5) contrast(1.15)' }}
        animate={{
          scale: climaxActive ? 1.16 : 1.08,
          opacity: climaxActive ? 0.65 : 0.4,
          filter: climaxActive
            ? 'brightness(0.75) contrast(1.25) saturate(1.25)'
            : 'brightness(0.45) contrast(1.15)',
        }}
        transition={{ duration: 1.8, ease: 'easeOut' }}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <HeroPortrait
          hero={hero}
          className="w-full h-full max-w-4xl mx-auto object-cover object-top"
        />
      </motion.div>

      {/* Chromatic Aberration Split Flash on Climax */}
      {climaxActive && (
        <motion.div
          initial={{ opacity: 0.55, x: -10 }}
          animate={{ opacity: 0, x: 0 }}
          transition={{ duration: 0.45 }}
          className="absolute inset-0 pointer-events-none mix-blend-screen"
          style={{
            background: `radial-gradient(circle at center, ${hero.theme.primary}44 0%, transparent 65%)`,
          }}
        />
      )}

      {/* Deep Cinematic Vignette & Theme Rim */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at center, ${hero.theme.primary}22 0%, rgba(3,5,10,0.88) 70%, #020308 100%)`,
          boxShadow: `inset 0 0 110px ${hero.theme.primary}44`,
        }}
      />

      {/* 60FPS HTML5 Canvas FX Layer */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-10 pointer-events-none" />

      {/* Hero-Specific Movie HUD / SVG Overlay */}
      <div className="relative z-20 flex items-center justify-center w-full h-full pointer-events-none">
        {renderMovieOverlay()}
      </div>

      {/* Climax Title Callout */}
      {showTitle && (
        <motion.div
          initial={{ scale: 0.55, opacity: 0, y: 24 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 18 }}
          className="absolute z-30 text-center px-6 pointer-events-none"
        >
          <p
            className="font-mono-hud text-xs sm:text-sm tracking-[0.4em] uppercase mb-2"
            style={{ color: hero.theme.accent }}
          >
            {hero.signatureSubtitle}
          </p>
          <h2
            className="font-display text-3xl sm:text-5xl md:text-6xl font-black tracking-wider text-white uppercase"
            style={{
              textShadow: `0 0 38px ${hero.theme.primary}, 0 0 80px ${hero.theme.primary}`,
            }}
          >
            {hero.signatureTitle}
          </h2>
        </motion.div>
      )}

      {/* High-Contrast SKIP >> Button + Keyboard Hint */}
      <div className="absolute top-6 right-6 z-40 flex flex-col items-end gap-1.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            handleSkip();
          }}
          className="px-5 py-2.5 rounded-full bg-black/85 hover:bg-white text-white hover:text-slate-950 border-2 border-white/60 hover:border-white font-display text-xs sm:text-sm font-bold tracking-[0.2em] transition-all cursor-pointer backdrop-blur-md shadow-[0_0_25px_rgba(0,0,0,0.85)]"
        >
          SKIP &gt;&gt;
        </button>
        <span className="font-mono-hud text-[10px] tracking-widest text-slate-300/75 uppercase pr-1">
          ESC / SPACE TO SKIP
        </span>
      </div>

      {/* Live Audio Progress Bar along Bottom Edge */}
      <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-white/15 z-40">
        <div
          className="h-full transition-none"
          style={{
            width: `${progress * 100}%`,
            background: `linear-gradient(90deg, ${hero.theme.primary}, ${hero.theme.secondary})`,
            boxShadow: `0 0 14px ${hero.theme.primary}`,
          }}
        />
      </div>
    </motion.div>
  );
}
