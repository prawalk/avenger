import React, { useCallback, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomPath, drawBloomSprite } from '../vfx/bloomPass';
import { getGlowSprite, getSparkSprite } from '../vfx/sprites';

const WINTER_SOLDIER_SHADER = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform float uTime;
uniform float uWakandaGlow;
uniform float uRingSnapFlash;

${COVER_UV_GLSL}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 uv = getCoverUv(vUv, uResolution, uImageSize);
  vec3 col = uHasTexture > 0.5 ? texture2D(uTexture, uv).rgb : vec3(0.05, 0.06, 0.08);

  // Dark brushed metallic contrast grading
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(lum), col, 0.72) * 0.56;

  vec2 d = (vUv - 0.5) * vec2(aspect, 1.0);
  float r = length(d);

  // HYDRA crimson pulse while locked vs Wakandan cyan surge on full alignment
  float hydraPulse = exp(-r * 3.8) * (0.14 + 0.08 * sin(uTime * 3.2)) * (1.0 - uWakandaGlow);
  col += vec3(0.88, 0.1, 0.22) * hydraPulse;

  float cyanWave = exp(-abs(r - (1.0 - uWakandaGlow) * 0.35) * 9.0) * uWakandaGlow;
  col += vec3(0.18, 0.78, 1.0) * (exp(-r * 2.8) * uWakandaGlow * 0.65 + cyanWave * 0.55);
  col += vec3(0.55, 0.9, 1.0) * exp(-r * 5.0) * uRingSnapFlash * 0.5;

  float vig = smoothstep(0.95, 0.24, length((vUv - 0.5) * vec2(1.1, 1.0)));
  col *= mix(0.32, 0.95, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

function normDeg(deg) {
  let d = ((deg % 360) + 360) % 360;
  if (d > 180) d -= 360;
  return d;
}

function drawMachinedTitaniumRing(ctx, cx, cy, innerR, outerR, angleRad, aligned, hoverGlow) {
  const midR = (innerR + outerR) * 0.5;
  const bandW = outerR - innerR;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);

  // Drop shadow behind machined ring
  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,0.72)';
  ctx.lineWidth = bandW + 4;
  ctx.beginPath();
  ctx.arc(3, 5, midR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Radial brushed anisotropic dark titanium sheen (2-axis metallic reflection lobes)
  const brushedGrad = ctx.createConicGradient(-0.4, 0, 0);
  brushedGrad.addColorStop(0.0, '#1e293b');
  brushedGrad.addColorStop(0.12, '#64748b');
  brushedGrad.addColorStop(0.24, '#0f172a');
  brushedGrad.addColorStop(0.38, '#334155');
  brushedGrad.addColorStop(0.52, '#94a3b8');
  brushedGrad.addColorStop(0.68, '#1e293b');
  brushedGrad.addColorStop(0.84, '#475569');
  brushedGrad.addColorStop(1.0, '#1e293b');

  ctx.strokeStyle = brushedGrad;
  ctx.lineWidth = bandW;
  ctx.beginPath();
  ctx.arc(0, 0, midR, 0, Math.PI * 2);
  ctx.stroke();

  // Concentric lathe scratch/grain texture arcs
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.09)';
  ctx.lineWidth = 0.7;
  for (let k = 0; k < 5; k++) {
    const rScratch = innerR + bandW * (0.18 + k * 0.16);
    const start = k * 1.15;
    ctx.beginPath();
    ctx.arc(0, 0, rScratch, start, start + 2.4);
    ctx.stroke();
  }

  // Recessed machined groove channel along middle
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, midR, 0, Math.PI * 2);
  ctx.stroke();

  // Chamfered outer bevel highlight + inner shadow bevel
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.34)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, outerR - 1, -Math.PI * 0.85, -Math.PI * 0.08);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.78)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(0, 0, innerR + 1, 0, Math.PI * 2);
  ctx.stroke();

  // Glowing edge-light seam & alignment notch (crimson while locked, Wakandan cyan on snap)
  const seamColor = aligned ? '#38bdf8' : hoverGlow ? '#fb7185' : '#e11d48';
  const seamCore = aligned ? '#e0f2fe' : '#ffe4e6';
  drawBloomPath(
    ctx,
    (c) => {
      c.arc(0, 0, outerR - 1.5, -0.32, 0.32);
      c.moveTo(innerR + 2, 0);
      c.lineTo(outerR - 2, 0);
    },
    {
      coreColor: seamCore,
      midColor: seamColor,
      outerColor: seamColor,
      coreWidth: aligned ? 1.8 : 1.1,
      midWidth: aligned ? 4.4 : 2.8,
      outerWidth: aligned ? 11.0 : 6.5,
      alpha: aligned ? 0.95 : 0.75,
    }
  );

  ctx.restore();
}

export function WinterSoldierModule() {
  const [lockedCount, setLockedCount] = useState(0);
  const [unlocked, setUnlocked] = useState(false);

  const simRef = useRef({
    rings: [
      { id: 0, inner: 96, outer: 124, angle: 72, aligned: false },
      { id: 1, inner: 64, outer: 91, angle: -118, aligned: false },
      { id: 2, inner: 32, outer: 59, angle: 146, aligned: false },
    ],
    dragIdx: -1,
    hoverIdx: -1,
    prevPointerAngle: 0,
    wakandaGlow: 0,
    snapFlash: 0,
    sparks: [],
  });

  const initialUniforms = useMemo(
    () => ({
      uWakandaGlow: { value: 0 },
      uRingSnapFlash: { value: 0 },
    }),
    []
  );

  const onBeforeFrame = useCallback((uniforms, dt) => {
    const s = simRef.current;
    const allDone = s.rings.every((r) => r.aligned);
    s.wakandaGlow += ((allDone ? 1 : 0) - s.wakandaGlow) * Math.min(1, dt * 4.5);
    s.snapFlash = Math.max(0, s.snapFlash - dt * 2.8);
    uniforms.uWakandaGlow.value = s.wakandaGlow;
    uniforms.uRingSnapFlash.value = s.snapFlash;
  }, []);

  const checkSnap = useCallback((ring, cx, cy) => {
    const s = simRef.current;
    const d = normDeg(ring.angle);
    if (Math.abs(d) < 8 && !ring.aligned) {
      ring.angle = 0;
      ring.aligned = true;
      s.snapFlash = 1.0;
      soundEngine.playClang(0.86 + ring.id * 0.14);

      for (let i = 0; i < 16; i++) {
        const ang = (Math.random() - 0.5) * 0.85;
        const rx = cx + (ring.inner + ring.outer) * 0.5 * Math.cos(ang);
        const ry = cy + (ring.inner + ring.outer) * 0.5 * Math.sin(ang);
        s.sparks.push({
          x: rx,
          y: ry,
          vx: (Math.random() - 0.5) * 5.2,
          vy: (Math.random() - 0.5) * 5.2,
          life: 1.0,
        });
      }

      const count = s.rings.filter((r) => r.aligned).length;
      setLockedCount(count);
      if (count === 3) {
        setUnlocked(true);
        soundEngine.playDecrypt();
      }
    } else if (Math.abs(d) >= 8 && ring.aligned) {
      ring.aligned = false;
      setLockedCount(s.rings.filter((r) => r.aligned).length);
      setUnlocked(false);
    }
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h) => {
    const s = simRef.current;
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;
    const scale = Math.min(w, h) / 310;

    // Stationary calibration target notch along right horizontal axis (0 deg)
    const notchColor = unlocked ? '#38bdf8' : '#e11d48';
    drawBloomSprite(ctx, getGlowSprite(notchColor, 96), cx + 134 * scale, cy, 22, 0.72);
    drawBloomPath(
      ctx,
      (c) => {
        c.moveTo(cx + 128 * scale, cy);
        c.lineTo(cx + 150 * scale, cy);
      },
      { coreColor: '#ffffff', midColor: notchColor, outerColor: notchColor, coreWidth: 1.6, midWidth: 4.0, outerWidth: 10 }
    );

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -cy);

    s.rings.forEach((ring, idx) => {
      drawMachinedTitaniumRing(
        ctx,
        cx,
        cy,
        ring.inner,
        ring.outer,
        (ring.angle * Math.PI) / 180,
        ring.aligned,
        s.hoverIdx === idx
      );
    });

    ctx.restore();

    // Central Wakandan core illumination when all 3 rings lock
    if (s.wakandaGlow > 0.05) {
      drawBloomSprite(ctx, getGlowSprite('#38bdf8', 128), cx, cy, 38 * scale, s.wakandaGlow * 0.9);
    }

    const sparkBlue = getSparkSprite('#38bdf8', 64);
    for (let i = s.sparks.length - 1; i >= 0; i--) {
      const sp = s.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.16;
      sp.life -= 0.035;
      if (sp.life <= 0) s.sparks.splice(i, 1);
      else drawBloomSprite(ctx, sparkBlue, sp.x, sp.y, 12, sp.life, Math.atan2(sp.vy, sp.vx));
    }
  }, [unlocked]);

  const getPointerInfo = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const w = rect.width || 640;
    const h = rect.height || 360;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const scale = Math.min(w, h) / 310;
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const dist = Math.hypot(px - cx, py - cy) / scale;
    const ang = (Math.atan2(py - cy, px - cx) * 180) / Math.PI;
    const idx = simRef.current.rings.findIndex((r) => dist >= r.inner && dist <= r.outer);
    return { idx, ang, cx, cy };
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['bucky-arm']}
          fragmentShader={WINTER_SOLDIER_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerDown={(e) => {
            const { idx, ang } = getPointerInfo(e);
            if (idx >= 0) {
              simRef.current.dragIdx = idx;
              simRef.current.prevPointerAngle = ang;
              e.currentTarget.setPointerCapture(e.pointerId);
              soundEngine.playClick();
            }
          }}
          onPointerMove={(e) => {
            const s = simRef.current;
            const { idx, ang, cx, cy } = getPointerInfo(e);
            s.hoverIdx = idx;
            if (s.dragIdx < 0) return;

            let delta = ang - s.prevPointerAngle;
            if (delta > 180) delta -= 360;
            if (delta < -180) delta += 360;
            s.prevPointerAngle = ang;

            const ring = s.rings[s.dragIdx];
            if (ring.aligned && Math.abs(delta) < 1.2) return;
            ring.angle += delta;
            checkSnap(ring, cx, cy);
          }}
          onPointerUp={() => {
            simRef.current.dragIdx = -1;
          }}
          className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
        />

        <div className="pointer-events-none absolute top-3 left-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-neutral-300">
          DRAG TITANIUM CIPHER RINGS TO ALIGN SEAMS AT 0°
        </div>

        <div className="pointer-events-none absolute top-3 right-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-sky-300">
          {unlocked ? 'WAKANDAN OVERRIDE ACTIVE' : `SEALS ALIGNED: ${lockedCount} / 3`}
        </div>

        <div className="absolute bottom-3 right-3 flex gap-2">
          <button
            type="button"
            onClick={() => {
              const s = simRef.current;
              const rect = overlayRef.current?.getBoundingClientRect();
              const cx = (rect?.width || 640) * 0.5;
              const cy = (rect?.height || 360) * 0.5;
              s.rings.forEach((r) => {
                r.angle = 0;
                r.aligned = false;
                checkSnap(r, cx, cy);
              });
            }}
            className="px-3 py-1.5 backdrop-blur-md bg-black/65 border border-sky-400/50 hover:border-sky-300 text-[9px] tracking-[0.2em] text-sky-200 cursor-pointer"
          >
            [ AUTO-CALIBRATE ]
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              const s = simRef.current;
              const offsets = [68, -112, 144];
              s.rings.forEach((r, idx) => {
                r.angle = offsets[idx] + (Math.random() - 0.5) * 40;
                r.aligned = false;
              });
              setLockedCount(0);
              setUnlocked(false);
            }}
            className="px-3 py-1.5 backdrop-blur-md bg-black/65 border border-white/20 hover:border-white/55 text-[9px] tracking-[0.2em] text-neutral-300 cursor-pointer"
          >
            [ SCRAMBLE ]
          </button>
        </div>
      </div>
    </div>
  );
}
