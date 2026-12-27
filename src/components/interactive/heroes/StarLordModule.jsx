import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INTERACTIVE_ASSETS } from '../../../data/interactiveAssets';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { COVER_UV_GLSL, ShaderStage } from '../vfx/ShaderStage';
import { drawBloomSprite } from '../vfx/bloomPass';
import { getGlowSprite } from '../vfx/sprites';

const TRACKS = [
  { id: 0, title: 'HOOKED ON A SYNTH', bpm: 118, notes: [220, 261.63, 293.66, 329.63, 293.66, 261.63, 246.94, 196] },
  { id: 1, title: 'MILANO OVERDRIVE', bpm: 126, notes: [196, 196, 293.66, 261.63, 246.94, 220, 246.94, 293.66] },
  { id: 2, title: 'COME & GET YOUR BASS', bpm: 108, notes: [164.81, 220, 246.94, 293.66, 329.63, 293.66, 246.94, 220] },
];

const STARLORD_SHADER = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform sampler2D uTexture;
uniform vec2 uImageSize;
uniform float uHasTexture;
uniform float uTime;
uniform float uBeat;

${COVER_UV_GLSL}

void main() {
  vec2 uv = getCoverUv(vUv, uResolution, uImageSize);
  vec3 col = uHasTexture > 0.5 ? texture2D(uTexture, uv).rgb : vec3(0.06, 0.04, 0.08);

  // Milano cabin magenta & warm amber reactive lighting
  float d = length((vUv - vec2(0.5, 0.5)) * vec2(1.15, 1.0));
  col *= 0.48 + uBeat * 0.16;
  col += vec3(0.82, 0.24, 0.92) * exp(-d * 3.0) * (0.14 + uBeat * 0.36);
  col += vec3(0.96, 0.58, 0.18) * exp(-length(vUv - vec2(0.5, 0.18)) * 4.5) * uBeat * 0.25;

  float vig = smoothstep(0.98, 0.22, d);
  col *= mix(0.28, 1.0, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

function drawTapeReel(ctx, x, y, tapeRadius, angle, labelColor) {
  ctx.save();
  ctx.translate(x, y);

  // Dark magnetic tape spool whose radius grows/shrinks with tape position
  const spoolGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, tapeRadius);
  spoolGrad.addColorStop(0.0, '#18100c');
  spoolGrad.addColorStop(0.7, '#291911');
  spoolGrad.addColorStop(1.0, '#090605');
  ctx.fillStyle = spoolGrad;
  ctx.beginPath();
  ctx.arc(0, 0, tapeRadius, 0, Math.PI * 2);
  ctx.fill();

  // Subtle concentric tape wind grooves
  ctx.strokeStyle = 'rgba(180, 120, 75, 0.14)';
  ctx.lineWidth = 0.8;
  for (let r = 16; r < tapeRadius; r += 4) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Spinning white/amber 6-tooth cassette hub
  ctx.rotate(angle);
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = labelColor;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillRect(6.5, -1.3, 4.5, 2.6);
    ctx.restore();
  }

  ctx.restore();
}

function drawVuMeter(ctx, x, y, w, h, level, label) {
  ctx.save();
  // Recessed dark meter bezel
  ctx.fillStyle = '#0b0c10';
  ctx.fillRect(x, y, w, h);

  // Warm backlit incandescent amber face
  const glowGrad = ctx.createRadialGradient(x + w * 0.5, y + h * 0.85, 4, x + w * 0.5, y + h * 0.55, w * 0.72);
  glowGrad.addColorStop(0.0, 'rgba(253, 224, 71, 0.88)');
  glowGrad.addColorStop(0.55, 'rgba(217, 119, 6, 0.62)');
  glowGrad.addColorStop(1.0, 'rgba(69, 26, 3, 0.92)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

  const px = x + w * 0.5;
  const py = y + h * 0.94;
  const arcR = h * 0.68;

  // Printed analog dB ticks
  for (let i = 0; i <= 10; i++) {
    const frac = i / 10;
    const ang = -Math.PI * 0.82 + frac * Math.PI * 0.64;
    const isRed = i >= 8;
    ctx.strokeStyle = isRed ? '#b91c1c' : '#291506';
    ctx.lineWidth = i % 2 === 0 ? 1.6 : 0.9;
    ctx.beginPath();
    ctx.moveTo(px + Math.cos(ang) * (arcR - 5), py + Math.sin(ang) * (arcR - 5));
    ctx.lineTo(px + Math.cos(ang) * (arcR + 2), py + Math.sin(ang) * (arcR + 2));
    ctx.stroke();
  }

  ctx.fillStyle = '#291506';
  ctx.font = 'bold 8px monospace';
  ctx.fillText(label, x + 7, y + 12);

  // Spring-damped needle
  const needleAng = -Math.PI * 0.82 + Math.min(1, Math.max(0, level)) * Math.PI * 0.64;
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(px + 1, py + 2);
  ctx.lineTo(px + 1 + Math.cos(needleAng) * arcR, py + 2 + Math.sin(needleAng) * arcR);
  ctx.stroke();

  ctx.strokeStyle = '#180c04';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + Math.cos(needleAng) * arcR, py + Math.sin(needleAng) * arcR);
  ctx.stroke();

  // Diagonal glass reflection highlight
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 2);
  ctx.lineTo(x + w * 0.6, y + 2);
  ctx.lineTo(x + w * 0.2, y + h - 2);
  ctx.lineTo(x + 2, y + h - 2);
  ctx.closePath();
  ctx.fill();

  // Top recessed shadow lip
  ctx.strokeStyle = 'rgba(0,0,0,0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.restore();
}

export function StarLordModule() {
  const [playing, setPlaying] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const [tapePct, setTapePct] = useState(28);

  const audioStateRef = useRef({
    ctx: null,
    analyser: null,
    bins: new Uint8Array(32),
    timer: null,
    step: 0,
    beat: 0,
    vuL: 0.08,
    vuR: 0.08,
    tapePos: 0.28,
    reelAngle: 0,
    shuttleDir: 0,
  });

  const stopSynth = useCallback(() => {
    const a = audioStateRef.current;
    if (a.timer) {
      clearInterval(a.timer);
      a.timer = null;
    }
  }, []);

  const startSynth = useCallback((idx) => {
    stopSynth();
    if (soundEngine.isMuted || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const a = audioStateRef.current;
    if (!a.ctx) {
      a.ctx = new AudioCtx();
      a.analyser = a.ctx.createAnalyser();
      a.analyser.fftSize = 64;
      a.analyser.smoothingTimeConstant = 0.72;
      a.analyser.connect(a.ctx.destination);
      a.bins = new Uint8Array(a.analyser.frequencyBinCount);
    }
    if (a.ctx.state === 'suspended') {
      a.ctx.resume().catch(() => {});
    }

    const track = TRACKS[idx] || TRACKS[0];
    const stepMs = Math.round((60 / track.bpm / 2) * 1000);

    const triggerNote = () => {
      const ctx = a.ctx;
      if (!ctx || soundEngine.isMuted) return;
      const now = ctx.currentTime;
      const freq = track.notes[a.step % track.notes.length];
      a.step += 1;

      // Retro sawtooth bass + warm square lead routed into live AnalyserNode
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = a.step % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq * (a.step % 4 === 0 ? 0.5 : 1), now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(980, now);
      filter.frequency.exponentialRampToValueAtTime(280, now + 0.22);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      osc.connect(filter).connect(gain).connect(a.analyser);
      osc.start(now);
      osc.stop(now + 0.26);
    };

    triggerNote();
    a.timer = setInterval(triggerNote, stepMs);
  }, [stopSynth]);

  useEffect(() => {
    if (playing) startSynth(trackIdx);
    else stopSynth();
    return () => stopSynth();
  }, [playing, trackIdx, startSynth, stopSynth]);

  useEffect(() => {
    const refObj = audioStateRef;
    return () => {
      const a = refObj.current;
      if (a.timer) clearInterval(a.timer);
      if (a.ctx) {
        a.ctx.close().catch(() => {});
        a.ctx = null;
      }
    };
  }, []);

  const initialUniforms = useMemo(() => ({ uBeat: { value: 0 } }), []);

  const onBeforeFrame = useCallback((uniforms) => {
    uniforms.uBeat.value = audioStateRef.current.beat;
  }, []);

  const deckCanvasRef = useHiDpiCanvas((ctx, w, h, now) => {
    const a = audioStateRef.current;
    ctx.clearRect(0, 0, w, h);

    let levelL = 0.04;
    let levelR = 0.04;
    if (playing && a.analyser && !soundEngine.isMuted) {
      a.analyser.getByteFrequencyData(a.bins);
      const low = (a.bins[1] + a.bins[2] + a.bins[3]) / (3 * 255);
      const mid = (a.bins[5] + a.bins[7] + a.bins[9]) / (3 * 255);
      levelL = Math.min(1, low * 1.45);
      levelR = Math.min(1, mid * 1.55 + low * 0.35);
      a.beat = Math.min(1, (levelL + levelR) * 0.65);
    } else if (playing) {
      levelL = 0.25 + Math.abs(Math.sin(now * 0.008)) * 0.52;
      levelR = 0.2 + Math.abs(Math.cos(now * 0.006)) * 0.48;
      a.beat = levelL * 0.6;
    } else {
      a.beat *= 0.9;
    }

    a.vuL += (levelL - a.vuL) * 0.22;
    a.vuR += (levelR - a.vuR) * 0.22;

    if (playing) {
      a.reelAngle += 0.055;
      a.tapePos = Math.min(0.95, a.tapePos + 0.00022);
    } else if (a.shuttleDir !== 0) {
      a.reelAngle += 0.22 * a.shuttleDir;
      a.tapePos = Math.max(0.05, Math.min(0.95, a.tapePos + a.shuttleDir * 0.003));
    }

    // Sync percentage label sparsely
    const pct = Math.round(a.tapePos * 100);
    setTapePct((prev) => (Math.abs(prev - pct) >= 1 ? pct : prev));

    // Recessed Cassette Window
    const winX = 12;
    const winY = 10;
    const winW = w - 24;
    const winH = h * 0.54;

    ctx.save();
    ctx.fillStyle = '#07090d';
    ctx.fillRect(winX, winY, winW, winH);

    // Subtle interior amber glow from cassette lamp
    drawBloomSprite(ctx, getGlowSprite('#f59e0b', 96), winX + winW * 0.5, winY + winH * 0.5, winW * 0.42, 0.12 + a.beat * 0.18);

    // Supply reel (left) shrinks as tape transfers to take-up reel (right)
    const leftR = 16 + (1 - a.tapePos) * 20;
    const rightR = 16 + a.tapePos * 20;
    const ry = winY + winH * 0.52;
    const lx = winX + winW * 0.27;
    const rx = winX + winW * 0.73;

    ctx.beginPath();
    ctx.rect(winX + 2, winY + 2, winW - 4, winH - 4);
    ctx.clip();

    drawTapeReel(ctx, lx, ry, leftR, a.reelAngle, '#f59e0b');
    drawTapeReel(ctx, rx, ry, rightR, a.reelAngle * 1.08, '#38bdf8');

    // Diagonal cassette glass reflection glare
    const glassGrad = ctx.createLinearGradient(winX, winY, winX + winW, winY + winH);
    glassGrad.addColorStop(0, 'rgba(255,255,255,0.14)');
    glassGrad.addColorStop(0.35, 'rgba(255,255,255,0.03)');
    glassGrad.addColorStop(0.65, 'rgba(255,255,255,0)');
    glassGrad.addColorStop(1, 'rgba(255,255,255,0.07)');
    ctx.fillStyle = glassGrad;
    ctx.fillRect(winX, winY, winW, winH);

    ctx.strokeStyle = 'rgba(0,0,0,0.9)';
    ctx.lineWidth = 3;
    ctx.strokeRect(winX + 1, winY + 1, winW - 2, winH - 2);
    ctx.restore();

    // Dual backlit analog VU Meters below cassette window
    const meterY = winY + winH + 10;
    const meterH = h - meterY - 8;
    const meterW = (winW - 10) * 0.5;
    drawVuMeter(ctx, winX, meterY, meterW, meterH, a.vuL, 'VU · L');
    drawVuMeter(ctx, winX + meterW + 10, meterY, meterW, meterH, a.vuR, 'VU · R');
  }, [playing]);

  const currentTrack = TRACKS[trackIdx] || TRACKS[0];
  const baseBtnClass =
    'py-2.5 border text-[9px] font-bold tracking-[0.18em] cursor-pointer transition-transform active:translate-y-[2px] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_3px_6px_rgba(0,0,0,0.85)] active:shadow-[inset_0_3px_8px_rgba(0,0,0,0.95)] border-white/20 bg-gradient-to-b from-slate-700 to-slate-900 text-neutral-100 hover:border-white/45';

  return (
    <div className="space-y-3 font-mono-hud">
      <div className="relative aspect-[16/9] w-full border border-white/10 bg-black overflow-hidden">
        <ShaderStage
          imageSrc={INTERACTIVE_ASSETS['starlord-milano']}
          fragmentShader={STARLORD_SHADER}
          uniforms={initialUniforms}
          onBeforeFrame={onBeforeFrame}
        />

        {/* Photoreal Brushed-Aluminum & Anodized Cobalt TPS-L2 Walkman Unit */}
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div
            className="w-full max-w-md border border-white/25 shadow-[0_24px_70px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.3)] p-4 backdrop-blur-md"
            style={{
              background:
                'linear-gradient(155deg, rgba(30,58,138,0.88) 0%, rgba(15,23,42,0.94) 55%, rgba(9,13,22,0.96) 100%)',
            }}
          >
            {/* Anodized brushed aluminum top faceplate */}
            <div
              className="flex items-center justify-between px-3 py-2 mb-3 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_6px_rgba(0,0,0,0.65)]"
              style={{
                background:
                  'linear-gradient(90deg, #64748b 0%, #cbd5e1 28%, #94a3b8 62%, #475569 100%)',
              }}
            >
              <div>
                <div className="text-[8px] font-bold tracking-[0.26em] text-slate-900">
                  AWESOME MIX VOL. 1 · TPS-L2
                </div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-slate-950">
                  {currentTrack.title}
                </div>
              </div>
              <div className="text-right text-[9px] font-bold tracking-[0.16em] text-slate-900">
                TAPE {tapePct}%
              </div>
            </div>

            {/* Recessed glass cassette window + analog VU meters */}
            <div className="w-full h-36 sm:h-40 mb-3 border border-black/80 bg-[#050608] shadow-[inset_0_3px_10px_rgba(0,0,0,0.95)]">
              <canvas ref={deckCanvasRef} className="w-full h-full block" />
            </div>

            {/* Tactile recessed mechanical transport keys */}
            <div className="grid grid-cols-5 gap-1.5">
              <button
                type="button"
                onPointerDown={() => {
                  soundEngine.playClang(1.8);
                  setPlaying((p) => !p);
                }}
                className={`py-2.5 border text-[9px] font-bold tracking-[0.18em] cursor-pointer transition-transform active:translate-y-[2px] ${
                  playing
                    ? 'text-amber-300 border-amber-400/70 bg-slate-900 translate-y-[2px] shadow-[inset_0_3px_8px_rgba(0,0,0,0.95)]'
                    : 'shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_3px_6px_rgba(0,0,0,0.85)] border-white/20 bg-gradient-to-b from-slate-700 to-slate-900 text-neutral-100 hover:border-white/45'
                }`}
              >
                {playing ? 'STOP' : 'PLAY'}
              </button>

              <button
                type="button"
                onPointerDown={() => {
                  soundEngine.playClang(2.1);
                  audioStateRef.current.shuttleDir = -1;
                }}
                onPointerUp={() => {
                  audioStateRef.current.shuttleDir = 0;
                }}
                onPointerLeave={() => {
                  audioStateRef.current.shuttleDir = 0;
                }}
                className={baseBtnClass}
              >
                REW
              </button>

              <button
                type="button"
                onPointerDown={() => {
                  soundEngine.playClang(2.1);
                  audioStateRef.current.shuttleDir = 1;
                }}
                onPointerUp={() => {
                  audioStateRef.current.shuttleDir = 0;
                }}
                onPointerLeave={() => {
                  audioStateRef.current.shuttleDir = 0;
                }}
                className={baseBtnClass}
              >
                FF
              </button>

              <button
                type="button"
                onPointerDown={() => {
                  soundEngine.playClang(1.9);
                  setTrackIdx((i) => (i - 1 + TRACKS.length) % TRACKS.length);
                }}
                className={baseBtnClass}
              >
                TRK -
              </button>

              <button
                type="button"
                onPointerDown={() => {
                  soundEngine.playClang(1.9);
                  setTrackIdx((i) => (i + 1) % TRACKS.length);
                }}
                className={baseBtnClass}
              >
                TRK +
              </button>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute top-3 left-3 backdrop-blur-md bg-black/55 border border-white/10 px-3 py-1.5 text-[10px] tracking-[0.2em] text-neutral-300">
          TPS-L2 CASSETTE DECK · LIVE WEB AUDIO SYNTH &amp; VU METERS
        </div>
      </div>
    </div>
  );
}
