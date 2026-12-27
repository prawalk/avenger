import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomPath, drawBloomSprite } from '../vfx/bloomPass';
import { useInteractiveAudio } from '../vfx/useInteractiveAudio';
import { getGlowSprite, getSparkSprite } from '../vfx/sprites';

const SAM_WILSON_SHADER = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform float uTime;
uniform float uMach;
uniform float uBank;
uniform vec2 uWingPos;

${COVER_UV_GLSL}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  // Cloud parallax shift reacting to bank angle & Mach velocity
  vec2 cloudShift = vec2(-uBank * 0.04, fract(uTime * (0.04 + uMach * 0.045)) * 0.03);
  vec2 uv = vUv + cloudShift * 0.35;

  // Prandtl-Glauert vapor condensation cone when Mach >= 1.0
  float vaporCone = 0.0;
  float shockGlow = 0.0;
  if (uMach >= 0.98) {
    float supersonic = clamp((uMach - 0.98) / 1.1, 0.0, 1.0);
    vec2 p = (vUv - uWingPos) * vec2(aspect, 1.0);
    float cs = cos(-uBank * 0.6);
    float sn = sin(-uBank * 0.6);
    p = mat2(cs, -sn, sn, cs) * p;

    // Symmetrical swept Mach cone trailing downstream (negative p.x)
    float spread = mix(0.62, 0.34, supersonic);
    float coneDist = abs(abs(p.y) - max(0.0, -p.x + 0.06) * spread);
    float maskBack = smoothstep(0.06, -0.04, p.x) * smoothstep(-0.55, -0.08, p.x);
    float shimmer = 0.8 + 0.2 * sin(p.x * 48.0 + uTime * 22.0);
    vaporCone = exp(-coneDist * 26.0) * maskBack * supersonic * shimmer;
    shockGlow = exp(-coneDist * 11.0) * maskBack * supersonic * 0.45;
    uv += vec2(vaporCone * 0.015, sign(p.y) * vaporCone * 0.01);
  }

  vec2 covUv = getCoverUv(clamp(uv, 0.001, 0.999), uResolution, uImageSize);
  vec3 col = uHasTexture > 0.5 ? texture2D(uTexture, covUv).rgb : vec3(0.05, 0.08, 0.14);

  col *= 0.66;
  col += vec3(0.86, 0.94, 1.0) * vaporCone * 0.85;
  col += vec3(0.45, 0.78, 0.98) * shockGlow * 0.45;

  float vig = smoothstep(0.95, 0.24, length((vUv - 0.5) * vec2(1.1, 1.0)));
  col *= mix(0.38, 0.96, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

function createStreamlines(count = 132) {
  return Array.from({ length: count }, (_, idx) => ({
    x: Math.random(),
    y: 0.06 + Math.random() * 0.88,
    len: 0.05 + Math.random() * 0.09,
    speed: 0.007 + Math.random() * 0.011,
    hue: idx % 4 === 0 ? '#ef4444' : '#38bdf8',
  }));
}

export function SamWilsonModule() {
  const [machReadout, setMachReadout] = useState(0.88);
  const [bankDeg, setBankDeg] = useState(0);
  const [afterburner, setAfterburner] = useState(false);

  const { setContinuousHum } = useInteractiveAudio();

  const simRef = useRef({
    wingX: 0.5,
    wingY: 0.52,
    targetX: 0.5,
    targetY: 0.52,
    bank: 0,
    mach: 0.88,
    targetMach: 0.88,
    wasSupersonic: false,
    streams: createStreamlines(132),
    lastSync: 0,
  });

  useEffect(() => {
    simRef.current.targetMach = afterburner ? 1.65 : 0.88;
    setContinuousHum(afterburner, 82);
  }, [afterburner, setContinuousHum]);

  const initialUniforms = useMemo(
    () => ({
      uMach: { value: 0.88 },
      uBank: { value: 0 },
      uWingPos: { value: [0.5, 0.48] },
    }),
    []
  );

  const onBeforeFrame = useCallback((uniforms, dt) => {
    const s = simRef.current;
    s.mach += (s.targetMach - s.mach) * Math.min(1, dt * 3.2);
    if (!s.wasSupersonic && s.mach >= 1.0) {
      s.wasSupersonic = true;
      soundEngine.playDeepImpact(48);
    } else if (s.wasSupersonic && s.mach < 0.96) {
      s.wasSupersonic = false;
    }

    uniforms.uMach.value = s.mach;
    uniforms.uBank.value = s.bank;
    uniforms.uWingPos.value = [s.wingX, 1 - s.wingY];
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h, now) => {
    const s = simRef.current;
    ctx.clearRect(0, 0, w, h);

    s.wingX += (s.targetX - s.wingX) * 0.1;
    s.wingY += (s.targetY - s.wingY) * 0.1;
    s.bank += ((s.targetX - 0.5) * 0.95 - s.bank) * 0.12;

    if (now - s.lastSync > 70) {
      s.lastSync = now;
      setMachReadout(Number(s.mach.toFixed(2)));
      setBankDeg(Math.round((s.bank * 180) / Math.PI));
    }

    const wx = s.wingX * w;
    const wy = s.wingY * h;
    const supersonic = s.mach >= 1.0;

    // 132 velocity-faded tapered airflow streamlines bending dynamically around wing vector
    const spdMult = 0.75 + s.mach * 1.45;
    s.streams.forEach((st) => {
      st.x += st.speed * spdMult;
      if (st.x > 1.12) {
        st.x = -0.12;
        st.y = 0.06 + Math.random() * 0.88;
      }

      const x1 = st.x * w;
      const yBase = st.y * h;
      const x0 = x1 - st.len * w * (0.7 + s.mach * 0.75);

      const sampleBend = (px) => {
        const dx = px - wx;
        const dy = yBase - wy;
        const d2 = dx * dx + dy * dy;
        const influence = Math.exp(-d2 / 5800);
        const push = (dy >= 0 ? 1 : -1) * influence * (22 + s.mach * 14) + s.bank * influence * 28;
        return yBase + push;
      };

      const xm = (x0 + x1) * 0.5;
      drawBloomPath(
        ctx,
        (c) => {
          c.moveTo(x0, sampleBend(x0));
          c.quadraticCurveTo(xm, sampleBend(xm), x1, sampleBend(x1));
        },
        {
          coreColor: supersonic ? '#ffffff' : '#e0f2fe',
          midColor: st.hue,
          outerColor: st.hue,
          coreWidth: supersonic ? 1.1 : 0.7,
          midWidth: supersonic ? 2.6 : 1.7,
          outerWidth: 6.0,
          alpha: supersonic ? 0.52 : 0.28,
        }
      );
    });

    // Lens wind streaks at supersonic speed
    if (supersonic) {
      const sparkWhite = getSparkSprite('#e0f2fe', 64);
      for (let i = 0; i < 8; i++) {
        const sy = ((i * 97 + now * 0.1) % h);
        const sx = ((now * 1.4 + i * 190) % (w + 160)) - 80;
        drawBloomSprite(ctx, sparkWhite, sx, sy, 20, 0.32, 0);
      }
    }

    // Translucent glass avionics attitude reticle tilting smoothly with bank angle
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(s.bank);

    drawBloomSprite(ctx, getGlowSprite(supersonic ? '#38bdf8' : '#ef4444', 128), 0, 0, 34, 0.45);
    drawBloomPath(
      ctx,
      (c) => {
        c.moveTo(-64, 0);
        c.lineTo(-20, 0);
        c.lineTo(-10, 8);
        c.lineTo(0, 0);
        c.lineTo(10, 8);
        c.lineTo(20, 0);
        c.lineTo(64, 0);
        c.moveTo(-24, -18);
        c.lineTo(-8, -18);
        c.moveTo(8, -18);
        c.lineTo(24, -18);
        c.moveTo(-24, 18);
        c.lineTo(-8, 18);
        c.moveTo(8, 18);
        c.lineTo(24, 18);
      },
      {
        coreColor: '#ffffff',
        midColor: supersonic ? '#38bdf8' : '#f43f5e',
        outerColor: '#2563eb',
        coreWidth: 1.4,
        midWidth: 3.2,
        outerWidth: 8.5,
        alpha: 0.85,
      }
    );
    ctx.restore();
  }, []);

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['sam-sky']}
          fragmentShader={SAM_WILSON_SHADER}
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
          onPointerDown={() => {
            setAfterburner(true);
            soundEngine.playServo();
          }}
          onPointerUp={() => setAfterburner(false)}
          className="absolute inset-0 w-full h-full cursor-crosshair"
        />

        <div className="pointer-events-none absolute top-3 left-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-neutral-300">
          MOVE TO BANK EXO-7 WINGS · HOLD OR SLIDE ABOVE MACH 1.0 FOR VAPOR CONE
        </div>

        <div className="pointer-events-none absolute top-3 right-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-sky-300">
          MACH {machReadout.toFixed(2)} {machReadout >= 1 ? '// SUPERSONIC' : ''} · BANK {bankDeg}°
        </div>

        <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setAfterburner((v) => !v);
            }}
            className={`px-3 py-1.5 backdrop-blur-md border text-[9px] tracking-[0.2em] cursor-pointer ${
              afterburner
                ? 'border-sky-400 bg-sky-500/25 text-sky-100'
                : 'border-white/20 bg-black/65 text-neutral-200 hover:border-white/55'
            }`}
          >
            {afterburner ? '[ AFTERBURNER: ON ]' : '[ ENGAGE AFTERBURNER ]'}
          </button>

          <input
            type="range"
            min="0.45"
            max="2.1"
            step="0.02"
            value={machReadout}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              simRef.current.targetMach = v;
              simRef.current.mach = v;
            }}
            aria-label="Flight Mach Velocity"
            className="w-40 sm:w-52 accent-sky-400 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
