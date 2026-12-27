import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomSprite } from '../vfx/bloomPass';
import { getSmokeSprite, getSparkSprite } from '../vfx/sprites';
import { useInteractiveAudio } from '../vfx/useInteractiveAudio';

const PANTHER_FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform vec4 uRipples[8];
uniform float uCharge;
uniform float uDischarge;
${COVER_UV_GLSL}

float hexDist(vec2 p) {
  p = abs(p);
  return max(dot(p, normalize(vec2(1.0, 1.73205))), p.x);
}

float hexPattern(vec2 uv, float scale) {
  vec2 r = vec2(1.0, 1.73205);
  vec2 h = r * 0.5;
  vec2 p = uv * scale;
  vec2 a = mod(p, r) - h;
  vec2 b = mod(p - h, r) - h;
  vec2 gv = dot(a, a) < dot(b, b) ? a : b;
  float edge = 0.5 - hexDist(gv);
  return smoothstep(0.055, 0.015, edge);
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 disp = vec2(0.0);
  float kineticMask = 0.0;
  float scarGlow = 0.0;

  for (int i = 0; i < 8; i++) {
    vec4 rp = uRipples[i];
    if (rp.z > 0.0) {
      float age = uTime - rp.z;
      if (age >= 0.0 && age < 1.8) {
        vec2 delta = (vUv - rp.xy) * vec2(aspect, 1.0);
        float d = length(delta);
        float radius = age * (0.55 + rp.w * 0.25);
        float wave = exp(-abs(d - radius) * 26.0) * (1.0 - age / 1.8);
        disp += normalize(delta + 0.0001) * wave * 0.024 * rp.w;
        kineticMask += wave * 1.4;
        scarGlow += exp(-d * 14.0) * (1.0 - age / 1.8) * 0.85;
      }
    }
  }

  if (uDischarge > 0.01) {
    vec2 cd = vUv - 0.5;
    disp += normalize(cd + 0.0001) * uDischarge * 0.035;
    kineticMask += uDischarge * 1.2;
  }

  vec2 uv = getCoverUv(clamp(vUv - disp, 0.001, 0.999), uResolution, uImageSize);
  vec3 col = uHasTexture > 0.5 ? texture2D(uTexture, uv).rgb : vec3(0.03, 0.02, 0.05);

  float weave = hexPattern(vUv * vec2(aspect, 1.0), 28.0);
  float luma = dot(col, vec3(0.299, 0.587, 0.114));

  vec3 lavenderCore = vec3(0.95, 0.86, 1.0);
  vec3 vividViolet = vec3(0.58, 0.2, 0.94);

  // Reveal procedural hexagonal vibranium weave strictly inside traveling wavefronts & impact scars
  float weaveGlow = weave * clamp(kineticMask + scarGlow + uCharge * 0.28, 0.0, 1.8);
  col += mix(vividViolet, lavenderCore, clamp(kineticMask * 0.8, 0.0, 1.0)) * weaveGlow * 0.85;
  col += vividViolet * pow(luma, 1.4) * uCharge * 0.45;
  col += lavenderCore * scarGlow * 0.55;

  gl_FragColor = vec4(col, 1.0);
}
`;

export function BlackPantherModule() {
  const [buffer, setBuffer] = useState(28);
  const { playDeepImpact } = useInteractiveAudio();

  const simRef = useRef({
    ripples: Array.from({ length: 8 }, () => new THREE.Vector4(0.5, 0.5, -10, 1)),
    rippleCursor: 0,
    chargeTarget: 0.28,
    chargeCur: 0.28,
    discharge: 0,
    elapsed: 0,
    smoke: [],
    sparks: [],
  });

  useEffect(() => {
    simRef.current.chargeTarget = buffer / 100;
  }, [buffer]);

  const initialUniforms = useMemo(
    () => ({
      uRipples: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0.5, 0.5, -10, 1)) },
      uCharge: { value: 0.28 },
      uDischarge: { value: 0 },
    }),
    []
  );

  const onBeforeFrame = useCallback((uniforms, dt, elapsed) => {
    const s = simRef.current;
    s.elapsed = elapsed;
    s.chargeCur += (s.chargeTarget - s.chargeCur) * Math.min(1, dt * 6);
    s.discharge = Math.max(0, s.discharge - dt * 1.4);
    uniforms.uCharge.value = s.chargeCur;
    uniforms.uDischarge.value = s.discharge;
    for (let i = 0; i < 8; i++) {
      uniforms.uRipples.value[i].copy(s.ripples[i]);
    }
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const s = simRef.current;
    const smokeViolet = getSmokeSprite('#9333ea', 128);
    const sparkLavender = getSparkSprite('#e9d5ff', 64);

    for (let i = s.smoke.length - 1; i >= 0; i--) {
      const sm = s.smoke[i];
      sm.x += sm.vx;
      sm.y += sm.vy;
      sm.rad += 0.8;
      sm.life -= 0.016;
      if (sm.life <= 0) s.smoke.splice(i, 1);
      else drawBloomSprite(ctx, smokeViolet, sm.x, sm.y, sm.rad, sm.life * 0.55);
    }

    for (let i = s.sparks.length - 1; i >= 0; i--) {
      const sp = s.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vx *= 0.95;
      sp.vy *= 0.95;
      sp.life -= 0.032;
      if (sp.life <= 0) s.sparks.splice(i, 1);
      else drawBloomSprite(ctx, sparkLavender, sp.x, sp.y, sp.rad, sp.life, Math.atan2(sp.vy, sp.vx));
    }
  }, []);

  const triggerHit = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const s = simRef.current;

    s.ripples[s.rippleCursor].set(px / rect.width, 1 - py / rect.height, s.elapsed, 1.0);
    s.rippleCursor = (s.rippleCursor + 1) % 8;

    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2.2 + Math.random() * 5.2;
      s.sparks.push({ x: px, y: py, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, rad: 9, life: 1 });
    }
    soundEngine.playClang(0.75);
    setBuffer((b) => Math.min(100, b + 16));
  };

  const triggerDischarge = () => {
    const s = simRef.current;
    const rect = overlayRef.current?.getBoundingClientRect();
    const cx = (rect?.width || 600) * 0.5;
    const cy = (rect?.height || 340) * 0.5;
    s.ripples[s.rippleCursor].set(0.5, 0.5, s.elapsed, 2.2);
    s.rippleCursor = (s.rippleCursor + 1) % 8;
    s.discharge = 1.0;

    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 3.2;
      s.smoke.push({ x: cx, y: cy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, rad: 38, life: 1 });
    }
    for (let i = 0; i < 36; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 3 + Math.random() * 8;
      s.sparks.push({ x: cx, y: cy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, rad: 12, life: 1 });
    }
    playDeepImpact(48);
    setBuffer(0);
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['black-panther-suit']}
          fragmentShader={PANTHER_FRAGMENT_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerDown={triggerHit}
          className="absolute inset-0 w-full h-full z-10 cursor-crosshair touch-none"
        />

        <div className="absolute top-3 left-3 z-20 pointer-events-none backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-purple-200">
          CLICK SUIT TO FIRE REFRACTION SHOCKWAVES
        </div>

        <div className="absolute bottom-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 w-56">
            <span className="text-[9px] text-purple-200">KINETIC {buffer}%</span>
            <div className="flex-1 h-[3px] bg-white/15">
              <div className="h-full bg-purple-400 transition-all" style={{ width: `${buffer}%` }} />
            </div>
          </div>

          <button
            type="button"
            onClick={triggerDischarge}
            className="backdrop-blur-md bg-purple-950/60 hover:bg-purple-900/70 border border-purple-400/60 px-4 py-1.5 text-[10px] tracking-[0.2em] text-purple-100 cursor-pointer"
          >
            DISCHARGE WAVE
          </button>
        </div>
      </div>
    </div>
  );
}
