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

    const count = Math.min(55, Math.floor((width * height) / 28000));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.15 - Math.random() * 0.35,
      r: 1 + Math.random() * 1.8,
      alpha: 0.15 + Math.random() * 0.5,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const col = colorRef.current || '#38bdf8';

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
      {/* Base obsidian radial gradient */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 50% 18%, ${accentColor}1c 0%, rgba(4, 6, 12, 0.96) 55%, #03050a 100%)`,
        }}
      />
      {/* Tactical HUD grid */}
      <div className="absolute inset-0 hud-grid opacity-75" />
      {/* Floating ambient particles */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      {/* Subtle CRT / Stark visor scanlines */}
      <div className="absolute inset-0 hud-scanlines opacity-60" />
    </div>
  );
}
