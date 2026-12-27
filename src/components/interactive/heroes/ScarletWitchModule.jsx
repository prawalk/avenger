import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomSprite } from '../vfx/bloomPass';
import { getGlowSprite, getSmokeSprite } from '../vfx/sprites';

const WANDA_FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uMouse;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform float uEra;
uniform float uStress;
${COVER_UV_GLSL}

float hexDist(vec2 p) {
  p = abs(p);
  return max(dot(p, normalize(vec2(1.0, 1.73205))), p.x);
}

float hexLines(vec2 uv, float scale) {
  vec2 r = vec2(1.0, 1.73205);
  vec2 h = r * 0.5;
  vec2 p = uv * scale;
  vec2 a = mod(p, r) - h;
  vec2 b = mod(p - h, r) - h;
  vec2 gv = dot(a, a) < dot(b, b) ? a : b;
  return smoothstep(0.06, 0.015, 0.5 - hexDist(gv));
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 delta = (vUv - uMouse) * vec2(aspect, 1.0);
  float dist = length(delta);

  // Elastic reality wave ripple driven by cursor stress & radial RGB split
  float rippleZone = exp(-dist * 5.2) * (0.25 + uStress * 0.95);
  float elasticWave = sin(dist * 34.0 - uTime * 8.0) * 0.012 * rippleZone;
  vec2 dir = normalize(delta + 0.0001);
  vec2 warpUv = vUv + dir * elasticWave;

  float rgbOffset = (0.005 + uEra * 0.012) * rippleZone;
  vec2 uvR = getCoverUv(clamp(warpUv + dir * rgbOffset, 0.001, 0.999), uResolution, uImageSize);
  vec2 uvG = getCoverUv(clamp(warpUv, 0.001, 0.999), uResolution, uImageSize);
  vec2 uvB = getCoverUv(clamp(warpUv - dir * rgbOffset, 0.001, 0.999), uResolution, uImageSize);

  float r = texture2D(uTexture, uvR).r;
  float g = texture2D(uTexture, uvG).g;
  float b = texture2D(uTexture, uvB).b;
  vec3 hexColor = uHasTexture > 0.5 ? vec3(r, g, b) : vec3(0.08, 0.02, 0.03);

  // Era Morph: 1950s Monochrome CRT Halftone -> 90s Analog Warmth -> Westview Hex Collapse
  float luma = dot(hexColor, vec3(0.299, 0.587, 0.114));
  float scanline = 0.88 + 0.12 * sin(vUv.y * uResolution.y * 0.65);
  vec3 retro50s = vec3(luma * scanline);
  vec3 warm90s = hexColor * vec3(1.08, 0.96, 0.86);
  vec3 scarletCollapse = hexColor * vec3(1.22, 0.72, 0.78);

  vec3 col = uEra < 0.5
    ? mix(retro50s, warm90s, uEra * 2.0)
    : mix(warm90s, scarletCollapse, (uEra - 0.5) * 2.0);

  // Crimson Hexagonal Fault Lines illuminated at cursor stress peak
  float hexFault = hexLines(vUv * vec2(aspect, 1.0) + dir * elasticWave * 1.5, 22.0);
  col += vec3(0.92, 0.12, 0.28) * hexFault * rippleZone * (0.35 + uEra * 0.95);

  gl_FragColor = vec4(col, 1.0);
}
`;

export function ScarletWitchModule() {
  const [eraPct, setEraPct] = useState(86);

  const simRef = useRef({
    eraTarget: 0.86,
    eraCur: 0.86,
    stress: 0.15,
    lastPx: 0.5,
    lastPy: 0.5,
    embers: Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 61) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      sp: 0.08 + (i % 3) * 0.04,
      smoke: i % 4 === 0,
    })),
  });

  useEffect(() => {
    simRef.current.eraTarget = eraPct / 100;
  }, [eraPct]);

  const initialUniforms = useMemo(() => ({ uEra: { value: 0.86 }, uStress: { value: 0.15 } }), []);

  const onBeforeFrame = useCallback((uniforms, dt) => {
    const s = simRef.current;
    s.eraCur += (s.eraTarget - s.eraCur) * Math.min(1, dt * 6);
    s.stress = Math.max(0.12, s.stress - dt * 1.2);
    uniforms.uEra.value = s.eraCur;
    uniforms.uStress.value = s.stress;
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h, now) => {
    ctx.clearRect(0, 0, w, h);
    const t = now * 0.001;
    const s = simRef.current;
    const emberSprite = getGlowSprite('#fb7185', 128);
    const smokeSprite = getSmokeSprite('#e11d48', 128);

    s.embers.forEach((em, idx) => {
      em.y -= em.sp * 0.012;
      if (em.y < -0.06) em.y = 1.06;
      const ex = em.x * w + Math.sin(t + idx) * 14;
      const ey = em.y * h;
      drawBloomSprite(
        ctx,
        em.smoke ? smokeSprite : emberSprite,
        ex,
        ey,
        em.smoke ? 34 : 11,
        (em.smoke ? 0.22 : 0.42) * (0.3 + s.eraCur * 0.7)
      );
    });
  }, []);

  const eraLabel =
    eraPct < 30 ? '1950s CRT BLACK & WHITE' : eraPct < 65 ? '1990s WESTVIEW ANALOG' : 'SCARLET WITCH HEX COLLAPSE';

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['wanda-westview']}
          fragmentShader={WANDA_FRAGMENT_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / rect.width;
            const ny = (e.clientY - rect.top) / rect.height;
            const dist = Math.hypot(nx - simRef.current.lastPx, ny - simRef.current.lastPy);
            simRef.current.stress = Math.min(1.0, simRef.current.stress + dist * 4.5);
            simRef.current.lastPx = nx;
            simRef.current.lastPy = ny;
          }}
          onPointerDown={() => {
            simRef.current.stress = 1.0;
            soundEngine.playHeroSignature({ id: 'scarlet-witch' });
          }}
          className="absolute inset-0 w-full h-full z-10 cursor-crosshair touch-none"
        />

        <div className="absolute top-3 left-3 z-20 pointer-events-none backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-rose-200">
          MOVE CURSOR TO FRACTURE HEX PROBABILITY // {eraLabel}
        </div>

        <div className="absolute bottom-3 inset-x-3 z-20 flex items-center gap-3">
          <div className="flex items-center gap-3 backdrop-blur-md bg-black/50 border border-white/10 px-3.5 py-1.5 w-72">
            <span className="text-[9px] text-rose-300">ERA MORPH</span>
            <input
              type="range"
              min={0}
              max={100}
              value={eraPct}
              onChange={(e) => setEraPct(Number(e.target.value))}
              className="flex-1 accent-rose-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
