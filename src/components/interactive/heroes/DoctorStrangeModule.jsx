import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomSprite } from '../vfx/bloomPass';
import { getSparkSprite } from '../vfx/sprites';

const STRANGE_FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform sampler2D uTexture2;
uniform vec2 uImageSize;
uniform vec2 uImageSize2;
uniform float uHasTexture;
uniform float uHasTexture2;
uniform float uRadius;
uniform float uTimeScrub;
${COVER_UV_GLSL}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 delta = (vUv - 0.5) * vec2(aspect, 1.0);
  float d = length(delta);
  float ang = atan(delta.y, delta.x);

  float flicker = (noise(vec2(ang * 5.0 - uTime * 4.5, d * 12.0)) - 0.5) * 0.018;
  float rMask = uRadius + flicker;

  // Outer Kamar-Taj room warmed by orange bounce light near aperture
  vec2 uvOuter = getCoverUv(vUv, uResolution, uImageSize);
  vec3 outerCol = uHasTexture > 0.5 ? texture2D(uTexture, uvOuter).rgb : vec3(0.04, 0.03, 0.03);
  float bounceGlow = exp(-max(0.0, d - uRadius) * 7.5) * 0.72;
  outerCol = outerCol * 0.55 + vec3(0.95, 0.45, 0.1) * bounceGlow * 0.55;

  // Inner Mirror Dimension warped by polar swirl distortion + Time Stone dispersion
  float inside = smoothstep(rMask + 0.012, rMask - 0.012, d);
  float swirlAmt = (1.0 - clamp(d / max(uRadius, 0.01), 0.0, 1.0)) * 0.55;
  float swirlAng = ang + swirlAmt * sin(uTime * 1.4 + uTimeScrub * 6.283);
  vec2 portalUvNorm = 0.5 + (vec2(cos(swirlAng), sin(swirlAng)) * d) / vec2(aspect, 1.0);
  vec2 uvInner = getCoverUv(clamp(portalUvNorm, 0.001, 0.999), uResolution, uImageSize2);
  vec3 innerCol = uHasTexture2 > 0.5 ? texture2D(uTexture2, uvInner).rgb : vec3(0.15, 0.08, 0.02);

  // Time Stone dispersion ring overlay when scrubbing slider
  float runeDist = abs(d - uRadius * 0.72);
  float runeGlow = exp(-runeDist * 65.0) * (0.25 + abs(sin(ang * 4.0 + uTimeScrub * 12.56)) * 0.45);
  innerCol += vec3(0.18, 0.88, 0.46) * runeGlow * 0.55;

  vec3 col = mix(outerCol, innerCol, inside);

  // Hot blackbody rim glow: white-yellow inner fire -> fiery orange -> ember red
  float rimDist = abs(d - rMask);
  float innerFire = exp(-rimDist * 115.0);
  float midOrange = exp(-rimDist * 45.0);
  float outerRed = exp(-rimDist * 18.0);
  col += vec3(1.0, 0.96, 0.82) * innerFire * 1.25;
  col += vec3(1.0, 0.52, 0.08) * midOrange * 0.85;
  col += vec3(0.85, 0.16, 0.04) * outerRed * 0.45;

  gl_FragColor = vec4(col, 1.0);
}
`;

export function DoctorStrangeModule() {
  const [timeScrub, setTimeScrub] = useState(35);
  const [aperturePct, setAperturePct] = useState(32);

  const portalRef = useRef({
    radiusTarget: 0.18,
    radiusCur: 0.18,
    timeScrub: 0.35,
    drawing: false,
    lastAngle: null,
    sparks: [],
  });

  useEffect(() => {
    portalRef.current.timeScrub = timeScrub / 100;
  }, [timeScrub]);

  useEffect(() => {
    const id = setInterval(() => {
      setAperturePct(Math.round(((portalRef.current.radiusCur - 0.1) / 0.3) * 100));
    }, 120);
    return () => clearInterval(id);
  }, []);

  const initialUniforms = useMemo(() => ({ uRadius: { value: 0.18 }, uTimeScrub: { value: 0.35 } }), []);

  const onBeforeFrame = useCallback((uniforms, dt) => {
    const p = portalRef.current;
    if (!p.drawing) {
      p.radiusTarget = Math.max(0.16, p.radiusTarget - dt * 0.015);
    }
    p.radiusCur += (p.radiusTarget - p.radiusCur) * Math.min(1, dt * 8);
    uniforms.uRadius.value = p.radiusCur;
    uniforms.uTimeScrub.value = p.timeScrub;
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h, now) => {
    ctx.clearRect(0, 0, w, h);
    const p = portalRef.current;
    const sparkOrange = getSparkSprite('#f59e0b', 64);
    const sparkHot = getSparkSprite('#fef08a', 64);

    // Emit tangential embers continuously from rotating Sling Ring perimeter (300+ particle cap)
    const cx = w * 0.5;
    const cy = h * 0.5;
    const ringPx = p.radiusCur * h;
    const spawnCount = p.drawing ? 8 : 4;
    for (let k = 0; k < spawnCount; k++) {
      if (p.sparks.length >= 320) break;
      const a = now * 0.003 + Math.random() * Math.PI * 2;
      const tang = a + Math.PI * 0.5;
      const spd = 2.2 + Math.random() * 4.2;
      p.sparks.push({
        x: cx + Math.cos(a) * ringPx,
        y: cy + Math.sin(a) * ringPx,
        vx: Math.cos(tang) * spd + (Math.random() - 0.5) * 0.8,
        vy: Math.sin(tang) * spd + (Math.random() - 0.5) * 0.8,
        life: 0.7 + Math.random() * 0.5,
        hot: Math.random() < 0.35,
      });
    }

    for (let i = p.sparks.length - 1; i >= 0; i--) {
      const sp = p.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.14; // gravity drop-off
      sp.life -= 0.025;
      if (sp.life <= 0) {
        p.sparks.splice(i, 1);
      } else {
        drawBloomSprite(
          ctx,
          sp.hot ? sparkHot : sparkOrange,
          sp.x,
          sp.y,
          10,
          Math.min(1, sp.life),
          Math.atan2(sp.vy, sp.vx)
        );
      }
    }
  }, []);

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['strange-kamar-taj']}
          secondaryImageSrc={INTERACTIVE_ASSETS['strange-mirror']}
          fragmentShader={STRANGE_FRAGMENT_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerDown={(e) => {
            portalRef.current.drawing = true;
            portalRef.current.lastAngle = null;
            e.currentTarget.setPointerCapture(e.pointerId);
            soundEngine.playHeroSignature({ id: 'doctor-strange' });
          }}
          onPointerMove={(e) => {
            const p = portalRef.current;
            if (!p.drawing) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const ang = Math.atan2(e.clientY - rect.top - rect.height * 0.5, e.clientX - rect.left - rect.width * 0.5);
            if (p.lastAngle !== null) {
              let delta = ang - p.lastAngle;
              if (delta > Math.PI) delta -= Math.PI * 2;
              if (delta < -Math.PI) delta += Math.PI * 2;
              if (Math.abs(delta) > 0.035) {
                p.radiusTarget = Math.min(0.41, p.radiusTarget + 0.012);
              }
            }
            p.lastAngle = ang;
          }}
          onPointerUp={() => { portalRef.current.drawing = false; portalRef.current.lastAngle = null; }}
          className="absolute inset-0 w-full h-full z-10 cursor-crosshair touch-none"
        />

        <div className="absolute top-3 left-3 z-20 pointer-events-none backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-amber-200">
          TRACE CIRCLE TO TEAR SLING RING PORTAL ({Math.max(0, aperturePct)}%)
        </div>

        <div className="absolute bottom-3 inset-x-3 z-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 backdrop-blur-md bg-black/50 border border-white/10 px-3.5 py-1.5 flex-1 max-w-xs">
            <span className="text-[9px] text-emerald-300 tracking-[0.16em]">TIME STONE</span>
            <input
              type="range"
              min={0}
              max={100}
              value={timeScrub}
              onChange={(e) => setTimeScrub(Number(e.target.value))}
              className="flex-1 accent-emerald-400"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
