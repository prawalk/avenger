import React, { useEffect, useRef, useState } from 'react';
import { useHiDpiCanvas } from './useHiDpiCanvas';
import { soundEngine } from '../../utils/soundEngine';

const THOR_CANDIDATES = [
  { id: 'thor', name: 'THOR', liftable: true, budge: false, note: 'WORTHY — FULL STORMBREAKER / MJOLNIR COMMAND' },
  { id: 'cap', name: 'STEVE ROGERS', liftable: true, budge: true, note: 'WORTHY — SOKOVIA BUDGE TO ENDGAME SUMMON' },
  { id: 'vision', name: 'VISION', liftable: true, budge: false, note: 'WORTHY — PURE MIND STONE SYNTHESIZED SOUL' },
  { id: 'tony', name: 'TONY STARK', liftable: false, budge: false, note: 'UNWORTHY — ZERO DISPLACEMENT EVEN WITH GAUNTLET' },
  { id: 'bruce', name: 'HULK', liftable: false, budge: false, note: 'UNWORTHY — HELICARRIER DECK BUCKLING UNDER WEIGHT' },
  { id: 'peter', name: 'SPIDER-MAN', liftable: false, budge: true, note: 'HEART OF HERO — SLIGHT VIBRATION, INSUFFICIENT ANCHOR' },
];

export function ThorMjolnirLightningLab() {
  const [candidate, setCandidate] = useState(THOR_CANDIDATES[0]);
  const [statusText, setStatusText] = useState(THOR_CANDIDATES[0].note);
  const candidateRef = useRef(candidate);
  useEffect(() => {
    candidateRef.current = candidate;
  }, [candidate]);

  const stateRef = useRef({
    dragging: false,
    grabOffsetX: 0,
    grabOffsetY: 0,
    hammerX: 0,
    hammerY: 0,
    velX: 0,
    velY: 0,
    lifted: false,
    bolts: [],
    sparks: [],
    flash: 0,
  });

  const drawLightning = (ctx, x1, y1, x2, y2, depth, alpha, color) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 14;
    ctx.lineWidth = depth > 1 ? 2.4 : 1.1;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    const segments = 9;
    let cx = x1;
    let cy = y1;
    for (let i = 1; i <= segments; i += 1) {
      const t = i / segments;
      const nx = x1 + (x2 - x1) * t + (i < segments ? (Math.random() - 0.5) * 34 : 0);
      const ny = y1 + (y2 - y1) * t + (i < segments ? (Math.random() - 0.5) * 18 : 0);
      ctx.lineTo(nx, ny);
      if (depth > 0 && Math.random() < 0.35 && i < segments - 1) {
        drawLightning(
          ctx,
          cx,
          cy,
          nx + (Math.random() - 0.5) * 80,
          ny + 45 + Math.random() * 55,
          depth - 1,
          alpha * 0.7,
          '#7dd3fc'
        );
      }
      cx = nx;
      cy = ny;
    }
    ctx.stroke();
    ctx.restore();
  };

  const canvasRef = useHiDpiCanvas((ctx, width, height, now) => {
    const s = stateRef.current;
    const baseX = width * 0.5;
    const baseY = height * 0.76;
    if (s.hammerX === 0 && s.hammerY === 0) {
      s.hammerX = baseX;
      s.hammerY = baseY;
    }

    if (!s.dragging) {
      s.velX += (baseX - s.hammerX) * 0.14;
      s.velY += (baseY - s.hammerY) * 0.14;
      s.velX *= 0.76;
      s.velY *= 0.76;
      s.hammerX += s.velX;
      s.hammerY += s.velY;
      if (Math.hypot(s.hammerX - baseX, s.hammerY - baseY) < 2) {
        s.lifted = false;
      }
    }

    // Background storm & Bifrost pedestal
    ctx.fillStyle = '#04060a';
    ctx.fillRect(0, 0, width, height);

    const stormGrad = ctx.createRadialGradient(baseX, height * 0.25, 10, baseX, height * 0.55, width * 0.65);
    stormGrad.addColorStop(0, `rgba(14, 165, 233, ${0.14 + s.flash * 0.4})`);
    stormGrad.addColorStop(1, 'rgba(4, 6, 10, 0)');
    ctx.fillStyle = stormGrad;
    ctx.fillRect(0, 0, width, height);
    s.flash *= 0.88;

    // Stone pedestal
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(baseX, baseY + 26, 95, 18, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Active lightning bolts
    for (let i = s.bolts.length - 1; i >= 0; i -= 1) {
      const b = s.bolts[i];
      b.life -= 0.06;
      if (b.life <= 0) {
        s.bolts.splice(i, 1);
      } else {
        drawLightning(ctx, b.x1, b.y1, b.x2, b.y2, 1, b.life, '#e0f2fe');
      }
    }

    // Sparks
    for (let i = s.sparks.length - 1; i >= 0; i -= 1) {
      const sp = s.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.12;
      sp.life -= 0.03;
      if (sp.life <= 0) {
        s.sparks.splice(i, 1);
      } else {
        ctx.fillStyle = `rgba(56, 189, 248, ${sp.life})`;
        ctx.fillRect(sp.x, sp.y, 2.5, 2.5);
      }
    }

    // Mjolnir render
    const hx = s.hammerX;
    const hy = s.hammerY;
    const wobble = s.dragging && !candidateRef.current.liftable ? Math.sin(now * 0.08) * 3 : 0;

    ctx.save();
    ctx.translate(hx + wobble, hy);
    if (s.lifted || (s.dragging && candidateRef.current.liftable)) {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 24;
    }

    // Leather grip & pommel
    ctx.fillStyle = '#4b3322';
    ctx.fillRect(-5, 8, 10, 46);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-5, 8, 10, 46);

    // Uru Hammerhead
    const headGrad = ctx.createLinearGradient(-34, -22, 34, 14);
    headGrad.addColorStop(0, '#94a3b8');
    headGrad.addColorStop(0.5, '#cbd5e1');
    headGrad.addColorStop(1, '#475569');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.roundRect(-34, -22, 68, 34, 4);
    ctx.fill();
    ctx.strokeStyle = s.lifted ? '#7dd3fc' : 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Triquetra engraving
    ctx.strokeStyle = s.lifted ? '#38bdf8' : 'rgba(15,23,42,0.75)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -5, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '10px monospace';
    ctx.fillText('DRAG MJOLNIR UPWARD TO TEST WORTHINESS // CLICK SKY TO CHANNEL LIGHTNING', 14, 22);
  }, []);

  const spawnBolt = (tx, ty) => {
    const s = stateRef.current;
    s.bolts.push({ x1: tx + (Math.random() - 0.5) * 90, y1: 0, x2: tx, y2: ty, life: 1 });
    s.flash = 1;
    for (let i = 0; i < 18; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 4;
      s.sparks.push({ x: tx, y: ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1 });
    }
    soundEngine.playHeroSignature({ id: 'thor' });
  };

  const handlePointerDown = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const s = stateRef.current;

    if (Math.hypot(x - s.hammerX, y - s.hammerY) < 62) {
      s.dragging = true;
      s.grabOffsetX = x - s.hammerX;
      s.grabOffsetY = y - s.hammerY;
      e.currentTarget.setPointerCapture(e.pointerId);
      if (!candidate.liftable) {
        soundEngine.playClang(0.65);
        setStatusText(`${candidate.name}: ${candidate.note}`);
      } else {
        soundEngine.playHeroSignature({ id: 'thor' });
        s.lifted = true;
        setStatusText(`${candidate.name}: ENCHANTMENT ACCEPTED — MJOLNIR RISING`);
      }
    } else {
      spawnBolt(x, y);
    }
  };

  const handlePointerMove = (e) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const baseX = rect.width * 0.5;
    const baseY = rect.height * 0.76;

    if (candidate.liftable) {
      s.hammerX = Math.max(50, Math.min(rect.width - 50, x - s.grabOffsetX));
      s.hammerY = Math.max(55, Math.min(rect.height - 45, y - s.grabOffsetY));
      if (Math.random() < 0.25) {
        s.bolts.push({ x1: s.hammerX, y1: 0, x2: s.hammerX, y2: s.hammerY - 12, life: 0.75 });
      }
    } else {
      const pullX = (x - baseX) * (candidate.budge ? 0.08 : 0.015);
      const pullY = (y - baseY) * (candidate.budge ? 0.06 : 0.01);
      s.hammerX = baseX + Math.max(-14, Math.min(14, pullX));
      s.hammerY = baseY + Math.max(-8, Math.min(4, pullY));
    }
  };

  const handlePointerUp = () => {
    stateRef.current.dragging = false;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {THOR_CANDIDATES.map((c) => {
          const active = c.id === candidate.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCandidate(c);
                setStatusText(`${c.name} SELECTED — DRAG MJOLNIR TO TEST`);
              }}
              className={`px-3 py-1.5 text-[11px] font-mono tracking-[0.18em] border transition-colors ${
                active
                  ? 'bg-sky-500/15 border-sky-400 text-white'
                  : 'bg-black/60 border-white/10 text-neutral-400 hover:text-white'
              }`}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      <div className="relative h-72 w-full border border-white/10 bg-[#04060a] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        />
      </div>

      <div className="flex items-center justify-between text-[11px] font-mono tracking-[0.16em] text-sky-300 border border-white/10 bg-white/[0.02] px-4 py-2.5">
        <span>{statusText}</span>
        <span className="text-neutral-400">ODIN ENCHANTMENT // LIVE PHYSICS</span>
      </div>
    </div>
  );
}

const STRANGE_DIMENSIONS = [
  { id: 'ny', name: 'NEW YORK SANCTUM', img: '/images/gallery/doctor-strange/1.jpg', tint: 'rgba(245,158,11,0.22)' },
  { id: 'kamar', name: 'KAMAR-TAJ COURTYARD', img: '/images/gallery/doctor-strange/2.jpg', tint: 'rgba(251,146,60,0.22)' },
  { id: 'titan', name: 'TITAN RUINS', img: '/images/gallery/doctor-strange/3.jpg', tint: 'rgba(234,88,12,0.22)' },
  { id: 'mirror', name: 'MIRROR DIMENSION', img: '/images/gallery/doctor-strange/4.jpg', tint: 'rgba(56,189,248,0.2)' },
];

export function DoctorStrangePortalCanvas() {
  const [dimension, setDimension] = useState(STRANGE_DIMENSIONS[0]);
  const [timeScrub, setTimeScrub] = useState(35);
  const [portalOpenPct, setPortalOpenPct] = useState(25);
  const dimImageRef = useRef(null);

  useEffect(() => {
    const img = new Image();
    img.src = dimension.img;
    img.onload = () => {
      dimImageRef.current = img;
    };
  }, [dimension.img]);

  const portalRef = useRef({
    drawing: false,
    sparks: [],
    radius: 36,
    lastAngle: null,
    timeAngle: 0.35,
  });
  useEffect(() => {
    portalRef.current.timeAngle = (timeScrub / 100) * Math.PI * 2;
  }, [timeScrub]);

  useEffect(() => {
    const id = setInterval(() => {
      setPortalOpenPct(Math.round((portalRef.current.radius / 118) * 100));
    }, 120);
    return () => clearInterval(id);
  }, []);

  const canvasRef = useHiDpiCanvas((ctx, width, height, now) => {
    const p = portalRef.current;
    const cx = width * 0.5;
    const cy = height * 0.5;

    ctx.fillStyle = '#050404';
    ctx.fillRect(0, 0, width, height);

    if (!p.drawing) {
      p.radius = Math.max(34, p.radius - 0.12);
    }

    // Destination portal interior clipped cleanly inside circular portal
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, p.radius, 0, Math.PI * 2);
    ctx.clip();
    if (dimImageRef.current) {
      const img = dimImageRef.current;
      const scale = Math.max(width / img.width, height / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(0, 0, width, height);
    } else {
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, p.radius);
      g.addColorStop(0, '#f59e0b');
      g.addColorStop(1, '#111');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();

    // Orbiting sparks around ring
    const ringCount = 26;
    for (let i = 0; i < ringCount; i += 1) {
      const a = (i / ringCount) * Math.PI * 2 + now * 0.004;
      const r = p.radius + Math.sin(now * 0.01 + i) * 3;
      const sx = cx + Math.cos(a) * r;
      const sy = cy + Math.sin(a) * r;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fire trail sparks
    for (let i = p.sparks.length - 1; i >= 0; i -= 1) {
      const sp = p.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.05;
      sp.life -= 0.028;
      if (sp.life <= 0) {
        p.sparks.splice(i, 1);
      } else {
        ctx.fillStyle = `rgba(245, 158, 11, ${sp.life})`;
        ctx.fillRect(sp.x, sp.y, 2.4, 2.4);
      }
    }

    // Outer sling ring halo
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(cx, cy, p.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Eye of Agamotto Time Stone rune ring driven by scrub slider
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(p.timeAngle);
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-p.radius * 0.72, -p.radius * 0.72, p.radius * 1.44, p.radius * 1.44);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-p.radius * 0.72, -p.radius * 0.72, p.radius * 1.44, p.radius * 1.44);
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText('TRACE A CIRCLE AROUND CENTER TO TEAR OPEN SLING RING PORTAL', 14, 22);
  }, []);

  const handleMove = (e) => {
    const p = portalRef.current;
    if (!p.drawing) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width * 0.5;
    const cy = rect.height * 0.5;
    const angle = Math.atan2(y - cy, x - cx);

    if (p.lastAngle !== null) {
      let delta = angle - p.lastAngle;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      if (Math.abs(delta) > 0.04) {
        p.radius = Math.min(118, p.radius + 2.1);
        for (let i = 0; i < 4; i += 1) {
          const tangent = angle + Math.PI * 0.5;
          p.sparks.push({
            x: cx + Math.cos(angle) * p.radius,
            y: cy + Math.sin(angle) * p.radius,
            vx: Math.cos(tangent) * (1.8 + Math.random() * 2.5),
            vy: Math.sin(tangent) * (1.8 + Math.random() * 2.5),
            life: 1,
          });
        }
      }
    }
    p.lastAngle = angle;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {STRANGE_DIMENSIONS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setDimension(d);
            }}
            className={`px-3 py-1.5 text-[11px] font-mono tracking-[0.16em] border ${
              d.id === dimension.id
                ? 'bg-amber-500/15 border-amber-400 text-white'
                : 'bg-black/60 border-white/10 text-neutral-400 hover:text-white'
            }`}
          >
            {d.name}
          </button>
        ))}
      </div>

      <div className="relative h-72 w-full border border-white/10 bg-[#050404] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            portalRef.current.drawing = true;
            portalRef.current.lastAngle = null;
            e.currentTarget.setPointerCapture(e.pointerId);
            soundEngine.playHeroSignature({ id: 'doctor-strange' });
          }}
          onPointerMove={handleMove}
          onPointerUp={() => {
            portalRef.current.drawing = false;
            portalRef.current.lastAngle = null;
          }}
          onPointerCancel={() => {
            portalRef.current.drawing = false;
          }}
          className="w-full h-full cursor-crosshair touch-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border border-white/10 bg-white/[0.02] px-4 py-2.5 text-[11px] font-mono">
        <div className="flex items-center gap-3 flex-1 min-w-[200px]">
          <span className="text-emerald-400 tracking-[0.16em]">TIME STONE SCRUB</span>
          <input
            type="range"
            min={0}
            max={100}
            value={timeScrub}
            onChange={(e) => setTimeScrub(Number(e.target.value))}
            className="flex-1 accent-emerald-400"
          />
          <span className="text-neutral-300 w-10 text-right">{timeScrub}%</span>
        </div>
        <span className="text-amber-300 tracking-[0.16em]">APERTURE: {portalOpenPct}%</span>
      </div>
    </div>
  );
}

export function ScarletWitchWarpCanvas() {
  const [eraMorph, setEraMorph] = useState(82);
  const pointerRef = useRef({ x: -1000, y: -1000, active: false, morph: 82 });
  useEffect(() => {
    pointerRef.current.morph = eraMorph;
  }, [eraMorph]);

  const canvasRef = useHiDpiCanvas((ctx, width, height, now) => {
    const p = pointerRef.current;
    const chaos = p.morph / 100;

    ctx.fillStyle = chaos < 0.3 ? '#0c0c0c' : '#080306';
    ctx.fillRect(0, 0, width, height);

    const cols = 16;
    const rows = 9;
    const cellW = width / cols;
    const cellH = height / rows;

    const getPoint = (c, r) => {
      let x = c * cellW;
      let y = r * cellH;
      if (p.active) {
        const dx = x - p.x;
        const dy = y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140) {
          const pull = (1 - dist / 140) * (24 + chaos * 24);
          x += (dx / (dist || 1)) * pull * Math.sin(now * 0.008);
          y += (dy / (dist || 1)) * pull * Math.cos(now * 0.008);
        }
      }
      if (chaos > 0.45) {
        x += Math.sin(now * 0.004 + r * 0.8) * chaos * 7;
        y += Math.cos(now * 0.004 + c * 0.7) * chaos * 7;
      }
      return [x, y];
    };

    const drawGridPass = (offsetX, stroke) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      for (let r = 0; r <= rows; r += 1) {
        ctx.beginPath();
        for (let c = 0; c <= cols; c += 1) {
          const [px, py] = getPoint(c, r);
          if (c === 0) ctx.moveTo(px + offsetX, py);
          else ctx.lineTo(px + offsetX, py);
        }
        ctx.stroke();
      }
      for (let c = 0; c <= cols; c += 1) {
        ctx.beginPath();
        for (let r = 0; r <= rows; r += 1) {
          const [px, py] = getPoint(c, r);
          if (r === 0) ctx.moveTo(px + offsetX, py);
          else ctx.lineTo(px + offsetX, py);
        }
        ctx.stroke();
      }
    };

    if (chaos > 0.35) {
      drawGridPass(-chaos * 4, 'rgba(225, 29, 72, 0.42)');
      drawGridPass(chaos * 4, 'rgba(56, 189, 248, 0.25)');
    }
    drawGridPass(0, chaos < 0.3 ? 'rgba(212,212,216,0.35)' : 'rgba(244,63,94,0.65)');

    if (p.active) {
      const grad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 110);
      grad.addColorStop(0, `rgba(225, 29, 72, ${0.45 + chaos * 0.3})`);
      grad.addColorStop(1, 'rgba(225, 29, 72, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 110, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '10px monospace';
    const label =
      chaos < 0.25
        ? '1950s BLACK & WHITE SITCOM REALITY'
        : chaos < 0.6
          ? '1990s WANDAVISION HEX SHIFT'
          : 'FULL SCARLET WITCH CHAOS REALITY WARP';
    ctx.fillText(`MOVE / DRAG TO BEND REALITY GRID // ${label}`, 14, 22);
  }, []);

  return (
    <div className="space-y-4">
      <div className="relative h-72 w-full border border-white/10 bg-[#080306] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            pointerRef.current.x = e.clientX - rect.left;
            pointerRef.current.y = e.clientY - rect.top;
            pointerRef.current.active = true;
          }}
          onPointerDown={() => soundEngine.playHeroSignature({ id: 'scarlet-witch' })}
          onPointerLeave={() => {
            pointerRef.current.active = false;
          }}
          className="w-full h-full cursor-crosshair touch-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4 border border-white/10 bg-white/[0.02] px-4 py-2.5 text-[11px] font-mono">
        <span className="text-rose-400 tracking-[0.16em]">HEX REALITY MORPH</span>
        <input
          type="range"
          min={0}
          max={100}
          value={eraMorph}
          onChange={(e) => setEraMorph(Number(e.target.value))}
          className="flex-1 accent-rose-500"
        />
        <span className="text-neutral-300 tracking-[0.16em]">{eraMorph}% CHAOS</span>
      </div>
    </div>
  );
}

export function ShangChiRingsSandbox() {
  const [stance, setStance] = useState('ORBIT SHIELD');
  const stanceRef = useRef(stance);
  useEffect(() => {
    stanceRef.current = stance;
  }, [stance]);

  const stateRef = useRef({
    targetX: 280,
    targetY: 140,
    waves: [],
    rings: Array.from({ length: 10 }, (_, idx) => ({
      x: 200 + idx * 14,
      y: 140,
      vx: 0,
      vy: 0,
    })),
  });

  const canvasRef = useHiDpiCanvas((ctx, width, height, now) => {
    const s = stateRef.current;
    ctx.fillStyle = '#060504';
    ctx.fillRect(0, 0, width, height);

    s.rings.forEach((ring, i) => {
      let goalX = s.targetX;
      let goalY = s.targetY;
      if (stanceRef.current === 'ORBIT SHIELD') {
        const ang = now * 0.004 + (i / 10) * Math.PI * 2;
        goalX = s.targetX + Math.cos(ang) * 58;
        goalY = s.targetY + Math.sin(ang) * 58;
      } else if (stanceRef.current === 'WHIP LASH') {
        const prev = i === 0 ? { x: s.targetX, y: s.targetY } : s.rings[i - 1];
        goalX = prev.x;
        goalY = prev.y;
      } else {
        const ang = now * 0.005 + i * 0.65;
        const rad = 14 + i * 8;
        goalX = s.targetX + Math.cos(ang) * rad;
        goalY = s.targetY + Math.sin(ang) * rad;
      }

      ring.vx = (ring.vx + (goalX - ring.x) * 0.2) * 0.72;
      ring.vy = (ring.vy + (goalY - ring.y) * 0.2) * 0.72;
      ring.x += ring.vx;
      ring.y += ring.vy;

      ctx.save();
      ctx.strokeStyle = '#f59e0b';
      ctx.shadowColor = '#d97706';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    for (let i = s.waves.length - 1; i >= 0; i -= 1) {
      const w = s.waves[i];
      w.r += 7;
      w.alpha -= 0.035;
      if (w.alpha <= 0) {
        s.waves.splice(i, 1);
      } else {
        ctx.strokeStyle = `rgba(251, 191, 36, ${w.alpha})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText('MOVE CURSOR TO COMMAND ALL 10 RINGS // CLICK TO DETONATE SHOCKWAVE', 14, 22);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {['ORBIT SHIELD', 'WHIP LASH', 'DRAGON SPIRAL'].map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setStance(mode);
            }}
            className={`px-3 py-1.5 text-[11px] font-mono tracking-[0.18em] border ${
              stance === mode
                ? 'bg-amber-500/15 border-amber-400 text-white'
                : 'bg-black/60 border-white/10 text-neutral-400 hover:text-white'
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      <div className="relative h-72 w-full border border-white/10 bg-[#060504] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            stateRef.current.targetX = e.clientX - rect.left;
            stateRef.current.targetY = e.clientY - rect.top;
          }}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            stateRef.current.waves.push({
              x: e.clientX - rect.left,
              y: e.clientY - rect.top,
              r: 12,
              alpha: 1,
            });
            soundEngine.playClang(1.1);
          }}
          className="w-full h-full cursor-crosshair touch-none"
        />
      </div>
    </div>
  );
}

export function CaptainMarvelBinaryReactor() {
  const [energy, setEnergy] = useState(20);
  const [holding, setHolding] = useState(false);

  const simRef = useRef({
    holding: false,
    charge: 20,
    flash: 0,
    bolts: [],
  });
  useEffect(() => {
    simRef.current.holding = holding;
  }, [holding]);

  useEffect(() => {
    const id = setInterval(() => {
      setEnergy(Math.round(simRef.current.charge));
    }, 100);
    return () => clearInterval(id);
  }, []);

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const s = simRef.current;
    const cx = width * 0.5;
    const cy = height * 0.5;

    ctx.fillStyle = '#04060c';
    ctx.fillRect(0, 0, width, height);

    if (Math.random() < 0.14) {
      const fromLeft = Math.random() < 0.5;
      s.bolts.push({
        x: fromLeft ? -10 : width + 10,
        y: Math.random() * height,
        vx: fromLeft ? 4.2 : -4.2,
        vy: (cy - Math.random() * height) * 0.014,
      });
    }

    for (let i = s.bolts.length - 1; i >= 0; i -= 1) {
      const b = s.bolts[i];
      if (s.holding) {
        const dx = cx - b.x;
        const dy = cy - b.y;
        b.vx += dx * 0.018;
        b.vy += dy * 0.018;
      }
      b.x += b.vx;
      b.y += b.vy;

      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x - b.vx * 3, b.y - b.vy * 3);
      ctx.stroke();

      if (Math.hypot(b.x - cx, b.y - cy) < 38) {
        s.bolts.splice(i, 1);
        if (s.holding) {
          s.charge = Math.min(100, s.charge + 5);
        }
      } else if (b.x < -30 || b.x > width + 30) {
        s.bolts.splice(i, 1);
      }
    }

    const coreRadius = 26 + (s.charge / 100) * 32;
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, coreRadius * 2.5);
    glow.addColorStop(0, '#fef08a');
    glow.addColorStop(0.45, 'rgba(234, 179, 8, 0.7)');
    glow.addColorStop(1, 'rgba(234, 179, 8, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, coreRadius * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(cx, cy, coreRadius * 0.45, 0, Math.PI * 2);
    ctx.fill();

    if (s.flash > 0.02) {
      ctx.fillStyle = `rgba(254, 240, 138, ${s.flash})`;
      ctx.fillRect(0, 0, width, height);
      s.flash *= 0.85;
    }

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText('HOLD TO ABSORB KREE PHOTON BOLTS // RELEASE AT 100% FOR BINARY SUPERNOVA', 14, 22);
  }, []);

  const triggerSupernova = () => {
    const s = simRef.current;
    s.flash = 0.95;
    s.bolts = [];
    s.charge = 15;
    soundEngine.playGlassShatter();
  };

  return (
    <div className="space-y-4">
      <div className="relative h-72 w-full border border-white/10 bg-[#04060c] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={() => {
            setHolding(true);
            soundEngine.playServo();
          }}
          onPointerUp={() => {
            setHolding(false);
            if (simRef.current.charge >= 90) {
              triggerSupernova();
            }
          }}
          onPointerLeave={() => setHolding(false)}
          className="w-full h-full cursor-pointer touch-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border border-white/10 bg-white/[0.02] px-4 py-2.5 text-[11px] font-mono">
        <div className="flex items-center gap-3 flex-1 min-w-[180px]">
          <span className="text-yellow-300 tracking-[0.16em]">PHOTON CHARGE: {energy}%</span>
          <div className="flex-1 h-1.5 bg-white/10 overflow-hidden">
            <div className="h-full bg-yellow-400 transition-all" style={{ width: `${energy}%` }} />
          </div>
        </div>
        <button
          type="button"
          onClick={triggerSupernova}
          className="px-3.5 py-1.5 border border-yellow-400/60 bg-yellow-500/15 text-yellow-200 tracking-[0.18em] hover:bg-yellow-500/25"
        >
          IGNITE BINARY
        </button>
      </div>
    </div>
  );
}

const AWESOME_MIX = [
  { title: 'COME AND GET YOUR LOVE', artist: 'REDBONE // MORAG VAULT', bpm: 108 },
  { title: 'HOOKED ON A FEELING', artist: 'BLUE SWEDE // KYLN ESCAPE', bpm: 118 },
  { title: 'THE CHAIN', artist: 'FLEETWOOD MAC // EGO CORE', bpm: 151 },
];

export function StarLordWalkmanAndGuns() {
  const [deckMode, setDeckMode] = useState('PLAY');
  const [trackIndex, setTrackIndex] = useState(0);
  const [gunMode, setGunMode] = useState('PLASMA');
  const [score, setScore] = useState(0);

  const deckRef = useRef({
    playing: true,
    reelAngle: 0,
    gunMode: 'PLASMA',
    targets: [
      { x: 90, y: 70, vx: 1.5, vy: 1.1 },
      { x: 240, y: 120, vx: -1.8, vy: 1.3 },
      { x: 360, y: 80, vx: 1.2, vy: -1.4 },
    ],
    shots: [],
  });
  useEffect(() => {
    deckRef.current.playing = deckMode === 'PLAY';
    deckRef.current.gunMode = gunMode;
  }, [deckMode, gunMode]);

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const d = deckRef.current;
    ctx.fillStyle = '#07040a';
    ctx.fillRect(0, 0, width, height);

    if (d.playing) {
      d.reelAngle += 0.06;
    }

    // Mini Walkman reel widget top-right
    ctx.strokeStyle = 'rgba(217, 70, 239, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(width - 135, 12, 122, 46);
    [width - 102, width - 46].forEach((rx) => {
      ctx.beginPath();
      ctx.arc(rx, 35, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rx, 35);
      ctx.lineTo(rx + Math.cos(d.reelAngle) * 10, 35 + Math.sin(d.reelAngle) * 10);
      ctx.stroke();
    });

    // Moving alien drone targets
    d.targets.forEach((t) => {
      t.x += t.vx;
      t.y += t.vy;
      if (t.x < 30 || t.x > width - 30) t.vx *= -1;
      if (t.y < 40 || t.y > height - 24) t.vy *= -1;

      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(217, 70, 239, 0.25)';
      ctx.fill();
    });

    for (let i = d.shots.length - 1; i >= 0; i -= 1) {
      const sh = d.shots[i];
      sh.life -= 0.07;
      if (sh.life <= 0) {
        d.shots.splice(i, 1);
      } else {
        ctx.strokeStyle = sh.color;
        ctx.globalAlpha = sh.life;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(width * 0.5, height);
        ctx.lineTo(sh.x, sh.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText(`CLICK DRONES TO FIRE QUAD BLASTER // MODE: ${d.gunMode}`, 14, 22);
  }, []);

  const fireBlaster = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const d = deckRef.current;
    const color = gunMode === 'PLASMA' ? '#f472b6' : gunMode === 'CRYO' ? '#38bdf8' : '#fbbf24';
    d.shots.push({ x, y, life: 1, color });
    soundEngine.playGunshot();

    d.targets.forEach((t) => {
      if (Math.hypot(t.x - x, t.y - y) < 26) {
        setScore((prev) => prev + 1);
        t.x = 40 + Math.random() * (rect.width - 80);
        t.y = 50 + Math.random() * (rect.height - 80);
      }
    });
  };

  const track = AWESOME_MIX[trackIndex];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-black/70 px-4 py-2.5 text-[11px] font-mono">
        <div>
          <div className="text-fuchsia-300 tracking-[0.18em]">WALKMAN // {track.title}</div>
          <div className="text-neutral-500 text-[10px]">{track.artist}</div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['PLAY', 'PAUSE', 'REW', 'FF', 'EJECT'].map((btn) => (
            <button
              key={btn}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                if (btn === 'FF') setTrackIndex((i) => (i + 1) % AWESOME_MIX.length);
                else if (btn === 'REW') setTrackIndex((i) => (i - 1 + AWESOME_MIX.length) % AWESOME_MIX.length);
                else setDeckMode(btn);
              }}
              className={`px-2.5 py-1 border tracking-[0.14em] ${
                deckMode === btn
                  ? 'border-fuchsia-400 bg-fuchsia-500/15 text-white'
                  : 'border-white/10 text-neutral-400 hover:text-white'
              }`}
            >
              {btn}
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-64 w-full border border-white/10 bg-[#07040a] overflow-hidden">
        <canvas ref={canvasRef} onPointerDown={fireBlaster} className="w-full h-full cursor-crosshair touch-none" />
      </div>

      <div className="flex items-center justify-between text-[11px] font-mono border border-white/10 bg-white/[0.02] px-4 py-2">
        <div className="flex gap-2">
          {['PLASMA', 'CRYO', 'FIRE'].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setGunMode(g);
              }}
              className={`px-2.5 py-1 border tracking-[0.16em] ${
                gunMode === g ? 'border-fuchsia-400 bg-fuchsia-500/20 text-white' : 'border-white/10 text-neutral-400'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
        <span className="text-fuchsia-300 tracking-[0.18em]">DRONE HITS: {score}</span>
      </div>
    </div>
  );
}
