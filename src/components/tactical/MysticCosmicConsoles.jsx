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

    ctx.fillStyle = '#04060a';
    ctx.fillRect(0, 0, width, height);

    const stormGrad = ctx.createRadialGradient(baseX, height * 0.25, 10, baseX, height * 0.55, width * 0.65);
    stormGrad.addColorStop(0, `rgba(14, 165, 233, ${0.14 + s.flash * 0.4})`);
    stormGrad.addColorStop(1, 'rgba(4, 6, 10, 0)');
    ctx.fillStyle = stormGrad;
    ctx.fillRect(0, 0, width, height);
    s.flash *= 0.88;

    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(baseX, baseY + 26, 95, 18, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = s.bolts.length - 1; i >= 0; i -= 1) {
      const b = s.bolts[i];
      b.life -= 0.06;
      if (b.life <= 0) s.bolts.splice(i, 1);
      else drawLightning(ctx, b.x1, b.y1, b.x2, b.y2, 1, b.life, '#e0f2fe');
    }

    for (let i = s.sparks.length - 1; i >= 0; i -= 1) {
      const sp = s.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.12;
      sp.life -= 0.03;
      if (sp.life <= 0) s.sparks.splice(i, 1);
      else {
        ctx.fillStyle = `rgba(56, 189, 248, ${sp.life})`;
        ctx.fillRect(sp.x, sp.y, 2.5, 2.5);
      }
    }

    const hx = s.hammerX;
    const hy = s.hammerY;
    const wobble = s.dragging && !candidateRef.current.liftable ? Math.sin(now * 0.08) * 3 : 0;

    ctx.save();
    ctx.translate(hx + wobble, hy);
    if (s.lifted || (s.dragging && candidateRef.current.liftable)) {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 24;
    }

    ctx.fillStyle = '#4b3322';
    ctx.fillRect(-5, 8, 10, 46);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-5, 8, 10, 46);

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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {THOR_CANDIDATES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setCandidate(c);
              setStatusText(`${c.name} SELECTED — DRAG MJOLNIR TO TEST`);
            }}
            className={`px-3 py-1.5 text-[11px] font-mono-hud tracking-[0.18em] border transition-colors cursor-pointer ${
              c.id === candidate.id
                ? 'bg-sky-500/15 border-sky-400 text-white'
                : 'bg-black/60 border-white/10 text-neutral-400 hover:text-white'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="relative h-72 w-full border border-white/10 bg-[#04060a] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={() => { stateRef.current.dragging = false; }}
          onPointerCancel={() => { stateRef.current.dragging = false; }}
          className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        />
      </div>

      <div className="flex items-center justify-between text-[11px] font-mono-hud tracking-[0.16em] text-sky-300 border border-white/10 bg-white/[0.02] px-4 py-2.5">
        <span>{statusText}</span>
        <span className="text-neutral-400">ODIN ENCHANTMENT // LIVE PHYSICS</span>
      </div>
    </div>
  );
}

const STRANGE_DIMENSIONS = [
  { id: 'ny', name: 'NEW YORK SANCTUM', img: '/images/gallery/doctor-strange/1.jpg' },
  { id: 'kamar', name: 'KAMAR-TAJ COURTYARD', img: '/images/gallery/doctor-strange/2.jpg' },
  { id: 'titan', name: 'TITAN RUINS', img: '/images/gallery/doctor-strange/3.jpg' },
  { id: 'mirror', name: 'MIRROR DIMENSION', img: '/images/gallery/doctor-strange/4.jpg' },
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

    if (!p.drawing) p.radius = Math.max(34, p.radius - 0.12);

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

    for (let i = 0; i < 26; i += 1) {
      const a = (i / 26) * Math.PI * 2 + now * 0.004;
      const r = p.radius + Math.sin(now * 0.01 + i) * 3;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = p.sparks.length - 1; i >= 0; i -= 1) {
      const sp = p.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.05;
      sp.life -= 0.028;
      if (sp.life <= 0) p.sparks.splice(i, 1);
      else {
        ctx.fillStyle = `rgba(245, 158, 11, ${sp.life})`;
        ctx.fillRect(sp.x, sp.y, 2.4, 2.4);
      }
    }

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, p.radius, 0, Math.PI * 2);
    ctx.stroke();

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
            className={`px-3 py-1.5 text-[11px] font-mono-hud tracking-[0.16em] border cursor-pointer ${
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
          onPointerUp={() => { portalRef.current.drawing = false; portalRef.current.lastAngle = null; }}
          className="w-full h-full cursor-crosshair touch-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border border-white/10 bg-white/[0.02] px-4 py-2.5 text-[11px] font-mono-hud">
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

// SCARLET WITCH — INTERACTIVE SPRING-MASS PROBABILITY CLOTH MESH
export function ScarletWitchHexCloth() {
  const [hexMorph, setHexMorph] = useState(80);
  const clothRef = useRef({
    cols: 18,
    rows: 10,
    pts: [],
    px: -999,
    py: -999,
    vx: 0,
    vy: 0,
    morph: 80,
  });

  useEffect(() => {
    clothRef.current.morph = hexMorph;
  }, [hexMorph]);

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const cl = clothRef.current;
    const { cols, rows, morph } = cl;
    if (cl.pts.length !== cols * rows) {
      cl.pts = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const rx = (c / (cols - 1)) * (width - 40) + 20;
          const ry = (r / (rows - 1)) * (height - 40) + 20;
          cl.pts.push({ rx, ry, x: rx, y: ry, vx: 0, vy: 0 });
        }
      }
    }

    ctx.fillStyle = morph < 28 ? '#0a0a0c' : '#080306';
    ctx.fillRect(0, 0, width, height);

    // Update cloth spring physics & cursor push/tear
    cl.pts.forEach((pt) => {
      const dx = pt.x - cl.px;
      const dy = pt.y - cl.py;
      const dist = Math.hypot(dx, dy);
      if (dist < 72 && dist > 0.1) {
        const push = (1 - dist / 72) * (1.5 + morph * 0.04);
        pt.vx += (dx / dist) * push + cl.vx * 0.15;
        pt.vy += (dy / dist) * push + cl.vy * 0.15;
      }
      // Spring stitch back to equilibrium
      pt.vx = (pt.vx + (pt.rx - pt.x) * 0.09) * 0.84;
      pt.vy = (pt.vy + (pt.ry - pt.y) * 0.09) * 0.84;
      pt.x += pt.vx;
      pt.y += pt.vy;
    });

    // Draw crimson hex cloth lines
    ctx.strokeStyle = morph < 28 ? 'rgba(212,212,216,0.4)' : 'rgba(225, 29, 72, 0.72)';
    ctx.lineWidth = 1.25;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cur = cl.pts[r * cols + c];
        if (c < cols - 1) {
          const right = cl.pts[r * cols + (c + 1)];
          const stretch = Math.hypot(right.x - cur.x, right.y - cur.y);
          if (stretch < 78) {
            ctx.beginPath();
            ctx.moveTo(cur.x, cur.y);
            ctx.lineTo(right.x, right.y);
            ctx.stroke();
          }
        }
        if (r < rows - 1) {
          const down = cl.pts[(r + 1) * cols + c];
          const stretch = Math.hypot(down.x - cur.x, down.y - cur.y);
          if (stretch < 78) {
            ctx.beginPath();
            ctx.moveTo(cur.x, cur.y);
            ctx.lineTo(down.x, down.y);
            ctx.stroke();
          }
        }
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText('DRAG OR SWIPE THROUGH PROBABILITY CLOTH TO TEAR & RE-STITCH HEX REALITY', 14, 22);
  }, []);

  return (
    <div className="space-y-4">
      <div className="relative h-68 w-full border border-white/10 bg-[#080306] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const nx = e.clientX - rect.left;
            const ny = e.clientY - rect.top;
            clothRef.current.vx = nx - (clothRef.current.px < 0 ? nx : clothRef.current.px);
            clothRef.current.vy = ny - (clothRef.current.py < 0 ? ny : clothRef.current.py);
            clothRef.current.px = nx;
            clothRef.current.py = ny;
          }}
          onPointerDown={() => soundEngine.playHeroSignature({ id: 'scarlet-witch' })}
          onPointerLeave={() => {
            clothRef.current.px = -999;
            clothRef.current.py = -999;
          }}
          className="w-full h-full cursor-crosshair touch-none"
        />
      </div>

      <div className="flex items-center gap-4 border border-white/10 bg-white/[0.02] px-4 py-2.5 text-[11px] font-mono-hud">
        <span className="text-rose-400 tracking-[0.16em]">HEX DISTORTION</span>
        <input
          type="range"
          min={0}
          max={100}
          value={hexMorph}
          onChange={(e) => setHexMorph(Number(e.target.value))}
          className="flex-1 accent-rose-500"
        />
        <span className="text-neutral-300">{hexMorph}%</span>
      </div>
    </div>
  );
}

// SHANG-CHI — FLUID VERLET SILK RIBBONS + TEN RINGS ORBIT PHYSICS
export function ShangChiSilkRingsLab() {
  const simRef = useRef({
    mx: 260,
    my: 130,
    lastX: 260,
    lastY: 130,
    ribbon: Array.from({ length: 18 }, (_, i) => ({ x: 260 - i * 8, y: 130 })),
    rings: Array.from({ length: 10 }, () => ({ x: 260, y: 130, vx: 0, vy: 0 })),
    waves: [],
  });

  const canvasRef = useHiDpiCanvas((ctx, width, height, now) => {
    const s = simRef.current;
    ctx.fillStyle = '#060504';
    ctx.fillRect(0, 0, width, height);

    // Update Verlet flowing Ta Lo silk ribbon
    s.ribbon[0].x += (s.mx - s.ribbon[0].x) * 0.35;
    s.ribbon[0].y += (s.my - s.ribbon[0].y) * 0.35;
    for (let i = 1; i < s.ribbon.length; i++) {
      const prev = s.ribbon[i - 1];
      const cur = s.ribbon[i];
      cur.x += (prev.x - cur.x) * 0.28 + Math.sin(now * 0.005 + i * 0.4) * 0.8;
      cur.y += (prev.y - cur.y) * 0.28 + Math.cos(now * 0.005 + i * 0.4) * 0.8;
    }

    ctx.strokeStyle = 'rgba(220, 38, 38, 0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    s.ribbon.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();

    // Update Ten Rings orbiting cursor
    s.rings.forEach((ring, i) => {
      const ang = now * 0.0045 + (i / 10) * Math.PI * 2;
      const gx = s.mx + Math.cos(ang) * 54;
      const gy = s.my + Math.sin(ang) * 54;
      ring.vx = (ring.vx + (gx - ring.x) * 0.22) * 0.74;
      ring.vy = (ring.vy + (gy - ring.y) * 0.22) * 0.74;
      ring.x += ring.vx;
      ring.y += ring.vy;

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, 12, 0, Math.PI * 2);
      ctx.stroke();
    });

    for (let i = s.waves.length - 1; i >= 0; i--) {
      const w = s.waves[i];
      w.r += 7;
      w.alpha -= 0.035;
      if (w.alpha <= 0) s.waves.splice(i, 1);
      else {
        ctx.strokeStyle = `rgba(251, 191, 36, ${w.alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText('WEAVE SILK FLOW WITH CURSOR // WHIP FAST OR CLICK TO CLASH THE TEN RINGS', 14, 22);
  }, []);

  return (
    <div className="relative h-72 w-full border border-white/10 bg-[#060504] overflow-hidden">
      <canvas
        ref={canvasRef}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = e.clientX - rect.left;
          const ny = e.clientY - rect.top;
          const spd = Math.hypot(nx - simRef.current.lastX, ny - simRef.current.lastY);
          if (spd > 42 && simRef.current.waves.length < 4) {
            simRef.current.waves.push({ x: nx, y: ny, r: 14, alpha: 0.9 });
            soundEngine.playClang(1.15);
          }
          simRef.current.lastX = nx;
          simRef.current.lastY = ny;
          simRef.current.mx = nx;
          simRef.current.my = ny;
        }}
        onPointerDown={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          simRef.current.waves.push({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            r: 14,
            alpha: 1,
          });
          soundEngine.playClang(1.1);
        }}
        className="w-full h-full cursor-crosshair touch-none"
      />
    </div>
  );
}

// CAPTAIN MARVEL — PHOTON GRAVITY-WELL & ORBITAL SLINGSHOT
export function CaptainMarvelGravityOrbits() {
  const [corePct, setCorePct] = useState(18);
  const simRef = useRef({
    dragStart: null,
    dragCur: null,
    orbiters: Array.from({ length: 14 }, (_, idx) => {
      const a = (idx / 14) * Math.PI * 2;
      const r = 70 + (idx % 3) * 28;
      return {
        x: 240 + Math.cos(a) * r,
        y: 135 + Math.sin(a) * r,
        vx: -Math.sin(a) * 2.4,
        vy: Math.cos(a) * 2.4,
      };
    }),
    flare: 0,
    energy: 18,
  });

  useEffect(() => {
    const id = setInterval(() => {
      setCorePct(Math.round(simRef.current.energy));
    }, 120);
    return () => clearInterval(id);
  }, []);

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const s = simRef.current;
    const cx = width * 0.5;
    const cy = height * 0.5;
    ctx.fillStyle = '#04060c';
    ctx.fillRect(0, 0, width, height);

    s.orbiters.forEach((p) => {
      const dx = cx - p.x;
      const dy = cy - p.y;
      const distSq = Math.max(420, dx * dx + dy * dy);
      const force = 520 / distSq;
      const dist = Math.sqrt(distSq);
      p.vx += (dx / dist) * force;
      p.vy += (dy / dist) * force;
      p.x += p.vx;
      p.y += p.vy;

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2);
      ctx.fill();
    });

    if (s.dragStart && s.dragCur) {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(s.dragStart.x, s.dragStart.y);
      ctx.lineTo(s.dragCur.x, s.dragCur.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    const rCore = 18 + (s.energy / 100) * 24;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rCore * 2.2);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, 'rgba(234, 179, 8, 0.8)');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rCore * 2.2, 0, Math.PI * 2);
    ctx.fill();

    if (s.flare > 0.02) {
      ctx.fillStyle = `rgba(254, 240, 138, ${s.flare})`;
      ctx.fillRect(0, 0, width, height);
      s.flare *= 0.86;
    }

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText('DRAG TO SLINGSHOT PHOTON STREAMS INTO GRAVITY ORBIT AROUND CORE', 14, 22);
  }, []);

  const triggerFlare = () => {
    simRef.current.flare = 0.95;
    simRef.current.energy = 15;
    soundEngine.playGlassShatter();
  };

  return (
    <div className="space-y-4">
      <div className="relative h-72 w-full border border-white/10 bg-[#04060c] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const pt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
            simRef.current.dragStart = pt;
            simRef.current.dragCur = pt;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!simRef.current.dragStart) return;
            const rect = e.currentTarget.getBoundingClientRect();
            simRef.current.dragCur = { x: e.clientX - rect.left, y: e.clientY - rect.top };
          }}
          onPointerUp={() => {
            const s = simRef.current;
            if (!s.dragStart || !s.dragCur) return;
            const vx = (s.dragStart.x - s.dragCur.x) * 0.06 || 2.1;
            const vy = (s.dragStart.y - s.dragCur.y) * 0.06 || -1.6;
            for (let i = 0; i < 4; i++) {
              s.orbiters.push({
                x: s.dragStart.x + (Math.random() - 0.5) * 14,
                y: s.dragStart.y + (Math.random() - 0.5) * 14,
                vx: vx + (Math.random() - 0.5) * 0.4,
                vy: vy + (Math.random() - 0.5) * 0.4,
              });
            }
            if (s.orbiters.length > 65) s.orbiters.splice(0, s.orbiters.length - 65);
            s.energy = Math.min(100, s.energy + 12);
            soundEngine.playServo();
            s.dragStart = null;
            s.dragCur = null;
          }}
          className="w-full h-full cursor-crosshair touch-none"
        />
      </div>

      <div className="flex items-center justify-between gap-4 border border-white/10 bg-white/[0.02] px-4 py-2.5 text-[11px] font-mono-hud">
        <span className="text-yellow-300 tracking-[0.16em]">ORBITAL CORE CHARGE: {corePct}%</span>
        <button
          type="button"
          onClick={triggerFlare}
          className="px-3.5 py-1.5 border border-yellow-400/60 bg-yellow-500/15 text-yellow-200 tracking-[0.18em] cursor-pointer"
        >
          BINARY SOLAR FLARE
        </button>
      </div>
    </div>
  );
}

// STAR-LORD — PLAYABLE DUAL-REEL WALKMAN SYNTH DECK
const WALKMAN_TRACKS = [
  { title: 'AWESOME MIX VOL. 1 // MORAG', notes: [130.81, 155.56, 174.61, 196.0], sector: 'ANDROMEDA-M31' },
  { title: 'REDLINE HYPER-JUMP // KNOWHERE', notes: [110.0, 130.81, 146.83, 164.81], sector: 'KNOWHERE-09' },
  { title: 'SOVEREIGN SYNTH // EGO CORE', notes: [146.83, 174.61, 196.0, 220.0], sector: 'BERHART-X7' },
];

export function StarLordSynthWalkman() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const [pitchPct, setPitchPct] = useState(100);
  const [cutoffHz, setCutoffHz] = useState(1400);
  const synthRef = useRef({ ctx: null, filter: null, step: 0, vu: [0.3, 0.45, 0.25, 0.5] });
  const paramsRef = useRef({ isPlaying, trackIdx, pitchPct, cutoffHz });

  useEffect(() => {
    paramsRef.current = { isPlaying, trackIdx, pitchPct, cutoffHz };
    if (synthRef.current.filter && synthRef.current.ctx) {
      synthRef.current.filter.frequency.setValueAtTime(
        cutoffHz,
        synthRef.current.ctx.currentTime
      );
    }
  }, [isPlaying, trackIdx, pitchPct, cutoffHz]);

  useEffect(() => {
    if (!isPlaying || soundEngine.isMuted) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!synthRef.current.ctx) {
      const ctx = new AudioCtx();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = paramsRef.current.cutoffHz;
      filter.connect(ctx.destination);
      synthRef.current.ctx = ctx;
      synthRef.current.filter = filter;
    }

    const ctx = synthRef.current.ctx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const timer = setInterval(() => {
      if (soundEngine.isMuted || !paramsRef.current.isPlaying) return;
      const track = WALKMAN_TRACKS[paramsRef.current.trackIdx];
      const baseNote = track.notes[synthRef.current.step % track.notes.length];
      synthRef.current.step += 1;

      const freq = baseNote * (paramsRef.current.pitchPct / 100);
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.065, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.connect(gain).connect(synthRef.current.filter);
      osc.start(now);
      osc.stop(now + 0.21);

      synthRef.current.vu = synthRef.current.vu.map(() => 0.25 + Math.random() * 0.72);
    }, 210);

    return () => clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    const synth = synthRef.current;
    return () => {
      if (synth.ctx) {
        synth.ctx.close().catch(() => {});
        synth.ctx = null;
      }
    };
  }, []);

  const reelAngleRef = useRef(0);
  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    ctx.fillStyle = '#07040a';
    ctx.fillRect(0, 0, width, height);

    if (paramsRef.current.isPlaying) {
      reelAngleRef.current += 0.055 * (paramsRef.current.pitchPct / 100);
    }

    // Starfield hyperspace streaks
    ctx.fillStyle = 'rgba(232, 121, 249, 0.35)';
    for (let i = 0; i < 36; i++) {
      const x = ((i * 71 + reelAngleRef.current * 140) % width);
      const y = (i * 43) % height;
      ctx.fillRect(x, y, paramsRef.current.isPlaying ? 10 : 2, 1.5);
    }

    // Walkman cassette housing
    const cx = width * 0.5;
    const cy = height * 0.52;
    ctx.strokeStyle = '#d946ef';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(cx - 120, cy - 64, 240, 128);
    ctx.fillStyle = 'rgba(217, 70, 239, 0.06)';
    ctx.fillRect(cx - 120, cy - 64, 240, 128);

    // Dual spinning tape reels
    [cx - 54, cx + 54].forEach((rx) => {
      ctx.strokeStyle = '#f0abfc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rx, cy - 6, 26, 0, Math.PI * 2);
      ctx.stroke();

      for (let k = 0; k < 3; k++) {
        const a = reelAngleRef.current + (k / 3) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(rx, cy - 6);
        ctx.lineTo(rx + Math.cos(a) * 23, cy - 6 + Math.sin(a) * 23);
        ctx.stroke();
      }
    });

    // Analog VU meters bottom right
    synthRef.current.vu.forEach((v, idx) => {
      const bx = width - 74 + idx * 14;
      const bh = (paramsRef.current.isPlaying ? v : 0.15) * 44;
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(bx, height - 16 - bh, 8, bh);
    });
  }, []);

  const track = WALKMAN_TRACKS[trackIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-black/70 px-4 py-2.5 text-[11px] font-mono-hud">
        <div>
          <div className="text-fuchsia-300 tracking-[0.18em]">{track.title}</div>
          <div className="text-neutral-500 text-[10px]">JUMP SECTOR: {track.sector}</div>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setTrackIdx((i) => (i - 1 + WALKMAN_TRACKS.length) % WALKMAN_TRACKS.length)}
            className="px-2.5 py-1 border border-white/15 text-neutral-300 hover:text-white cursor-pointer"
          >
            REW
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className={`px-3 py-1 border cursor-pointer ${
              isPlaying ? 'border-fuchsia-400 bg-fuchsia-500/20 text-white' : 'border-white/25 text-white'
            }`}
          >
            {isPlaying ? 'PAUSE SYNTH' : 'PLAY SYNTH'}
          </button>
          <button
            type="button"
            onClick={() => setTrackIdx((i) => (i + 1) % WALKMAN_TRACKS.length)}
            className="px-2.5 py-1 border border-white/15 text-neutral-300 hover:text-white cursor-pointer"
          >
            FF
          </button>
        </div>
      </div>

      <canvas ref={canvasRef} className="w-full h-56 border border-white/15 bg-[#07040a]" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-white/10 bg-white/[0.02] px-4 py-2.5 text-[10px] font-mono-hud">
        <div className="flex items-center gap-3">
          <span className="text-fuchsia-300">TAPE PITCH: {pitchPct}%</span>
          <input
            type="range"
            min={70}
            max={135}
            value={pitchPct}
            onChange={(e) => setPitchPct(Number(e.target.value))}
            className="flex-1 accent-fuchsia-400"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-fuchsia-300">LO-FI EQ: {cutoffHz} Hz</span>
          <input
            type="range"
            min={350}
            max={2600}
            value={cutoffHz}
            onChange={(e) => setCutoffHz(Number(e.target.value))}
            className="flex-1 accent-fuchsia-400"
          />
        </div>
      </div>
    </div>
  );
}
