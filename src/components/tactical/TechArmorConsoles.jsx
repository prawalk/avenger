import React, { useState } from 'react';
import { soundEngine } from '../../utils/soundEngine';

// 1. IRON MAN: F.R.I.D.A.Y. MARK LXXXV NANOTECH DIAGNOSTICS
const MK85_NODES = [
  { id: 'helmet', label: 'HELMET HUD', basePower: 45, integrity: 98, note: 'Neural combat targeting & atmospheric seal nominal.' },
  { id: 'reactor', label: 'CHEST RT CORE', basePower: 100, integrity: 100, note: 'New-element reactor sustaining 3.2 GJ/s baseline load.' },
  { id: 'gauntlets', label: 'REPULSOR GAUNTLETS', basePower: 82, integrity: 94, note: 'Muon beam focusing crystals calibrated; zero thermal bleed.' },
  { id: 'thrusters', label: 'FLIGHT THRUSTERS', basePower: 76, integrity: 91, note: 'Mach 6.4 vector vanes & stabilized stabilizer flaps armed.' },
];

export function IronManArmorConsole() {
  const [selectedId, setSelectedId] = useState('reactor');
  const [allocMap, setAllocMap] = useState({
    helmet: 65,
    reactor: 95,
    gauntlets: 85,
    thrusters: 75,
  });
  const [integrityMap, setIntegrityMap] = useState({
    helmet: 98,
    reactor: 100,
    gauntlets: 94,
    thrusters: 91,
  });
  const [repulsorFlash, setRepulsorFlash] = useState(false);

  const activeNode = MK85_NODES.find((n) => n.id === selectedId) || MK85_NODES[1];
  const activePower = allocMap[selectedId] ?? 80;
  const activeIntegrity = integrityMap[selectedId] ?? 96;
  const totalGj = Object.values(allocMap).reduce((s, v) => s + v * 0.012, 0).toFixed(2);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      {/* Left Interactive Mark 85 Armor Schematic */}
      <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#05080f] p-4 flex flex-col items-center justify-between">
        <div className="w-full flex justify-between text-[10px] text-slate-400">
          <span>MARK LXXXV CHASSIS SCHEMATIC</span>
          <span className="text-sky-300">{totalGj} GJ ACTIVE</span>
        </div>

        <svg viewBox="0 0 260 280" className="w-60 h-64 my-2">
          {/* Wireframe torso outline */}
          <path
            d="M105,36 C105,22 155,22 155,36 L152,64 L196,84 L218,162 L192,168 L178,108 L170,185 L156,256 L136,256 L130,196 L124,256 L104,256 L90,185 L82,108 L68,168 L42,162 L64,84 L108,64 Z"
            fill="rgba(15,23,42,0.7)"
            stroke="#334155"
            strokeWidth="1.5"
          />

          {/* Clickable Helmet */}
          <g onClick={() => { soundEngine.playClick(); setSelectedId('helmet'); }} className="cursor-pointer">
            <rect
              x="110"
              y="26"
              width="40"
              height="36"
              rx="10"
              fill={selectedId === 'helmet' ? 'rgba(56,189,248,0.28)' : 'rgba(30,41,59,0.75)'}
              stroke={selectedId === 'helmet' ? '#38bdf8' : '#64748b'}
              strokeWidth="1.8"
            />
            <line x1="118" y1="43" x2="127" y2="43" stroke="#38bdf8" strokeWidth="2.5" />
            <line x1="133" y1="43" x2="142" y2="43" stroke="#38bdf8" strokeWidth="2.5" />
          </g>

          {/* Clickable Chest RT Arc Reactor */}
          <g onClick={() => { soundEngine.playClick(); setSelectedId('reactor'); }} className="cursor-pointer">
            <polygon
              points="130,86 146,96 140,115 120,115 114,96"
              fill={selectedId === 'reactor' ? 'rgba(56,189,248,0.35)' : 'rgba(14,165,233,0.16)'}
              stroke="#38bdf8"
              strokeWidth="2"
            />
            <circle cx="130" cy="102" r="5" fill="#e0f2fe" />
          </g>

          {/* Clickable Repulsor Gauntlets */}
          <g onClick={() => { soundEngine.playClick(); setSelectedId('gauntlets'); }} className="cursor-pointer">
            <rect
              x="44"
              y="135"
              width="24"
              height="34"
              rx="5"
              fill={selectedId === 'gauntlets' ? 'rgba(239,68,68,0.35)' : 'rgba(30,41,59,0.8)'}
              stroke={selectedId === 'gauntlets' ? '#ef4444' : '#64748b'}
              strokeWidth="1.6"
            />
            <rect
              x="192"
              y="135"
              width="24"
              height="34"
              rx="5"
              fill={selectedId === 'gauntlets' ? 'rgba(239,68,68,0.35)' : 'rgba(30,41,59,0.8)'}
              stroke={selectedId === 'gauntlets' ? '#ef4444' : '#64748b'}
              strokeWidth="1.6"
            />
          </g>

          {/* Clickable Flight Thrusters */}
          <g onClick={() => { soundEngine.playClick(); setSelectedId('thrusters'); }} className="cursor-pointer">
            <rect
              x="103"
              y="224"
              width="20"
              height="34"
              rx="4"
              fill={selectedId === 'thrusters' ? 'rgba(245,158,11,0.35)' : 'rgba(30,41,59,0.8)'}
              stroke={selectedId === 'thrusters' ? '#f59e0b' : '#64748b'}
              strokeWidth="1.6"
            />
            <rect
              x="137"
              y="224"
              width="20"
              height="34"
              rx="4"
              fill={selectedId === 'thrusters' ? 'rgba(245,158,11,0.35)' : 'rgba(30,41,59,0.8)'}
              stroke={selectedId === 'thrusters' ? '#f59e0b' : '#64748b'}
              strokeWidth="1.6"
            />
          </g>
        </svg>

        <div className="w-full grid grid-cols-4 gap-1.5">
          {MK85_NODES.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSelectedId(n.id);
              }}
              className={`py-1.5 px-1 rounded border text-[9px] text-center cursor-pointer ${
                selectedId === n.id
                  ? 'border-sky-400 bg-sky-500/20 text-white font-bold'
                  : 'border-slate-800 bg-slate-950 text-slate-400'
              }`}
            >
              {n.label.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Right F.R.I.D.A.Y. Power Allocation & Self-Repair Controls */}
      <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#07090e] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <div className="text-[10px] text-slate-400">SELECTED SUBSYSTEM</div>
              <h4 className="font-display text-base font-bold text-white">{activeNode.label}</h4>
            </div>
            <span className="px-2.5 py-1 rounded border border-sky-400/50 bg-sky-950/40 text-xs text-sky-300 font-bold">
              INTEGRITY {activeIntegrity}%
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">{activeNode.note}</p>

          <div>
            <div className="flex justify-between text-[10px] mb-1.5">
              <span className="text-slate-400">GIGAJOULE POWER DIVERSION</span>
              <span className="text-sky-300 font-bold">{activePower}% ({(activePower * 0.032).toFixed(2)} GJ)</span>
            </div>
            <input
              type="range"
              min="15"
              max="100"
              value={activePower}
              onChange={(e) =>
                setAllocMap((prev) => ({ ...prev, [selectedId]: Number(e.target.value) }))
              }
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          <div className="p-3 rounded-lg bg-black/50 border border-slate-800 text-[11px] flex justify-between">
            <span className="text-slate-400">REPULSOR CHARGE DISCHARGE:</span>
            <span className={repulsorFlash ? 'text-sky-300 font-bold' : 'text-slate-300'}>
              {repulsorFlash ? 'CAPACITOR FIRING // 400% OVERCHARGE' : 'READY ON COMMAND'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playDiagnosticScan();
              setIntegrityMap((prev) => ({ ...prev, [selectedId]: 100 }));
            }}
            className="py-2.5 px-3 rounded-lg border border-slate-700 hover:border-emerald-400/60 bg-slate-900 text-[10px] text-emerald-300 tracking-wider cursor-pointer"
          >
            [ NANOTECH SELF-REPAIR ]
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playHover(920);
              setRepulsorFlash(true);
              setTimeout(() => setRepulsorFlash(false), 900);
            }}
            className="py-2.5 px-3 rounded-lg border border-sky-500/50 bg-sky-500/15 hover:bg-sky-500/25 text-[10px] text-sky-200 tracking-wider cursor-pointer"
          >
            [ TEST REPULSOR OUTPUT ]
          </button>
        </div>
      </div>
    </div>
  );
}

// 2. BLACK PANTHER: SHURI'S KIMOYO KINETIC ABSORPTION LAB
export function BlackPantherKineticConsole() {
  const [energy, setEnergy] = useState(42);
  const [strikes, setStrikes] = useState(3);
  const [discharging, setDischarging] = useState(false);

  const absorbStrike = (delta) => {
    soundEngine.playHover(420);
    setStrikes((s) => s + 1);
    setEnergy((e) => Math.min(100, e + delta));
  };

  const triggerShockwave = () => {
    soundEngine.playDecrypt();
    setDischarging(true);
    setEnergy(0);
    setTimeout(() => setDischarging(false), 950);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#05080f] p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] text-purple-300">VIBRANIUM HABIT NANITE LATTICE</div>
            <h4 className="font-display text-sm font-bold text-white">KINETIC IMPACT SIMULATOR</h4>
          </div>
          <span className="text-xs text-slate-400">{strikes} IMPACTS LOGGED</span>
        </div>

        {/* Interactive Vibranium Weave Target Pad */}
        <button
          type="button"
          onClick={() => absorbStrike(18)}
          className="relative h-44 rounded-xl border border-purple-500/35 bg-black/70 overflow-hidden flex flex-col items-center justify-center cursor-pointer group"
        >
          <div
            className="absolute inset-0 transition-opacity duration-300 pointer-events-none"
            style={{
              background: `radial-gradient(circle at 50% 50%, rgba(147,51,234,${
                discharging ? 0.85 : energy / 160
              }) 0%, transparent 70%)`,
            }}
          />
          <div
            className="relative z-10 w-24 h-24 rounded-full border-2 flex items-center justify-center transition-transform group-active:scale-95"
            style={{
              borderColor: energy > 75 ? '#c084fc' : '#7e22ce',
              boxShadow: `0 0 ${Math.round(energy * 0.45)}px rgba(147,51,234,0.85)`,
            }}
          >
            <span className="font-display text-lg font-black text-white">{energy}%</span>
          </div>
          <span className="relative z-10 mt-3 text-[10px] tracking-widest text-purple-200">
            CLICK TO APPLY KINETIC STRIKE TO WEAVE
          </span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => absorbStrike(12)}
            className="py-2 rounded-lg border border-slate-800 bg-slate-900 text-[10px] text-slate-200 cursor-pointer hover:border-purple-400/50"
          >
            + BALLISTIC IMPACT (+12%)
          </button>
          <button
            type="button"
            onClick={() => absorbStrike(30)}
            className="py-2 rounded-lg border border-slate-800 bg-slate-900 text-[10px] text-slate-200 cursor-pointer hover:border-purple-400/50"
          >
            + GRENADE CONCUSSION (+30%)
          </button>
        </div>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#07090e] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <div className="text-[10px] text-slate-400">WAKANDA DESIGN GROUP TELEMETRY</div>
            <h4 className="font-display text-base font-bold text-white">
              KINETIC REDISTRIBUTION CAPACITOR
            </h4>
          </div>

          <div>
            <div className="flex justify-between text-[10px] mb-1.5">
              <span className="text-slate-400">STORED POTENTIAL ENERGY</span>
              <span className="text-purple-300 font-bold">{(energy * 14.5).toFixed(0)} kJ</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
              <div
                className="h-full bg-purple-500 transition-all duration-200"
                style={{ width: `${energy}%` }}
              />
            </div>
          </div>

          <div className="space-y-2 text-[11px]">
            <div className="p-2.5 rounded-lg bg-black/50 border border-slate-800 flex justify-between">
              <span className="text-slate-400">KIMOYO STEALTH PERIMETER:</span>
              <span className="text-emerald-300">GOLD CITY 100% SEALED</span>
            </div>
            <div className="p-2.5 rounded-lg bg-black/50 border border-slate-800 flex justify-between">
              <span className="text-slate-400">ROYAL TALON ESCORT:</span>
              <span className="text-purple-300">SHURI TELELINK READY</span>
            </div>
            <div className="p-2.5 rounded-lg bg-black/50 border border-slate-800 flex justify-between">
              <span className="text-slate-400">DISCHARGE RADIUS:</span>
              <span className="text-white">{(energy * 0.18).toFixed(1)} METERS</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={triggerShockwave}
          className="w-full py-2.5 rounded-lg border border-purple-400/60 bg-purple-500/20 hover:bg-purple-500/30 text-[11px] text-purple-100 tracking-widest cursor-pointer"
        >
          [ TRIGGER KINETIC SHOCKWAVE DISCHARGE ]
        </button>
      </div>
    </div>
  );
}

// 3. WINTER SOLDIER: HYDRA CIPHER OVERRIDE & WAKANDAN ARM CALIBRATION
const HYDRA_WORDS = [
  'LONGING',
  'RUSTED',
  'SEVENTEEN',
  'DAYBREAK',
  'FURNACE',
  'NINE',
  'BENIGN',
  'HOMECOMING',
  'ONE',
  'FREIGHT CAR',
];

export function WinterSoldierConsole() {
  const [purged, setPurged] = useState(() => ({ 0: true, 1: true, 2: true }));
  const [torque, setTorque] = useState(82);

  const purgedCount = Object.values(purged).filter(Boolean).length;
  const allPurged = purgedCount === HYDRA_WORDS.length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#05080f] p-4 sm:p-5 space-y-3">
        <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
          <div>
            <div className="text-[10px] text-rose-400">SOVIET TRIGGER SEQUENCE OVERRIDE</div>
            <h4 className="font-display text-sm font-bold text-white">
              SHURI NEURAL PURGE PROTOCOL ({purgedCount}/{HYDRA_WORDS.length})
            </h4>
          </div>
          <span
            className={`px-2 py-0.5 rounded border text-[9px] ${
              allPurged
                ? 'border-emerald-400/50 text-emerald-300 bg-emerald-950/40'
                : 'border-amber-400/50 text-amber-300 bg-amber-950/40'
            }`}
          >
            {allPurged ? 'WOLF AT PEACE' : 'PURGE IN PROGRESS'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {HYDRA_WORDS.map((word, idx) => {
            const isPurged = Boolean(purged[idx]);
            return (
              <button
                key={word}
                type="button"
                onClick={() => {
                  soundEngine.playDecrypt();
                  setPurged((p) => ({ ...p, [idx]: !isPurged }));
                }}
                className={`p-2 rounded-lg border text-[10px] text-center cursor-pointer transition-all ${
                  isPurged
                    ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300 line-through'
                    : 'border-rose-500/45 bg-rose-950/25 text-rose-200 hover:bg-rose-950/45'
                }`}
              >
                {word}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playDecrypt();
            const all = {};
            HYDRA_WORDS.forEach((_, i) => {
              all[i] = true;
            });
            setPurged(all);
          }}
          className="w-full py-2 rounded-lg border border-slate-700 bg-slate-900 hover:border-emerald-400/50 text-[10px] text-slate-200 tracking-widest cursor-pointer"
        >
          [ EXECUTE FULL WAKANDAN TRIGGER PURGE ]
        </button>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#07090e] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="text-[10px] text-slate-400">PROSTHETIC VIBRANIUM SERVOS</div>
          <h4 className="font-display text-sm font-bold text-white">
            WAKANDAN ARM TORQUE CALIBRATION
          </h4>

          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">GRIP TORQUE LIMIT</span>
              <span className="text-sky-300 font-bold">{(torque * 18).toFixed(0)} N·m</span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              value={torque}
              onChange={(e) => setTorque(Number(e.target.value))}
              className="w-full accent-slate-300 cursor-pointer"
            />
          </div>

          <div className="p-3 rounded-lg bg-black/50 border border-slate-800 text-[11px] space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-400">DORA MILAJE FAILSAFE:</span>
              <span className="text-amber-300">ARMED (CODE 04-A)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">KINETIC RECOIL DAMPING:</span>
              <span className="text-white">{(100 - torque * 0.15).toFixed(1)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 4. BLACK WIDOW: RED ROOM SIGNAL INTERCEPTOR & WIDOW'S BITE REGULATOR
const INTERCEPT_FREQS = [
  { mhz: 108.4, label: 'RED ROOM BUNKER RELAY', decoded: 'DIRECTIVE: Aerial fortress altitude 45,000 ft over Siberia.' },
  { mhz: 134.2, label: 'S.H.I.E.L.D. STRIKE NET', decoded: 'ENCRYPTION: Lemurian Star payload telemetry verified.' },
  { mhz: 162.8, label: 'AVENGERS BUDAPEST BURNER', decoded: 'PRIORITY: Barton extraction rendezvous at Subway Platform 4.' },
];

export function BlackWidowSpyConsole() {
  const [freqIdx, setFreqIdx] = useState(0);
  const [voltage, setVoltage] = useState(30);
  const signal = INTERCEPT_FREQS[freqIdx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#05080f] p-4 sm:p-5 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
          <div>
            <div className="text-[10px] text-rose-400">COVERT RF SCANNER</div>
            <h4 className="font-display text-sm font-bold text-white">
              RED ROOM SIGNAL INTERCEPTOR
            </h4>
          </div>
          <span className="text-xs text-rose-300 font-bold">{signal.mhz} MHz</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {INTERCEPT_FREQS.map((f, i) => (
            <button
              key={f.mhz}
              type="button"
              onClick={() => {
                soundEngine.playDecrypt();
                setFreqIdx(i);
              }}
              className={`p-2.5 rounded-lg border text-left text-[10px] cursor-pointer ${
                freqIdx === i
                  ? 'border-rose-500/70 bg-rose-950/35 text-white'
                  : 'border-slate-800 bg-slate-950 text-slate-400'
              }`}
            >
              <div className="font-bold">{f.mhz} MHz</div>
              <div className="text-[9px] truncate text-slate-400 mt-0.5">{f.label.split(' ')[0]}</div>
            </button>
          ))}
        </div>

        <div className="p-3.5 rounded-lg bg-black/60 border border-slate-800 text-xs text-slate-200 space-y-1">
          <div className="text-[9px] text-emerald-400 tracking-widest">
            DECODED BURST // {signal.label}
          </div>
          <div>{signal.decoded}</div>
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#07090e] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="text-[10px] text-slate-400">WRIST ELECTROSTATIC DISCHARGE</div>
          <h4 className="font-display text-sm font-bold text-white">
            WIDOW&apos;S BITE REGULATOR
          </h4>

          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">ARC DISCHARGE POTENTIAL</span>
              <span className="text-sky-300 font-bold">{voltage},000 VOLTS</span>
            </div>
            <input
              type="range"
              min="10"
              max="50"
              value={voltage}
              onChange={(e) => setVoltage(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          <div className="p-3 rounded-lg bg-black/50 border border-slate-800 text-[11px] flex justify-between">
            <span className="text-slate-400">MODE PROFILE:</span>
            <span className="text-rose-300 font-bold">
              {voltage >= 35 ? 'ARMOR / ULTRON EMP' : 'SUBDUAL STUN DART'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// 5. SAM WILSON: EXO-7 FALCON FLIGHT HUD & REDWING RECON
export function SamWilsonFlightHUD() {
  const [pitch, setPitch] = useState(6);
  const [mach, setMach] = useState(1.4);
  const [redwingLock, setRedwingLock] = useState('HOSTILE CONVOY // BALTROC');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#05080f] p-4 flex flex-col justify-between">
        <div className="flex justify-between text-[10px] text-sky-300 mb-2">
          <span>EXO-7 VIBRANIUM WING ATTITUDE HUD</span>
          <span>MACH {mach.toFixed(1)}</span>
        </div>

        {/* Attitude Pitch Horizon SVG */}
        <svg viewBox="0 0 280 150" className="w-full h-44 rounded-lg border border-slate-800 bg-black/80">
          <g transform={`translate(140,75) rotate(${pitch * 2})`}>
            <line x1="-120" y1="0" x2="120" y2="0" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="5 3" />
            <line x1="-50" y1="-22" x2="-20" y2="-22" stroke="#64748b" strokeWidth="1" />
            <line x1="20" y1="-22" x2="50" y2="-22" stroke="#64748b" strokeWidth="1" />
            <line x1="-50" y1="22" x2="-20" y2="22" stroke="#64748b" strokeWidth="1" />
            <line x1="20" y1="22" x2="50" y2="22" stroke="#64748b" strokeWidth="1" />
          </g>
          <path d="M116,75 L132,75 L140,82 L148,75 L164,75" fill="none" stroke="#f8fafc" strokeWidth="2" />
          <text x="12" y="20" fill="#94a3b8" fontSize="9">ALT: 14,200 FT</text>
          <text x="195" y="20" fill="#38bdf8" fontSize="9">HDG: 042° NE</text>
        </svg>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#07090e] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">SUPERSONIC THRUST VECTOR</span>
              <span className="text-sky-300 font-bold">MACH {mach.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0.6"
              max="2.8"
              step="0.1"
              value={mach}
              onChange={(e) => setMach(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">WING BANK ANGLE</span>
              <span className="text-white font-bold">{pitch}°</span>
            </div>
            <input
              type="range"
              min="-20"
              max="20"
              value={pitch}
              onChange={(e) => setPitch(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          <div className="p-3 rounded-lg bg-black/50 border border-slate-800 text-[11px] flex justify-between">
            <span className="text-slate-400">REDWING RECON TARGET:</span>
            <span className="text-rose-300 font-bold">{redwingLock}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setRedwingLock('HOSTILE CONVOY // BALTROC');
            }}
            className="py-2 rounded-lg border border-slate-800 bg-slate-900 text-[10px] text-slate-300 cursor-pointer"
          >
            [ LOCK CONVOY ]
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setRedwingLock('FLAG-SMASHER ESCAPE HELI');
            }}
            className="py-2 rounded-lg border border-slate-800 bg-slate-900 text-[10px] text-slate-300 cursor-pointer"
          >
            [ LOCK HELI ]
          </button>
        </div>
      </div>
    </div>
  );
}
