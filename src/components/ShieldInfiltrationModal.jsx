import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { HEROES_DATA } from '../data/heroesData';
import { infiltrationAudio } from '../utils/infiltrationAudio';

export const CLEARANCE_STORAGE_KEY = 'mcu_shield_omega_clearance';

const TOPOLOGY_NODES = [
  { id: 'SAT-UPLINK', label: 'SAT-UPLINK', x: 75, y: 185, desc: 'LEMURIAN STAR RELAY' },
  { id: 'FIREWALL', label: 'FIREWALL', x: 195, y: 95, desc: 'TRISKELION PERIMETER ICE' },
  { id: 'CIPHER VAULT', label: 'CIPHER VAULT', x: 195, y: 275, desc: 'OMEGA-7 KEY CLUSTER' },
  { id: 'BIO-AIRLOCK', label: 'BIO-AIRLOCK', x: 335, y: 95, desc: 'DIRECTOR LEVEL-10 SCANNER' },
  { id: 'INSIGHT CORE', label: 'INSIGHT CORE', x: 335, y: 275, desc: 'HELICARRIER TARGET BLADES' },
  { id: 'BLACK ARCHIVE', label: 'BLACK ARCHIVE', x: 465, y: 185, desc: 'UNREDACTED MCU MEMOS' },
];

const TOPOLOGY_EDGES = [
  ['SAT-UPLINK', 'FIREWALL'],
  ['SAT-UPLINK', 'CIPHER VAULT'],
  ['FIREWALL', 'BIO-AIRLOCK'],
  ['FIREWALL', 'INSIGHT CORE'],
  ['CIPHER VAULT', 'INSIGHT CORE'],
  ['BIO-AIRLOCK', 'BLACK ARCHIVE'],
  ['INSIGHT CORE', 'BLACK ARCHIVE'],
];

const OPERATIONS = [
  {
    id: 'OP-01',
    title: 'OP-01 // TRISKELION MAINFRAME',
    threat: 'STANDARD',
    countdown: null,
    summary: 'Recon relay, crack perimeter firewall, spoof Level-10 airlock, extract OMEGA-7.',
    steps: [
      { cmd: 'scan', node: 'SAT-UPLINK', lock: null, prompt: 'RUN `scan` OR CLICK SAT-UPLINK TO MAP SUBNET' },
      { cmd: 'breach', node: 'FIREWALL', lock: 'hex', prompt: 'RUN `breach` TO CRACK TRISKELION HEX MATRIX' },
      { cmd: 'spoof', node: 'BIO-AIRLOCK', lock: 'bio', prompt: 'RUN `spoof` TO ALIGN DIRECTOR BIOMETRIC AIRLOCK' },
      { cmd: 'decrypt', node: 'CIPHER VAULT', lock: null, prompt: 'RUN `decrypt` TO MOUNT BLACK BOX OMEGA-7' },
      { cmd: 'extract', node: 'BLACK ARCHIVE', lock: null, prompt: 'RUN `extract` TO PULL CLASSIFIED ARCHIVE' },
    ],
  },
  {
    id: 'OP-02',
    title: 'OP-02 // PROJECT INSIGHT OVERRIDE',
    threat: 'HIGH THREAT',
    countdown: 120,
    summary: 'Reroute & hijack INSIGHT-01/02/03 carrier frequencies before Helicarrier launch.',
    steps: [
      { cmd: 'scan', node: 'SAT-UPLINK', lock: null, prompt: 'RUN `scan` TO LOCK ONTO HELICARRIER UPLINK' },
      { cmd: 'breach', node: 'FIREWALL', lock: 'hex', prompt: 'RUN `breach` TO BYPASS INSIGHT FIREWALL' },
      { cmd: 'override', node: 'INSIGHT CORE', lock: 'freq', prompt: 'RUN `override` TO HIJACK 3 TARGETING BLADES' },
      { cmd: 'extract', node: 'BLACK ARCHIVE', lock: null, prompt: 'RUN `extract` TO SEAL OVERRIDE & PULL ARCHIVE' },
    ],
  },
  {
    id: 'OP-03',
    title: 'OP-03 // CAMP LEHIGH — ZOLA BUNKER',
    threat: 'CLASSIFIED',
    countdown: 140,
    summary: 'Break 1970s HYDRA subterranean bunker, match analog carrier, purge Zola bank.',
    steps: [
      { cmd: 'scan', node: 'SAT-UPLINK', lock: null, prompt: 'RUN `scan` TO PING CAMP LEHIGH BASEMENT RELAY' },
      { cmd: 'spoof', node: 'BIO-AIRLOCK', lock: 'bio', prompt: 'RUN `spoof` TO BYPASS SUBTERRANEAN VAULT SEAL' },
      { cmd: 'decrypt', node: 'CIPHER VAULT', lock: 'freq', prompt: 'RUN `decrypt` TO ISOLATE ZOLA CARRIER WAVE' },
      { cmd: 'extract', node: 'BLACK ARCHIVE', lock: null, prompt: 'RUN `extract` TO PURGE TAPE BANKS & PULL ARCHIVE' },
    ],
  },
];

const BLACK_ARCHIVE_FILES = [
  {
    code: 'FILE-01',
    title: 'Budapest Operation (Unredacted Extract)',
    heroId: 'black-widow',
    heroLabel: 'BLACK WIDOW',
    bullets: [
      'Two S.H.I.E.L.D. strike operatives pinned for 48h near Ferenciek tere.',
      'Primary objective: confirm Dreykov termination; Antonia Dreykov collateral logged.',
      'Strike Team Delta extraction aborted; Romanoff defect protocol finalized.',
    ],
  },
  {
    code: 'FILE-02',
    title: 'Project T.A.H.I.T.I. (Guest Host Log)',
    heroId: 'captain-america',
    heroLabel: 'CAPTAIN AMERICA',
    bullets: [
      'Kree biological specimen GH-325 suspended inside Guest House cryo-bunker.',
      'Cellular regeneration successful in deceased human tissue; severe neuro-decay noted.',
      'Memory overwrite mandated for surviving field commander post-Battle of New York.',
    ],
  },
  {
    code: 'FILE-03',
    title: 'Project P.E.G.A.S.U.S. (Tesseract Anomaly)',
    heroId: 'captain-marvel',
    heroLabel: 'CAPTAIN MARVEL',
    bullets: [
      'Joint NASA/Air Force Dark Energy testbed housing Space Stone containment core.',
      'Light-speed engine explosion infused pilot Carol Danvers with photonic absorption.',
      'Two-way quantum transceiver pager retained exclusively by Nick Fury.',
    ],
  },
  {
    code: 'FILE-04',
    title: 'Stark Contingency Index (Protocol VERONICA+)',
    heroId: 'iron-man',
    heroLabel: 'IRON MAN',
    bullets: [
      'Orbital modular containment cage calibrated for Class-100 gamma surges.',
      'Secondary nanotech orbital counter-measures indexed under Upstate Compound.',
      'Zero civilian-grid routing; overrides all Sokovia Accords telemetry locks.',
    ],
  },
  {
    code: 'FILE-05',
    title: 'Sokovia Accords Secret Addendum',
    heroId: 'winter-soldier',
    heroLabel: 'WINTER SOLDIER',
    bullets: [
      'Clause 19-B authorizes indefinite Raft detention without judicial review.',
      'Cross-border Vibranium recovery warrants pre-signed by Secretary Ross.',
      'Barnes Siberia cryo-location flagged by Baron Zemo intercept.',
    ],
  },
  {
    code: 'FILE-06',
    title: 'TVA Incident Report // Earth-616',
    heroId: 'loki',
    heroLabel: 'LOKI',
    bullets: [
      'Variant L1130 diverged during 2012 Stark Tower Tesseract extraction.',
      'Sacred Timeline loom replaced by temporal tree anchored at End of Time.',
      'Earth-199999 / 616 branch stability monitored under passive non-interference.',
    ],
  },
];

const HEX_POOL = ['55', '1C', 'BD', 'E9', '7A', '3F', 'A4', '09', 'C8', '6E', 'F1', '2B', '8D', '44', '9A', 'D0'];

function createHexPuzzle() {
  const shuffled = [...HEX_POOL].sort(() => Math.random() - 0.5);
  const target = [shuffled[2], shuffled[9], shuffled[13]];
  return { grid: shuffled, target };
}

function HexCipherLock({ onSuccess, onFault }) {
  const [puzzle] = useState(() => createHexPuzzle());
  const [matchedCount, setMatchedCount] = useState(0);
  const [movesLeft, setMovesLeft] = useState(5);
  const [statusMsg, setStatusMsg] = useState('SELECT TARGET BYTES IN SEQUENCE');

  const handleCell = (hex) => {
    infiltrationAudio.playKeyTick();
    if (hex === puzzle.target[matchedCount]) {
      const next = matchedCount + 1;
      setMatchedCount(next);
      if (next >= puzzle.target.length) {
        infiltrationAudio.playAirlockLatch();
        setStatusMsg('SEQUENCE VERIFIED — FIREWALL BREACHED');
        setTimeout(() => onSuccess(), 320);
      } else {
        setStatusMsg(`BYTE ${hex} ACCEPTED (${next}/3)`);
      }
    } else {
      infiltrationAudio.playAlertPulse();
      const rem = movesLeft - 1;
      setMovesLeft(rem);
      setMatchedCount(0);
      onFault(12, `HEX FAULT (${hex}) — COUNTER-TRACE +12%`);
      setStatusMsg(rem <= 0 ? 'BUFFER EXHAUSTED — RESETTING MATRIX' : 'WRONG BYTE — SEQUENCE RESET');
      if (rem <= 0) {
        setMovesLeft(5);
      }
    }
  };

  return (
    <div className="border border-sky-400/30 bg-[#05070b] p-4 space-y-3">
      <div className="flex items-center justify-between font-mono-hud text-[10px] tracking-[0.22em]">
        <span className="text-sky-200 uppercase">HEX CIPHER MATRIX</span>
        <span className="text-neutral-400">BUFFER: {movesLeft} MOVES</span>
      </div>

      <div className="flex items-center gap-2 font-mono-hud text-xs py-1.5 px-3 bg-black border border-white/10">
        <span className="text-neutral-500 text-[10px] tracking-[0.18em]">TARGET:</span>
        {puzzle.target.map((byte, idx) => (
          <span
            key={`${byte}-${idx}`}
            className={`px-2 py-0.5 border ${
              idx < matchedCount
                ? 'border-sky-300 bg-sky-500/20 text-white'
                : 'border-white/15 text-neutral-300'
            }`}
          >
            {byte}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {puzzle.grid.map((hex) => (
          <button
            key={hex}
            type="button"
            onClick={() => handleCell(hex)}
            className="py-2 bg-black hover:bg-sky-950/50 border border-white/15 hover:border-sky-300/60 font-mono-hud text-xs text-slate-200 transition-colors cursor-pointer"
          >
            {hex}
          </button>
        ))}
      </div>

      <div className="font-mono-hud text-[10px] tracking-[0.16em] text-slate-400">{statusMsg}</div>
    </div>
  );
}

function BiometricSpoofLock({ onSuccess, onFault }) {
  const [slider, setSlider] = useState(18);
  const [targetPhase] = useState(() => 44 + Math.floor(Math.random() * 34));
  const [drift, setDrift] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setDrift(Math.sin(performance.now() * 0.0028) * 4);
    }, 100);
    return () => clearInterval(id);
  }, []);

  const currentVal = slider + drift;
  const diff = Math.abs(currentVal - targetPhase);
  const matchPct = Math.max(0, Math.min(100, Math.round(100 - diff * 2.1)));

  const handleLock = () => {
    if (matchPct >= 95) {
      infiltrationAudio.playAirlockLatch();
      onSuccess();
    } else {
      infiltrationAudio.playAlertPulse();
      onFault(10, `BIOMETRIC MISMATCH (${matchPct}%) — TRACE +10%`);
    }
  };

  return (
    <div className="border border-sky-400/30 bg-[#05070b] p-4 space-y-3">
      <div className="flex items-center justify-between font-mono-hud text-[10px] tracking-[0.22em]">
        <span className="text-sky-200 uppercase">BIOMETRIC CLEARANCE SPOOF</span>
        <span className={matchPct >= 95 ? 'text-sky-300' : 'text-neutral-400'}>
          MATCH: {matchPct}%
        </span>
      </div>

      {/* Overlapping Retinal / Ridge Alignment Rings */}
      <div className="relative h-28 bg-black border border-white/10 flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 240 100" className="w-full h-full">
          {/* Reference Retinal Target */}
          <g transform={`translate(${120 + (targetPhase - 50) * 1.4}, 50)`} stroke="rgba(148,163,184,0.45)" fill="none">
            <circle r="34" strokeWidth="1" strokeDasharray="4 3" />
            <circle r="22" strokeWidth="1.2" />
            <line x1="-42" y1="0" x2="42" y2="0" strokeWidth="0.8" />
            <line x1="0" y1="-42" x2="0" y2="42" strokeWidth="0.8" />
          </g>

          {/* User Phase-Aligned Overlay */}
          <g transform={`translate(${120 + (currentVal - 50) * 1.4}, 50)`} stroke={matchPct >= 95 ? '#7dd3fc' : '#e2e8f0'} fill="none">
            <circle r="34" strokeWidth="1.5" />
            <circle r="20" strokeWidth="1" strokeDasharray="6 4" />
            <circle r="6" strokeWidth="1.4" />
          </g>
        </svg>
      </div>

      <div className="space-y-2">
        <input
          type="range"
          min={5}
          max={95}
          value={slider}
          onChange={(e) => setSlider(Number(e.target.value))}
          className="w-full accent-sky-300"
        />
        <div className="flex items-center justify-between">
          <span className="font-mono-hud text-[9px] tracking-[0.18em] text-neutral-500">
            ALIGN OVERLAY TO &ge;95%
          </span>
          <button
            type="button"
            onClick={handleLock}
            className={`px-3.5 py-1.5 border font-mono-hud text-[10px] tracking-[0.2em] cursor-pointer transition-colors ${
              matchPct >= 95
                ? 'border-sky-300 bg-sky-500/20 text-white'
                : 'border-white/20 text-neutral-400 hover:text-white'
            }`}
          >
            [ LOCK CLEARANCE ]
          </button>
        </div>
      </div>
    </div>
  );
}

function FrequencyMatcherLock({ bladeMode, onSuccess, onFault }) {
  const [bladeIndex, setBladeIndex] = useState(0);
  const [freq, setFreq] = useState(28);
  const [phase, setPhase] = useState(20);

  const targets = useMemo(
    () =>
      bladeMode
        ? [
            { label: 'INSIGHT-01', f: 64, p: 42 },
            { label: 'INSIGHT-02', f: 38, p: 76 },
            { label: 'INSIGHT-03', f: 81, p: 28 },
          ]
        : [{ label: 'ZOLA CARRIER', f: 58, p: 66 }],
    [bladeMode]
  );

  const currentTarget = targets[bladeIndex] || targets[0];
  const fErr = Math.abs(freq - currentTarget.f);
  const pErr = Math.abs(phase - currentTarget.p);
  const lockPct = Math.max(0, Math.min(100, Math.round(100 - (fErr * 1.15 + pErr * 0.95))));

  const canvasRef = useRef(null);
  const stateRef = useRef({ freq, phase, tf: currentTarget.f, tp: currentTarget.p });
  useEffect(() => {
    stateRef.current = { freq, phase, tf: currentTarget.f, tp: currentTarget.p };
  }, [freq, phase, currentTarget]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const render = (now) => {
      const w = canvas.width;
      const h = canvas.height;
      const t = now * 0.0025;
      const { freq: uf, phase: up, tf, tp } = stateRef.current;

      ctx.fillStyle = '#030406';
      ctx.fillRect(0, 0, w, h);

      // Reference target carrier wave
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const y = h * 0.5 + Math.sin((x / w) * (tf * 0.25) + tp * 0.08 + t) * (h * 0.3);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // User tuned wave
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const y = h * 0.5 + Math.sin((x / w) * (uf * 0.25) + up * 0.08 + t) * (h * 0.3);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleInject = () => {
    if (lockPct >= 95) {
      infiltrationAudio.playAirlockLatch();
      if (bladeIndex < targets.length - 1) {
        setBladeIndex((i) => i + 1);
      } else {
        onSuccess();
      }
    } else {
      infiltrationAudio.playAlertPulse();
      onFault(10, `SIGNAL UNSTABLE (${lockPct}%) — TRACE +10%`);
    }
  };

  return (
    <div className="border border-sky-400/30 bg-[#05070b] p-4 space-y-3">
      <div className="flex items-center justify-between font-mono-hud text-[10px] tracking-[0.22em]">
        <span className="text-sky-200 uppercase">
          FREQUENCY LOCK // {currentTarget.label} ({bladeIndex + 1}/{targets.length})
        </span>
        <span className={lockPct >= 95 ? 'text-sky-300' : 'text-neutral-400'}>
          SYNC: {lockPct}%
        </span>
      </div>

      <canvas ref={canvasRef} width={360} height={88} className="w-full h-22 border border-white/10" />

      <div className="grid grid-cols-2 gap-3 text-[10px] font-mono-hud">
        <div>
          <div className="flex justify-between text-neutral-400 mb-1">
            <span>FREQ</span>
            <span>{freq} MHz</span>
          </div>
          <input
            type="range"
            min={10}
            max={95}
            value={freq}
            onChange={(e) => setFreq(Number(e.target.value))}
            className="w-full accent-sky-300"
          />
        </div>
        <div>
          <div className="flex justify-between text-neutral-400 mb-1">
            <span>PHASE</span>
            <span>{phase}°</span>
          </div>
          <input
            type="range"
            min={0}
            max={95}
            value={phase}
            onChange={(e) => setPhase(Number(e.target.value))}
            className="w-full accent-sky-300"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleInject}
          className={`px-3.5 py-1.5 border font-mono-hud text-[10px] tracking-[0.2em] cursor-pointer ${
            lockPct >= 95
              ? 'border-sky-300 bg-sky-500/20 text-white'
              : 'border-white/20 text-neutral-400 hover:text-white'
          }`}
        >
          {bladeIndex < targets.length - 1 ? '[ HIJACK NEXT BLADE ]' : '[ LOCK CARRIER ]'}
        </button>
      </div>
    </div>
  );
}

export function ShieldInfiltrationModal({
  onClose,
  onUnlockClearance,
  onOpenHero,
}) {
  const [opIdx, setOpIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [breachedNodes, setBreachedNodes] = useState([]);
  const [probedNode, setProbedNode] = useState('SAT-UPLINK');
  const [activeLock, setActiveLock] = useState(null); // null | 'hex' | 'bio' | 'freq'
  const [trace, setTrace] = useState(14);
  const [timeRemaining, setTimeRemaining] = useState(OPERATIONS[0].countdown);
  const [isLockedOut, setIsLockedOut] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [showArchiveTab, setShowArchiveTab] = useState(false);
  const [unlockedArchive, setUnlockedArchive] = useState(() => {
    try {
      return localStorage.getItem(CLEARANCE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [spoofCooldown, setSpoofCooldown] = useState(0);
  const [flushCooldown, setFlushCooldown] = useState(0);

  const [commandInput, setCommandInput] = useState('');
  const [history, setHistory] = useState([]);
  const [historyCursor, setHistoryCursor] = useState(-1);
  const [logs, setLogs] = useState([
    { type: 'sys', text: 'S.H.I.E.L.D. MAINFRAME LINK INITIALIZED // AES-512 BRIDGE' },
    { type: 'hint', text: 'SELECT OPERATION OR TYPE `scan` TO BEGIN RECON.' },
  ]);

  const logEndRef = useRef(null);
  const currentOp = OPERATIONS[opIdx] || OPERATIONS[0];
  const currentStep = currentOp.steps[stepIdx] || null;

  const pushLog = useCallback((text, type = 'out') => {
    setLogs((prev) => [...prev.slice(-45), { id: Date.now() + Math.random(), type, text }]);
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs, activeLock]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Mission countdown, passive trace drift & cooldown decay
  useEffect(() => {
    if (isComplete || isLockedOut || showArchiveTab) return;
    const id = setInterval(() => {
      setSpoofCooldown((c) => Math.max(0, c - 1));
      setFlushCooldown((c) => Math.max(0, c - 1));

      if (stepIdx > 0) {
        setTrace((prev) => {
          const next = Math.min(100, prev + (currentOp.id === 'OP-02' ? 2 : 1));
          if (next > 70 && prev <= 70) {
            infiltrationAudio.playAlertPulse();
          }
          if (next >= 100) {
            setIsLockedOut(true);
          }
          return next;
        });
      }

      if (currentOp.countdown !== null) {
        setTimeRemaining((t) => {
          if (t === null) return null;
          if (t <= 1) {
            setIsLockedOut(true);
            return 0;
          }
          return t - 1;
        });
      }
    }, 1000);
    return () => clearInterval(id);
  }, [isComplete, isLockedOut, showArchiveTab, stepIdx, currentOp]);

  const startOperation = (index) => {
    infiltrationAudio.playScanSweep();
    const targetOp = OPERATIONS[index];
    setOpIdx(index);
    setStepIdx(0);
    setBreachedNodes([]);
    setProbedNode('SAT-UPLINK');
    setActiveLock(null);
    setTrace(12);
    setTimeRemaining(targetOp.countdown);
    setIsLockedOut(false);
    setIsComplete(false);
    setShowArchiveTab(false);
    setLogs([
      { type: 'sys', text: `MOUNTED ${targetOp.title} [${targetOp.threat}]` },
      { type: 'hint', text: targetOp.steps[0].prompt },
    ]);
  };

  const completeStep = useCallback(
    (step) => {
      infiltrationAudio.playAirlockLatch();
      setActiveLock(null);
      setBreachedNodes((prev) => (prev.includes(step.node) ? prev : [...prev, step.node]));

      const nextIdx = stepIdx + 1;
      if (nextIdx >= currentOp.steps.length) {
        infiltrationAudio.playUnlockChime();
        setIsComplete(true);
        setUnlockedArchive(true);
        try {
          localStorage.setItem(CLEARANCE_STORAGE_KEY, '1');
        } catch {
          // ignore storage failure
        }
        onUnlockClearance?.();
        pushLog('BLACK ARCHIVE DECRYPTED — LVL-10 OMEGA CLEARANCE GRANTED', 'ok');
      } else {
        setStepIdx(nextIdx);
        const upcoming = currentOp.steps[nextIdx];
        setProbedNode(upcoming.node);
        pushLog(`NODE ${step.node} BREACHED. NEXT: ${upcoming.prompt}`, 'ok');
      }
    },
    [stepIdx, currentOp, onUnlockClearance, pushLog]
  );

  const handleLockFault = (amt, msg) => {
    setTrace((prev) => {
      const next = Math.min(100, prev + amt);
      if (next >= 100) setIsLockedOut(true);
      return next;
    });
    pushLog(msg, 'err');
  };

  const executeCommand = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    infiltrationAudio.playKeyTick();
    setHistory((prev) => [trimmed, ...prev.slice(0, 20)]);
    setHistoryCursor(-1);
    pushLog(`> ${trimmed}`, 'cmd');

    const parts = trimmed.toLowerCase().split(/\s+/);
    const cmd = parts[0];
    const arg = parts.slice(1).join(' ');

    if (cmd === 'help') {
      pushLog(
        'CMDS: scan | probe <node> | breach | spoof | flush | decrypt | override | extract | files | open <hero-id> | status | clear | exit'
      );
      return;
    }
    if (cmd === 'clear') {
      setLogs([]);
      return;
    }
    if (cmd === 'exit') {
      onClose();
      return;
    }
    if (cmd === 'files') {
      if (!unlockedArchive) {
        pushLog('ACCESS DENIED — COMPLETE ANY OPERATION TO UNLOCK BLACK ARCHIVE', 'err');
      } else {
        setShowArchiveTab(true);
        pushLog('OPENING DECLASSIFIED BLACK ARCHIVE (6 MEMOS)');
      }
      return;
    }
    if (cmd === 'status') {
      pushLog(
        `OP: ${currentOp.id} | STEP: ${stepIdx + 1}/${currentOp.steps.length} | TRACE: ${trace}% | NODE: ${probedNode}`
      );
      return;
    }
    if (cmd === 'open') {
      const target = HEROES_DATA.find(
        (h) => h.id === arg || h.alias.toLowerCase() === arg
      );
      if (!target) {
        pushLog(`NO OPERATIVE MATCHING "${arg || '?'}" (TRY: open iron-man)`, 'err');
      } else {
        infiltrationAudio.playUnlockChime();
        onOpenHero(target);
      }
      return;
    }
    if (cmd === 'probe') {
      const node = TOPOLOGY_NODES.find((n) => n.id.toLowerCase() === arg.toLowerCase());
      if (!node) {
        pushLog('UNKNOWN NODE. CLICK A TOPOLOGY NODE ON THE LEFT TO PROBE.', 'err');
      } else {
        infiltrationAudio.playScanSweep();
        setProbedNode(node.id);
        pushLog(`PROBE ${node.id}: ${node.desc}`);
      }
      return;
    }

    if (isLockedOut) {
      pushLog('SESSION LOCKED OUT BY COUNTER-TRACE. HIT REBOOT SESSION.', 'err');
      return;
    }

    // Counter-Trace countermeasures when spoof isn't currently the step command
    if (cmd === 'flush') {
      if (flushCooldown > 0) {
        pushLog(`FLUSH COOLING DOWN (${flushCooldown}s)`, 'err');
      } else {
        infiltrationAudio.playScanSweep();
        setTrace((t) => Math.max(4, t - 38));
        setFlushCooldown(6);
        pushLog('LOGS PURGED — COUNTER-TRACE DROPPED -38%', 'ok');
      }
      return;
    }
    if (cmd === 'spoof' && currentStep?.cmd !== 'spoof') {
      if (spoofCooldown > 0) {
        pushLog(`SPOOF COOLING DOWN (${spoofCooldown}s)`, 'err');
      } else {
        infiltrationAudio.playScanSweep();
        setTrace((t) => Math.max(6, t - 22));
        setSpoofCooldown(4);
        pushLog('RELAY SIGNAL SPOOFED — COUNTER-TRACE DROPPED -22%', 'ok');
      }
      return;
    }

    if (!currentStep) return;

    if (cmd === currentStep.cmd) {
      if (currentStep.lock) {
        infiltrationAudio.playScanSweep();
        setActiveLock(currentStep.lock);
        setProbedNode(currentStep.node);
        pushLog(`LOCK ENGAGED ON ${currentStep.node} — COMPLETE INLINE CALIBRATION`);
      } else {
        completeStep(currentStep);
      }
    } else {
      infiltrationAudio.playAlertPulse();
      handleLockFault(8, `INVALID SEQUENCE FOR ${currentStep.node} — EXPECTING \`${currentStep.cmd}\``);
    }
  };

  const traceAlert = trace > 70;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24 }}
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col p-3 sm:p-6 overflow-hidden"
    >
      <div
        className={`relative flex-1 max-w-[1460px] w-full mx-auto bg-[#030406] border flex flex-col overflow-hidden transition-colors duration-300 ${
          traceAlert ? 'border-red-600/80' : 'border-white/15'
        }`}
      >
        {/* Top Bar: Ops Selector + Black Archive + Close */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-black">
          <div>
            <div className="font-mono-hud text-[9px] tracking-[0.3em] text-slate-400 uppercase">
              S.H.I.E.L.D. MAINFRAME // BREACH PROTOCOL
            </div>
            <h2 className="font-display text-sm sm:text-base font-bold tracking-[0.14em] text-white uppercase mt-0.5">
              {currentOp.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono-hud text-[10px] tracking-[0.18em]">
            {OPERATIONS.map((op, i) => (
              <button
                key={op.id}
                type="button"
                onClick={() => startOperation(i)}
                className={`px-3 py-1.5 border cursor-pointer transition-colors ${
                  i === opIdx && !showArchiveTab
                    ? 'border-sky-300/60 bg-sky-950/35 text-white'
                    : 'border-white/10 text-neutral-400 hover:text-white'
                }`}
              >
                {op.id}
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                if (unlockedArchive) setShowArchiveTab((v) => !v);
                else pushLog('COMPLETE ANY OPERATION TO UNLOCK BLACK ARCHIVE', 'err');
              }}
              className={`px-3 py-1.5 border cursor-pointer transition-colors ${
                showArchiveTab
                  ? 'border-white bg-white text-black'
                  : unlockedArchive
                    ? 'border-sky-300/40 text-sky-200 hover:border-sky-200'
                    : 'border-white/10 text-neutral-600'
              }`}
            >
              BLACK ARCHIVE {unlockedArchive ? '(UNLOCKED)' : '(LOCKED)'}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Infiltration Terminal"
              className="p-1.5 border border-white/15 text-neutral-400 hover:text-white cursor-pointer ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Body: Either Black Archive Memo Viewer OR Split-Screen Breach Ops */}
        {showArchiveTab && unlockedArchive ? (
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-[#030406]">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
              <div>
                <div className="font-mono-hud text-[10px] tracking-[0.28em] text-sky-300 uppercase">
                  LEVEL-10 OMEGA CLEARANCE VERIFIED
                </div>
                <h3 className="font-display text-xl font-bold tracking-[0.12em] text-white uppercase mt-1">
                  S.H.I.E.L.D. BLACK ARCHIVE — DECLASSIFIED MEMOS
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowArchiveTab(false)}
                className="px-4 py-1.5 border border-white/20 text-neutral-300 hover:text-white font-mono-hud text-[10px] tracking-[0.22em] cursor-pointer"
              >
                RETURN TO TERMINAL
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {BLACK_ARCHIVE_FILES.map((file) => {
                const heroObj = HEROES_DATA.find((h) => h.id === file.heroId);
                return (
                  <div
                    key={file.code}
                    className="border border-white/10 bg-black/65 p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono-hud text-[10px] tracking-[0.22em] text-slate-400 mb-2">
                        <span>{file.code}</span>
                        <span className="text-sky-300">DECLASSIFIED</span>
                      </div>
                      <h4 className="font-display text-sm font-bold tracking-[0.06em] text-white uppercase mb-3">
                        {file.title}
                      </h4>
                      <ul className="space-y-2 text-xs font-body text-neutral-300 leading-relaxed">
                        {file.bullets.map((b, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="text-slate-500">›</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {heroObj && (
                      <button
                        type="button"
                        onClick={() => {
                          infiltrationAudio.playUnlockChime();
                          onOpenHero(heroObj);
                        }}
                        className="w-full py-2 border border-white/15 hover:border-sky-300/60 font-mono-hud text-[10px] tracking-[0.22em] text-neutral-300 hover:text-white uppercase transition-colors cursor-pointer"
                      >
                        OPEN DOSSIER · {file.heroLabel}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
            {/* LEFT (~58% / 7 cols): Interactive SVG Network Topology & Counter-Trace */}
            <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-white/10 p-4 sm:p-6 flex flex-col justify-between bg-[#030406]">
              {/* Top Telemetry Strip */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-white/10">
                <div className="flex-1 min-w-[200px]">
                  <div className="flex justify-between font-mono-hud text-[10px] tracking-[0.22em] mb-1.5">
                    <span className={traceAlert ? 'text-red-400' : 'text-slate-400'}>
                      COUNTER-TRACE {traceAlert ? '// CRITICAL' : ''}
                    </span>
                    <span className={traceAlert ? 'text-red-400' : 'text-white'}>
                      {trace}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        traceAlert ? 'bg-red-600' : 'bg-sky-300/80'
                      }`}
                      style={{ width: `${trace}%` }}
                    />
                  </div>
                </div>

                {timeRemaining !== null && (
                  <div className="font-mono-hud text-xs tracking-[0.24em] px-3 py-1.5 border border-white/10 bg-black text-slate-200">
                    T-MINUS {String(Math.floor(timeRemaining / 60)).padStart(2, '0')}:
                    {String(timeRemaining % 60).padStart(2, '0')}
                  </div>
                )}
              </div>

              {/* Interactive Topology SVG */}
              <div className="relative my-4 flex-1 min-h-[260px] border border-white/10 bg-black/75 flex items-center justify-center overflow-hidden">
                <svg viewBox="0 0 540 360" className="w-full h-full max-h-[380px]">
                  {/* Faint Radar Sweep Ring */}
                  <circle cx="270" cy="180" r="145" fill="none" stroke="rgba(255,255,255,0.04)" />
                  <circle cx="270" cy="180" r="90" fill="none" stroke="rgba(255,255,255,0.04)" />

                  {/* Edges & Traveling Signal Packets */}
                  {TOPOLOGY_EDGES.map(([aId, bId], edgeIdx) => {
                    const a = TOPOLOGY_NODES.find((n) => n.id === aId);
                    const b = TOPOLOGY_NODES.find((n) => n.id === bId);
                    if (!a || !b) return null;
                    const activeEdge =
                      breachedNodes.includes(aId) || breachedNodes.includes(bId);
                    return (
                      <g key={`${aId}-${bId}`}>
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={activeEdge ? 'rgba(125,211,252,0.5)' : 'rgba(255,255,255,0.12)'}
                          strokeWidth={activeEdge ? 1.6 : 1}
                        />
                        {activeEdge && (
                          <motion.circle
                            r="2.5"
                            fill="#7dd3fc"
                            animate={{ cx: [a.x, b.x], cy: [a.y, b.y] }}
                            transition={{
                              duration: 1.6,
                              delay: edgeIdx * 0.15,
                              repeat: Infinity,
                              ease: 'linear',
                            }}
                          />
                        )}
                      </g>
                    );
                  })}

                  {/* Clickable Topology Nodes */}
                  {TOPOLOGY_NODES.map((node) => {
                    const isBreached = breachedNodes.includes(node.id);
                    const isCurrentTarget = currentStep?.node === node.id;
                    const isProbed = probedNode === node.id;
                    const nodeStroke =
                      traceAlert && isCurrentTarget
                        ? '#dc2626'
                        : isBreached
                          ? '#7dd3fc'
                          : isCurrentTarget
                            ? '#ffffff'
                            : 'rgba(255,255,255,0.28)';

                    return (
                      <g
                        key={node.id}
                        onClick={() => executeCommand(`probe ${node.id}`)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={node.x - 52}
                          y={node.y - 22}
                          width="104"
                          height="44"
                          fill={isProbed ? 'rgba(125,211,252,0.08)' : '#05070b'}
                          stroke={nodeStroke}
                          strokeWidth={isProbed ? 1.8 : 1}
                        />
                        <text
                          x={node.x}
                          y={node.y - 4}
                          textAnchor="middle"
                          className="fill-white font-mono-hud text-[9px] tracking-[0.16em]"
                        >
                          {node.label}
                        </text>
                        <text
                          x={node.x}
                          y={node.y + 11}
                          textAnchor="middle"
                          className="font-mono-hud text-[8px] tracking-[0.18em]"
                          fill={isBreached ? '#7dd3fc' : isCurrentTarget ? '#e2e8f0' : '#64748b'}
                        >
                          {isBreached ? 'BREACHED' : isCurrentTarget ? 'ACTIVE TARGET' : 'LOCKED'}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Objective Status Footer */}
              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 font-mono-hud text-[10px] tracking-[0.18em]">
                <span className="text-slate-300">
                  {isComplete
                    ? 'OPERATION COMPLETE — BLACK ARCHIVE AVAILABLE'
                    : isLockedOut
                      ? 'SESSION TERMINATED — COUNTER-TRACE REACHED 100%'
                      : currentStep?.prompt}
                </span>
                <span className="text-neutral-500">
                  {stepIdx}/{currentOp.steps.length} STAGES
                </span>
              </div>
            </div>

            {/* RIGHT (~42% / 5 cols): Breach Terminal & Inline Visual Locks */}
            <div className="lg:col-span-5 flex flex-col min-h-0 bg-black/90">
              {/* Terminal Feed */}
              <div className="flex-1 overflow-y-auto p-4 font-mono-hud text-[11px] leading-relaxed space-y-1.5">
                {logs.map((entry, idx) => (
                  <div
                    key={entry.id || idx}
                    className={
                      entry.type === 'err'
                        ? 'text-red-400'
                        : entry.type === 'ok'
                          ? 'text-sky-300'
                          : entry.type === 'cmd'
                            ? 'text-white'
                            : entry.type === 'hint'
                              ? 'text-slate-300'
                              : 'text-slate-400'
                    }
                  >
                    {entry.text}
                  </div>
                ))}
                <div ref={logEndRef} />
              </div>

              {/* Inline Visual Breach Lock Interface */}
              <AnimatePresence>
                {activeLock && !isLockedOut && !isComplete && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="px-4 pb-3"
                  >
                    {activeLock === 'hex' && (
                      <HexCipherLock
                        onSuccess={() => completeStep(currentStep)}
                        onFault={handleLockFault}
                      />
                    )}
                    {activeLock === 'bio' && (
                      <BiometricSpoofLock
                        onSuccess={() => completeStep(currentStep)}
                        onFault={handleLockFault}
                      />
                    )}
                    {activeLock === 'freq' && (
                      <FrequencyMatcherLock
                        bladeMode={currentOp.id === 'OP-02'}
                        onSuccess={() => completeStep(currentStep)}
                        onFault={handleLockFault}
                      />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Completion or Lockout Banner */}
              {(isComplete || isLockedOut) && (
                <div className="mx-4 mb-3 p-3.5 border border-white/15 bg-[#05070b] flex items-center justify-between gap-3">
                  <span className="font-mono-hud text-[10px] tracking-[0.2em] text-slate-200 uppercase">
                    {isComplete ? 'ARCHIVE DECRYPTED' : 'LOCKOUT DETECTED'}
                  </span>
                  <div className="flex gap-2">
                    {isComplete && (
                      <button
                        type="button"
                        onClick={() => setShowArchiveTab(true)}
                        className="px-3 py-1.5 border border-sky-300/60 bg-sky-950/40 text-white font-mono-hud text-[10px] tracking-[0.2em] cursor-pointer"
                      >
                        VIEW BLACK ARCHIVE
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => startOperation(opIdx)}
                      className="px-3 py-1.5 border border-white/25 text-neutral-300 hover:text-white font-mono-hud text-[10px] tracking-[0.2em] cursor-pointer"
                    >
                      REBOOT SESSION
                    </button>
                  </div>
                </div>
              )}

              {/* Clickable Quick-Command Chips */}
              <div className="px-4 py-2 border-t border-white/10 flex flex-wrap gap-1.5">
                {['scan', 'breach', 'spoof', 'flush', 'decrypt', 'override', 'extract', 'files', 'help'].map(
                  (chip) => {
                    const isNextSuggested = currentStep?.cmd === chip;
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => executeCommand(chip)}
                        className={`px-2.5 py-1 border font-mono-hud text-[10px] tracking-[0.14em] uppercase cursor-pointer transition-colors ${
                          isNextSuggested
                            ? 'border-sky-300/70 bg-sky-950/35 text-white'
                            : 'border-white/10 text-neutral-400 hover:text-white hover:border-white/30'
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  }
                )}
              </div>

              {/* Keyboard Command Prompt */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  executeCommand(commandInput);
                  setCommandInput('');
                }}
                className="px-4 py-3 border-t border-white/10 bg-[#040508] flex items-center gap-2 font-mono-hud text-xs"
              >
                <span className="text-sky-300">&gt;</span>
                <input
                  type="text"
                  value={commandInput}
                  onChange={(e) => setCommandInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      const nextIdx = Math.min(history.length - 1, historyCursor + 1);
                      if (history[nextIdx]) {
                        setHistoryCursor(nextIdx);
                        setCommandInput(history[nextIdx]);
                      }
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      const nextIdx = historyCursor - 1;
                      if (nextIdx < 0) {
                        setHistoryCursor(-1);
                        setCommandInput('');
                      } else if (history[nextIdx]) {
                        setHistoryCursor(nextIdx);
                        setCommandInput(history[nextIdx]);
                      }
                    }
                  }}
                  placeholder="enter command (`scan`, `breach`, `open iron-man`)..."
                  className="flex-1 bg-transparent text-white placeholder:text-neutral-600 focus:outline-none font-mono-hud text-xs"
                />
              </form>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
