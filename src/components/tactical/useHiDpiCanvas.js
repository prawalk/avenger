import { useEffect, useRef } from 'react';

export function useHiDpiCanvas(drawLoop, deps = []) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let dpr = Math.min(window.devicePixelRatio || 1, 3);
    let width = canvas.clientWidth || 640;
    let height = canvas.clientHeight || 340;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      width = canvas.clientWidth || 640;
      height = canvas.clientHeight || 340;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);
    window.addEventListener('resize', resize);

    let rafId = 0;
    const tick = (now) => {
      drawLoop(ctx, width, height, now, dpr);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return canvasRef;
}

export function useCachedImage(src) {
  const imgRef = useRef(null);
  useEffect(() => {
    if (!src) {
      imgRef.current = null;
      return undefined;
    }
    let cancelled = false;
    const img = new Image();
    img.src = src;
    img.onload = () => {
      if (!cancelled) imgRef.current = img;
    };
    return () => {
      cancelled = true;
    };
  }, [src]);
  return imgRef;
}

export function drawCoverImage(ctx, img, width, height, alpha = 1, offsetX = 0, offsetY = 0, zoom = 1) {
  if (!img || !img.complete || !img.naturalWidth) return false;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const scale = Math.max(width / iw, height / ih) * zoom;
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (width - dw) * 0.5 + offsetX;
  const dy = (height - dh) * 0.5 + offsetY;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
  return true;
}
