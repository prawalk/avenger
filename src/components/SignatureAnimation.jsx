import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FastForward } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

/**
 * Full-screen 2.5–2.9s Signature Move Animation + Sound FX overlay
 * Synchronized 60fps HTML5 Canvas particles/FX + Framer Motion SVG layers + Screen Shake
 */
export function SignatureAnimation({ hero, onComplete }) {
  const canvasRef = useRef(null);
  const finishedRef = useRef(false);
  const [shakeMode, setShakeMode] = useState('none'); // 'none' | 'impact' | 'seismic' | 'glitch'
  const [showTitle, setShowTitle] = useState(false);
  const [progress, setProgress] = useState(0);

  const durationMs = hero.signatureDurationMs || 2700;

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    soundEngine.stopAllEffects();
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    finishedRef.current = false;

    // Trigger hero sound effect
    soundEngine.playHeroSignature(hero);

    // Trigger synchronized screen shake & title flash based on hero climax timestamp
    const impactDelay =
      hero.id === 'hulk'
        ? 1140
        : hero.id === 'captain-america'
          ? 1260
          : hero.id === 'thor' || hero.id === 'doctor-strange'
            ? 1240
            : 1260;

    const shakeType =
      hero.id === 'hulk' || hero.id === 'thor' || hero.id === 'ant-man'
        ? 'seismic'
        : hero.id === 'scarlet-witch'
          ? 'glitch'
          : 'impact';

    const tImpact = setTimeout(() => {
      setShakeMode(shakeType);
      setShowTitle(true);
    }, impactDelay);

    const tCalm = setTimeout(() => {
      setShakeMode('none');
    }, impactDelay + 750);

    const tDone = setTimeout(() => {
      finish();
    }, durationMs);

    return () => {
      clearTimeout(tImpact);
      clearTimeout(tCalm);
      clearTimeout(tDone);
      soundEngine.stopAllEffects();
    };
  }, [hero, durationMs, finish]);

  // 60FPS HTML5 Canvas FX Engine tailored per hero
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

    // Pre-generate particle pool for explosions/sparks/stars
    const particles = Array.from({ length: 140 }, (_, i) => {
      const angle = (i / 140) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 2.5 + Math.random() * 14;
      return {
        angle,
        speed,
        radius: 1.5 + Math.random() * 3.5,
        dist: 0,
        life: 0.4 + Math.random() * 0.6,
        hueOffset: Math.random() * 60 - 30,
      };
    });

    // Helper: draw jagged lightning bolt
    const drawLightning = (x1, y1, x2, y2, displace, color, width = 3) => {
      if (displace < 4) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return;
      }
      const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
      const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * displace;
      drawLightning(x1, y1, midX, midY, displace / 1.85, color, width);
      drawLightning(midX, midY, x2, y2, displace / 1.85, color, width);
    };

    // Helper: draw glowing radial shockwave ring
    const drawRing = (cx, cy, r, color, lineWidth = 4, alpha = 1) => {
      if (r <= 0 || alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.shadowColor = color;
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    const renderFrame = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      setProgress(t);

      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.hypot(cx, cy);

      ctx.clearRect(0, 0, w, h);

      // ---- HERO-SPECIFIC CANVAS FX ----
      if (hero.id === 'black-panther') {
        // Purple kinetic energy buildup -> massive expanding Vibranium rings
        if (elapsed < 1280) {
          const charge = elapsed / 1280;
          const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 180 * charge);
          grad.addColorStop(0, 'rgba(233, 213, 255, 0.9)');
          grad.addColorStop(0.45, 'rgba(147, 51, 234, 0.55)');
          grad.addColorStop(1, 'rgba(147, 51, 234, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, 180 * charge, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const blastT = (elapsed - 1280) / (durationMs - 1280);
          drawRing(cx, cy, blastT * maxR * 1.15, '#c084fc', 16 * (1 - blastT), 1 - blastT);
          drawRing(cx, cy, Math.max(0, blastT - 0.12) * maxR * 1.1, '#9333ea', 10, 0.9 - blastT);
          drawRing(cx, cy, Math.max(0, blastT - 0.24) * maxR, '#f3e8ff', 5, 0.85 - blastT);

          // Kinetic purple particle burst
          particles.forEach((p) => {
            const d = blastT * p.speed * 55;
            const px = cx + Math.cos(p.angle) * d;
            const py = cy + Math.sin(p.angle) * d;
            ctx.fillStyle = p.hueOffset > 0 ? '#e9d5ff' : '#9333ea';
            ctx.globalAlpha = Math.max(0, 1 - blastT * 1.1);
            ctx.beginPath();
            ctx.arc(px, py, p.radius, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.globalAlpha = 1;
        }
      } else if (hero.id === 'iron-man') {
        // Arc Reactor charge -> blinding cyan Repulsor beam blast
        const chargeT = Math.min(1, elapsed / 1300);
        const coreR = 26 + chargeT * 42;
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, coreR * 2.5);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.25, '#38bdf8');
        grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.25)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 2.5, 0, Math.PI * 2);
        ctx.fill();

        if (elapsed >= 1300) {
          const blastT = (elapsed - 1300) / (durationMs - 1300);
          // Blinding screen flash
          if (blastT < 0.35) {
            ctx.fillStyle = `rgba(186, 230, 253, ${(0.35 - blastT) * 1.9})`;
            ctx.fillRect(0, 0, w, h);
          }
          drawRing(cx, cy, blastT * maxR * 1.2, '#38bdf8', 14 * (1 - blastT), 1 - blastT);
          // Radial laser streaks
          particles.forEach((p) => {
            const d1 = blastT * p.speed * 42;
            const d2 = d1 + 60;
            ctx.strokeStyle = p.hueOffset > 0 ? '#ffffff' : '#38bdf8';
            ctx.lineWidth = 2;
            ctx.globalAlpha = Math.max(0, 1 - blastT);
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(p.angle) * d1, cy + Math.sin(p.angle) * d1);
            ctx.lineTo(cx + Math.cos(p.angle) * d2, cy + Math.sin(p.angle) * d2);
            ctx.stroke();
          });
          ctx.globalAlpha = 1;
        }
      } else if (hero.id === 'thor') {
        // Storm flashes + jagged lightning strikes + Bifrost rune ring
        if (elapsed > 300 && elapsed < 1250 && Math.random() > 0.65) {
          ctx.fillStyle = 'rgba(14, 165, 233, 0.14)';
          ctx.fillRect(0, 0, w, h);
          const sx = cx + (Math.random() - 0.5) * w * 0.7;
          drawLightning(sx, 0, cx, cy, 120, '#bae6fd', 2.5);
        }
        if (elapsed >= 1250) {
          const bt = (elapsed - 1250) / (durationMs - 1250);
          if (bt < 0.25) {
            ctx.fillStyle = `rgba(224, 242, 254, ${(0.25 - bt) * 2.4})`;
            ctx.fillRect(0, 0, w, h);
          }
          // Multiple heavy sky-to-center lightning bolts
          for (let b = 0; b < 4; b++) {
            const topX = cx + (b - 1.5) * 180;
            drawLightning(topX, 0, cx, cy, 90, b % 2 === 0 ? '#ffffff' : '#38bdf8', 4 - b * 0.5);
          }
          // Bifrost rainbow rune shockwaves
          const bifrostColors = ['#ef4444', '#f59e0b', '#22c55e', '#0ea5e9', '#a855f7'];
          bifrostColors.forEach((col, i) => {
            drawRing(cx, cy, Math.max(0, bt * maxR * 0.9 - i * 16), col, 5, 0.9 - bt);
          });
        }
      } else if (hero.id === 'doctor-strange') {
        // Spinning golden Sling Ring portal sparks opening wide
        const portalProgress = Math.min(1, elapsed / 1700);
        const portalRadius =
          elapsed < 1200
            ? 45 + (elapsed / 1200) * 140
            : 185 + ((elapsed - 1200) / (durationMs - 1200)) * (maxR * 0.85);

        // Spark ring rotation
        const sparkCount = 90;
        for (let i = 0; i < sparkCount; i++) {
          const ang = (i / sparkCount) * Math.PI * 2 + elapsed * 0.006;
          const jitter = (Math.sin(i * 12.3 + elapsed * 0.02) * 8);
          const rx = cx + Math.cos(ang) * (portalRadius + jitter);
          const ry = cy + Math.sin(ang) * (portalRadius + jitter);
          // Tangent spark tail
          const tx = rx - Math.sin(ang) * (24 + portalProgress * 28);
          const ty = ry + Math.cos(ang) * (24 + portalProgress * 28);

          ctx.strokeStyle = i % 3 === 0 ? '#fef3c7' : '#f59e0b';
          ctx.lineWidth = i % 4 === 0 ? 3 : 1.8;
          ctx.globalAlpha = Math.max(0.1, 1 - Math.max(0, (elapsed - 2100) / 600));
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(tx, ty);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else if (hero.id === 'captain-america') {
        // Metallic sparks on Vibranium shield ricochets
        const impacts = [450, 850, 1280];
        const impactPos = [
          { x: w * 0.2, y: h * 0.28 },
          { x: w * 0.82, y: h * 0.68 },
          { x: cx, y: cy },
        ];
        impacts.forEach((timeMs, idx) => {
          if (elapsed >= timeMs && elapsed < timeMs + 550) {
            const lt = (elapsed - timeMs) / 550;
            const pt = impactPos[idx];
            drawRing(pt.x, pt.y, lt * (idx === 2 ? maxR * 0.8 : 220), idx === 2 ? '#60a5fa' : '#f8fafc', 6 * (1 - lt), 1 - lt);
            particles.slice(0, 40).forEach((p) => {
              const px = pt.x + Math.cos(p.angle) * lt * p.speed * 26;
              const py = pt.y + Math.sin(p.angle) * lt * p.speed * 26;
              ctx.fillStyle = p.hueOffset > 0 ? '#fef08a' : '#60a5fa';
              ctx.globalAlpha = 1 - lt;
              ctx.fillRect(px, py, 4, 2);
            });
            ctx.globalAlpha = 1;
          }
        });
      } else if (hero.id === 'spider-man') {
        // Spider-Sense concentric tingle ripples after 1.15s
        if (elapsed >= 1150) {
          const st = (elapsed - 1150) / (durationMs - 1150);
          for (let r = 0; r < 4; r++) {
            const rt = Math.max(0, st - r * 0.14);
            drawRing(cx, cy, rt * maxR * 0.85, r % 2 === 0 ? '#ef4444' : '#38bdf8', 5 * (1 - rt), 0.9 - rt);
          }
        }
      } else if (hero.id === 'scarlet-witch') {
        // Chaos Magic crimson hex energy ripples & reality warp waves
        const rings = 5;
        for (let r = 0; r < rings; r++) {
          const phase = ((elapsed * 0.0012 + r / rings) % 1);
          const rad = phase * maxR * 0.95;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(elapsed * 0.001 + r * 0.4);
          ctx.strokeStyle = r % 2 === 0 ? '#e11d48' : '#fb7185';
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
        ctx.globalAlpha = 1;
      } else if (hero.id === 'hulk') {
        // Massive Green Gamma Ground Fractures & Seismic Shockwave at 1.15s
        if (elapsed >= 1150) {
          const bt = (elapsed - 1150) / (durationMs - 1150);
          drawRing(cx, cy, bt * maxR * 1.1, '#22c55e', 18 * (1 - bt), 1 - bt);
          drawRing(cx, cy, Math.max(0, bt - 0.1) * maxR, '#86efac', 8, 0.9 - bt);
          // Jagged gamma fractures radiating from center
          const crackCount = 10;
          ctx.save();
          ctx.strokeStyle = '#4ade80';
          ctx.shadowColor = '#22c55e';
          ctx.shadowBlur = 18;
          for (let c = 0; c < crackCount; c++) {
            const baseAng = (c / crackCount) * Math.PI * 2 + 0.2;
            const reach = Math.min(1, bt * 2.2) * maxR * 0.85;
            ctx.lineWidth = 4 * (1 - bt * 0.5);
            ctx.globalAlpha = Math.max(0, 1 - bt * 0.7);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            for (let seg = 1; seg <= 5; seg++) {
              const dist = (seg / 5) * reach;
              const jag = Math.sin(c * 9 + seg * 5) * 28;
              ctx.lineTo(
                cx + Math.cos(baseAng) * dist - Math.sin(baseAng) * jag,
                cy + Math.sin(baseAng) * dist + Math.cos(baseAng) * jag
              );
            }
            ctx.stroke();
          }
          ctx.restore();
        }
      } else if (hero.id === 'black-widow') {
        // Widow's Bite electric cyan/crimson arc bursts
        const zaps = [320, 520, 720, 1150];
        zaps.forEach((zt, idx) => {
          if (elapsed >= zt && elapsed < zt + 450) {
            const lt = (elapsed - zt) / 450;
            drawLightning(
              idx % 2 === 0 ? 0 : w,
              cy + (idx - 1.5) * 90,
              cx,
              cy,
              85,
              idx === 3 ? '#38bdf8' : '#ef4444',
              idx === 3 ? 4 : 2.5
            );
            drawRing(cx, cy, lt * (idx === 3 ? maxR * 0.7 : 200), '#38bdf8', 4, 1 - lt);
          }
        });
      } else if (hero.id === 'ant-man') {
        // Sub-atomic shrink grid collapsing then Giant-Man expansion rings
        if (elapsed < 1280) {
          const shrinkT = elapsed / 1280;
          for (let r = 0; r < 6; r++) {
            const rad = ((1 - shrinkT + r * 0.16) % 1) * maxR * 0.9;
            drawRing(cx, cy, rad, r % 2 === 0 ? '#f43f5e' : '#38bdf8', 3, 0.7);
          }
        } else {
          const growT = (elapsed - 1280) / (durationMs - 1280);
          drawRing(cx, cy, growT * maxR * 1.25, '#f43f5e', 16 * (1 - growT), 1 - growT);
          drawRing(cx, cy, Math.max(0, growT - 0.14) * maxR, '#fda4af', 8, 0.9 - growT);
        }
      } else if (hero.id === 'captain-marvel') {
        // Binary Photon Supernova rays & cosmic flare
        const charge = Math.min(1, elapsed / 1200);
        const blast = elapsed >= 1200 ? (elapsed - 1200) / (durationMs - 1200) : 0;
        const rayCount = 24;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(elapsed * 0.0018);
        for (let i = 0; i < rayCount; i++) {
          const ang = (i / rayCount) * Math.PI * 2;
          const len = (120 * charge + blast * maxR * 1.1);
          ctx.strokeStyle = i % 2 === 0 ? '#eab308' : '#38bdf8';
          ctx.lineWidth = i % 3 === 0 ? 5 : 2;
          ctx.globalAlpha = elapsed >= 1200 ? Math.max(0, 1 - blast * 0.85) : charge * 0.7;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
          ctx.stroke();
        }
        ctx.restore();
        if (elapsed >= 1200) {
          drawRing(cx, cy, blast * maxR, '#fef08a', 12 * (1 - blast), 1 - blast);
        }
      } else if (hero.id === 'star-lord') {
        // Neon magenta/gold equalizer beams & Quad Blaster plasma bursts
        const shots = [1050, 1260, 1480];
        shots.forEach((st, idx) => {
          if (elapsed >= st && elapsed < st + 500) {
            const lt = (elapsed - st) / 500;
            const originX = idx % 2 === 0 ? w * 0.15 : w * 0.85;
            const originY = h * 0.82;
            ctx.strokeStyle = idx % 2 === 0 ? '#d946ef' : '#eab308';
            ctx.lineWidth = 6 * (1 - lt);
            ctx.shadowColor = '#d946ef';
            ctx.shadowBlur = 20;
            ctx.beginPath();
            ctx.moveTo(originX, originY);
            ctx.lineTo(
              originX + (cx - originX) * Math.min(1, lt * 2.5),
              originY + (cy - originY) * Math.min(1, lt * 2.5)
            );
            ctx.stroke();
            ctx.shadowBlur = 0;
            drawRing(cx, cy, lt * 260, '#f0abfc', 4, 1 - lt);
          }
        });
      }

      if (t < 1) {
        animId = requestAnimationFrame(renderFrame);
      }
    };

    animId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [hero, durationMs]);

  const shakeClass =
    shakeMode === 'seismic'
      ? 'animate-shake-seismic'
      : shakeMode === 'impact'
        ? 'animate-shake-impact'
        : shakeMode === 'glitch'
          ? 'animate-glitch-skew'
          : '';

  // Custom hero-specific SVG center visual
  const renderCenterPiece = () => {
    switch (hero.id) {
      case 'black-panther':
        return (
          <motion.svg
            viewBox="0 0 240 240"
            className="w-60 h-60 sm:w-80 sm:h-80"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: [0.7, 1.05, 1.2], opacity: [0, 1, 0.9] }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
          >
            {/* Crossed Wakanda Arms Silhouette + Glowing Panther Mask */}
            <path
              d="M55 215 L105 140 L190 190 M185 215 L135 140 L50 190"
              stroke="#c084fc"
              strokeWidth="12"
              strokeLinecap="round"
              fill="none"
              opacity="0.7"
            />
            <path
              d="M84 68 L74 36 L102 54 L138 54 L166 36 L156 68 L170 105 L154 146 L120 162 L86 146 L70 105 Z"
              fill="#0f0720"
              stroke="#a855f7"
              strokeWidth="3"
            />
            <path d="M88 96 L112 103 L107 112 L86 105 Z" fill="#f3e8ff" />
            <path d="M152 96 L128 103 L133 112 L154 105 Z" fill="#f3e8ff" />
          </motion.svg>
        );

      case 'iron-man':
        return (
          <motion.div
            initial={{ scale: 1.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="relative flex items-center justify-center"
          >
            {/* Jarvis Targeting HUD Reticle */}
            <motion.svg
              viewBox="0 0 260 260"
              className="w-72 h-72 sm:w-96 sm:h-96"
              animate={{ rotate: [0, 90, 180] }}
              transition={{ duration: 2.2, ease: 'easeInOut' }}
            >
              <circle cx="130" cy="130" r="108" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="24 10 8 10" />
              <circle cx="130" cy="130" r="76" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="12 8" />
              <polygon points="130,86 168,112 152,162 108,162 92,112" fill="rgba(56,189,248,0.16)" stroke="#bae6fd" strokeWidth="3" />
              <circle cx="130" cy="130" r="18" fill="#ffffff" />
            </motion.svg>
            <div className="absolute -bottom-6 font-mono-hud text-[11px] tracking-[0.3em] text-sky-300">
              F.R.I.D.A.Y. // TARGET LOCKED
            </div>
          </motion.div>
        );

      case 'captain-america':
        return (
          <motion.svg
            viewBox="0 0 200 200"
            className="w-40 h-40 sm:w-52 sm:h-52 drop-shadow-[0_0_35px_rgba(37,99,235,0.85)]"
            initial={{ x: '-55vw', y: '-35vh', scale: 0.4, rotate: 0 }}
            animate={{
              x: ['-55vw', '-30vw', '32vw', '0vw'],
              y: ['-35vh', '-22vh', '18vh', '0vh'],
              scale: [0.45, 0.85, 0.95, 1.35],
              rotate: [0, 360, 720, 1080],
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
            {/* Animated Web Strands firing from corners */}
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
                stroke="#f8fafc"
                strokeWidth="3.5"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0.95 }}
                animate={{ pathLength: 1, opacity: [0.95, 1, 0.4] }}
                transition={{ duration: 0.45, delay: i * 0.11, ease: 'easeOut' }}
              />
            ))}
            {/* Spider Crest Center */}
            <motion.circle
              cx="500"
              cy="300"
              r="58"
              fill="rgba(220,38,38,0.28)"
              stroke="#ef4444"
              strokeWidth="3"
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.3, 1] }}
              transition={{ delay: 0.9, duration: 0.45 }}
            />
          </svg>
        );

      case 'doctor-strange':
        return (
          <motion.svg
            viewBox="0 0 260 260"
            className="w-72 h-72 sm:w-96 sm:h-96"
            initial={{ scale: 0.2, rotate: 0, opacity: 0 }}
            animate={{ scale: [0.2, 1, 2.2], rotate: 360, opacity: [0, 1, 0.25] }}
            transition={{ duration: 2.3, ease: 'easeInOut' }}
          >
            <circle cx="130" cy="130" r="105" fill="none" stroke="#f59e0b" strokeWidth="4" strokeDasharray="14 6" />
            <rect x="56" y="56" width="148" height="148" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
            <rect x="56" y="56" width="148" height="148" fill="none" stroke="#fde68a" strokeWidth="2.5" transform="rotate(45 130 130)" />
            <circle cx="130" cy="130" r="46" fill="none" stroke="#fef3c7" strokeWidth="2" />
          </motion.svg>
        );

      case 'star-lord':
        return (
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: [0.7, 1.05, 1], opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="relative flex flex-col items-center"
          >
            {/* Walkman Cassette Retro Neon Visual */}
            <div className="w-64 sm:w-72 h-40 rounded-2xl border-2 border-fuchsia-400 bg-slate-950/90 p-4 shadow-[0_0_50px_rgba(217,70,239,0.55)]">
              <div className="text-[10px] font-mono-hud tracking-[0.25em] text-amber-300 mb-2">
                AWESOME MIX VOL. 2 // PLAY
              </div>
              <div className="h-20 rounded-xl bg-slate-900 border border-fuchsia-500/40 flex items-center justify-around px-6">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                  className="w-11 h-11 rounded-full border-4 border-dashed border-fuchsia-400"
                />
                <div className="w-16 h-6 rounded bg-amber-400/20 border border-amber-300/40" />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                  className="w-11 h-11 rounded-full border-4 border-dashed border-amber-400"
                />
              </div>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#03050a] overflow-hidden select-none ${shakeClass}`}
    >
      {/* Optional Drop-In Custom Video Clip Support */}
      {hero.customVideoUrl && (
        <video
          src={hero.customVideoUrl}
          autoPlay
          playsInline
          muted={soundEngine.isMuted}
          onEnded={finish}
          className="absolute inset-0 w-full h-full object-cover z-0"
        />
      )}

      {/* Ambient Theme Tint */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at center, ${hero.theme.primary}33 0%, rgba(3,5,10,0.94) 68%)`,
        }}
      />

      {/* 60FPS HTML5 Canvas FX Layer */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-10 pointer-events-none" />

      {/* Hero-Specific SVG/Motion Layer */}
      <div className="relative z-20 flex items-center justify-center w-full h-full pointer-events-none">
        {renderCenterPiece()}
      </div>

      {/* Climax Title Callout */}
      {showTitle && (
        <motion.div
          initial={{ scale: 0.55, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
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
              textShadow: `0 0 35px ${hero.theme.primary}, 0 0 70px ${hero.theme.primary}`,
            }}
          >
            {hero.signatureTitle}
          </h2>
        </motion.div>
      )}

      {/* Skip Animation Button */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          finish();
        }}
        className="absolute top-6 right-6 z-40 flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/85 hover:bg-white/15 border border-white/20 text-xs font-mono-hud tracking-widest text-slate-200 hover:text-white transition-all cursor-pointer backdrop-blur-md"
      >
        <span>SKIP ANIMATION</span>
        <FastForward className="w-3.5 h-3.5" />
      </button>

      {/* Bottom Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10 z-40">
        <div
          className="h-full transition-none"
          style={{
            width: `${progress * 100}%`,
            background: `linear-gradient(90deg, ${hero.theme.primary}, ${hero.theme.secondary})`,
            boxShadow: `0 0 12px ${hero.theme.primary}`,
          }}
        />
      </div>
    </motion.div>
  );
}
