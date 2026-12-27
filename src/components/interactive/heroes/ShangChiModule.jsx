import React, { useCallback, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomPath, drawBloomSprite } from '../vfx/bloomPass';
import { getFlareSprite, getGlowSprite } from '../vfx/sprites';

const SHANGCHI_SHADER = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform float uTime;
uniform vec2 uShockPos;
uniform float uShockAge;
uniform vec2 uOrbCenter;

${COVER_UV_GLSL}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 uv = vUv;

  float waveGlow = 0.0;
  if (uShockAge > 0.0 && uShockAge < 1.35) {
    vec2 diff = (uv - uShockPos) * vec2(aspect, 1.0);
    float d = length(diff);
    float front = uShockAge * 0.95;
    float band = exp(-abs(d - front) * 28.0);
    float ripple = sin((d - front) * 56.0) * band * (1.0 - uShockAge / 1.35);
    uv += (d > 0.001 ? normalize(diff) : vec2(0.0)) * ripple * 0.025;
    waveGlow = band * (1.0 - uShockAge / 1.35);
  }

  vec2 covUv = getCoverUv(clamp(uv, 0.001, 0.999), uResolution, uImageSize);
  vec3 col = uHasTexture > 0.5 ? texture2D(uTexture, covUv).rgb : vec3(0.05, 0.05, 0.06);

  // Ta Lo golden-emerald ambient aura near ring orbit cluster
  float cDist = length((vUv - uOrbCenter) * vec2(aspect, 1.0));
  col += vec3(0.32, 0.2, 0.04) * exp(-cDist * 3.8) * 0.55;
  col += vec3(1.0, 0.78, 0.24) * waveGlow * 0.65;

  float vig = smoothstep(0.95, 0.26, length((vUv - 0.5) * vec2(1.1, 1.0)));
  col *= mix(0.45, 0.92, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

function buildRingSet() {
  return Array.from({ length: 10 }, (_, idx) => ({
    id: idx,
    angle: (idx / 10) * Math.PI * 2,
    orbitRadius: 48 + (idx % 3) * 24,
    tiltX: (idx % 2 === 0 ? 1 : -1) * (0.45 + (idx % 4) * 0.14),
    tiltY: ((idx % 3) - 1) * 0.35,
    speed: 1.45 + (idx % 4) * 0.28,
    radius: 14 + (idx % 2) * 3,
    burstOffset: 0,
  }));
}

function drawMetallicRing(ctx, x, y, radius, foreshorten, rot, depthScale, glint) {
  const rx = radius * depthScale;
  const ry = Math.max(3.5, radius * foreshorten * depthScale);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  // Outer golden bloom halo
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.22 + glint * 0.35;
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 7 * depthScale;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Bevel-lit bronze/gold body
  const metalGrad = ctx.createLinearGradient(-rx, -ry, rx, ry);
  metalGrad.addColorStop(0.0, '#fffbeb');
  metalGrad.addColorStop(0.28, '#fbbf24');
  metalGrad.addColorStop(0.65, '#b45309');
  metalGrad.addColorStop(1.0, '#451a03');

  ctx.strokeStyle = metalGrad;
  ctx.lineWidth = 3.6 * depthScale;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp top-left specular bevel highlight arc
  ctx.strokeStyle = 'rgba(255, 251, 235, 0.9)';
  ctx.lineWidth = 1.2 * depthScale;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx * 0.96, ry * 0.96, 0, -Math.PI * 0.85, -Math.PI * 0.12);
  ctx.stroke();

  ctx.restore();
}

export function ShangChiModule() {
  const [stance, setStance] = useState('ORBIT');
  const [waves, setWaves] = useState(0);

  const simRef = useRef({
    targetX: 0.5,
    targetY: 0.5,
    cx: 0.5,
    cy: 0.5,
    vx: 0,
    vy: 0,
    rings: buildRingSet(),
    ribbons: [[], [], []],
    shockAge: 9,
    shockPos: [0.5, 0.5],
    burst: 0,
    glints: [],
  });

  const initialUniforms = useMemo(
    () => ({
      uShockPos: { value: [0.5, 0.5] },
      uShockAge: { value: 9 },
      uOrbCenter: { value: [0.5, 0.5] },
    }),
    []
  );

  const onBeforeFrame = useCallback((uniforms, dt) => {
    const s = simRef.current;
    s.shockAge = Math.min(9, s.shockAge + dt * 1.15);
    s.burst = Math.max(0, s.burst - dt * 1.8);
    uniforms.uShockAge.value = s.shockAge;
    uniforms.uShockPos.value = s.shockPos;
    uniforms.uOrbCenter.value = [s.cx, 1 - s.cy];
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h, now) => {
    const s = simRef.current;
    const t = now * 0.001;
    ctx.clearRect(0, 0, w, h);

    // Spring-follow cursor
    const prevX = s.cx;
    const prevY = s.cy;
    s.cx += (s.targetX - s.cx) * 0.14;
    s.cy += (s.targetY - s.cy) * 0.14;
    s.vx = (s.cx - prevX) * w;
    s.vy = (s.cy - prevY) * h;

    const centerPx = s.cx * w;
    const centerPy = s.cy * h;
    const speed = Math.hypot(s.vx, s.vy);

    // Update 3 tapered silk wind-ribbon trails (gold + Ta Lo emerald)
    s.ribbons.forEach((trail, idx) => {
      const ang = t * (1.8 + idx * 0.55) + idx * 2.1;
      const rad = 24 + idx * 18 + Math.min(35, speed * 1.2);
      const px = centerPx + Math.cos(ang) * rad;
      const py = centerPy + Math.sin(ang * 0.85) * rad * 0.65;
      trail.unshift({ x: px, y: py });
      if (trail.length > 26) trail.pop();

      if (trail.length > 4) {
        const isEmerald = idx === 1;
        for (let k = 0; k < trail.length - 1; k++) {
          const p1 = trail[k];
          const p2 = trail[k + 1];
          const frac = 1 - k / (trail.length - 1);
          drawBloomPath(
            ctx,
            (c) => {
              c.moveTo(p1.x, p1.y);
              c.lineTo(p2.x, p2.y);
            },
            {
              coreColor: isEmerald ? '#d1fae5' : '#fef3c7',
              midColor: isEmerald ? '#10b981' : '#f59e0b',
              outerColor: isEmerald ? '#047857' : '#b45309',
              coreWidth: 1.5 * frac,
              midWidth: 4.5 * frac,
              outerWidth: 11 * frac,
              alpha: frac * 0.52,
            }
          );
        }
      }
    });

    // Compute 3D orbital coordinates for all 10 rings and depth-sort back-to-front
    const projected = s.rings.map((ring) => {
      const dir = stance === 'WHIP' ? 1.55 : 1.0;
      const a = ring.angle + t * ring.speed * dir;
      const rOrbit = ring.orbitRadius + s.burst * 95 + Math.min(28, speed * 0.9);
      const ox = Math.cos(a) * rOrbit;
      const oy = Math.sin(a) * rOrbit * Math.cos(ring.tiltX);
      const oz = Math.sin(a) * rOrbit * Math.sin(ring.tiltX);

      const depthScale = 0.82 + (oz / 140 + 0.5) * 0.36;
      const foreshorten = 0.36 + 0.54 * Math.abs(Math.cos(a * 0.5 + ring.tiltY));
      return {
        ring,
        x: centerPx + ox,
        y: centerPy + oy,
        z: oz,
        depthScale,
        foreshorten,
        rot: a * 0.65 + ring.tiltY,
      };
    });

    projected.sort((a, b) => a.z - b.z);

    // Draw rings & spawn glint flares where adjacent rings snap close
    const flare = getFlareSprite('#fde047', 192, 48);
    const glow = getGlowSprite('#fbbf24', 96);

    for (let i = 0; i < projected.length; i++) {
      const cur = projected[i];
      let closeGlint = 0;
      for (let j = i + 1; j < projected.length; j++) {
        const d = Math.hypot(cur.x - projected[j].x, cur.y - projected[j].y);
        if (d < 22) {
          closeGlint = Math.max(closeGlint, 1 - d / 22);
        }
      }
      drawMetallicRing(ctx, cur.x, cur.y, cur.ring.radius, cur.foreshorten, cur.rot, cur.depthScale, closeGlint);
      if (closeGlint > 0.35) {
        drawBloomSprite(ctx, flare, cur.x, cur.y, 26 * closeGlint, closeGlint * 0.75, cur.rot);
      }
    }

    drawBloomSprite(ctx, glow, centerPx, centerPy, 22 + s.burst * 34, 0.45 + s.burst * 0.45);
  }, [stance]);

  const triggerShock = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const s = simRef.current;
    s.shockAge = 0.01;
    s.shockPos = [
      (e.clientX - rect.left) / Math.max(rect.width, 1),
      1 - (e.clientY - rect.top) / Math.max(rect.height, 1),
    ];
    s.burst = 1.0;
    soundEngine.playHarmonicChord([293.66, 440, 587.33, 880], 0.55);
    soundEngine.playClang(1.38);
    setWaves((n) => n + 1);
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['shangchi-talo']}
          fragmentShader={SHANGCHI_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
            const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);
            const s = simRef.current;
            const jump = Math.hypot(nx - s.targetX, ny - s.targetY);
            s.targetX = nx;
            s.targetY = ny;
            if (jump > 0.14 && s.shockAge > 0.45) {
              s.shockAge = 0.01;
              s.shockPos = [nx, 1 - ny];
              soundEngine.playClang(1.55);
            }
          }}
          onClick={triggerShock}
          className="absolute inset-0 w-full h-full cursor-pointer"
        />

        <div className="pointer-events-none absolute top-3 left-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-neutral-300">
          MOVE TO GUIDE TEN RINGS · FAST SNAP OR CLICK FOR TA LO SHOCKWAVE
        </div>

        <div className="pointer-events-none absolute top-3 right-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-amber-300">
          SURGES: {waves}
        </div>

        <div className="absolute bottom-3 left-3 flex gap-2">
          {['ORBIT', 'WHIP'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.playClick();
                setStance(m);
              }}
              className={`px-3 py-1.5 backdrop-blur-md border text-[9px] tracking-[0.2em] cursor-pointer ${
                stance === m ? 'border-amber-400/80 bg-amber-500/20 text-amber-100' : 'border-white/15 bg-black/60 text-neutral-400'
              }`}
            >
              [ STANCE: {m} ]
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
