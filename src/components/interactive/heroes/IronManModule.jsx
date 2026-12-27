import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomSprite } from '../vfx/bloomPass';
import { getFlareSprite, getGlowSprite, getSparkSprite } from '../vfx/sprites';

const IRON_MAN_FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uMouse;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform sampler2D uTexture2;
uniform vec2 uImageSize;
uniform vec2 uImageSize2;
uniform float uHasTexture;
uniform float uHasTexture2;
uniform float uPeel;
uniform float uVisorFlare;
${COVER_UV_GLSL}

void main() {
  vec2 uv1 = getCoverUv(vUv, uResolution, uImageSize);
  vec2 uv2 = getCoverUv(vUv, uResolution, uImageSize2);
  vec2 texel = 1.6 / max(uResolution, vec2(1.0));

  // Angled refractive glass peel boundary
  float slant = (vUv.y - 0.5) * 0.08;
  float seamPos = uPeel + slant;
  float distToSeam = vUv.x - seamPos;
  float absSeam = abs(distToSeam);

  // Local UV magnification + RGB aberration inside glass lens strip
  float lensMask = smoothstep(0.036, 0.0, absSeam);
  vec2 refrUv = clamp(uv1 - vec2(distToSeam * 0.28 * lensMask, 0.0), 0.001, 0.999);
  vec3 armorCol = uHasTexture > 0.5 ? texture2D(uTexture, refrUv).rgb : vec3(0.15, 0.04, 0.04);

  if (lensMask > 0.01) {
    float r = texture2D(uTexture, clamp(refrUv + vec2(0.004 * lensMask, 0.0), 0.0, 1.0)).r;
    float b = texture2D(uTexture, clamp(refrUv - vec2(0.004 * lensMask, 0.0), 0.0, 1.0)).b;
    armorCol = vec3(r, armorCol.g, b);
  }

  // Sobel edge detection on armor photo for authentic schematic/blueprint layer
  vec3 n  = texture2D(uTexture, clamp(uv1 + vec2(0.0, texel.y), 0.0, 1.0)).rgb;
  vec3 s  = texture2D(uTexture, clamp(uv1 - vec2(0.0, texel.y), 0.0, 1.0)).rgb;
  vec3 e  = texture2D(uTexture, clamp(uv1 + vec2(texel.x, 0.0), 0.0, 1.0)).rgb;
  vec3 w  = texture2D(uTexture, clamp(uv1 - vec2(texel.x, 0.0), 0.0, 1.0)).rgb;
  float edge = clamp(length(e - w) * 2.8 + length(n - s) * 2.8, 0.0, 1.0);

  vec3 xrayTex = uHasTexture2 > 0.5 ? texture2D(uTexture2, uv2).rgb : armorCol;
  float grid = max(
    smoothstep(0.96, 1.0, abs(sin(vUv.x * 95.0))),
    smoothstep(0.96, 1.0, abs(sin(vUv.y * 55.0)))
  );
  float arcDist = length((vUv - vec2(0.5, 0.5)) * vec2(uResolution.x / max(uResolution.y, 1.0), 1.0));
  float reactorHeat = exp(-arcDist * 5.2) * (0.65 + 0.15 * sin(uTime * 5.0));

  vec3 cyanCore = vec3(0.22, 0.78, 1.0);
  vec3 blueprintCol = mix(xrayTex * vec3(0.18, 0.45, 0.68), cyanCore * 1.15, edge * 0.85)
    + cyanCore * grid * 0.16
    + vec3(0.85, 0.96, 1.0) * reactorHeat * 0.95;

  float sideMask = smoothstep(-0.004, 0.004, distToSeam);
  vec3 outCol = mix(armorCol, blueprintCol, sideMask);

  // Bright swept white-cyan bloom bar right along the glass peel seam
  float seamBloom = exp(-absSeam * 140.0);
  outCol += mix(cyanCore, vec3(1.0), 0.65) * seamBloom * 1.15;

  // Optical visor flare flash
  if (uVisorFlare > 0.01) {
    float eyeDist = length((vUv - vec2(0.5, 0.36)) * vec2(1.4, 1.0));
    outCol += vec3(0.75, 0.95, 1.0) * exp(-eyeDist * 4.5) * uVisorFlare * 0.9;
  }

  gl_FragColor = vec4(outCol, 1.0);
}
`;

export function IronManModule() {
  const [peelPct, setPeelPct] = useState(52);
  const [visorOpen, setVisorOpen] = useState(false);

  const animRef = useRef({ peelTarget: 0.52, peelCur: 0.52, flare: 0, dragging: false, sparks: [] });
  useEffect(() => {
    animRef.current.peelTarget = peelPct / 100;
  }, [peelPct]);

  const initialUniforms = useMemo(() => ({ uPeel: { value: 0.52 }, uVisorFlare: { value: 0 } }), []);

  const onBeforeFrame = useCallback((uniforms, dt) => {
    const a = animRef.current;
    a.peelCur += (a.peelTarget - a.peelCur) * Math.min(1, dt * 10);
    a.flare = Math.max(0, a.flare - dt * 2.1);
    uniforms.uPeel.value = a.peelCur;
    uniforms.uVisorFlare.value = a.flare;
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h, now) => {
    ctx.clearRect(0, 0, w, h);
    const a = animRef.current;
    const sparkCyan = getSparkSprite('#38bdf8', 64);
    const flareSprite = getFlareSprite('#7dd3fc', 256, 64);
    const glowSprite = getGlowSprite('#bae6fd', 128);

    if (Math.random() < 0.35) {
      const sy = Math.random() * h;
      const sx = (a.peelCur + (sy / h - 0.5) * 0.08) * w;
      a.sparks.push({ x: sx, y: sy, vx: (Math.random() - 0.2) * 2.8, vy: (Math.random() - 0.5) * 1.4, life: 1 });
    }

    for (let i = a.sparks.length - 1; i >= 0; i--) {
      const sp = a.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= 0.035;
      if (sp.life <= 0) a.sparks.splice(i, 1);
      else drawBloomSprite(ctx, sparkCyan, sp.x, sp.y, 8, sp.life, Math.atan2(sp.vy, sp.vx));
    }

    if (a.peelCur < 0.85) {
      const pulse = 0.75 + Math.sin(now * 0.006) * 0.2;
      drawBloomSprite(ctx, glowSprite, w * 0.5, h * 0.5, 42 * pulse, (1 - a.peelCur) * 0.55);
    }

    if (a.flare > 0.05) {
      drawBloomSprite(ctx, flareSprite, w * 0.5, h * 0.36, 150, a.flare * 0.9);
    }
  }, []);

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['iron-man-armor']}
          secondaryImageSrc={INTERACTIVE_ASSETS['iron-man-xray']}
          fragmentShader={IRON_MAN_FRAGMENT_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerDown={(e) => {
            animRef.current.dragging = true;
            const rect = e.currentTarget.getBoundingClientRect();
            setPeelPct(Math.round(Math.max(4, Math.min(96, ((e.clientX - rect.left) / rect.width) * 100))));
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!animRef.current.dragging) return;
            const rect = e.currentTarget.getBoundingClientRect();
            setPeelPct(Math.round(Math.max(4, Math.min(96, ((e.clientX - rect.left) / rect.width) * 100))));
          }}
          onPointerUp={() => { animRef.current.dragging = false; }}
          className="absolute inset-0 w-full h-full z-10 cursor-ew-resize touch-none"
        />

        <div className="absolute top-3 left-3 z-20 pointer-events-none backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-sky-200">
          MARK LXXXV // SOBEL X-RAY CUTAWAY ({peelPct}%)
        </div>

        <div className="absolute bottom-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 flex-1 max-w-xs">
            <span className="text-[9px] text-neutral-400">PEEL</span>
            <input
              type="range"
              min={4}
              max={96}
              value={peelPct}
              onChange={(e) => setPeelPct(Number(e.target.value))}
              className="flex-1 accent-sky-400"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playServo();
              animRef.current.flare = 1;
              setVisorOpen((v) => !v);
            }}
            className="backdrop-blur-md bg-black/50 border border-white/15 hover:border-sky-300/60 px-3.5 py-1.5 text-[10px] tracking-[0.2em] text-sky-200 cursor-pointer"
          >
            {visorOpen ? 'SEAL VISOR SERVO' : 'TRIGGER VISOR FLARE'}
          </button>
        </div>
      </div>
    </div>
  );
}
