import React, { Component, useEffect, useRef, useState } from 'react';

class SimErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'WEBGL INITIALIZATION FAILED' };
  }

  componentDidCatch() {
    // Handled via UI fallback state
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-full w-full flex flex-col items-center justify-center bg-[#040507] px-6 text-center font-mono-hud">
          <div className="text-[10px] tracking-[0.26em] text-rose-400 uppercase">
            3D SIMULATION OFFLINE
          </div>
          <div className="text-[11px] text-neutral-400 mt-2 max-w-md">
            {this.state.message}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function SimulationViewport({ setup, depsKey, touchActionNone }) {
  const hostRef = useRef(null);
  const setupRef = useRef(setup);
  const [webglError, setWebglError] = useState('');

  useEffect(() => {
    setupRef.current = setup;
  }, [setup]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || typeof setupRef.current !== 'function') return undefined;

    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    if (touchActionNone) {
      canvas.style.touchAction = 'none';
    }
    host.appendChild(canvas);

    let instance = null;
    let rafId = 0;
    let ro = null;
    let io = null;
    let isVisible = true;
    let isTabActive = typeof document === 'undefined' ? true : document.visibilityState !== 'hidden';
    let disposed = false;

    const onContextLost = (e) => {
      e.preventDefault();
      if (!disposed) {
        setWebglError('WEBGL CONTEXT INTERRUPTED — SCROLL OR REOPEN TO RESTORE');
      }
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    try {
      const w = host.clientWidth || 800;
      const h = host.clientHeight || 520;
      instance = setupRef.current({ canvas, width: w, height: h });
    } catch (err) {
      setTimeout(() => {
        if (!disposed) setWebglError(err?.message || 'WEBGL RENDERER UNAVAILABLE');
      }, 0);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      if (canvas.parentNode === host) host.removeChild(canvas);
      return undefined;
    }

    const handleResize = () => {
      if (disposed || !instance?.onResize) return;
      const nw = host.clientWidth || 800;
      const nh = host.clientHeight || 520;
      instance.onResize(nw, nh);
    };

    ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    ro?.observe(host);

    io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries.some((e) => e.isIntersecting);
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(host);

    const onVisibilityChange = () => {
      isTabActive = document.visibilityState !== 'hidden';
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now) => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      if (!isVisible || !isTabActive) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;
      elapsed += dt;
      if (instance?.onFrame) {
        instance.onFrame(dt, elapsed);
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      try {
        instance?.dispose?.();
      } catch {
        // ignore disposal errors on unmount
      }
      if (canvas.parentNode === host) {
        host.removeChild(canvas);
      }
    };
  }, [depsKey, touchActionNone]);

  if (webglError) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center bg-[#040507] px-6 text-center font-mono-hud">
        <div className="text-[10px] tracking-[0.26em] text-amber-400 uppercase">
          HARDWARE GRAPHICS NOTICE
        </div>
        <div className="text-[11px] text-neutral-400 mt-2 max-w-md">{webglError}</div>
      </div>
    );
  }

  return <div ref={hostRef} className="w-full h-full relative" />;
}

/**
 * Shared responsive 3D Simulation Shell:
 * - Lazy mounts WebGLRenderer strictly when scrolled within 200px
 * - Pauses RAF when scrolled off-screen or tab hidden
 * - Enforces React StrictMode-safe creation & full WebGL disposal
 * - Provides razor-minimal frosted obsidian corner telemetry HUD
 */
export function SimulationShell({
  title,
  readout,
  hint,
  controls = null,
  topRightExtra = null,
  setup = null,
  depsKey = 'default',
  touchActionNone = true,
  customStage = null,
  hideBottomHud = false,
}) {
  const outerRef = useRef(null);
  const [canMount, setCanMount] = useState(false);

  useEffect(() => {
    const el = outerRef.current;
    if (!el || canMount) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      const t = setTimeout(() => setCanMount(true), 0);
      return () => clearTimeout(t);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setCanMount(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px 0px', threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [canMount]);

  return (
    <div
      ref={outerRef}
      className="relative h-[500px] md:h-[580px] w-full border border-white/12 bg-[#040507] overflow-hidden select-none font-mono-hud"
    >
      <SimErrorBoundary>
        {customStage ? (
          customStage
        ) : canMount && setup ? (
          <SimulationViewport
            setup={setup}
            depsKey={depsKey}
            touchActionNone={touchActionNone}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[10px] tracking-[0.28em] text-neutral-500 uppercase">
            INITIALIZING 3D TELEMETRY STAGE...
          </div>
        )}
      </SimErrorBoundary>

      {/* Top-Left: Simulation Title */}
      {title && (
        <div className="pointer-events-none absolute top-3 left-3 z-20 backdrop-blur-md bg-black/55 border border-white/12 px-3 py-1.5 text-[10px] tracking-[0.22em] text-neutral-200 uppercase">
          {title}
        </div>
      )}

      {/* Top-Right: Single Live Logical Readout + Optional Extra Switcher */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
        {topRightExtra}
        {readout && (
          <div className="pointer-events-none backdrop-blur-md bg-black/55 border border-white/12 px-3 py-1.5 text-[10px] tracking-[0.2em] text-white uppercase">
            {readout}
          </div>
        )}
      </div>

      {/* Bottom HUD: Crisp Interaction Hint + 1-3 Purposeful Controls */}
      {!hideBottomHud && (
        <div className="pointer-events-none absolute bottom-3 inset-x-3 z-20 flex flex-wrap items-end justify-between gap-2">
          {hint ? (
            <div className="backdrop-blur-md bg-black/55 border border-white/12 px-3 py-1.5 text-[10px] tracking-[0.18em] text-neutral-300 uppercase">
              {hint}
            </div>
          ) : (
            <span />
          )}

          {controls && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              {controls}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
