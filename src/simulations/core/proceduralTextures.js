import * as THREE from 'three';

function makeCanvas(size) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return { canvas: c, ctx: c.getContext('2d') };
}

/**
 * Generates radial & anisotropic brushed steel map, roughnessMap, and bumpMap.
 */
export function createBrushedSteelTextures(size = 512, tintHex = '#64748b') {
  const { canvas: cMap, ctx: ctxM } = makeCanvas(size);
  const { canvas: cRough, ctx: ctxR } = makeCanvas(size);
  const { canvas: cBump, ctx: ctxB } = makeCanvas(size);

  const cx = size * 0.5;
  const cy = size * 0.5;

  ctxM.fillStyle = tintHex;
  ctxM.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#484848';
  ctxR.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  // Concentric lathe micro-grooves + subtle specular anisotropy streaks
  for (let i = 0; i < 420; i++) {
    const r = ((i + 0.5) / 420) * (size * 0.54);
    const v = 90 + ((i * 37) % 110);
    ctxM.strokeStyle = `rgba(${v + 40},${v + 46},${v + 55},0.16)`;
    ctxM.lineWidth = 0.85;
    ctxM.beginPath();
    ctxM.arc(cx, cy, r, 0, Math.PI * 2);
    ctxM.stroke();

    const rv = 40 + ((i * 53) % 75);
    ctxR.strokeStyle = `rgb(${rv},${rv},${rv})`;
    ctxR.lineWidth = 1;
    ctxR.beginPath();
    ctxR.arc(cx, cy, r, 0, Math.PI * 2);
    ctxR.stroke();

    const bv = 100 + ((i * 29) % 56);
    ctxB.strokeStyle = `rgb(${bv},${bv},${bv})`;
    ctxB.lineWidth = 0.9;
    ctxB.beginPath();
    ctxB.arc(cx, cy, r, 0, Math.PI * 2);
    ctxB.stroke();
  }

  // Deterministic micro-scratches for realistic patina
  [ctxM, ctxB].forEach((c) => {
    c.strokeStyle = 'rgba(255,255,255,0.08)';
    c.lineWidth = 0.6;
    for (let k = 0; k < 65; k++) {
      const x = ((k * 97) % size);
      const y = ((k * 173) % size);
      const len = 18 + (k % 34);
      const ang = (k % 12) * 0.27;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      c.stroke();
    }
  });

  const map = new THREE.CanvasTexture(cMap);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  const bumpMap = new THREE.CanvasTexture(cBump);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, roughnessMap, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.needsUpdate = true;
  });

  return { map, roughnessMap, bumpMap };
}

/**
 * Generates hexagonal Vibranium alloy weave bump + roughness maps.
 */
export function createHexVibraniumTextures(size = 512) {
  const { canvas: cBump, ctx: ctxB } = makeCanvas(size);
  const { canvas: cRough, ctx: ctxR } = makeCanvas(size);

  ctxB.fillStyle = '#4a4a4a';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#5a5a5a';
  ctxR.fillRect(0, 0, size, size);

  const r = 16;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);

  for (let row = -1; row < size / (dy * 0.5) + 2; row++) {
    for (let col = -1; col < size / dx + 2; col++) {
      const cx = col * dx;
      const cy = row * (dy * 0.5) + (col % 2 ? dy * 0.25 : 0);
      [ctxB, ctxR].forEach((c, idx) => {
        c.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const px = cx + Math.cos(a) * (r - 2);
          const py = cy + Math.sin(a) * (r - 2);
          if (k === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
        c.closePath();
        c.fillStyle = idx === 0 ? '#a8a8a8' : '#2c2c2c';
        c.fill();
        c.strokeStyle = idx === 0 ? '#1c1c1c' : '#8e8e8e';
        c.lineWidth = 2.0;
        c.stroke();
      });
    }
  }

  const bumpMap = new THREE.CanvasTexture(cBump);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  [bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    t.needsUpdate = true;
  });
  return { bumpMap, roughnessMap };
}

/**
 * Generates dark fractured wet basalt / concrete bump + roughness maps.
 */
export function createBasaltTextures(size = 512) {
  const { canvas: cBump, ctx: ctxB } = makeCanvas(size);
  const { canvas: cRough, ctx: ctxR } = makeCanvas(size);

  ctxB.fillStyle = '#707070';
  ctxB.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#484848';
  ctxR.fillRect(0, 0, size, size);

  // Speckled mineral aggregate & hairline cracks
  for (let i = 0; i < 2400; i++) {
    const x = (i * 193) % size;
    const y = (i * 317) % size;
    const s = 1 + (i % 4);
    const v = 50 + ((i * 41) % 130);
    ctxB.fillStyle = `rgb(${v},${v},${v})`;
    ctxB.fillRect(x, y, s, s);
    if (i % 5 === 0) {
      const p = 24 + ((i * 19) % 58);
      ctxR.fillStyle = `rgb(${p},${p},${p})`;
      ctxR.fillRect(x, y, s * 2, s * 2);
    }
  }

  ctxB.strokeStyle = '#181818';
  ctxB.lineWidth = 1.6;
  for (let k = 0; k < 22; k++) {
    let x = (k * 89) % size;
    let y = (k * 137) % size;
    ctxB.beginPath();
    ctxB.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (((k + s) * 47) % 60) - 30;
      y += (((k * 2 + s) * 31) % 50) - 20;
      ctxB.lineTo(x, y);
    }
    ctxB.stroke();
  }

  const bumpMap = new THREE.CanvasTexture(cBump);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  [bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.needsUpdate = true;
  });
  return { bumpMap, roughnessMap };
}

/**
 * Generates crisp stencil decal CanvasTexture for 3D slabs, crates, and targets.
 */
export function createStencilTexture(lines = ['STARK LAB', 'SECTOR 01'], accentHex = '#dc2626') {
  const { canvas, ctx } = makeCanvas(512);
  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle brushed metal backing
  for (let y = 0; y < 512; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, y, 512, 1);
  }

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 472);

  ctx.fillStyle = accentHex;
  ctx.fillRect(20, 20, 472, 46);
  ctx.fillStyle = '#050507';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('CLASSIFIED ARCHIVE SPEC', 38, 52);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText(lines[0] || '', 42, 238);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '24px monospace';
  ctx.fillText(lines[1] || '', 42, 296);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft Gaussian radial glow sprite texture for Three.js Points / Sprite layers.
 */
export function createSoftGlowTexture(colorHex = '#ffffff', size = 128) {
  const { canvas, ctx } = makeCanvas(size);
  const c = new THREE.Color(colorHex);
  const r = Math.round(c.r * 255);
  const g = Math.round(c.g * 255);
  const b = Math.round(c.b * 255);
  const half = size * 0.5;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  grad.addColorStop(0.22, `rgba(${r},${g},${b},0.88)`);
  grad.addColorStop(0.55, `rgba(${r},${g},${b},0.28)`);
  grad.addColorStop(1.0, `rgba(${r},${g},${b},0.0)`);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Multi-lobe billowing smoke puff texture for 3D explosion / vent sprites.
 */
export function createSmokeSpriteTexture(colorHex = '#94a3b8', size = 128) {
  const { canvas, ctx } = makeCanvas(size);
  const c = new THREE.Color(colorHex);
  const r = Math.round(c.r * 255);
  const g = Math.round(c.g * 255);
  const b = Math.round(c.b * 255);
  const half = size * 0.5;

  [
    [0, 0, 0.44, 0.32],
    [-0.14, -0.1, 0.3, 0.22],
    [0.14, -0.06, 0.28, 0.22],
    [0.06, 0.14, 0.28, 0.2],
  ].forEach(([ox, oy, rad, alpha]) => {
    const px = half + ox * size;
    const py = half + oy * size;
    const grad = ctx.createRadialGradient(px, py, 0, px, py, rad * size);
    grad.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, rad * size, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
