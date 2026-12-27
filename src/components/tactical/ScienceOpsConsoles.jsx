import React, { useEffect, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../data/interactiveAssets';
import { soundEngine } from '../../utils/soundEngine';
import { drawCoverImage, useCachedImage, useHiDpiCanvas } from './useHiDpiCanvas';

// HULK — REAL VAULT PHOTO + TEXTURED FRACTURE CRACKS & TUMBLING SHARDS
const WALL_LAYERS = [
  { name: 'REINFORCED CONCRETE', hpMax: 100, color: '#94a3b8' },
  { name: 'STEEL REBAR GRID', hpMax: 120, color: '#cbd5e1' },
  { name: 'TITANIUM VAULT DOOR', hpMax: 150, color: '#4ade80' },
];

export function HulkDemolitionWall() {
  const [layerIdx, setLayerIdx] = useState(0);
  const [layerHp, setLayerHp] = useState(100);
  const [bpm, setBpm] = useState(82);
  const vaultImgRef = useCachedImage(INTERACTIVE_ASSETS['hulk-vault']);

  const wallRef = useRef({ layerIdx: 0, cracks: [], rubble: [], dust: [], shake: 0 });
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

    ctx.fillStyle = '#050806';
    ctx.fillRect(0, 0, width, height);
    drawCoverImage(ctx, vaultImgRef.current, width, height, 0.72);
    ctx.fillStyle = s.layerIdx === 2 ? 'rgba(5, 25, 12, 0.5)' : 'rgba(5, 8, 12, 0.5)';
    ctx.fillRect(0, 0, width, height);

    if (s.layerIdx === 1) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 4;
      for (let x = 28; x < width; x += 48) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      }
    }

    // Smoke / dust plumes
    for (let i = s.dust.length - 1; i >= 0; i--) {
      const d = s.dust[i];
      d.r += 1.4;
      d.alpha -= 0.02;
      if (d.alpha <= 0) s.dust.splice(i, 1);
      else {
        const g = ctx.createRadialGradient(d.x, d.y, 2, d.x, d.y, d.r);
        g.addColorStop(0, `rgba(74, 222, 128, ${d.alpha * 0.3})`);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Cracks with inner dark fracture + bright rim
    s.cracks.forEach((c) => {
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.ex, c.ey); ctx.stroke();
      ctx.strokeStyle = s.layerIdx === 2 ? '#4ade80' : '#e2e8f0';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.ex, c.ey); ctx.stroke();
    });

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

    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '10px monospace';
    ctx.fillText(`CLICK / STRIKE FAST TO DEMOLISH: ${layer.name}`, 14, 22);
  }, []);

  const strikeWall = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const s = wallRef.current;

    s.shake = 14;
    s.dust.push({ x, y, r: 12, alpha: 0.9 });
    soundEngine.playHeartbeat();
    setBpm((prev) => Math.min(240, prev + 16));

    for (let i = 0; i < 6; i++) {
      const ang = Math.random() * Math.PI * 2;
      const len = 30 + Math.random() * 68;
      s.cracks.push({ x, y, ex: x + Math.cos(ang) * len, ey: y + Math.sin(ang) * len });
    }
    for (let i = 0; i < 10; i++) {
      s.rubble.push({ x, y, vx: (Math.random() - 0.5) * 7, vy: (Math.random() - 0.8) * 6, size: 4 + Math.random() * 6, life: 1 });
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

  return (
    <div className="space-y-4 font-mono-hud">
      <div className="relative aspect-video max-h-80 w-full border border-white/15 bg-black overflow-hidden">
        <canvas ref={canvasRef} onPointerDown={strikeWall} className="w-full h-full cursor-pointer touch-none" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 backdrop-blur-md bg-black/55 border border-white/15 px-4 py-2.5 text-[11px]">
        <span className="text-emerald-300">
          LAYER {layerIdx + 1}/3: {WALL_LAYERS[layerIdx].name} ({layerHp} HP) · {bpm} BPM
        </span>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            wallRef.current.cracks = [];
            wallRef.current.rubble = [];
            setLayerIdx(0);
            setLayerHp(WALL_LAYERS[0].hpMax);
            setBpm(72);
          }}
          className="px-3.5 py-1.5 border border-white/20 text-neutral-300 hover:text-white tracking-[0.18em] cursor-pointer"
        >
          BANNER RESET
        </button>
      </div>
    </div>
  );
}

// HAWKEYE — REAL INDUSTRIAL ROOFTOP PHOTO + PHOTO-REACTIVE TRICK ARROWS
const TRICK_TIPS = [
  { id: 'emp', name: 'EMP ARROW' },
  { id: 'pym', name: 'PYM SHRINK' },
  { id: 'grapple', name: 'GRAPPLE WINCH' },
  { id: 'sonic', name: 'SONIC WHISTLE' },
  { id: 'explosive', name: 'EXPLOSIVE' },
];

export function HawkeyeTrickArrowLab() {
  const [selectedTip, setSelectedTip] = useState(TRICK_TIPS[0]);
  const [windDrift, setWindDrift] = useState(0);
  const [lastEvent, setLastEvent] = useState('SNAP AN ARROWHEAD ONTO SHAFT -> PULL LEFT & RELEASE TO FIRE');
  const rooftopImgRef = useCachedImage(INTERACTIVE_ASSETS['hawkeye-rooftop']);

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
    sonicR: 0,
    blastAlpha: 0,
  });

  useEffect(() => {
    simRef.current.tipId = selectedTip.id;
    simRef.current.wind = windDrift;
  }, [selectedTip, windDrift]);

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const s = simRef.current;
    const anchorX = 64;
    const anchorY = height * 0.56;

    ctx.fillStyle = '#040508';
    ctx.fillRect(0, 0, width, height);
    // EMP arrow plunges photo into dark blue blackout
    drawCoverImage(ctx, rooftopImgRef.current, width, height, s.lightsOut ? 0.16 : 0.72);
    ctx.fillStyle = s.lightsOut ? 'rgba(6, 16, 36, 0.72)' : 'rgba(0, 0, 0, 0.42)';
    ctx.fillRect(0, 0, width, height);

    // Beam + Pym Container
    ctx.fillStyle = '#64748b';
    ctx.fillRect(width * 0.62 - s.beamShift, 52, 110, 12);

    const boxW = 92 * s.crateScale;
    const boxH = 56 * s.crateScale;
    ctx.fillStyle = 'rgba(88, 28, 135, 0.75)';
    ctx.strokeStyle = '#c084fc';
    ctx.fillRect(width * 0.72 - boxW * 0.5, height - 24 - boxH, boxW, boxH);
    ctx.strokeRect(width * 0.72 - boxW * 0.5, height - 24 - boxH, boxW, boxH);

    // Bowstring
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY - 38);
    ctx.lineTo(s.drawing ? s.pullX : anchorX, s.drawing ? s.pullY : anchorY);
    ctx.lineTo(anchorX, anchorY + 38);
    ctx.stroke();

    if (s.drawing) {
      const vx = (anchorX - s.pullX) * 0.3;
      const vy = (anchorY - s.pullY) * 0.3;
      ctx.strokeStyle = 'rgba(192,132,252,0.5)';
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      let px = anchorX; let py = anchorY; let pvy = vy;
      ctx.moveTo(px, py);
      for (let i = 0; i < 24; i++) { px += vx + s.wind * 0.15; py += pvy; pvy += 0.24; ctx.lineTo(px, py); }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (s.arrow) {
      s.arrow.x += s.arrow.vx + s.wind * 0.15;
      s.arrow.y += s.arrow.vy;
      s.arrow.vy += 0.24;
      ctx.strokeStyle = '#f8fafc';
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
          setLastEvent('EMP DETONATED — ROOFTOP GRID PLUNGED INTO BLACKOUT');
        } else if (hitTip === 'pym') {
          s.crateScale = 0.22;
          setLastEvent('PYM IMPACT — STEEL CARGO SHRUNK TO ANT-SCALE');
        } else if (hitTip === 'grapple') {
          s.beamShift = 115;
          setLastEvent('GRAPPLE WINCH — OVERHEAD STEEL BEAM PULLED ACROSS BAY');
        } else if (hitTip === 'sonic') {
          s.sonicR = 12;
          setLastEvent('SONIC RESONANCE — RADIAL ACOUSTIC RIPPLE FIRED');
        } else {
          s.blastAlpha = 0.9;
          setLastEvent('EXPLOSIVE PAYLOAD — BLOOM FIREBALL CLEARED TARGET ZONE');
        }
      }
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (s.sonicR > 0 && s.sonicR < 260) {
      s.sonicR += 6.5;
      ctx.strokeStyle = `rgba(186, 230, 253, ${1 - s.sonicR / 260})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(width * 0.72, height * 0.5, s.sonicR, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (s.blastAlpha > 0.03) {
      const fg = ctx.createRadialGradient(width * 0.72, height * 0.55, 8, width * 0.72, height * 0.55, 190);
      fg.addColorStop(0, `rgba(254, 240, 138, ${s.blastAlpha})`);
      fg.addColorStop(0.5, `rgba(249, 115, 22, ${s.blastAlpha * 0.75})`);
      fg.addColorStop(1, 'transparent');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, width, height);
      s.blastAlpha *= 0.88;
    }
    ctx.restore();
  }, []);

  return (
    <div className="space-y-4 font-mono-hud">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {TRICK_TIPS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => { soundEngine.playClick(); setSelectedTip(t); }}
              className={`px-3 py-1.5 text-[10px] tracking-[0.16em] backdrop-blur-md border cursor-pointer ${
                t.id === selectedTip.id ? 'border-purple-400 bg-purple-500/20 text-white' : 'border-white/15 bg-black/55 text-neutral-400 hover:text-white'
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            Object.assign(simRef.current, { lightsOut: false, crateScale: 1, beamShift: 0, blastAlpha: 0, sonicR: 0 });
            setLastEvent('RANGE RESET — SNAP NEXT ARROWHEAD TO TEST PHYSICS');
          }}
          className="px-3 py-1.5 backdrop-blur-md bg-black/55 border border-white/15 text-[10px] text-neutral-300 hover:text-white cursor-pointer"
        >
          RESET RANGE
        </button>
      </div>

      <div className="relative aspect-video max-h-80 w-full border border-white/15 bg-[#08070d] overflow-hidden">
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
            simRef.current.arrow = {
              x: 64,
              y: rect.height * 0.56,
              vx: Math.max(5, (64 - simRef.current.pullX) * 0.3),
              vy: (rect.height * 0.56 - simRef.current.pullY) * 0.3,
              tip: selectedTip.id,
            };
            simRef.current.drawing = false;
            soundEngine.playBowRelease();
          }}
          className="w-full h-full cursor-crosshair touch-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 backdrop-blur-md bg-black/55 border border-white/15 px-4 py-2 text-[10px]">
        <span className="text-purple-300">{lastEvent}</span>
        <div className="flex items-center gap-2">
          <span className="text-neutral-400">WIND</span>
          <input type="range" min={-6} max={6} value={windDrift} onChange={(e) => setWindDrift(Number(e.target.value))} className="w-24 accent-purple-400" />
        </div>
      </div>
    </div>
  );
}

// ANT-MAN — LAYERED SCALE CROSSFADE (STREET -> QUANTUM REALM VORTEX)
export function AntManScaleChamber() {
  const [scaleSlider, setScaleSlider] = useState(50);
  const scaleRef = useRef(50);
  useEffect(() => {
    scaleRef.current = scaleSlider;
  }, [scaleSlider]);

  const streetImgRef = useCachedImage(INTERACTIVE_ASSETS['cap-corridor']);
  const quantumImgRef = useCachedImage(INTERACTIVE_ASSETS['antman-quantum']);

  const canvasRef = useHiDpiCanvas((ctx, width, height, now) => {
    const val = scaleRef.current;
    ctx.fillStyle = '#070406';
    ctx.fillRect(0, 0, width, height);

    const qMix = Math.max(0, Math.min(1, (val - 52) / 48));
    drawCoverImage(ctx, streetImgRef.current, width, height, 0.72 * (1 - qMix), 0, 0, 1 + (val / 100) * 0.35);
    if (qMix > 0.02) {
      drawCoverImage(ctx, quantumImgRef.current, width, height, 0.85 * qMix, 0, 0, 1 + Math.sin(now * 0.001) * 0.04);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.55;
    if (val > 70) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 12; i += 1) {
        ctx.strokeStyle = `rgba(244, 63, 94, ${0.15 + qMix * 0.35})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 32 + i * 16, 12 + i * 7, now * 0.001 + i * 0.2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    const suitSize = Math.max(6, 175 * Math.pow(0.955, val));
    ctx.fillStyle = 'rgba(244, 63, 94, 0.9)';
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - suitSize * 0.22, cy - suitSize * 0.45, suitSize * 0.44, suitSize * 0.82, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '10px monospace';
    const tier = val < 22 ? 'GIANT-MAN // 65 FT' : val < 48 ? 'HUMAN // 5 FT 10 IN' : val < 75 ? 'ANT-SCALE // 0.5 INCH' : 'QUANTUM REALM';
    ctx.fillText(`PYM PARTICLE REGULATOR // ${tier}`, 14, 22);
  }, []);

  return (
    <div className="space-y-4">
      <div className="relative aspect-video max-h-80 w-full border border-white/15 bg-[#070406] overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>

      <div className="flex items-center gap-4 backdrop-blur-md bg-black/55 border border-white/15 px-4 py-2.5 text-[11px] font-mono-hud">
        <span className="text-rose-400 tracking-[0.16em]">GIANT</span>
        <input type="range" min={0} max={100} value={scaleSlider} onChange={(e) => { setScaleSlider(Number(e.target.value)); soundEngine.playServo(); }} className="flex-1 accent-rose-500" />
        <span className="text-rose-400 tracking-[0.16em]">QUANTUM</span>
      </div>
    </div>
  );
}

// VISION — REAL MIND STONE PHOTO + CRYSTALLINE NEURAL LATTICE & PHASE SHIFT
export function VisionNeuralPhaseLab() {
  const [densityPct, setDensityPct] = useState(50);
  const visionImgRef = useCachedImage(INTERACTIVE_ASSETS['vision-mindstone']);
  const simRef = useRef({
    density: 50,
    dragIdx: -1,
    nodes: [
      { label: 'J.A.R.V.I.S.', x: 115, y: 78 },
      { label: 'ULTRON', x: 115, y: 182 },
      { label: 'MIND STONE', x: 255, y: 130 },
      { label: 'CRADLE', x: 385, y: 78 },
      { label: 'VIBRANIUM', x: 385, y: 182 },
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
    drawCoverImage(ctx, visionImgRef.current, width, height, isIntangible ? 0.35 : 0.72);
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fillRect(0, 0, width, height);

    if (Math.random() < 0.05) {
      s.projectiles.push({ x: width - 10, y: 40 + Math.random() * (height - 80), vx: -4.8 });
    }

    const core = s.nodes[2];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = s.projectiles.length - 1; i >= 0; i--) {
      const p = s.projectiles[i];
      p.x += p.vx;
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(p.x, p.y, 14, 2.5);

      if (!isIntangible && Math.abs(p.x - core.x) < 18 && Math.abs(p.y - core.y) < 38) {
        if (isDiamond) { p.vx = Math.abs(p.vx); soundEngine.playClang(1.3); }
        else s.projectiles.splice(i, 1);
      } else if (p.x < -20 || p.x > width + 20) s.projectiles.splice(i, 1);
    }

    ctx.strokeStyle = isIntangible ? 'rgba(250, 204, 21, 0.25)' : 'rgba(234, 179, 8, 0.75)';
    ctx.lineWidth = isDiamond ? 2.8 : 1.5;
    s.nodes.forEach((n, idx) => {
      if (idx === 2) return;
      ctx.beginPath(); ctx.moveTo(core.x, core.y); ctx.lineTo(n.x, n.y); ctx.stroke();
    });

    s.nodes.forEach((n, idx) => {
      ctx.globalAlpha = isIntangible ? 0.35 : 0.95;
      const g = ctx.createRadialGradient(n.x, n.y, 1, n.x, n.y, idx === 2 ? 22 : 13);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(n.x, n.y, idx === 2 ? 22 : 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '9px monospace';
      ctx.fillText(n.label, n.x - 24, n.y - 16);
    });
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = '10px monospace';
    ctx.fillText('DRAG GOLDEN SYNAPSES // PHASE LOW DENSITY TO LET PROJECTILES PASS', 14, 22);
  }, []);

  return (
    <div className="space-y-4 font-mono-hud">
      <div className="relative aspect-video max-h-80 w-full border border-white/15 bg-[#070604] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const idx = simRef.current.nodes.findIndex((n) => Math.hypot(n.x - (e.clientX - rect.left), n.y - (e.clientY - rect.top)) < 26);
            if (idx !== -1) { simRef.current.dragIdx = idx; e.currentTarget.setPointerCapture(e.pointerId); }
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

      <div className="flex items-center gap-4 backdrop-blur-md bg-black/55 border border-white/15 px-4 py-2.5 text-[10px]">
        <span className="text-sky-300">0.01 g/cm³ PHASE</span>
        <input type="range" min={0} max={100} value={densityPct} onChange={(e) => setDensityPct(Number(e.target.value))} className="flex-1 accent-yellow-400" />
        <span className="text-yellow-300">500 g/cm³ DIAMOND</span>
      </div>
    </div>
  );
}
