import React, { useCallback, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomSprite } from '../vfx/bloomPass';
import { getGlowSprite } from '../vfx/sprites';

const DAREDEVIL_SHADER = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform vec4 uPings[6];
${COVER_UV_GLSL}

void main() {
  vec2 uv = getCoverUv(vUv, uResolution, uImageSize);
  vec2 texel = 1.6 / max(uResolution, vec2(1.0));
  vec3 base = uHasTexture > 0.5 ? texture2D(uTexture, uv).rgb : vec3(0.04, 0.02, 0.02);

  // Sobel edge detection on real rooftop/alley photo
  vec3 l = texture2D(uTexture, clamp(uv - vec2(texel.x, 0.0), 0.0, 1.0)).rgb;
  vec3 r = texture2D(uTexture, clamp(uv + vec2(texel.x, 0.0), 0.0, 1.0)).rgb;
  vec3 d = texture2D(uTexture, clamp(uv - vec2(0.0, texel.y), 0.0, 1.0)).rgb;
  vec3 u = texture2D(uTexture, clamp(uv + vec2(0.0, texel.y), 0.0, 1.0)).rgb;
  float edge = clamp(length(r - l) * 3.0 + length(u - d) * 3.0, 0.0, 1.0);

  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float waveSum = 0.0;
  float interiorGlow = 0.0;

  for (int i = 0; i < 6; i++) {
    vec4 pg = uPings[i];
    if (pg.z > 0.0) {
      float age = uTime - pg.z;
      if (age >= 0.0 && age < 2.2) {
        float dist = length((vUv - pg.xy) * vec2(aspect, 1.0));
        float rad = age * 0.55;
        float fade = 1.0 - age / 2.2;
        float ring = exp(-abs(dist - rad) * 32.0) * fade;
        float wake = smoothstep(rad + 0.02, rad - 0.16, dist) * step(dist, rad) * fade * 0.65;
        waveSum += ring;
        interiorGlow += wake + ring * 0.85;
      }
    }
  }

  // Starts midnight black (~0.04 luminance) -> sonar waves expose Sobel edges & crimson surface highlights
  vec3 darkAmbient = base * 0.045;
  vec3 crimsonEdge = vec3(0.96, 0.14, 0.18) * edge * clamp(interiorGlow * 1.4, 0.0, 1.6);
  vec3 crimsonSurf = base * vec3(1.15, 0.25, 0.25) * clamp(interiorGlow * 0.75, 0.0, 1.0);
  vec3 waveCore = vec3(1.0, 0.72, 0.72) * waveSum * 0.75;

  gl_FragColor = vec4(darkAmbient + crimsonEdge + crimsonSurf + waveCore, 1.0);
}
`;

export function DaredevilModule() {
  const simRef = useRef({
    pings: Array.from({ length: 6 }, () => new THREE.Vector4(0.5, 0.5, -10, 0)),
    cursor: 0,
    elapsed: 0,
    lastPingAt: 0,
    enemies: [
      { x: 0.26, y: 0.44, vx: 0.0011, vy: 0.0007 },
      { x: 0.68, y: 0.58, vx: -0.0009, vy: 0.0008 },
    ],
    rain: Array.from({ length: 90 }, (_, i) => ({ x: (i * 53) % 800, y: (i * 37) % 450, len: 12 + (i % 4) * 4 })),
  });

  const initialUniforms = useMemo(
    () => ({ uPings: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0.5, 0.5, -10, 0)) } }),
    []
  );

  const onBeforeFrame = useCallback((uniforms, _dt, elapsed) => {
    const s = simRef.current;
    s.elapsed = elapsed;
    for (let i = 0; i < 6; i++) {
      uniforms.uPings.value[i].copy(s.pings[i]);
    }
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h, now) => {
    const s = simRef.current;
    ctx.clearRect(0, 0, w, h);
    const beatGlow = getGlowSprite('#ef4444', 128);

    // Glistening diagonal rain drops
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.16)';
    ctx.lineWidth = 1;
    s.rain.forEach((drop) => {
      drop.x -= 1.4;
      drop.y += 7.2;
      if (drop.y > h) { drop.y = -12; drop.x = Math.random() * (w + 40); }
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 1.6, drop.y + drop.len);
      ctx.stroke();
    });

    // Enemy heartbeat signatures revealed near active sonar wavefronts
    s.enemies.forEach((en) => {
      en.x += en.vx;
      en.y += en.vy;
      if (en.x < 0.08 || en.x > 0.92) en.vx *= -1;
      if (en.y < 0.14 || en.y > 0.88) en.vy *= -1;

      let vis = 0;
      s.pings.forEach((pg) => {
        if (pg.z > 0) {
          const age = s.elapsed - pg.z;
          if (age >= 0 && age < 2.2) {
            const d = Math.hypot((en.x - pg.x) * (w / h), en.y - pg.y);
            const r = age * 0.55;
            if (Math.abs(d - r) < 0.14) vis = Math.max(vis, 1 - age / 2.2);
          }
        }
      });

      if (vis > 0.05) {
        const pulse = 0.8 + 0.25 * Math.sin(now * 0.02);
        drawBloomSprite(ctx, beatGlow, en.x * w, en.y * h, 18 * pulse, vis * 0.85);
      }
    });
  }, []);

  const firePing = (nx, ny, playSound) => {
    const s = simRef.current;
    s.pings[s.cursor].set(nx, ny, s.elapsed, 1);
    s.cursor = (s.cursor + 1) % 6;
    if (playSound) soundEngine.playSonicPing();
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['daredevil-rooftop']}
          fragmentShader={DAREDEVIL_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            firePing((e.clientX - rect.left) / rect.width, 1 - (e.clientY - rect.top) / rect.height, true);
          }}
          onPointerMove={(e) => {
            const now = performance.now();
            if (now - simRef.current.lastPingAt < 420) return;
            simRef.current.lastPingAt = now;
            const rect = e.currentTarget.getBoundingClientRect();
            firePing((e.clientX - rect.left) / rect.width, 1 - (e.clientY - rect.top) / rect.height, false);
          }}
          className="absolute inset-0 w-full h-full z-10 cursor-pointer touch-none"
        />

        <div className="absolute top-3 left-3 z-20 pointer-events-none backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-red-300">
          ACOUSTIC SOBEL RELIGHT // CLICK OR MOVE TO EMIT SONAR WAVE
        </div>
      </div>
    </div>
  );
}
