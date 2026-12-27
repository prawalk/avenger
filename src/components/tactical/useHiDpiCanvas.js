import { useEffect, useRef } from 'react';

/**
 * Attaches a ResizeObserver to a canvas element and scales its backing store cleanly
 * up to 3x devicePixelRatio (4K sharpness) while drawing callbacks receive CSS px coordinates.
 */
export function useHiDpiCanvas(drawLoop, deps = []) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.clientWidth || 500;
    let height = canvas.clientHeight || 260;
    let dpr = Math.min(window.devicePixelRatio || 1, 3);

    const resize = () => {
      if (!canvas) return;
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      width = canvas.clientWidth || 500;
      height = canvas.clientHeight || 260;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let animId = 0;
    let running = true;

    const frame = (now) => {
      if (!running) return;
      drawLoop(ctx, width, height, now, dpr);
      animId = requestAnimationFrame(frame);
    };

    animId = requestAnimationFrame(frame);
    return () => {
      running = false;
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return canvasRef;
}

