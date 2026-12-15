import React, { useEffect, useRef } from 'react';

export function AmbientBackground({ accentColor = '#38bdf8' }) {
  const canvasRef = useRef(null);
  const colorRef = useRef(accentColor);

  useEffect(() => {
    colorRef.current = accentColor;
  }, [accentColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = Math.min(72, Math.floor((width * height) / 21000));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -0.2 - Math.random() * 0.45,
      r: 1 + Math.random() * 2.2,
      alpha: 0.2 + Math.random() * 0.55,
    }));

    const startTime = performance.now();

    const render = (now) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);
      const col = colorRef.current || '#38bdf8';

      // 1. 3D Perspective Holographic Floor Grid receding to horizon
      const horizonY = height * 0.58;
      const vx = width * 0.5;

      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1;

      // Radiating perspective longitude lines
      const rayCount = 16;
      for (let i = -rayCount; i <= rayCount; i++) {
        const bx = vx + i * (width / 10);
        ctx.globalAlpha = 0.085;
        ctx.beginPath();
        ctx.moveTo(vx + i * 18, horizonY);
        ctx.lineTo(bx, height);
        ctx.stroke();
      }

      // Scrolling horizontal depth latitude lines
      const scrollPhase = (elapsed * 0.00028) % 1;
      for (let row = 0; row < 12; row++) {
        const p = (row / 12 + scrollPhase) % 1;
        const eased = p * p; // perspective foreshortening
        const y = horizonY + eased * (height - horizonY);
        ctx.globalAlpha = 0.03 + eased * 0.12;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Drifting Volumetric Energy Particles
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = 10;
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;

        if (pt.y < -10) {
          pt.y = height + 10;
          pt.x = Math.random() * width;
        }
        if (pt.x < -10) pt.x = width + 10;
        if (pt.x > width + 10) pt.x = -10;

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.globalAlpha = pt.alpha;
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Dynamic Hero-Reactive Nebula / Aurora Depth */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 50% 14%, ${accentColor}34 0%, rgba(4, 6, 12, 0.94) 56%, #020308 100%)`,
        }}
      />
      <div
        className="absolute -top-32 left-1/4 w-[50vw] h-[36vh] rounded-full blur-[130px] opacity-20 transition-colors duration-700"
        style={{ backgroundColor: accentColor }}
      />
      <div
        className="absolute -bottom-36 right-1/4 w-[60vw] h-[42vh] rounded-full blur-[140px] opacity-22 transition-colors duration-700"
        style={{ backgroundColor: accentColor }}
      />

      {/* Tactical HUD grid & 3D Perspective Canvas */}
      <div className="absolute inset-0 hud-grid opacity-45" />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Animated S.H.I.E.L.D. HUD Corner Brackets */}
      <div
        className="absolute top-4 left-4 w-10 h-10 border-t-2 border-l-2 opacity-40 transition-colors duration-500"
        style={{ borderColor: accentColor }}
      />
      <div
        className="absolute top-4 right-4 w-10 h-10 border-t-2 border-r-2 opacity-40 transition-colors duration-500"
        style={{ borderColor: accentColor }}
      />
      <div
        className="absolute bottom-4 left-4 w-10 h-10 border-b-2 border-l-2 opacity-40 transition-colors duration-500"
        style={{ borderColor: accentColor }}
      />
      <div
        className="absolute bottom-4 right-4 w-10 h-10 border-b-2 border-r-2 opacity-40 transition-colors duration-500"
        style={{ borderColor: accentColor }}
      />

      {/* Subtle CRT / Stark visor scanlines */}
      <div className="absolute inset-0 hud-scanlines opacity-55" />
    </div>
  );
}
