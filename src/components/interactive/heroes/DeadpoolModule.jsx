import React, { useCallback, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomPath, drawBloomSprite } from '../vfx/bloomPass';
import { getSparkSprite } from '../vfx/sprites';

const DEADPOOL_SHADER = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform vec2 uFoldOrigin;
uniform vec2 uFoldNormal;
uniform float uSlashFlash;

${COVER_UV_GLSL}

void main() {
  // Signed distance across the dynamic diagonal page-peel fold line
  vec2 dVec = vUv - uFoldOrigin;
  float side = dot(dVec, uFoldNormal);

  // Reveal styled leaked HTML/source backdrop behind the peeled corner
  if (side > 0.0) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
    return;
  }

  vec2 uv = getCoverUv(vUv, uResolution, uImageSize);
  vec3 col = uHasTexture > 0.5 ? texture2D(uTexture, uv).rgb : vec3(0.1, 0.04, 0.05);

  col *= 0.78;
  col += vec3(0.95, 0.16, 0.24) * uSlashFlash * 0.22;

  float vig = smoothstep(0.96, 0.26, length((vUv - 0.5) * vec2(1.1, 1.0)));
  col *= mix(0.45, 0.98, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

function makeCueCards() {
  return [
    { id: 1, nx: 0.25, ny: 0.34, vx: 0.0005, vy: 0.0003, rot: -0.06, title: 'CHIMICHANGA BUDGET', sub: '$4.2M UNEXPLAINED' },
    { id: 2, nx: 0.62, ny: 0.28, vx: -0.0004, vy: 0.00035, rot: 0.05, title: 'POST-CREDITS CAMEO', sub: 'REDACTED BY KEVIN F.' },
    { id: 3, nx: 0.42, ny: 0.62, vx: 0.00045, vy: -0.0003, rot: 0.03, title: 'FOURTH WALL INSURANCE', sub: 'POLICY EXPIRED' },
  ];
}

function makeGafferStrips() {
  return [
    { id: 1, nx: 0.22, ny: 0.2, w: 126, h: 24, rot: -0.08, seed: 1.2 },
    { id: 2, nx: 0.55, ny: 0.48, w: 142, h: 26, rot: 0.11, seed: 2.7 },
    { id: 3, nx: 0.28, ny: 0.76, w: 118, h: 22, rot: -0.04, seed: 4.1 },
  ];
}

function drawGafferTape(ctx, x, y, w, h, rot, seed, isDragged) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  // Soft cast drop shadow onto dossier page
  ctx.fillStyle = isDragged ? 'rgba(0,0,0,0.68)' : 'rgba(0,0,0,0.52)';
  ctx.beginPath();
  ctx.roundRect(-w * 0.5 + (isDragged ? 6 : 3), -h * 0.5 + (isDragged ? 9 : 4), w, h, 1);
  ctx.fill();

  // Jagged torn fibrous matte-black tape polygon
  ctx.beginPath();
  const hw = w * 0.5;
  const hh = h * 0.5;
  ctx.moveTo(-hw, -hh);
  ctx.lineTo(hw, -hh);
  // Jagged right tear
  for (let i = 1; i <= 6; i++) {
    const ty = -hh + (i / 6) * h;
    const jag = Math.sin(seed * 9 + i * 3.7) * 5.5;
    ctx.lineTo(hw + jag, ty);
  }
  ctx.lineTo(-hw, hh);
  // Jagged left tear
  for (let i = 5; i >= 0; i--) {
    const ty = -hh + (i / 6) * h;
    const jag = Math.cos(seed * 7 + i * 4.3) * 5.5;
    ctx.lineTo(-hw + jag, ty);
  }
  ctx.closePath();

  const tapeGrad = ctx.createLinearGradient(-hw, -hh, hw, hh);
  tapeGrad.addColorStop(0, '#18181b');
  tapeGrad.addColorStop(0.5, '#27272a');
  tapeGrad.addColorStop(1, '#09090b');
  ctx.fillStyle = tapeGrad;
  ctx.fill();

  // Matte woven gaffer cloth highlight grain
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 0.8;
  for (let gx = -hw + 8; gx < hw - 6; gx += 6) {
    ctx.beginPath();
    ctx.moveTo(gx, -hh + 2);
    ctx.lineTo(gx, hh - 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCueCardFace(ctx, cardW, cardH, card) {
  const hw = cardW * 0.5;
  const hh = cardH * 0.5;
  const grad = ctx.createLinearGradient(-hw, -hh, hw, hh);
  grad.addColorStop(0, '#18181b');
  grad.addColorStop(1, '#09090b');
  ctx.fillStyle = grad;
  ctx.fillRect(-hw, -hh, cardW, cardH);

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-hw, -hh, 4, cardH);

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(-hw + 0.5, -hh + 0.5, cardW - 1, cardH - 1);

  ctx.fillStyle = '#f4f4f5';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(card.title, -hw + 12, -3);
  ctx.fillStyle = '#fca5a5';
  ctx.font = '9px monospace';
  ctx.fillText(card.sub, -hw + 12, 12);
}

export function DeadpoolModule() {
  const [peelPct, setPeelPct] = useState(24);
  const [slicedCount, setSlicedCount] = useState(0);

  const simRef = useRef({
    // Corner curl position (normalized canvas coords: 1,1 = bottom-right unpeeled)
    cornerX: 0.78,
    cornerY: 0.74,
    draggingCorner: false,
    dragTapeId: -1,
    tapeOffsetX: 0,
    tapeOffsetY: 0,
    tapes: makeGafferStrips(),
    cards: makeCueCards(),
    halves: [],
    katanaTrail: [],
    sparks: [],
    lastPx: 0,
    lastPy: 0,
    hasPointer: false,
    slashFlash: 0,
  });

  const initialUniforms = useMemo(
    () => ({
      uFoldOrigin: { value: [0.89, 0.13] },
      uFoldNormal: { value: [0.707, -0.707] },
      uSlashFlash: { value: 0 },
    }),
    []
  );

  const onBeforeFrame = useCallback((uniforms, dt) => {
    const s = simRef.current;
    s.slashFlash = Math.max(0, s.slashFlash - dt * 3.5);

    // Compute exact WebGL fold bisector between dragged corner and bottom-right corner (1, 0 in GLSL)
    const gx = s.cornerX;
    const gy = 1 - s.cornerY; // convert canvas Y to WebGL Y
    const dx = 1 - gx;
    const dy = 0 - gy;
    const len = Math.max(0.02, Math.hypot(dx, dy));
    const nx = dx / len;
    const ny = dy / len;
    const midX = (1 + gx) * 0.5;
    const midY = (0 + gy) * 0.5;

    uniforms.uFoldOrigin.value = [midX, midY];
    uniforms.uFoldNormal.value = [nx, ny];
    uniforms.uSlashFlash.value = s.slashFlash;
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h, now) => {
    const s = simRef.current;
    ctx.clearRect(0, 0, w, h);

    // Respawn cue cards if all sliced
    if (s.cards.length === 0) {
      s.cards = makeCueCards();
    }

    // 1. Floating intact cue cards (cleaved cleanly by fast cursor katana slashes)
    const cardW = 148;
    const cardH = 44;
    s.cards.forEach((c) => {
      c.nx += c.vx;
      c.ny += c.vy;
      if (c.nx < 0.16 || c.nx > 0.78) c.vx *= -1;
      if (c.ny < 0.18 || c.ny > 0.8) c.vy *= -1;

      const cx = c.nx * w;
      const cy = c.ny * h;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(c.rot);
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(-cardW * 0.5 + 3, -cardH * 0.5 + 5, cardW, cardH);
      drawCueCardFace(ctx, cardW, cardH, c);
      ctx.restore();
    });

    // 2. Tumbling sliced card halves with spark edges
    for (let i = s.halves.length - 1; i >= 0; i--) {
      const hf = s.halves[i];
      hf.x += hf.vx;
      hf.y += hf.vy;
      hf.vy += 0.22;
      hf.rot += hf.vRot;
      hf.life -= 0.018;
      if (hf.life <= 0) {
        s.halves.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, hf.life * 1.4);
      ctx.translate(hf.x, hf.y);
      ctx.rotate(hf.rot);
      ctx.beginPath();
      if (hf.side < 0) ctx.rect(-cardW * 0.5, -cardH * 0.5, cardW, cardH * 0.5);
      else ctx.rect(-cardW * 0.5, 0, cardW, cardH * 0.5);
      ctx.clip();
      drawCueCardFace(ctx, cardW, cardH, hf.card);
      ctx.restore();
    }

    // 3. Draggable matte-black gaffer tape strips
    s.tapes.forEach((tp) => {
      drawGafferTape(
        ctx,
        tp.nx * w,
        tp.ny * h,
        tp.w,
        tp.h,
        tp.rot,
        tp.seed,
        s.dragTapeId === tp.id
      );
    });

    // 4. Cylindrical curled-corner paper flap & curved cast shadows
    const cx = s.cornerX * w;
    const cy = s.cornerY * h;
    const brx = w;
    const bry = h;
    const dx = brx - cx;
    const dy = bry - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > 14) {
      const midX = (cx + brx) * 0.5;
      const midY = (cy + bry) * 0.5;
      // Tangent perpendicular vector for fold crease line
      const ux = dx / dist;
      const uy = dy / dist;
      const tx = -uy;
      const ty = ux;

      // Intersection of crease line with right edge (x = w) and bottom edge (y = h)
      const rightY = midY + ((w - midX) * ty) / (Math.abs(tx) > 0.001 ? tx : 0.001);
      const botX = midX + ((h - midY) * tx) / (Math.abs(ty) > 0.001 ? ty : 0.001);

      const pRight = { x: w, y: Math.max(0, Math.min(h, rightY)) };
      const pBot = { x: Math.max(0, Math.min(w, botX)), y: h };

      // Soft curved shadow cast onto leaked HTML source below
      ctx.save();
      ctx.strokeStyle = 'rgba(0,0,0,0.65)';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(pRight.x + 6, pRight.y + 6);
      ctx.lineTo(pBot.x + 6, pBot.y + 6);
      ctx.stroke();
      ctx.restore();

      // Cylindrical curled paper underside polygon (pRight -> pBot -> curled tip)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pRight.x, pRight.y);
      ctx.quadraticCurveTo(midX - ux * 16, midY - uy * 16, pBot.x, pBot.y);
      ctx.lineTo(cx, cy);
      ctx.closePath();

      // Cylindrical paper underside shading (warm paper grain + spine highlight + crease shadow)
      const paperGrad = ctx.createLinearGradient(midX, midY, cx, cy);
      paperGrad.addColorStop(0.0, '#71717a');
      paperGrad.addColorStop(0.28, '#f4f4f5');
      paperGrad.addColorStop(0.58, '#e4e4e7');
      paperGrad.addColorStop(1.0, '#a1a1aa');
      ctx.fillStyle = paperGrad;
      ctx.fill();

      ctx.strokeStyle = 'rgba(220, 38, 38, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Red Wade annotation peeking on underside corner
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('PEEL HERE', cx + 10, cy + 4);
      ctx.restore();
    }

    // 5. Katana velocity slash trail + sparks
    for (let i = s.katanaTrail.length - 1; i >= 0; i--) {
      const k = s.katanaTrail[i];
      k.life -= 0.08;
      if (k.life <= 0) {
        s.katanaTrail.splice(i, 1);
        continue;
      }
      drawBloomPath(
        ctx,
        (c) => {
          c.moveTo(k.x1, k.y1);
          c.lineTo(k.x2, k.y2);
        },
        {
          coreColor: '#ffffff',
          midColor: '#ef4444',
          outerColor: '#991b1b',
          coreWidth: 1.8 * k.life,
          midWidth: 4.5 * k.life,
          outerWidth: 11 * k.life,
          alpha: k.life,
        }
      );
    }

    const sparkRed = getSparkSprite('#fb7185', 64);
    for (let i = s.sparks.length - 1; i >= 0; i--) {
      const sp = s.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.2;
      sp.life -= 0.036;
      if (sp.life <= 0) s.sparks.splice(i, 1);
      else drawBloomSprite(ctx, sparkRed, sp.x, sp.y, 12, sp.life, Math.atan2(sp.vy, sp.vx));
    }

    const pct = Math.min(100, Math.round(Math.hypot(1 - s.cornerX, 1 - s.cornerY) * 95));
    setPeelPct((prev) => (prev === pct ? prev : pct));
    void now;
  }, []);

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const w = rect.width || 640;
    const h = rect.height || 360;
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const nx = Math.max(0.05, Math.min(0.96, px / w));
    const ny = Math.max(0.05, Math.min(0.96, py / h));
    const s = simRef.current;

    if (s.draggingCorner) {
      s.cornerX = nx;
      s.cornerY = ny;
    } else if (s.dragTapeId >= 0) {
      const tp = s.tapes.find((t) => t.id === s.dragTapeId);
      if (tp) {
        tp.nx = Math.max(0.08, Math.min(0.92, nx + s.tapeOffsetX));
        tp.ny = Math.max(0.08, Math.min(0.92, ny + s.tapeOffsetY));
      }
    } else if (s.hasPointer) {
      // Check fast katana swipe velocity against floating cue cards
      const speed = Math.hypot(px - s.lastPx, py - s.lastPy);
      if (speed > 26) {
        s.katanaTrail.push({ x1: s.lastPx, y1: s.lastPy, x2: px, y2: py, life: 1.0 });
        s.slashFlash = 1.0;

        for (let i = s.cards.length - 1; i >= 0; i--) {
          const c = s.cards[i];
          const cx = c.nx * w;
          const cy = c.ny * h;
          if (Math.hypot(px - cx, py - cy) < 62) {
            soundEngine.playSnikt();
            setSlicedCount((n) => n + 1);
            [-1, 1].forEach((side) => {
              s.halves.push({
                x: cx,
                y: cy + side * 8,
                vx: (Math.random() - 0.5) * 3 + side * 1.4,
                vy: -2.2 + side * 0.8,
                rot: c.rot,
                vRot: side * 0.08,
                side,
                life: 1.0,
                card: c,
              });
            });
            for (let k = 0; k < 14; k++) {
              const ang = Math.random() * Math.PI * 2;
              s.sparks.push({ x: cx, y: cy, vx: Math.cos(ang) * 4.5, vy: Math.sin(ang) * 4.5, life: 1 });
            }
            s.cards.splice(i, 1);
          }
        }
      }
    }

    s.lastPx = px;
    s.lastPy = py;
    s.hasPointer = true;
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-[#050608] overflow-hidden">
        {/* Layer 0: Styled Leaked HTML/Shader Source Underneath */}
        <div className="absolute inset-0 bg-[#07090e] p-6 sm:p-8 flex flex-col justify-between text-[10px] sm:text-xs text-emerald-300/85 select-none">
          <div className="space-y-1.5 opacity-90">
            <div className="text-[9px] tracking-[0.28em] text-rose-400">
              // LEAKED SOURCE :: AVENGERS_ARCHIVE_DO_NOT_SHIP.JSX
            </div>
            <pre className="whitespace-pre-wrap leading-relaxed font-mono-hud text-[10px] sm:text-[11px] text-neutral-300">
{`<ShaderStage hero="deadpool" fourthWallBroken={true} budget="$14.50">
  {/* NOTE FROM WADE: Stop peeking under the corner fold, nerd. */}
  <CueCard status="SLICEABLE" katanaFriction={0.04} />
  <GafferTape adhesive="EXTRA_STICKY" />
</ShaderStage>`}
            </pre>
          </div>
          <div className="text-right text-[10px] tracking-[0.22em] text-rose-400">
            &quot;WAIT... YOU CAN SEE THE DIVS?!&quot; — WADE WILSON
          </div>
        </div>

        {/* Layer 1: Live WebGL Deadool Photo Cut Cleanly Along Dynamic Fold */}
        <div className="absolute inset-0">
          <ShaderStage
            imageSrc={INTERACTIVE_ASSETS['deadpool-dossier']}
            fragmentShader={DEADPOOL_SHADER}
            uniforms={initialUniforms}
            onBeforeFrame={onBeforeFrame}
            transparent
          />
        </div>

        {/* Layer 2: Curled Flap, Gaffer Tape, Cue Cards & Katana Slicer */}
        <canvas
          ref={overlayRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const w = rect.width || 640;
            const h = rect.height || 360;
            const px = e.clientX - rect.left;
            const py = e.clientY - rect.top;
            const s = simRef.current;

            // Grab corner peel handle if near bottom-right fold tip
            if (Math.hypot(px - s.cornerX * w, py - s.cornerY * h) < 48 || (px > w * 0.8 && py > h * 0.78)) {
              s.draggingCorner = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              if (!soundEngine.isMuted) {
                soundEngine.ensureContext();
                soundEngine.playNoise({ duration: 0.12, gain: 0.16, filterType: 'bandpass', freq: 1800, reverb: 0.15 });
              }
              return;
            }

            // Otherwise check draggable gaffer-tape strips
            const hitTape = s.tapes.find((t) => Math.hypot(px - t.nx * w, py - t.ny * h) < t.w * 0.55);
            if (hitTape) {
              s.dragTapeId = hitTape.id;
              s.tapeOffsetX = hitTape.nx - px / w;
              s.tapeOffsetY = hitTape.ny - py / h;
              e.currentTarget.setPointerCapture(e.pointerId);
              if (!soundEngine.isMuted) {
                soundEngine.ensureContext();
                soundEngine.playNoise({ duration: 0.14, gain: 0.22, filterType: 'highpass', freq: 2200, reverb: 0.15 });
              }
            }
          }}
          onPointerMove={handleMove}
          onPointerUp={() => {
            simRef.current.draggingCorner = false;
            simRef.current.dragTapeId = -1;
          }}
          className="absolute inset-0 w-full h-full cursor-crosshair"
        />

        <div className="pointer-events-none absolute top-3 left-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-neutral-300">
          DRAG BOTTOM-RIGHT CORNER TO PEEL SOURCE · DRAG TAPE · SWIPE FAST TO SLICE CARDS
        </div>

        <div className="pointer-events-none absolute top-3 right-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-rose-300">
          PEEL {peelPct}% · SLICED {slicedCount}
        </div>

        <div className="absolute bottom-3 left-3 flex gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              const s = simRef.current;
              const isOpen = s.cornerX < 0.45;
              s.cornerX = isOpen ? 0.8 : 0.28;
              s.cornerY = isOpen ? 0.76 : 0.28;
            }}
            className="px-3 py-1.5 backdrop-blur-md bg-black/65 border border-rose-500/50 hover:border-rose-400 text-[9px] tracking-[0.2em] text-rose-200 cursor-pointer"
          >
            [ TOGGLE 4TH WALL PEEL ]
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              simRef.current.tapes = makeGafferStrips();
              simRef.current.cards = makeCueCards();
              simRef.current.cornerX = 0.78;
              simRef.current.cornerY = 0.74;
            }}
            className="px-3 py-1.5 backdrop-blur-md bg-black/65 border border-white/20 hover:border-white/55 text-[9px] tracking-[0.2em] text-neutral-300 cursor-pointer"
          >
            [ RESET PAGE ]
          </button>
        </div>
      </div>
    </div>
  );
}
