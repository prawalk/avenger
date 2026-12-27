/**
 * 3-pass additive lighting helpers:
 * Pass 1: Wide soft atmospheric bloom
 * Pass 2: Saturated mid halo
 * Pass 3: Razor-sharp white-hot core
 */
export function drawBloomPath(
  ctx,
  drawPathFn,
  {
    coreColor = '#fefce8',
    midColor = '#10b981',
    outerColor = '#059669',
    coreWidth = 1.4,
    midWidth = 4.2,
    outerWidth = 11.0,
    alpha = 1.0,
  } = {}
) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Pass 1: Wide outer atmospheric bloom
  ctx.globalAlpha = 0.22 * alpha;
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = outerWidth;
  ctx.beginPath();
  drawPathFn(ctx);
  ctx.stroke();

  // Pass 2: Saturated mid halo
  ctx.globalAlpha = 0.55 * alpha;
  ctx.strokeStyle = midColor;
  ctx.lineWidth = midWidth;
  ctx.beginPath();
  drawPathFn(ctx);
  ctx.stroke();

  // Pass 3: White-hot core
  ctx.globalAlpha = 0.92 * alpha;
  ctx.strokeStyle = coreColor;
  ctx.lineWidth = coreWidth;
  ctx.beginPath();
  drawPathFn(ctx);
  ctx.stroke();

  ctx.restore();
}

export function drawBloomBezierStrand(ctx, p0, p1, p2, p3, options = {}) {
  drawBloomPath(
    ctx,
    (c) => {
      c.moveTo(p0.x, p0.y);
      c.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
    },
    options
  );
}

export function drawBloomSprite(ctx, sprite, x, y, radius, alpha = 1, rotation = 0) {
  if (!sprite || alpha <= 0.005) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  if (rotation !== 0) ctx.rotate(rotation);
  ctx.drawImage(sprite, -radius, -radius, radius * 2, radius * 2);
  ctx.restore();
}
