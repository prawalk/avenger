import React, { useEffect, useRef } from 'react';

export function AmbientBackground({ accentColor = '#ffffff' }) {
  const canvasRef = useRef(null);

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

    // Sparse, ultra-slow microscopic atmospheric cinema dust motes
    const count = Math.min(34, Math.floor((width * height) / 48000));
    const motes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -0.04 - Math.random() * 0.1,
      r: 0.7 + Math.random() * 1.4,
      alpha: 0.08 + Math.random() * 0.22,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.x += m.vx;
        m.y += m.vy;

        if (m.y < -8) {
          m.y = height + 8;
          m.x = Math.random() * width;
        }
        if (m.x < -8) m.x = width + 8;
        if (m.x > width + 8) m.x = -8;

        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${m.alpha})`;
        ctx.fill();
      }
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#000000]">
      {/* Pure obsidian cinema gradient + subtle stationary hero-tinted breathing atmosphere */}
      <div
        className="absolute inset-0 transition-colors duration-1000"
        style={{
          background:
            'radial-gradient(ellipse at 50% 24%, #08080c 0%, #020203 55%, #000000 100%)',
        }}
      />
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[72vw] h-[54vh] rounded-full blur-[160px] transition-colors duration-1000 opacity-[0.16]"
        style={{ backgroundColor: accentColor }}
      />

      {/* Barely-moving microscopic atmospheric dust motes */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Organic SVG fractalNoise film grain overlay */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.035] mix-blend-overlay"
        aria-hidden="true"
      >
        <filter id="cinema-film-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#cinema-film-grain)" />
      </svg>
    </div>
  );
}
