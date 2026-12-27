import React, { useCallback, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomSprite } from '../vfx/bloomPass';
import { getGlowSprite, getSparkSprite } from '../vfx/sprites';

const MOON_KNIGHT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform vec2 uMoonPos;
uniform float uAlterMix;
${COVER_UV_GLSL}

void main() {
  vec2 uv = getCoverUv(vUv, uResolution, uImageSize);
  vec2 texel = 2.0 / max(uResolution, vec2(1.0));
  vec3 tex = uHasTexture > 0.5 ? texture2D(uTexture, uv).rgb : vec3(0.06, 0.07, 0.1);

  // Pseudo-normal relief map computed from temple masonry luminance
  float hL = dot(texture2D(uTexture, clamp(uv - vec2(texel.x, 0.0), 0.0, 1.0)).rgb, vec3(0.3, 0.59, 0.11));
  float hR = dot(texture2D(uTexture, clamp(uv + vec2(texel.x, 0.0), 0.0, 1.0)).rgb, vec3(0.3, 0.59, 0.11));
  float hD = dot(texture2D(uTexture, clamp(uv - vec2(0.0, texel.y), 0.0, 1.0)).rgb, vec3(0.3, 0.59, 0.11));
  float hU = dot(texture2D(uTexture, clamp(uv + vec2(0.0, texel.y), 0.0, 1.0)).rgb, vec3(0.3, 0.59, 0.11));
  vec3 normal = normalize(vec3((hL - hR) * 4.5, (hD - hU) * 4.5, 0.65));

  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec3 lightVec = normalize(vec3((uMoonPos - vUv) * vec2(aspect, 1.0), 0.36));
  float diff = max(0.0, dot(normal, lightVec));
  vec3 halfDir = normalize(lightVec + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(0.0, dot(normal, halfDir)), 18.0);

  // Volumetric silver god-rays fanning down from moon arc position
  vec2 fromMoon = (vUv - uMoonPos) * vec2(aspect, 1.0);
  float rayDist = length(fromMoon);
  float rayAng = atan(fromMoon.y, fromMoon.x);
  float rays = pow(max(0.0, cos(rayAng * 6.0 + uTime * 0.25)), 4.0) * exp(-rayDist * 2.1);

  // Alter color grade shift: Steven (cool indigo) -> Marc (silver moonlight) -> Jake (stark obsidian shadow)
  vec3 coolNight = tex * vec3(0.24, 0.28, 0.42);
  vec3 lunarLit = tex * (0.45 + diff * 1.15) + vec3(0.82, 0.88, 1.0) * (spec * 0.38 + rays * 0.38);
  vec3 col = mix(coolNight, lunarLit, clamp(0.35 + diff * 0.65, 0.0, 1.0));

  if (uAlterMix < 0.34) {
    col = mix(col, col * vec3(0.85, 0.92, 1.18), 0.45);
  } else if (uAlterMix > 0.68) {
    col = pow(max(col, vec3(0.0)), vec3(1.22)) * 0.92;
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

export function MoonKnightModule() {
  const [alterLabel, setAlterLabel] = useState('MARC SPECTOR // KHONSHU ZENITH');
  const simRef = useRef({
    moonT: 0.5,
    moonPos: [0.5, 0.78],
    dragging: false,
    darts: [],
  });

  const initialUniforms = useMemo(() => ({ uMoonPos: { value: [0.5, 0.78] }, uAlterMix: { value: 0.5 } }), []);

  const onBeforeFrame = useCallback((uniforms) => {
    const t = simRef.current.moonT;
    const mx = 0.14 + t * 0.72;
    const my = 0.58 + Math.sin(t * Math.PI) * 0.26;
    simRef.current.moonPos = [mx, my];
    uniforms.uMoonPos.value = [mx, my];
    uniforms.uAlterMix.value = t;
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const s = simRef.current;
    const mx = s.moonPos[0] * w;
    const my = (1 - s.moonPos[1]) * h;
    const moonGlow = getGlowSprite('#e2e8f0', 128);
    const sparkSilver = getSparkSprite('#f8fafc', 64);

    drawBloomSprite(ctx, moonGlow, mx, my, 48, 0.7);

    // Textured crescent/full moon disc
    ctx.save();
    ctx.translate(mx, my);
    const discGrad = ctx.createRadialGradient(-5, -5, 2, 0, 0, 18);
    discGrad.addColorStop(0, '#ffffff');
    discGrad.addColorStop(0.75, '#cbd5e1');
    discGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = discGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Trailing Crescent Dart flicks
    for (let i = s.darts.length - 1; i >= 0; i--) {
      const d = s.darts[i];
      d.prog = Math.min(1, d.prog + 0.08);
      d.life -= 0.015;
      if (d.life <= 0) {
        s.darts.splice(i, 1);
      } else {
        const dx = d.sx + (d.tx - d.sx) * d.prog;
        const dy = d.sy + (d.ty - d.sy) * d.prog;
        drawBloomSprite(ctx, sparkSilver, dx, dy, 12, d.life, Math.atan2(d.ty - d.sy, d.tx - d.sx));
        ctx.strokeStyle = `rgba(248, 250, 252, ${d.life})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(dx, dy, 8, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
      }
    }
  }, []);

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['moonknight-temple']}
          fragmentShader={MOON_KNIGHT_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            if (y < rect.height * 0.56) {
              simRef.current.dragging = true;
              e.currentTarget.setPointerCapture(e.pointerId);
            } else {
              soundEngine.playSnikt();
              simRef.current.darts.push({
                sx: rect.width * 0.5,
                sy: rect.height * 0.92,
                tx: x,
                ty: y,
                prog: 0,
                life: 1,
              });
            }
          }}
          onPointerMove={(e) => {
            if (!simRef.current.dragging) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const nt = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            simRef.current.moonT = nt;
            setAlterLabel(
              nt < 0.34
                ? 'STEVEN GRANT // MR. KNIGHT TWILIGHT'
                : nt < 0.68
                  ? 'MARC SPECTOR // KHONSHU ZENITH'
                  : 'JAKE LOCKLEY // ECLIPSE SHADOW'
            );
          }}
          onPointerUp={() => { simRef.current.dragging = false; }}
          className="absolute inset-0 w-full h-full z-10 cursor-pointer touch-none"
        />

        <div className="absolute top-3 left-3 z-20 pointer-events-none backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-slate-200">
          DRAG MOON ALONG SKY ARC TO RELIGHT TEMPLE // {alterLabel}
        </div>
      </div>
    </div>
  );
}
