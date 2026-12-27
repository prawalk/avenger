import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../../utils/soundEngine';
import { useHiDpiCanvas } from './useHiDpiCanvas';

// 1. IRON MAN — REAL-TIME ARMOR CUTAWAY PEEL SLIDER & FACEPLATE SERVO
export function IronManCutawayLab() {
  const [faceplateClosed, setFaceplateClosed] = useState(true);
  const [peelPct, setPeelPct] = useState(48);
  const peelRef = useRef(48);
  useEffect(() => {
    peelRef.current = peelPct;
  }, [peelPct]);

  const canvasRef = useHiDpiCanvas((ctx, w, h, now) => {
    ctx.clearRect(0, 0, w, h);
    const splitX = (peelRef.current / 100) * w;
    const cx = w * 0.5;
    const cy = h * 0.5;

    // Background schematic grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // LEFT OF PEEL: Outer Gold-Titanium Armor Plating
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, h);
    ctx.clip();
    const plateGrad = ctx.createLinearGradient(cx - 120, cy - 90, cx + 120, cy + 90);
    plateGrad.addColorStop(0, '#7f1d1d');
    plateGrad.addColorStop(0.55, '#991b1b');
    plateGrad.addColorStop(1, '#ca8a04');
    ctx.fillStyle = plateGrad;
    ctx.beginPath();
    ctx.roundRect(cx - 125, cy - 82, 250, 164, 18);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // RIGHT OF PEEL: Internal Nanotech Routing, Heat Sinks & Arc Reactor Core
    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX, 0, w - splitX, h);
    ctx.clip();

    // Nanotech trace lattice & thermal fins
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.2;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 24, cy - 72);
      ctx.lineTo(cx + i * 18, cy + 72);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.55)';
    for (let y = cy - 55; y <= cy + 55; y += 16) {
      ctx.strokeRect(cx - 108, y, 42, 6);
      ctx.strokeRect(cx + 66, y, 42, 6);
    }

    // Arc Reactor Core pulse
    const pulse = 1 + Math.sin(now * 0.005) * 0.08;
    const coreGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 52 * pulse);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.35, '#38bdf8');
    coreGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 52 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Vertical X-Ray Peel Laser Divider
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, h);
    ctx.stroke();
  }, []);

  const layerLabel =
    peelPct < 25
      ? 'OUTER GOLD-TITANIUM SHELL'
      : peelPct < 55
        ? 'NANOTECH CONDUIT ROUTING'
        : peelPct < 80
          ? 'THERMAL HEAT SINKS'
          : 'RT ARC REACTOR CORE';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-4 border border-white/10 bg-[#040406] p-5 flex flex-col items-center gap-3">
        <div className="w-full flex justify-between text-[10px] text-neutral-400">
          <span>MK LXXXV SERVO</span>
          <span className={faceplateClosed ? 'text-sky-300' : 'text-amber-300'}>
            {faceplateClosed ? 'SEALED' : 'OPEN'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playServo();
            setFaceplateClosed((v) => !v);
          }}
          className="cursor-pointer focus:outline-none"
          title="Toggle Faceplate Servo"
        >
          <svg viewBox="0 0 180 200" className="w-36 h-40">
            <path d="M45,45 C45,15 135,15 135,45 L142,125 L118,176 L62,176 L38,125 Z" fill="#7f1d1d" stroke="#f8fafc" strokeWidth="1.4" />
            <g
              style={{
                transform: faceplateClosed ? 'translateY(0px)' : 'translateY(-36px) scaleY(0.75)',
                transformOrigin: 'center top',
                transition: 'transform 0.36s cubic-bezier(0.22,1,0.36,1)',
              }}
            >
              <path d="M56,54 L124,54 L128,124 L110,164 L70,164 L52,124 Z" fill="#ca8a04" stroke="#fef08a" strokeWidth="1.2" />
              <rect x="64" y="88" width="20" height="7" fill={faceplateClosed ? '#38bdf8' : '#1e293b'} />
              <rect x="96" y="88" width="20" height="7" fill={faceplateClosed ? '#38bdf8' : '#1e293b'} />
            </g>
          </svg>
        </button>
        <span className="text-[10px] text-neutral-500 tracking-[0.2em]">CLICK HELMET TO ACTUATE</span>
      </div>

      <div className="lg:col-span-8 space-y-3">
        <div className="flex justify-between text-[10px]">
          <span className="text-sky-300">DRAG CUTAWAY PEEL // {layerLabel}</span>
          <span className="text-neutral-400">DEPTH: {peelPct}%</span>
        </div>

        <canvas ref={canvasRef} className="w-full h-56 border border-white/15 bg-black" />

        <div className="flex items-center gap-3 border border-white/10 bg-white/[0.02] px-4 py-2 text-[10px]">
          <span className="text-neutral-400">ARMOR SHELL</span>
          <input
            type="range"
            min={5}
            max={95}
            value={peelPct}
            onChange={(e) => setPeelPct(Number(e.target.value))}
            className="flex-1 accent-sky-400"
          />
          <span className="text-sky-300">REACTOR CORE</span>
        </div>
      </div>
    </div>
  );
}

// 2. BLACK PANTHER — PLAYABLE VIBRANIUM KINETIC HIT LAB
export function BlackPantherHitLab() {
  const [buffer, setBuffer] = useState(32);
  const bufferRef = useRef(32);
  const ripplesRef = useRef([]);

  const canvasRef = useHiDpiCanvas((ctx, w, h, now) => {
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = `rgba(147, 51, 234, ${0.14 + bufferRef.current * 0.004})`;
    ctx.lineWidth = 1;
    const step = 28;
    for (let y = 0; y < h + step; y += step * 0.86) {
      for (let x = 0; x < w + step; x += step) {
        const ox = (Math.floor(y / (step * 0.86)) % 2) * (step * 0.5);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
          const px = x + ox + Math.cos(a) * 14;
          const py = y + Math.sin(a) * 14;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }

    ripplesRef.current = ripplesRef.current.filter((r) => now - r.t < 900);
    ripplesRef.current.forEach((r) => {
      const p = (now - r.t) / 900;
      const rad = p * (r.big ? w * 0.9 : 140);
      ctx.strokeStyle = `rgba(192, 132, 252, ${1 - p})`;
      ctx.lineWidth = r.big ? 4 : 2.2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
      ctx.stroke();
    });
  }, []);

  const hitWeave = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ripplesRef.current.push({ x, y, t: performance.now(), big: false });
    soundEngine.playClang(0.75);
    const next = Math.min(100, bufferRef.current + 17);
    bufferRef.current = next;
    setBuffer(next);
  };

  const discharge = () => {
    const rect = canvasRef.current?.getBoundingClientRect();
    ripplesRef.current.push({
      x: (rect?.width || 400) / 2,
      y: (rect?.height || 240) / 2,
      t: performance.now(),
      big: true,
    });
    soundEngine.playHeroSignature({ id: 'black-panther' });
    bufferRef.current = 0;
    setBuffer(0);
  };

  return (
    <div className="space-y-4 font-mono-hud">
      <div className="flex flex-wrap justify-between items-center gap-2 text-[10px]">
        <span className="text-purple-300">CLICK / STRIKE HEXAGONAL WEAVE TO CHARGE KINETIC BUFFER</span>
        <span className="text-white font-bold">BUFFER: {buffer}%</span>
      </div>

      <canvas
        ref={canvasRef}
        onClick={hitWeave}
        onDoubleClick={() => { if (buffer >= 95) discharge(); }}
        className="w-full h-60 border border-white/15 bg-black cursor-crosshair"
      />

      <div className="flex items-center gap-4">
        <div className="flex-1 h-[3px] bg-white/10">
          <div className="h-full bg-purple-500 transition-all" style={{ width: `${buffer}%` }} />
        </div>
        <button
          type="button"
          onClick={discharge}
          className="px-4 py-2 border border-purple-400/60 bg-purple-950/30 hover:bg-purple-900/40 text-[10px] text-purple-200 tracking-[0.22em] cursor-pointer"
        >
          [ DISCHARGE PULSE ]
        </button>
      </div>
    </div>
  );
}

// 3. CAPTAIN AMERICA (STEVE ROGERS) — PLAYABLE SHIELD RICOCHET RANGE
export function CaptainAmericaRicochetRange() {
  const [hits, setHits] = useState(0);
  const pointerRef = useRef({ x: 300, y: 80 });
  const shieldRef = useRef({ active: false, x: 50, y: 120, vx: 0, vy: 0, bounces: 0 });
  const targetsRef = useRef([
    { x: 0.72, y: 0.25, r: 16, alive: true, phase: 0 },
    { x: 0.82, y: 0.68, r: 16, alive: true, phase: 1.8 },
    { x: 0.56, y: 0.8, r: 15, alive: true, phase: 3.1 },
  ]);

  const canvasRef = useHiDpiCanvas((ctx, w, h, now) => {
    ctx.clearRect(0, 0, w, h);
    const sx0 = 44;
    const sy0 = h * 0.5;
    const t = now * 0.002;

    if (!shieldRef.current.active) {
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(sx0, sy0);
      ctx.lineTo(pointerRef.current.x, pointerRef.current.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    targetsRef.current.forEach((tg) => {
      if (!tg.alive) return;
      const tx = tg.x * w;
      const ty = tg.y * h + Math.sin(t + tg.phase) * 18;
      tg.screenX = tx;
      tg.screenY = ty;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tx, ty, tg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx, ty, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
    });

    const sh = shieldRef.current;
    if (sh.active) {
      sh.x += sh.vx;
      sh.y += sh.vy;
      if (sh.y < 18 || sh.y > h - 18) {
        sh.vy *= -1;
        sh.bounces += 1;
        soundEngine.playClang(1.1);
      }
      if (sh.x > w - 18) {
        sh.vx *= -1;
        sh.bounces += 1;
        soundEngine.playClang(1.0);
      }
      if (sh.x < 18 || sh.bounces > 4) {
        sh.active = false;
      }

      targetsRef.current.forEach((tg) => {
        if (tg.alive && Math.hypot(sh.x - tg.screenX, sh.y - tg.screenY) < tg.r + 16) {
          tg.alive = false;
          soundEngine.playClang(1.3);
          setHits((c) => c + 1);
          setTimeout(() => { tg.alive = true; }, 1600);
        }
      });
    }

    const drawX = sh.active ? sh.x : sx0;
    const drawY = sh.active ? sh.y : sy0;
    ctx.beginPath();
    ctx.arc(drawX, drawY, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#dc2626';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(drawX, drawY, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#2563eb';
    ctx.fill();
  }, []);

  const throwShield = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const tx = e.clientX - rect.left;
    const ty = e.clientY - rect.top;
    const sx0 = 44;
    const sy0 = rect.height * 0.5;
    const ang = Math.atan2(ty - sy0, tx - sx0);
    shieldRef.current = {
      active: true,
      x: sx0,
      y: sy0,
      vx: Math.cos(ang) * 11,
      vy: Math.sin(ang) * 11,
      bounces: 0,
    };
    soundEngine.playBowRelease();
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="flex justify-between text-[10px]">
        <span className="text-blue-300">AIM CURSOR &amp; CLICK TO RICOCHET VIBRANIUM SHIELD</span>
        <span className="text-white font-bold">TARGETS SHATTERED: {hits}</span>
      </div>
      <canvas
        ref={canvasRef}
        onMouseMove={(e) => {
          const rect = canvasRef.current.getBoundingClientRect();
          pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        }}
        onClick={throwShield}
        className="w-full h-60 border border-white/15 bg-black cursor-crosshair"
      />
    </div>
  );
}

// 4. WINTER SOLDIER — 3 DRAGGABLE CONCENTRIC STEEL CIPHER RINGS
export function WinterSoldierCipherRings() {
  const [angles, setAngles] = useState([125, -95, 70]);
  const [snapped, setSnapped] = useState([false, false, false]);
  const [activeRing, setActiveRing] = useState(null);
  const dragRef = useRef({ ring: null, startAng: 0, initRingAng: 0 });
  const anglesRef = useRef(angles);
  useEffect(() => {
    anglesRef.current = angles;
  }, [angles]);

  const unlocked = snapped.every(Boolean);

  const canvasRef = useHiDpiCanvas((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const cy = h * 0.5;
    const radii = [92, 66, 40];

    // Fixed 12 o'clock alignment marker
    ctx.strokeStyle = unlocked ? '#38bdf8' : '#ef4444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 106);
    ctx.lineTo(cx, cy - 95);
    ctx.stroke();

    radii.forEach((r, idx) => {
      const aRad = ((anglesRef.current[idx] - 90) * Math.PI) / 180;
      const isLocked = Math.abs(((anglesRef.current[idx] % 360) + 540) % 360 - 180) > 168;

      ctx.strokeStyle = isLocked ? '#38bdf8' : 'rgba(203, 213, 225, 0.45)';
      ctx.lineWidth = isLocked ? 3.5 : 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Ring alignment notch
      const nx = cx + Math.cos(aRad) * r;
      const ny = cy + Math.sin(aRad) * r;
      ctx.fillStyle = isLocked ? '#7dd3fc' : '#f8fafc';
      ctx.beginPath();
      ctx.arc(nx, ny, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText('DRAG EACH CONCENTRIC RING SO ALL 3 NOTCHES SNAP TO 12 OCLOCK', 14, 22);
  }, [unlocked]);

  const getPointerAngle = (e, rect) => {
    const cx = rect.width * 0.5;
    const cy = rect.height * 0.5;
    return (Math.atan2(e.clientY - rect.top - cy, e.clientX - rect.left - cx) * 180) / Math.PI;
  };

  const handleDown = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const dist = Math.hypot(e.clientX - rect.left - rect.width * 0.5, e.clientY - rect.top - rect.height * 0.5);
    const radii = [92, 66, 40];
    let best = 0;
    let bestDiff = 999;
    radii.forEach((r, idx) => {
      if (Math.abs(dist - r) < bestDiff) {
        bestDiff = Math.abs(dist - r);
        best = idx;
      }
    });
    if (bestDiff < 24) {
      dragRef.current = {
        ring: best,
        startAng: getPointerAngle(e, rect),
        initRingAng: angles[best],
      };
      setActiveRing(best);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handleMove = (e) => {
    if (dragRef.current.ring === null) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const cur = getPointerAngle(e, rect);
    let nextAng = dragRef.current.initRingAng + (cur - dragRef.current.startAng);
    // Normalize to [-180, 180]
    nextAng = ((((nextAng % 360) + 540) % 360) - 180);

    const idx = dragRef.current.ring;
    const aligned = Math.abs(nextAng) < 11;
    const finalAng = aligned ? 0 : nextAng;

    if (aligned && !snapped[idx]) {
      soundEngine.playClang(0.85 + idx * 0.15);
    }
    setSnapped((prev) => prev.map((v, i) => (i === idx ? aligned : v)));
    setAngles((prev) => prev.map((v, i) => (i === idx ? finalAng : v)));
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="flex justify-between text-[10px]">
        <span className="text-slate-300">WAKANDAN PROSTHETIC LOCK RINGS ({activeRing !== null ? `RING ${activeRing + 1}` : 'GRAB A RING'})</span>
        <span className={unlocked ? 'text-sky-300 font-bold' : 'text-rose-400'}>
          {unlocked ? 'HYDRA OVERRIDE PURGED' : `${snapped.filter(Boolean).length}/3 LOCKED`}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={() => { dragRef.current.ring = null; setActiveRing(null); }}
        className="w-full h-64 border border-white/15 bg-black cursor-grab active:cursor-grabbing touch-none"
      />
    </div>
  );
}

// 5. BLACK WIDOW — RED ROOM LASER-CORRIDOR STEALTH BYPASS
export function BlackWidowLaserStealth() {
  const [status, setStatus] = useState('NAVIGATE TO RIGHT VAULT WITHOUT TOUCHING LASERS');
  const [breaches, setBreaches] = useState(0);
  const simRef = useRef({
    px: 34,
    py: 120,
    tripped: false,
    vaultUnlocked: false,
  });

  const canvasRef = useHiDpiCanvas((ctx, w, h, now) => {
    const s = simRef.current;
    const t = now * 0.0018;
    ctx.fillStyle = '#040305';
    ctx.fillRect(0, 0, w, h);

    // Vault target on far right
    const vx = w - 42;
    const vy = h * 0.5;
    ctx.strokeStyle = s.vaultUnlocked ? '#22c55e' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(vx - 18, vy - 26, 36, 52);

    // Sweeping vertical laser beams
    const beams = [0.28, 0.48, 0.68].map((rx, idx) => {
      const bx = w * rx;
      const gapY = h * (0.5 + Math.sin(t * (1.1 + idx * 0.35) + idx * 1.9) * 0.28);
      const gapH = 52;
      return { bx, gapY, gapH };
    });

    // Raycast camera cone from top-center
    const camX = w * 0.56;
    const camAngle = Math.PI * 0.5 + Math.sin(t * 1.4) * 0.55;
    ctx.fillStyle = 'rgba(225, 29, 72, 0.12)';
    ctx.beginPath();
    ctx.moveTo(camX, 10);
    ctx.lineTo(camX + Math.cos(camAngle - 0.22) * h * 0.9, 10 + Math.sin(camAngle - 0.22) * h * 0.9);
    ctx.lineTo(camX + Math.cos(camAngle + 0.22) * h * 0.9, 10 + Math.sin(camAngle + 0.22) * h * 0.9);
    ctx.closePath();
    ctx.fill();

    let hit = false;
    beams.forEach((b) => {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(b.bx, 0);
      ctx.lineTo(b.bx, Math.max(0, b.gapY - b.gapH * 0.5));
      ctx.moveTo(b.bx, Math.min(h, b.gapY + b.gapH * 0.5));
      ctx.lineTo(b.bx, h);
      ctx.stroke();

      if (Math.abs(s.px - b.bx) < 8 && Math.abs(s.py - b.gapY) > b.gapH * 0.5) {
        hit = true;
      }
    });

    if (hit && !s.tripped) {
      s.tripped = true;
      soundEngine.playHeroSignature({ id: 'black-widow' });
      setStatus('LASER TRIPPED — RESET CURSOR TO LEFT ENTRY');
      setTimeout(() => {
        s.px = 34;
        s.py = h * 0.5;
        s.tripped = false;
        setStatus('NAVIGATE TO RIGHT VAULT WITHOUT TOUCHING LASERS');
      }, 900);
    }

    if (!hit && !s.tripped && Math.hypot(s.px - vx, s.py - vy) < 26 && !s.vaultUnlocked) {
      s.vaultUnlocked = true;
      soundEngine.playDecrypt();
      setBreaches((n) => n + 1);
      setStatus('VAULT BREACHED — RED ROOM ARCHIVES EXTRACTED');
      setTimeout(() => {
        s.vaultUnlocked = false;
        s.px = 34;
        s.py = h * 0.5;
      }, 1400);
    }

    // Player stealth dot
    ctx.fillStyle = s.tripped ? '#ef4444' : '#f8fafc';
    ctx.beginPath();
    ctx.arc(s.px, s.py, 7, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="flex justify-between text-[10px]">
        <span className="text-rose-300">{status}</span>
        <span className="text-white font-bold">VAULTS BREACHED: {breaches}</span>
      </div>
      <canvas
        ref={canvasRef}
        onPointerMove={(e) => {
          if (simRef.current.tripped) return;
          const rect = canvasRef.current.getBoundingClientRect();
          simRef.current.px = e.clientX - rect.left;
          simRef.current.py = e.clientY - rect.top;
        }}
        className="w-full h-60 border border-white/15 bg-black cursor-none touch-none"
      />
    </div>
  );
}

// 6. SAM WILSON — SUPERSONIC AERODYNAMICS WIND TUNNEL
export function SamWilsonWindTunnel() {
  const [mach, setMach] = useState(0.74);
  const [sonicBurst, setSonicBurst] = useState(0);
  const aeroRef = useRef({ pitchDeg: 0, speed: 0.74, coneAlpha: 0, wind: [] });

  useEffect(() => {
    const id = setInterval(() => {
      setMach(Number(aeroRef.current.speed.toFixed(2)));
    }, 100);
    return () => clearInterval(id);
  }, []);

  const canvasRef = useHiDpiCanvas((ctx, w, h) => {
    const a = aeroRef.current;
    ctx.fillStyle = '#04060a';
    ctx.fillRect(0, 0, w, h);

    if (a.wind.length < 75) {
      a.wind.push({ x: w, y: Math.random() * h, len: 14 + Math.random() * 24 });
    }

    const wingX = w * 0.35;
    const wingY = h * 0.52;
    const tiltRad = (a.pitchDeg * Math.PI) / 180;
    const liftFactor = Math.max(0.4, 1.35 - Math.abs(a.pitchDeg) * 0.025);
    a.speed = Math.min(1.45, Math.max(0.45, liftFactor + (a.pitchDeg < 0 ? 0.25 : 0)));

    if (a.speed >= 1.0 && a.coneAlpha < 0.05) {
      a.coneAlpha = 0.9;
      soundEngine.playServo();
      setSonicBurst((n) => n + 1);
    }

    // Streamlined airflow bending around Vibranium wing foil
    a.wind.forEach((p) => {
      p.x -= 6 + a.speed * 10;
      const dx = p.x - wingX;
      const dy = p.y - wingY;
      if (Math.abs(dx) < 90 && Math.abs(dy) < 60) {
        p.y += (dy >= 0 ? 1 : -1) * (1.8 + Math.abs(a.pitchDeg) * 0.08);
      }
      if (p.x < -30) {
        p.x = w + 10;
        p.y = Math.random() * h;
      }
      ctx.strokeStyle = a.speed >= 1 ? 'rgba(186, 230, 253, 0.7)' : 'rgba(56, 189, 248, 0.4)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.len, p.y);
      ctx.stroke();
    });

    // Vapor condensation cone shockwave at Mach 1+
    if (a.coneAlpha > 0.02) {
      ctx.strokeStyle = `rgba(224, 242, 254, ${a.coneAlpha})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(wingX + 45, wingY);
      ctx.lineTo(wingX - 110, wingY - 95);
      ctx.moveTo(wingX + 45, wingY);
      ctx.lineTo(wingX - 110, wingY + 95);
      ctx.stroke();
      a.coneAlpha *= 0.94;
    }

    // Vibranium Wing Airfoil
    ctx.save();
    ctx.translate(wingX, wingY);
    ctx.rotate(tiltRad);
    ctx.fillStyle = '#1e3a8a';
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-64, 4);
    ctx.lineTo(52, -8);
    ctx.lineTo(64, 0);
    ctx.lineTo(-42, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText('MOVE CURSOR VERTICALLY TO BANK EXO-7 WING FOIL // EXCEED MACH 1.0 FOR CONE BOOM', 14, 22);
  }, []);

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="flex justify-between text-[10px]">
        <span className={mach >= 1 ? 'text-sky-300 font-bold' : 'text-neutral-300'}>
          AIRSPEED: MACH {mach.toFixed(2)} {mach >= 1 ? '// SUPERSONIC VAPOR CONE' : ''}
        </span>
        <span className="text-neutral-400">SONIC BOOMS: {sonicBurst}</span>
      </div>
      <canvas
        ref={canvasRef}
        onPointerMove={(e) => {
          const rect = canvasRef.current.getBoundingClientRect();
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          aeroRef.current.pitchDeg = ny * 54;
        }}
        className="w-full h-60 border border-white/15 bg-black cursor-ns-resize touch-none"
      />
    </div>
  );
}
