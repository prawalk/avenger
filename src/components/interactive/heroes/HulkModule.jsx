import React, { useCallback, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { drawCoverImage, useCachedImage, useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { ShaderStage } from '../vfx/ShaderStage';
import { drawBloomSprite } from '../vfx/bloomPass';
import { getGlowSprite, getSmokeSprite } from '../vfx/sprites';

// Backlit Fractured Gamma-Green Titanium Core beneath the Shattering Voronoi Photo Shards
const HULK_CORE_SHADER = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uShake;
uniform float uGammaPower;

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
  vec2 p = vUv + uShake;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float dist = length((p - 0.5) * vec2(aspect, 1.0));

  // Brushed titanium vault backing + gamma fissures
  float n = noise(p * 14.0 + vec2(0.0, uTime * 0.25));
  float crack = smoothstep(0.06, 0.0, abs(n - 0.5));
  float radial = exp(-dist * 2.2) * (0.45 + uGammaPower * 0.75);

  vec3 metal = vec3(0.03, 0.05, 0.04) + vec3(0.04, 0.07, 0.05) * sin(p.x * 110.0) * 0.15;
  vec3 gammaCol = vec3(0.18, 0.92, 0.36);
  vec3 col = metal + gammaCol * (radial + crack * (0.5 + uGammaPower));

  gl_FragColor = vec4(col, 1.0);
}
`;

function buildVoronoiShards(w, h) {
  const cols = 6;
  const rows = 4;
  const cw = w / cols;
  const ch = h / rows;
  const shards = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = (c + 0.5) * cw + (Math.random() - 0.5) * cw * 0.22;
      const cy = (r + 0.5) * ch + (Math.random() - 0.5) * ch * 0.22;
      const poly = [
        [c * cw - 4, r * ch - 4],
        [(c + 1) * cw + (Math.random() - 0.5) * 14, r * ch - 4],
        [(c + 1) * cw + 4, (r + 1) * ch + (Math.random() - 0.5) * 14],
        [c * cw - 4, (r + 1) * ch + 4],
      ];
      shards.push({
        cx,
        cy,
        homeX: cx,
        homeY: cy,
        poly,
        vx: 0,
        vy: 0,
        rot: 0,
        vRot: 0,
        tilt: 1,
        vTilt: 0,
        detached: false,
      });
    }
  }
  return shards;
}

export function HulkModule() {
  const [bpm, setBpm] = useState(82);
  const [integrityPct, setIntegrityPct] = useState(100);
  const vaultImgRef = useCachedImage(INTERACTIVE_ASSETS['hulk-vault']);

  const simRef = useRef({
    shards: [],
    smoke: [],
    shake: 0,
    gamma: 0.25,
    repairing: false,
  });

  const initialUniforms = useMemo(() => ({ uShake: { value: [0, 0] }, uGammaPower: { value: 0.25 } }), []);

  const onBeforeFrame = useCallback((uniforms, dt) => {
    const s = simRef.current;
    s.shake = Math.max(0, s.shake - dt * 0.06);
    s.gamma = Math.max(0.22, s.gamma - dt * 0.35);
    uniforms.uShake.value = [(Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake];
    uniforms.uGammaPower.value = s.gamma;
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h) => {
    const s = simRef.current;
    if (s.shards.length === 0) {
      s.shards = buildVoronoiShards(w, h);
    }

    ctx.clearRect(0, 0, w, h);
    const smokeGreen = getSmokeSprite('#22c55e', 128);
    const glowGreen = getGlowSprite('#4ade80', 128);

    // Draw each Voronoi polygon shard textured directly with hulk-vault.jpg pixels
    s.shards.forEach((sh) => {
      if (s.repairing) {
        sh.cx += (sh.homeX - sh.cx) * 0.16;
        sh.cy += (sh.homeY - sh.cy) * 0.16;
        sh.rot *= 0.82;
        sh.tilt += (1 - sh.tilt) * 0.16;
        if (Math.hypot(sh.homeX - sh.cx, sh.homeY - sh.cy) < 1.2) {
          sh.cx = sh.homeX;
          sh.cy = sh.homeY;
          sh.rot = 0;
          sh.tilt = 1;
          sh.detached = false;
        }
      } else if (sh.detached) {
        sh.cx += sh.vx;
        sh.cy += sh.vy;
        sh.vy += 0.26;
        sh.rot += sh.vRot;
        sh.tilt = Math.max(0.25, Math.min(1, sh.tilt + sh.vTilt));
      }

      if (sh.detached) {
        // Cast shadow beneath flying shard
        ctx.save();
        ctx.translate(sh.cx + 8, sh.cy + 12);
        ctx.rotate(sh.rot);
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.beginPath();
        sh.poly.forEach(([px, py], i) => {
          const lx = px - sh.homeX;
          const ly = (py - sh.homeY) * sh.tilt;
          if (i === 0) ctx.moveTo(lx, ly);
          else ctx.lineTo(lx, ly);
        });
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(sh.cx, sh.cy);
      ctx.rotate(sh.rot);
      ctx.scale(1, sh.tilt);
      ctx.beginPath();
      sh.poly.forEach(([px, py], i) => {
        const lx = px - sh.homeX;
        const ly = py - sh.homeY;
        if (i === 0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      });
      ctx.closePath();
      ctx.clip();
      // Translate back so photo aligns natively with shard home position
      ctx.translate(-sh.homeX, -sh.homeY);
      drawCoverImage(ctx, vaultImgRef.current, w, h, 0.96);
      if (sh.detached) {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();

      if (sh.detached) {
        ctx.save();
        ctx.translate(sh.cx, sh.cy);
        ctx.rotate(sh.rot);
        ctx.scale(1, sh.tilt);
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        sh.poly.forEach(([px, py], i) => {
          const lx = px - sh.homeX;
          const ly = py - sh.homeY;
          if (i === 0) ctx.moveTo(lx, ly);
          else ctx.lineTo(lx, ly);
        });
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    });

    if (s.repairing && s.shards.every((sh) => !sh.detached)) {
      s.repairing = false;
    }

    for (let i = s.smoke.length - 1; i >= 0; i--) {
      const sm = s.smoke[i];
      sm.x += sm.vx;
      sm.y += sm.vy;
      sm.rad += 0.9;
      sm.life -= 0.018;
      if (sm.life <= 0) s.smoke.splice(i, 1);
      else drawBloomSprite(ctx, sm.glow ? glowGreen : smokeGreen, sm.x, sm.y, sm.rad, sm.life * 0.55);
    }
  }, []);

  const shatterAt = (x, y, radiusPx) => {
    const s = simRef.current;
    s.repairing = false;
    s.shake = 0.025;
    s.gamma = 1.0;
    soundEngine.playHeartbeat();
    soundEngine.playGlassShatter();
    setBpm((b) => Math.min(240, b + 24));

    s.shards.forEach((sh) => {
      const d = Math.hypot(sh.cx - x, sh.cy - y);
      if (!sh.detached && d < radiusPx) {
        sh.detached = true;
        const ang = Math.atan2(sh.cy - y, sh.cx - x);
        const spd = 2.5 + Math.random() * 5.5;
        sh.vx = Math.cos(ang) * spd;
        sh.vy = Math.sin(ang) * spd - 2.5;
        sh.vRot = (Math.random() - 0.5) * 0.08;
        sh.vTilt = -0.018;
      }
    });

    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2;
      s.smoke.push({ x, y, vx: Math.cos(a) * 2.4, vy: Math.sin(a) * 2.4, rad: 34, life: 1, glow: i % 3 === 0 });
    }

    const intact = s.shards.filter((sh) => !sh.detached).length;
    setIntegrityPct(Math.round((intact / Math.max(1, s.shards.length)) * 100));
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          fragmentShader={HULK_CORE_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            shatterAt(e.clientX - rect.left, e.clientY - rect.top, 145);
          }}
          className="absolute inset-0 w-full h-full z-10 cursor-pointer touch-none"
        />

        <div className="absolute top-3 left-3 z-20 pointer-events-none backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-emerald-200">
          SHATTER VORONOI SHARDS TO EXPOSE GAMMA CORE // {bpm} BPM · {integrityPct}% WALL
        </div>

        <div className="absolute bottom-3 inset-x-3 z-20 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              const rect = overlayRef.current?.getBoundingClientRect();
              shatterAt((rect?.width || 600) * 0.5, (rect?.height || 340) * 0.5, 999);
            }}
            className="backdrop-blur-md bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-400/60 px-4 py-1.5 text-[10px] tracking-[0.2em] text-emerald-100 cursor-pointer"
          >
            SMASH ALL
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              simRef.current.repairing = true;
              setBpm(72);
              setIntegrityPct(100);
            }}
            className="backdrop-blur-md bg-black/55 border border-white/15 hover:border-white/50 px-3.5 py-1.5 text-[10px] tracking-[0.18em] text-neutral-200 cursor-pointer"
          >
            CALM / REPAIR
          </button>
        </div>
      </div>
    </div>
  );
}
