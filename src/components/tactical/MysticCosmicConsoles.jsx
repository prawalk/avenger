import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../../utils/soundEngine';

// 6. DOCTOR STRANGE: EYE OF AGAMOTTO & SANCTUM DIMENSIONAL SEAL
const SANCTUMS = [
  { name: 'NEW YORK SANCTUM', shield: 98, coord: '177A BLEECKER ST' },
  { name: 'LONDON SANCTUM', shield: 95, coord: 'BLACKFRIARS RD' },
  { name: 'HONG KONG SANCTUM', shield: 91, coord: 'KOWLOON NEXUS' },
];

export function DoctorStrangeConsole() {
  const [temporalAngle, setTemporalAngle] = useState(42);
  const [phaseShift, setPhaseShift] = useState(68);
  const [timePaused, setTimePaused] = useState(false);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#05080f] p-5 flex flex-col items-center justify-center">
        <div className="w-full flex justify-between text-[10px] text-amber-300 mb-2">
          <span>EYE OF AGAMOTTO // MANDALA SEAL</span>
          <span>{timePaused ? 'TEMPORAL LOOP HELD' : `${temporalAngle}° SYNC`}</span>
        </div>

        <svg viewBox="0 0 220 220" className="w-52 h-52">
          <g transform={`rotate(${temporalAngle * 2} 110 110)`}>
            <circle cx="110" cy="110" r="95" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="6 4" />
            <rect x="46" y="46" width="128" height="128" fill="none" stroke="#fbbf24" strokeWidth="1.4" />
          </g>
          <g transform={`rotate(${-phaseShift * 2} 110 110)`}>
            <rect x="46" y="46" width="128" height="128" fill="none" stroke="#f59e0b" strokeWidth="1.4" transform="rotate(45 110 110)" />
            <circle cx="110" cy="110" r="54" fill="none" stroke="#22c55e" strokeWidth="1.6" />
          </g>
          <circle cx="110" cy="110" r="18" fill="rgba(34,197,94,0.22)" stroke="#4ade80" strokeWidth="2" />
          <circle cx="110" cy="110" r="7" fill="#4ade80" />
        </svg>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#07090e] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">ELDRITCH RUNE ROTATION</span>
              <span className="text-amber-300 font-bold">{temporalAngle}°</span>
            </div>
            <input
              type="range"
              min="0"
              max="180"
              value={temporalAngle}
              onChange={(e) => setTemporalAngle(Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">COUNTER-MANDALA PHASE</span>
              <span className="text-emerald-300 font-bold">{phaseShift}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="180"
              value={phaseShift}
              onChange={(e) => setPhaseShift(Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
          </div>

          <div className="space-y-2 pt-1">
            {SANCTUMS.map((s) => (
              <div key={s.name} className="p-2.5 rounded-lg bg-black/50 border border-slate-800 flex justify-between text-[10px]">
                <span className="text-slate-300">{s.name} ({s.coord})</span>
                <span className="text-amber-300 font-bold">{s.shield}% WARD</span>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playDecrypt();
            setTimePaused((v) => !v);
          }}
          className="w-full py-2.5 rounded-lg border border-emerald-500/50 bg-emerald-950/40 text-[11px] text-emerald-300 tracking-widest cursor-pointer"
        >
          {timePaused ? '[ RELEASE TEMPORAL BARGAIN LOOP ]' : '[ ENGAGE EYE OF AGAMOTTO LOCK ]'}
        </button>
      </div>
    </div>
  );
}

// 7. SCARLET WITCH: CHAOS MAGIC PROBABILITY & HEX WAVE OSCILLATOR
export function ScarletWitchChaosConsole() {
  const [distortion, setDistortion] = useState(55);
  const [freq, setFreq] = useState(38);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let t = 0;

    const render = () => {
      const w = (canvas.width = canvas.clientWidth || 440);
      const h = (canvas.height = canvas.clientHeight || 200);
      ctx.clearRect(0, 0, w, h);

      // Warping crimson geometric grid
      ctx.strokeStyle = 'rgba(225, 29, 72, 0.25)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= w; gx += 32) {
        ctx.beginPath();
        for (let gy = 0; gy <= h; gy += 12) {
          const bend = Math.sin(gy * 0.04 + t) * (distortion * 0.25);
          if (gy === 0) ctx.moveTo(gx + bend, gy);
          else ctx.lineTo(gx + bend, gy);
        }
        ctx.stroke();
      }

      // Dual Chaos Magic oscillator trace
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const y =
          h / 2 +
          Math.sin((x / w) * (freq * 0.45) + t) * (distortion * 0.65) +
          Math.cos((x / w) * 9 - t * 1.6) * 14;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      t += 0.07;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [distortion, freq]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#05080f] p-4">
        <div className="flex justify-between text-[10px] text-rose-300 mb-2">
          <span>CMBR HEX WAVE OSCILLATOR</span>
          <span>REALITY DRIFT: {(distortion * 0.14).toFixed(1)}%</span>
        </div>
        <canvas ref={canvasRef} className="w-full h-52 rounded-lg border border-slate-800 bg-black" />
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#07090e] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">REALITY WARP DISTORTION</span>
              <span className="text-rose-300 font-bold">{distortion}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={distortion}
              onChange={(e) => setDistortion(Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">PROBABILITY HEX FREQUENCY</span>
              <span className="text-rose-300 font-bold">{freq} THz</span>
            </div>
            <input
              type="range"
              min="12"
              max="96"
              value={freq}
              onChange={(e) => setFreq(Number(e.target.value))}
              className="w-full accent-rose-400 cursor-pointer"
            />
          </div>

          <div className="p-3 rounded-lg bg-black/55 border border-slate-800 text-[11px] space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">SPONTANEOUS CREATION SPIKE:</span>
              <span className="text-rose-300 font-bold">{(distortion * freq * 0.18).toFixed(0)} MW</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">CHTHONIAN NEXUS INDEX:</span>
              <span className="text-white">{distortion >= 75 ? 'OMEGA DARKHOLD LEVEL' : 'CONTAINED'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 8. THOR: NIDAVELLIR URU FORGE & BIFROST GATE ALIGNMENT
const NINE_REALMS = [
  { id: 'midgard', name: 'MIDGARD (EARTH)', angle: 0, distance: '0 LY' },
  { id: 'asgard', name: 'ASGARD SECTOR', angle: 72, distance: '48,000 LY' },
  { id: 'nidavellir', name: 'NIDAVELLIR FORGE', angle: 144, distance: '61,500 LY' },
  { id: 'jotunheim', name: 'JOTUNHEIM', angle: 216, distance: '79,000 LY' },
  { id: 'vanaheim', name: 'VANAHEIM', angle: 288, distance: '54,200 LY' },
];

export function ThorBifrostConsole() {
  const [realmIdx, setRealmIdx] = useState(2);
  const [lightningGw, setLightningGw] = useState(86);
  const realm = NINE_REALMS[realmIdx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#05080f] p-5 flex flex-col items-center">
        <div className="w-full flex justify-between text-[10px] text-sky-300 mb-2">
          <span>NINE REALMS BIFROST STAR-DIAL</span>
          <span>{realm.name}</span>
        </div>

        <svg viewBox="0 0 220 220" className="w-52 h-52">
          <circle cx="110" cy="110" r="88" fill="none" stroke="#1e293b" strokeWidth="14" />
          <circle cx="110" cy="110" r="88" fill="none" stroke="#0ea5e9" strokeWidth="1.5" strokeDasharray="4 4" />
          <line
            x1="110"
            y1="110"
            x2={110 + Math.cos(((realm.angle - 90) * Math.PI) / 180) * 76}
            y2={110 + Math.sin(((realm.angle - 90) * Math.PI) / 180) * 76}
            stroke="#38bdf8"
            strokeWidth="2.5"
          />
          {NINE_REALMS.map((r, i) => {
            const rad = ((r.angle - 90) * Math.PI) / 180;
            const cx = 110 + Math.cos(rad) * 88;
            const cy = 110 + Math.sin(rad) * 88;
            const active = i === realmIdx;
            return (
              <g key={r.id} onClick={() => { soundEngine.playClick(); setRealmIdx(i); }} className="cursor-pointer">
                <circle
                  cx={cx}
                  cy={cy}
                  r={active ? 10 : 7}
                  fill={active ? '#0ea5e9' : '#0f172a'}
                  stroke="#e0f2fe"
                  strokeWidth="1.5"
                />
              </g>
            );
          })}
          <circle cx="110" cy="110" r="14" fill="rgba(14,165,233,0.25)" stroke="#38bdf8" strokeWidth="2" />
        </svg>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#07090e] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {NINE_REALMS.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setRealmIdx(i);
                }}
                className={`p-2 rounded-lg border text-[10px] text-left cursor-pointer ${
                  realmIdx === i
                    ? 'border-sky-400 bg-sky-500/20 text-white font-bold'
                    : 'border-slate-800 bg-slate-950 text-slate-400'
                }`}
              >
                {r.name.split(' ')[0]}
              </button>
            ))}
          </div>

          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">STORMBREAKER LIGHTNING MODULATION</span>
              <span className="text-sky-300 font-bold">{lightningGw * 14} MV</span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              value={lightningGw}
              onChange={(e) => setLightningGw(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          <div className="p-3 rounded-lg bg-black/50 border border-slate-800 text-[11px] flex justify-between">
            <span className="text-slate-400">REALM TRANSIT VECTOR:</span>
            <span className="text-sky-300 font-bold">{realm.distance} // URU LOCK</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// 9. CAPTAIN MARVEL: KREE PHOTON ABSORPTION & BINARY CORE
export function CaptainMarvelBinaryConsole() {
  const [photonPct, setPhotonPct] = useState(65);
  const isBinary = photonPct >= 90;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#07090e] p-5 font-mono-hud space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <div className="text-[10px] text-amber-300">S.A.B.E.R. PHOTON TELEMETRY</div>
          <h4 className="font-display text-sm sm:text-base font-bold text-white">
            KREE PHOTON ABSORPTION &amp; BINARY CORE
          </h4>
        </div>
        <span
          className={`px-3 py-1 rounded border text-[10px] font-bold ${
            isBinary
              ? 'border-amber-400 bg-amber-500/20 text-amber-200'
              : 'border-slate-700 bg-slate-900 text-slate-300'
          }`}
        >
          {isBinary ? 'BINARY MODE IGNITED' : 'STANDARD KREE CHARGE'}
        </span>
      </div>

      <div>
        <div className="flex justify-between text-[10px] mb-1.5">
          <span className="text-slate-400">CELLULAR PHOTON RESERVE</span>
          <span className="text-amber-300 font-bold">{photonPct}%</span>
        </div>
        <div className="h-3 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${photonPct}%`,
              background: isBinary ? '#facc15' : '#38bdf8',
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playHover(760);
            setPhotonPct((p) => Math.min(100, p + 15));
          }}
          className="py-2.5 px-3 rounded-lg border border-slate-700 bg-slate-900 hover:border-amber-400/60 text-[10px] text-slate-200 cursor-pointer"
        >
          + ABSORB KINETIC FIRE (+15%)
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playDiagnosticScan();
            setPhotonPct(100);
          }}
          className="py-2.5 px-3 rounded-lg border border-amber-400/60 bg-amber-500/15 hover:bg-amber-500/25 text-[10px] text-amber-200 cursor-pointer"
        >
          [ IGNITE FULL BINARY MODE ]
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setPhotonPct(35);
          }}
          className="py-2.5 px-3 rounded-lg border border-slate-800 bg-black/50 text-[10px] text-slate-400 cursor-pointer"
        >
          [ VENT PHOTON SURGE ]
        </button>
      </div>
    </div>
  );
}

// 10. STAR-LORD: MILANO JUMP-GATE NAVIGATOR & RETRO WALKMAN DECK
const JUMP_POINTS = [
  { id: 'knowhere', name: 'KNOWHERE', gate: 'HEX-616K', ly: '125,000 LY' },
  { id: 'xandar', name: 'XANDAR', gate: 'NOVA-09', ly: '94,200 LY' },
  { id: 'contraxia', name: 'CONTRAXIA', gate: 'ICE-44B', ly: '140,800 LY' },
  { id: 'sovereign', name: 'SOVEREIGN', gate: 'GOLD-77', ly: '88,400 LY' },
];

export function StarLordMilanoConsole() {
  const [gateIdx, setGateIdx] = useState(0);
  const [eqLevels, setEqLevels] = useState([62, 85, 48, 92, 70, 56, 80, 44]);
  const gate = JUMP_POINTS[gateIdx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#05080f] p-4 sm:p-5 space-y-3">
        <div className="text-[10px] text-fuchsia-300">MILANO JUMP-GATE COMPUTER</div>
        <h4 className="font-display text-sm font-bold text-white">
          UNIVERSAL NEURAL TELEPORTATION PLOTTER
        </h4>
        <div className="grid grid-cols-2 gap-2">
          {JUMP_POINTS.map((jp, i) => (
            <button
              key={jp.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setGateIdx(i);
              }}
              className={`p-3 rounded-lg border text-left cursor-pointer ${
                gateIdx === i
                  ? 'border-fuchsia-400/70 bg-fuchsia-950/35 text-white'
                  : 'border-slate-800 bg-slate-950 text-slate-400'
              }`}
            >
              <div className="text-[11px] font-bold">{jp.name}</div>
              <div className="text-[9px] text-fuchsia-300 mt-0.5">{jp.gate} // {jp.ly}</div>
            </button>
          ))}
        </div>
        <div className="p-2.5 rounded-lg bg-black/55 border border-slate-800 text-[10px] flex justify-between">
          <span className="text-slate-400">NEXT JUMP LOCK:</span>
          <span className="text-fuchsia-300 font-bold">{gate.name} ({gate.gate})</span>
        </div>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#07090e] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-[10px] text-amber-300">SONY TPS-L2 WALKMAN DECK</div>
            <h4 className="font-display text-sm font-bold text-white">AWESOME MIX VOL. 2 EQUALIZER</h4>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setEqLevels((prev) => prev.map((v, idx) => ((v + 23 + idx * 7) % 75) + 22));
            }}
            className="px-2.5 py-1 rounded border border-slate-700 bg-slate-900 text-[10px] text-amber-200 cursor-pointer"
          >
            [ CYCLE TAPE ]
          </button>
        </div>

        <div className="h-28 p-3 rounded-lg bg-black/70 border border-slate-800 flex items-end justify-between gap-2">
          {eqLevels.map((lvl, idx) => (
            <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
              <div
                className="w-full rounded-t transition-all duration-300 bg-gradient-to-t from-fuchsia-500 to-amber-400"
                style={{ height: `${lvl}%` }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 11. SHANG-CHI: TA LO TEN RINGS HARMONIC RESONANCE CONTROLLER
const RING_FORMATIONS = [
  { id: 'orbit', label: 'DEFENSIVE ORBIT', desc: 'Gyroscopic wrist/torso barrier deflecting incoming kinetic strikes.' },
  { id: 'whip', label: 'KINETIC WHIP', desc: 'Magnetic chain extension projecting 14m grappling arc.' },
  { id: 'dragon', label: 'DRAGON STRIKE', desc: 'Concentric harmonic spiral converging all 10 rings onto core target.' },
];

export function ShangChiTenRingsConsole() {
  const [formation, setFormation] = useState('orbit');
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let t = 0;

    const render = () => {
      const w = (canvas.width = canvas.clientWidth || 440);
      const h = (canvas.height = canvas.clientHeight || 200);
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;

      for (let i = 0; i < 10; i++) {
        let rx = cx;
        let ry = cy;
        let rad = 14;

        if (formation === 'orbit') {
          const ang = (i / 10) * Math.PI * 2 + t * 0.9;
          rx = cx + Math.cos(ang) * 76;
          ry = cy + Math.sin(ang) * 44;
        } else if (formation === 'whip') {
          rx = 48 + i * ((w - 96) / 9);
          ry = cy + Math.sin(t * 2.5 + i * 0.6) * 28;
          rad = 11;
        } else {
          const spiral = t * 1.4 + i * 0.55;
          const rDist = 18 + ((i * 7 + (t * 20) % 70) % 70);
          rx = cx + Math.cos(spiral) * rDist;
          ry = cy + Math.sin(spiral) * rDist * 0.68;
        }

        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(rx, ry, rad, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(rx, ry, rad - 3, 0, Math.PI * 2);
        ctx.stroke();
      }

      t += 0.035;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [formation]);

  const activeCfg = RING_FORMATIONS.find((f) => f.id === formation) || RING_FORMATIONS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#05080f] p-4">
        <div className="flex justify-between text-[10px] text-amber-300 mb-2">
          <span>TEN RINGS PHYSICS SIMULATION</span>
          <span>MODE: {activeCfg.label}</span>
        </div>
        <canvas ref={canvasRef} className="w-full h-52 rounded-lg border border-slate-800 bg-black" />
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#07090e] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="text-[10px] text-slate-400">TA LO HARMONIC FORMATION</div>
          <div className="space-y-2">
            {RING_FORMATIONS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setFormation(f.id);
                }}
                className={`w-full p-2.5 rounded-lg border text-left text-xs cursor-pointer ${
                  formation === f.id
                    ? 'border-amber-400/70 bg-amber-500/15 text-white font-bold'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-300 leading-relaxed pt-1">{activeCfg.desc}</p>
        </div>
      </div>
    </div>
  );
}
