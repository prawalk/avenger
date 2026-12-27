import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomBezierStrand, drawBloomSprite } from '../vfx/bloomPass';
import { getGlowSprite, getSparkSprite } from '../vfx/sprites';
import { useInteractiveAudio } from '../vfx/useInteractiveAudio';

const LOKI_FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uMouse;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform float uRestored;
uniform float uChannel;
uniform float uShock;
${COVER_UV_GLSL}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.04;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = getCoverUv(vUv, uResolution, uImageSize);
  vec2 core = vec2(0.5, 0.24);
  vec2 toCenter = vUv - core;
  float dist = length(toCenter);

  // Subtle FBM heat shimmer rising around Yggdrasil core
  float shimmer = (fbm(vUv * 7.5 - vec2(0.0, uTime * 0.45)) - 0.5) * (0.004 + uChannel * 0.008);
  float shockRing = exp(-abs(dist - uShock * 1.1) * 28.0) * step(0.01, uShock) * (1.0 - uShock);
  vec2 sampleUv = clamp(uv + normalize(toCenter + 0.0001) * (shimmer - shockRing * 0.018), 0.001, 0.999);

  vec3 texCol = uHasTexture > 0.5 ? texture2D(uTexture, sampleUv).rgb : vec3(0.02, 0.06, 0.04);
  float luma = dot(texCol, vec3(0.299, 0.587, 0.114));

  // Cool desaturated fog on unrestored edges -> rich emerald saturation as strands weave
  float satMix = clamp(0.32 + uRestored * 0.72 + uChannel * 0.25, 0.0, 1.25);
  vec3 coolMuted = vec3(luma * 0.78, luma * 0.92, luma * 0.88);
  vec3 baseCol = mix(coolMuted, texCol, satMix);

  float fog = fbm(vUv * 3.8 + vec2(uTime * 0.08, -uTime * 0.12));
  float outerDim = smoothstep(0.18, 0.92, dist) * (1.0 - uRestored * 0.68);
  baseCol = mix(baseCol, vec3(0.02, 0.04, 0.04), outerDim * (0.45 + fog * 0.25));

  // Radial volumetric god-rays & pulsing golden canopy sap veins
  float angle = atan(toCenter.y, toCenter.x);
  float rays = pow(max(0.0, cos(angle * 7.0 + sin(uTime * 0.55) * 0.8)), 5.0);
  float rayMask = exp(-dist * 1.65) * (0.12 + uRestored * 0.35 + uChannel * 0.75);

  float veinWave = pow(max(0.0, sin(dist * 24.0 - uTime * 3.2 + fog * 3.0)), 6.0);
  float canopyZone = smoothstep(0.25, 0.85, vUv.y);
  vec3 emeraldCol = vec3(0.06, 0.76, 0.45);
  vec3 goldCol = vec3(0.95, 0.78, 0.28);

  baseCol += mix(emeraldCol, goldCol, 0.35) * rays * rayMask;
  baseCol += mix(emeraldCol, goldCol, canopyZone * 0.7) * veinWave * (0.06 + uRestored * 0.22 + uChannel * 0.35) * luma;
  baseCol += goldCol * shockRing * 0.6;

  // Vignette grounding into obsidian frame
  float vig = smoothstep(1.02, 0.28, length((vUv - 0.5) * vec2(1.1, 1.3)));
  gl_FragColor = vec4(baseCol * (0.55 + 0.45 * vig), 1.0);
}
`;

const CANOPY_PINS = [
  { id: 'asgard', label: 'ASGARD · ETERNAL REALM', xPct: 0.21, yPct: 0.25 },
  { id: 'ny', label: 'NEW YORK 2012 · TESSERACT', xPct: 0.34, yPct: 0.16 },
  { id: 'sacred', label: 'SACRED TIMELINE · CORE', xPct: 0.5, yPct: 0.11 },
  { id: 'lamentis', label: 'LAMENTIS-1 · NEXUS', xPct: 0.66, yPct: 0.18 },
  { id: 'citadel', label: 'CITADEL AT END OF TIME', xPct: 0.79, yPct: 0.25 },
  { id: 'tva', label: 'TVA · TEMPORAL LOOM', xPct: 0.86, yPct: 0.38 },
];

export function LokiModule() {
  const [restoredCount, setRestoredCount] = useState(0);
  const [channeling, setChanneling] = useState(false);
  const [activePinLabel, setActivePinLabel] = useState('DRAG LOOSE FILAMENTS INTO CORE TRUNK');

  const { playHarmonicChord, setContinuousHum } = useInteractiveAudio();

  const stateRef = useRef({
    restoredTarget: 0,
    restoredCur: 0,
    channelTarget: 0,
    channelCur: 0,
    shockCur: 0,
    draggingId: null,
    selectedPinId: null,
    sparks: [],
    pulses: [],
    pollen: Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 53) % 100) / 100,
      y: ((i * 37) % 100) / 100,
      sp: 0.04 + (i % 4) * 0.02,
      size: 6 + (i % 3) * 4,
      gold: i % 2 === 0,
    })),
    strands: [
      { id: 1, xPct: 0.14, yPct: 0.76, homeXPct: 0.12, woven: false },
      { id: 2, xPct: 0.22, yPct: 0.82, homeXPct: 0.21, woven: false },
      { id: 3, xPct: 0.31, yPct: 0.85, homeXPct: 0.3, woven: false },
      { id: 4, xPct: 0.69, yPct: 0.85, homeXPct: 0.7, woven: false },
      { id: 5, xPct: 0.78, yPct: 0.82, homeXPct: 0.79, woven: false },
      { id: 6, xPct: 0.86, yPct: 0.76, homeXPct: 0.88, woven: false },
    ],
  });

  useEffect(() => {
    stateRef.current.restoredTarget = restoredCount / 6;
  }, [restoredCount]);

  useEffect(() => {
    stateRef.current.channelTarget = channeling ? 1 : 0;
    setContinuousHum(channeling, 56);
  }, [channeling, setContinuousHum]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Space' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        setChanneling(true);
      }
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

  const initialUniforms = useMemo(
    () => ({
      uRestored: { value: 0 },
      uChannel: { value: 0 },
      uShock: { value: 0 },
    }),
    []
  );

  const onBeforeFrame = useCallback((uniforms, dt) => {
    const s = stateRef.current;
    s.restoredCur += (s.restoredTarget - s.restoredCur) * Math.min(1, dt * 4.5);
    s.channelCur += (s.channelTarget - s.channelCur) * Math.min(1, dt * 5.0);
    if (s.shockCur > 0) {
      s.shockCur = Math.min(1, s.shockCur + dt * 1.8);
      if (s.shockCur >= 1) s.shockCur = 0;
    }
    uniforms.uRestored.value = s.restoredCur;
    uniforms.uChannel.value = s.channelCur;
    uniforms.uShock.value = s.shockCur;
  }, []);

  const overlayCanvasRef = useHiDpiCanvas((ctx, w, h, now) => {
    const s = stateRef.current;
    const t = now * 0.001;
    const trunkX = w * 0.5;
    const rootY = h * 0.96;

    ctx.clearRect(0, 0, w, h);

    const glowEmerald = getGlowSprite('#10b981', 128);
    const glowGold = getGlowSprite('#f5d06f', 128);
    const sparkEmerald = getSparkSprite('#34d399', 64);
    const sparkGold = getSparkSprite('#fde047', 64);

    // 1. Loose & Woven Timeline Filaments (3-pass additive bloom)
    s.strands.forEach((st, idx) => {
      if (st.woven) {
        const bx = w * (0.16 + idx * 0.136);
        const by = h * 0.17;
        drawBloomBezierStrand(
          ctx,
          { x: trunkX + (idx - 2.5) * 6, y: rootY },
          { x: trunkX, y: h * 0.62 },
          { x: trunkX + (bx - trunkX) * 0.35, y: h * 0.36 },
          { x: bx, y: by },
          {
            coreColor: '#fef9c3',
            midColor: idx % 2 === 0 ? '#10b981' : '#d4af37',
            outerColor: '#059669',
            coreWidth: 1.3 + s.channelCur * 0.7,
            midWidth: 4 + s.channelCur * 2,
            outerWidth: 10 + s.channelCur * 4,
            alpha: 0.72 + s.channelCur * 0.28,
          }
        );
      } else {
        // Organic curl-noise tip drift
        const curX = s.draggingId === st.id ? st.xPct * w : st.xPct * w + Math.sin(t * 2.1 + idx * 1.4) * 9;
        const curY = s.draggingId === st.id ? st.yPct * h : st.yPct * h + Math.cos(t * 1.7 + idx) * 7;
        drawBloomBezierStrand(
          ctx,
          { x: st.homeXPct * w, y: h },
          { x: st.homeXPct * w + Math.sin(t + idx) * 14, y: h * 0.9 },
          { x: curX - 8, y: curY + 24 },
          { x: curX, y: curY },
          {
            coreColor: '#f1f5f9',
            midColor: '#94a3b8',
            outerColor: '#34d399',
            coreWidth: 1.2,
            midWidth: 3.4,
            outerWidth: 9.0,
            alpha: 0.6 + 0.25 * Math.sin(t * 4 + idx),
          }
        );
        drawBloomSprite(ctx, glowEmerald, curX, curY, 15, 0.85);
      }
    });

    // 2. Canopy Branch Pulses
    for (let i = s.pulses.length - 1; i >= 0; i--) {
      const p = s.pulses[i];
      p.prog += 0.028;
      if (p.prog >= 1) {
        s.pulses.splice(i, 1);
      } else {
        const px = trunkX + (p.tx * w - trunkX) * p.prog;
        const py = rootY + (p.ty * h - rootY) * p.prog;
        drawBloomSprite(ctx, glowGold, px, py, 20, 0.95);
      }
    }

    // 3. Velocity-stretched spark sprites
    for (let i = s.sparks.length - 1; i >= 0; i--) {
      const sp = s.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vx *= 0.96;
      sp.vy *= 0.96;
      sp.life -= 0.026;
      if (sp.life <= 0) {
        s.sparks.splice(i, 1);
      } else {
        const ang = Math.atan2(sp.vy, sp.vx);
        drawBloomSprite(ctx, sp.gold ? sparkGold : sparkEmerald, sp.x, sp.y, sp.rad, sp.life, ang);
      }
    }

    // 4. Floating Golden Pollen Sprites
    s.pollen.forEach((pl, idx) => {
      pl.y -= (pl.sp * (0.2 + s.channelCur * 0.9)) * 0.016;
      if (pl.y < -0.05) pl.y = 1.05;
      const px = pl.x * w + Math.sin(t * 0.9 + idx) * 12;
      const py = pl.y * h;
      drawBloomSprite(ctx, pl.gold ? glowGold : glowEmerald, px, py, pl.size, 0.16 + s.channelCur * 0.32);
    });
  }, []);

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['loki-yggdrasil']}
          fragmentShader={LOKI_FRAGMENT_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayCanvasRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / rect.width;
            const ny = (e.clientY - rect.top) / rect.height;
            const s = stateRef.current;

            const targetStrand = s.strands.find(
              (st) => !st.woven && Math.hypot((st.xPct - nx) * rect.width, (st.yPct - ny) * rect.height) < 34
            );
            if (targetStrand) {
              s.draggingId = targetStrand.id;
              e.currentTarget.setPointerCapture(e.pointerId);
            }
          }}
          onPointerMove={(e) => {
            const s = stateRef.current;
            if (s.draggingId === null) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const nx = Math.max(0.04, Math.min(0.96, (e.clientX - rect.left) / rect.width));
            const ny = Math.max(0.15, Math.min(0.96, (e.clientY - rect.top) / rect.height));
            const st = s.strands.find((item) => item.id === s.draggingId);
            if (!st) return;
            st.xPct = nx;
            st.yPct = ny;

            if (Math.abs(nx - 0.5) < 0.08 && ny < 0.72) {
              st.woven = true;
              s.draggingId = null;
              s.shockCur = 0.02;
              const cx = rect.width * 0.5;
              const cy = ny * rect.height;
              for (let i = 0; i < 28; i++) {
                const a = Math.random() * Math.PI * 2;
                const spd = 2.5 + Math.random() * 6.5;
                s.sparks.push({
                  x: cx,
                  y: cy,
                  vx: Math.cos(a) * spd,
                  vy: Math.sin(a) * spd,
                  rad: 10 + Math.random() * 10,
                  life: 1,
                  gold: i % 2 === 0,
                });
              }
              playHarmonicChord([220, 277.18, 329.63, 440], 0.75);
              setRestoredCount(s.strands.filter((x) => x.woven).length);
            }
          }}
          onPointerUp={() => { stateRef.current.draggingId = null; }}
          className="absolute inset-0 w-full h-full z-10 cursor-grab active:cursor-grabbing touch-none"
        />

        {/* Minimal Frosted-Glass Canopy Branch Hotspot Pins */}
        {CANOPY_PINS.map((pin) => (
          <button
            key={pin.id}
            type="button"
            onMouseEnter={() => setActivePinLabel(pin.label)}
            onClick={() => {
              stateRef.current.selectedPinId = pin.id;
              stateRef.current.pulses.push({ tx: pin.xPct, ty: pin.yPct, prog: 0 });
              setActivePinLabel(pin.label);
              playHarmonicChord([329.63, 440, 659.25], 0.45);
            }}
            style={{ left: `${pin.xPct * 100}%`, top: `${pin.yPct * 100}%` }}
            aria-label={pin.label}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-20 w-5 h-5 rounded-full backdrop-blur-md bg-black/50 border border-emerald-300/60 hover:border-amber-300 hover:scale-125 transition-all cursor-pointer flex items-center justify-center"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
          </button>
        ))}

        {/* Tucked Frosted Telemetry Edge Controls */}
        <div className="absolute top-3 left-3 z-20 pointer-events-none backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-emerald-200">
          {activePinLabel}
        </div>

        <div className="absolute bottom-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-amber-200">
            TIMELINES RESTORED: {restoredCount}/6
          </div>

          <button
            type="button"
            onPointerDown={() => setChanneling(true)}
            onPointerUp={() => setChanneling(false)}
            onPointerLeave={() => setChanneling(false)}
            className={`pointer-events-auto backdrop-blur-md px-3.5 py-1.5 border text-[10px] tracking-[0.2em] cursor-pointer transition-colors ${
              channeling
                ? 'bg-emerald-950/70 border-emerald-300 text-white'
                : 'bg-black/50 border-white/15 text-emerald-200 hover:border-emerald-400/60'
            }`}
          >
            {channeling ? 'CHANNELING PURPOSE...' : 'HOLD SPACE / CHANNEL PURPOSE'}
          </button>
        </div>
      </div>
    </div>
  );
}
