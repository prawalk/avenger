import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomPath, drawBloomSprite } from '../vfx/bloomPass';
import { getGlowSprite, getSmokeSprite, getSparkSprite } from '../vfx/sprites';
import { useInteractiveAudio } from '../vfx/useInteractiveAudio';

const THOR_CANDIDATES = [
  { id: 'thor', name: 'THOR', liftable: true, budge: false, note: 'WORTHY — FULL STORMBREAKER / MJOLNIR COMMAND' },
  { id: 'cap', name: 'STEVE ROGERS', liftable: true, budge: true, note: 'WORTHY — SOKOVIA BUDGE TO ENDGAME SUMMON' },
  { id: 'vision', name: 'VISION', liftable: true, budge: false, note: 'WORTHY — PURE MIND STONE SYNTHESIZED SOUL' },
  { id: 'tony', name: 'TONY STARK', liftable: false, budge: false, note: 'UNWORTHY — ZERO DISPLACEMENT' },
  { id: 'bruce', name: 'HULK', liftable: false, budge: false, note: 'UNWORTHY — DECK BUCKLING UNDER WEIGHT' },
  { id: 'peter', name: 'SPIDER-MAN', liftable: false, budge: true, note: 'SLIGHT VIBRATION — INSUFFICIENT ANCHOR' },
];

const THOR_FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform vec2 uFlashPos;
uniform float uFlashStrength;
uniform float uHammerGlow;
${COVER_UV_GLSL}

void main() {
  vec2 uv = getCoverUv(vUv, uResolution, uImageSize);
  vec3 col = uHasTexture > 0.5 ? texture2D(uTexture, uv).rgb : vec3(0.03, 0.05, 0.09);

  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float dFlash = length((vUv - uFlashPos) * vec2(aspect, 1.0));
  float cloudIllum = exp(-dFlash * 2.8) * uFlashStrength;

  float dBase = length((vUv - vec2(0.5, 0.22)) * vec2(aspect, 1.0));
  float hammerAura = exp(-dBase * 4.5) * uHammerGlow;

  // Storm cloud flash illumination + cool atmospheric exposure recovery
  col *= 0.62 + cloudIllum * 1.45;
  col += vec3(0.45, 0.78, 1.0) * cloudIllum * 0.65;
  col += vec3(0.22, 0.72, 1.0) * hammerAura * 0.45;

  float vig = smoothstep(1.05, 0.25, length((vUv - 0.5) * vec2(1.1, 1.25)));
  gl_FragColor = vec4(col * (0.55 + 0.45 * vig), 1.0);
}
`;

function buildBoltSegments(x1, y1, x2, y2, depth, out) {
  if (depth <= 0) {
    out.push([x1, y1, x2, y2]);
    return;
  }
  const mx = (x1 + x2) * 0.5 + (Math.random() - 0.5) * depth * 22;
  const my = (y1 + y2) * 0.5 + (Math.random() - 0.5) * depth * 14;
  buildBoltSegments(x1, y1, mx, my, depth - 1, out);
  buildBoltSegments(mx, my, x2, y2, depth - 1, out);
  if (depth >= 2 && Math.random() < 0.45) {
    buildBoltSegments(mx, my, mx + (Math.random() - 0.5) * 110, my + 40 + Math.random() * 75, depth - 2, out);
  }
}

export function ThorModule() {
  const [candidate, setCandidate] = useState(THOR_CANDIDATES[0]);
  const [statusText, setStatusText] = useState(THOR_CANDIDATES[0].note);
  const { playDeepImpact } = useInteractiveAudio();

  const candidateRef = useRef(candidate);
  useEffect(() => {
    candidateRef.current = candidate;
  }, [candidate]);

  const simRef = useRef({
    dragging: false,
    grabOffsetX: 0,
    grabOffsetY: 0,
    hx: 0,
    hy: 0,
    vx: 0,
    vy: 0,
    lifted: false,
    flashPos: [0.5, 0.6],
    flashStrength: 0,
    hammerGlow: 0.25,
    bolts: [],
    sparks: [],
    mist: [],
    rain: Array.from({ length: 85 }, (_, i) => ({
      x: (i * 43) % 800,
      y: (i * 29) % 450,
      len: 14 + (i % 4) * 5,
    })),
  });

  const initialUniforms = useMemo(
    () => ({
      uFlashPos: { value: [0.5, 0.6] },
      uFlashStrength: { value: 0 },
      uHammerGlow: { value: 0.25 },
    }),
    []
  );

  const onBeforeFrame = useCallback((uniforms, dt) => {
    const s = simRef.current;
    s.flashStrength = Math.max(0, s.flashStrength - dt * 2.6);
    s.hammerGlow += ((s.lifted ? 1.0 : 0.22) - s.hammerGlow) * Math.min(1, dt * 6);
    uniforms.uFlashPos.value = s.flashPos;
    uniforms.uFlashStrength.value = s.flashStrength;
    uniforms.uHammerGlow.value = s.hammerGlow;
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h, now) => {
    const s = simRef.current;
    const baseX = w * 0.5;
    const baseY = h * 0.76;
    if (s.hx === 0 && s.hy === 0) {
      s.hx = baseX;
      s.hy = baseY;
    }

    if (!s.dragging) {
      s.vx += (baseX - s.hx) * 0.14;
      s.vy += (baseY - s.hy) * 0.14;
      s.vx *= 0.76;
      s.vy *= 0.76;
      s.hx += s.vx;
      s.hy += s.vy;
      if (Math.hypot(s.hx - baseX, s.hy - baseY) < 2.5) s.lifted = false;
    }

    ctx.clearRect(0, 0, w, h);
    const sparkBlue = getSparkSprite('#38bdf8', 64);
    const sparkWhite = getSparkSprite('#e0f2fe', 64);
    const mistSprite = getSmokeSprite('#7dd3fc', 128);
    const auraGlow = getGlowSprite('#38bdf8', 128);

    // Diagonal velocity-streaked rain
    ctx.save();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
    ctx.lineWidth = 1;
    s.rain.forEach((drop) => {
      drop.x -= 2.2;
      drop.y += 9.5;
      if (drop.y > h) {
        drop.y = -14;
        drop.x = Math.random() * (w + 60);
      }
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 2.6, drop.y + drop.len);
      ctx.stroke();
    });
    ctx.restore();

    // Ground crater cracks & soft contact shadow
    ctx.save();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.lineWidth = 1.6;
    for (let c = 0; c < 7; c++) {
      const ca = (c / 7) * Math.PI * 2 + 0.3;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY + 28);
      ctx.lineTo(baseX + Math.cos(ca) * 58, baseY + 28 + Math.sin(ca) * 14);
      ctx.stroke();
    }
    const liftDist = Math.max(0, baseY - s.hy);
    const shadowScale = Math.max(0.4, 1 - liftDist / 220);
    ctx.fillStyle = `rgba(0,0,0,${0.65 * shadowScale})`;
    ctx.beginPath();
    ctx.ellipse(s.hx, baseY + 30, 48 * shadowScale, 11 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Branching 3-pass additive plasma bolts
    for (let i = s.bolts.length - 1; i >= 0; i--) {
      const b = s.bolts[i];
      b.life -= 0.055;
      if (b.life <= 0) {
        s.bolts.splice(i, 1);
      } else {
        drawBloomPath(
          ctx,
          (c) => {
            b.segs.forEach(([x1, y1, x2, y2]) => {
              c.moveTo(x1, y1);
              c.lineTo(x2, y2);
            });
          },
          {
            coreColor: '#ffffff',
            midColor: '#38bdf8',
            outerColor: '#0284c7',
            coreWidth: 1.6,
            midWidth: 5.0,
            outerWidth: 14.0,
            alpha: b.life,
          }
        );
      }
    }

    // Splashing mist & incandescent sparks
    for (let i = s.mist.length - 1; i >= 0; i--) {
      const m = s.mist[i];
      m.x += m.vx;
      m.y += m.vy;
      m.rad += 0.9;
      m.life -= 0.02;
      if (m.life <= 0) s.mist.splice(i, 1);
      else drawBloomSprite(ctx, mistSprite, m.x, m.y, m.rad, m.life * 0.45);
    }

    for (let i = s.sparks.length - 1; i >= 0; i--) {
      const sp = s.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.16;
      sp.life -= 0.032;
      if (sp.life <= 0) s.sparks.splice(i, 1);
      else drawBloomSprite(ctx, sp.hot ? sparkWhite : sparkBlue, sp.x, sp.y, 10, sp.life, Math.atan2(sp.vy, sp.vx));
    }

    // Richly bevel-shaded metallic Mjolnir
    const wobble = s.dragging && !candidateRef.current.liftable ? Math.sin(now * 0.09) * 3.5 : 0;
    const mx = s.hx + wobble;
    const my = s.hy;

    if (s.lifted) drawBloomSprite(ctx, auraGlow, mx, my - 4, 62, 0.55);

    ctx.save();
    ctx.translate(mx, my);

    // Braided leather grip + steel pommel
    const handleGrad = ctx.createLinearGradient(-6, 10, 6, 10);
    handleGrad.addColorStop(0, '#27170e');
    handleGrad.addColorStop(0.5, '#6b4226');
    handleGrad.addColorStop(1, '#1e1008');
    ctx.fillStyle = handleGrad;
    ctx.fillRect(-5, 10, 10, 44);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 0.8;
    for (let g = 14; g < 52; g += 6) {
      ctx.beginPath();
      ctx.moveTo(-5, g);
      ctx.lineTo(5, g + 3);
      ctx.stroke();
    }

    // Beveled Uru Hammerhead
    const headGrad = ctx.createLinearGradient(-38, -24, 38, 16);
    headGrad.addColorStop(0, '#475569');
    headGrad.addColorStop(0.28, '#e2e8f0');
    headGrad.addColorStop(0.55, '#94a3b8');
    headGrad.addColorStop(0.85, '#334155');
    headGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.roundRect(-38, -24, 76, 38, 5);
    ctx.fill();

    // Chamfer top highlight & engraved Nordic border
    ctx.strokeStyle = s.lifted ? '#bae6fd' : 'rgba(241, 245, 249, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.strokeStyle = s.lifted ? '#38bdf8' : 'rgba(15, 23, 42, 0.7)';
    ctx.lineWidth = 1.1;
    ctx.strokeRect(-30, -17, 60, 24);
    ctx.restore();
  }, []);

  const triggerBolt = (tx, ty, width, height) => {
    const s = simRef.current;
    const segs = [];
    buildBoltSegments(tx + (Math.random() - 0.5) * 90, 0, tx, ty, 4, segs);
    s.bolts.push({ segs, life: 1 });
    s.flashPos = [tx / Math.max(width, 1), 1 - ty / Math.max(height, 1)];
    s.flashStrength = 1.0;

    for (let i = 0; i < 6; i++) {
      s.mist.push({ x: tx, y: ty, vx: (Math.random() - 0.5) * 2.5, vy: -Math.random() * 1.5, rad: 22, life: 0.9 });
    }
    for (let i = 0; i < 20; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 5.5;
      s.sparks.push({ x: tx, y: ty, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 1, hot: i % 3 === 0 });
    }
    soundEngine.playHeroSignature({ id: 'thor' });
    playDeepImpact(56);
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['thor-mjolnir-sky']}
          fragmentShader={THOR_FRAGMENT_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const s = simRef.current;
            if (Math.hypot(x - s.hx, y - s.hy) < 62) {
              s.dragging = true;
              s.grabOffsetX = x - s.hx;
              s.grabOffsetY = y - s.hy;
              e.currentTarget.setPointerCapture(e.pointerId);
              if (!candidate.liftable) {
                soundEngine.playClang(0.65);
                setStatusText(`${candidate.name}: ${candidate.note}`);
                for (let i = 0; i < 10; i++) {
                  s.sparks.push({ x: s.hx, y: s.hy + 22, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 3, life: 0.85, hot: false });
                }
              } else {
                s.lifted = true;
                setStatusText(`${candidate.name}: ENCHANTMENT ACCEPTED — MJOLNIR LIFTED`);
                triggerBolt(s.hx, s.hy - 12, rect.width, rect.height);
              }
            } else {
              triggerBolt(x, y, rect.width, rect.height);
            }
          }}
          onPointerMove={(e) => {
            const s = simRef.current;
            if (!s.dragging) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const baseX = rect.width * 0.5;
            const baseY = rect.height * 0.76;
            if (candidate.liftable) {
              s.hx = Math.max(54, Math.min(rect.width - 54, x - s.grabOffsetX));
              s.hy = Math.max(55, Math.min(rect.height - 45, y - s.grabOffsetY));
            } else {
              s.hx = baseX + Math.max(-12, Math.min(12, (x - baseX) * (candidate.budge ? 0.08 : 0.015)));
              s.hy = baseY + Math.max(-7, Math.min(4, (y - baseY) * (candidate.budge ? 0.06 : 0.01)));
            }
          }}
          onPointerUp={() => { simRef.current.dragging = false; }}
          className="absolute inset-0 w-full h-full z-10 cursor-grab active:cursor-grabbing touch-none"
        />

        <div className="absolute top-3 left-3 z-20 pointer-events-none backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.16em] text-sky-200">
          {statusText}
        </div>

        <div className="absolute bottom-3 inset-x-3 z-20 flex flex-wrap gap-1.5">
          {THOR_CANDIDATES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCandidate(c);
                setStatusText(`${c.name} SELECTED — DRAG MJOLNIR TO TEST`);
              }}
              className={`px-2.5 py-1 text-[9px] tracking-[0.18em] backdrop-blur-md border cursor-pointer ${
                c.id === candidate.id ? 'bg-sky-500/25 border-sky-300 text-white' : 'bg-black/50 border-white/10 text-neutral-300 hover:text-white'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
