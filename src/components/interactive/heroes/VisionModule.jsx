import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomPath, drawBloomSprite } from '../vfx/bloomPass';
import { getFlareSprite, getGlowSprite, getSparkSprite } from '../vfx/sprites';

const VISION_SHADER = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform float uTime;
uniform vec2 uStonePos;
uniform float uPhase;
uniform float uBeamFlash;

${COVER_UV_GLSL}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 uv = vUv;

  // Chromatic glass-translucency ripple when PHASE is held
  float phaseRipple = 0.0;
  if (uPhase > 0.01) {
    float wave = sin(vUv.y * 52.0 - uTime * 7.5) * cos(vUv.x * 36.0 + uTime * 4.2);
    vec2 diff = (vUv - uStonePos) * vec2(aspect, 1.0);
    float mask = exp(-length(diff) * 2.1);
    uv += vec2(wave * 0.012, sin(vUv.x * 40.0 + uTime * 5.0) * 0.008) * uPhase * (0.45 + mask * 0.85);
    phaseRipple = (0.5 + 0.5 * wave) * uPhase;
  }

  vec2 covUv = getCoverUv(clamp(uv, 0.001, 0.999), uResolution, uImageSize);
  vec3 col = uHasTexture > 0.5 ? texture2D(uTexture, covUv).rgb : vec3(0.05, 0.04, 0.05);

  if (uPhase > 0.01) {
    float split = 0.008 * uPhase;
    float r = texture2D(uTexture, getCoverUv(clamp(uv + vec2(split, 0.0), 0.001, 0.999), uResolution, uImageSize)).r;
    float b = texture2D(uTexture, getCoverUv(clamp(uv - vec2(split, 0.0), 0.001, 0.999), uResolution, uImageSize)).b;
    vec3 glass = vec3(r * 0.72, mix(col.g, (r + b) * 0.5, 0.45), b * 1.25);
    col = mix(col, glass, uPhase * 0.75);
    col += vec3(0.25, 0.72, 0.95) * phaseRipple * 0.22;
  }

  // Mind Stone warm golden illumination around forehead anchor
  float sd = length((vUv - uStonePos) * vec2(aspect, 1.0));
  col *= 0.68;
  col += vec3(1.0, 0.84, 0.24) * exp(-sd * 9.5) * (0.45 + uBeamFlash * 0.9);
  col += vec3(1.0, 0.92, 0.58) * exp(-abs(vUv.y - uStonePos.y) * 90.0) * exp(-abs(vUv.x - uStonePos.x) * 4.0) * 0.42;

  float vig = smoothstep(0.95, 0.24, length((vUv - 0.5) * vec2(1.1, 1.0)));
  col *= mix(0.42, 1.0, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

export function VisionModule() {
  const [phasing, setPhasing] = useState(false);
  const [deflected, setDeflected] = useState(0);
  const [impacts, setImpacts] = useState(0);

  const simRef = useRef({
    stoneX: 0.5,
    stoneY: 0.28,
    phaseTarget: 0,
    phase: 0,
    beamFlash: 0,
    bolts: [],
    sparks: [],
    beams: [],
    lastSpawn: 0,
  });

  useEffect(() => {
    simRef.current.phaseTarget = phasing ? 1 : 0;
  }, [phasing]);

  const initialUniforms = useMemo(
    () => ({
      uStonePos: { value: [0.5, 0.72] },
      uPhase: { value: 0 },
      uBeamFlash: { value: 0 },
    }),
    []
  );

  const onBeforeFrame = useCallback((uniforms, dt) => {
    const s = simRef.current;
    s.phase += (s.phaseTarget - s.phase) * Math.min(1, dt * 8.5);
    s.beamFlash = Math.max(0, s.beamFlash - dt * 2.8);
    uniforms.uStonePos.value = [s.stoneX, 1 - s.stoneY];
    uniforms.uPhase.value = s.phase;
    uniforms.uBeamFlash.value = s.beamFlash;
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h, now) => {
    const s = simRef.current;
    const t = now * 0.001;
    ctx.clearRect(0, 0, w, h);

    const fx = s.stoneX * w;
    const fy = s.stoneY * h;

    // Spawn incoming energy streaks periodically
    if (now - s.lastSpawn > 750) {
      s.lastSpawn = now;
      const fromLeft = Math.random() < 0.5;
      const sx = fromLeft ? -16 : w + 16;
      const sy = h * (0.18 + Math.random() * 0.58);
      const tx = fx + (Math.random() - 0.5) * 26;
      const ty = fy + 28 + (Math.random() - 0.5) * 58;
      const ang = Math.atan2(ty - sy, tx - sx);
      const spd = 5.4 + Math.random() * 2.4;
      s.bolts.push({
        x: sx,
        y: sy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        resolved: false,
        ghost: false,
      });
    }

    const flareGold = getFlareSprite('#fde047', 256, 64);
    const glowGold = getGlowSprite('#facc15', 128);
    const glowCyan = getGlowSprite('#38bdf8', 96);
    const sparkAmber = getSparkSprite('#fb923c', 64);

    // Crystalline neural constellation around forehead Mind Stone
    const nodes = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2 + t * 0.45;
      const r = 24 + Math.sin(t * 2 + i) * 6;
      return { x: fx + Math.cos(a) * r, y: fy + Math.sin(a) * r * 0.72 };
    });

    drawBloomPath(
      ctx,
      (c) => {
        nodes.forEach((n, idx) => {
          const next = nodes[(idx + 1) % nodes.length];
          c.moveTo(fx, fy);
          c.lineTo(n.x, n.y);
          c.lineTo(next.x, next.y);
        });
      },
      {
        coreColor: s.phase > 0.4 ? '#e0f2fe' : '#fefce8',
        midColor: s.phase > 0.4 ? '#38bdf8' : '#eab308',
        outerColor: s.phase > 0.4 ? '#0284c7' : '#ca8a04',
        coreWidth: 0.9,
        midWidth: 2.2,
        outerWidth: 6.5,
        alpha: 0.42 + s.beamFlash * 0.4,
      }
    );

    drawBloomSprite(ctx, glowGold, fx, fy, 28 + s.beamFlash * 24, 0.72);
    drawBloomSprite(ctx, flareGold, fx, fy, 92 + s.beamFlash * 60, 0.78);

    // Update incoming energy streaks: solid impacts explode sparks, phase refracts straight through
    for (let i = s.bolts.length - 1; i >= 0; i--) {
      const b = s.bolts[i];
      b.x += b.vx;
      b.y += b.vy;

      const distToCore = Math.hypot(b.x - fx, b.y - (fy + 22));
      if (!b.resolved && distToCore < 38) {
        b.resolved = true;
        if (s.phase >= 0.4) {
          b.ghost = true;
          soundEngine.playSonicPing();
          setDeflected((c) => c + 1);
        } else {
          soundEngine.playClang(1.3);
          setImpacts((c) => c + 1);
          for (let k = 0; k < 14; k++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 2 + Math.random() * 5;
            s.sparks.push({ x: b.x, y: b.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1 });
          }
          s.bolts.splice(i, 1);
          continue;
        }
      }

      if (b.x < -60 || b.x > w + 60 || b.y < -60 || b.y > h + 60) {
        s.bolts.splice(i, 1);
        continue;
      }

      // If phasing while passing through core zone, apply gentle sinusoidal refraction bend
      const bendY = b.ghost && distToCore < 90 ? Math.sin(t * 24 + b.x * 0.08) * 2.2 : 0;

      drawBloomPath(
        ctx,
        (c) => {
          c.moveTo(b.x - b.vx * 5, b.y - b.vy * 5 + bendY);
          c.lineTo(b.x, b.y);
        },
        {
          coreColor: '#ffffff',
          midColor: b.ghost ? '#38bdf8' : '#f43f5e',
          outerColor: b.ghost ? '#0284c7' : '#be123c',
          coreWidth: 1.5,
          midWidth: 4.0,
          outerWidth: 10.0,
          alpha: b.ghost ? 0.48 : 0.9,
        }
      );

      if (b.ghost && distToCore < 70) {
        drawBloomSprite(ctx, glowCyan, b.x, b.y, 18, 0.35);
      }
    }

    // Outgoing Mind Stone solar beams
    for (let i = s.beams.length - 1; i >= 0; i--) {
      const bm = s.beams[i];
      bm.life -= 0.038;
      if (bm.life <= 0) {
        s.beams.splice(i, 1);
        continue;
      }
      drawBloomPath(
        ctx,
        (c) => {
          c.moveTo(fx, fy);
          c.lineTo(bm.tx, bm.ty);
        },
        {
          coreColor: '#ffffff',
          midColor: '#fde047',
          outerColor: '#ca8a04',
          coreWidth: 3.2 * bm.life,
          midWidth: 9 * bm.life,
          outerWidth: 22 * bm.life,
          alpha: bm.life,
        }
      );
    }

    // Impact sparks (only when solid)
    for (let i = s.sparks.length - 1; i >= 0; i--) {
      const sp = s.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.2;
      sp.life -= 0.035;
      if (sp.life <= 0) s.sparks.splice(i, 1);
      else drawBloomSprite(ctx, sparkAmber, sp.x, sp.y, 12, sp.life, Math.atan2(sp.vy, sp.vx));
    }
  }, []);

  const fireBeam = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const tx = e.clientX - rect.left;
    const ty = e.clientY - rect.top;
    if (phasing) return;
    simRef.current.beamFlash = 1.0;
    simRef.current.beams.push({ tx, ty, life: 1.0 });
    if (!soundEngine.isMuted) {
      soundEngine.ensureContext();
      soundEngine.playTone({ type: 'sine', freq: 640, endFreq: 320, duration: 0.26, gain: 0.2, attack: 0.004, reverb: 0.4 });
      soundEngine.playNoise({ duration: 0.22, gain: 0.14, filterType: 'bandpass', freq: 1900, endFreq: 680, q: 1.8, reverb: 0.35 });
    }
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['vision-mindstone']}
          fragmentShader={VISION_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onClick={fireBeam}
          className="absolute inset-0 w-full h-full cursor-crosshair"
        />

        <div className="pointer-events-none absolute top-3 left-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-neutral-300">
          {phasing
            ? 'INTANGIBLE PHASE: INCOMING STREAKS REFRACT HARMLESSLY'
            : 'SOLID SYNTHETIC DENSITY: CLICK TO FIRE MIND STONE BEAM'}
        </div>

        <div className="pointer-events-none absolute top-3 right-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-yellow-300">
          PHASED: {deflected} · IMPACTS: {impacts}
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onPointerDown={() => {
              soundEngine.playServo();
              setPhasing(true);
            }}
            onPointerUp={() => setPhasing(false)}
            onPointerLeave={() => setPhasing(false)}
            onKeyDown={(e) => {
              if (e.code === 'Space' || e.code === 'Enter') setPhasing(true);
            }}
            onKeyUp={() => setPhasing(false)}
            className={`px-4 py-1.5 backdrop-blur-md border text-[9px] tracking-[0.22em] cursor-pointer transition-colors ${
              phasing
                ? 'border-sky-400 bg-sky-500/25 text-sky-100'
                : 'border-white/25 bg-black/65 text-white hover:border-white/60'
            }`}
          >
            [ HOLD TO PHASE ]
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPhasing((p) => !p);
            }}
            className="px-3 py-1.5 backdrop-blur-md bg-black/65 border border-white/20 hover:border-white/55 text-[9px] tracking-[0.2em] text-neutral-300 cursor-pointer"
          >
            {phasing ? '[ LOCK SOLID ]' : '[ TOGGLE PHASE ]'}
          </button>
        </div>
      </div>
    </div>
  );
}
