import * as THREE from 'three';

/**
 * 2D Damped Wave Equation PDE Grid:
 * u(t+1) = (2 - d)*u(t) - (1 - d)*u(t-1) + c^2 * laplacian(u(t))
 */
export class WaveGrid2D {
  constructor(cols = 42, rows = 36, damping = 0.045, waveSpeed = 0.24) {
    this.cols = cols;
    this.rows = rows;
    this.damping = damping;
    this.c2 = waveSpeed * waveSpeed * 4.0;
    const len = cols * rows;
    this.curr = new Float32Array(len);
    this.prev = new Float32Array(len);
    this.next = new Float32Array(len);
  }

  strike(uNorm, vNorm, strength = 1.6, radiusCells = 2.6) {
    const cx = Math.max(1, Math.min(this.cols - 2, uNorm * (this.cols - 1)));
    const cy = Math.max(1, Math.min(this.rows - 2, vNorm * (this.rows - 1)));
    const r2 = radiusCells * radiusCells;
    for (let y = 1; y < this.rows - 1; y++) {
      for (let x = 1; x < this.cols - 1; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 <= r2) {
          const impulse = strength * Math.exp(-d2 / (r2 * 0.45));
          this.curr[y * this.cols + x] += impulse;
        }
      }
    }
  }

  step() {
    const { cols, rows, curr, prev, next, damping, c2 } = this;
    const a = 2.0 - damping;
    const b = 1.0 - damping;

    for (let y = 1; y < rows - 1; y++) {
      const rowOffset = y * cols;
      for (let x = 1; x < cols - 1; x++) {
        const idx = rowOffset + x;
        const lap =
          curr[idx - 1] + curr[idx + 1] + curr[idx - cols] + curr[idx + cols] - 4.0 * curr[idx];
        const val = a * curr[idx] - b * prev[idx] + c2 * lap;
        next[idx] = Math.max(-2.5, Math.min(2.5, val * 0.996));
      }
    }
    this.prev.set(curr);
    this.curr.set(next);
  }

  sample(uNorm, vNorm) {
    const x = Math.max(0, Math.min(this.cols - 1, Math.round(uNorm * (this.cols - 1))));
    const y = Math.max(0, Math.min(this.rows - 1, Math.round(vNorm * (this.rows - 1))));
    return this.curr[y * this.cols + x];
  }
}

/**
 * Exact Ray-Plane Reflection: r = d - 2(d . n)n
 */
export function reflectRay(dir, normal, out = new THREE.Vector3()) {
  const dot = dir.dot(normal);
  return out.copy(dir).addScaledVector(normal, -2 * dot).normalize();
}

/**
 * Traces multi-bounce ray trajectory against reflective vertical walls / pylons.
 */
export function traceBounceTrajectory(origin, dir, planes, maxBounces = 3, maxDist = 28) {
  const pts = [origin.clone()];
  const curPos = origin.clone();
  const curDir = dir.clone().normalize();
  const hits = [];

  for (let b = 0; b < maxBounces; b++) {
    let bestT = maxDist;
    let bestPlane = null;
    let bestHit = null;

    for (let i = 0; i < planes.length; i++) {
      const pl = planes[i];
      const denom = curDir.dot(pl.normal);
      if (denom >= -0.0001) continue; // facing away or parallel
      const t = pl.point.clone().sub(curPos).dot(pl.normal) / denom;
      if (t > 0.05 && t < bestT) {
        const hitPt = curPos.clone().addScaledVector(curDir, t);
        if (pl.boundsCheck && !pl.boundsCheck(hitPt)) continue;
        bestT = t;
        bestPlane = pl;
        bestHit = hitPt;
      }
    }

    if (!bestHit) {
      pts.push(curPos.clone().addScaledVector(curDir, maxDist * 0.5));
      break;
    }

    pts.push(bestHit);
    hits.push({ point: bestHit.clone(), plane: bestPlane });
    curPos.copy(bestHit);
    reflectRay(curDir, bestPlane.normal, curDir);
  }

  return { points: pts, hits };
}

/**
 * Smooth 3D spring-damper integrator.
 */
export function stepSpring(cur, target, vel, stiffness, damping, dt, out) {
  const dx = target.x - cur.x;
  const dy = target.y - cur.y;
  const dz = target.z - cur.z;
  vel.x = (vel.x + dx * stiffness * dt) * Math.exp(-damping * dt);
  vel.y = (vel.y + dy * stiffness * dt) * Math.exp(-damping * dt);
  vel.z = (vel.z + dz * stiffness * dt) * Math.exp(-damping * dt);
  out.set(cur.x + vel.x * dt, cur.y + vel.y * dt, cur.z + vel.z * dt);
  return out;
}

/**
 * Divergence-free 3D Curl-like vector field for organic GPU cosmic / foliage turbulence.
 */
export function curlVelocity3D(x, y, z, t, out = new THREE.Vector3()) {
  const s1 = Math.sin(y * 1.4 + t * 0.7) - Math.cos(z * 1.2 - t * 0.5);
  const s2 = Math.sin(z * 1.3 + t * 0.6) - Math.cos(x * 1.4 + t * 0.4);
  const s3 = Math.sin(x * 1.1 - t * 0.8) - Math.cos(y * 1.3 - t * 0.3);
  return out.set(s1, s2, s3);
}

/**
 * Verlet elastic cable / spiderweb chain solver with wind & pluck impulses.
 */
export class VerletChain {
  constructor(count, startVec, endVec) {
    this.count = count;
    this.pos = Array.from({ length: count }, (_, i) =>
      new THREE.Vector3().lerpVectors(startVec, endVec, i / (count - 1))
    );
    this.prev = this.pos.map((p) => p.clone());
    this.restSeg = startVec.distanceTo(endVec) / Math.max(1, count - 1);
    this.pinnedStart = true;
    this.pinnedEnd = true;
  }

  pluck(normalizedIdx, impulseVec) {
    const idx = Math.max(1, Math.min(this.count - 2, Math.round(normalizedIdx * (this.count - 1))));
    this.pos[idx].add(impulseVec);
  }

  step(dt, gravityY = -3.8, breeze = 0) {
    const damping = 0.96;
    for (let i = 0; i < this.count; i++) {
      if ((i === 0 && this.pinnedStart) || (i === this.count - 1 && this.pinnedEnd)) continue;
      const p = this.pos[i];
      const o = this.prev[i];
      const vx = (p.x - o.x) * damping;
      const vy = (p.y - o.y) * damping;
      const vz = (p.z - o.z) * damping;
      o.copy(p);
      p.x += vx + breeze * dt;
      p.y += vy + gravityY * dt * dt;
      p.z += vz;
    }

    for (let iter = 0; iter < 5; iter++) {
      for (let i = 0; i < this.count - 1; i++) {
        const a = this.pos[i];
        const b = this.pos[i + 1];
        const diff = new THREE.Vector3().subVectors(b, a);
        const d = diff.length() || 0.0001;
        const err = (d - this.restSeg) / d;
        if (i === 0 && this.pinnedStart) {
          b.addScaledVector(diff, -err);
        } else if (i + 1 === this.count - 1 && this.pinnedEnd) {
          a.addScaledVector(diff, err);
        } else {
          a.addScaledVector(diff, err * 0.5);
          b.addScaledVector(diff, -err * 0.5);
        }
      }
    }
  }
}

/**
 * Computes convex Voronoi polygon cells across [-w/2..w/2, -h/2..h/2] for 3D wall fracture.
 */
function clipPolygonHalfPlane(poly, nx, ny, c) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const da = nx * a[0] + ny * a[1] - c;
    const db = nx * b[0] + ny * b[1] - c;
    if (da <= 0) out.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
      const t = da / (da - db);
      out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
    }
  }
  return out;
}

export function voronoiFracture2D(width, height, seedCount = 24) {
  const cols = 6;
  const rows = Math.max(2, Math.round(seedCount / cols));
  const seeds = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const jx = (Math.sin(r * 13.7 + c * 7.1) * 0.5) * (width / cols) * 0.55;
      const jy = (Math.cos(r * 9.3 + c * 11.4) * 0.5) * (height / rows) * 0.55;
      seeds.push([
        -width * 0.5 + ((c + 0.5) / cols) * width + jx,
        -height * 0.5 + ((r + 0.5) / rows) * height + jy,
      ]);
    }
  }

  const hw = width * 0.5;
  const hh = height * 0.5;
  const baseRect = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];

  return seeds
    .map((s, idx) => {
      let poly = baseRect.slice();
      for (let j = 0; j < seeds.length; j++) {
        if (idx === j) continue;
        const o = seeds[j];
        const nx = o[0] - s[0];
        const ny = o[1] - s[1];
        const midX = (s[0] + o[0]) * 0.5;
        const midY = (s[1] + o[1]) * 0.5;
        const c = nx * midX + ny * midY;
        poly = clipPolygonHalfPlane(poly, nx, ny, c);
        if (poly.length < 3) break;
      }
      return { center: s, points: poly };
    })
    .filter((cell) => cell.points.length >= 3);
}

/**
 * Evaluates 3D ballistic parabola position at time t.
 */
export function solveBallisticPoint(origin, vel, gravity, windX, t, out = new THREE.Vector3()) {
  return out.set(
    origin.x + vel.x * t + 0.5 * windX * t * t,
    origin.y + vel.y * t - 0.5 * gravity * t * t,
    origin.z + vel.z * t
  );
}
