import { useCallback, useEffect, useRef } from 'react';
import { soundEngine } from '../../../utils/soundEngine';

/**
 * Subtle Web Audio foley helpers for interactive hero modules.
 * Strictly respects soundEngine.isMuted and cleans up continuous audio on unmount.
 */
export function useInteractiveAudio() {
  const ctxRef = useRef(null);
  const humNodesRef = useRef(null);

  const ensureCtx = useCallback(() => {
    if (soundEngine.isMuted || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const playHarmonicChord = useCallback(
    (freqs = [220, 329.63, 440, 554.37], duration = 0.65) => {
      const ctx = ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.03);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.045, now + 0.04 + i * 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.03);
        osc.stop(now + duration + 0.04);
      });
    },
    [ensureCtx]
  );

  const playDeepImpact = useCallback(
    (pitch = 68) => {
      const ctx = ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch * 1.8, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.42, now + 0.36);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    },
    [ensureCtx]
  );

  const setContinuousHum = useCallback(
    (active, baseFreq = 64) => {
      if (!active || soundEngine.isMuted) {
        if (humNodesRef.current) {
          const { osc, gain, ctx } = humNodesRef.current;
          try {
            gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06);
            osc.stop(ctx.currentTime + 0.18);
          } catch {
            // ignore
          }
          humNodesRef.current = null;
        }
        return;
      }
      if (humNodesRef.current) return;
      const ctx = ensureCtx();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(160, ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.25);

      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start();
      humNodesRef.current = { osc, gain, ctx };
    },
    [ensureCtx]
  );

  useEffect(() => {
    const ctxObj = ctxRef;
    const humObj = humNodesRef;
    return () => {
      if (humObj.current) {
        try {
          humObj.current.osc.stop();
        } catch {
          // ignore
        }
        humObj.current = null;
      }
      if (ctxObj.current) {
        ctxObj.current.close().catch(() => {});
        ctxObj.current = null;
      }
    };
  }, []);

  return { playHarmonicChord, playDeepImpact, setContinuousHum };
}
