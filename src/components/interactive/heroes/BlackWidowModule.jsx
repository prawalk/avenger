import React, { useCallback, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomPath, drawBloomSprite } from '../vfx/bloomPass';
import { getGlowSprite, getSmokeSprite } from '../vfx/sprites';

const BLACK_WIDOW_SHADER = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform float uTime;
uniform float uAlarm;
uniform float uBypassed;
uniform float uCamX;

${COVER_UV_GLSL}

void main() {
  // Wet-floor subtle mirror ripple along lower 22% corridor edge
  float isWetFloor = smoothstep(0.24, 0.0, vUv.y);
  vec2 sampleUv = vUv;
  if (isWetFloor > 0.01) {
    float ripple = sin(vUv.x * 75.0 + uTime * 2.4) * 0.0025 + sin(vUv.y * 120.0 - uTime * 3.1) * 0.002;
    sampleUv.y = mix(vUv.y, 0.42 - vUv.y + ripple, isWetFloor * 0.55);
    sampleUv.x += ripple;
  }

  vec2 uv = getCoverUv(clamp(sampleUv, 0.001, 0.999), uResolution, uImageSize);
  vec3 col = uHasTexture > 0.5 ? texture2D(uTexture, uv).rgb : vec3(0.04, 0.04, 0.06);

  // Dark stealth corridor grading
  col *= mix(0.48, 0.34, isWetFloor);

  // Camera cone floor & wall reflection
  float camCone = smoothstep(0.22, 0.0, abs(vUv.x - uCamX) - (1.0 - vUv.y) * 0.14);
  vec3 coneColor = uAlarm > 0.2 ? vec3(1.0, 0.14, 0.18) : vec3(0.95, 0.28, 0.28);
  col += coneColor * camCone * mix(0.14, 0.35, isWetFloor);

  // Wet-floor crimson laser reflection sheen
  float floorCrimson = exp(-abs(vUv.y - 0.11) * 28.0) * (0.4 + 0.6 * sin(vUv.x * 8.0 + uTime * 1.8));
  col += vec3(0.85, 0.08, 0.14) * floorCrimson * 0.22;

  // Smooth alarm exposure shift + pulsing emergency strobe
  if (uAlarm > 0.01) {
    float pulse = 0.5 + 0.5 * sin(uTime * 14.0);
    col = mix(col, col * vec3(1.45, 0.32, 0.32) + vec3(0.32, 0.02, 0.04), uAlarm * (0.45 + 0.4 * pulse));
  }

  // Bypassed cool emerald confirmation exposure wash
  if (uBypassed > 0.01) {
    col += vec3(0.06, 0.42, 0.28) * uBypassed * 0.35;
  }

  float vig = smoothstep(0.95, 0.25, length((vUv - 0.5) * vec2(1.1, 1.0)));
  col *= mix(0.35, 1.0, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

function pointToSegmentDist(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const l2 = vx * vx + vy * vy;
  if (l2 < 1e-4) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / l2));
  return Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
}

function makeMotes(count = 95) {
  return Array.from({ length: count }, () => ({
    nx: Math.random(),
    ny: Math.random(),
    vx: (Math.random() - 0.5) * 0.00055,
    vy: (Math.random() - 0.5) * 0.0004 - 0.0001,
    size: 5 + Math.random() * 10,
    phase: Math.random() * Math.PI * 2,
  }));
}

export function BlackWidowModule() {
  const [status, setStatus] = useState('INFILTRATE');
  const [trips, setTrips] = useState(0);
  const [clears, setClears] = useState(0);
  const [seed, setSeed] = useState(1);

  const simRef = useRef({
    agentX: 0.08,
    agentY: 0.54,
    dragging: false,
    alarm: 0,
    bypassed: 0,
    motes: makeMotes(95),
    lastTripTime: 0,
    lastClearTime: 0,
  });

  const initialUniforms = useMemo(
    () => ({
      uAlarm: { value: 0 },
      uBypassed: { value: 0 },
      uCamX: { value: 0.55 },
    }),
    []
  );

  const onBeforeFrame = useCallback((uniforms, dt, elapsed) => {
    const s = simRef.current;
    s.alarm = Math.max(0, s.alarm - dt * 0.72);
    s.bypassed = Math.max(0, s.bypassed - dt * 0.65);
    uniforms.uAlarm.value = s.alarm;
    uniforms.uBypassed.value = s.bypassed;
    uniforms.uCamX.value = 0.52 + Math.sin(elapsed * 0.75) * 0.24;
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h, now) => {
    const s = simRef.current;
    const t = now * 0.001;
    ctx.clearRect(0, 0, w, h);

    // Sweeping corridor security laser beams
    const beams = [
      {
        x1: w * (0.24 + Math.sin(t * 1.1 + seed) * 0.05),
        y1: 0,
        x2: w * (0.36 - Math.sin(t * 1.1 + seed) * 0.06),
        y2: h,
      },
      {
        x1: w * 0.44,
        y1: h * (0.22 + Math.sin(t * 1.5 + 1.2) * 0.16),
        x2: w * 0.74,
        y2: h * (0.76 - Math.sin(t * 1.5 + 1.2) * 0.16),
      },
      {
        x1: w * (0.62 + Math.cos(t * 0.95) * 0.07),
        y1: 0,
        x2: w * (0.54 - Math.cos(t * 0.95) * 0.05),
        y2: h,
      },
      {
        x1: w * 0.76,
        y1: h * (0.14 + Math.cos(t * 1.8) * 0.14),
        x2: w * 0.88,
        y2: h * (0.86 - Math.cos(t * 1.8) * 0.14),
      },
    ];

    // Sweeping ceiling security camera optical cone
    const camX = w * (0.52 + Math.sin(t * 0.75) * 0.24);
    const camOriginX = w * 0.52;
    const camOriginY = 12;
    const coneHalfW = w * 0.11;

    ctx.save();
    const coneGrad = ctx.createLinearGradient(camOriginX, camOriginY, camX, h);
    coneGrad.addColorStop(0, s.alarm > 0.25 ? 'rgba(244,63,94,0.28)' : 'rgba(248,113,113,0.16)');
    coneGrad.addColorStop(1, 'rgba(248,113,113,0.0)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(camOriginX, camOriginY);
    ctx.lineTo(camX - coneHalfW, h);
    ctx.lineTo(camX + coneHalfW, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // True dust-scattering haze: motes stay nearly invisible unless illuminated inside laser beam or cam cone
    const dustSprite = getGlowSprite('#f87171', 64);
    const hazeSprite = getSmokeSprite('#ef4444', 64);

    s.motes.forEach((m) => {
      m.nx = (m.nx + m.vx + 1) % 1;
      m.ny = (m.ny + m.vy + 1) % 1;
      const mx = m.nx * w;
      const my = m.ny * h;

      let minD = 9999;
      beams.forEach((b) => {
        const d = pointToSegmentDist(mx, my, b.x1, b.y1, b.x2, b.y2);
        if (d < minD) minD = d;
      });

      // Check camera cone intersection
      const coneSlopeX = camOriginX + ((camX - camOriginX) * (my - camOriginY)) / Math.max(h - camOriginY, 1);
      const coneHalfAtY = (coneHalfW * (my - camOriginY)) / Math.max(h - camOriginY, 1);
      const inCone = Math.abs(mx - coneSlopeX) < coneHalfAtY;

      const laserScatter = Math.exp(-(minD * minD) / 280);
      const coneScatter = inCone ? 0.34 : 0;
      const scatterAlpha = Math.min(1, 0.025 + laserScatter * 0.92 + coneScatter);

      if (scatterAlpha > 0.08) {
        drawBloomSprite(ctx, dustSprite, mx, my, m.size * (0.75 + laserScatter * 0.7), scatterAlpha);
        if (laserScatter > 0.4) {
          drawBloomSprite(ctx, hazeSprite, mx, my, m.size * 2.1, laserScatter * 0.42);
        }
      } else {
        ctx.save();
        ctx.globalAlpha = 0.03;
        ctx.drawImage(dustSprite, mx - 3, my - 3, 6, 6);
        ctx.restore();
      }
    });

    // Draw volumetric crimson laser beams with 3-pass additive bloom
    beams.forEach((b) => {
      drawBloomPath(
        ctx,
        (c) => {
          c.moveTo(b.x1, b.y1);
          c.lineTo(b.x2, b.y2);
        },
        {
          coreColor: '#ffe4e6',
          midColor: '#ef4444',
          outerColor: '#991b1b',
          coreWidth: 1.3,
          midWidth: 4.0,
          outerWidth: 12.0,
          alpha: 0.92,
        }
      );
    });

    // Vault extraction zone on right corridor door
    const ex = w * 0.91;
    const ey = h * 0.5;
    drawBloomSprite(ctx, getGlowSprite('#10b981', 128), ex, ey, 34, 0.48 + Math.sin(t * 3) * 0.14);

    // Check stealth beacon collision
    const ax = s.agentX * w;
    const ay = s.agentY * h;
    let tripped = false;
    beams.forEach((b) => {
      if (pointToSegmentDist(ax, ay, b.x1, b.y1, b.x2, b.y2) < 9) {
        tripped = true;
      }
    });

    if (tripped && now - s.lastTripTime > 420) {
      s.lastTripTime = now;
      s.alarm = 1.0;
      soundEngine.playSonicPing();
      setTrips((c) => c + 1);
      setStatus('LASER TRIPPED');
    } else if (!tripped && ax > w * 0.87 && now - s.lastClearTime > 1200) {
      s.lastClearTime = now;
      s.bypassed = 1.0;
      s.agentX = 0.08;
      s.agentY = 0.54;
      soundEngine.playDecrypt();
      setClears((c) => c + 1);
      setStatus('VAULT BREACHED');
    }

    // Black Widow wrist-bite stealth marker (glowing crimson-cyan node, no stick figure)
    const nodeColor = tripped ? '#ef4444' : '#38bdf8';
    drawBloomSprite(ctx, getGlowSprite(nodeColor, 96), ax, ay, 24, 0.92);
    drawBloomPath(
      ctx,
      (c) => {
        c.arc(ax, ay, 8, 0, Math.PI * 2);
      },
      { coreColor: '#ffffff', midColor: nodeColor, outerColor: nodeColor, coreWidth: 1.5, midWidth: 3.5, outerWidth: 8 }
    );
  }, [seed]);

  const moveAgent = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    simRef.current.agentX = Math.max(0.03, Math.min(0.96, (e.clientX - rect.left) / Math.max(rect.width, 1)));
    simRef.current.agentY = Math.max(0.08, Math.min(0.92, (e.clientY - rect.top) / Math.max(rect.height, 1)));
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['widow-corridor']}
          fragmentShader={BLACK_WIDOW_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerDown={(e) => {
            simRef.current.dragging = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            moveAgent(e);
          }}
          onPointerMove={(e) => {
            if (simRef.current.dragging || e.buttons > 0) moveAgent(e);
          }}
          onPointerUp={() => {
            simRef.current.dragging = false;
          }}
          className="absolute inset-0 w-full h-full cursor-crosshair"
        />

        <div className="pointer-events-none absolute top-3 left-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-neutral-300">
          DRAG WIDOW BEACON RIGHT TO BREACH CORRIDOR · AVOID LASERS
        </div>

        <div className="pointer-events-none absolute top-3 right-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-rose-300">
          STATUS: {status} · CLEARS {clears} · TRIPS {trips}
        </div>

        <div className="absolute bottom-3 right-3 flex gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSeed((n) => n + 1.37);
            }}
            className="px-3 py-1.5 backdrop-blur-md bg-black/60 border border-white/20 hover:border-white/55 text-[9px] tracking-[0.2em] text-white cursor-pointer"
          >
            [ SCRAMBLE BEAMS ]
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              const s = simRef.current;
              s.agentX = 0.08;
              s.agentY = 0.54;
              s.alarm = 0;
              setStatus('INFILTRATE');
            }}
            className="px-3 py-1.5 backdrop-blur-md bg-black/60 border border-white/20 hover:border-white/55 text-[9px] tracking-[0.2em] text-neutral-200 cursor-pointer"
          >
            [ RESET ENTRY ]
          </button>
        </div>
      </div>
    </div>
  );
}
