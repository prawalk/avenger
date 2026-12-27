import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export const COVER_UV_GLSL = `
vec2 getCoverUv(vec2 uv, vec2 res, vec2 imgSize) {
  if (imgSize.x <= 1.0 || imgSize.y <= 1.0 || res.x <= 1.0 || res.y <= 1.0) {
    return uv;
  }
  float rs = res.x / res.y;
  float is = imgSize.x / imgSize.y;
  vec2 scale = rs > is ? vec2(1.0, is / rs) : vec2(rs / is, 1.0);
  vec2 offset = (vec2(1.0) - scale) * 0.5;
  return uv * scale + offset;
}
`;

const DEFAULT_VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;

function createFallbackTexture() {
  const data = new Uint8Array([8, 10, 14, 255]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Reusable Three.js WebGL GLSL ShaderMaterial Stage:
 * - Accurate CSS object-cover UV math via uResolution & uImageSize
 * - Auto-pauses RAF loop when scrolled off-screen via IntersectionObserver
 * - Disposes renderer, geometries, materials, and textures cleanly on unmount
 */
export function ShaderStage({
  imageSrc,
  secondaryImageSrc = '',
  fragmentShader,
  uniforms: initialUniforms = {},
  onBeforeFrame,
  transparent = false,
  className = '',
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const onBeforeFrameRef = useRef(onBeforeFrame);
  useEffect(() => {
    onBeforeFrameRef.current = onBeforeFrame;
  }, [onBeforeFrame]);

  const extraUniformsRef = useRef(initialUniforms);
  useEffect(() => {
    extraUniformsRef.current = initialUniforms;
  }, [initialUniforms]);

  const mouseRef = useRef(new THREE.Vector2(0.5, 0.5));
  const isVisibleRef = useRef(true);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      const t = setTimeout(() => setWebglFailed(true), 0);
      return () => clearTimeout(t);
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const fallbackTex1 = createFallbackTexture();
    const fallbackTex2 = createFallbackTexture();
    const texturesToDispose = [fallbackTex1, fallbackTex2];

    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uResolution: { value: new THREE.Vector2(container.clientWidth || 640, container.clientHeight || 360) },
      uTexture: { value: fallbackTex1 },
      uTexture2: { value: fallbackTex2 },
      uImageSize: { value: new THREE.Vector2(16, 9) },
      uImageSize2: { value: new THREE.Vector2(16, 9) },
      uHasTexture: { value: 0 },
      uHasTexture2: { value: 0 },
    };

    Object.entries(extraUniformsRef.current || {}).forEach(([k, val]) => {
      if (val && typeof val === 'object' && 'value' in val) {
        uniforms[k] = { value: val.value };
      } else {
        uniforms[k] = { value: val };
      }
    });

    const loader = new THREE.TextureLoader();
    let disposed = false;

    const loadTex = (src, texUniform, sizeUniform, flagUniform) => {
      if (!src) return;
      loader.load(src, (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.needsUpdate = true;
        texturesToDispose.push(tex);
        texUniform.value = tex;
        const img = tex.image;
        if (img && img.width && img.height) {
          sizeUniform.value.set(img.width, img.height);
        }
        flagUniform.value = 1;
      });
    };

    loadTex(imageSrc, uniforms.uTexture, uniforms.uImageSize, uniforms.uHasTexture);
    loadTex(secondaryImageSrc, uniforms.uTexture2, uniforms.uImageSize2, uniforms.uHasTexture2);

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: DEFAULT_VERTEX_SHADER,
      fragmentShader,
      depthWrite: false,
      depthTest: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const updateSize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 360;
      const ndpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(ndpr);
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w * ndpr, h * ndpr);
    };

    updateSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    ro?.observe(container);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisibleRef.current = entries.some((e) => e.isIntersecting);
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      if (!isVisibleRef.current) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      const elapsed = (now - startTime) * 0.001;
      lastTime = now;

      uniforms.uTime.value = elapsed;
      uniforms.uMouse.value.copy(mouseRef.current);

      if (onBeforeFrameRef.current) {
        onBeforeFrameRef.current(uniforms, dt, elapsed);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      geometry.dispose();
      material.dispose();
      texturesToDispose.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, [imageSrc, secondaryImageSrc, fragmentShader]);

  const handlePointerMove = (e) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
    mouseRef.current.set(nx, ny);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      className={`relative w-full h-full overflow-hidden ${transparent ? 'bg-transparent' : 'bg-[#040507]'} ${className}`}
    >
      {webglFailed ? (
        <img
          src={imageSrc}
          alt=""
          className="w-full h-full object-cover object-center opacity-80"
        />
      ) : (
        <canvas ref={canvasRef} className="w-full h-full block" />
      )}
    </div>
  );
}
