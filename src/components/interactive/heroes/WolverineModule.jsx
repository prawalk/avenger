import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomSprite } from '../vfx/bloomPass';
import { getSparkSprite } from '../vfx/sprites';

const WOLVERINE_SHADER = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform sampler2D uCarveMask;
uniform vec2 uImageSize;
uniform float uHasTexture;
${COVER_UV_GLSL}

void main() {
  vec2 uv = getCoverUv(vUv, uResolution, uImageSize);
  vec3 steel = uHasTexture > 0.5 ? texture2D(uTexture, uv).rgb : vec3(0.08, 0.08, 0.1);

  vec2 d = 1.8 / max(uResolution, vec2(1.0));
  float heat = texture2D(uCarveMask, vUv).r;
  float hL = texture2D(uCarveMask, clamp(vUv - vec2(d.x, 0.0), 0.0, 1.0)).r;
  float hR = texture2D(uCarveMask, clamp(vUv + vec2(d.x, 0.0), 0.0, 1.0)).r;
  float hD = texture2D(uCarveMask, clamp(vUv - vec2(0.0, d.y), 0.0, 1.0)).r;
  float hU = texture2D(uCarveMask, clamp(vUv + vec2(0.0, d.y), 0.0, 1.0)).r;

  // Bevel-lit deep metallic groove normal
  vec3 n = normalize(vec3((hL - hR) * 4.5, (hD - hU) * 4.5, 0.4));
  float bevelSpec = pow(max(0.0, dot(n, normalize(vec3(-0.4, 0.7, 0.6)))), 5.0);
  float grooveDarken = smoothstep(0.02, 0.25, heat);

  // Blackbody cooling ramp: sealed cool steel -> dark ember -> molten orange -> yellow -> white-hot
  vec3 moltenCol = vec3(0.0);
  if (heat > 0.78) {
    moltenCol = mix(vec3(1.0, 0.9, 0.25), vec3(1.0, 0.99, 0.9), (heat - 0.78) / 0.22);
  } else if (heat > 0.48) {
    moltenCol = mix(vec3(0.96, 0.36, 0.05), vec3(1.0, 0.9, 0.25), (heat - 0.48) / 0.30);
  } else if (heat > 0.16) {
    moltenCol = mix(vec3(0.28, 0.04, 0.01), vec3(0.96, 0.36, 0.05), (heat - 0.16) / 0.32);
  }

  vec3 col = steel * (1.0 - grooveDarken * 0.62) + vec3(0.75, 0.82, 0.92) * bevelSpec * 0.55;
  col += moltenCol * smoothstep(0.12, 0.95, heat) * 1.45;
  gl_FragColor = vec4(col, 1.0);
}
`;

export function WolverineModule() {
  const [strikes, setStrikes] = useState(0);

  const carveRef = useRef(null);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 216;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    carveRef.current = { canvas, ctx, tex };

    return () => {
      tex.dispose();
      carveRef.current = null;
    };
  }, []);

  const simRef = useRef({ drawing: false, lastX: 0, lastY: 0, sparks: [] });

  const initialUniforms = useMemo(
    () => ({ uCarveMask: { value: null } }),
    []
  );

  const onBeforeFrame = useCallback((uniforms) => {
    const carve = carveRef.current;
    if (!carve) return;
    if (uniforms.uCarveMask.value !== carve.tex) {
      uniforms.uCarveMask.value = carve.tex;
    }
    // Cool carved gashes smoothly over ~5 seconds (regeneration healing factor)
    const { ctx, canvas, tex } = carve;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.011)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    tex.needsUpdate = true;
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const sparks = simRef.current.sparks;
    const sparkGold = getSparkSprite('#fbbf24', 64);
    const sparkWhite = getSparkSprite('#fef08a', 64);

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.24;
      if (sp.y > h - 6) { sp.y = h - 6; sp.vy *= -0.45; }
      sp.life -= 0.032;
      if (sp.life <= 0) sparks.splice(i, 1);
      else drawBloomSprite(ctx, sp.hot ? sparkWhite : sparkGold, sp.x, sp.y, 10, sp.life, Math.atan2(sp.vy, sp.vx));
    }
  }, []);

  const carveSegment = (x1, y1, x2, y2, rectW, rectH) => {
    const carve = carveRef.current;
    if (!carve) return;
    const { ctx, canvas, tex } = carve;
    const sx = canvas.width / Math.max(rectW, 1);
    const sy = canvas.height / Math.max(rectH, 1);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;

    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineCap = 'round';
    ctx.lineWidth = 4.2;
    [-11, 0, 11].forEach((offset) => {
      ctx.beginPath();
      ctx.moveTo((x1 + nx * offset) * sx, (y1 + ny * offset) * sy);
      ctx.lineTo((x2 + nx * offset) * sx, (y2 + ny * offset) * sy);
      ctx.stroke();
    });
    ctx.restore();
    tex.needsUpdate = true;
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['wolverine-steel']}
          fragmentShader={WOLVERINE_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            simRef.current.drawing = true;
            simRef.current.lastX = e.clientX - rect.left;
            simRef.current.lastY = e.clientY - rect.top;
            e.currentTarget.setPointerCapture(e.pointerId);
            soundEngine.playSnikt();
            setStrikes((s) => s + 1);
          }}
          onPointerMove={(e) => {
            const s = simRef.current;
            if (!s.drawing) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            carveSegment(s.lastX, s.lastY, x, y, rect.width, rect.height);
            for (let i = 0; i < 5; i++) {
              s.sparks.push({
                x,
                y,
                vx: (x - s.lastX) * 0.25 + (Math.random() - 0.5) * 4,
                vy: (y - s.lastY) * 0.25 + (Math.random() - 0.5) * 4,
                life: 1,
                hot: i % 2 === 0,
              });
            }
            s.lastX = x;
            s.lastY = y;
          }}
          onPointerUp={() => { simRef.current.drawing = false; }}
          className="absolute inset-0 w-full h-full z-10 cursor-crosshair touch-none"
        />

        <div className="absolute top-3 left-3 z-20 pointer-events-none backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-amber-200">
          SWIPE FAST TO CARVE MOLTEN ADAMANTIUM // COOLS &amp; HEALS (~5S)
        </div>
        <div className="absolute top-3 right-3 z-20 pointer-events-none backdrop-blur-md bg-black/50 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-white">
          STRIKES: {strikes}
        </div>
      </div>
    </div>
  );
}
