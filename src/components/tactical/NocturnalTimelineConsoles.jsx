import React, { useEffect, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../data/interactiveAssets';
import { soundEngine } from '../../utils/soundEngine';
import { drawCoverImage, useCachedImage, useHiDpiCanvas } from './useHiDpiCanvas';

// DEADPOOL — REAL PHOTO + SHADOWED CURLED-PAPER CORNER PEEL + KATANA SLICER
export function DeadpoolFourthWallPeel() {
  const [peelPct, setPeelPct] = useState(0);
  const [redactedIds, setRedactedIds] = useState({});
  const [cards, setCards] = useState([
    { id: 'c1', label: 'BUDGET CUT CUE CARD', sliced: false },
    { id: 'c2', label: 'NO STUNT DOUBLE WAIVER', sliced: false },
    { id: 'c3', label: 'CAMEO NDA #404', sliced: false },
  ]);

  const swipeStartRef = useRef({ x: 0, y: 0, active: false });
  const bgUrl = INTERACTIVE_ASSETS['deadpool-dossier'];

  return (
    <div className="space-y-4 font-mono-hud">
      <div className="flex flex-wrap items-center justify-between gap-3 backdrop-blur-md bg-black/55 border border-white/15 px-4 py-2.5 text-[10px]">
        <span className="text-red-400">DRAG CORNER PEEL TO EXPOSE SOURCE // SWIPE FAST TO SLICE CUE CARDS</span>
        <div className="flex items-center gap-3">
          <span className="text-neutral-400">PEEL: {peelPct}%</span>
          <input type="range" min={0} max={100} value={peelPct} onChange={(e) => setPeelPct(Number(e.target.value))} className="w-28 accent-red-500" />
          <button
            type="button"
            onClick={() => { soundEngine.playClick(); setPeelPct(0); setRedactedIds({}); setCards((p) => p.map((c) => ({ ...c, sliced: false }))); }}
            className="px-2.5 py-1 border border-white/15 text-neutral-300 hover:text-white cursor-pointer"
          >
            RESET
          </button>
        </div>
      </div>

      <div
        onPointerDown={(e) => { swipeStartRef.current = { x: e.clientX, y: e.clientY, active: true }; }}
        onPointerUp={() => { swipeStartRef.current.active = false; }}
        className="relative aspect-video max-h-80 w-full border border-white/15 bg-[#040608] overflow-hidden select-none"
      >
        {/* Exposed Leaked Source Layer */}
        <div className="p-6 text-[11px] text-emerald-300/85 space-y-1.5 font-mono-hud">
          <div className="text-neutral-500">{'<!-- LEAKED REACT SOURCE // DEADPOOL_OVERRIDE.JSX -->'}</div>
          <div>{'<Dossier hero="wade-wilson" fourthWallBroken={true}>'}</div>
          <div className="pl-4">{'const budget = "spent_on_hugh_jackman_cameo";'}</div>
          <div className="pl-4 text-red-400">{'// TODO: tell viewer Loki holds the multiverse together'}</div>
          <div>{'</Dossier>'}</div>
        </div>

        {/* Peeling Top Photo Dossier Surface */}
        <div
          style={{
            clipPath: `polygon(0 0, ${100 - peelPct * 0.9}% 0, 100% ${peelPct * 0.9}%, 100% 100%, 0 100%)`,
          }}
          className="absolute inset-0 bg-[#090405] p-5 flex flex-col justify-between transition-[clip-path] duration-75"
        >
          <img src={bgUrl} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/65 pointer-events-none" />

          <div className="relative z-10 flex flex-wrap gap-2.5 text-xs">
            {['WEAPON_X_DNA', 'TVA_TEMPAD_STOLEN', 'CHIMICHANGA_SUPPLY'].map((lbl) => {
              const isRedacted = Boolean(redactedIds[lbl]);
              return (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => { soundEngine.playClick(); setRedactedIds((p) => ({ ...p, [lbl]: !isRedacted })); }}
                  className={`px-3 py-1.5 border cursor-pointer ${
                    isRedacted ? 'bg-black border-red-500/50 text-black line-through' : 'backdrop-blur-md bg-black/60 border-white/15 text-neutral-200 hover:border-red-400'
                  }`}
                >
                  {isRedacted ? 'REDACTED' : lbl}
                </button>
              );
            })}
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
            {cards.map((card) => (
              <div
                key={card.id}
                onPointerMove={(e) => {
                  if (!card.sliced && swipeStartRef.current.active && Math.hypot(e.clientX - swipeStartRef.current.x, e.clientY - swipeStartRef.current.y) > 18) {
                    soundEngine.playSnikt();
                    setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, sliced: true } : c)));
                  }
                }}
                onClick={() => {
                  if (!card.sliced) {
                    soundEngine.playSnikt();
                    setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, sliced: true } : c)));
                  }
                }}
                className="p-3 backdrop-blur-md border border-white/15 bg-black/65 cursor-crosshair"
              >
                <div className={`text-[10px] tracking-[0.14em] ${card.sliced ? 'text-red-400 -rotate-2 opacity-60 line-through' : 'text-white'}`}>
                  {card.label}
                </div>
                {card.sliced && <div className="mt-1 text-[9px] text-amber-300">KATANA SLICED</div>}
              </div>
            ))}
          </div>

          <div className="relative z-10 text-[10px] text-neutral-400">
            CLICK LABELS FOR MATTE BLACK REDACTION TAPE // SWIPE CUE CARDS
          </div>
        </div>
      </div>
    </div>
  );
}

// LOKI — PHOTO-ANCHORED YGGDRASIL WORLD TREE STAGE
const CANOPY_BRANCHES = [
  { id: 'asgard', label: 'ASGARD', xPct: 0.22, yPct: 0.24 },
  { id: 'ny', label: 'NEW YORK 2012', xPct: 0.34, yPct: 0.16 },
  { id: 'sacred', label: 'SACRED TIMELINE', xPct: 0.5, yPct: 0.11 },
  { id: 'lamentis', label: 'LAMENTIS-1', xPct: 0.66, yPct: 0.17 },
  { id: 'citadel', label: 'CITADEL', xPct: 0.78, yPct: 0.25 },
  { id: 'tva', label: 'TVA', xPct: 0.85, yPct: 0.38 },
];

export function LokiYggdrasilTree() {
  const [wovenCount, setWovenCount] = useState(0);
  const [activeBranchLabel, setActiveBranchLabel] = useState('HOVER OR CLICK CANOPY PINS TO SEND SAP PULSE');
  const [channeling, setChanneling] = useState(false);

  const yggUrl = INTERACTIVE_ASSETS['loki-yggdrasil'];
  const treeRef = useRef({
    channeling: false,
    draggingId: null,
    selectedBranch: null,
    sapPulses: [],
    sparks: [],
    motes: Array.from({ length: 40 }, (_, i) => ({ x: (i * 47) % 600, y: (i * 31) % 300, sp: 0.4 + (i % 4) * 0.25 })),
    looseStrands: [
      { id: 1, x: 70, y: 215, homeX: 70, woven: false },
      { id: 2, x: 112, y: 235, homeX: 112, woven: false },
      { id: 3, x: 155, y: 245, homeX: 155, woven: false },
      { id: 4, x: 405, y: 242, homeX: 405, woven: false },
      { id: 5, x: 448, y: 228, homeX: 448, woven: false },
      { id: 6, x: 492, y: 208, homeX: 492, woven: false },
    ],
  });

  useEffect(() => {
    treeRef.current.channeling = channeling;
  }, [channeling]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Space' && e.target.tagName !== 'INPUT') setChanneling(true);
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
    const rootY = height - 8;

    ctx.clearRect(0, 0, width, height);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Volumetric emerald-gold god-rays when channeling purpose
    if (s.channeling) {
      for (let r = -2; r <= 2; r++) {
        const rg = ctx.createLinearGradient(trunkX, rootY, trunkX + r * 115, 0);
        rg.addColorStop(0, 'rgba(52, 211, 153, 0.25)');
        rg.addColorStop(0.5, 'rgba(212, 175, 55, 0.14)');
        rg.addColorStop(1, 'transparent');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(trunkX - 18, rootY);
        ctx.lineTo(trunkX + 18, rootY);
        ctx.lineTo(trunkX + r * 130 + 60, 0);
        ctx.lineTo(trunkX + r * 130 - 60, 0);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Glowing Canopy Bézier Paths & Pins over real Yggdrasil photo
    CANOPY_BRANCHES.forEach((br, idx) => {
      const bx = width * br.xPct;
      const by = height * br.yPct;
      const isSelected = s.selectedBranch === br.id;

      ctx.strokeStyle = isSelected || s.channeling ? 'rgba(245, 208, 111, 0.85)' : idx % 2 === 0 ? 'rgba(16, 185, 129, 0.45)' : 'rgba(212, 175, 55, 0.42)';
      ctx.lineWidth = isSelected || s.channeling ? 2.4 : 1.3;
      ctx.beginPath();
      ctx.moveTo(trunkX, rootY);
      ctx.bezierCurveTo(trunkX, height * 0.62, trunkX + (bx - trunkX) * 0.35, height * 0.4, bx, by);
      ctx.stroke();

      const pinGlow = ctx.createRadialGradient(bx, by, 1, bx, by, isSelected ? 16 : 10);
      pinGlow.addColorStop(0, '#fef08a');
      pinGlow.addColorStop(0.5, 'rgba(52, 211, 153, 0.5)');
      pinGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = pinGlow;
      ctx.beginPath();
      ctx.arc(bx, by, isSelected ? 16 : 10, 0, Math.PI * 2);
      ctx.fill();
    });

    // 6 Draggable Loose Grey Strands -> Woven Golden/Emerald Canopy Strands
    s.looseStrands.forEach((st, idx) => {
      if (st.woven) {
        const bx = width * (0.14 + idx * 0.14);
        const by = height * 0.2;
        ctx.strokeStyle = 'rgba(245, 208, 111, 0.72)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(trunkX, rootY);
        ctx.quadraticCurveTo(trunkX, height * 0.52, bx, by);
        ctx.stroke();
      } else {
        ctx.strokeStyle = `rgba(203, 213, 225, ${0.42 + 0.32 * Math.sin(t * 5 + idx)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(st.homeX, rootY);
        ctx.quadraticCurveTo(st.homeX + 8, st.y + 18, st.x, st.y);
        ctx.stroke();

        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(st.x, st.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Additive Emerald/Gold Spark Bursts + Rising Sap Pulses
    for (let i = s.sparks.length - 1; i >= 0; i--) {
      const sp = s.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= 0.03;
      if (sp.life <= 0) s.sparks.splice(i, 1);
      else {
        ctx.fillStyle = sp.gold ? `rgba(245, 208, 111, ${sp.life})` : `rgba(52, 211, 153, ${sp.life})`;
        ctx.fillRect(sp.x, sp.y, 2.5, 2.5);
      }
    }

    for (let i = s.sapPulses.length - 1; i >= 0; i--) {
      const p = s.sapPulses[i];
      p.prog += 0.034;
      if (p.prog >= 1) s.sapPulses.splice(i, 1);
      else {
        const px = trunkX + (p.tx - trunkX) * p.prog;
        const py = rootY + (p.ty - rootY) * p.prog;
        const pg = ctx.createRadialGradient(px, py, 1, px, py, 14);
        pg.addColorStop(0, '#fef08a');
        pg.addColorStop(1, 'transparent');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Drifting dust motes
    s.motes.forEach((m) => {
      m.y -= m.sp * (s.channeling ? 2.2 : 1);
      if (m.y < 0) m.y = height;
      ctx.fillStyle = 'rgba(212, 175, 55, 0.45)';
      ctx.fillRect(m.x % width, m.y, 1.8, 1.8);
    });
    ctx.restore();
  }, []);

  const photoBrightness = 0.68 + wovenCount * 0.06 + (channeling ? 0.16 : 0);
  const photoSaturate = 0.7 + wovenCount * 0.08 + (channeling ? 0.18 : 0);

  return (
    <div className="space-y-4 font-mono-hud">
      <div className="relative aspect-video max-h-[360px] w-full border border-white/15 bg-[#030705] overflow-hidden">
        <img
          src={yggUrl}
          alt="Yggdrasil Multiverse Tree"
          className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-500"
          style={{ filter: `brightness(${photoBrightness}) saturate(${photoSaturate})` }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(5,5,7,0.85) 100%)' }}
        />

        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const s = treeRef.current;

            const loose = s.looseStrands.find((st) => !st.woven && Math.hypot(st.x - x, st.y - y) < 28);
            if (loose) {
              s.draggingId = loose.id;
              e.currentTarget.setPointerCapture(e.pointerId);
              return;
            }

            const br = CANOPY_BRANCHES.find((b) => Math.hypot(rect.width * b.xPct - x, rect.height * b.yPct - y) < 26);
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
                if (Math.abs(x - rect.width * 0.5) < 46) {
                  st.woven = true;
                  s.draggingId = null;
                  s.sapPulses.push({ tx: rect.width * 0.5, ty: rect.height * 0.14, prog: 0 });
                  for (let i = 0; i < 22; i++) {
                    const a = Math.random() * Math.PI * 2;
                    const sp = 1.5 + Math.random() * 4.5;
                    s.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, gold: i % 2 === 0 });
                  }
                  soundEngine.playHeroSignature({ id: 'loki' });
                  setWovenCount((n) => n + 1);
                }
              }
            } else {
              const br = CANOPY_BRANCHES.find((b) => Math.hypot(rect.width * b.xPct - x, rect.height * b.yPct - y) < 24);
              if (br) {
                s.selectedBranch = br.id;
                setActiveBranchLabel(`REALM BRANCH // ${br.label}`);
              }
            }
          }}
          onPointerUp={() => { treeRef.current.draggingId = null; }}
          className="relative z-10 w-full h-full cursor-pointer touch-none"
        />

        {/* Sleek Frosted-Glass Floating Label */}
        <div className="absolute top-3 left-3 z-20 pointer-events-none backdrop-blur-md bg-black/55 border border-white/15 px-3 py-1 text-[10px] tracking-[0.18em] text-emerald-200">
          {activeBranchLabel}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 backdrop-blur-md bg-black/55 border border-white/15 px-4 py-2.5 text-[10px]">
        <span className="text-amber-300 tracking-[0.18em]">
          TIMELINES STABILIZED: {wovenCount}/6 (DRAG ROOT STRANDS TO CENTER TRUNK)
        </span>
        <button
          type="button"
          onPointerDown={() => { setChanneling(true); soundEngine.playHeroSignature({ id: 'loki' }); }}
          onPointerUp={() => setChanneling(false)}
          onPointerLeave={() => setChanneling(false)}
          className={`px-3.5 py-1.5 border tracking-[0.18em] cursor-pointer ${
            channeling ? 'border-emerald-300 bg-emerald-500/25 text-white' : 'border-white/20 text-emerald-200'
          }`}
        >
          {channeling ? 'CHANNELING PURPOSE...' : 'HOLD TO CHANNEL PURPOSE'}
        </button>
      </div>
    </div>
  );
}

// DAREDEVIL — FALLING RAIN ECHOLOCATION REVEALING REAL ALLEY PHOTO INSIDE SONAR RINGS
export function DaredevilRainSonarArena() {
  const alleyImgRef = useCachedImage(INTERACTIVE_ASSETS['daredevil-rooftop']);
  const sonarRef = useRef({
    rain: Array.from({ length: 75 }, (_, i) => ({ x: (i * 89) % 600, y: (i * 53) % 280 })),
    pings: [],
    enemies: [
      { x: 155, y: 120, vx: 0.65, vy: 0.4 },
      { x: 375, y: 175, vx: -0.55, vy: 0.5 },
    ],
  });

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const s = sonarRef.current;
    ctx.fillStyle = '#020202';
    ctx.fillRect(0, 0, width, height);

    // Real photo kept near invisible in darkness (0.06 brightness)
    drawCoverImage(ctx, alleyImgRef.current, width, height, 0.06);

    s.rain.forEach((drop) => {
      drop.x -= 1.2;
      drop.y += 5.5;
      if (drop.y > height) { drop.y = -10; drop.x = Math.random() * width; }
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(drop.x, drop.y); ctx.lineTo(drop.x - 1.5, drop.y + 8); ctx.stroke();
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
      p.alpha -= 0.017;
      if (p.alpha <= 0) { s.pings.splice(i, 1); continue; }

      // Reveal real alley photo inside expanding sonar ring mask
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.clip();
      drawCoverImage(ctx, alleyImgRef.current, width, height, p.alpha * 0.65);
      ctx.fillStyle = `rgba(127, 29, 29, ${p.alpha * 0.35})`;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      ctx.strokeStyle = `rgba(239, 68, 68, ${p.alpha})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();

      s.enemies.forEach((en) => {
        if (Math.abs(Math.hypot(en.x - p.x, en.y - p.y) - p.r) < 42) {
          ctx.fillStyle = `rgba(248, 113, 113, ${Math.min(1, p.alpha * 1.4)})`;
          ctx.beginPath(); ctx.arc(en.x, en.y, 7, 0, Math.PI * 2); ctx.fill();
          ctx.font = '9px monospace';
          ctx.fillText('HEARTBEAT', en.x + 10, en.y + 3);
        }
      });
    }

    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '10px monospace';
    ctx.fillText('CLICK DARKNESS TO PING CRIMSON SONAR MASK & ILLUMINATE HELLS KITCHEN', 14, 22);
  }, []);

  return (
    <div className="relative aspect-video max-h-80 w-full border border-white/15 bg-[#020202] overflow-hidden">
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          sonarRef.current.pings.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, r: 8, alpha: 0.95 });
          soundEngine.playSonicPing();
        }}
        className="w-full h-full cursor-pointer touch-none"
      />
    </div>
  );
}

// MOON KNIGHT — REAL EGYPTIAN TEMPLE NIGHT PHOTO DYNAMICALLY RELIT BY DRAGGABLE MOON
export function MoonKnightArcShadow() {
  const [alterMood, setAlterMood] = useState('MARC SPECTOR // KHONSHU ZENITH');
  const templeImgRef = useCachedImage(INTERACTIVE_ASSETS['moonknight-temple']);
  const moonRef = useRef({ t: 0.5, dragging: false, darts: [] });

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const s = moonRef.current;
    ctx.fillStyle = '#05060b';
    ctx.fillRect(0, 0, width, height);
    drawCoverImage(ctx, templeImgRef.current, width, height, 0.78);

    const mx = 60 + s.t * (width - 120);
    const my = 120 - Math.sin(s.t * Math.PI) * 78;

    // Sweeping directional moonlight / shadow gradient over the temple photo
    const shadowGrad = ctx.createRadialGradient(mx, my, 18, mx, my, width * 0.85);
    shadowGrad.addColorStop(0, 'rgba(241, 245, 249, 0.25)');
    shadowGrad.addColorStop(0.45, 'rgba(15, 23, 42, 0.38)');
    shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0.82)');
    ctx.fillStyle = shadowGrad;
    ctx.fillRect(0, 0, width, height);

    // Glowing Moon Disc
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const mg = ctx.createRadialGradient(mx, my, 4, mx, my, 48);
    mg.addColorStop(0, '#ffffff');
    mg.addColorStop(0.4, 'rgba(226, 232, 240, 0.45)');
    mg.addColorStop(1, 'transparent');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(mx, my, 48, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(mx, my, 15, 0, Math.PI * 2); ctx.fill();

    s.darts.forEach((d) => {
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(d.x, d.y, 9, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    });

    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '10px monospace';
    ctx.fillText('DRAG MOON ACROSS SKY TO RELIGHT KHONSHU TEMPLE // CLICK GROUND TO FLICK DARTS', 14, 22);
  }, []);

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-video max-h-80 w-full border border-white/15 bg-[#05060b] overflow-hidden">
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
            setAlterMood(nt < 0.34 ? 'STEVEN GRANT // MR. KNIGHT TWILIGHT' : nt < 0.68 ? 'MARC SPECTOR // KHONSHU ZENITH' : 'JAKE LOCKLEY // ECLIPSE SHADOW');
          }}
          onPointerUp={() => { moonRef.current.dragging = false; }}
          className="w-full h-full cursor-pointer touch-none"
        />
      </div>
      <div className="backdrop-blur-md bg-black/55 border border-white/15 px-4 py-2 text-[10px] text-slate-200 tracking-[0.2em]">
        LUNAR PHASE // {alterMood}
      </div>
    </div>
  );
}

// WOLVERINE — REAL STEEL PLATE TEXTURE PHOTO + MOLTEN ADAMANTIUM CLAW CARVING
export function WolverineClawHealLab() {
  const [slashCount, setSlashCount] = useState(0);
  const steelImgRef = useCachedImage(INTERACTIVE_ASSETS['wolverine-steel']);
  const clawRef = useRef({ drawing: false, slashes: [], sparks: [], lastX: 0, lastY: 0 });

  const canvasRef = useHiDpiCanvas((ctx, width, height) => {
    const c = clawRef.current;
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, width, height);
    drawCoverImage(ctx, steelImgRef.current, width, height, 0.72);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = c.slashes.length - 1; i >= 0; i -= 1) {
      const s = c.slashes[i];
      s.heat -= 0.004;
      if (s.heat <= 0) { c.slashes.splice(i, 1); continue; }
      [-8, 0, 8].forEach((offset) => {
        ctx.strokeStyle = s.heat > 0.65 ? `rgba(254, 240, 138, ${s.heat})` : `rgba(226, 232, 240, ${s.heat * 0.7})`;
        ctx.lineWidth = 3 * s.heat;
        ctx.beginPath(); ctx.moveTo(s.x1, s.y1 + offset); ctx.lineTo(s.x2, s.y2 + offset); ctx.stroke();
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
        ctx.fillRect(sp.x, sp.y, 2.4, 2.4);
      }
    }
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '10px monospace';
    ctx.fillText('SWIPE FAST TO CARVE MOLTEN ADAMANTIUM CLAW SLASHES // HEALS OVER ~5S', 14, 22);
  }, []);

  return (
    <div className="space-y-4 font-mono-hud">
      <div className="relative aspect-video max-h-80 w-full border border-white/15 bg-[#09090b] overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            clawRef.current.drawing = true;
            clawRef.current.lastX = e.clientX - rect.left;
            clawRef.current.lastY = e.clientY - rect.top;
            e.currentTarget.setPointerCapture(e.pointerId);
            soundEngine.playSnikt();
            setSlashCount((n) => n + 1);
          }}
          onPointerMove={(e) => {
            const c = clawRef.current;
            if (!c.drawing) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            c.slashes.push({ x1: c.lastX, y1: c.lastY, x2: x, y2: y, heat: 1 });
            for (let i = 0; i < 4; i += 1) {
              c.sparks.push({ x, y, vx: (x - c.lastX) * 0.25 + (Math.random() - 0.5) * 4, vy: (y - c.lastY) * 0.25 + (Math.random() - 0.5) * 4, life: 1 });
            }
            c.lastX = x;
            c.lastY = y;
          }}
          onPointerUp={() => { clawRef.current.drawing = false; }}
          className="w-full h-full cursor-crosshair touch-none"
        />
      </div>

      <div className="flex items-center justify-between backdrop-blur-md bg-black/55 border border-white/15 px-4 py-2 text-[10px]">
        <span className="text-yellow-300 tracking-[0.18em]">ADAMANTIUM STRIKES: {slashCount}</span>
        <span className="text-neutral-400 tracking-[0.16em]">MUTANT HEALING FACTOR // AUTO-SEALING</span>
      </div>
    </div>
  );
}
