import React, { useEffect, useRef, useState } from 'react';
import { useHiDpiCanvas } from './useHiDpiCanvas';
import { soundEngine } from '../../utils/soundEngine';

export function DeadpoolShootingScriptLab() {
  const [shots, setShots] = useState([]);
  const [editing, setEditing] = useState(false);
  const [scriptLines, setScriptLines] = useState([
    'INT. VOID BUNKER - DAY',
    'WOLVERINE scowls dramatically while DEADPOOL adjusts the fourth-wall camera.',
    'DEADPOOL: "Wait, why does this Avengers website look cooler than my movie budget?"',
    'SFX: TWO DESERT EAGLES + MAXIMUM EFFORT.',
  ]);
  const [censorX, setCensorX] = useState(210);
  const draggingCensor = useRef(false);

  const fireShot = (e) => {
    if (editing || draggingCensor.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    soundEngine.playGunshot();
    setShots((prev) => [...prev.slice(-18), { id: Date.now() + Math.random(), x, y }]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <span className="text-red-400 tracking-[0.18em]">
          CLICK ANYWHERE ON SCRIPT TO SHOOT BULLET HOLES // SHOTS FIRED: {shots.length}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setEditing((v) => !v);
            }}
            className={`px-3 py-1 border tracking-[0.16em] ${
              editing ? 'border-red-400 bg-red-500/20 text-white' : 'border-white/15 text-neutral-300'
            }`}
          >
            {editing ? 'DONE EDITING' : 'EDIT SCRIPT'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShots([]);
            }}
            className="px-3 py-1 border border-white/15 text-neutral-400 hover:text-white tracking-[0.16em]"
          >
            RESET TIMELINE
          </button>
        </div>
      </div>

      <div
        onPointerDown={fireShot}
        className="relative min-h-[250px] border border-white/10 bg-[#080506] p-6 font-mono text-xs leading-relaxed text-neutral-300 overflow-hidden select-none cursor-crosshair"
      >
        {editing ? (
          <textarea
            value={scriptLines.join('\n')}
            onChange={(e) => setScriptLines(e.target.value.split('\n'))}
            rows={6}
            className="w-full bg-black/80 border border-red-500/40 p-3 text-white font-mono text-xs focus:outline-none"
          />
        ) : (
          <div className="space-y-3 max-w-2xl">
            {scriptLines.map((line, i) => (
              <p key={i} className={i === 2 ? 'text-red-300' : 'text-neutral-300'}>
                {line}
              </p>
            ))}
          </div>
        )}

        {/* Draggable Censor Bar */}
        <div
          onPointerDown={(e) => {
            e.stopPropagation();
            draggingCensor.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!draggingCensor.current) return;
            const parentRect = e.currentTarget.parentElement.getBoundingClientRect();
            setCensorX(Math.max(12, Math.min(parentRect.width - 150, e.clientX - parentRect.left - 65)));
          }}
          onPointerUp={() => {
            draggingCensor.current = false;
          }}
          style={{ left: `${censorX}px` }}
          className="absolute bottom-5 px-4 py-1.5 bg-red-600 text-white text-[10px] tracking-[0.22em] font-bold cursor-ew-resize shadow-lg"
        >
          [ DRAG CENSOR BAR ]
        </div>

        {/* Bullet holes */}
        {shots.map((sh) => (
          <div
            key={sh.id}
            style={{ left: sh.x - 9, top: sh.y - 9 }}
            className="pointer-events-none absolute w-4.5 h-4.5 rounded-full bg-black border-2 border-neutral-500 shadow-[0_0_8px_rgba(220,38,38,0.8)]"
          />
        ))}
      </div>
    </div>
  );
}

export function LokiTvaPruneGame() {
  const [pruned, setPruned] = useState(0);
  const [stability, setStability] = useState(100);

  const tvaRef = useRef({
    branches: [
      { id: 1, x: 140, dir: -1, len: 25, speed: 0.45 },
      { id: 2, x: 310, dir: 1, len: 35, speed: 0.52 },
    ],
    flashes: [],
  });

  useEffect(() => {
    const id = setInterval(() => {
      const bCount = tvaRef.current.branches.filter((b) => b.len > 92).length;
      setStability(Math.max(15, 100 - bCount * 22));
    }, 250);
    return () => clearInterval(id);
  }, []);

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const t = tvaRef.current;
    const midY = height * 0.5;

    ctx.fillStyle = '#030806';
    ctx.fillRect(0, 0, width, height);

    // Redlines
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.38)';
    ctx.setLineDash([6, 6]);
    [28, height - 28].forEach((ry) => {
      ctx.beginPath();
      ctx.moveTo(0, ry);
      ctx.lineTo(width, ry);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Golden Sacred Timeline
    ctx.strokeStyle = '#fbbf24';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 12;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(width, midY);
    ctx.stroke();
    ctx.shadowBlur = 0;

    if (t.branches.length < 4 && Math.random() < 0.018) {
      t.branches.push({
        id: Math.random(),
        x: 60 + Math.random() * (width - 120),
        dir: Math.random() < 0.5 ? -1 : 1,
        len: 10,
        speed: 0.35 + Math.random() * 0.35,
      });
    }

    t.branches.forEach((b) => {
      b.len = Math.min(height * 0.42, b.len + b.speed);
      const endX = b.x + b.len * 0.8;
      const endY = midY + b.dir * b.len;

      ctx.strokeStyle = b.len > height * 0.34 ? '#ef4444' : '#10b981';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(b.x, midY);
      ctx.quadraticCurveTo(b.x + 18, midY + b.dir * b.len * 0.3, endX, endY);
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(endX, endY, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    for (let i = t.flashes.length - 1; i >= 0; i -= 1) {
      const f = t.flashes[i];
      f.r += 4;
      f.alpha -= 0.06;
      if (f.alpha <= 0) t.flashes.splice(i, 1);
      else {
        ctx.strokeStyle = `rgba(16, 185, 129, ${f.alpha})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText('CLICK GREEN/RED NEXUS BRANCHES TO DEPLOY TVA RESET CHARGES BEFORE REDLINE', 14, 20);
  }, []);

  const pruneBranch = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const midY = rect.height * 0.5;
    const t = tvaRef.current;

    const hitIdx = t.branches.findIndex((b) => {
      const endX = b.x + b.len * 0.8;
      const endY = midY + b.dir * b.len;
      return Math.hypot(x - endX, y - endY) < 42 || Math.hypot(x - b.x, y - midY) < 30;
    });

    if (hitIdx !== -1) {
      t.branches.splice(hitIdx, 1);
      t.flashes.push({ x, y, r: 8, alpha: 1 });
      setPruned((p) => p + 1);
      soundEngine.playDecrypt();
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative h-64 w-full border border-white/10 bg-[#030806] overflow-hidden">
        <canvas ref={canvasRef} onPointerDown={pruneBranch} className="w-full h-full cursor-crosshair touch-none" />
      </div>
      <div className="flex items-center justify-between border border-white/10 bg-white/[0.02] px-4 py-2 text-[11px] font-mono">
        <span className="text-emerald-300 tracking-[0.18em]">PRUNED BRANCHES: {pruned}</span>
        <span className="text-amber-300 tracking-[0.18em]">SACRED TIMELINE STABILITY: {stability}%</span>
      </div>
    </div>
  );
}

export function DaredevilSonarArena() {
  const sonarRef = useRef({
    pings: [],
    enemies: [
      { x: 140, y: 80, vx: 0.7, vy: 0.5 },
      { x: 340, y: 170, vx: -0.6, vy: 0.6 },
      { x: 460, y: 95, vx: 0.5, vy: -0.7 },
    ],
  });

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const s = sonarRef.current;
    ctx.fillStyle = '#020202';
    ctx.fillRect(0, 0, width, height);

    s.enemies.forEach((en) => {
      en.x += en.vx;
      en.y += en.vy;
      if (en.x < 30 || en.x > width - 30) en.vx *= -1;
      if (en.y < 36 || en.y > height - 26) en.vy *= -1;
    });

    for (let i = s.pings.length - 1; i >= 0; i -= 1) {
      const p = s.pings[i];
      p.r += 5.2;
      p.alpha -= 0.018;
      if (p.alpha <= 0) {
        s.pings.splice(i, 1);
        continue;
      }

      ctx.strokeStyle = `rgba(220, 38, 38, ${p.alpha})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();

      // Illuminate hidden warehouse pillars & enemy heartbeats near sonar wavefront
      s.enemies.forEach((en) => {
        const dist = Math.hypot(en.x - p.x, en.y - p.y);
        if (Math.abs(dist - p.r) < 36) {
          ctx.fillStyle = `rgba(239, 68, 68, ${Math.min(1, p.alpha * 1.4)})`;
          ctx.beginPath();
          ctx.arc(en.x, en.y, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = '9px monospace';
          ctx.fillText('HEARTBEAT', en.x + 10, en.y + 3);
        }
      });
    }

    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '10px monospace';
    ctx.fillText('PITCH-BLACK SONAR // CLICK TO EMIT RADAR PULSE & LOCATE HOSTILE HEARTBEATS', 14, 22);
  }, []);

  const emitPing = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    sonarRef.current.pings.push({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      r: 6,
      alpha: 0.95,
    });
    soundEngine.playSonicPing();
  };

  return (
    <div className="relative h-68 w-full border border-white/10 bg-[#020202] overflow-hidden">
      <canvas ref={canvasRef} onPointerDown={emitPing} className="w-full h-full cursor-pointer touch-none" />
    </div>
  );
}

const MOON_ALTERS = [
  { name: 'STEVEN GRANT', img: '/images/gallery/moon-knight/1.jpg', desc: 'MUSEUM GIFT SHOP // MR. KNIGHT' },
  { name: 'MARC SPECTOR', img: '/images/gallery/moon-knight/2.jpg', desc: 'KHONSHU AVATAR // CEREMONIAL ARMOR' },
  { name: 'JAKE LOCKLEY', img: '/images/gallery/moon-knight/3.jpg', desc: 'BLACKOUT PROTOCOL // UNSEEN ENFORCER' },
];

export function MoonKnightMirrorDarts() {
  const [splitPct, setSplitPct] = useState(50);
  const [darts, setDarts] = useState([]);
  const imgsRef = useRef([]);

  useEffect(() => {
    MOON_ALTERS.forEach((alt, idx) => {
      const img = new Image();
      img.src = alt.img;
      img.onload = () => {
        imgsRef.current[idx] = img;
      };
    });
  }, []);

  const simRef = useRef({ splitPct: 50, darts: [], dragging: false });
  useEffect(() => {
    simRef.current.splitPct = splitPct;
    simRef.current.darts = darts;
  }, [splitPct, darts]);

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const s = simRef.current;
    const splitX = (s.splitPct / 100) * width;

    ctx.fillStyle = '#07080c';
    ctx.fillRect(0, 0, width, height);

    const drawSlice = (img, xStart, xEnd, fallback) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(xStart, 0, xEnd - xStart, height);
      ctx.clip();
      if (img) {
        const scale = Math.max(width / img.width, height / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, width * 0.5 - dw * 0.5, height * 0.5 - dh * 0.5, dw, dh);
      } else {
        ctx.fillStyle = fallback;
        ctx.fillRect(xStart, 0, xEnd - xStart, height);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.fillRect(xStart, 0, xEnd - xStart, height);
      ctx.restore();
    };

    drawSlice(imgsRef.current[0], 0, splitX, '#111827');
    drawSlice(imgsRef.current[1], splitX, width, '#1e293b');

    // Mirror crack line
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX - 8, height * 0.35);
    ctx.lineTo(splitX + 8, height * 0.65);
    ctx.lineTo(splitX, height);
    ctx.stroke();

    // Embedded Crescent Darts
    s.darts.forEach((d) => {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angle);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 10, -Math.PI * 0.6, Math.PI * 0.6);
      ctx.stroke();
      ctx.restore();
    });

    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '10px monospace';
    ctx.fillText('SLIDE MIRROR OR CLICK TO THROW CRESCENT DARTS', 14, 22);
  }, []);

  return (
    <div className="space-y-4">
      <div className="relative h-68 w-full border border-white/10 bg-[#07080c] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            soundEngine.playSnikt();
            setDarts((prev) => [...prev.slice(-14), { x, y, angle: Math.random() * Math.PI * 2 }]);
          }}
          className="w-full h-full cursor-crosshair touch-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4 border border-white/10 bg-white/[0.02] px-4 py-2.5 text-[11px] font-mono">
        <span className="text-slate-300 tracking-[0.16em]">STEVEN</span>
        <input
          type="range"
          min={10}
          max={90}
          value={splitPct}
          onChange={(e) => setSplitPct(Number(e.target.value))}
          className="flex-1 accent-slate-200"
        />
        <span className="text-slate-300 tracking-[0.16em]">MARC / JAKE</span>
      </div>
    </div>
  );
}

export function WolverineClawHealLab() {
  const [slashCount, setSlashCount] = useState(0);
  const clawRef = useRef({
    drawing: false,
    slashes: [],
    sparks: [],
    lastX: 0,
    lastY: 0,
  });

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const c = clawRef.current;
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, width, height);

    // Brushed steel horizontal grain
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let y = 8; y < height; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Active healing claw gashes
    for (let i = c.slashes.length - 1; i >= 0; i -= 1) {
      const s = c.slashes[i];
      s.heat -= 0.004;
      if (s.heat <= 0) {
        c.slashes.splice(i, 1);
        continue;
      }
      [-8, 0, 8].forEach((offset) => {
        ctx.strokeStyle = s.heat > 0.65 ? `rgba(250, 204, 21, ${s.heat})` : `rgba(226, 232, 240, ${s.heat})`;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = s.heat * 14;
        ctx.lineWidth = 2.6 * s.heat;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1 + offset);
        ctx.lineTo(s.x2, s.y2 + offset);
        ctx.stroke();
      });
      ctx.shadowBlur = 0;
    }

    for (let i = c.sparks.length - 1; i >= 0; i -= 1) {
      const sp = c.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.14;
      sp.life -= 0.04;
      if (sp.life <= 0) c.sparks.splice(i, 1);
      else {
        ctx.fillStyle = `rgba(253, 224, 71, ${sp.life})`;
        ctx.fillRect(sp.x, sp.y, 2.2, 2.2);
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText('SWIPE ACROSS STEEL TO CARVE ADAMANTIUM CLAW MARKS // WATCH HEALING FACTOR SEAL', 14, 22);
  }, []);

  const handleDown = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    clawRef.current.drawing = true;
    clawRef.current.lastX = e.clientX - rect.left;
    clawRef.current.lastY = e.clientY - rect.top;
    e.currentTarget.setPointerCapture(e.pointerId);
    soundEngine.playSnikt();
    setSlashCount((n) => n + 1);
  };

  const handleMove = (e) => {
    const c = clawRef.current;
    if (!c.drawing) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    c.slashes.push({ x1: c.lastX, y1: c.lastY, x2: x, y2: y, heat: 1 });
    for (let i = 0; i < 4; i += 1) {
      c.sparks.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.5) * 5,
        life: 1,
      });
    }
    c.lastX = x;
    c.lastY = y;
  };

  return (
    <div className="space-y-4">
      <div className="relative h-68 w-full border border-white/10 bg-[#09090b] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={() => {
            clawRef.current.drawing = false;
          }}
          className="w-full h-full cursor-crosshair touch-none"
        />
      </div>

      <div className="flex items-center justify-between border border-white/10 bg-white/[0.02] px-4 py-2 text-[11px] font-mono">
        <span className="text-yellow-300 tracking-[0.18em]">ADAMANTIUM STRIKES: {slashCount}</span>
        <span className="text-neutral-400 tracking-[0.16em]">MUTANT HEALING FACTOR // AUTO-SEALING ACTIVE</span>
      </div>
    </div>
  );
}
