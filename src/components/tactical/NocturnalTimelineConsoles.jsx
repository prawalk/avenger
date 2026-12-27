import React, { useEffect, useRef, useState } from 'react';
import { useHiDpiCanvas } from './useHiDpiCanvas';
import { soundEngine } from '../../utils/soundEngine';

// DEADPOOL — INTERACTIVE "PEEL THE WEBSITE" FOURTH-WALL BREAK
export function DeadpoolFourthWallPeel() {
  const [peelPct, setPeelPct] = useState(0);
  const [redactedIds, setRedactedIds] = useState({});
  const [cards, setCards] = useState([
    { id: 'c1', label: 'BUDGET CUT CUE CARD', sliced: false },
    { id: 'c2', label: 'NO RYAN REYNOLDS STUNT DOUBLE', sliced: false },
    { id: 'c3', label: 'CAMEO NDA WAIVER #404', sliced: false },
  ]);

  const swipeStartRef = useRef({ x: 0, y: 0, active: false });

  return (
    <div className="space-y-4 font-mono-hud">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-black/70 px-4 py-2.5 text-[10px]">
        <span className="text-red-400">DRAG CORNER PEEL TO EXPOSE SOURCE // SWIPE FAST TO SLICE CUE CARDS</span>
        <div className="flex items-center gap-3">
          <span className="text-neutral-400">PEEL: {peelPct}%</span>
          <input
            type="range"
            min={0}
            max={100}
            value={peelPct}
            onChange={(e) => setPeelPct(Number(e.target.value))}
            className="w-28 accent-red-500"
          />
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPeelPct(0);
              setRedactedIds({});
              setCards((prev) => prev.map((c) => ({ ...c, sliced: false })));
            }}
            className="px-2.5 py-1 border border-white/15 text-neutral-300 hover:text-white cursor-pointer"
          >
            RESET
          </button>
        </div>
      </div>

      {/* Layered Peel Container */}
      <div
        onPointerDown={(e) => {
          swipeStartRef.current = { x: e.clientX, y: e.clientY, active: true };
        }}
        onPointerUp={() => {
          swipeStartRef.current.active = false;
        }}
        className="relative min-h-[250px] border border-white/15 bg-[#040608] overflow-hidden select-none"
      >
        {/* Underneath Layer: Mocked Leaked HTML / Script Source */}
        <div className="p-5 text-[11px] text-emerald-300/80 space-y-1.5 font-mono-hud">
          <div className="text-neutral-500">{'<!-- LEAKED REACT SOURCE // DEADPOOL_OVERRIDE.JSX -->'}</div>
          <div>{'<Dossier hero="wade-wilson" fourthWallBroken={true}>'}</div>
          <div className="pl-4">{'const budget = "spent_on_hugh_jackman_cameo";'}</div>
          <div className="pl-4 text-red-400">{'// TODO: tell viewer to check out Loki\'s Yggdrasil tree'}</div>
          <div>{'</Dossier>'}</div>
        </div>

        {/* Top Layer: Clipped Diagonal Page Corner Peeling Away */}
        <div
          style={{
            clipPath: `polygon(0 0, ${100 - peelPct * 0.9}% 0, 100% ${peelPct * 0.9}%, 100% 100%, 0 100%)`,
          }}
          className="absolute inset-0 bg-[#090405] p-5 flex flex-col justify-between transition-[clip-path] duration-75"
        >
          <div className="flex flex-wrap gap-3 text-xs">
            {['WEAPON_X_DNA', 'TVA_TEMPAD_STOLEN', 'CHIMICHANGA_SUPPLY'].map((lbl) => {
              const isRedacted = Boolean(redactedIds[lbl]);
              return (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setRedactedIds((p) => ({ ...p, [lbl]: !isRedacted }));
                  }}
                  className={`px-3 py-1.5 border cursor-pointer ${
                    isRedacted
                      ? 'bg-red-600 border-red-400 text-red-600 line-through'
                      : 'bg-black/70 border-white/15 text-neutral-200 hover:border-red-400'
                  }`}
                >
                  {isRedacted ? '[ REDACTED BY WADE ]' : lbl}
                </button>
              );
            })}
          </div>

          {/* Sliceable Floating Cue Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
            {cards.map((card) => (
              <div
                key={card.id}
                onPointerMove={(e) => {
                  if (!card.sliced && swipeStartRef.current.active) {
                    const dist = Math.hypot(e.clientX - swipeStartRef.current.x, e.clientY - swipeStartRef.current.y);
                    if (dist > 18) {
                      soundEngine.playSnikt();
                      setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, sliced: true } : c)));
                    }
                  }
                }}
                onClick={() => {
                  if (!card.sliced) {
                    soundEngine.playSnikt();
                    setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, sliced: true } : c)));
                  }
                }}
                className="relative p-3 border border-white/15 bg-black/80 cursor-crosshair overflow-hidden"
              >
                <div
                  className={`text-[10px] tracking-[0.14em] transition-transform duration-300 ${
                    card.sliced ? 'text-red-400 -rotate-3 translate-y-1 opacity-55 line-through' : 'text-white'
                  }`}
                >
                  {card.label}
                </div>
                {card.sliced && (
                  <div className="mt-1 text-[9px] text-neutral-400">SLICED CLEANLY IN HALF</div>
                )}
              </div>
            ))}
          </div>

          <div className="text-[10px] text-neutral-500 mt-3">
            CLICK LABELS TO SLAP REDACTION TAPE // SWIPE ACROSS CUE CARDS WITH KATANA
          </div>
        </div>
      </div>
    </div>
  );
}

// LOKI — INTERACTIVE "YGGDRASIL — TREE OF STORIES" WEAVING SANDBOX
const CANOPY_BRANCHES = [
  { id: 'asgard', label: 'ASGARD', xPct: 0.22, yPct: 0.24 },
  { id: 'ny', label: 'NEW YORK 2012', xPct: 0.34, yPct: 0.16 },
  { id: 'sacred', label: 'SACRED TIMELINE', xPct: 0.5, yPct: 0.12 },
  { id: 'lamentis', label: 'LAMENTIS', xPct: 0.66, yPct: 0.18 },
  { id: 'citadel', label: 'CITADEL', xPct: 0.78, yPct: 0.26 },
  { id: 'tva', label: 'TVA', xPct: 0.84, yPct: 0.38 },
];

export function LokiYggdrasilTree() {
  const [wovenCount, setWovenCount] = useState(4);
  const [activeBranchLabel, setActiveBranchLabel] = useState('HOVER OR CLICK CANOPY BRANCH TO PULSE');
  const [channeling, setChanneling] = useState(false);

  const treeRef = useRef({
    woven: 4,
    channeling: false,
    draggingId: null,
    selectedBranch: null,
    sapPulses: [],
    looseStrands: [
      { id: 1, x: 78, y: 215, homeX: 78, homeY: 215, woven: false },
      { id: 2, x: 118, y: 235, homeX: 118, homeY: 235, woven: false },
      { id: 3, x: 430, y: 222, homeX: 430, homeY: 222, woven: false },
      { id: 4, x: 472, y: 205, homeX: 472, homeY: 205, woven: false },
    ],
  });

  useEffect(() => {
    treeRef.current.channeling = channeling;
  }, [channeling]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
        setChanneling(true);
      }
    };
    const onKeyUp = (e) => {
      if (e.code === 'Space') setChanneling(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const canvasRef = useHiDpiCanvas((ctx, width, height, now) => {
    const s = treeRef.current;
    const t = now * 0.001;
    const trunkX = width * 0.5;
    const rootY = height - 10;

    ctx.fillStyle = '#030705';
    ctx.fillRect(0, 0, width, height);

    // Core trunk luminous halo
    const surge = s.channeling ? 1.5 : 1;
    const halo = ctx.createRadialGradient(trunkX, height * 0.62, 6, trunkX, height * 0.55, 110 * surge);
    halo.addColorStop(0, s.channeling ? 'rgba(52, 211, 153, 0.36)' : 'rgba(16, 185, 129, 0.16)');
    halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);

    // Draw canopy branches from root through trunk to each named canopy point
    CANOPY_BRANCHES.forEach((br, idx) => {
      const bx = width * br.xPct;
      const by = height * br.yPct;
      const isSelected = s.selectedBranch === br.id;

      ctx.strokeStyle = isSelected || s.channeling ? '#f5d06f' : idx % 2 === 0 ? '#10b981' : '#d4af37';
      ctx.lineWidth = isSelected || s.channeling ? 2.4 : 1.3;
      ctx.globalAlpha = isSelected || s.channeling ? 0.95 : 0.65;
      ctx.beginPath();
      ctx.moveTo(trunkX + (idx - 2.5) * 8, rootY);
      ctx.bezierCurveTo(trunkX, height * 0.62, trunkX + (bx - trunkX) * 0.35, height * 0.4, bx, by);
      ctx.stroke();

      // Crown node
      ctx.fillStyle = isSelected ? '#fef08a' : '#34d399';
      ctx.beginPath();
      ctx.arc(bx, by, isSelected ? 6 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    // Draw extra golden woven strands added by user
    s.looseStrands.forEach((st, idx) => {
      if (st.woven) {
        const bx = width * (0.16 + idx * 0.22);
        const by = height * 0.22;
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(trunkX, rootY);
        ctx.quadraticCurveTo(trunkX, height * 0.5, bx, by);
        ctx.stroke();
      } else {
        // Flickering loose grey strand near roots waiting to be dragged to core trunk
        ctx.strokeStyle = `rgba(148, 163, 184, ${0.45 + 0.3 * Math.sin(t * 6 + idx)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(st.homeX, rootY);
        ctx.quadraticCurveTo(st.homeX + 10, st.y + 18, st.x, st.y);
        ctx.stroke();

        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(st.x, st.y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Sap pulses traveling upward
    for (let i = s.sapPulses.length - 1; i >= 0; i--) {
      const p = s.sapPulses[i];
      p.prog += 0.032;
      if (p.prog >= 1) s.sapPulses.splice(i, 1);
      else {
        const px = trunkX + (p.tx - trunkX) * p.prog;
        const py = rootY + (p.ty - rootY) * p.prog;
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '10px monospace';
    ctx.fillText('DRAG GREY DYING STRANDS INTO CORE TRUNK TO WEAVE // CLICK CANOPY NODES', 14, 22);
  }, []);

  return (
    <div className="space-y-4 font-mono-hud">
      <div className="relative h-72 w-full border border-white/10 bg-[#030705] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const s = treeRef.current;

            const loose = s.looseStrands.find((st) => !st.woven && Math.hypot(st.x - x, st.y - y) < 26);
            if (loose) {
              s.draggingId = loose.id;
              e.currentTarget.setPointerCapture(e.pointerId);
              return;
            }

            const br = CANOPY_BRANCHES.find(
              (b) => Math.hypot(rect.width * b.xPct - x, rect.height * b.yPct - y) < 26
            );
            if (br) {
              s.selectedBranch = br.id;
              s.sapPulses.push({ tx: rect.width * br.xPct, ty: rect.height * br.yPct, prog: 0 });
              setActiveBranchLabel(`REALM BRANCH // ${br.label}`);
              soundEngine.playDecrypt();
            }
          }}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const s = treeRef.current;

            if (s.draggingId !== null) {
              const st = s.looseStrands.find((item) => item.id === s.draggingId);
              if (st) {
                st.x = x;
                st.y = y;
                if (Math.abs(x - rect.width * 0.5) < 42) {
                  st.woven = true;
                  s.draggingId = null;
                  s.sapPulses.push({ tx: rect.width * 0.5, ty: rect.height * 0.15, prog: 0 });
                  soundEngine.playHeroSignature({ id: 'loki' });
                  setWovenCount((n) => n + 1);
                }
              }
            } else {
              const br = CANOPY_BRANCHES.find(
                (b) => Math.hypot(rect.width * b.xPct - x, rect.height * b.yPct - y) < 22
              );
              if (br) {
                s.selectedBranch = br.id;
                setActiveBranchLabel(`REALM BRANCH // ${br.label}`);
              }
            }
          }}
          onPointerUp={() => { treeRef.current.draggingId = null; }}
          className="w-full h-full cursor-pointer touch-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-white/[0.02] px-4 py-2.5 text-[10px]">
        <span className="text-emerald-300 tracking-[0.16em]">{activeBranchLabel}</span>
        <div className="flex items-center gap-3">
          <span className="text-amber-300">TIMELINES STABILIZED: {wovenCount}/8</span>
          <button
            type="button"
            onPointerDown={() => {
              setChanneling(true);
              soundEngine.playHeroSignature({ id: 'loki' });
            }}
            onPointerUp={() => setChanneling(false)}
            onPointerLeave={() => setChanneling(false)}
            className={`px-3.5 py-1.5 border tracking-[0.18em] cursor-pointer ${
              channeling ? 'border-emerald-300 bg-emerald-500/20 text-white' : 'border-white/20 text-emerald-200'
            }`}
          >
            {channeling ? 'CHANNELING YGGDRASIL...' : 'HOLD TO CHANNEL ENERGY'}
          </button>
        </div>
      </div>
    </div>
  );
}

// DAREDEVIL — FALLING RAIN ECHOLOCATION ROOFTOPS
export function DaredevilRainSonarArena() {
  const sonarRef = useRef({
    rain: Array.from({ length: 70 }, (_, i) => ({ x: (i * 89) % 600, y: (i * 53) % 260 })),
    pings: [],
    enemies: [
      { x: 145, y: 120, vx: 0.65, vy: 0.4 },
      { x: 365, y: 175, vx: -0.55, vy: 0.5 },
    ],
  });

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const s = sonarRef.current;
    ctx.fillStyle = '#020202';
    ctx.fillRect(0, 0, width, height);

    const rooftops = [
      { x: width * 0.12, y: height * 0.58, w: 120, h: 90 },
      { x: width * 0.45, y: height * 0.46, w: 145, h: 120 },
      { x: width * 0.74, y: height * 0.62, w: 110, h: 85 },
    ];

    // Passive rain streaks splashing faintly on rooftop edges in darkness
    s.rain.forEach((drop) => {
      drop.x -= 1.2;
      drop.y += 5.5;
      if (drop.y > height) {
        drop.y = -10;
        drop.x = Math.random() * width;
      }
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 1.5, drop.y + 8);
      ctx.stroke();

      rooftops.forEach((rt) => {
        if (drop.x >= rt.x && drop.x <= rt.x + rt.w && Math.abs(drop.y - rt.y) < 6) {
          ctx.strokeStyle = 'rgba(248, 113, 113, 0.45)';
          ctx.beginPath();
          ctx.moveTo(drop.x - 4, rt.y);
          ctx.lineTo(drop.x + 4, rt.y);
          ctx.stroke();
        }
      });
    });

    s.enemies.forEach((en) => {
      en.x += en.vx;
      en.y += en.vy;
      if (en.x < 30 || en.x > width - 30) en.vx *= -1;
      if (en.y < 36 || en.y > height - 26) en.vy *= -1;
    });

    for (let i = s.pings.length - 1; i >= 0; i -= 1) {
      const p = s.pings[i];
      p.r += 5.5;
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

      // Illuminate rooftop edges touched by echo wave
      rooftops.forEach((rt) => {
        const d = Math.hypot(rt.x + rt.w * 0.5 - p.x, rt.y + rt.h * 0.5 - p.y);
        if (Math.abs(d - p.r) < 90) {
          ctx.strokeStyle = `rgba(239, 68, 68, ${p.alpha * 0.75})`;
          ctx.strokeRect(rt.x, rt.y, rt.w, rt.h);
        }
      });

      s.enemies.forEach((en) => {
        const dist = Math.hypot(en.x - p.x, en.y - p.y);
        if (Math.abs(dist - p.r) < 40) {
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
    ctx.fillText('RAIN ECHOLOCATION // CLICK TO PING ROOFTOP SKYLINE & ENEMY HEARTBEATS', 14, 22);
  }, []);

  return (
    <div className="relative h-68 w-full border border-white/10 bg-[#020202] overflow-hidden">
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          sonarRef.current.pings.push({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            r: 6,
            alpha: 0.95,
          });
          soundEngine.playSonicPing();
        }}
        className="w-full h-full cursor-pointer touch-none"
      />
    </div>
  );
}

// MOON KNIGHT — CELESTIAL MOON-ARC & TEMPLE SHADOW SCULPTOR
export function MoonKnightArcShadow() {
  const [alterMood, setAlterMood] = useState('MARC SPECTOR // WAXING CRESCENT');
  const moonRef = useRef({ t: 0.5, dragging: false, darts: [] });

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const s = moonRef.current;
    ctx.fillStyle = '#05060b';
    ctx.fillRect(0, 0, width, height);

    // Moon arc position (0..1 left to right)
    const mx = 60 + s.t * (width - 120);
    const my = 120 - Math.sin(s.t * Math.PI) * 78;

    // Directional light glow from moon
    const glow = ctx.createRadialGradient(mx, my, 4, mx, my, 120);
    glow.addColorStop(0, 'rgba(226, 232, 240, 0.35)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Obelisk center silhouette & live swept shadow
    const obX = width * 0.5;
    const obBaseY = height - 24;
    const shadowOffset = (obX - mx) * 0.55;
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.beginPath();
    ctx.moveTo(obX - 18, obBaseY);
    ctx.lineTo(obX + 18, obBaseY);
    ctx.lineTo(obX + shadowOffset, height - 6);
    ctx.closePath();
    ctx.fill();

    // Egyptian temple & obelisk silhouette
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.4)';
    ctx.beginPath();
    ctx.moveTo(obX - 14, obBaseY);
    ctx.lineTo(obX - 8, obBaseY - 95);
    ctx.lineTo(obX, obBaseY - 112);
    ctx.lineTo(obX + 8, obBaseY - 95);
    ctx.lineTo(obX + 14, obBaseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Moon Disc
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(mx, my, 18, 0, Math.PI * 2);
    ctx.fill();

    // Crescent darts flicked
    s.darts.forEach((d) => {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 9, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
    });

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '10px monospace';
    ctx.fillText('DRAG MOON ALONG SKY ARC TO SWEEP TEMPLE SHADOWS // CLICK GROUND TO FLICK DARTS', 14, 22);
  }, []);

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative h-68 w-full border border-white/10 bg-[#05060b] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            if (y < rect.height * 0.65) {
              moonRef.current.dragging = true;
              e.currentTarget.setPointerCapture(e.pointerId);
            } else {
              soundEngine.playSnikt();
              moonRef.current.darts.push({ x, y });
              if (moonRef.current.darts.length > 10) moonRef.current.darts.shift();
            }
          }}
          onPointerMove={(e) => {
            if (!moonRef.current.dragging) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const nt = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            moonRef.current.t = nt;
            setAlterMood(
              nt < 0.34
                ? 'STEVEN GRANT // MR. KNIGHT TWILIGHT'
                : nt < 0.68
                  ? 'MARC SPECTOR // KHONSHU ZENITH'
                  : 'JAKE LOCKLEY // ECLIPSE SHADOW'
            );
          }}
          onPointerUp={() => { moonRef.current.dragging = false; }}
          className="w-full h-full cursor-pointer touch-none"
        />
      </div>
      <div className="border border-white/10 bg-white/[0.02] px-4 py-2 text-[10px] text-slate-200 tracking-[0.2em]">
        LUNAR PHASE // {alterMood}
      </div>
    </div>
  );
}

// WOLVERINE — BRUSHED STEEL CLAW SWIPE CARVING & LIVE HEALING
export function WolverineClawHealLab() {
  const [slashCount, setSlashCount] = useState(0);
  const clawRef = useRef({ drawing: false, slashes: [], sparks: [], lastX: 0, lastY: 0 });

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const c = clawRef.current;
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let y = 8; y < height; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    for (let i = c.slashes.length - 1; i >= 0; i -= 1) {
      const s = c.slashes[i];
      s.heat -= 0.004;
      if (s.heat <= 0) {
        c.slashes.splice(i, 1);
        continue;
      }
      [-8, 0, 8].forEach((offset) => {
        ctx.strokeStyle = s.heat > 0.65 ? `rgba(250, 204, 21, ${s.heat})` : `rgba(226, 232, 240, ${s.heat})`;
        ctx.lineWidth = 2.6 * s.heat;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1 + offset);
        ctx.lineTo(s.x2, s.y2 + offset);
        ctx.stroke();
      });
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
    ctx.fillText('SWIPE FAST ACROSS STEEL TO CARVE ADAMANTIUM GASHS // HEALS OVER ~5S', 14, 22);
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
    const dx = x - c.lastX;
    const dy = y - c.lastY;
    c.slashes.push({ x1: c.lastX, y1: c.lastY, x2: x, y2: y, heat: 1 });
    for (let i = 0; i < 4; i += 1) {
      c.sparks.push({
        x,
        y,
        vx: dx * 0.25 + (Math.random() - 0.5) * 4,
        vy: dy * 0.25 + (Math.random() - 0.5) * 4,
        life: 1,
      });
    }
    c.lastX = x;
    c.lastY = y;
  };

  return (
    <div className="space-y-4 font-mono-hud">
      <div className="relative h-68 w-full border border-white/10 bg-[#09090b] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={() => { clawRef.current.drawing = false; }}
          className="w-full h-full cursor-crosshair touch-none"
        />
      </div>

      <div className="flex items-center justify-between border border-white/10 bg-white/[0.02] px-4 py-2 text-[10px]">
        <span className="text-yellow-300 tracking-[0.18em]">ADAMANTIUM STRIKES: {slashCount}</span>
        <span className="text-neutral-400 tracking-[0.16em]">MUTANT HEALING FACTOR // AUTO-SEALING</span>
      </div>
    </div>
  );
}
