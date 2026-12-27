import React, { useEffect, useRef, useState } from 'react';
import { useHiDpiCanvas } from './useHiDpiCanvas';
import { soundEngine } from '../../utils/soundEngine';

export function HulkRageSmashChamber() {
  const [bpm, setBpm] = useState(72);
  const [shattered, setShattered] = useState(false);

  const simRef = useRef({
    bpm: 72,
    shattered: false,
    shards: [],
    cracks: [],
    wavePhase: 0,
  });
  useEffect(() => {
    simRef.current.bpm = bpm;
    simRef.current.shattered = shattered;
  }, [bpm, shattered]);

  useEffect(() => {
    const id = setInterval(() => {
      setBpm((prev) => Math.max(68, prev - 2));
    }, 650);
    return () => clearInterval(id);
  }, []);

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const s = simRef.current;
    const rageRatio = Math.max(0, Math.min(1, (s.bpm - 68) / 172));
    s.wavePhase += 0.06 + rageRatio * 0.18;

    ctx.fillStyle = rageRatio > 0.65 ? '#041207' : '#040805';
    ctx.fillRect(0, 0, width, height);

    // ECG pulse line
    ctx.strokeStyle = rageRatio > 0.6 ? '#22c55e' : '#86efac';
    ctx.lineWidth = 2.2;
    ctx.shadowColor = '#22c55e';
    ctx.shadowBlur = 10 + rageRatio * 14;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 4) {
      const local = (x * 0.04 + s.wavePhase) % (Math.PI * 2);
      const spike = local > 2.6 && local < 3.4 ? Math.sin((local - 2.6) * 8) * (22 + rageRatio * 64) : 0;
      const y = height * 0.5 + spike + (Math.random() - 0.5) * rageRatio * 6;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Glass cracks if shattered
    ctx.strokeStyle = 'rgba(220, 252, 231, 0.72)';
    ctx.lineWidth = 1.4;
    s.cracks.forEach((c) => {
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.ex, c.ey);
      ctx.stroke();
    });

    for (let i = s.shards.length - 1; i >= 0; i -= 1) {
      const sh = s.shards[i];
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.vy += 0.25;
      sh.life -= 0.015;
      if (sh.life <= 0) {
        s.shards.splice(i, 1);
      } else {
        ctx.fillStyle = `rgba(187, 247, 208, ${sh.life})`;
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(sh.x + sh.size, sh.y + 4);
        ctx.lineTo(sh.x + 3, sh.y + sh.size);
        ctx.closePath();
        ctx.fill();
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '10px monospace';
    ctx.fillText(
      `BIO-PULSE: ${Math.round(s.bpm)} BPM // RAPID CLICK PANEL OR HIT SMASH TO BREACH CONTAINMENT`,
      14,
      22
    );
  }, []);

  const spikeRage = () => {
    soundEngine.playHeartbeat();
    setBpm((prev) => Math.min(240, prev + 22));
  };

  const triggerSmash = () => {
    const s = simRef.current;
    soundEngine.playGlassShatter();
    setBpm(240);
    setShattered(true);
    const cx = 240;
    const cy = 130;
    s.cracks = Array.from({ length: 24 }, (_, idx) => {
      const a = (idx / 24) * Math.PI * 2 + Math.random() * 0.2;
      const len = 60 + Math.random() * 200;
      return { x: cx, y: cy, ex: cx + Math.cos(a) * len, ey: cy + Math.sin(a) * len };
    });
    s.shards = Array.from({ length: 28 }, () => ({
      x: cx + (Math.random() - 0.5) * 40,
      y: cy + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 9,
      vy: (Math.random() - 0.7) * 8,
      size: 6 + Math.random() * 10,
      life: 1,
    }));
  };

  const calmDown = () => {
    soundEngine.playClick();
    setBpm(72);
    setShattered(false);
    simRef.current.cracks = [];
    simRef.current.shards = [];
  };

  return (
    <div className="space-y-4">
      <div className="relative h-68 w-full border border-white/10 bg-[#040805] overflow-hidden">
        <canvas ref={canvasRef} onPointerDown={spikeRage} className="w-full h-full cursor-pointer touch-none" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-white/[0.02] px-4 py-2.5 text-[11px] font-mono">
        <span className={bpm >= 200 ? 'text-emerald-300 tracking-[0.18em]' : 'text-neutral-300 tracking-[0.18em]'}>
          {bpm >= 200 ? 'TRANSFORMATION THRESHOLD BREACHED' : shattered ? 'GLASS BREACHED' : 'BANNER STABILIZED'} —{' '}
          {bpm} BPM
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={triggerSmash}
            className="px-3.5 py-1.5 border border-emerald-400/60 bg-emerald-500/20 text-emerald-200 tracking-[0.18em]"
          >
            SMASH
          </button>
          <button
            type="button"
            onClick={calmDown}
            className="px-3.5 py-1.5 border border-white/15 text-neutral-300 hover:text-white tracking-[0.18em]"
          >
            LULLABY // REPAIR
          </button>
        </div>
      </div>
    </div>
  );
}

const ARROW_TIPS = ['EXPLOSIVE', 'EMP', 'GRAPPLE', 'PYM SHRINK'];

export function HawkeyeBowRange() {
  const [tip, setTip] = useState('EXPLOSIVE');
  const [hits, setHits] = useState(0);
  const tipRef = useRef(tip);
  useEffect(() => {
    tipRef.current = tip;
  }, [tip]);

  const bowRef = useRef({
    drawing: false,
    pullX: 64,
    pullY: 135,
    arrows: [],
    drones: [
      { x: 380, y: 70, vy: 1.2 },
      { x: 470, y: 150, vy: -1.4 },
    ],
    blasts: [],
  });

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const b = bowRef.current;
    const anchorX = 64;
    const anchorY = height * 0.55;

    ctx.fillStyle = '#06040a';
    ctx.fillRect(0, 0, width, height);

    // Drones
    b.drones.forEach((d) => {
      d.y += d.vy;
      if (d.y < 36 || d.y > height - 30) d.vy *= -1;
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(d.x, d.y, 5, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Bowstring & predictive trajectory arc
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY - 38);
    ctx.lineTo(b.drawing ? b.pullX : anchorX, b.drawing ? b.pullY : anchorY);
    ctx.lineTo(anchorX, anchorY + 38);
    ctx.stroke();

    if (b.drawing) {
      const vx = (anchorX - b.pullX) * 0.28;
      const vy = (anchorY - b.pullY) * 0.28;
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.45)';
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      let px = anchorX;
      let py = anchorY;
      let pvy = vy;
      ctx.moveTo(px, py);
      for (let step = 0; step < 26; step += 1) {
        px += vx;
        py += pvy;
        pvy += 0.22;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Arrows in flight
    for (let i = b.arrows.length - 1; i >= 0; i -= 1) {
      const arr = b.arrows[i];
      arr.x += arr.vx;
      arr.y += arr.vy;
      arr.vy += 0.22;
      ctx.strokeStyle = '#f3e8ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(arr.x, arr.y);
      ctx.lineTo(arr.x - arr.vx * 1.4, arr.y - arr.vy * 1.4);
      ctx.stroke();

      let removed = false;
      b.drones.forEach((d) => {
        if (Math.hypot(arr.x - d.x, arr.y - d.y) < 22) {
          b.blasts.push({ x: d.x, y: d.y, r: 6, alpha: 1 });
          d.y = 40 + Math.random() * (height - 80);
          setHits((prev) => prev + 1);
          soundEngine.playClang(1.25);
          removed = true;
        }
      });

      if (removed || arr.x > width + 20 || arr.y > height + 20) {
        b.arrows.splice(i, 1);
      }
    }

    for (let i = b.blasts.length - 1; i >= 0; i -= 1) {
      const bl = b.blasts[i];
      bl.r += 4;
      bl.alpha -= 0.05;
      if (bl.alpha <= 0) b.blasts.splice(i, 1);
      else {
        ctx.strokeStyle = `rgba(192, 132, 252, ${bl.alpha})`;
        ctx.beginPath();
        ctx.arc(bl.x, bl.y, bl.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText(`HOLD & PULL LEFT TO AIM RECURVE BOW // TIP: ${tipRef.current}`, 14, 22);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <div className="flex flex-wrap gap-2">
          {ARROW_TIPS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTip(t);
              }}
              className={`px-3 py-1.5 text-[11px] font-mono tracking-[0.16em] border ${
                tip === t
                  ? 'border-purple-400 bg-purple-500/15 text-white'
                  : 'border-white/10 text-neutral-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <span className="text-[11px] font-mono text-purple-300 tracking-[0.18em]">TARGET HITS: {hits}</span>
      </div>

      <div className="relative h-68 w-full border border-white/10 bg-[#06040a] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            bowRef.current.drawing = true;
            bowRef.current.pullX = Math.min(rect.width * 0.35, e.clientX - rect.left);
            bowRef.current.pullY = e.clientY - rect.top;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!bowRef.current.drawing) return;
            const rect = e.currentTarget.getBoundingClientRect();
            bowRef.current.pullX = Math.max(10, Math.min(90, e.clientX - rect.left));
            bowRef.current.pullY = e.clientY - rect.top;
          }}
          onPointerUp={(e) => {
            if (!bowRef.current.drawing) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const anchorX = 64;
            const anchorY = rect.height * 0.55;
            bowRef.current.arrows.push({
              x: anchorX,
              y: anchorY,
              vx: Math.max(4, (anchorX - bowRef.current.pullX) * 0.28),
              vy: (anchorY - bowRef.current.pullY) * 0.28,
            });
            bowRef.current.drawing = false;
            soundEngine.playBowRelease();
          }}
          className="w-full h-full cursor-crosshair touch-none"
        />
      </div>
    </div>
  );
}

export function AntManScaleChamber() {
  const [scaleSlider, setScaleSlider] = useState(50);
  const scaleRef = useRef(50);
  useEffect(() => {
    scaleRef.current = scaleSlider;
  }, [scaleSlider]);

  const canvasRef = useHiDpiCanvas((ctx, width, height, now) => {
    const val = scaleRef.current;
    ctx.fillStyle = '#070406';
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.55;

    if (val > 72) {
      // Quantum realm subatomic swirling rings
      const sub = (val - 72) / 28;
      for (let i = 0; i < 16; i += 1) {
        ctx.strokeStyle = `rgba(244, 63, 94, ${0.18 + sub * 0.45})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(
          cx,
          cy,
          28 + i * 16 + Math.sin(now * 0.005 + i) * 8,
          12 + i * 7,
          now * 0.0008 + i * 0.2,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
    }

    // Suit silhouette scaling smoothly from Giant (left) -> Macro -> Ant -> Quantum
    const suitSize = Math.max(6, 175 * Math.pow(0.955, val));
    ctx.fillStyle = '#f43f5e';
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - suitSize * 0.24, cy - suitSize * 0.48, suitSize * 0.48, suitSize * 0.85, 6);
    ctx.fill();
    ctx.stroke();

    // Reference ferry / ruler scale beside Scott
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(width * 0.16, cy + 68);
    ctx.lineTo(width * 0.84, cy + 68);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '10px monospace';
    const tier =
      val < 22
        ? 'GIANT-MAN // 65 FT CLASS'
        : val < 48
          ? 'MACRO HUMAN // 5 FT 10 IN'
          : val < 75
            ? 'ANT-SCALE // 0.5 INCH'
            : 'QUANTUM REALM // SUB-ATOMIC';
    ctx.fillText(`PYM PARTICLE REGULATOR // ${tier}`, 14, 22);
  }, []);

  return (
    <div className="space-y-4">
      <div className="relative h-64 w-full border border-white/10 bg-[#070406] overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>

      <div className="flex flex-wrap items-center gap-4 border border-white/10 bg-white/[0.02] px-4 py-2.5 text-[11px] font-mono">
        <span className="text-rose-400 tracking-[0.16em]">GIANT</span>
        <input
          type="range"
          min={0}
          max={100}
          value={scaleSlider}
          onChange={(e) => {
            setScaleSlider(Number(e.target.value));
            soundEngine.playServo();
          }}
          className="flex-1 accent-rose-500"
        />
        <span className="text-rose-400 tracking-[0.16em]">QUANTUM</span>
      </div>
    </div>
  );
}

export function VisionPhaseBeamArena() {
  const [phasing, setPhasing] = useState(false);
  const [destroyed, setDestroyed] = useState(0);

  const arenaRef = useRef({
    phasing: false,
    cursorX: 340,
    cursorY: 130,
    firing: false,
    drones: [
      { x: 360, y: 70 },
      { x: 430, y: 185 },
      { x: 480, y: 110 },
    ],
    enemyBolts: [],
  });
  useEffect(() => {
    arenaRef.current.phasing = phasing;
  }, [phasing]);

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const a = arenaRef.current;
    const vx = 72;
    const vy = height * 0.52;

    ctx.fillStyle = '#070604';
    ctx.fillRect(0, 0, width, height);

    if (Math.random() < 0.045) {
      a.enemyBolts.push({ x: width - 30, y: 40 + Math.random() * (height - 80), vx: -5 });
    }

    for (let i = a.enemyBolts.length - 1; i >= 0; i -= 1) {
      const b = a.enemyBolts[i];
      b.x += b.vx;
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(b.x, b.y, 16, 3);
      if (b.x < -20) a.enemyBolts.splice(i, 1);
    }

    // Vision node
    ctx.save();
    ctx.globalAlpha = a.phasing ? 0.28 : 1;
    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(vx, vy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Mind Stone Beam
    if (a.firing && !a.phasing) {
      ctx.strokeStyle = '#facc15';
      ctx.shadowColor = '#eab308';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(vx + 16, vy - 4);
      ctx.lineTo(a.cursorX, a.cursorY);
      ctx.stroke();
      ctx.shadowBlur = 0;

      a.drones.forEach((d) => {
        if (Math.hypot(a.cursorX - d.x, a.cursorY - d.y) < 26) {
          d.x = 240 + Math.random() * (width - 280);
          d.y = 40 + Math.random() * (height - 80);
          setDestroyed((prev) => prev + 1);
          soundEngine.playServo();
        }
      });
    }

    a.drones.forEach((d) => {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 15, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText(
      `HOLD CLICK TO FIRE MIND STONE BEAM // HOLD PHASE DENSITY TO PASS THROUGH FIRE`,
      14,
      22
    );
  }, []);

  return (
    <div className="space-y-4">
      <div className="relative h-64 w-full border border-white/10 bg-[#070604] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            arenaRef.current.cursorX = e.clientX - rect.left;
            arenaRef.current.cursorY = e.clientY - rect.top;
          }}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            arenaRef.current.cursorX = e.clientX - rect.left;
            arenaRef.current.cursorY = e.clientY - rect.top;
            arenaRef.current.firing = true;
            soundEngine.playHeroSignature({ id: 'vision' });
          }}
          onPointerUp={() => {
            arenaRef.current.firing = false;
          }}
          onPointerLeave={() => {
            arenaRef.current.firing = false;
          }}
          className="w-full h-full cursor-crosshair touch-none"
        />
      </div>

      <div className="flex items-center justify-between border border-white/10 bg-white/[0.02] px-4 py-2.5 text-[11px] font-mono">
        <button
          type="button"
          onPointerDown={() => setPhasing(true)}
          onPointerUp={() => setPhasing(false)}
          onPointerLeave={() => setPhasing(false)}
          className={`px-4 py-1.5 border tracking-[0.18em] ${
            phasing ? 'border-cyan-400 bg-cyan-500/20 text-white' : 'border-yellow-400/50 text-yellow-200'
          }`}
        >
          {phasing ? 'INTANGIBLE PHASE ACTIVE' : 'HOLD TO PHASE DENSITY'}
        </button>
        <span className="text-yellow-300 tracking-[0.18em]">DRONES VAPORIZED: {destroyed}</span>
      </div>
    </div>
  );
}
