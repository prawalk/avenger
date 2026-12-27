const spriteCache = new Map();

function hexToRgb(hex) {
  const clean = (hex || '#ffffff').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16) || 0xffffff;
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/**
 * Offscreen cached Gaussian radial glow sprite (eliminates harsh arc dots)
 */
export function getGlowSprite(colorHex = '#38bdf8', size = 128) {
  const key = `glow:${colorHex}:${size}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const { r, g, b } = hexToRgb(colorHex);
  const c = size * 0.5;

  const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.18, `rgba(${r}, ${g}, ${b}, 0.85)`);
  grad.addColorStop(0.48, `rgba(${r}, ${g}, ${b}, 0.28)`);
  grad.addColorStop(0.8, `rgba(${r}, ${g}, ${b}, 0.05)`);
  grad.addColorStop(1.0, `rgba(${r}, ${g}, ${b}, 0.0)`);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  spriteCache.set(key, canvas);
  return canvas;
}

/**
 * Offscreen cached multi-lobe volumetric smoke/mist puff sprite
 */
export function getSmokeSprite(colorHex = '#9333ea', size = 128) {
  const key = `smoke:${colorHex}:${size}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const { r, g, b } = hexToRgb(colorHex);
  const c = size * 0.5;

  const puffs = [
    [0, 0, 0.44, 0.26],
    [-0.14, -0.09, 0.3, 0.18],
    [0.15, -0.06, 0.28, 0.18],
    [-0.08, 0.14, 0.27, 0.16],
    [0.12, 0.13, 0.26, 0.16],
  ];

  puffs.forEach(([ox, oy, rad, alpha]) => {
    const px = c + ox * size;
    const py = c + oy * size;
    const pr = rad * size;
    const grad = ctx.createRadialGradient(px, py, 0, px, py, pr);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
    grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${alpha * 0.45})`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  });

  spriteCache.set(key, canvas);
  return canvas;
}

/**
 * Offscreen cached velocity-stretched incandescent spark streak
 */
export function getSparkSprite(colorHex = '#f59e0b', size = 64) {
  const key = `spark:${colorHex}:${size}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const { r, g, b } = hexToRgb(colorHex);
  const c = size * 0.5;

  ctx.save();
  ctx.translate(c, c);
  ctx.scale(1, 0.24);
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, c);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, 0.9)`);
  grad.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, 0.2)`);
  grad.addColorStop(1.0, `rgba(${r}, ${g}, ${b}, 0.0)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, c, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  spriteCache.set(key, canvas);
  return canvas;
}

/**
 * Offscreen cached optical anamorphic streak flare
 */
export function getFlareSprite(colorHex = '#38bdf8', width = 256, height = 64) {
  const key = `flare:${colorHex}:${width}x${height}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const { r, g, b } = hexToRgb(colorHex);

  const hGrad = ctx.createLinearGradient(0, 0, width, 0);
  hGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
  hGrad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, 0.45)`);
  hGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)');
  hGrad.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, 0.45)`);
  hGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

  ctx.save();
  ctx.translate(width * 0.5, height * 0.5);
  ctx.scale(1, 0.16);
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.arc(0, 0, width * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  spriteCache.set(key, canvas);
  return canvas;
}
