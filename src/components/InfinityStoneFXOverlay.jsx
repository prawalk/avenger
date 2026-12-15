import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const STONE_CONFIG = {
  space: {
    name: 'SPACE STONE',
    subtitle: 'TESSERACT DIMENSIONAL WARP ACTIVATED',
    color: '#38bdf8',
    secondary: '#1d4ed8',
  },
  mind: {
    name: 'MIND STONE',
    subtitle: 'PSIONIC NEURAL MATRIX SYNCHRONIZED',
    color: '#facc15',
    secondary: '#eab308',
  },
  reality: {
    name: 'REALITY STONE',
    subtitle: 'AETHER MATTER FRACTURE ENGAGED',
    color: '#ef4444',
    secondary: '#991b1b',
  },
  power: {
    name: 'POWER STONE',
    subtitle: 'COSMIC ORB SHOCKWAVE DISCHARGE',
    color: '#a855f7',
    secondary: '#6b21a8',
  },
  time: {
    name: 'TIME STONE',
    subtitle: 'EYE OF AGAMOTTO TEMPORAL REVERSAL',
    color: '#22c55e',
    secondary: '#15803d',
  },
  soul: {
    name: 'SOUL STONE',
    subtitle: 'VORMIR ASTRAL CONDUIT OPENED',
    color: '#f97316',
    secondary: '#c2410c',
  },
  'snap-flash': {
    name: 'INFINITY SNAP',
    subtitle: 'DECIMATION WAVE // 50% LIFE ERASURE',
    color: '#fef08a',
    secondary: '#f59e0b',
  },
  'reverse-snap': {
    name: 'TIME STONE // RESTORATION',
    subtitle: 'REVERSING TEMPORAL ENTROPY ACROSS EARTH-199999',
    color: '#22c55e',
    secondary: '#4ade80',
  },
};

function StoneFXCanvas({ effectId }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const start = performance.now();

    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);
    const cx = w / 2;
    const cy = h / 2;

    // Precompute effect particles
    const cubes = Array.from({ length: 42 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: 14 + Math.random() * 44,
      vx: (Math.random() - 0.5) * 4.5,
      vy: (Math.random() - 0.5) * 4.5,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.08,
    }));

    const streaks = Array.from({ length: 85 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: 30 + Math.random() * 140,
      speed: 7 + Math.random() * 14,
      len: 18 + Math.random() * 65,
    }));

    const embers = Array.from({ length: 70 }, () => ({
      x: Math.random() * w,
      y: h * (0.25 + Math.random() * 0.75),
      vx: (Math.random() - 0.5) * 2.2,
      vy: -(1 + Math.random() * 3.5),
      r: 1.5 + Math.random() * 3.5,
      alpha: 0.4 + Math.random() * 0.6,
    }));

    const render = (now) => {
      const elapsed = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);

      if (effectId === 'reality') {
        // Red Aether floating cubes & dimensional slice bars
        cubes.forEach((c) => {
          c.x += c.vx;
          c.y += c.vy;
          c.rot += c.vrot;
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rot);
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
          ctx.fillStyle = 'rgba(185, 28, 28, 0.25)';
          ctx.lineWidth = 2;
          ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size);
          ctx.strokeRect(-c.size / 2, -c.size / 2, c.size, c.size);
          ctx.restore();
        });
      } else if (effectId === 'space') {
        // Blue Tesseract star-tunnel portal streaks
        streaks.forEach((s) => {
          s.dist += s.speed;
          if (s.dist > Math.max(w, h) * 0.75) s.dist = 20;
          const x1 = cx + Math.cos(s.angle) * s.dist;
          const y1 = cy + Math.sin(s.angle) * s.dist;
          const x2 = cx + Math.cos(s.angle) * (s.dist + s.len);
          const y2 = cy + Math.sin(s.angle) * (s.dist + s.len);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        });
      } else if (effectId === 'power') {
        // Purple cosmic shockwaves + jagged lightning bolts
        for (let r = 0; r < 3; r++) {
          const rad = ((elapsed * 650 + r * 240) % (Math.max(w, h) * 0.85));
          ctx.strokeStyle = `rgba(168, 85, 247, ${Math.max(0, 1 - rad / (w * 0.6))})`;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (let b = 0; b < 6; b++) {
          const ang = (b / 6) * Math.PI * 2 + elapsed * 3;
          ctx.strokeStyle = 'rgba(216, 180, 254, 0.85)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          let px = cx;
          let py = cy;
          for (let seg = 1; seg <= 6; seg++) {
            px += Math.cos(ang) * 75 + (Math.random() - 0.5) * 44;
            py += Math.sin(ang) * 75 + (Math.random() - 0.5) * 44;
            ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      } else if (effectId === 'mind') {
        // Golden neural synaptic rings & nodes
        for (let i = 0; i < 4; i++) {
          const rad = 80 + i * 110 + Math.sin(elapsed * 4 + i) * 18;
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (effectId === 'soul' || effectId === 'snap-flash') {
        // Astral soul embers / ash drift
        embers.forEach((e) => {
          e.x += e.vx;
          e.y += e.vy;
          ctx.fillStyle =
            effectId === 'soul'
              ? `rgba(249, 115, 22, ${e.alpha})`
              : `rgba(254, 240, 138, ${e.alpha})`;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      if (elapsed < 2.8) {
        animId = requestAnimationFrame(render);
      }
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [effectId]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

export function InfinityStoneFXOverlay({ effectId }) {
  if (!effectId) return null;
  const meta = STONE_CONFIG[effectId] || STONE_CONFIG.power;
  const isTime = effectId === 'time' || effectId === 'reverse-snap';
  const isSnapFlash = effectId === 'snap-flash';

  return (
    <motion.div
      key={effectId}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className={`fixed inset-0 z-[70] pointer-events-none overflow-hidden ${
        effectId === 'reality' ? 'animate-glitch-skew' : ''
      }`}
    >
      {/* Stone Aura Backdrop Wash */}
      <div
        className="absolute inset-0"
        style={{
          background: isSnapFlash
            ? 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.92) 0%, rgba(254,240,138,0.45) 45%, rgba(4,6,12,0.5) 100%)'
            : `radial-gradient(circle at 50% 50%, ${meta.color}38 0%, ${meta.secondary}22 50%, rgba(4,6,12,0.55) 100%)`,
        }}
      />

      {isSnapFlash && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="absolute inset-0 bg-white"
        />
      )}

      {/* High-FPS Canvas Layer */}
      <StoneFXCanvas effectId={effectId} />

      {/* Spinning Emerald Eldritch Clock Mandala for Time Stone & Reverse Snap */}
      {isTime && (
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.svg
            viewBox="0 0 320 320"
            initial={{ scale: 0.45, rotate: 0, opacity: 0 }}
            animate={{ scale: 1.15, rotate: -270, opacity: [0, 1, 1, 0.2] }}
            transition={{ duration: 2.3, ease: 'easeOut' }}
            className="w-[340px] h-[340px] sm:w-[480px] sm:h-[480px] drop-shadow-[0_0_32px_#22c55e]"
          >
            <circle cx="160" cy="160" r="145" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeDasharray="8 6" />
            <circle cx="160" cy="160" r="122" fill="none" stroke="#4ade80" strokeWidth="1.5" />
            <rect x="75" y="75" width="170" height="170" fill="none" stroke="#22c55e" strokeWidth="2" />
            <rect
              x="75"
              y="75"
              width="170"
              height="170"
              fill="none"
              stroke="#4ade80"
              strokeWidth="2"
              transform="rotate(45 160 160)"
            />
            <circle cx="160" cy="160" r="56" fill="none" stroke="#86efac" strokeWidth="2" />
            <line x1="160" y1="160" x2="160" y2="56" stroke="#86efac" strokeWidth="3" />
            <line x1="160" y1="160" x2="224" y2="160" stroke="#4ade80" strokeWidth="2.5" />
            {Array.from({ length: 12 }).map((_, i) => {
              const ang = (i / 12) * Math.PI * 2;
              const x1 = 160 + Math.cos(ang) * 130;
              const y1 = 160 + Math.sin(ang) * 130;
              const x2 = 160 + Math.cos(ang) * 145;
              const y2 = 160 + Math.sin(ang) * 145;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#86efac"
                  strokeWidth="2.5"
                />
              );
            })}
          </motion.svg>
        </div>
      )}

      {/* Center Cosmic Banner */}
      <div className="absolute inset-x-0 bottom-12 flex justify-center px-4">
        <motion.div
          initial={{ y: 20, opacity: 0, scale: 0.94 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 10, opacity: 0 }}
          className="px-6 py-3 rounded-2xl bg-black/80 backdrop-blur-xl border text-center"
          style={{
            borderColor: `${meta.color}aa`,
            boxShadow: `0 0 36px ${meta.color}55`,
          }}
        >
          <div
            className="font-display text-base sm:text-xl font-black tracking-[0.2em]"
            style={{ color: meta.color }}
          >
            {meta.name}
          </div>
          <div className="font-mono-hud text-[10px] sm:text-xs tracking-[0.22em] text-slate-200 mt-0.5">
            {meta.subtitle}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
