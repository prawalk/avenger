import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FastForward } from 'lucide-react';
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

/**
 * Ultra-realistic movie-grade 2.6–2.9s Signature Move VFX layered over the hero's real photo.
 * Combines additive-blended HTML5 Canvas particle physics, J.A.R.V.I.S./Wakandan/Mystic HUDs,
 * chromatic aberration flashes, and synchronized Web Audio sound effects.
 */
export function SignatureAnimation({ hero, onComplete }) {
  const canvasRef = useRef(null);
  const finishedRef = useRef(false);
  const [shakeMode, setShakeMode] = useState('none');
  const [showTitle, setShowTitle] = useState(false);
  const [climaxActive, setClimaxActive] = useState(false);
  const [progress, setProgress] = useState(0);

  const durationMs = hero.signatureDurationMs || 2750;

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    soundEngine.stopAllEffects();
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    finishedRef.current = false;
    soundEngine.playHeroSignature(hero);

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
      setClimaxActive(true);
      soundEngine.playSignatureDialogue(hero);
    }, impactDelay);

    const tCalm = setTimeout(() => {
      setShakeMode('none');
    }, impactDelay + 800);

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

  // High-FPS HTML5 Canvas Particle & Movie VFX Engine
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

    // High-density physics particle pool (sparks, embers, debris, cosmic streaks)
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

    // Pre-computed branching lightning helper with glowing core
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

    // Vibranium kinetic vein paths for Black Panther
    const veins = Array.from({ length: 14 }, (_, idx) => ({
      angle: (idx / 14) * Math.PI * 2 + 0.12,
      zigs: Array.from({ length: 8 }, () => (Math.random() - 0.5) * 42),
    }));

    // Hulk ground/lens fracture crack network
    const fractures = Array.from({ length: 14 }, (_, idx) => ({
      angle: (idx / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.2,
      offsets: Array.from({ length: 7 }, () => (Math.random() - 0.5) * 48),
      branchAt: 2 + Math.floor(Math.random() * 3),
      branchDir: Math.random() > 0.5 ? 0.5 : -0.5,
    }));

    const renderFrame = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      setProgress(t);

      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.hypot(cx, cy);

      ctx.clearRect(0, 0, w, h);

      if (hero.id === 'iron-man') {
        // J.A.R.V.I.S. charge core + blinding cyan-white Repulsor blast
        const charge = Math.min(1, elapsed / 1300);
        const coreR = 24 + charge * 54;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, coreR * 3);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.22, '#7dd3fc');
        grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.35)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (elapsed >= 1300) {
          const bt = (elapsed - 1300) / (durationMs - 1300);
          if (bt < 0.38) {
            ctx.fillStyle = `rgba(224, 242, 254, ${(0.38 - bt) * 2.2})`;
            ctx.fillRect(0, 0, w, h);
          }
          drawAdditiveRing(cx, cy, bt * maxR * 1.25, '#38bdf8', 18 * (1 - bt), 1 - bt);
          drawAdditiveRing(cx, cy, Math.max(0, bt - 0.08) * maxR * 1.1, '#ffffff', 6, 0.9 - bt);

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          particles.forEach((p) => {
            const d1 = bt * p.speed * 46;
            const d2 = d1 + p.sparkLen * 1.8;
            ctx.strokeStyle = p.tone > 0.4 ? '#ffffff' : '#38bdf8';
            ctx.lineWidth = p.size * 0.9;
            ctx.globalAlpha = Math.max(0, 1 - bt);
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(p.angle) * d1, cy + Math.sin(p.angle) * d1);
            ctx.lineTo(cx + Math.cos(p.angle) * d2, cy + Math.sin(p.angle) * d2);
            ctx.stroke();
          });
          ctx.restore();
        }
      } else if (hero.id === 'black-panther') {
        // Pulsing purple kinetic energy veins radiating outward + shockwave distortion
        const charge = Math.min(1, elapsed / 1280);
        const blastT = elapsed >= 1280 ? (elapsed - 1280) / (durationMs - 1280) : 0;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        veins.forEach((v, idx) => {
          const reach =
            elapsed < 1280
              ? charge * maxR * 0.55
              : maxR * (0.55 + blastT * 0.6);
          const pulse = 0.45 + 0.55 * Math.sin(elapsed * 0.015 + idx);
          ctx.strokeStyle = idx % 2 === 0 ? '#a855f7' : '#e9d5ff';
          ctx.shadowColor = '#9333ea';
          ctx.shadowBlur = 18;
          ctx.lineWidth = elapsed >= 1280 ? 4.5 * (1 - blastT * 0.6) : 2.5;
          ctx.globalAlpha = elapsed >= 1280 ? (1 - blastT * 0.85) : pulse * charge;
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

        if (elapsed >= 1280) {
          drawAdditiveRing(cx, cy, blastT * maxR * 1.2, '#c084fc', 22 * (1 - blastT), 1 - blastT);
          drawAdditiveRing(cx, cy, Math.max(0, blastT - 0.1) * maxR * 1.1, '#9333ea', 12, 0.9 - blastT);
          drawAdditiveRing(cx, cy, Math.max(0, blastT - 0.2) * maxR, '#ffffff', 5, 0.8 - blastT);

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          particles.forEach((p) => {
            const d = blastT * p.speed * 56;
            ctx.fillStyle = p.tone > 0.5 ? '#f3e8ff' : '#a855f7';
            ctx.globalAlpha = Math.max(0, 1 - blastT * 1.05);
            ctx.beginPath();
            ctx.arc(cx + Math.cos(p.angle) * d, cy + Math.sin(p.angle) * d, p.size, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.restore();
        }
      } else if (hero.id === 'thor') {
        // Storm flashes + realistic branching lightning + white exposure flash + Bifrost runes
        if (elapsed > 260 && elapsed < 1250 && Math.random() > 0.58) {
          ctx.fillStyle = 'rgba(14, 165, 233, 0.16)';
          ctx.fillRect(0, 0, w, h);
          const sx = cx + (Math.random() - 0.5) * w * 0.75;
          drawRealisticLightning(sx, 0, cx, cy, 130, '#38bdf8', 2.8);
        }

        if (elapsed >= 1250) {
          const bt = (elapsed - 1250) / (durationMs - 1250);
          // Brief white camera exposure flash
          if (bt < 0.22) {
            ctx.fillStyle = `rgba(240, 249, 255, ${(0.22 - bt) * 3.6})`;
            ctx.fillRect(0, 0, w, h);
          }
          // Multi-bolt main strike from sky to center
          for (let b = 0; b < 5; b++) {
            const topX = cx + (b - 2) * 165;
            drawRealisticLightning(topX, 0, cx, cy, 110, b % 2 === 0 ? '#38bdf8' : '#7dd3fc', 4.2 - b * 0.4);
          }
          // Bifrost rainbow rune circle
          const bifrost = ['#ef4444', '#f59e0b', '#22c55e', '#0ea5e9', '#a855f7'];
          bifrost.forEach((col, i) => {
            drawAdditiveRing(cx, cy, Math.max(0, bt * maxR * 0.95 - i * 16), col, 6, 0.92 - bt);
          });
        }
      } else if (hero.id === 'doctor-strange') {
        // High-density 240-particle Sling Ring portal spinning into wide opening
        const portalR =
          elapsed < 1220
            ? 38 + (elapsed / 1220) * 145
            : 183 + ((elapsed - 1220) / (durationMs - 1220)) * (maxR * 0.85);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // Warm mystic core glow along portal rim
        drawAdditiveRing(cx, cy, portalR, '#f59e0b', 6, Math.max(0.2, 1 - Math.max(0, (elapsed - 2100) / 600)));

        particles.forEach((p, idx) => {
          const spinSpeed = 0.0045 + (p.tone * 0.004);
          const ang = p.orbitOffset + elapsed * spinSpeed;
          const rad = portalR + p.radialJitter * (elapsed < 1220 ? 0.6 : 1.2);
          const rx = cx + Math.cos(ang) * rad;
          const ry = cy + Math.sin(ang) * rad;
          // Tangential spark tail with radial outward drift
          const tailLen = p.sparkLen * (elapsed < 1220 ? 0.85 : 1.35);
          const tx = rx - Math.sin(ang) * tailLen + Math.cos(ang) * 8;
          const ty = ry + Math.cos(ang) * tailLen + Math.sin(ang) * 8;

          ctx.strokeStyle = idx % 3 === 0 ? '#fef3c7' : idx % 2 === 0 ? '#f59e0b' : '#fb923c';
          ctx.lineWidth = idx % 5 === 0 ? 2.8 : 1.5;
          ctx.globalAlpha = Math.max(0.12, 1 - Math.max(0, (elapsed - 2150) / 600));
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(tx, ty);
          ctx.stroke();
        });
        ctx.restore();
      } else if (hero.id === 'captain-america') {
        // Motion-blurred shield arc trail + directional metallic sparks on 3 ricochets
        const pts = [
          { t: 450, x: w * 0.18, y: h * 0.24 },
          { t: 850, x: w * 0.84, y: h * 0.66 },
          { t: 1280, x: cx, y: cy },
        ];
        pts.forEach((pt, idx) => {
          if (elapsed >= pt.t && elapsed < pt.t + 620) {
            const lt = (elapsed - pt.t) / 620;
            drawAdditiveRing(pt.x, pt.y, lt * (idx === 2 ? maxR * 0.9 : 250), idx === 2 ? '#60a5fa' : '#f8fafc', 8 * (1 - lt), 1 - lt);
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            particles.slice(0, 80).forEach((p) => {
              const dist = lt * p.speed * 32;
              const px = pt.x + Math.cos(p.angle) * dist;
              const py = pt.y + Math.sin(p.angle) * dist;
              ctx.strokeStyle = p.tone > 0.4 ? '#fef08a' : '#60a5fa';
              ctx.lineWidth = 2;
              ctx.globalAlpha = 1 - lt;
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px + Math.cos(p.angle) * 14, py + Math.sin(p.angle) * 14);
              ctx.stroke();
            });
            ctx.restore();
          }
        });
      } else if (hero.id === 'spider-man') {
        // Spider-Sense concentric distortion + dynamic Canvas web mist
        if (elapsed >= 1120) {
          const st = (elapsed - 1120) / (durationMs - 1120);
          for (let r = 0; r < 5; r++) {
            const rt = Math.max(0, st - r * 0.11);
            drawAdditiveRing(cx, cy, rt * maxR * 0.9, r % 2 === 0 ? '#ef4444' : '#38bdf8', 7 * (1 - rt), 0.9 - rt);
          }
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          particles.slice(0, 90).forEach((p) => {
            const d = st * p.speed * 38;
            ctx.fillStyle = p.tone > 0.5 ? '#ffffff' : '#ef4444';
            ctx.globalAlpha = Math.max(0, 1 - st);
            ctx.beginPath();
            ctx.arc(cx + Math.cos(p.angle) * d, cy + Math.sin(p.angle) * d, p.size * 0.85, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.restore();
        }
      } else if (hero.id === 'scarlet-witch') {
        // Chaos Magic crimson hex fractures + floating chaos embers
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let r = 0; r < 6; r++) {
          const phase = (elapsed * 0.0013 + r / 6) % 1;
          const rad = phase * maxR * 0.95;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(elapsed * 0.0012 + r * 0.45);
          ctx.strokeStyle = r % 2 === 0 ? '#e11d48' : '#fb7185';
          ctx.shadowColor = '#e11d48';
          ctx.shadowBlur = 22;
          ctx.lineWidth = 4;
          ctx.globalAlpha = (1 - phase) * 0.9;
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

        // Chaos embers swirling
        particles.slice(0, 140).forEach((p) => {
          const ang = p.orbitOffset + elapsed * 0.002;
          const rad = 60 + ((elapsed * 0.14 * p.speed * 0.15) % (maxR * 0.9));
          ctx.fillStyle = p.tone > 0.4 ? '#fb7185' : '#e11d48';
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, p.size * 1.1, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      } else if (hero.id === 'hulk') {
        // Seismic Hulk Smash: Gamma fracture network + flying debris + emerald shockwave
        if (elapsed >= 1140) {
          const bt = (elapsed - 1140) / (durationMs - 1140);
          if (bt < 0.2) {
            ctx.fillStyle = `rgba(134, 239, 172, ${(0.2 - bt) * 2.5})`;
            ctx.fillRect(0, 0, w, h);
          }
          drawAdditiveRing(cx, cy, bt * maxR * 1.15, '#22c55e', 24 * (1 - bt), 1 - bt);
          drawAdditiveRing(cx, cy, Math.max(0, bt - 0.1) * maxR, '#86efac', 10, 0.9 - bt);

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = '#4ade80';
          ctx.shadowColor = '#22c55e';
          ctx.shadowBlur = 24;
          fractures.forEach((f) => {
            const reach = Math.min(1, bt * 2.4) * maxR * 0.92;
            ctx.lineWidth = 5 * (1 - bt * 0.5);
            ctx.globalAlpha = Math.max(0, 1 - bt * 0.65);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            let bx = cx;
            let by = cy;
            f.offsets.forEach((off, segIdx) => {
              const dist = ((segIdx + 1) / f.offsets.length) * reach;
              const px = cx + Math.cos(f.angle) * dist - Math.sin(f.angle) * off;
              const py = cy + Math.sin(f.angle) * dist + Math.cos(f.angle) * off;
              ctx.lineTo(px, py);
              if (segIdx === f.branchAt) {
                bx = px;
                by = py;
              }
            });
            ctx.stroke();

            // Sub-crack branch
            ctx.lineWidth = 2.5 * (1 - bt * 0.5);
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(
              bx + Math.cos(f.angle + f.branchDir) * reach * 0.35,
              by + Math.sin(f.angle + f.branchDir) * reach * 0.35
            );
            ctx.stroke();
          });

          // Flying gamma debris particles
          particles.slice(0, 120).forEach((p) => {
            const d = bt * p.speed * 48;
            ctx.fillStyle = p.tone > 0.5 ? '#bbf7d0' : '#22c55e';
            ctx.globalAlpha = Math.max(0, 1 - bt);
            ctx.fillRect(cx + Math.cos(p.angle) * d, cy + Math.sin(p.angle) * d, p.size * 2, p.size * 2);
          });
          ctx.restore();
        }
      } else if (hero.id === 'black-widow') {
        // Widow's Bite electric arcs + particle sparks
        const zaps = [320, 520, 720, 1150];
        zaps.forEach((zt, idx) => {
          if (elapsed >= zt && elapsed < zt + 480) {
            const lt = (elapsed - zt) / 480;
            drawRealisticLightning(
              idx % 2 === 0 ? 0 : w,
              cy + (idx - 1.5) * 95,
              cx,
              cy,
              90,
              idx === 3 ? '#38bdf8' : '#ef4444',
              idx === 3 ? 4.2 : 2.6
            );
            drawAdditiveRing(cx, cy, lt * (idx === 3 ? maxR * 0.78 : 220), '#38bdf8', 5, 1 - lt);
          }
        });
      } else if (hero.id === 'ant-man') {
        // Quantum tunnel shrink rings -> Giant-Man expansion shockwave + Pym particle scatter
        if (elapsed < 1280) {
          const st = elapsed / 1280;
          for (let r = 0; r < 7; r++) {
            const rad = ((1 - st + r * 0.14) % 1) * maxR * 0.95;
            drawAdditiveRing(cx, cy, rad, r % 2 === 0 ? '#f43f5e' : '#38bdf8', 4, 0.75);
          }
        } else {
          const gt = (elapsed - 1280) / (durationMs - 1280);
          drawAdditiveRing(cx, cy, gt * maxR * 1.25, '#f43f5e', 20 * (1 - gt), 1 - gt);
          drawAdditiveRing(cx, cy, Math.max(0, gt - 0.12) * maxR, '#fda4af', 9, 0.9 - gt);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          particles.slice(0, 130).forEach((p) => {
            const d = gt * p.speed * 50;
            ctx.fillStyle = p.tone > 0.5 ? '#fda4af' : '#38bdf8';
            ctx.globalAlpha = Math.max(0, 1 - gt);
            ctx.beginPath();
            ctx.arc(cx + Math.cos(p.angle) * d, cy + Math.sin(p.angle) * d, p.size, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.restore();
        }
      } else if (hero.id === 'captain-marvel') {
        // Binary Photon Supernova: warp-speed cosmic streaks + golden-blue starburst flare
        const charge = Math.min(1, elapsed / 1200);
        const blast = elapsed >= 1200 ? (elapsed - 1200) / (durationMs - 1200) : 0;

        if (elapsed >= 1200 && blast < 0.25) {
          ctx.fillStyle = `rgba(254, 249, 195, ${(0.25 - blast) * 2.5})`;
          ctx.fillRect(0, 0, w, h);
        }

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        particles.forEach((p, idx) => {
          const d1 = elapsed < 1200 ? charge * p.speed * 10 : blast * p.speed * 55;
          const d2 = d1 + p.sparkLen * (elapsed < 1200 ? 1 : 2.5);
          ctx.strokeStyle = idx % 2 === 0 ? '#eab308' : '#38bdf8';
          ctx.lineWidth = idx % 4 === 0 ? 3.2 : 1.6;
          ctx.globalAlpha = elapsed < 1200 ? charge * 0.7 : Math.max(0, 1 - blast * 0.9);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(p.angle) * d1, cy + Math.sin(p.angle) * d1);
          ctx.lineTo(cx + Math.cos(p.angle) * d2, cy + Math.sin(p.angle) * d2);
          ctx.stroke();
        });
        ctx.restore();
        if (elapsed >= 1200) {
          drawAdditiveRing(cx, cy, blast * maxR, '#fef08a', 14 * (1 - blast), 1 - blast);
        }
      } else if (hero.id === 'star-lord') {
        // Dual Quad Blaster plasma bolts + neon ember sparks
        const shots = [1050, 1260, 1480];
        shots.forEach((st, idx) => {
          if (elapsed >= st && elapsed < st + 540) {
            const lt = (elapsed - st) / 540;
            const ox = idx % 2 === 0 ? w * 0.14 : w * 0.86;
            const oy = h * 0.84;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = idx % 2 === 0 ? '#d946ef' : '#eab308';
            ctx.lineWidth = 8 * (1 - lt);
            ctx.shadowColor = '#d946ef';
            ctx.shadowBlur = 28;
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.lineTo(
              ox + (cx - ox) * Math.min(1, lt * 2.4),
              oy + (cy - oy) * Math.min(1, lt * 2.4)
            );
            ctx.stroke();
            ctx.restore();
            drawAdditiveRing(cx, cy, lt * 290, '#f0abfc', 5, 1 - lt);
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

  // Hero-specific movie-grade HUD / SVG overlays layered over their real photo
  const renderMovieOverlay = () => {
    switch (hero.id) {
      case 'iron-man':
        return (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            {/* Full-Screen Translucent Cyan J.A.R.V.I.S. Helmet HUD */}
            <div
              className="absolute inset-4 sm:inset-8 rounded-3xl border border-sky-400/35 pointer-events-none"
              style={{ boxShadow: 'inset 0 0 80px rgba(56, 189, 248, 0.18)' }}
            />

            {/* Counter-Rotating Circular Telemetry Rings */}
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

            {/* Snapping Target Reticle */}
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

            {/* Left Scrolling Diagnostics */}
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

            {/* Right Audio Waveform Equalizer Bars */}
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

      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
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

      {/* Real Hero Portrait Dramatic Atmospheric Backdrop */}
      <motion.div
        initial={{ scale: 1.04, opacity: 0.15, filter: 'brightness(0.45) contrast(1.15)' }}
        animate={{
          scale: climaxActive ? 1.18 : 1.1,
          opacity: climaxActive ? 0.58 : 0.35,
          filter: climaxActive
            ? 'brightness(0.72) contrast(1.25) saturate(1.25)'
            : 'brightness(0.42) contrast(1.15)',
        }}
        transition={{ duration: 2.2, ease: 'easeOut' }}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <HeroPortrait
          hero={hero}
          className="w-full h-full max-w-2xl mx-auto object-cover object-top"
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
