import React, { useEffect, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../data/interactiveAssets';
import { soundEngine } from '../../utils/soundEngine';
import { drawCoverImage, useCachedImage, useHiDpiCanvas } from './useHiDpiCanvas';

// 1. IRON MAN — MARK LXXXV PHOTO CUTAWAY X-RAY PEEL + GLARE + SERVO
export function IronManCutawayLab() {
  const [faceplateClosed, setFaceplateClosed] = useState(true);
  const [peelPct, setPeelPct] = useState(48);
  const peelRef = useRef(48);
  useEffect(() => {
    peelRef.current = peelPct;
  }, [peelPct]);

  const armorImgRef = useCachedImage(INTERACTIVE_ASSETS['iron-man-armor']);
  const xrayImgRef = useCachedImage(INTERACTIVE_ASSETS['iron-man-xray']);

  const canvasRef = useHiDpiCanvas((ctx, w, h, now) => {
    ctx.fillStyle = '#040507';
    ctx.fillRect(0, 0, w, h);
    const splitX = (peelRef.current / 100) * w;

    // Left layer: Real Mark LXXXV armor photo
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, h);
    ctx.clip();
    drawCoverImage(ctx, armorImgRef.current, w, h, 0.92);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // Right layer: Illuminated X-Ray / Blueprint HUD layer + Arc Reactor bloom
    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX, 0, w - splitX, h);
    ctx.clip();
    drawCoverImage(ctx, xrayImgRef.current || armorImgRef.current, w, h, 0.88);
    ctx.fillStyle = 'rgba(8, 47, 73, 0.42)';
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'lighter';
    const pulse = 1 + Math.sin(now * 0.005) * 0.08;
    const bloom = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, 110 * pulse);
    bloom.addColorStop(0, 'rgba(224, 242, 254, 0.55)');
    bloom.addColorStop(0.4, 'rgba(56, 189, 248, 0.3)');
    bloom.addColorStop(1, 'transparent');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // Optical Laser Glare along the cutaway peel line
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const beam = ctx.createLinearGradient(splitX - 24, 0, splitX + 24, 0);
    beam.addColorStop(0, 'transparent');
    beam.addColorStop(0.5, 'rgba(125, 211, 252, 0.85)');
    beam.addColorStop(1, 'transparent');
    ctx.fillStyle = beam;
    ctx.fillRect(splitX - 24, 0, 48, h);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, h);
    ctx.stroke();
    ctx.restore();
  }, []);

  const layerLabel =
    peelPct < 25
      ? 'OUTER GOLD-TITANIUM SHELL'
      : peelPct < 55
        ? 'NANOTECH CONDUIT ROUTING'
        : peelPct < 80
          ? 'THERMAL HEAT SINKS'
          : 'RT ARC REACTOR BLUEPRINT';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-4 backdrop-blur-md bg-black/55 border border-white/15 p-5 flex flex-col items-center gap-3">
        <div className="w-full flex justify-between text-[10px] text-neutral-400">
          <span>MK LXXXV SERVO</span>
          <span className={faceplateClosed ? 'text-sky-300' : 'text-amber-300'}>
            {faceplateClosed ? 'SEALED' : 'OPEN'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => { soundEngine.playServo(); setFaceplateClosed((v) => !v); }}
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
          <span className="text-sky-300">CUTAWAY X-RAY PEEL // {layerLabel}</span>
          <span className="text-neutral-400">DEPTH: {peelPct}%</span>
        </div>

        <canvas ref={canvasRef} className="w-full aspect-video max-h-72 border border-white/15 bg-black" />

        <div className="flex items-center gap-3 backdrop-blur-md bg-black/55 border border-white/15 px-4 py-2 text-[10px]">
          <span className="text-neutral-400">ARMOR SHELL</span>
          <input
            type="range"
            min={5}
            max={95}
            value={peelPct}
            onChange={(e) => setPeelPct(Number(e.target.value))}
            className="flex-1 accent-sky-400"
          />
          <span className="text-sky-300">X-RAY BLUEPRINT</span>
        </div>
      </div>
    </div>
  );
}

// 2. BLACK PANTHER — REAL VIBRANIUM SUIT + ADDITIVE PURPLE HEX SHOCKWAVES
export function BlackPantherHitLab() {
  const [buffer, setBuffer] = useState(32);
  const bufferRef = useRef(32);
  const ripplesRef = useRef([]);
  const suitImgRef = useCachedImage(INTERACTIVE_ASSETS['black-panther-suit']);

  const canvasRef = useHiDpiCanvas((ctx, w, h, now) => {
    ctx.fillStyle = '#040308';
    ctx.fillRect(0, 0, w, h);

    drawCoverImage(ctx, suitImgRef.current, w, h, 0.82);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(0, 0, w, h);

    // Subtle glowing vibranium fiber overlay
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(147, 51, 234, ${0.09 + bufferRef.current * 0.003})`;
    ctx.lineWidth = 1;
    const step = 32;
    for (let y = 0; y < h + step; y += step * 0.86) {
      for (let x = 0; x < w + step; x += step) {
        const ox = (Math.floor(y / (step * 0.86)) % 2) * (step * 0.5);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
          const px = x + ox + Math.cos(a) * 16;
          const py = y + Math.sin(a) * 16;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }

    ripplesRef.current = ripplesRef.current.filter((r) => now - r.t < 950);
    ripplesRef.current.forEach((r) => {
      const p = (now - r.t) / 950;
      const rad = p * (r.big ? w * 0.95 : 165);
      const bloom = ctx.createRadialGradient(r.x, r.y, 4, r.x, r.y, rad);
      bloom.addColorStop(0, 'transparent');
      bloom.addColorStop(0.75, `rgba(168, 85, 247, ${(1 - p) * 0.45})`);
      bloom.addColorStop(1, 'transparent');
      ctx.fillStyle = bloom;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(216, 180, 254, ${1 - p})`;
      ctx.lineWidth = r.big ? 4.5 : 2.2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad * 0.85, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }, []);

  const hitWeave = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    ripplesRef.current.push({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      t: performance.now(),
      big: false,
    });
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
        <span className="text-purple-300">STRIKE VIBRANIUM SUIT SURFACE TO CHARGE KINETIC FIBER BUFFER</span>
        <span className="text-white font-bold">BUFFER: {buffer}%</span>
      </div>

      <canvas
        ref={canvasRef}
        onClick={hitWeave}
        className="w-full aspect-video max-h-72 border border-white/15 bg-black cursor-crosshair"
      />

      <div className="flex items-center gap-4 backdrop-blur-md bg-black/55 border border-white/15 px-4 py-2.5">
        <div className="flex-1 h-[3px] bg-white/10">
          <div className="h-full bg-purple-500 transition-all" style={{ width: `${buffer}%` }} />
        </div>
        <button
          type="button"
          onClick={discharge}
          className="px-4 py-1.5 border border-purple-400/60 bg-purple-950/35 hover:bg-purple-900/50 text-[10px] text-purple-200 tracking-[0.22em] cursor-pointer"
        >
          [ DISCHARGE PULSE ]
        </button>
      </div>
    </div>
  );
}

// 3. CAPTAIN AMERICA (STEVE ROGERS) — CONCRETE RANGE PHOTO + SHADED METALLIC SHIELD
export function CaptainAmericaRicochetRange() {
  const [hits, setHits] = useState(0);
  const pointerRef = useRef({ x: 300, y: 80 });
  const shieldRef = useRef({ active: false, x: 54, y: 140, vx: 0, vy: 0, bounces: 0, rot: 0 });
  const sparksRef = useRef([]);
  const targetsRef = useRef([
    { x: 0.72, y: 0.28, r: 17, alive: true, phase: 0 },
    { x: 0.82, y: 0.68, r: 17, alive: true, phase: 1.8 },
    { x: 0.56, y: 0.78, r: 15, alive: true, phase: 3.1 },
  ]);

  const bgImgRef = useCachedImage(INTERACTIVE_ASSETS['cap-corridor']);

  const canvasRef = useHiDpiCanvas((ctx, w, h, now) => {
    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, w, h);
    drawCoverImage(ctx, bgImgRef.current, w, h, 0.72);
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fillRect(0, 0, w, h);

    const sx0 = 54;
    const sy0 = h * 0.5;
    const t = now * 0.002;

    if (!shieldRef.current.active) {
      ctx.strokeStyle = 'rgba(255,255,255,0.38)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(sx0, sy0);
      ctx.lineTo(pointerRef.current.x, pointerRef.current.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    targetsRef.current.forEach((tg) => {
      if (!tg.alive) return;
      const tx = tg.x * w;
      const ty = tg.y * h + Math.sin(t + tg.phase) * 16;
      tg.screenX = tx;
      tg.screenY = ty;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tx, ty, tg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(239,68,68,0.3)';
      ctx.fill();
    });

    const sh = shieldRef.current;
    if (sh.active) {
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.rot += 0.25;
      const emitSparks = (x, y) => {
        for (let i = 0; i < 12; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 2 + Math.random() * 4;
          sparksRef.current.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1 });
        }
      };

      if (sh.y < 20 || sh.y > h - 20) {
        sh.vy *= -1;
        sh.bounces += 1;
        emitSparks(sh.x, sh.y);
        soundEngine.playClang(1.1);
      }
      if (sh.x > w - 20) {
        sh.vx *= -1;
        sh.bounces += 1;
        emitSparks(sh.x, sh.y);
        soundEngine.playClang(1.0);
      }
      if (sh.x < 20 || sh.bounces > 4) {
        sh.active = false;
      }

      targetsRef.current.forEach((tg) => {
        if (tg.alive && Math.hypot(sh.x - tg.screenX, sh.y - tg.screenY) < tg.r + 18) {
          tg.alive = false;
          emitSparks(tg.screenX, tg.screenY);
          soundEngine.playClang(1.3);
          setHits((c) => c + 1);
          setTimeout(() => { tg.alive = true; }, 1500);
        }
      });
    }

    // Metallic rebound sparks
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = sparksRef.current.length - 1; i >= 0; i--) {
      const sp = sparksRef.current[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= 0.04;
      if (sp.life <= 0) sparksRef.current.splice(i, 1);
      else {
        ctx.fillStyle = `rgba(253, 224, 71, ${sp.life})`;
        ctx.fillRect(sp.x, sp.y, 2.5, 2.5);
      }
    }
    ctx.restore();

    // Shaded Brushed-Metal Vibranium Shield
    const dx = sh.active ? sh.x : sx0;
    const dy = sh.active ? sh.y : sy0;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(sh.rot);
    const sheen = ctx.createRadialGradient(-5, -5, 2, 0, 0, 18);
    sheen.addColorStop(0, '#ffffff');
    sheen.addColorStop(1, 'rgba(0,0,0,0.4)');

    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fillStyle = '#dc2626'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fillStyle = '#e2e8f0'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.fillStyle = '#dc2626'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fillStyle = '#1d4ed8'; ctx.fill();
    ctx.globalCompositeOperation = 'overlay';
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fillStyle = sheen; ctx.fill();
    ctx.restore();
  }, []);

  const throwShield = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const ang = Math.atan2(e.clientY - rect.top - rect.height * 0.5, e.clientX - rect.left - 54);
    shieldRef.current = {
      active: true,
      x: 54,
      y: rect.height * 0.5,
      vx: Math.cos(ang) * 11,
      vy: Math.sin(ang) * 11,
      bounces: 0,
      rot: 0,
    };
    soundEngine.playBowRelease();
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="flex justify-between text-[10px]">
        <span className="text-blue-300">AIM CURSOR &amp; CLICK TO BANK-SHOT VIBRANIUM SHIELD</span>
        <span className="text-white font-bold">TARGETS SHATTERED: {hits}</span>
      </div>
      <canvas
        ref={canvasRef}
        onMouseMove={(e) => {
          const rect = canvasRef.current.getBoundingClientRect();
          pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        }}
        onClick={throwShield}
        className="w-full aspect-video max-h-72 border border-white/15 bg-black cursor-crosshair"
      />
    </div>
  );
}

// 4. WINTER SOLDIER — MACHINED BRUSHED-STEEL CIPHER RINGS OVER ARM PHOTO
export function WinterSoldierCipherRings() {
  const [angles, setAngles] = useState([125, -95, 70]);
  const [snapped, setSnapped] = useState([false, false, false]);
  const dragRef = useRef({ ring: null, startAng: 0, initRingAng: 0 });
  const anglesRef = useRef(angles);
  useEffect(() => {
    anglesRef.current = angles;
  }, [angles]);

  const bgImgRef = useCachedImage(INTERACTIVE_ASSETS['bucky-arm']);
  const unlocked = snapped.every(Boolean);

  const canvasRef = useHiDpiCanvas((ctx, w, h) => {
    ctx.fillStyle = '#040507';
    ctx.fillRect(0, 0, w, h);
    drawCoverImage(ctx, bgImgRef.current, w, h, 0.58);
    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.52;
    const radii = [98, 70, 44];

    // 12 o'clock alignment index
    ctx.strokeStyle = unlocked ? '#38bdf8' : '#ef4444';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 114);
    ctx.lineTo(cx, cy - 102);
    ctx.stroke();

    radii.forEach((r, idx) => {
      const aRad = ((anglesRef.current[idx] - 90) * Math.PI) / 180;
      const isLocked = Math.abs(((anglesRef.current[idx] % 360) + 540) % 360 - 180) > 168;

      // Brushed metal bevel ring
      const bevel = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      bevel.addColorStop(0, isLocked ? '#38bdf8' : '#94a3b8');
      bevel.addColorStop(0.5, isLocked ? '#bae6fd' : '#475569');
      bevel.addColorStop(1, isLocked ? '#0284c7' : '#cbd5e1');

      ctx.strokeStyle = bevel;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Engraved dial ticks
      for (let t = 0; t < 12; t++) {
        const ta = aRad + (t / 12) * Math.PI * 2;
        ctx.strokeStyle = t === 0 ? (isLocked ? '#38bdf8' : '#f8fafc') : 'rgba(15,23,42,0.7)';
        ctx.lineWidth = t === 0 ? 3 : 1.2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ta) * (r - 5), cy + Math.sin(ta) * (r - 5));
        ctx.lineTo(cx + Math.cos(ta) * (r + 5), cy + Math.sin(ta) * (r + 5));
        ctx.stroke();
      }
    });

    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '10px monospace';
    ctx.fillText('DRAG MACHINED STEEL RINGS SO ALL 3 BRIGHT NOTCHES ALIGN AT 12 OCLOCK', 14, 22);
  }, [unlocked]);

  const getPointerAngle = (e, rect) => {
    const cx = rect.width * 0.5;
    const cy = rect.height * 0.52;
    return (Math.atan2(e.clientY - rect.top - cy, e.clientX - rect.left - cx) * 180) / Math.PI;
  };

  const handleDown = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const dist = Math.hypot(e.clientX - rect.left - rect.width * 0.5, e.clientY - rect.top - rect.height * 0.52);
    const radii = [98, 70, 44];
    let best = 0;
    let bestDiff = 999;
    radii.forEach((r, idx) => {
      if (Math.abs(dist - r) < bestDiff) {
        bestDiff = Math.abs(dist - r);
        best = idx;
      }
    });
    if (bestDiff < 22) {
      dragRef.current = { ring: best, startAng: getPointerAngle(e, rect), initRingAng: angles[best] };
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handleMove = (e) => {
    if (dragRef.current.ring === null) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const cur = getPointerAngle(e, rect);
    let nextAng = (((dragRef.current.initRingAng + (cur - dragRef.current.startAng)) % 360) + 540) % 360 - 180;
    const idx = dragRef.current.ring;
    const aligned = Math.abs(nextAng) < 11;
    const finalAng = aligned ? 0 : nextAng;

    if (aligned && !snapped[idx]) soundEngine.playClang(0.85 + idx * 0.15);
    setSnapped((prev) => prev.map((v, i) => (i === idx ? aligned : v)));
    setAngles((prev) => prev.map((v, i) => (i === idx ? finalAng : v)));
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="flex justify-between text-[10px]">
        <span className="text-slate-300">WAKANDAN PROSTHETIC CIPHER LOCK</span>
        <span className={unlocked ? 'text-sky-300 font-bold' : 'text-rose-400'}>
          {unlocked ? 'HYDRA OVERRIDE PURGED' : `${snapped.filter(Boolean).length}/3 LOCKED`}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={() => { dragRef.current.ring = null; }}
        className="w-full aspect-video max-h-72 border border-white/15 bg-black cursor-grab active:cursor-grabbing touch-none"
      />
    </div>
  );
}

// 5. BLACK WIDOW — RED ROOM CORRIDOR PHOTO + VOLUMETRIC LASER BEAMS
export function BlackWidowLaserStealth() {
  const [status, setStatus] = useState('STEER THROUGH VOLUMETRIC LASERS TO BREACH VAULT');
  const [breaches, setBreaches] = useState(0);
  const simRef = useRef({ px: 34, py: 130, tripped: false, vaultUnlocked: false });
  const corridorImgRef = useCachedImage(INTERACTIVE_ASSETS['widow-corridor']);

  const canvasRef = useHiDpiCanvas((ctx, w, h, now) => {
    const s = simRef.current;
    const t = now * 0.0018;
    ctx.fillStyle = '#040305';
    ctx.fillRect(0, 0, w, h);

    drawCoverImage(ctx, corridorImgRef.current, w, h, 0.72);
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fillRect(0, 0, w, h);

    const vx = w - 44;
    const vy = h * 0.5;
    ctx.strokeStyle = s.vaultUnlocked ? '#22c55e' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(vx - 18, vy - 26, 36, 52);

    // Camera cone
    const camX = w * 0.56;
    const camAngle = Math.PI * 0.5 + Math.sin(t * 1.4) * 0.55;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(225, 29, 72, 0.16)';
    ctx.beginPath();
    ctx.moveTo(camX, 10);
    ctx.lineTo(camX + Math.cos(camAngle - 0.22) * h * 0.9, 10 + Math.sin(camAngle - 0.22) * h * 0.9);
    ctx.lineTo(camX + Math.cos(camAngle + 0.22) * h * 0.9, 10 + Math.sin(camAngle + 0.22) * h * 0.9);
    ctx.closePath();
    ctx.fill();

    let hit = false;
    [0.28, 0.48, 0.68].forEach((rx, idx) => {
      const bx = w * rx;
      const gapY = h * (0.5 + Math.sin(t * (1.1 + idx * 0.35) + idx * 1.9) * 0.28);
      const gapH = 54;

      // Soft ambient glow + crisp laser core
      const lg = ctx.createLinearGradient(bx - 12, 0, bx + 12, 0);
      lg.addColorStop(0, 'transparent');
      lg.addColorStop(0.5, 'rgba(239, 68, 68, 0.42)');
      lg.addColorStop(1, 'transparent');
      ctx.fillStyle = lg;
      ctx.fillRect(bx - 12, 0, 24, Math.max(0, gapY - gapH * 0.5));
      ctx.fillRect(bx - 12, Math.min(h, gapY + gapH * 0.5), 24, h);

      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx, Math.max(0, gapY - gapH * 0.5));
      ctx.moveTo(bx, Math.min(h, gapY + gapH * 0.5));
      ctx.lineTo(bx, h);
      ctx.stroke();

      if (Math.abs(s.px - bx) < 8 && Math.abs(s.py - gapY) > gapH * 0.5) hit = true;
    });
    ctx.restore();

    if (hit && !s.tripped) {
      s.tripped = true;
      soundEngine.playHeroSignature({ id: 'black-widow' });
      setStatus('LASER TRIPPED — RESETTING ENTRY');
      setTimeout(() => {
        s.px = 34; s.py = h * 0.5; s.tripped = false;
        setStatus('STEER THROUGH VOLUMETRIC LASERS TO BREACH VAULT');
      }, 900);
    }

    if (!hit && !s.tripped && Math.hypot(s.px - vx, s.py - vy) < 26 && !s.vaultUnlocked) {
      s.vaultUnlocked = true;
      soundEngine.playDecrypt();
      setBreaches((n) => n + 1);
      setStatus('VAULT BREACHED — RED ROOM ARCHIVES EXTRACTED');
      setTimeout(() => { s.vaultUnlocked = false; s.px = 34; s.py = h * 0.5; }, 1400);
    }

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
        className="w-full aspect-video max-h-72 border border-white/15 bg-black cursor-none touch-none"
      />
    </div>
  );
}

// 6. SAM WILSON — HIGH-ALTITUDE STORM PHOTO + WIND TUNNEL & MACH CONE
export function SamWilsonWindTunnel() {
  const [mach, setMach] = useState(0.74);
  const [sonicBurst, setSonicBurst] = useState(0);
  const aeroRef = useRef({ pitchDeg: 0, speed: 0.74, coneAlpha: 0, wind: [] });
  const skyImgRef = useCachedImage(INTERACTIVE_ASSETS['sam-sky']);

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
    drawCoverImage(ctx, skyImgRef.current, w, h, 0.78);
    ctx.fillStyle = 'rgba(2, 6, 14, 0.42)';
    ctx.fillRect(0, 0, w, h);

    if (a.wind.length < 75) {
      a.wind.push({ x: w, y: Math.random() * h, len: 16 + Math.random() * 28 });
    }

    const wingX = w * 0.36;
    const wingY = h * 0.52;
    const tiltRad = (a.pitchDeg * Math.PI) / 180;
    const liftFactor = Math.max(0.45, 1.35 - Math.abs(a.pitchDeg) * 0.024);
    a.speed = Math.min(1.45, Math.max(0.45, liftFactor + (a.pitchDeg < 0 ? 0.25 : 0)));

    if (a.speed >= 1.0 && a.coneAlpha < 0.05) {
      a.coneAlpha = 0.95;
      soundEngine.playServo();
      setSonicBurst((n) => n + 1);
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    a.wind.forEach((p) => {
      p.x -= 6 + a.speed * 11;
      const dx = p.x - wingX;
      const dy = p.y - wingY;
      if (Math.abs(dx) < 95 && Math.abs(dy) < 62) {
        p.y += (dy >= 0 ? 1 : -1) * (1.8 + Math.abs(a.pitchDeg) * 0.08);
      }
      if (p.x < -30) {
        p.x = w + 10;
        p.y = Math.random() * h;
      }
      ctx.strokeStyle = a.speed >= 1 ? 'rgba(224, 242, 254, 0.72)' : 'rgba(56, 189, 248, 0.48)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.len, p.y);
      ctx.stroke();
    });

    if (a.coneAlpha > 0.02) {
      ctx.strokeStyle = `rgba(224, 242, 254, ${a.coneAlpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(wingX + 46, wingY);
      ctx.lineTo(wingX - 125, wingY - 105);
      ctx.moveTo(wingX + 46, wingY);
      ctx.lineTo(wingX - 125, wingY + 105);
      ctx.stroke();
      a.coneAlpha *= 0.94;
    }
    ctx.restore();

    ctx.save();
    ctx.translate(wingX, wingY);
    ctx.rotate(tiltRad);
    ctx.fillStyle = 'rgba(30, 58, 138, 0.88)';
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

    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '10px monospace';
    ctx.fillText('BANK CURSOR VERTICALLY TO ADJUST WING LIFT // BREAK MACH 1.0 FOR VAPOR CONE', 14, 22);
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
          aeroRef.current.pitchDeg = ((e.clientY - rect.top) / rect.height - 0.5) * 54;
        }}
        className="w-full aspect-video max-h-72 border border-white/15 bg-black cursor-ns-resize touch-none"
      />
    </div>
  );
}
