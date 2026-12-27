import React, { useEffect, useRef, useState } from 'react';
import { useHiDpiCanvas } from './useHiDpiCanvas';
import { soundEngine } from '../../utils/soundEngine';

// HULK — LAYERED STRUCTURAL DEMOLITION WALL (CONCRETE -> REBAR -> TITANIUM VAULT)
const WALL_LAYERS = [
  { name: 'REINFORCED CONCRETE', hpMax: 100, color: '#64748b' },
  { name: 'STEEL REBAR GRID', hpMax: 120, color: '#94a3b8' },
  { name: 'TITANIUM VAULT DOOR', hpMax: 150, color: '#22c55e' },
];

export function HulkDemolitionWall() {
  const [layerIdx, setLayerIdx] = useState(0);
  const [layerHp, setLayerHp] = useState(100);
  const [bpm, setBpm] = useState(82);
  const wallRef = useRef({
    layerIdx: 0,
    cracks: [],
    rubble: [],
    shake: 0,
  });

  useEffect(() => {
    wallRef.current.layerIdx = layerIdx;
  }, [layerIdx]);

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const s = wallRef.current;
    const layer = WALL_LAYERS[s.layerIdx];

    ctx.save();
    if (s.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
      s.shake *= 0.85;
    }

    ctx.fillStyle = s.layerIdx === 0 ? '#111827' : s.layerIdx === 1 ? '#0f172a' : '#05140b';
    ctx.fillRect(0, 0, width, height);

    // Structural layer texture
    if (s.layerIdx === 1) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 4;
      for (let x = 28; x < width; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
    } else if (s.layerIdx === 2) {
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 24, width - 48, height - 48);
    }

    // Expanding impact cracks
    ctx.strokeStyle = s.layerIdx === 2 ? '#4ade80' : '#e2e8f0';
    ctx.lineWidth = 1.6;
    s.cracks.forEach((c) => {
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.ex, c.ey);
      ctx.stroke();
    });

    // Tumbling rubble shards
    for (let i = s.rubble.length - 1; i >= 0; i--) {
      const rb = s.rubble[i];
      rb.x += rb.vx;
      rb.y += rb.vy;
      rb.vy += 0.35;
      rb.life -= 0.018;
      if (rb.life <= 0) s.rubble.splice(i, 1);
      else {
        ctx.fillStyle = layer.color;
        ctx.globalAlpha = rb.life;
        ctx.fillRect(rb.x, rb.y, rb.size, rb.size);
        ctx.globalAlpha = 1;
      }
    }

    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '10px monospace';
    ctx.fillText(`CLICK / STRIKE FAST TO DEMOLISH LAYER: ${layer.name}`, 14, 22);
  }, []);

  const strikeWall = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const s = wallRef.current;

    s.shake = 14;
    soundEngine.playHeartbeat();
    setBpm((prev) => Math.min(240, prev + 16));

    for (let i = 0; i < 6; i++) {
      const ang = Math.random() * Math.PI * 2;
      const len = 28 + Math.random() * 68;
      s.cracks.push({ x, y, ex: x + Math.cos(ang) * len, ey: y + Math.sin(ang) * len });
    }
    for (let i = 0; i < 10; i++) {
      s.rubble.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 7,
        vy: (Math.random() - 0.8) * 6,
        size: 4 + Math.random() * 6,
        life: 1,
      });
    }
    if (s.cracks.length > 90) s.cracks.splice(0, 12);

    const nextHp = layerHp - 28;
    if (nextHp <= 0) {
      soundEngine.playGlassShatter();
      if (layerIdx < WALL_LAYERS.length - 1) {
        const nl = layerIdx + 1;
        setLayerIdx(nl);
        setLayerHp(WALL_LAYERS[nl].hpMax);
        s.cracks = [];
      } else {
        setLayerHp(0);
      }
    } else {
      setLayerHp(nextHp);
    }
  };

  const resetWall = () => {
    soundEngine.playClick();
    wallRef.current.cracks = [];
    wallRef.current.rubble = [];
    setLayerIdx(0);
    setLayerHp(WALL_LAYERS[0].hpMax);
    setBpm(72);
  };

  return (
    <div className="space-y-4 font-mono-hud">
      <div className="relative h-68 w-full border border-white/10 bg-black overflow-hidden">
        <canvas ref={canvasRef} onPointerDown={strikeWall} className="w-full h-full cursor-pointer touch-none" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-white/[0.02] px-4 py-2.5 text-[11px]">
        <span className="text-emerald-300">
          LAYER {layerIdx + 1}/3: {WALL_LAYERS[layerIdx].name} ({layerHp} HP) · {bpm} BPM
        </span>
        <button
          type="button"
          onClick={resetWall}
          className="px-3.5 py-1.5 border border-white/15 text-neutral-300 hover:text-white tracking-[0.18em] cursor-pointer"
        >
          BANNER RESET
        </button>
      </div>
    </div>
  );
}

// HAWKEYE — MODULAR TRICK-ARROW WORKBENCH & CHAIN-REACTION RANGE
const TRICK_TIPS = [
  { id: 'emp', name: 'EMP ARROW', desc: 'BLACKS OUT CIRCUITRY & LIGHTS' },
  { id: 'pym', name: 'PYM SHRINK', desc: 'SHRINKS CARGO CONTAINER' },
  { id: 'grapple', name: 'GRAPPLE WINCH', desc: 'YANKS OVERHEAD STEEL BEAM' },
  { id: 'sonic', name: 'SONIC WHISTLE', desc: 'SHATTERS GLASS BARRIERS' },
  { id: 'explosive', name: 'EXPLOSIVE', desc: 'DETONATES REINFORCED CRATES' },
];

export function HawkeyeTrickArrowLab() {
  const [selectedTip, setSelectedTip] = useState(TRICK_TIPS[0]);
  const [windDrift, setWindDrift] = useState(0);
  const [lastEvent, setLastEvent] = useState('SNAP AN ARROWHEAD ONTO SHAFT -> PULL LEFT & RELEASE TO FIRE');

  const simRef = useRef({
    drawing: false,
    pullX: 62,
    pullY: 140,
    arrow: null,
    tipId: 'emp',
    wind: 0,
    lightsOut: false,
    crateScale: 1,
    beamShift: 0,
    glassBroken: false,
    blastAlpha: 0,
    sonicR: 0,
  });

  useEffect(() => {
    simRef.current.tipId = selectedTip.id;
    simRef.current.wind = windDrift;
  }, [selectedTip, windDrift]);

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const s = simRef.current;
    const anchorX = 64;
    const anchorY = height * 0.56;

    ctx.fillStyle = s.lightsOut ? '#020203' : '#08070d';
    ctx.fillRect(0, 0, width, height);

    // Overhead warehouse lamp + circuits (affected by EMP)
    ctx.fillStyle = s.lightsOut ? 'rgba(100,116,139,0.2)' : 'rgba(250, 204, 21, 0.75)';
    ctx.fillRect(width * 0.55 - 24, 10, 48, 8);
    if (!s.lightsOut) {
      const glow = ctx.createRadialGradient(width * 0.55, 22, 4, width * 0.55, 110, 140);
      glow.addColorStop(0, 'rgba(250,204,21,0.16)');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
    }

    // Steel beam (yanked left by Grapple Winch)
    const beamX = width * 0.62 - s.beamShift;
    ctx.fillStyle = '#475569';
    ctx.fillRect(beamX, 56, 110, 12);

    // Glass pane (shattered by Sonic Whistle)
    const glassX = width * 0.8;
    if (!s.glassBroken) {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.7)';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.fillRect(glassX, 86, 10, 96);
      ctx.strokeRect(glassX, 86, 10, 96);
    } else {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
      ctx.beginPath();
      ctx.moveTo(glassX, 86);
      ctx.lineTo(glassX + 12, 120);
      ctx.lineTo(glassX - 6, 180);
      ctx.stroke();
    }

    // Cargo container (shrunk by Pym arrow)
    const boxW = 92 * s.crateScale;
    const boxH = 56 * s.crateScale;
    ctx.fillStyle = '#3b0764';
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 1.6;
    ctx.fillRect(width * 0.7 - boxW * 0.5, height - 24 - boxH, boxW, boxH);
    ctx.strokeRect(width * 0.7 - boxW * 0.5, height - 24 - boxH, boxW, boxH);

    // Bowstring
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY - 38);
    ctx.lineTo(s.drawing ? s.pullX : anchorX, s.drawing ? s.pullY : anchorY);
    ctx.lineTo(anchorX, anchorY + 38);
    ctx.stroke();

    if (s.drawing) {
      const vx = (anchorX - s.pullX) * 0.3;
      const vy = (anchorY - s.pullY) * 0.3;
      ctx.strokeStyle = 'rgba(192,132,252,0.45)';
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      let px = anchorX;
      let py = anchorY;
      let pvy = vy;
      ctx.moveTo(px, py);
      for (let i = 0; i < 24; i++) {
        px += vx + s.wind * 0.15;
        py += pvy;
        pvy += 0.24;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (s.arrow) {
      s.arrow.x += s.arrow.vx + s.wind * 0.15;
      s.arrow.y += s.arrow.vy;
      s.arrow.vy += 0.24;
      ctx.strokeStyle = '#f3e8ff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(s.arrow.x, s.arrow.y);
      ctx.lineTo(s.arrow.x - s.arrow.vx * 1.4, s.arrow.y - s.arrow.vy * 1.4);
      ctx.stroke();

      if (s.arrow.x > width * 0.65 || s.arrow.y > height - 22) {
        const hitTip = s.arrow.tip;
        s.arrow = null;
        soundEngine.playClang(1.1);
        if (hitTip === 'emp') {
          s.lightsOut = true;
          setLastEvent('EMP DETONATED — WAREHOUSE GRID & OVERHEAD LIGHTS OFFLINE');
        } else if (hitTip === 'pym') {
          s.crateScale = 0.22;
          setLastEvent('PYM PARTICLE IMPACT — STEEL CONTAINER SHRUNK TO ANT-SCALE');
        } else if (hitTip === 'grapple') {
          s.beamShift = 115;
          setLastEvent('GRAPPLE WINCH LOCKED — OVERHEAD BEAM PULLED ACROSS BAY');
        } else if (hitTip === 'sonic') {
          s.glassBroken = true;
          s.sonicR = 10;
          setLastEvent('SONIC RESONANCE — REINFORCED GLASS BARRIER SHATTERED');
        } else {
          s.blastAlpha = 0.9;
          setLastEvent('EXPLOSIVE PAYLOAD — SHOCKWAVE CLEARED TARGET ZONE');
        }
      }
    }

    if (s.sonicR > 0 && s.sonicR < 220) {
      s.sonicR += 6;
      ctx.strokeStyle = `rgba(186, 230, 253, ${1 - s.sonicR / 220})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(width * 0.72, height * 0.5, s.sonicR, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (s.blastAlpha > 0.03) {
      ctx.fillStyle = `rgba(251, 146, 60, ${s.blastAlpha})`;
      ctx.fillRect(0, 0, width, height);
      s.blastAlpha *= 0.85;
    }
  }, []);

  const resetScene = () => {
    soundEngine.playClick();
    Object.assign(simRef.current, {
      lightsOut: false,
      crateScale: 1,
      beamShift: 0,
      glassBroken: false,
      blastAlpha: 0,
      sonicR: 0,
    });
    setLastEvent('RANGE RESET — SNAP NEXT ARROWHEAD TO TEST PHYSICS');
  };

  return (
    <div className="space-y-4 font-mono-hud">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {TRICK_TIPS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSelectedTip(t);
              }}
              className={`px-3 py-1.5 text-[10px] tracking-[0.16em] border cursor-pointer ${
                t.id === selectedTip.id
                  ? 'border-purple-400 bg-purple-500/20 text-white'
                  : 'border-white/10 text-neutral-400 hover:text-white'
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={resetScene}
          className="px-3 py-1.5 border border-white/15 text-[10px] text-neutral-300 hover:text-white cursor-pointer"
        >
          RESET RANGE
        </button>
      </div>

      <div className="relative h-68 w-full border border-white/10 bg-[#08070d] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            simRef.current.drawing = true;
            simRef.current.pullX = Math.min(rect.width * 0.3, e.clientX - rect.left);
            simRef.current.pullY = e.clientY - rect.top;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!simRef.current.drawing) return;
            const rect = e.currentTarget.getBoundingClientRect();
            simRef.current.pullX = Math.max(8, Math.min(88, e.clientX - rect.left));
            simRef.current.pullY = e.clientY - rect.top;
          }}
          onPointerUp={(e) => {
            if (!simRef.current.drawing) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const anchorX = 64;
            const anchorY = rect.height * 0.56;
            simRef.current.arrow = {
              x: anchorX,
              y: anchorY,
              vx: Math.max(5, (anchorX - simRef.current.pullX) * 0.3),
              vy: (anchorY - simRef.current.pullY) * 0.3,
              tip: selectedTip.id,
            };
            simRef.current.drawing = false;
            soundEngine.playBowRelease();
          }}
          className="w-full h-full cursor-crosshair touch-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border border-white/10 bg-white/[0.02] px-4 py-2 text-[10px]">
        <span className="text-purple-300">{lastEvent}</span>
        <div className="flex items-center gap-2">
          <span className="text-neutral-400">WIND DRIFT</span>
          <input
            type="range"
            min={-6}
            max={6}
            value={windDrift}
            onChange={(e) => setWindDrift(Number(e.target.value))}
            className="w-24 accent-purple-400"
          />
        </div>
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

    const suitSize = Math.max(6, 175 * Math.pow(0.955, val));
    ctx.fillStyle = '#f43f5e';
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - suitSize * 0.24, cy - suitSize * 0.48, suitSize * 0.48, suitSize * 0.85, 6);
    ctx.fill();
    ctx.stroke();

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

      <div className="flex flex-wrap items-center gap-4 border border-white/10 bg-white/[0.02] px-4 py-2.5 text-[11px] font-mono-hud">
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

// VISION — MIND STONE NEURAL LATTICE & MOLECULAR DENSITY PHASE SIMULATOR
export function VisionNeuralPhaseLab() {
  const [densityPct, setDensityPct] = useState(50);
  const simRef = useRef({
    density: 50,
    dragIdx: -1,
    nodes: [
      { label: 'J.A.R.V.I.S.', x: 110, y: 75 },
      { label: 'ULTRON', x: 110, y: 175 },
      { label: 'MIND STONE', x: 240, y: 125 },
      { label: 'CRADLE', x: 360, y: 75 },
      { label: 'VIBRANIUM', x: 360, y: 175 },
    ],
    projectiles: [],
  });

  useEffect(() => {
    simRef.current.density = densityPct;
  }, [densityPct]);

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const s = simRef.current;
    const isIntangible = s.density < 25;
    const isDiamond = s.density > 80;

    ctx.fillStyle = '#070604';
    ctx.fillRect(0, 0, width, height);

    // Spawn incoming steel bolts from right edge testing density wall
    if (Math.random() < 0.05) {
      s.projectiles.push({ x: width - 10, y: 40 + Math.random() * (height - 80), vx: -4.5 });
    }

    const core = s.nodes[2];
    for (let i = s.projectiles.length - 1; i >= 0; i--) {
      const p = s.projectiles[i];
      p.x += p.vx;
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(p.x, p.y, 12, 2.5);

      if (!isIntangible && Math.abs(p.x - core.x) < 16 && Math.abs(p.y - core.y) < 36) {
        if (isDiamond) {
          p.vx = Math.abs(p.vx); // Ricochet off diamond Vibranium wall
          soundEngine.playClang(1.3);
        } else {
          s.projectiles.splice(i, 1);
        }
      } else if (p.x < -20 || p.x > width + 20) {
        s.projectiles.splice(i, 1);
      }
    }

    // Neural web links
    ctx.strokeStyle = isIntangible ? 'rgba(250, 204, 21, 0.25)' : 'rgba(234, 179, 8, 0.65)';
    ctx.lineWidth = isDiamond ? 2.6 : 1.4;
    s.nodes.forEach((n, idx) => {
      if (idx === 2) return;
      ctx.beginPath();
      ctx.moveTo(core.x, core.y);
      ctx.lineTo(n.x, n.y);
      ctx.stroke();
    });

    // Draggable synapse nodes
    s.nodes.forEach((n, idx) => {
      ctx.save();
      ctx.globalAlpha = isIntangible ? 0.35 : 1;
      ctx.fillStyle = idx === 2 ? '#facc15' : '#ca8a04';
      ctx.strokeStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(n.x, n.y, idx === 2 ? 16 : 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '9px monospace';
      ctx.fillText(n.label, n.x - 24, n.y - 16);
      ctx.restore();
    });

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText('DRAG NEURAL NODES // ADJUST DENSITY TO PHASE PROJECTILES OR DEFLECT AT DIAMOND', 14, 22);
  }, []);

  return (
    <div className="space-y-4 font-mono-hud">
      <div className="relative h-64 w-full border border-white/10 bg-[#070604] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const idx = simRef.current.nodes.findIndex((n) => Math.hypot(n.x - x, n.y - y) < 24);
            if (idx !== -1) {
              simRef.current.dragIdx = idx;
              e.currentTarget.setPointerCapture(e.pointerId);
            }
          }}
          onPointerMove={(e) => {
            if (simRef.current.dragIdx === -1) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const n = simRef.current.nodes[simRef.current.dragIdx];
            n.x = Math.max(30, Math.min(rect.width - 30, e.clientX - rect.left));
            n.y = Math.max(35, Math.min(rect.height - 20, e.clientY - rect.top));
          }}
          onPointerUp={() => { simRef.current.dragIdx = -1; }}
          className="w-full h-full cursor-grab touch-none"
        />
      </div>

      <div className="flex items-center gap-4 border border-white/10 bg-white/[0.02] px-4 py-2.5 text-[10px]">
        <span className="text-sky-300">0.01 g/cm³ PHASE</span>
        <input
          type="range"
          min={0}
          max={100}
          value={densityPct}
          onChange={(e) => setDensityPct(Number(e.target.value))}
          className="flex-1 accent-yellow-400"
        />
        <span className="text-yellow-300">500 g/cm³ DIAMOND</span>
      </div>
    </div>
  );
}
