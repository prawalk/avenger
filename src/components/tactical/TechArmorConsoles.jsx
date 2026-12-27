import React, { useRef, useState } from 'react';
import { soundEngine } from '../../utils/soundEngine';
import { useHiDpiCanvas } from './useHiDpiCanvas';

// 1. IRON MAN — INTERACTIVE MARK LXXXV REPULSOR & FACEPLATE LAB
export function IronManRepulsorLab() {
  const [faceplateClosed, setFaceplateClosed] = useState(true);
  const [charge, setCharge] = useState(0);
  const [heat, setHeat] = useState(12);
  const holdingRef = useRef(false);
  const chargeValRef = useRef(0);
  const blastFlashRef = useRef(0);

  const canvasRef = useHiDpiCanvas((ctx, w, h, now) => {
    ctx.clearRect(0, 0, w, h);

    if (holdingRef.current) {
      chargeValRef.current = Math.min(100, chargeValRef.current + 1.8);
      setCharge(Math.round(chargeValRef.current));
    } else if (chargeValRef.current > 0) {
      chargeValRef.current = Math.max(0, chargeValRef.current - 3);
      setCharge(Math.round(chargeValRef.current));
    }

    const cx = w * 0.5;
    const cy = h * 0.5;
    const c = chargeValRef.current;

    // Concentric Arc Reactor HUD circles
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, Math.PI * 2);
    ctx.stroke();

    // Glowing plasma core
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 35 + c * 0.7);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, '#38bdf8');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 35 + c * 0.7, 0, Math.PI * 2);
    ctx.fill();

    // Blast beam flash on release
    if (now - blastFlashRef.current < 420) {
      const bAlpha = 1 - (now - blastFlashRef.current) / 420;
      ctx.fillStyle = `rgba(224, 242, 254, ${bAlpha * 0.85})`;
      ctx.fillRect(0, 0, w, h);
    }
  }, []);

  const startHold = () => {
    holdingRef.current = true;
    soundEngine.playHover(620);
  };

  const releaseHold = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    if (chargeValRef.current >= 20) {
      blastFlashRef.current = performance.now();
      soundEngine.playHeroSignature({ id: 'iron-man' });
      setHeat((h) => Math.min(100, h + Math.round(chargeValRef.current * 0.35)));
    }
    chargeValRef.current = 0;
    setCharge(0);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      {/* Interactive Mark 85 Helmet SVG + Toggle */}
      <div className="lg:col-span-5 border border-white/10 bg-[#040406] p-5 flex flex-col items-center gap-4">
        <div className="w-full flex justify-between text-[10px] text-neutral-400">
          <span>MARK LXXXV HELMET</span>
          <span className={faceplateClosed ? 'text-sky-300' : 'text-amber-300'}>
            {faceplateClosed ? 'SEALED · HUD ACTIVE' : 'FACEPLATE OPEN'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playServo();
            setFaceplateClosed((v) => !v);
          }}
          className="cursor-pointer group focus:outline-none"
          title="Click Helmet to Open / Close Faceplate"
        >
          <svg viewBox="0 0 180 200" className="w-40 h-44">
            <path d="M45,45 C45,15 135,15 135,45 L142,125 L118,176 L62,176 L38,125 Z" fill="#7f1d1d" stroke="#f8fafc" strokeWidth="1.4" />
            <g
              style={{
                transform: faceplateClosed ? 'translateY(0px)' : 'translateY(-36px) scaleY(0.75)',
                transformOrigin: 'center top',
                transition: 'transform 0.38s cubic-bezier(0.22,1,0.36,1)',
              }}
            >
              <path d="M56,54 L124,54 L128,124 L110,164 L70,164 L52,124 Z" fill="#ca8a04" stroke="#fef08a" strokeWidth="1.2" />
              <rect x="64" y="88" width="20" height="7" fill={faceplateClosed ? '#38bdf8' : '#1e293b'} />
              <rect x="96" y="88" width="20" height="7" fill={faceplateClosed ? '#38bdf8' : '#1e293b'} />
            </g>
            {!faceplateClosed && (
              <text x="90" y="114" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
                TONY STARK
              </text>
            )}
          </svg>
        </button>

        <span className="text-[10px] text-neutral-500 tracking-[0.22em]">
          CLICK HELMET TO TOGGLE FACEPLATE
        </span>
      </div>

      {/* Hold-to-Charge Repulsor Blast Canvas */}
      <div className="lg:col-span-7 space-y-3">
        <div className="flex justify-between text-[10px]">
          <span className="text-sky-300">PRESS &amp; HOLD CORE TO CHARGE REPULSOR ({charge}%)</span>
          <span className="text-neutral-400">THERMAL VENT: {heat}°C</span>
        </div>

        <canvas
          ref={canvasRef}
          onPointerDown={startHold}
          onPointerUp={releaseHold}
          onPointerLeave={releaseHold}
          className="w-full h-56 border border-white/15 bg-black cursor-crosshair select-none"
        />

        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 h-[3px] bg-white/10">
            <div className="h-full bg-sky-400 transition-all" style={{ width: `${charge}%` }} />
          </div>
          <button
            type="button"
            onClick={() => { soundEngine.playServo(); setHeat(12); }}
            className="px-3 py-1.5 border border-white/20 text-[10px] text-neutral-300 hover:text-white cursor-pointer"
          >
            [ VENT HEAT ]
          </button>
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

    // Crisp hexagonal Vibranium mesh background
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

    // Localized kinetic ripples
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

    // Aim dotted preview
    if (!shieldRef.current.active) {
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(sx0, sy0);
      ctx.lineTo(pointerRef.current.x, pointerRef.current.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Moving tactical targets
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

    // Update flying Vibranium shield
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

      // Check target collisions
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

// 4. WINTER SOLDIER — HYDRA SWITCH PURGE & HOLD-TO-SQUEEZE GRIP GAUGE
const CIPHER_CODES = ['LONGING', 'RUSTED', 'SEVENTEEN', 'DAYBREAK', 'FURNACE', 'NINE', 'BENIGN', 'HOMECOMING'];

export function WinterSoldierSwitchLab() {
  const [cleared, setCleared] = useState({});
  const [grip, setGrip] = useState(0);
  const holdingRef = useRef(false);
  const gripRef = useRef(0);

  const clearedCount = Object.values(cleared).filter(Boolean).length;

  const gaugeCanvasRef = useHiDpiCanvas((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    if (holdingRef.current) {
      gripRef.current = Math.min(100, gripRef.current + 2.2);
      setGrip(Math.round(gripRef.current));
    } else if (gripRef.current > 0) {
      gripRef.current = Math.max(0, gripRef.current - 3.5);
      setGrip(Math.round(gripRef.current));
    }
    const barW = (gripRef.current / 100) * (w - 20);
    ctx.fillStyle = gripRef.current > 80 ? '#38bdf8' : '#94a3b8';
    ctx.fillRect(10, 14, barW, h - 28);
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud">
      <div className="lg:col-span-7 border border-white/10 bg-[#040406] p-5 space-y-3">
        <div className="flex justify-between text-[10px]">
          <span className="text-rose-400">TOGGLE MECHANICAL OVERRIDE SWITCHES TO PURGE</span>
          <span className="text-sky-300">{clearedCount}/{CIPHER_CODES.length} CLEARED</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {CIPHER_CODES.map((code, idx) => {
            const ok = Boolean(cleared[idx]);
            return (
              <button
                key={code}
                type="button"
                onClick={() => {
                  soundEngine.playDecrypt();
                  setCleared((prev) => ({ ...prev, [idx]: !ok }));
                }}
                className={`p-3 border text-[10px] font-bold cursor-pointer transition-colors ${
                  ok
                    ? 'border-sky-400/60 bg-sky-950/35 text-sky-200'
                    : 'border-rose-500/60 bg-rose-950/35 text-rose-300 animate-pulse'
                }`}
              >
                {code}
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-5 border border-white/10 bg-[#040406] p-5 flex flex-col justify-between gap-4">
        <div>
          <div className="text-[10px] text-neutral-400">WAKANDAN VIBRANIUM SERVO TORQUE</div>
          <div className="font-display text-lg font-bold text-white mt-1">
            {(grip * 22).toFixed(0)} N·m CLAMP FORCE
          </div>
        </div>
        <canvas ref={gaugeCanvasRef} className="w-full h-14 border border-white/15 bg-black" />
        <button
          type="button"
          onPointerDown={() => { holdingRef.current = true; soundEngine.playServo(); }}
          onPointerUp={() => { holdingRef.current = false; }}
          onPointerLeave={() => { holdingRef.current = false; }}
          className="w-full py-3 border border-white/25 hover:border-sky-400 text-[10px] text-white tracking-[0.24em] cursor-pointer select-none"
        >
          [ HOLD TO SQUEEZE VIBRANIUM GRIP ]
        </button>
      </div>
    </div>
  );
}

// 5. BLACK WIDOW — LIVE SIGNAL DECRYPTION OSCILLOSCOPE
export function BlackWidowOscilloscope() {
  const [userFreq, setUserFreq] = useState(26);
  const [userAmp, setUserAmp] = useState(32);
  const targetFreq = 48;
  const targetAmp = 62;

  const lockScore = Math.max(
    0,
    Math.round(100 - (Math.abs(userFreq - targetFreq) * 1.4 + Math.abs(userAmp - targetAmp) * 1.2))
  );
  const unlocked = lockScore >= 94;

  const canvasRef = useHiDpiCanvas((ctx, w, h, now) => {
    ctx.clearRect(0, 0, w, h);
    const t = now * 0.004;

    // Target encrypted Red Room wave
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const y = h / 2 + Math.sin((x / w) * (targetFreq * 0.35) + t) * (targetAmp * 0.65);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // User tuner wave
    ctx.strokeStyle = unlocked ? '#22c55e' : '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const y = h / 2 + Math.sin((x / w) * (userFreq * 0.35) + t) * (userAmp * 0.65);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }, [userFreq, userAmp, unlocked]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-7 space-y-2">
        <div className="flex justify-between text-[10px]">
          <span className="text-neutral-400">MATCH CYAN WAVEFORM TO ENCRYPTED RED ROOM CARRIER</span>
          <span className={unlocked ? 'text-emerald-400 font-bold' : 'text-sky-300'}>
            LOCK: {lockScore}%
          </span>
        </div>
        <canvas ref={canvasRef} className="w-full h-52 border border-white/15 bg-black" />
      </div>

      <div className="lg:col-span-5 border border-white/10 bg-[#040406] p-5 space-y-4">
        <div>
          <div className="flex justify-between text-[10px] mb-1">
            <span className="text-neutral-400">FREQUENCY TUNER (TARGET: {targetFreq})</span>
            <span className="text-white">{userFreq} MHz</span>
          </div>
          <input type="range" min="15" max="80" value={userFreq} onChange={(e) => setUserFreq(Number(e.target.value))} className="w-full accent-sky-400 cursor-pointer" />
        </div>
        <div>
          <div className="flex justify-between text-[10px] mb-1">
            <span className="text-neutral-400">AMPLITUDE GAIN (TARGET: {targetAmp})</span>
            <span className="text-white">{userAmp} dB</span>
          </div>
          <input type="range" min="15" max="85" value={userAmp} onChange={(e) => setUserAmp(Number(e.target.value))} className="w-full accent-rose-500 cursor-pointer" />
        </div>

        <div className={`p-3 border text-xs ${unlocked ? 'border-emerald-500/50 text-emerald-200 bg-emerald-950/25' : 'border-white/10 text-neutral-500 bg-black'}`}>
          {unlocked
            ? 'DECLASSIFIED: Dreykov’s airborne Red Room HQ tracked at 45,000 ft over Siberia.'
            : 'ADJUST SLIDERS UNTIL LOCK REACHES 94%+ TO DECRYPT TRANSMISSION'}
        </div>
      </div>
    </div>
  );
}

// 6. SAM WILSON — STEERABLE EXO-7 TARGET HUD & REDWING
export function SamWilsonSteerableHUD() {
  const [boosting, setBoosting] = useState(false);
  const [lockedCount, setLockedCount] = useState(0);
  const cursorRef = useRef({ x: 240, y: 120 });
  const boostRef = useRef(false);
  const scanRef = useRef(0);
  const targetsRef = useRef([
    { x: 0.25, y: 0.3, locked: false },
    { x: 0.65, y: 0.45, locked: false },
    { x: 0.48, y: 0.72, locked: false },
  ]);

  const canvasRef = useHiDpiCanvas((ctx, w, h, now) => {
    ctx.clearRect(0, 0, w, h);
    const { x: cx, y: cy } = cursorRef.current;
    const roll = ((cx / w) - 0.5) * 0.45;

    // Speed starfield streaks during Mach Boost
    if (boostRef.current) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 22; i++) {
        const sx = ((i * 73 + now * 0.9) % w);
        const sy = ((i * 47) % h);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 35, sy);
        ctx.stroke();
      }
    }

    // Horizon line tilting with mouse
    ctx.save();
    ctx.translate(w * 0.5, cy);
    ctx.rotate(roll);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-w, 0);
    ctx.lineTo(w, 0);
    ctx.stroke();
    ctx.restore();

    // Targets
    targetsRef.current.forEach((tg) => {
      const tx = tg.x * w;
      const ty = tg.y * h;
      ctx.strokeStyle = tg.locked ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(tx - 14, ty - 14, 28, 28);
    });

    // Redwing pulse
    if (now - scanRef.current < 900) {
      const p = (now - scanRef.current) / 900;
      ctx.strokeStyle = `rgba(56, 189, 248, ${1 - p})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, p * 180, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Reticle following cursor
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.stroke();
  }, []);

  const launchRedwing = () => {
    scanRef.current = performance.now();
    soundEngine.playSonicPing();
    const rect = canvasRef.current.getBoundingClientRect();
    let count = 0;
    targetsRef.current.forEach((tg) => {
      if (Math.hypot(tg.x * rect.width - cursorRef.current.x, tg.y * rect.height - cursorRef.current.y) < 120) {
        tg.locked = true;
      }
      if (tg.locked) count += 1;
    });
    setLockedCount(count);
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="flex flex-wrap justify-between items-center gap-2 text-[10px]">
        <span className="text-sky-300">STEER RETICLE WITH MOUSE · CLICK TO LAUNCH REDWING SCAN</span>
        <span className="text-white font-bold">DRONES LOCKED: {lockedCount}/3</span>
      </div>
      <canvas
        ref={canvasRef}
        onMouseMove={(e) => {
          const rect = canvasRef.current.getBoundingClientRect();
          cursorRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        }}
        onClick={launchRedwing}
        className="w-full h-56 border border-white/15 bg-black cursor-crosshair"
      />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onPointerDown={() => { boostRef.current = true; setBoosting(true); soundEngine.playServo(); }}
          onPointerUp={() => { boostRef.current = false; setBoosting(false); }}
          onPointerLeave={() => { boostRef.current = false; setBoosting(false); }}
          className={`flex-1 py-2.5 border text-[10px] tracking-[0.24em] cursor-pointer select-none ${
            boosting ? 'border-sky-400 bg-sky-500/20 text-white' : 'border-white/20 text-neutral-300'
          }`}
        >
          {boosting ? '[ MACH BOOST ENGAGED ]' : '[ HOLD FOR MACH BOOST ]'}
        </button>
        <button
          type="button"
          onClick={() => {
            targetsRef.current.forEach((t) => { t.locked = false; });
            setLockedCount(0);
          }}
          className="px-4 py-2.5 border border-white/15 text-[10px] text-neutral-400 hover:text-white cursor-pointer"
        >
          RESET DRONES
        </button>
      </div>
    </div>
  );
}
