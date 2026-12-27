import React, { useCallback, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomPath, drawBloomSprite } from '../vfx/bloomPass';
import { getGlowSprite, getSmokeSprite, getSparkSprite } from '../vfx/sprites';

const ARROW_TYPES = [
  { id: 'emp', label: 'EMP', color: '#38bdf8' },
  { id: 'sonic', label: 'SONIC', color: '#a855f7' },
  { id: 'explosive', label: 'EXPLOSIVE', color: '#f97316' },
  { id: 'pym', label: 'PYM SHRINK', color: '#ec4899' },
  { id: 'grapple', label: 'GRAPPLE', color: '#e2e8f0' },
];

const HAWKEYE_SHADER = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform float uTime;

uniform float uEmpFlash;
uniform vec2 uEmpPos;

uniform float uSonicAge;
uniform vec2 uSonicPos;

uniform float uExplosiveGlow;
uniform vec2 uExplosivePos;

uniform float uPymStrength;
uniform vec2 uPymPos;

uniform vec2 uYank;

${COVER_UV_GLSL}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 uv = vUv + uYank;

  // Sonic concentric refractive pixel-ripple warping entire backdrop
  float sonicMask = 0.0;
  if (uSonicAge > 0.0 && uSonicAge < 1.3) {
    vec2 diff = (uv - uSonicPos) * vec2(aspect, 1.0);
    float dist = length(diff);
    float front = uSonicAge * 0.92;
    float waveBand = exp(-abs(dist - front) * 26.0);
    float ripple = sin((dist - front) * 68.0) * waveBand * (1.0 - uSonicAge / 1.3);
    vec2 dir = dist > 0.001 ? normalize(diff) : vec2(0.0);
    uv += dir * ripple * 0.026;
    sonicMask = waveBand * (1.0 - uSonicAge / 1.3);
  }

  // Pym optical compression ring pinch around crate
  float pymRing = 0.0;
  if (uPymStrength > 0.01) {
    vec2 pd = (uv - uPymPos) * vec2(aspect, 1.0);
    float pr = length(pd);
    float ringDist = abs(pr - mix(0.24, 0.075, uPymStrength));
    pymRing = exp(-ringDist * 45.0) * uPymStrength;
    float pinch = exp(-pr * 9.0) * uPymStrength * 0.022;
    uv += (pr > 0.001 ? normalize(pd) : vec2(0.0)) * pinch;
  }

  vec2 covUv = getCoverUv(clamp(uv, 0.001, 0.999), uResolution, uImageSize);
  vec3 col = uHasTexture > 0.5 ? texture2D(uTexture, covUv).rgb : vec3(0.05, 0.06, 0.08);

  // Subtle chromatic split on sonic shockwave crest
  if (sonicMask > 0.02) {
    vec2 off = vec2(0.006 * sonicMask, 0.0);
    float r = texture2D(uTexture, getCoverUv(clamp(uv + off, 0.001, 0.999), uResolution, uImageSize)).r;
    float b = texture2D(uTexture, getCoverUv(clamp(uv - off, 0.001, 0.999), uResolution, uImageSize)).b;
    col.r = mix(col.r, r, 0.75);
    col.b = mix(col.b, b, 0.75);
    col += vec3(0.55, 0.35, 0.95) * sonicMask * 0.36;
  }

  // EMP dark indigo rooftop blackout + crackling electric highlight bias
  if (uEmpFlash > 0.005) {
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 blackout = mix(vec3(0.015, 0.025, 0.09), vec3(0.06, 0.16, 0.34), smoothstep(0.45, 0.95, lum));
    float ed = length((vUv - uEmpPos) * vec2(aspect, 1.0));
    float surge = exp(-ed * 6.5) * uEmpFlash;
    col = mix(col, blackout, clamp(uEmpFlash * 0.92, 0.0, 0.94));
    col += vec3(0.18, 0.72, 1.0) * surge * 0.75;
  }

  // Explosive lingering warm orange bounce illumination + heat shimmer
  if (uExplosiveGlow > 0.005) {
    float xd = length((vUv - uExplosivePos) * vec2(aspect, 1.0));
    float bounce = exp(-xd * 2.5) * uExplosiveGlow;
    col += col * vec3(1.4, 0.65, 0.18) * bounce * 1.45 + vec3(0.95, 0.42, 0.1) * bounce * 0.28;
  }

  // Pym magenta halo
  col += vec3(0.96, 0.25, 0.62) * pymRing * 0.7;

  // Atmospheric dark vignette
  float vig = smoothstep(0.92, 0.25, length((vUv - 0.5) * vec2(1.15, 1.0)));
  col *= mix(0.42, 0.88, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

function drawShadedSteelCrate(ctx, cx, cy, scale, angle) {
  const half = 34 * scale;
  if (half < 1.5) return;

  ctx.save();
  // Ground contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.58)';
  ctx.beginPath();
  ctx.ellipse(cx + 4 * scale, cy + half + 5 * scale, half * 1.15, half * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(cx, cy);
  ctx.rotate(angle);

  // Main beveled metallic steel face
  const bodyGrad = ctx.createLinearGradient(-half, -half, half, half);
  bodyGrad.addColorStop(0, '#94a3b8');
  bodyGrad.addColorStop(0.45, '#475569');
  bodyGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(-half, -half, half * 2, half * 2);

  // Inner recessed panel
  const inset = half * 0.72;
  const innerGrad = ctx.createLinearGradient(-inset, -inset, inset, inset);
  innerGrad.addColorStop(0, '#1e293b');
  innerGrad.addColorStop(1, '#334155');
  ctx.fillStyle = innerGrad;
  ctx.fillRect(-inset, -inset, inset * 2, inset * 2);

  // Cross steel ribs
  ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.fillRect(-half * 0.88, -half * 0.1, half * 1.76, half * 0.2);
  ctx.fillRect(-half * 0.1, -half * 0.88, half * 0.2, half * 1.76);

  // Top-left specular highlight bevel
  ctx.fillStyle = 'rgba(241, 245, 249, 0.45)';
  ctx.fillRect(-half, -half, half * 2, Math.max(1.2, half * 0.08));
  ctx.fillRect(-half, -half, Math.max(1.2, half * 0.08), half * 2);

  // Corner rivets
  const rOff = half * 0.84;
  const rRad = Math.max(0.8, half * 0.065);
  ctx.fillStyle = '#e2e8f0';
  [[-rOff, -rOff], [rOff, -rOff], [-rOff, rOff], [rOff, rOff]].forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(rx, ry, rRad, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

function buildBranchingArc(x1, y1, x2, y2, disp, depth = 3) {
  if (depth <= 0) return [[x1, y1, x2, y2]];
  const mx = (x1 + x2) * 0.5 + (Math.random() - 0.5) * disp;
  const my = (y1 + y2) * 0.5 + (Math.random() - 0.5) * disp;
  const segs = [
    ...buildBranchingArc(x1, y1, mx, my, disp * 0.55, depth - 1),
    ...buildBranchingArc(mx, my, x2, y2, disp * 0.55, depth - 1),
  ];
  if (Math.random() < 0.45) {
    const bx = mx + (Math.random() - 0.5) * disp * 1.4;
    const by = my + (Math.random() - 0.5) * disp * 1.4;
    segs.push(...buildBranchingArc(mx, my, bx, by, disp * 0.4, depth - 2));
  }
  return segs;
}

export function HawkeyeModule() {
  const [selectedType, setSelectedType] = useState('explosive');
  const [shots, setShots] = useState(0);

  const simRef = useRef({
    pointerX: 0.72,
    pointerY: 0.44,
    crateX: 0.68,
    crateY: 0.68,
    crateScale: 1,
    crateTargetScale: 1,
    crateAngle: 0,
    crateVy: 0,
    empFlash: 0,
    empPos: [0.5, 0.5],
    sonicAge: 9,
    sonicPos: [0.5, 0.5],
    explosiveGlow: 0,
    explosivePos: [0.5, 0.5],
    pymStrength: 0,
    pymPos: [0.68, 0.32],
    yankMag: 0,
    yankDir: [0, 0],
    arrows: [],
    arcs: [],
    particles: [],
    cables: [],
    rings: [],
  });

  const initialUniforms = useMemo(
    () => ({
      uEmpFlash: { value: 0 },
      uEmpPos: { value: [0.5, 0.5] },
      uSonicAge: { value: 9 },
      uSonicPos: { value: [0.5, 0.5] },
      uExplosiveGlow: { value: 0 },
      uExplosivePos: { value: [0.5, 0.5] },
      uPymStrength: { value: 0 },
      uPymPos: { value: [0.68, 0.32] },
      uYank: { value: [0, 0] },
    }),
    []
  );

  const onBeforeFrame = useCallback((uniforms, dt) => {
    const s = simRef.current;
    s.empFlash = Math.max(0, s.empFlash - dt * 0.28);
    s.sonicAge = Math.min(9, s.sonicAge + dt * 1.15);
    s.explosiveGlow = Math.max(0, s.explosiveGlow - dt * 0.42);
    s.pymStrength = Math.max(0, s.pymStrength - dt * 0.22);
    s.yankMag = Math.max(0, s.yankMag - dt * 4.2);

    // Smoothly spring crate scale
    s.crateScale += (s.crateTargetScale - s.crateScale) * Math.min(1, dt * 8);
    if (s.crateTargetScale < 1 && s.pymStrength < 0.08) {
      s.crateTargetScale = 1;
    }

    uniforms.uEmpFlash.value = s.empFlash;
    uniforms.uEmpPos.value = s.empPos;
    uniforms.uSonicAge.value = s.sonicAge;
    uniforms.uSonicPos.value = s.sonicPos;
    uniforms.uExplosiveGlow.value = s.explosiveGlow;
    uniforms.uExplosivePos.value = s.explosivePos;
    uniforms.uPymStrength.value = s.pymStrength;
    uniforms.uPymPos.value = s.pymPos;
    uniforms.uYank.value = [
      s.yankDir[0] * Math.sin(s.yankMag * 28) * s.yankMag * 0.018,
      s.yankDir[1] * Math.sin(s.yankMag * 28) * s.yankMag * 0.018,
    ];
  }, []);

  const triggerArrowImpact = useCallback((type, x, y, w, h) => {
    const s = simRef.current;
    const uvX = x / Math.max(w, 1);
    const uvY = 1 - y / Math.max(h, 1);

    if (type === 'emp') {
      s.empFlash = 1.0;
      s.empPos = [uvX, uvY];
      if (!soundEngine.isMuted) {
        soundEngine.ensureContext();
        soundEngine.playNoise({ duration: 0.24, gain: 0.28, filterType: 'bandpass', freq: 2400, endFreq: 320, q: 2.0, reverb: 0.35 });
        soundEngine.playTone({ type: 'sawtooth', freq: 180, endFreq: 42, duration: 0.35, gain: 0.24, attack: 0.002, reverb: 0.35 });
      }
      soundEngine.playSonicPing();
      // Branching cyan arc-sparks popping off rooftop fixtures
      for (let i = 0; i < 6; i++) {
        const fx = (0.14 + Math.random() * 0.72) * w;
        const fy = (0.2 + Math.random() * 0.56) * h;
        const tx = fx + (Math.random() - 0.5) * 95;
        const ty = fy + (Math.random() - 0.5) * 75;
        s.arcs.push({ segs: buildBranchingArc(fx, fy, tx, ty, 26, 3), life: 1.0, delay: i * 0.08 });
        s.particles.push({ kind: 'spark', x: fx, y: fy, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 3, life: 0.9, size: 14, color: 'cyan' });
      }
    } else if (type === 'sonic') {
      s.sonicAge = 0.01;
      s.sonicPos = [uvX, uvY];
      soundEngine.playSonicPing();
      s.rings.push({ x, y, age: 0, color: '#c084fc' });
    } else if (type === 'explosive') {
      s.explosiveGlow = 1.0;
      s.explosivePos = [uvX, uvY];
      soundEngine.playDeepImpact(56);
      // Blackbody core fireball + rising billowing smoke + embers
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 0.8 + Math.random() * 3.4;
        s.particles.push({
          kind: 'fire',
          x: x + (Math.random() - 0.5) * 18,
          y: y + (Math.random() - 0.5) * 18,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.2,
          life: 1.0,
          decay: 0.025 + Math.random() * 0.015,
          size: 30 + Math.random() * 34,
        });
      }
      for (let i = 0; i < 18; i++) {
        s.particles.push({
          kind: 'smoke',
          x: x + (Math.random() - 0.5) * 28,
          y: y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 1.4,
          vy: -0.7 - Math.random() * 1.4,
          life: 1.0,
          decay: 0.008 + Math.random() * 0.006,
          size: 46 + Math.random() * 44,
        });
      }
      for (let i = 0; i < 28; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.5 + Math.random() * 6.5;
        s.particles.push({
          kind: 'spark',
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 2.4,
          life: 1.0,
          decay: 0.02,
          size: 16,
          color: 'amber',
        });
      }
    } else if (type === 'pym') {
      s.pymStrength = 1.0;
      const cx = s.crateX * w;
      const cy = s.crateY * h;
      s.pymPos = [s.crateX, 1 - s.crateY];
      s.crateTargetScale = s.crateTargetScale < 0.5 ? 1.0 : 0.22;
      soundEngine.playServo();
      s.rings.push({ x: cx, y: cy, age: 0, color: '#f472b6', shrink: s.crateTargetScale < 0.5 });
      for (let i = 0; i < 20; i++) {
        const ang = (i / 20) * Math.PI * 2;
        const rad = 52;
        s.particles.push({
          kind: 'spark',
          x: cx + Math.cos(ang) * rad,
          y: cy + Math.sin(ang) * rad,
          vx: -Math.cos(ang) * 2.2,
          vy: -Math.sin(ang) * 2.2,
          life: 1.0,
          decay: 0.024,
          size: 15,
          color: 'magenta',
        });
      }
    } else if (type === 'grapple') {
      const ox = 56;
      const oy = h - 48;
      s.yankMag = 1.0;
      const len = Math.max(1, Math.hypot(x - ox, y - oy));
      s.yankDir = [(x - ox) / len, -(y - oy) / len];
      soundEngine.playClang(1.25);
      s.cables.push({ ox, oy, tx: x, ty: y, age: 0 });
      for (let i = 0; i < 14; i++) {
        s.particles.push({
          kind: 'smoke',
          x: x + (Math.random() - 0.5) * 18,
          y: y + (Math.random() - 0.5) * 18,
          vx: (Math.random() - 0.5) * 2.6,
          vy: -0.6 - Math.random() * 1.4,
          life: 0.85,
          decay: 0.02,
          size: 26 + Math.random() * 20,
        });
      }
      for (let i = 0; i < 12; i++) {
        const ang = Math.random() * Math.PI * 2;
        s.particles.push({
          kind: 'spark',
          x,
          y,
          vx: Math.cos(ang) * (2 + Math.random() * 4),
          vy: Math.sin(ang) * (2 + Math.random() * 4),
          life: 0.9,
          decay: 0.032,
          size: 12,
          color: 'amber',
        });
      }
    }
  }, []);

  const overlayRef = useHiDpiCanvas((ctx, w, h, now) => {
    const s = simRef.current;
    ctx.clearRect(0, 0, w, h);

    const glowWhite = getGlowSprite('#fef3c7', 128);
    const glowOrange = getGlowSprite('#f97316', 128);
    const smokeDark = getSmokeSprite('#64748b', 128);
    const sparkAmber = getSparkSprite('#fb923c', 64);
    const sparkCyan = getSparkSprite('#38bdf8', 64);
    const sparkMagenta = getSparkSprite('#f472b6', 64);

    // Draw shaded steel target crate on the rooftop
    drawShadedSteelCrate(ctx, s.crateX * w, s.crateY * h, s.crateScale, Math.sin(now * 0.001) * 0.015);

    // Grapple steel cables with taut vibration snap
    for (let i = s.cables.length - 1; i >= 0; i--) {
      const c = s.cables[i];
      c.age += 0.022;
      if (c.age >= 1.8) {
        s.cables.splice(i, 1);
        continue;
      }
      const alpha = Math.min(1, 1.8 - c.age);
      const vib = Math.sin(c.age * 46) * Math.exp(-c.age * 6.5) * 18;
      const mx = (c.ox + c.tx) * 0.5;
      const my = (c.oy + c.ty) * 0.5 + vib;

      ctx.save();
      ctx.globalAlpha = alpha;
      // Ground shadow
      ctx.strokeStyle = 'rgba(0,0,0,0.6)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(c.ox + 3, c.oy + 5);
      ctx.quadraticCurveTo(mx + 3, my + 5, c.tx + 3, c.ty + 5);
      ctx.stroke();

      // Brushed steel cable + bright highlight
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(c.ox, c.oy);
      ctx.quadraticCurveTo(mx, my, c.tx, c.ty);
      ctx.stroke();

      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    }

    // In-flight arrows
    for (let i = s.arrows.length - 1; i >= 0; i--) {
      const a = s.arrows[i];
      a.t = Math.min(1, a.t + 0.085);
      const px = a.ox + (a.tx - a.ox) * a.t;
      const py = a.oy + (a.ty - a.oy) * a.t - Math.sin(a.t * Math.PI) * a.arc;
      const prevT = Math.max(0, a.t - 0.16);
      const qx = a.ox + (a.tx - a.ox) * prevT;
      const qy = a.oy + (a.ty - a.oy) * prevT - Math.sin(prevT * Math.PI) * a.arc;

      drawBloomPath(
        ctx,
        (c) => {
          c.moveTo(qx, qy);
          c.lineTo(px, py);
        },
        { coreColor: '#ffffff', midColor: a.color, outerColor: a.color, coreWidth: 1.6, midWidth: 4, outerWidth: 9 }
      );

      if (a.t >= 1) {
        triggerArrowImpact(a.type, a.tx, a.ty, w, h);
        s.arrows.splice(i, 1);
      }
    }

    // Branching EMP cyan electrical arcs across rooftop lights
    for (let i = s.arcs.length - 1; i >= 0; i--) {
      const arc = s.arcs[i];
      if (arc.delay > 0) {
        arc.delay -= 0.016;
        continue;
      }
      arc.life -= 0.045;
      if (arc.life <= 0) {
        s.arcs.splice(i, 1);
        continue;
      }
      drawBloomPath(
        ctx,
        (c) => {
          arc.segs.forEach(([x1, y1, x2, y2]) => {
            c.moveTo(x1, y1);
            c.lineTo(x2, y2);
          });
        },
        {
          coreColor: '#f0f9ff',
          midColor: '#38bdf8',
          outerColor: '#0284c7',
          coreWidth: 1.2,
          midWidth: 3.6,
          outerWidth: 10,
          alpha: arc.life,
        }
      );
    }

    // Sonic / Pym optical bloom rings
    for (let i = s.rings.length - 1; i >= 0; i--) {
      const r = s.rings[i];
      r.age += 0.032;
      if (r.age >= 1) {
        s.rings.splice(i, 1);
        continue;
      }
      const rad = r.shrink ? (1 - r.age) * 95 + 10 : r.age * 240;
      drawBloomPath(
        ctx,
        (c) => {
          c.arc(r.x, r.y, rad, 0, Math.PI * 2);
        },
        {
          coreColor: '#ffffff',
          midColor: r.color,
          outerColor: r.color,
          coreWidth: 1.3,
          midWidth: 4,
          outerWidth: 12,
          alpha: (1 - r.age) * 0.75,
        }
      );
    }

    // Volumetric smoke, fireball, and spark sprites
    for (let i = s.particles.length - 1; i >= 0; i--) {
      const p = s.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay || 0.025;
      if (p.life <= 0) {
        s.particles.splice(i, 1);
        continue;
      }
      if (p.kind === 'smoke') {
        p.size += 0.45;
        ctx.save();
        ctx.globalAlpha = p.life * 0.55;
        ctx.drawImage(smokeDark, p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
        ctx.restore();
      } else if (p.kind === 'fire') {
        p.vx *= 0.94;
        p.vy *= 0.94;
        drawBloomSprite(ctx, p.life > 0.55 ? glowWhite : glowOrange, p.x, p.y, p.size * p.life, p.life * 0.85);
      } else {
        p.vy += 0.22;
        const sp = p.color === 'cyan' ? sparkCyan : p.color === 'magenta' ? sparkMagenta : sparkAmber;
        drawBloomSprite(ctx, sp, p.x, p.y, p.size, p.life, Math.atan2(p.vy, p.vx));
      }
    }

    // Subtle precision targeting reticle following cursor
    const ax = s.pointerX * w;
    const ay = s.pointerY * h;
    const activeMeta = ARROW_TYPES.find((t) => t.id === selectedType) || ARROW_TYPES[0];
    drawBloomSprite(ctx, getGlowSprite(activeMeta.color, 64), ax, ay, 14, 0.55);
  }, [selectedType, triggerArrowImpact]);

  const fireArrow = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const tx = e.clientX - rect.left;
    const ty = e.clientY - rect.top;
    const meta = ARROW_TYPES.find((a) => a.id === selectedType) || ARROW_TYPES[0];
    soundEngine.playBowRelease();
    simRef.current.arrows.push({
      type: selectedType,
      color: meta.color,
      ox: 56,
      oy: rect.height - 48,
      tx,
      ty,
      arc: Math.min(48, Math.hypot(tx - 56, ty - (rect.height - 48)) * 0.14),
      t: 0,
    });
    setShots((c) => c + 1);
  };

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['hawkeye-rooftop']}
          fragmentShader={HAWKEYE_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        <canvas
          ref={overlayRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            simRef.current.pointerX = (e.clientX - rect.left) / Math.max(rect.width, 1);
            simRef.current.pointerY = (e.clientY - rect.top) / Math.max(rect.height, 1);
          }}
          onClick={fireArrow}
          className="absolute inset-0 w-full h-full cursor-crosshair"
        />

        <div className="pointer-events-none absolute top-3 left-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-neutral-300">
          CLINT BARTON // CLICK ROOFTOP TO FIRE {selectedType.toUpperCase()} ARROW
        </div>

        <div className="pointer-events-none absolute top-3 right-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-purple-300">
          ARROWS FIRED: {shots}
        </div>

        <div className="absolute bottom-3 inset-x-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {ARROW_TYPES.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.playClick();
                  setSelectedType(a.id);
                }}
                className={`px-2.5 py-1.5 backdrop-blur-md border text-[9px] tracking-[0.18em] cursor-pointer transition-colors ${
                  selectedType === a.id
                    ? 'border-white/75 bg-white/15 text-white'
                    : 'border-white/15 bg-black/60 text-neutral-400 hover:text-white'
                }`}
              >
                <span className="inline-block w-1.5 h-1.5 rounded-full mr-1.5" style={{ backgroundColor: a.color }} />
                {a.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playClick();
              const rect = overlayRef.current?.getBoundingClientRect();
              const w = rect?.width || 640;
              const h = rect?.height || 360;
              const s = simRef.current;
              triggerArrowImpact(selectedType, s.crateX * w, s.crateY * h, w, h);
              setShots((c) => c + 1);
            }}
            className="px-3 py-1.5 backdrop-blur-md bg-black/65 border border-white/25 hover:border-white/60 text-[9px] tracking-[0.2em] text-white cursor-pointer"
          >
            [ DIRECT HIT CRATE ]
          </button>
        </div>
      </div>
    </div>
  );
}
