import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { HeroPortrait } from './HeroArtwork';
import { soundEngine } from '../utils/soundEngine';

const FALLBACK_DURATION_MS = 3500;

function drawPlasmaBolt(ctx, x1, y1, x2, y2, depth, color, alpha) {
  if (depth <= 0) {
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    return;
  }
  const mx = (x1 + x2) * 0.5 + (Math.random() - 0.5) * depth * 22;
  const my = (y1 + y2) * 0.5 + (Math.random() - 0.5) * depth * 18;
  drawPlasmaBolt(ctx, x1, y1, mx, my, depth - 1, color, alpha);
  drawPlasmaBolt(ctx, mx, my, x2, y2, depth - 1, color, alpha);
  if (depth >= 2 && Math.random() < 0.45) {
    const bx = mx + (Math.random() - 0.5) * 140;
    const by = my + Math.random() * 140;
    drawPlasmaBolt(ctx, mx, my, bx, by, depth - 2, color, alpha * 0.6);
  }
}

/**
 * Resolution-independent 4K / High-DPI Signature Animation combining:
 * 1) Three.js WebGL GPU Shader (3,200+ additive ember/spark particles + radial wave + film grain)
 * 2) High-DPI 2D Canvas Physics Layer scaled cleanly by min(devicePixelRatio, 3)
 * Synced to the hero's real .mp3 dialogue until 'ended' (+300ms fade-out) or 3.5s muted fallback.
 */
export function SignatureAnimation({ hero, onComplete }) {
  const webglCanvasRef = useRef(null);
  const fxCanvasRef = useRef(null);
  const audioRef = useRef(null);
  const finishedRef = useRef(false);
  const timersRef = useRef([]);
  const fallbackModeRef = useRef(false);
  const startTimeRef = useRef(0);

  const [shakeMode, setShakeMode] = useState('none');
  const [showTitles, setShowTitles] = useState(false);
  const [climaxActive, setClimaxActive] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [progress, setProgress] = useState(0);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  const stopAudioImmediately = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      try {
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // ignore cleanup errors
      }
      audioRef.current = null;
    }
  }, []);

  const handleSkip = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearAllTimers();
    stopAudioImmediately();
    soundEngine.stopAllEffects();
    onComplete();
  }, [clearAllTimers, stopAudioImmediately, onComplete]);

  const triggerGracefulExit = useCallback(() => {
    if (finishedRef.current) return;
    setIsFadingOut(true);
    const tFade = setTimeout(() => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      clearAllTimers();
      stopAudioImmediately();
      soundEngine.stopAllEffects();
      onComplete();
    }, 300);
    timersRef.current.push(tFade);
  }, [clearAllTimers, stopAudioImmediately, onComplete]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' || e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSkip]);

  // Synchronized dialogue audio & impact timing
  useEffect(() => {
    finishedRef.current = false;
    fallbackModeRef.current = false;
    startTimeRef.current = performance.now();

    const addTimer = (fn, ms) => {
      const id = setTimeout(fn, ms);
      timersRef.current.push(id);
      return id;
    };

    soundEngine.playHeroSignature(hero);

    const impactDelay = hero.id === 'hulk' ? 950 : 1050;
    const shakeType =
      hero.id === 'hulk' || hero.id === 'thor' || hero.id === 'ant-man' || hero.id === 'shang-chi'
        ? 'seismic'
        : hero.id === 'scarlet-witch' || hero.id === 'vision' || hero.id === 'loki' || hero.id === 'deadpool'
          ? 'glitch'
          : 'impact';

    addTimer(() => {
      setShakeMode(shakeType);
      setShowTitles(true);
      setClimaxActive(true);
    }, impactDelay);

    addTimer(() => {
      setShakeMode('none');
    }, impactDelay + 750);

    const startFallbackTimer = () => {
      if (fallbackModeRef.current || finishedRef.current) return;
      fallbackModeRef.current = true;
      const elapsed = performance.now() - startTimeRef.current;
      const remaining = Math.max(400, FALLBACK_DURATION_MS - elapsed);
      addTimer(() => triggerGracefulExit(), remaining);
    };

    if (soundEngine.isMuted) {
      startFallbackTimer();
    } else {
      const mp3Path = hero.customAudioUrl || `/audio/${hero.id}.mp3?v=5`;
      try {
        const audio = new Audio(mp3Path);
        audio.preload = 'auto';
        audio.volume = 0.95;
        audioRef.current = audio;

        audio.onended = () => triggerGracefulExit();
        audio.onerror = () => {
          stopAudioImmediately();
          startFallbackTimer();
        };

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            stopAudioImmediately();
            startFallbackTimer();
          });
        }
      } catch {
        startFallbackTimer();
      }
    }

    return () => {
      finishedRef.current = true;
      clearAllTimers();
      stopAudioImmediately();
      soundEngine.stopAllEffects();
    };
  }, [hero, clearAllTimers, stopAudioImmediately, triggerGracefulExit]);

  // Smooth dialogue progress tracker
  useEffect(() => {
    let rafId;
    const tick = () => {
      if (finishedRef.current) return;
      const audio = audioRef.current;
      if (audio && audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
        setProgress(Math.min(1, audio.currentTime / audio.duration));
      } else if (fallbackModeRef.current) {
        const elapsed = performance.now() - startTimeRef.current;
        setProgress(Math.min(1, elapsed / FALLBACK_DURATION_MS));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Layer A: Three.js WebGL 3,200+ Additive GPU Sparks & Volumetric Shockwave Shader
  useEffect(() => {
    const canvas = webglCanvasRef.current;
    if (!canvas) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.z = 5;

    const primaryColor = new THREE.Color(hero.theme.primary);
    const accentColor = new THREE.Color(hero.theme.accent || '#ffffff');

    // Volumetric shockwave + optical lens flare + organic grain backdrop shader
    const planeGeo = new THREE.PlaneGeometry(16, 10);
    const uniforms = {
      uTime: { value: 0 },
      uColor: { value: primaryColor },
      uAccent: { value: accentColor },
    };
    const planeMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        uniform vec3 uAccent;
        varying vec2 vUv;
        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        void main() {
          vec2 c = vUv - 0.5;
          float dist = length(c);
          // Expanding wave pulse + optical lens flare streak
          float ring = smoothstep(0.03, 0.0, abs(dist - fract(uTime * 0.42) * 0.82));
          float flare = exp(-abs(c.y) * 26.0) * exp(-abs(c.x) * 3.5);
          float core = exp(-dist * 5.2);
          float grain = (hash(vUv * 400.0 + uTime) - 0.5) * 0.06;
          vec3 col = uColor * (core * 0.55 + ring * 0.9) + uAccent * (flare * 0.75 + ring * 0.4) + grain;
          float alpha = clamp(core * 0.45 + ring * 0.65 + flare * 0.55, 0.0, 0.85);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const quad = new THREE.Mesh(planeGeo, planeMat);
    scene.add(quad);

    // 3,200 Additive GPU Sparks
    const COUNT = 3200;
    const positions = new Float32Array(COUNT * 3);
    const velocities = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const isPortal = hero.id === 'doctor-strange' || hero.id === 'shang-chi';

    for (let i = 0; i < COUNT; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = isPortal ? 1.45 + (Math.random() - 0.5) * 0.35 : Math.random() * 0.6;
      positions[i * 3] = Math.cos(ang) * rad;
      positions[i * 3 + 1] = Math.sin(ang) * rad;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2.5;

      const speed = isPortal ? 0.015 + Math.random() * 0.025 : 0.02 + Math.random() * 0.05;
      velocities[i * 3] = Math.cos(ang) * speed;
      velocities[i * 3 + 1] = Math.sin(ang) * speed;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.03;

      const mix = Math.random();
      const c = primaryColor.clone().lerp(accentColor, mix);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    ptGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const ptMat = new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(ptGeo, ptMat);
    scene.add(points);

    const onResize = () => {
      const ndpr = Math.min(window.devicePixelRatio || 1, 3);
      renderer.setPixelRatio(ndpr);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    const t0 = performance.now();
    let rafId = 0;

    const renderFrame = (now) => {
      const t = (now - t0) * 0.001;
      uniforms.uTime.value = t;

      const posAttr = ptGeo.attributes.position;
      const arr = posAttr.array;

      if (isPortal) {
        points.rotation.z = t * 2.2;
      } else {
        points.rotation.z = t * 0.14;
      }

      for (let i = 0; i < COUNT; i++) {
        const ix = i * 3;
        if (isPortal) {
          arr[ix] += velocities[ix] * 0.35;
          arr[ix + 1] += velocities[ix + 1] * 0.35;
          const dist = Math.hypot(arr[ix], arr[ix + 1]);
          if (dist > 3.6) {
            const ang = Math.random() * Math.PI * 2;
            const r = 1.35 + (Math.random() - 0.5) * 0.25;
            arr[ix] = Math.cos(ang) * r;
            arr[ix + 1] = Math.sin(ang) * r;
          }
        } else {
          arr[ix] += velocities[ix];
          arr[ix + 1] += velocities[ix + 1];
          arr[ix + 2] += velocities[ix + 2];
          if (Math.hypot(arr[ix], arr[ix + 1]) > 4.8) {
            const ang = Math.random() * Math.PI * 2;
            arr[ix] = Math.cos(ang) * 0.15;
            arr[ix + 1] = Math.sin(ang) * 0.15;
            arr[ix + 2] = (Math.random() - 0.5) * 1.2;
          }
        }
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      planeGeo.dispose();
      planeMat.dispose();
      ptGeo.dispose();
      ptMat.dispose();
      renderer.dispose();
    };
  }, [hero]);

  // Layer B: Hero-Specific High-DPI 2D Physics & Vector Overlay (up to 3x DPR)
  useEffect(() => {
    const canvas = fxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 3);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const start = performance.now();
    let rafId = 0;

    // Precompute cracks / casings for Hulk & Deadpool
    const crackAngles = Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2 + (i % 3) * 0.12);
    const bulletHoles = Array.from({ length: 7 }, (_, i) => ({
      x: 0.22 + ((i * 0.17) % 0.56),
      y: 0.25 + ((i * 0.23) % 0.48),
      delay: 0.22 + i * 0.19,
    }));

    const render = (now) => {
      const t = (now - start) * 0.001;
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const { primary, accent } = hero.theme;

      if (hero.id === 'thor') {
        // Branching plasma lightning bolts + vertical Bifrost column
        const flash = t > 0.9 && t < 1.35 ? 0.35 : 0.08;
        ctx.fillStyle = `rgba(224, 242, 254, ${flash * 0.5})`;
        ctx.fillRect(0, 0, w, h);

        // Bifrost rainbow/cyan beam column
        const beamGrad = ctx.createLinearGradient(cx - 110, 0, cx + 110, 0);
        beamGrad.addColorStop(0, 'transparent');
        beamGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.26)');
        beamGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(cx - 110, 0, 220, h);

        if (Math.sin(t * 24) > -0.3) {
          ctx.lineWidth = 3.2;
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 22;
          drawPlasmaBolt(ctx, cx + (Math.random() - 0.5) * 180, 0, cx, cy, 4, '#ffffff', 0.9);
          ctx.lineWidth = 1.6;
          drawPlasmaBolt(ctx, cx, 0, cx + (Math.random() - 0.5) * 260, h * 0.7, 3, '#38bdf8', 0.75);
          ctx.shadowBlur = 0;
        }
      } else if (hero.id === 'iron-man') {
        // Crisp 3D Jarvis concentric glass HUD rings + optical repulsor beam flare
        ctx.save();
        ctx.translate(cx, cy);
        for (let r = 0; r < 3; r++) {
          ctx.save();
          ctx.rotate(t * (r % 2 === 0 ? 0.65 : -0.85));
          ctx.strokeStyle = r === 1 ? '#38bdf8' : 'rgba(224,242,254,0.45)';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([18 + r * 12, 10]);
          ctx.beginPath();
          ctx.arc(0, 0, 120 + r * 64, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      } else if (hero.id === 'black-panther') {
        // Purple kinetic hexagonal weave ripple + diagonal kinetic cross flash
        const pulseR = ((t * 420) % Math.max(w, h));
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = Math.max(0, 1 - pulseR / (w * 0.65));
        ctx.beginPath();
        ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (hero.id === 'captain-america') {
        // High-speed blurred spinning Vibranium shield streak arcing across viewport
        const arcT = (t * 0.75) % 1;
        const sx = arcT * w;
        const sy = cy - Math.sin(arcT * Math.PI) * (h * 0.22);
        ctx.save();
        const trail = ctx.createLinearGradient(sx - 220, sy, sx, sy);
        trail.addColorStop(0, 'transparent');
        trail.addColorStop(1, 'rgba(239,68,68,0.65)');
        ctx.strokeStyle = trail;
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(sx - 220, sy);
        ctx.lineTo(sx, sy);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx, sy, 28, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#dc2626';
        ctx.stroke();
        ctx.restore();
      } else if (hero.id === 'doctor-strange') {
        // Glowing fiery circular Sling Ring portal aperture
        const pRad = Math.min(230, t * 185);
        ctx.save();
        ctx.strokeStyle = '#f59e0b';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 32;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, pRad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(cx, cy, pRad * 0.94, t * 1.6, t * 1.6 + Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (hero.id === 'spider-man') {
        // Taut diagonal web strands + Spider-Sense concentric ripples
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 1.8;
        [
          [0, 0],
          [w, 0],
          [0, h],
          [w, h],
        ].forEach(([ox, oy], idx) => {
          const prog = Math.min(1, Math.max(0, (t - idx * 0.14) * 2.4));
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(ox + (cx - ox) * prog, oy + (cy - oy) * prog);
          ctx.stroke();
        });
      } else if (hero.id === 'hulk') {
        // Procedural shatter cracks radiating from impact center
        const lenScale = Math.min(1, Math.max(0, (t - 0.85) * 3));
        if (lenScale > 0) {
          ctx.strokeStyle = '#4ade80';
          ctx.lineWidth = 2;
          crackAngles.forEach((ang, idx) => {
            const maxL = (180 + (idx % 3) * 140) * lenScale;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(ang) * maxL * 0.5, cy + Math.sin(ang) * maxL * 0.5);
            ctx.lineTo(cx + Math.cos(ang + 0.08) * maxL, cy + Math.sin(ang + 0.08) * maxL);
            ctx.stroke();
          });
        }
      } else if (hero.id === 'wolverine') {
        // Triple glowing molten adamantium claw slashes
        const slashProg = Math.min(1, Math.max(0, (t - 0.35) * 1.9));
        if (slashProg > 0) {
          [-46, 0, 46].forEach((offset) => {
            const x1 = cx - 220;
            const y1 = cy - 160 + offset;
            const x2 = x1 + 440 * slashProg;
            const y2 = y1 + 320 * slashProg;
            ctx.strokeStyle = '#fef08a';
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 24;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          });
          ctx.shadowBlur = 0;
        }
      } else if (hero.id === 'deadpool') {
        // Bullet holes cracking glass across the frame
        bulletHoles.forEach((b) => {
          if (t < b.delay) return;
          const bx = b.x * w;
          const by = b.y * h;
          ctx.fillStyle = '#050507';
          ctx.beginPath();
          ctx.arc(bx, by, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.65)';
          ctx.lineWidth = 1.2;
          for (let s = 0; s < 6; s++) {
            const sa = (s / 6) * Math.PI * 2 + bx;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(sa) * 28, by + Math.sin(sa) * 28);
            ctx.stroke();
          }
        });
      } else if (hero.id === 'shang-chi') {
        // 10 orbiting golden light-trail rings
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2 + t * 2.2;
          const rx = cx + Math.cos(ang) * 180;
          const ry = cy + Math.sin(ang * 2) * 95;
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(rx, ry, 20, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (hero.id === 'vision' || hero.id === 'captain-marvel') {
        // Volumetric golden beam / photon corona flare
        const beamH = 14 + Math.sin(t * 14) * 4;
        const grad = ctx.createLinearGradient(0, cy - beamH, 0, cy + beamH);
        grad.addColorStop(0, 'transparent');
        grad.addColorStop(0.5, '#fef08a');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fillRect(0, cy - beamH, w, beamH * 2);
      } else {
        // Crisp shockwave rings & optical chromatic crosshair sweep
        const r = ((t * 360) % Math.max(w, h) * 0.75);
        ctx.strokeStyle = primary;
        ctx.lineWidth = 2;
        ctx.globalAlpha = Math.max(0, 1 - r / (w * 0.55));
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = accent;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [hero]);

  const shakeClass =
    shakeMode === 'seismic'
      ? 'animate-shake-seismic'
      : shakeMode === 'glitch'
        ? 'animate-glitch-skew'
        : shakeMode === 'impact'
          ? 'animate-shake-impact'
          : '';

  const { primary } = hero.theme;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: isFadingOut ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className={`fixed inset-0 z-50 flex flex-col justify-between bg-black overflow-hidden select-none ${shakeClass}`}
    >
      {/* Optional Pass-Through ONLY if hero.customVideoUrl is explicitly configured */}
      {hero.customVideoUrl && (
        <video
          src={hero.customVideoUrl}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover z-0 opacity-80"
        />
      )}

      {/* High-Res Hero Portrait Frame with Slow Camera Drift & Radial Black Mask */}
      <motion.div
        initial={{ scale: 1.03, opacity: 0.35 }}
        animate={{
          scale: climaxActive ? 1.13 : 1.06,
          opacity: climaxActive ? 0.8 : 0.55,
        }}
        transition={{ duration: 3.2, ease: 'easeOut' }}
        className="absolute inset-0 pointer-events-none"
      >
        <HeroPortrait
          hero={hero}
          className="w-full h-full object-cover object-center brightness-90 contrast-115"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 45%, transparent 28%, rgba(0,0,0,0.72) 74%, #000000 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-72"
          style={{
            background:
              'linear-gradient(to top, #000000 8%, rgba(0,0,0,0.75) 55%, transparent 100%)',
          }}
        />
      </motion.div>

      {/* Layer A: Native High-DPI Three.js WebGL Shader + 3,200 Additive Sparks */}
      <canvas
        ref={webglCanvasRef}
        className="absolute inset-0 w-full h-full z-10 pointer-events-none"
      />

      {/* Layer B: Native High-DPI 2D Vector & Physics VFX */}
      <canvas
        ref={fxCanvasRef}
        className="absolute inset-0 w-full h-full z-20 pointer-events-none"
      />

      {/* Top HUD Bar: Archival Code & High-Contrast SKIP >> */}
      <div className="relative z-30 p-6 sm:p-8 flex items-start justify-between">
        <div className="font-mono-hud text-[10px] tracking-[0.28em] text-neutral-300/85 uppercase">
          {hero.code} · {hero.alias}
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              handleSkip();
            }}
            className="px-5 py-2 bg-black/80 hover:bg-white text-white hover:text-black border border-white/55 hover:border-white font-mono-hud text-xs font-semibold tracking-[0.24em] transition-all cursor-pointer backdrop-blur-md"
          >
            SKIP &gt;&gt;
          </button>
          <span className="font-mono-hud text-[9px] tracking-[0.22em] text-neutral-400 uppercase">
            ESC / SPACE
          </span>
        </div>
      </div>

      {/* Bottom Clean Title & Real Dialogue Subtitle */}
      <div className="relative z-30 pb-10 sm:pb-14 px-6 text-center pointer-events-none">
        {showTitles && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="max-w-3xl mx-auto"
          >
            <p
              className="font-mono-hud text-[10px] sm:text-xs tracking-[0.34em] uppercase mb-2"
              style={{ color: hero.theme.accent }}
            >
              {hero.signatureSubtitle}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-black tracking-[0.12em] text-white uppercase drop-shadow-[0_6px_30px_rgba(0,0,0,0.95)]">
              {hero.signatureTitle}
            </h2>
            <p className="mt-4 font-mono-hud text-xs sm:text-sm tracking-[0.22em] text-neutral-300 uppercase">
              “{hero.quote}”
            </p>
          </motion.div>
        )}
      </div>

      {/* Bottom Audio Progress Hairline */}
      <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/15 z-40">
        <div
          className="h-full transition-none"
          style={{
            width: `${progress * 100}%`,
            backgroundColor: primary,
          }}
        />
      </div>
    </motion.div>
  );
}
