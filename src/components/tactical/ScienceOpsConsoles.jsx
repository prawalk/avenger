import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../../utils/soundEngine';

// 12. CAPTAIN AMERICA (STEVE ROGERS): VIBRANIUM BALLISTIC DEFLECTION SIMULATOR
export function CaptainAmericaDeflectionConsole() {
  const [shieldAngle, setShieldAngle] = useState(32);
  const [bounces, setBounces] = useState(3);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = canvas.clientWidth || 440);
    const h = (canvas.height = canvas.clientHeight || 200);
    ctx.clearRect(0, 0, w, h);

    // Background grid
    ctx.strokeStyle = 'rgba(37, 99, 235, 0.16)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Shield plane in center-right
    const sx = w * 0.42;
    const sy = h * 0.56;
    const rad = (shieldAngle * Math.PI) / 180;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx - Math.cos(rad) * 32, sy - Math.sin(rad) * 32);
    ctx.lineTo(sx + Math.cos(rad) * 32, sy + Math.sin(rad) * 32);
    ctx.stroke();

    // Incoming ballistic vector
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, h * 0.25);
    ctx.lineTo(sx, sy);
    ctx.stroke();

    // Computed multi-bounce ricochet trajectory
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    let px = sx;
    let py = sy;
    let vx = Math.cos(rad * 2 - 0.55) * 95;
    let vy = -Math.abs(Math.sin(rad * 2 - 0.55) * 85) - 25;
    for (let b = 0; b < bounces; b++) {
      px = Math.min(w - 18, Math.max(20, px + vx));
      py = py + vy;
      if (py < 18) {
        py = 18;
        vy = Math.abs(vy);
      } else if (py > h - 18) {
        py = h - 18;
        vy = -Math.abs(vy);
      }
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }, [shieldAngle, bounces]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#05080f] p-4">
        <div className="flex justify-between text-[10px] text-sky-300 mb-2">
          <span>BALLISTIC RICCOCHET BOARD</span>
          <span>KINETIC ABSORPTION: 100%</span>
        </div>
        <canvas ref={canvasRef} className="w-full h-52 rounded-lg border border-slate-800 bg-black" />
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#07090e] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">SHIELD DEFLECTION ANGLE</span>
              <span className="text-sky-300 font-bold">{shieldAngle}°</span>
            </div>
            <input
              type="range"
              min="5"
              max="75"
              value={shieldAngle}
              onChange={(e) => setShieldAngle(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">COMPUTED RICOCHET BOUNCES</span>
              <span className="text-white font-bold">{bounces} TARGETS</span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              value={bounces}
              onChange={(e) => setBounces(Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
          </div>

          <div className="p-3 rounded-lg bg-black/50 border border-slate-800 text-[11px] flex justify-between">
            <span className="text-slate-400">RETURN VECTOR VELOCITY:</span>
            <span className="text-emerald-300 font-bold">{(94 + shieldAngle * 0.25).toFixed(1)} MPH</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// 13. HAWKEYE: STARK QUIVER & TRICK ARROW BALLISTICS COMPUTER
const ARROW_HEADS = [
  { id: 'emp', label: 'EMP', note: 'Disables Ultron sentries & armored telemetry within 8m radius.' },
  { id: 'explosive', label: 'EXPLOSIVE', note: 'Shaped thermite warhead breaches Chitauri armor plating.' },
  { id: 'grapple', label: 'GRAPPLE', note: 'Micro-winch high-tensile extraction line rated to 1,200 lbs.' },
  { id: 'pym', label: 'PYM-PARTICLE', note: 'Compresses or enlarges struck mass instantaneously on contact.' },
  { id: 'sonic', label: 'SONIC', note: 'Targeted ultrasonic pulse neutralizes neural hypnosis arrays.' },
];

export function HawkeyeBallisticsConsole() {
  const [headId, setHeadId] = useState('emp');
  const [distanceM, setDistanceM] = useState(140);
  const [windMph, setWindMph] = useState(8);

  const head = ARROW_HEADS.find((h) => h.id === headId) || ARROW_HEADS[0];
  const elevationDeg = (distanceM * 0.065 + 2.5).toFixed(1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#05080f] p-4 space-y-3">
        <div className="flex justify-between text-[10px] text-purple-300">
          <span>PARABOLIC BALLISTICS PREVIEW</span>
          <span>ELEVATION +{elevationDeg}° // WINDAGE {windMph} MPH</span>
        </div>

        <svg viewBox="0 0 360 140" className="w-full h-44 rounded-lg border border-slate-800 bg-black/80">
          <line x1="20" y1="120" x2="340" y2="120" stroke="#334155" strokeWidth="1" />
          <path
            d={`M 30,115 Q 185,${Math.max(15, 115 - distanceM * 0.36)} ${30 + Math.min(300, distanceM * 1.15)},115`}
            fill="none"
            stroke="#a855f7"
            strokeWidth="2.2"
            strokeDasharray="5 3"
          />
          <circle cx={30 + Math.min(300, distanceM * 1.15)} cy="115" r="5" fill="#f43f5e" />
        </svg>

        <div className="grid grid-cols-5 gap-1.5">
          {ARROW_HEADS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setHeadId(a.id);
              }}
              className={`py-2 px-1 rounded-lg border text-[9px] font-bold cursor-pointer ${
                headId === a.id
                  ? 'border-purple-400 bg-purple-500/20 text-white'
                  : 'border-slate-800 bg-slate-950 text-slate-400'
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#07090e] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">TARGET RANGEFINDER</span>
              <span className="text-purple-300 font-bold">{distanceM} METERS</span>
            </div>
            <input
              type="range"
              min="30"
              max="260"
              value={distanceM}
              onChange={(e) => setDistanceM(Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">CROSSWIND CORRECTION</span>
              <span className="text-white font-bold">{windMph} MPH</span>
            </div>
            <input
              type="range"
              min="0"
              max="35"
              value={windMph}
              onChange={(e) => setWindMph(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          <div className="p-3 rounded-lg bg-black/50 border border-slate-800 text-xs text-slate-300">
            <div className="text-[9px] text-purple-300 mb-1">ARMED PAYLOAD // {head.label}</div>
            {head.note}
          </div>
        </div>
      </div>
    </div>
  );
}

// 14. HULK: BANNER GAMMA BIO-PULSE & NEURAL DAMPENER
export function HulkGammaBioConsole() {
  const [bpm, setBpm] = useState(74);
  const [stabilizer, setStabilizer] = useState(true);
  const canvasRef = useRef(null);

  const isTransformed = bpm >= 200;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let offset = 0;

    const render = () => {
      const w = (canvas.width = canvas.clientWidth || 440);
      const h = (canvas.height = canvas.clientHeight || 160);
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = isTransformed ? '#22c55e' : '#38bdf8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const speed = bpm / 32;
      for (let x = 0; x < w; x++) {
        const phase = ((x + offset) % 72) / 72;
        let pulse = 0;
        if (phase > 0.42 && phase < 0.48) pulse = -26;
        else if (phase >= 0.48 && phase < 0.54) pulse = 36;
        else if (phase >= 0.54 && phase < 0.6) pulse = -14;
        const y = h / 2 - pulse * (isTransformed ? 1.45 : 0.9);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      offset += speed;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [bpm, isTransformed]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#05080f] p-4">
        <div className="flex justify-between text-[10px] mb-2">
          <span className="text-emerald-300">BANNER BIOMETRIC HEART-RATE MONITOR</span>
          <span className={isTransformed ? 'text-emerald-400 font-bold' : 'text-sky-300'}>
            {bpm} BPM // {isTransformed ? 'HULK STATE' : 'BANNER BASELINE'}
          </span>
        </div>
        <canvas ref={canvasRef} className="w-full h-44 rounded-lg border border-slate-800 bg-black" />
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#07090e] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">ADRENALINE ESCALATION (THRESHOLD: 200)</span>
              <span className="text-emerald-300 font-bold">{bpm} BPM</span>
            </div>
            <input
              type="range"
              min="58"
              max="260"
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setStabilizer((s) => !s);
              if (!stabilizer) setBpm((b) => Math.min(b, 145));
            }}
            className={`w-full py-2.5 rounded-lg border text-[10px] tracking-widest cursor-pointer ${
              stabilizer
                ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-300'
                : 'border-rose-500/50 bg-rose-950/35 text-rose-300'
            }`}
          >
            {stabilizer ? '[ GAMMA NEURAL DAMPENER: ENGAGED ]' : '[ GAMMA STABILIZERS: BYPASSED ]'}
          </button>
        </div>
      </div>
    </div>
  );
}

// 15. ANT-MAN: PYM PARTICLE SUBATOMIC SCALE REGULATOR
const PYM_STEPS = [
  { id: 'giant', label: 'GIANT-MAN (65 FT)', height: '19.8 m', density: '98.5 g/cm³', tunnel: '91.0% STABLE' },
  { id: 'normal', label: 'NORMAL (1.0x)', height: '1.78 m', density: '1.01 g/cm³', tunnel: '100% BASELINE' },
  { id: 'ant', label: 'ANT-SCALE (0.5 IN)', height: '1.27 cm', density: '1,420 g/cm³', tunnel: '98.4% LOCKED' },
  { id: 'quantum', label: 'QUANTUM REALM', height: '< 10⁻³⁵ m', density: '∞ PLANCK', tunnel: 'TIME VORTEX WARN' },
];

export function AntManPymConsole() {
  const [stepIdx, setStepIdx] = useState(2);
  const step = PYM_STEPS[stepIdx];

  return (
    <div className="rounded-xl border border-slate-800 bg-[#07090e] p-5 font-mono-hud space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <div className="text-[10px] text-rose-300">PYM TECHNOLOGIES // REGULATOR V4</div>
          <h4 className="font-display text-sm sm:text-base font-bold text-white">
            PYM PARTICLE SUBATOMIC SCALE REGULATOR
          </h4>
        </div>
        <span className="px-2.5 py-1 rounded border border-rose-500/50 bg-rose-950/30 text-[10px] text-rose-200">
          {step.label}
        </span>
      </div>

      <input
        type="range"
        min="0"
        max="3"
        step="1"
        value={stepIdx}
        onChange={(e) => {
          soundEngine.playClick();
          setStepIdx(Number(e.target.value));
        }}
        className="w-full accent-rose-500 cursor-pointer"
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {PYM_STEPS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setStepIdx(i);
            }}
            className={`p-2.5 rounded-lg border text-left text-[10px] cursor-pointer ${
              stepIdx === i
                ? 'border-rose-400 bg-rose-500/20 text-white font-bold'
                : 'border-slate-800 bg-black/50 text-slate-400'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-lg bg-black/50 border border-slate-800">
          <div className="text-[9px] text-slate-500">PHYSICAL HEIGHT</div>
          <div className="text-white font-bold mt-1">{step.height}</div>
        </div>
        <div className="p-3 rounded-lg bg-black/50 border border-slate-800">
          <div className="text-[9px] text-slate-500">RELATIVE MASS DENSITY</div>
          <div className="text-rose-300 font-bold mt-1">{step.density}</div>
        </div>
        <div className="p-3 rounded-lg bg-black/50 border border-slate-800">
          <div className="text-[9px] text-slate-500">QUANTUM TUNNEL LINK</div>
          <div className="text-sky-300 font-bold mt-1">{step.tunnel}</div>
        </div>
      </div>
    </div>
  );
}

// 16. VISION: MIND STONE NEURAL & DENSITY PHASE CONTROLLER
export function VisionDensityConsole() {
  const [densityPct, setDensityPct] = useState(50);
  const densityVal =
    densityPct < 20
      ? '0.01 g/cm³ (INTANGIBLE PHASE)'
      : densityPct > 80
        ? '520+ g/cm³ (DIAMOND VIBRANIUM)'
        : `${(densityPct * 1.4).toFixed(1)} g/cm³ (HUMAN STANDARD)`;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#07090e] p-5 font-mono-hud space-y-4">
      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
        <div>
          <div className="text-[10px] text-amber-300">SYNTHEZOID MOLECULAR MATRIX</div>
          <h4 className="font-display text-sm sm:text-base font-bold text-white">
            MIND STONE NEURAL &amp; DENSITY PHASE CONTROLLER
          </h4>
        </div>
        <span className="text-xs text-amber-300 font-bold">{densityVal}</span>
      </div>

      <div>
        <div className="flex justify-between text-[10px] mb-1">
          <span className="text-slate-400">INTANGIBLE PHASE-SHIFT</span>
          <span className="text-slate-400">DIAMOND-HARD VIBRANIUM</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={densityPct}
          onChange={(e) => setDensityPct(Number(e.target.value))}
          className="w-full accent-amber-400 cursor-pointer"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-lg bg-black/50 border border-slate-800">
          <div className="text-[9px] text-slate-500">PHASE COHERENCE</div>
          <div className="text-white font-bold mt-1">{densityPct < 25 ? 'WALL PASS-THROUGH' : 'SOLID MASS'}</div>
        </div>
        <div className="p-3 rounded-lg bg-black/50 border border-slate-800">
          <div className="text-[9px] text-slate-500">MIND STONE BEAM OUTPUT</div>
          <div className="text-amber-300 font-bold mt-1">{Math.round(450 + densityPct * 3.5)} MW SOLAR</div>
        </div>
        <div className="p-3 rounded-lg bg-black/50 border border-slate-800">
          <div className="text-[9px] text-slate-500">VIBRANIUM INTEGRITY</div>
          <div className="text-emerald-300 font-bold mt-1">NOMINAL</div>
        </div>
      </div>
    </div>
  );
}
