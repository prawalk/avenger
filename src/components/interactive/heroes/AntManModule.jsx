import React, { useCallback, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomPath, drawBloomSprite } from '../vfx/bloomPass';
import { getGlowSprite } from '../vfx/sprites';

const TIERS = [
  { id: 0, label: 'GIANT · 30M', scaleText: '16.5x MACRO GIANT', tint: '#38bdf8' },
  { id: 1, label: 'HUMAN · 1.8M', scaleText: '1.0x NOMINAL', tint: '#f43f5e' },
  { id: 2, label: 'MACRO · 2MM', scaleText: '0.001x INSECTOID', tint: '#22c55e' },
  { id: 3, label: 'QUANTUM · 10^-18M', scaleText: 'SUBATOMIC REALM', tint: '#a855f7' },
];

const ANTMAN_SHADER = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform float uTime;
uniform float uScale;
uniform float uZoomVel;
uniform vec2 uFocus;

${COVER_UV_GLSL}

vec3 sampleTierColor(vec2 uv, float tierIdx) {
  vec2 cov = getCoverUv(clamp(uv, 0.001, 0.999), uResolution, uImageSize);
  vec3 base = uHasTexture > 0.5 ? texture2D(uTexture, cov).rgb : vec3(0.06, 0.06, 0.08);
  if (tierIdx < 0.5) {
    // Giant-Man skyline: crisp cool high-altitude twilight steel
    return base * vec3(0.75, 0.92, 1.25);
  } else if (tierIdx < 1.5) {
    // Human street: balanced warm urban asphalt & Pym crimson contrast
    return base * vec3(1.02, 0.94, 0.92);
  } else if (tierIdx < 2.5) {
    // Macro grass: vivid emerald botanical translucency
    float vein = 0.5 + 0.5 * sin(uv.x * 48.0 + sin(uv.y * 28.0) * 1.4);
    return base * vec3(0.45, 1.32, 0.58) + vec3(0.03, 0.14, 0.05) * vein;
  } else {
    // Quantum Realm vortex: radiant subatomic violet/cyan energy swirls
    float angle = atan(uv.y - 0.5, uv.x - 0.5);
    float r = length(uv - 0.5);
    float vortex = 0.5 + 0.5 * sin(r * 34.0 - uTime * 3.8 + angle * 3.0);
    return mix(base * vec3(0.7, 0.4, 1.3), vec3(0.18, 0.82, 0.96), vortex * 0.42);
  }
}

void main() {
  vec2 center = uFocus;
  float tierA = floor(clamp(uScale, 0.0, 2.999));
  float tierB = min(3.0, tierA + 1.0);
  float frac = clamp(uScale - tierA, 0.0, 1.0);

  // Exponential zoom scales for dual-octave seamless dive
  float zoomA = exp2(-frac * 1.35);
  float zoomB = exp2((1.0 - frac) * 1.35);

  // Radial zoom-blur + chromatic aberration rim scaled by velocity & depth
  float blurAmt = clamp(abs(uZoomVel) * 0.045, 0.0, 0.035);
  vec2 dir = vUv - center;
  float edgeDist = length(dir);
  float chromaRim = (0.002 + blurAmt * 0.55) * smoothstep(0.12, 0.85, edgeDist);

  vec3 acc = vec3(0.0);
  const int SAMPLES = 6;
  for (int i = 0; i < SAMPLES; i++) {
    float fi = float(i) / float(SAMPLES - 1);
    float k = 1.0 - fi * blurAmt * 3.2;

    vec2 uvA = center + dir * zoomA * k;
    vec2 uvB = center + dir * zoomB * k;

    // Subtle mirror-repeat wrapping so deep exponential zooms never show black edges
    uvA = abs(mod(uvA - 1.0, 2.0) - 1.0);
    uvB = abs(mod(uvB - 1.0, 2.0) - 1.0);

    vec3 cA = sampleTierColor(uvA, tierA);
    vec3 cB = sampleTierColor(uvB, tierB);
    acc += mix(cA, cB, smoothstep(0.15, 0.85, frac));
  }
  vec3 col = acc / float(SAMPLES);

  // Chromatic aberration rim along outer lens periphery
  vec2 caShift = normalize(dir + vec2(0.0001)) * chromaRim;
  vec2 uvR = abs(mod(center + (dir + caShift) * zoomA - 1.0, 2.0) - 1.0);
  vec2 uvB2 = abs(mod(center + (dir - caShift) * zoomA - 1.0, 2.0) - 1.0);
  col.r = mix(col.r, sampleTierColor(uvR, tierA).r, 0.55);
  col.b = mix(col.b, sampleTierColor(uvB2, tierA).b, 0.55);

  float vig = smoothstep(0.95, 0.22, length((vUv - 0.5) * vec2(1.12, 1.0)));
  col *= mix(0.36, 0.96, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

function makeBokehParticles(count = 68) {
  return Array.from({ length: count }, (_, idx) => ({
    angle: Math.random() * Math.PI * 2,
    depth: 0.2 + Math.random() * 2.8, // 0..3 continuous depth plane
    radial: 0.08 + Math.random() * 0.62,
    drift: (Math.random() - 0.5) * 0.004,
    hue: idx % 3 === 0 ? '#a855f7' : idx % 3 === 1 ? '#38bdf8' : '#fb7185',
  }));
}

export function AntManModule() {
  const [activeTier, setActiveTier] = useState(1);
  const [scaleReadout, setScaleReadout] = useState(1.0);

  const simRef = useRef({
    targetScale: 1.0,
    scale: 1.0,
    zoomVel: 0,
    focusX: 0.5,
    focusY: 0.5,
    particles: makeBokehParticles(68),
    lastHudSync: 0,
  });

  const initialUniforms = useMemo(
    () => ({
      uScale: { value: 1.0 },
      uZoomVel: { value: 0.0 },
      uFocus: { value: [0.5, 0.5] },
    }),
    []
  );

  const onBeforeFrame = useCallback((uniforms, dt) => {
    const s = simRef.current;
    const diff = s.targetScale - s.scale;
    s.zoomVel = diff * 3.4;
    s.scale += diff * Math.min(1, dt * 4.5);

    uniforms.uScale.value = s.scale;
    uniforms.uZoomVel.value = s.zoomVel;
    uniforms.uFocus.value = [s.focusX, 1 - s.focusY];
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h, now) => {
    const s = simRef.current;
    ctx.clearRect(0, 0, w, h);

    if (now - s.lastHudSync > 70) {
      s.lastHudSync = now;
      const rounded = Number(s.scale.toFixed(2));
      const nearest = Math.max(0, Math.min(3, Math.round(s.scale)));
      setScaleReadout((prev) => (prev === rounded ? prev : rounded));
      setActiveTier((prev) => (prev === nearest ? prev : nearest));
    }

    const cx = s.focusX * w;
    const cy = s.focusY * h;

    // Bokeh dust particles whose blur radius & alpha track optical distance from current focus plane
    s.particles.forEach((p) => {
      p.angle += p.drift;
      p.radial += s.zoomVel * 0.015 * p.radial;
      if (p.radial > 0.85) p.radial = 0.08;
      if (p.radial < 0.06) p.radial = 0.78;

      const px = cx + Math.cos(p.angle) * p.radial * w * 0.72;
      const py = cy + Math.sin(p.angle) * p.radial * h * 0.72;

      const depthDist = Math.abs(p.depth - s.scale);
      const blurFactor = Math.min(1, depthDist / 1.4);
      const size = 6 + blurFactor * 36;
      const alpha = Math.max(0.06, 0.52 - blurFactor * 0.36);

      const sprite = getGlowSprite(p.hue, 128);
      drawBloomSprite(ctx, sprite, px, py, size, alpha);
    });

    // Subtle Pym optical focal ring (only delicate bloom reticle around active depth)
    const tierMeta = TIERS[Math.max(0, Math.min(3, Math.round(s.scale)))] || TIERS[1];
    const pulse = 1 + Math.sin(now * 0.004) * 0.06;
    drawBloomPath(
      ctx,
      (c) => {
        c.arc(cx, cy, 42 * pulse, 0, Math.PI * 2);
      },
      {
        coreColor: '#ffffff',
        midColor: tierMeta.tint,
        outerColor: tierMeta.tint,
        coreWidth: 1.0,
        midWidth: 2.8,
        outerWidth: 8.5,
        alpha: 0.45 + Math.min(0.45, Math.abs(s.zoomVel) * 0.25),
      }
    );
  }, []);

  const jumpToTier = (tierId) => {
    soundEngine.playServo();
    simRef.current.targetScale = tierId;
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['antman-quantum']}
          fragmentShader={ANTMAN_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            simRef.current.focusX = (e.clientX - rect.left) / Math.max(rect.width, 1);
            simRef.current.focusY = (e.clientY - rect.top) / Math.max(rect.height, 1);
          }}
          onWheel={(e) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? 0.28 : -0.28;
            simRef.current.targetScale = Math.max(0, Math.min(3, simRef.current.targetScale + delta));
          }}
          onClick={() => {
            const next = (Math.round(simRef.current.targetScale) + 1) % 4;
            jumpToTier(next);
          }}
          className="absolute inset-0 w-full h-full cursor-zoom-in"
        />

        <div className="pointer-events-none absolute top-3 left-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-neutral-300">
          SCROLL OR CLICK TO DIVE SCALE TIERS · FOCUS TRACKS CURSOR
        </div>

        <div className="pointer-events-none absolute top-3 right-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-rose-300">
          {TIERS[activeTier].scaleText} · Z={scaleReadout.toFixed(2)}
        </div>

        <div className="absolute bottom-3 inset-x-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {TIERS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  jumpToTier(t.id);
                }}
                className={`px-2.5 py-1.5 backdrop-blur-md border text-[9px] tracking-[0.18em] cursor-pointer transition-colors ${
                  activeTier === t.id
                    ? 'border-white/75 bg-white/15 text-white'
                    : 'border-white/15 bg-black/60 text-neutral-400 hover:text-white'
                }`}
              >
                <span className="inline-block w-1.5 h-1.5 rounded-full mr-1.5" style={{ backgroundColor: t.tint }} />
                {t.label}
              </button>
            ))}
          </div>

          <input
            type="range"
            min="0"
            max="3"
            step="0.02"
            value={scaleReadout}
            onChange={(e) => {
              simRef.current.targetScale = parseFloat(e.target.value);
            }}
            aria-label="Pym Scale Regulator"
            className="w-36 sm:w-48 accent-rose-500 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
