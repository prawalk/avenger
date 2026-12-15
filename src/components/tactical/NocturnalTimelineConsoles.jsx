import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../../utils/soundEngine';

// 17. LOKI: TVA TEMPAD // SACRED TIMELINE & NEXUS MONITOR
const INITIAL_BRANCHES = [
  { id: 'b1', x: 32, dir: -1, growth: 48, label: 'MONGOLIA DESERT TELEPORT' },
  { id: 'b2', x: 58, dir: 1, growth: 72, label: 'LAMENTIS-1 NEXUS EVENT' },
  { id: 'b3', x: 80, dir: -1, growth: 61, label: 'ROXON MALL VARIANCE' },
];

export function LokiTvaTimelineConsole() {
  const [branches, setBranches] = useState(INITIAL_BRANCHES);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let phase = 0;

    const render = () => {
      const w = (canvas.width = canvas.clientWidth || 440);
      const h = (canvas.height = canvas.clientHeight || 190);
      ctx.clearRect(0, 0, w, h);

      // Redlines at top and bottom
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.lineTo(w, 26);
      ctx.moveTo(0, h - 26);
      ctx.lineTo(w, h - 26);
      ctx.stroke();
      ctx.setLineDash([]);

      // Glowing emerald Sacred Timeline stream
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const y = h / 2 + Math.sin(x * 0.02 + phase) * 5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Sprouting Nexus variance branches
      branches.forEach((b) => {
        const startX = (b.x / 100) * w;
        const startY = h / 2;
        const endX = startX + 75;
        const endY = startY + b.dir * (b.growth * 0.65);

        ctx.strokeStyle = b.growth > 65 ? '#f59e0b' : '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(startX + 25, startY + b.dir * 12, endX, endY);
        ctx.stroke();

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(endX, endY, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });

      phase += 0.04;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [branches]);

  const pruneBranch = (id) => {
    soundEngine.playDecrypt();
    setBranches((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#05080f] p-4">
        <div className="flex justify-between text-[10px] text-amber-300 mb-2">
          <span>TVA TEMPAD // SACRED TIMELINE MONITOR</span>
          <span>ACTIVE VARIANCES: {branches.length}</span>
        </div>
        <canvas ref={canvasRef} className="w-full h-48 rounded-lg border border-slate-800 bg-black" />
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#07090e] p-5 flex flex-col justify-between gap-3">
        <div className="space-y-2.5">
          <div className="text-[10px] text-slate-400">REDLINE BRANCH QUEUE</div>
          {branches.length > 0 ? (
            branches.map((b) => (
              <div key={b.id} className="p-2.5 rounded-lg bg-black/55 border border-slate-800 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] text-amber-300 font-bold truncate">{b.label}</div>
                  <div className="text-[9px] text-slate-500">REDLINE PROXIMITY: {b.growth}%</div>
                </div>
                <button
                  type="button"
                  onClick={() => pruneBranch(b.id)}
                  className="shrink-0 px-2.5 py-1 rounded border border-amber-400/50 bg-amber-500/15 text-[9px] text-amber-200 cursor-pointer"
                >
                  PRUNE
                </button>
              </div>
            ))
          ) : (
            <div className="p-4 rounded-lg bg-emerald-950/30 border border-emerald-500/40 text-xs text-emerald-300 text-center">
              SACRED TIMELINE STABILIZED // ZERO REDLINE BREACHES
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setBranches(INITIAL_BRANCHES);
          }}
          className="w-full py-2 rounded-lg border border-slate-700 bg-slate-900 text-[10px] text-slate-300 cursor-pointer"
        >
          [ RESCAN TEMPORAL LOOM ]
        </button>
      </div>
    </div>
  );
}

// 18. DAREDEVIL: ACOUSTIC ECHOLOCATION RADAR ("WORLD ON FIRE")
const HIDDEN_SIGNATURES = [
  { x: 0.24, y: 0.36, label: 'HEARTBEAT: 88 BPM // ROOFTOP SENTRY' },
  { x: 0.68, y: 0.28, label: 'RELOAD CLICK // SKYLIGHT EAST' },
  { x: 0.54, y: 0.72, label: 'FOOTSTEP PAIR // ALLEY ENTRANCE' },
];

export function DaredevilAcousticRadar() {
  const [lastEcho, setLastEcho] = useState('CLICK OR MOVE INSIDE RADAR TO EMIT ACOUSTIC PING');
  const canvasRef = useRef(null);
  const pulsesRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const render = () => {
      const w = (canvas.width = canvas.clientWidth || 460);
      const h = (canvas.height = canvas.clientHeight || 220);
      ctx.fillStyle = '#020204';
      ctx.fillRect(0, 0, w, h);

      // Update & draw expanding crimson sonar waves
      pulsesRef.current = pulsesRef.current.filter((p) => p.r < p.maxR);

      pulsesRef.current.forEach((p) => {
        p.r += 4.2;
        const alpha = Math.max(0, 1 - p.r / p.maxR);
        ctx.strokeStyle = `rgba(220, 38, 38, ${alpha})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.stroke();

        // Briefly illuminate hidden rooftop walls & enemy signatures near wavefront
        HIDDEN_SIGNATURES.forEach((sig) => {
          const sx = sig.x * w;
          const sy = sig.y * h;
          const dist = Math.hypot(sx - p.x, sy - p.y);
          if (Math.abs(dist - p.r) < 38) {
            ctx.fillStyle = `rgba(248, 113, 113, ${alpha})`;
            ctx.beginPath();
            ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeRect(sx - 18, sy - 14, 36, 28);
          }
        });
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  const emitPing = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pulsesRef.current.push({ x, y, r: 4, maxR: 230 });

    const w = rect.width;
    const h = rect.height;
    const hit = HIDDEN_SIGNATURES.find(
      (s) => Math.hypot(s.x * w - x, s.y * h - y) < 85
    );
    if (hit) setLastEcho(hit.label);
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="flex justify-between text-[10px]">
        <span className="text-rose-400">ACOUSTIC ECHOLOCATION CANVAS (&quot;WORLD ON FIRE&quot;)</span>
        <span className="text-slate-300">{lastEcho}</span>
      </div>
      <canvas
        ref={canvasRef}
        onClick={(e) => {
          soundEngine.playHover(340);
          emitPing(e);
        }}
        onMouseMove={(e) => {
          if (pulsesRef.current.length < 3) emitPing(e);
        }}
        className="w-full h-56 rounded-xl border border-rose-900/40 bg-black cursor-crosshair"
      />
    </div>
  );
}

// 19. MOON KNIGHT: KHONSHU LUNAR PHASE & ALTER SYNCHRONIZATION
const ALTERS = [
  { id: 'marc', name: 'MARC SPECTOR', role: 'TACTICAL COMBAT AVATAR', phase: 'FULL ECLIPSE', log: 'Scarab compass locked to Ammit tomb sector; ceremonial armor synced.' },
  { id: 'steven', name: 'STEVEN GRANT', role: 'EGYPTOLOGY // MR. KNIGHT', phase: 'CRESCENT', log: 'Heliopolis Ennead glyphs cross-referenced with British Museum manifest.' },
  { id: 'jake', name: 'JAKE LOCKLEY', role: 'CLASSIFIED BLACKOUT LOG', phase: 'BLOOD MOON', log: '[REDACTED] Diplomatic sedan extraction completed cleanly across Cairo.' },
];

export function MoonKnightAlterConsole() {
  const [alterIdx, setAlterIdx] = useState(0);
  const alter = ALTERS[alterIdx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#05080f] p-5 flex flex-col items-center justify-center">
        <svg viewBox="0 0 160 160" className="w-36 h-36">
          <circle cx="80" cy="80" r="62" fill="none" stroke="#334155" strokeWidth="1.5" />
          <path
            d="M88,26 A54,54 0 1,0 88,134 A40,54 0 1,1 88,26 Z"
            fill="rgba(226,232,240,0.22)"
            stroke="#e2e8f0"
            strokeWidth="1.8"
          />
        </svg>
        <div className="text-[10px] text-slate-300 mt-2">KHONSHU PHASE // {alter.phase}</div>
      </div>

      <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#07090e] p-5 space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {ALTERS.map((a, i) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setAlterIdx(i);
              }}
              className={`p-2.5 rounded-lg border text-left text-[10px] cursor-pointer ${
                alterIdx === i
                  ? 'border-slate-300 bg-slate-800 text-white font-bold'
                  : 'border-slate-800 bg-slate-950 text-slate-400'
              }`}
            >
              <div>{a.name.split(' ')[0]}</div>
              <div className="text-[8px] text-slate-400 truncate mt-0.5">{a.phase}</div>
            </button>
          ))}
        </div>

        <div className="p-4 rounded-lg bg-black/60 border border-slate-800 space-y-1.5">
          <div className="text-[10px] text-sky-300">{alter.role}</div>
          <p className="text-xs text-slate-200 leading-relaxed">{alter.log}</p>
        </div>
      </div>
    </div>
  );
}

// 20. WOLVERINE: WEAPON X ADAMANTIUM & CELLULAR REGENERATION LAB
export function WolverineHealingConsole() {
  const [tissuePct, setTissuePct] = useState(100);

  useEffect(() => {
    if (tissuePct >= 100) return;
    const t = setInterval(() => {
      setTissuePct((p) => Math.min(100, p + 4));
    }, 180);
    return () => clearInterval(t);
  }, [tissuePct]);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#07090e] p-5 font-mono-hud space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <div className="text-[10px] text-amber-300">ALKALI LAKE // WEAPON X TELEMETRY</div>
          <h4 className="font-display text-sm sm:text-base font-bold text-white">
            ADAMANTIUM SKELETAL &amp; CELLULAR REGENERATION LAB
          </h4>
        </div>
        <span className="text-xs text-emerald-300 font-bold">
          {tissuePct < 100 ? `HEALING ACTIVE: ${tissuePct}%` : 'TISSUE 100% INTACT'}
        </span>
      </div>

      <div>
        <div className="flex justify-between text-[10px] mb-1.5">
          <span className="text-slate-400">CELLULAR REGENERATION CURVE</span>
          <span className="text-amber-300 font-bold">{tissuePct}%</span>
        </div>
        <div className="h-3 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
          <div
            className="h-full bg-amber-400 transition-all duration-150"
            style={{ width: `${tissuePct}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="p-3 rounded-lg bg-black/50 border border-slate-800">
          <div className="text-[9px] text-slate-500">SKELETAL INTEGRITY</div>
          <div className="text-white font-bold mt-1">100.0% PURE ADAMANTIUM</div>
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playHover(360);
            setTissuePct(28);
          }}
          className="p-3 rounded-lg border border-rose-500/50 bg-rose-950/35 text-rose-200 font-bold cursor-pointer"
        >
          [ SIMULATE COMBAT TRAUMA ]
        </button>
        <div className="p-3 rounded-lg bg-black/50 border border-slate-800">
          <div className="text-[9px] text-slate-500">CLAW EXTENSION TIME</div>
          <div className="text-amber-300 font-bold mt-1">0.04s // SNIKT READY</div>
        </div>
      </div>
    </div>
  );
}

// 21. DEADPOOL: CABLE'S TIME-SLIDE DEVICE & SCRIPT OVERRIDE
const TIME_JUMPS = [
  { id: '2018-vanessa', coord: '2018.05 // MANHATTAN APARTMENT', note: 'Saved Vanessa. Also casually ignored 14 TVA temporal warnings.' },
  { id: '2009-origins', coord: '2009.04 // THREE MILE ISLAND', note: 'Cleaned up the timeline. Zero regret about that mute mercenary.' },
  { id: '2024-void', coord: 'VOID-00 // EARTH-10005 NEXUS', note: 'Diagnostic note: Anchor Being Logan located; cue Madonna needle drop.' },
];

export function DeadpoolTimeSlideConsole() {
  const [jumpIdx, setJumpIdx] = useState(2);
  const jump = TIME_JUMPS[jumpIdx];

  return (
    <div className="rounded-xl border border-slate-800 bg-[#07090e] p-5 font-mono-hud space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <div className="text-[10px] text-rose-400">DAMAGED FUTURISTIC WRIST UNIT // DOPINDER TAPE</div>
          <h4 className="font-display text-sm sm:text-base font-bold text-white">
            CABLE&apos;S TIME-SLIDE DEVICE &amp; SCRIPT OVERRIDE
          </h4>
        </div>
        <span className="px-2.5 py-1 rounded border border-rose-500/40 bg-rose-950/30 text-[10px] text-rose-200">
          CHARGES REMAINING: 01
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {TIME_JUMPS.map((j, i) => (
          <button
            key={j.id}
            type="button"
            onClick={() => {
              soundEngine.playDecrypt();
              setJumpIdx(i);
            }}
            className={`p-3 rounded-lg border text-left text-[10px] cursor-pointer ${
              jumpIdx === i
                ? 'border-rose-400 bg-rose-950/35 text-white font-bold'
                : 'border-slate-800 bg-black/50 text-slate-400'
            }`}
          >
            {j.coord}
          </button>
        ))}
      </div>

      <div className="p-3.5 rounded-lg bg-black/60 border border-slate-800 text-xs text-slate-200">
        <div className="text-[9px] text-amber-300 mb-1">DEVICE LOG // {jump.coord}</div>
        {jump.note}
      </div>
    </div>
  );
}
