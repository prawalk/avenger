import React, { useCallback, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomSprite } from '../vfx/bloomPass';
import { getFlareSprite, getGlowSprite, getSparkSprite } from '../vfx/sprites';

const MARVEL_SHADER = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform float uTime;
uniform vec2 uCorePos;
uniform float uCharge;
uniform vec2 uNovaPos;
uniform float uNovaAge;

${COVER_UV_GLSL}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 uv = vUv;

  // Supernova shockwave pixel displacement on release
  float novaRing = 0.0;
  float novaFlash = 0.0;
  if (uNovaAge > 0.0 && uNovaAge < 1.3) {
    vec2 diff = (uv - uNovaPos) * vec2(aspect, 1.0);
    float d = length(diff);
    float front = uNovaAge * 1.15;
    float band = exp(-abs(d - front) * 20.0);
    float ripple = sin((d - front) * 42.0) * band * (1.0 - uNovaAge / 1.3);
    uv += (d > 0.001 ? normalize(diff) : vec2(0.0)) * ripple * 0.032;
    novaRing = band * (1.0 - uNovaAge / 1.3);
    novaFlash = exp(-uNovaAge * 4.5) * 0.85;
  }

  vec2 covUv = getCoverUv(clamp(uv, 0.001, 0.999), uResolution, uImageSize);
  vec3 col = uHasTexture > 0.5 ? texture2D(uTexture, covUv).rgb : vec3(0.05, 0.04, 0.08);

  // Gravitational core glow + progressive HDR overexposure & warm Binary grading
  vec2 cDiff = (vUv - uCorePos) * vec2(aspect, 1.0);
  float cDist = length(cDiff);
  float angle = atan(cDiff.y, cDiff.x);

  // Spinning radial Binary god-ray beams
  float rays = pow(max(0.0, cos(angle * 8.0 + uTime * 2.2) * 0.5 + 0.5), 3.0)
             + pow(max(0.0, cos(angle * 5.0 - uTime * 1.4) * 0.5 + 0.5), 4.0) * 0.65;
  float rayFalloff = exp(-cDist * mix(4.2, 1.7, uCharge));
  float godRays = rays * rayFalloff * (0.18 + uCharge * 1.15);

  // Horizontal anamorphic lens flare across core
  float anamorphic = exp(-abs(cDiff.y) * 65.0) * exp(-abs(cDiff.x) * 2.4) * (0.25 + uCharge * 1.35);

  // Warm cosmic over-exposure during Binary charge
  col = mix(col * 0.62, col * vec3(1.55, 1.12, 0.68) * (1.0 + uCharge * 1.2), uCharge * 0.75);
  col += vec3(1.0, 0.86, 0.42) * godRays;
  col += vec3(0.95, 0.78, 0.35) * anamorphic;
  col += vec3(1.0, 0.94, 0.72) * exp(-cDist * 10.0) * (0.25 + uCharge * 0.9);
  col += vec3(1.0, 0.88, 0.52) * novaRing * 0.95 + vec3(1.0, 0.95, 0.85) * novaFlash * 0.65;

  float vig = smoothstep(0.98, 0.25, length((vUv - 0.5) * vec2(1.1, 1.0)));
  col *= mix(0.42, 1.0, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

function createAccretionParticles(count = 420) {
  return Array.from({ length: count }, (_, idx) => {
    const band = idx % 3;
    return {
      angle: Math.random() * Math.PI * 2,
      radius: 34 + Math.random() * 210,
      baseSpeed: 0.75 + Math.random() * 1.85,
      tilt: 0.42 + Math.random() * 0.46,
      rotOffset: (Math.random() - 0.5) * 0.45,
      size: 6 + Math.random() * 10,
      hue: band === 0 ? 'gold' : band === 1 ? 'amber' : 'cyan',
      radialKick: 0,
    };
  });
}

export function CaptainMarvelModule() {
  const [binaryPct, setBinaryPct] = useState(0);
  const [supernovas, setSupernovas] = useState(0);

  const simRef = useRef({
    coreX: 0.5,
    coreY: 0.5,
    targetX: 0.5,
    targetY: 0.5,
    charging: false,
    charge: 0,
    novaAge: 9,
    novaPos: [0.5, 0.5],
    particles: createAccretionParticles(420),
    lastHudSync: 0,
  });

  const initialUniforms = useMemo(
    () => ({
      uCorePos: { value: [0.5, 0.5] },
      uCharge: { value: 0 },
      uNovaPos: { value: [0.5, 0.5] },
      uNovaAge: { value: 9 },
    }),
    []
  );

  const onBeforeFrame = useCallback((uniforms, dt) => {
    const s = simRef.current;
    if (s.charging) {
      s.charge = Math.min(1, s.charge + dt * 0.72);
    } else {
      s.charge = Math.max(0, s.charge - dt * 0.95);
    }
    s.novaAge = Math.min(9, s.novaAge + dt * 1.25);
    uniforms.uCorePos.value = [s.coreX, 1 - s.coreY];
    uniforms.uCharge.value = s.charge;
    uniforms.uNovaPos.value = s.novaPos;
    uniforms.uNovaAge.value = s.novaAge;
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h, now) => {
    const s = simRef.current;
    ctx.clearRect(0, 0, w, h);

    s.coreX += (s.targetX - s.coreX) * 0.12;
    s.coreY += (s.targetY - s.coreY) * 0.12;

    const cx = s.coreX * w;
    const cy = s.coreY * h;

    if (now - s.lastHudSync > 80) {
      s.lastHudSync = now;
      const pct = Math.round(s.charge * 100);
      setBinaryPct((prev) => (prev === pct ? prev : pct));
    }

    const sparkGold = getSparkSprite('#facc15', 64);
    const sparkAmber = getSparkSprite('#fb923c', 64);
    const sparkCyan = getSparkSprite('#38bdf8', 64);
    const glowCore = getGlowSprite('#fde047', 128);
    const flare = getFlareSprite('#fde047', 256, 64);

    // 420+ velocity-stretched additive accretion disk particles orbiting core
    const pull = s.charge;
    for (let i = 0; i < s.particles.length; i++) {
      const p = s.particles[i];
      const invR = 135 / Math.max(p.radius, 24);
      const omega = p.baseSpeed * (0.014 + pull * 0.036) * invR;
      p.angle += omega;

      if (p.radialKick > 0.01) {
        p.radius += p.radialKick;
        p.radialKick *= 0.91;
      } else {
        const targetR = 26 + ((i * 7.3) % 195) * (1 - pull * 0.45);
        p.radius += (targetR - p.radius) * 0.04;
      }

      const cosA = Math.cos(p.angle);
      const sinA = Math.sin(p.angle);
      const px = cx + cosA * p.radius;
      const py = cy + sinA * p.radius * p.tilt + cosA * p.radius * p.rotOffset * 0.35;

      // Tangent angle for velocity stretching
      const tx = -sinA * p.radius;
      const ty = cosA * p.radius * p.tilt - sinA * p.radius * p.rotOffset * 0.35;
      const rot = Math.atan2(ty, tx);

      const sprite = p.hue === 'gold' ? sparkGold : p.hue === 'amber' ? sparkAmber : sparkCyan;
      const alpha = Math.min(1, 0.32 + pull * 0.48 + (1 - Math.min(1, p.radius / 230)) * 0.3);
      const stretchSize = p.size * (0.85 + pull * 0.65);
      drawBloomSprite(ctx, sprite, px, py, stretchSize, alpha, rot);
    }

    // Binary center core & optical anamorphic flare
    const coreScale = 24 + s.charge * 44;
    drawBloomSprite(ctx, glowCore, cx, cy, coreScale, 0.6 + s.charge * 0.4);
    drawBloomSprite(ctx, flare, cx, cy, 78 + s.charge * 125, 0.45 + s.charge * 0.55);
  }, []);

  const triggerSupernova = () => {
    const s = simRef.current;
    const power = Math.max(0.35, s.charge);
    s.charging = false;
    s.novaAge = 0.01;
    s.novaPos = [s.coreX, 1 - s.coreY];
    s.particles.forEach((p) => {
      p.radialKick = (7 + Math.random() * 14) * power;
    });
    soundEngine.playDeepImpact(46);
    soundEngine.playHarmonicChord([261.63, 392.0, 523.25, 783.99], 0.72);
    setSupernovas((n) => n + 1);
    s.charge = 0;
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['marvel-nebula']}
          fragmentShader={MARVEL_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            simRef.current.targetX = (e.clientX - rect.left) / Math.max(rect.width, 1);
            simRef.current.targetY = (e.clientY - rect.top) / Math.max(rect.height, 1);
          }}
          onPointerDown={(e) => {
            const s = simRef.current;
            s.charging = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            soundEngine.playServo();
          }}
          onPointerUp={triggerSupernova}
          className="absolute inset-0 w-full h-full cursor-pointer"
        />

        <div className="pointer-events-none absolute top-3 left-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-neutral-300">
          MOVE TO BEND PHOTON ORBITS · HOLD TO CHARGE · RELEASE SUPERNOVA
        </div>

        <div className="pointer-events-none absolute top-3 right-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-amber-300">
          BINARY CORE: {binaryPct}% · BURSTS: {supernovas}
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-4">
          <div className="h-[3px] flex-1 bg-white/10 overflow-hidden backdrop-blur-md">
            <div
              className="h-full bg-gradient-to-r from-sky-400 via-amber-400 to-white transition-all duration-75"
              style={{ width: `${Math.max(4, binaryPct)}%` }}
            />
          </div>
          <button
            type="button"
            onPointerDown={() => {
              simRef.current.charging = true;
              soundEngine.playServo();
            }}
            onPointerUp={triggerSupernova}
            className="px-3 py-1.5 backdrop-blur-md bg-black/65 border border-amber-400/50 hover:border-amber-300 text-[9px] tracking-[0.22em] text-amber-200 cursor-pointer"
          >
            [ HOLD BINARY CHARGE ]
          </button>
        </div>
      </div>
    </div>
  );
}
