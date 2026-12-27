import React, { useCallback, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomPath, drawBloomSprite } from '../vfx/bloomPass';
import { getSparkSprite } from '../vfx/sprites';

const CAP_FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform vec2 uShake;
uniform vec2 uImpactPos;
uniform float uImpactFlash;
${COVER_UV_GLSL}

void main() {
  vec2 uv = getCoverUv(clamp(vUv + uShake, 0.001, 0.999), uResolution, uImageSize);
  vec3 col = uHasTexture > 0.5 ? texture2D(uTexture, uv).rgb : vec3(0.05, 0.06, 0.08);
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float d = length((vUv - uImpactPos) * vec2(aspect, 1.0));
  float ring = exp(-d * 7.5) * uImpactFlash;
  col = col * 0.65 + vec3(0.85, 0.92, 1.0) * ring * 0.45;
  gl_FragColor = vec4(col, 1.0);
}
`;

export function CaptainAmericaModule() {
  const [hits, setHits] = useState(0);
  const simRef = useRef({
    pointerX: 360,
    pointerY: 110,
    shield: { active: false, x: 64, y: 160, vx: 0, vy: 0, bounces: 0, rot: 0 },
    trail: [],
    sparks: [],
    hitStopUntil: 0,
    shakePower: 0,
    impactPos: [0.5, 0.5],
    impactFlash: 0,
    targets: [
      { x: 0.72, y: 0.28, r: 18, alive: true, phase: 0, sx: 0, sy: 0 },
      { x: 0.84, y: 0.66, r: 18, alive: true, phase: 1.9, sx: 0, sy: 0 },
      { x: 0.56, y: 0.76, r: 16, alive: true, phase: 3.3, sx: 0, sy: 0 },
    ],
  });

  const initialUniforms = useMemo(
    () => ({
      uShake: { value: [0, 0] },
      uImpactPos: { value: [0.5, 0.5] },
      uImpactFlash: { value: 0 },
    }),
    []
  );

  const onBeforeFrame = useCallback((uniforms, dt) => {
    const s = simRef.current;
    s.impactFlash = Math.max(0, s.impactFlash - dt * 3.8);
    s.shakePower = Math.max(0, s.shakePower - dt * 0.08);
    uniforms.uShake.value = [
      (Math.random() - 0.5) * s.shakePower,
      (Math.random() - 0.5) * s.shakePower,
    ];
    uniforms.uImpactPos.value = s.impactPos;
    uniforms.uImpactFlash.value = s.impactFlash;
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h, now) => {
    const s = simRef.current;
    const sh = s.shield;
    const sx0 = 64;
    const sy0 = h * 0.5;
    const t = now * 0.002;
    const sparkGold = getSparkSprite('#fde047', 64);
    const sparkWhite = getSparkSprite('#ffffff', 64);

    ctx.clearRect(0, 0, w, h);

    // Faint laser aiming trajectory when ready
    if (!sh.active) {
      drawBloomPath(
        ctx,
        (c) => {
          c.moveTo(sx0, sy0);
          c.lineTo(s.pointerX, s.pointerY);
        },
        { coreColor: 'rgba(248,250,252,0.75)', midColor: '#3b82f6', outerColor: '#ef4444', coreWidth: 0.8, midWidth: 2, outerWidth: 5, alpha: 0.45 }
      );
    }

    // Target indicators
    s.targets.forEach((tg) => {
      if (!tg.alive) return;
      tg.sx = tg.x * w;
      tg.sy = tg.y * h + Math.sin(t + tg.phase) * 16;
      const g = ctx.createRadialGradient(tg.sx, tg.sy, 2, tg.sx, tg.sy, tg.r);
      g.addColorStop(0, '#fca5a5');
      g.addColorStop(0.55, 'rgba(220, 38, 38, 0.4)');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(tg.sx, tg.sy, tg.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 30ms Hit-Stop freeze check
    const frozen = now < s.hitStopUntil;
    if (sh.active && !frozen) {
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.rot += 0.28;
      s.trail.push({ x: sh.x, y: sh.y });
      if (s.trail.length > 18) s.trail.shift();

      const spawnImpactCone = (ix, iy, nx, ny) => {
        s.hitStopUntil = now + 30;
        s.shakePower = 0.014;
        s.impactPos = [ix / w, 1 - iy / h];
        s.impactFlash = 1.0;
        const baseAng = Math.atan2(ny, nx);
        for (let k = 0; k < 22; k++) {
          const ang = baseAng + (Math.random() - 0.5) * 1.1;
          const spd = 3 + Math.random() * 6.5;
          s.sparks.push({ x: ix, y: iy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, hot: k % 3 === 0 });
        }
      };

      if (sh.y < 22 || sh.y > h - 22) {
        sh.vy *= -1;
        sh.bounces += 1;
        spawnImpactCone(sh.x, sh.y, 0, sh.y < 22 ? 1 : -1);
        soundEngine.playClang(1.1);
      }
      if (sh.x > w - 22) {
        sh.vx *= -1;
        sh.bounces += 1;
        spawnImpactCone(sh.x, sh.y, -1, 0);
        soundEngine.playClang(1.0);
      }
      if (sh.x < 22 || sh.bounces > 4) {
        sh.active = false;
        s.trail = [];
      }

      s.targets.forEach((tg) => {
        if (tg.alive && Math.hypot(sh.x - tg.sx, sh.y - tg.sy) < tg.r + 18) {
          tg.alive = false;
          spawnImpactCone(tg.sx, tg.sy, -sh.vx, -sh.vy);
          soundEngine.playClang(1.3);
          setHits((c) => c + 1);
          setTimeout(() => { tg.alive = true; }, 1600);
        }
      });
    }

    // Curving volumetric red / white / blue motion-blur ribbon
    if (s.trail.length > 2) {
      drawBloomPath(
        ctx,
        (c) => {
          s.trail.forEach((pt, idx) => (idx === 0 ? c.moveTo(pt.x, pt.y) : c.lineTo(pt.x, pt.y)));
        },
        { coreColor: '#ffffff', midColor: '#ef4444', outerColor: '#2563eb', coreWidth: 3.5, midWidth: 10, outerWidth: 20, alpha: 0.72 }
      );
    }

    // Gravity-arcing incandescent ricochet sparks
    for (let i = s.sparks.length - 1; i >= 0; i--) {
      const sp = s.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.22;
      if (sp.y > h - 6) { sp.y = h - 6; sp.vy *= -0.45; }
      sp.life -= 0.032;
      if (sp.life <= 0) s.sparks.splice(i, 1);
      else drawBloomSprite(ctx, sp.hot ? sparkWhite : sparkGold, sp.x, sp.y, 10, sp.life, Math.atan2(sp.vy, sp.vx));
    }

    // Glossy Brushed Concentric Vibranium Shield with Cast Shadow & Star Bevels
    const dx = sh.active ? sh.x : sx0;
    const dy = sh.active ? sh.y : sy0;

    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(dx + 6, dy + 8, 22, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(sh.rot);
    const drawRing = (r, fill) => {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
    };
    drawRing(21, '#b91c1c');
    drawRing(16, '#e2e8f0');
    drawRing(11.5, '#b91c1c');
    drawRing(7.2, '#1d4ed8');

    // Embossed central star
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? 6.5 : 2.7;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();

    // Anisotropic spinning brushed-metal sheen overlay
    const conic = ctx.createLinearGradient(-21, -21, 21, 21);
    conic.addColorStop(0, 'rgba(255,255,255,0.42)');
    conic.addColorStop(0.5, 'rgba(255,255,255,0.0)');
    conic.addColorStop(1, 'rgba(255,255,255,0.28)');
    ctx.fillStyle = conic;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }, []);

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['cap-corridor']}
          fragmentShader={CAP_FRAGMENT_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            simRef.current.pointerX = e.clientX - rect.left;
            simRef.current.pointerY = e.clientY - rect.top;
          }}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const sx0 = 64;
            const sy0 = rect.height * 0.5;
            const ang = Math.atan2(e.clientY - rect.top - sy0, e.clientX - rect.left - sx0);
            simRef.current.shield = {
              active: true,
              x: sx0,
              y: sy0,
              vx: Math.cos(ang) * 12.5,
              vy: Math.sin(ang) * 12.5,
              bounces: 0,
              rot: 0,
            };
            simRef.current.trail = [];
            soundEngine.playBowRelease();
          }}
          className="absolute inset-0 w-full h-full z-10 cursor-crosshair touch-none"
        />

        <div className="absolute top-3 left-3 z-20 pointer-events-none backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-blue-200">
          AIM &amp; CLICK TO THROW VIBRANIUM SHIELD
        </div>
        <div className="absolute top-3 right-3 z-20 pointer-events-none backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-white">
          IMPACTS: {hits}
        </div>
      </div>
    </div>
  );
}
