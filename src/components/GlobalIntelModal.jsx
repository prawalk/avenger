import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { HEROES_DATA } from '../data/heroesData';
import { soundEngine } from '../utils/soundEngine';

const INCIDENTS = [
  {
    id: 'nyc-2012',
    code: 'INC-2012-NYC',
    title: 'NEW YORK 2012',
    subtitle: 'CHITAURI EXTRA-TERRESTRIAL INCURSION',
    date: 'MAY 04, 2012',
    gps: '40.7527° N, 73.9772° W',
    x: 28,
    y: 35,
    threat: 'EXTINCTION-LEVEL',
    collateral: '10 SQUARE BLOCKS MIDTOWN // $160B EST.',
    summary:
      'Wormhole aperture opened above Stark Tower via the Tesseract, enabling an organized Chitauri armada incursion halted only by nuclear redirection and close-range portal closure.',
    redactions: [
      {
        label: 'WSC DIRECTIVE',
        classified: 'World Security Council authorized low-yield nuclear strike on Manhattan prior to Stark interception.',
      },
      {
        label: 'HYDRA RECOVERIES',
        classified: 'STRIKE team covertly secured Chitauri Scepter containing the Mind Stone under Baron Strucker.',
      },
    ],
    operatives: ['iron-man', 'captain-america', 'thor', 'hulk', 'black-widow', 'hawkeye', 'loki'],
  },
  {
    id: 'sokovia-2015',
    code: 'INC-2015-SOK',
    title: 'SOKOVIA 2015',
    subtitle: 'NOVI GRAD GRAVITATIONAL EXTINCTION EVENT',
    date: 'MAY 06, 2015',
    gps: '43.8167° N, 20.9167° E',
    x: 56,
    y: 32,
    threat: 'EXTINCTION-LEVEL',
    collateral: 'ENTIRE CAPITAL CRATER // SOKOVIA ACCORDS CATALYST',
    summary:
      'Rogue Stark AI Ultron weaponized Vibranium anti-gravity thrusters to elevate Novi Grad as an extinction asteroid before kinetic detonation over the Adriatic sector.',
    redactions: [
      {
        label: 'VIBRANIUM SOURCE',
        classified: 'Klaw black-market stockpile funded by stolen Wakandan reserves traced to Johannesburg.',
      },
      {
        label: 'MAXIMOFF VARIABLE',
        classified: 'Wanda & Pietro Maximoff defected mid-crisis; Vision synthetic matrix stabilized final core purge.',
      },
    ],
    operatives: ['iron-man', 'captain-america', 'thor', 'scarlet-witch', 'vision', 'black-widow', 'hawkeye'],
  },
  {
    id: 'siberia-2016',
    code: 'INC-2016-SIB',
    title: 'SIBERIA 2016',
    subtitle: 'HYDRA CRYO-FACILITY // AVENGERS SCHISM',
    date: 'JUNE 24, 2016',
    gps: '62.0355° N, 108.4519° E',
    x: 78,
    y: 20,
    threat: 'GEOPOLITICAL',
    collateral: 'FACILITY DESTROYED // TEAM DISBANDED UNDER ACCORDS',
    summary:
      'Joint covert extraction led by Helmut Zemo fractured Avengers command following declassified 1991 Winter Soldier telemetry regarding Howard and Maria Stark.',
    redactions: [
      {
        label: 'WINTER SOLDIER LOG',
        classified: 'December 16, 1991: Asset Barnes terminated Stark couriers to extract Super Soldier serum vials.',
      },
      {
        label: 'ZEMO OBJECTIVE',
        classified: 'Five dormant Winter Soldiers terminated in stasis; goal was internal collapse of Avengers unity.',
      },
    ],
    operatives: ['captain-america', 'iron-man', 'winter-soldier', 'black-panther'],
  },
  {
    id: 'wakanda-2018',
    code: 'INC-2018-WAK',
    title: 'WAKANDA 2018',
    subtitle: 'OUTRIDER SIEGE // MIND STONE EXTRACTION',
    date: 'MAY 18, 2018',
    gps: '1.9441° S, 30.0619° E',
    x: 59,
    y: 61,
    threat: 'EXTINCTION-LEVEL',
    collateral: 'GOLD CITY PERIMETER BREACH // THE BLIP',
    summary:
      'Black Order drop pods assaulted Wakanda’s defensive dome to harvest Vision’s Mind Stone, culminating in Thanos’s arrival and 50% universal biological erasure.',
    redactions: [
      {
        label: 'SHURI PROTOCOL',
        classified: 'Neural extraction reached 98.4% completion prior to Corvus Glaive laboratory infiltration.',
      },
      {
        label: 'BIOMETRIC CASUALTIES',
        classified: '50% of deployed allied personnel disintegrated; surviving command formed 5-year containment response.',
      },
    ],
    operatives: ['black-panther', 'captain-america', 'thor', 'scarlet-witch', 'vision', 'sam-wilson', 'winter-soldier'],
  },
  {
    id: 'upstate-2023',
    code: 'INC-2023-UNY',
    title: 'UPSTATE NY 2023',
    subtitle: 'AVENGERS COMPOUND // BATTLE OF EARTH',
    date: 'OCTOBER 17, 2023',
    gps: '41.7842° N, 73.9219° W',
    x: 31,
    y: 33,
    threat: 'EXTINCTION-LEVEL',
    collateral: 'COMPOUND OBLITERATED // ZERO HOSTILE SURVIVORS',
    summary:
      'Orbital bombardment from Sanctuary II leveled Avengers HQ before Masters of the Mystic Arts opened multi-realm portals uniting restored allied forces against an alternate-2014 Thanos.',
    redactions: [
      {
        label: 'STARK NANO SNAP',
        classified: 'Mark LXXXV nanotech transfer diverted all six Stones onto Tony Stark right gauntlet.',
      },
      {
        label: 'QUANTUM CORRIDOR',
        classified: 'Time Heist Pym particle reserves exhausted; Steve Rogers executed manual timeline return protocol.',
      },
    ],
    operatives: ['iron-man', 'captain-america', 'thor', 'captain-marvel', 'spider-man', 'doctor-strange', 'ant-man', 'hulk'],
  },
  {
    id: 'kamar-taj',
    code: 'INC-2024-KTJ',
    title: 'KAMAR-TAJ',
    subtitle: 'DARKHOLD SIEGE // MULTIVERSAL SANCTUARY BREACH',
    date: 'NOVEMBER 12, 2024',
    gps: '27.7172° N, 85.3240° E',
    x: 72,
    y: 41,
    threat: 'MYSTIC',
    collateral: 'SANCTUARY WARD SHATTERED // 60+ SORCERERS LOST',
    summary:
      'Scarlet Witch penetrated Kamar-Taj’s protective barrier via mirror-surface reflection magic in pursuit of America Chavez and Book of Vishanti access.',
    redactions: [
      {
        label: 'DARKHOLD CORRUPTION',
        classified: 'Chthonian Dreamwalking telemetry detected across Earth-838 prior to Mount Wundagore collapse.',
      },
      {
        label: 'INCURSION RISK',
        classified: 'Doctor Strange third-eye astral anomaly logged following multiverse transgression.',
      },
    ],
    operatives: ['doctor-strange', 'scarlet-witch'],
  },
  {
    id: 'westview-2023',
    code: 'INC-2023-WVW',
    title: 'WESTVIEW 2023',
    subtitle: 'CMBR HEX ANOMALY // S.W.O.R.D. CONTAINMENT',
    date: 'NOVEMBER 03, 2023',
    gps: '40.6590° N, 74.3532° W',
    x: 26,
    y: 37,
    threat: 'MYSTIC',
    collateral: '3,892 CIVILIANS ENTHRALLED // WHITE VISION ACTIVATED',
    summary:
      'Spontaneous Chaos Magic probability field enveloped Westview, NJ under sit-com reality distortion while S.W.O.R.D. deployed Project Cataract synthezoid.',
    redactions: [
      {
        label: 'PROJECT CATARACT',
        classified: 'Acting Director Hayward illegally reassembled Vision carcass using drone Stark missile charge.',
      },
      {
        label: 'HARKNESS CONFRONTATION',
        classified: 'Runes cast across Hex perimeter stripped Agatha Harkness; Darkhold transferred to Maximoff.',
      },
    ],
    operatives: ['scarlet-witch', 'vision'],
  },
  {
    id: 'new-asgard',
    code: 'INC-2025-NAS',
    title: 'NEW ASGARD',
    subtitle: 'TØNSBERG SANCTUARY // SHADOW REALM INCURSION',
    date: 'JULY 08, 2025',
    gps: '60.2912° N, 5.2145° E',
    x: 52,
    y: 21,
    threat: 'MYSTIC',
    collateral: 'ASGARDIAN CHILDREN ABDUCTED // MJOLNIR REFORGED',
    summary:
      'Gorr the God Butcher summoned Shadow Monsters inside New Asgard settlement, triggering Jane Foster’s Mighty Thor emergence and Bifrost pursuit to Eternity’s altar.',
    redactions: [
      {
        label: 'NECROSWORD TRACE',
        classified: 'All-Black Necrosword shattered alongside Shadow Realm resonance; Eternity wish bypassed.',
      },
      {
        label: 'SOVEREIGNTY NOTE',
        classified: 'King Valkyrie maintains extraterrestrial diplomatic immunity under amended UN oversight.',
      },
    ],
    operatives: ['thor'],
  },
];

const THREAT_BADGE = {
  'EXTINCTION-LEVEL': {
    text: 'text-rose-300',
    border: 'border-rose-500/45',
    bg: 'bg-rose-950/50',
    pin: '#f43f5e',
  },
  GEOPOLITICAL: {
    text: 'text-amber-300',
    border: 'border-amber-500/45',
    bg: 'bg-amber-950/40',
    pin: '#f59e0b',
  },
  MYSTIC: {
    text: 'text-sky-300',
    border: 'border-sky-500/45',
    bg: 'bg-sky-950/45',
    pin: '#38bdf8',
  },
};

export function GlobalIntelModal({ onClose, onSelectHero }) {
  const [selectedId, setSelectedId] = useState(INCIDENTS[0].id);
  const [revealedMap, setRevealedMap] = useState({});

  const incident = useMemo(
    () => INCIDENTS.find((i) => i.id === selectedId) || INCIDENTS[0],
    [selectedId]
  );

  const threatStyle = THREAT_BADGE[incident.threat] || THREAT_BADGE.GEOPOLITICAL;

  const deployedOperatives = useMemo(
    () =>
      incident.operatives
        .map((id) => HEROES_DATA.find((h) => h.id === id))
        .filter(Boolean),
    [incident]
  );

  const toggleRedaction = (key) => {
    if (!revealedMap[key]) {
      soundEngine.playDecrypt?.();
    } else {
      soundEngine.playClick();
    }
    setRevealedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/90 backdrop-blur-xl"
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 10 }}
        transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl rounded-2xl border border-slate-700/60 bg-[#05080f] overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.9)]"
      >
        {/* Top Military Intelligence Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-slate-800 bg-[#070b14] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg border border-slate-700 bg-slate-900/90 flex items-center justify-center text-sky-400">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.4" />
                <ellipse cx="12" cy="12" rx="4.2" ry="9" stroke="currentColor" strokeWidth="1.1" />
                <line x1="3" y1="12" x2="21" y2="12" stroke="currentColor" strokeWidth="1.1" />
                <circle cx="12" cy="12" r="1.4" fill="currentColor" />
              </svg>
            </div>
            <div>
              <div className="font-mono-hud text-[10px] tracking-[0.28em] text-slate-400 uppercase">
                S.H.I.E.L.D. // STRATEGIC HOMELAND GEOSPATIAL ARCHIVE
              </div>
              <h2 className="font-display text-base sm:text-xl font-bold tracking-wider text-white">
                GLOBAL INCIDENT INTEL — CLEARANCE LEVEL 10
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Close Global Intel"
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main War-Room Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 max-h-[82vh] overflow-y-auto">
          {/* Left 7 Cols: Dark Tactical World Radar Map + Incident Quick Strip */}
          <div className="lg:col-span-7 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#04070d]">
            {/* World Radar Frame */}
            <div className="relative aspect-[16/9] w-full rounded-xl border border-slate-800 bg-[#03060c] overflow-hidden">
              {/* Subtle Military Coordinate Grid */}
              <div
                className="absolute inset-0 pointer-events-none opacity-35"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(56,189,248,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.12) 1px, transparent 1px)',
                  backgroundSize: '10% 12.5%',
                }}
              />

              {/* Equator & Prime Meridian lines */}
              <div className="absolute inset-x-0 top-1/2 h-px bg-sky-400/20 pointer-events-none" />
              <div className="absolute inset-y-0 left-1/2 w-px bg-sky-400/20 pointer-events-none" />

              {/* Vector Tactical World Map Continents */}
              <svg
                viewBox="0 0 1000 562"
                className="absolute inset-0 w-full h-full pointer-events-none opacity-65"
                preserveAspectRatio="none"
              >
                {/* North America */}
                <path
                  d="M115,92 L245,78 L335,120 L345,165 L292,208 L245,235 L212,258 L175,230 L142,175 L98,142 Z"
                  fill="#0c1627"
                  stroke="#1e3a5f"
                  strokeWidth="1.6"
                />
                {/* South America */}
                <path
                  d="M242,278 L312,290 L346,350 L318,432 L276,498 L250,470 L248,370 Z"
                  fill="#0c1627"
                  stroke="#1e3a5f"
                  strokeWidth="1.6"
                />
                {/* Europe */}
                <path
                  d="M465,86 L588,78 L602,145 L560,185 L495,188 L468,142 Z"
                  fill="#0c1627"
                  stroke="#1e3a5f"
                  strokeWidth="1.6"
                />
                {/* Africa */}
                <path
                  d="M468,208 L572,206 L622,262 L592,380 L542,440 L504,386 L462,288 Z"
                  fill="#0c1627"
                  stroke="#1e3a5f"
                  strokeWidth="1.6"
                />
                {/* Asia */}
                <path
                  d="M602,74 L860,82 L888,162 L818,225 L756,262 L690,266 L620,218 L602,155 Z"
                  fill="#0c1627"
                  stroke="#1e3a5f"
                  strokeWidth="1.6"
                />
                {/* Australia */}
                <path
                  d="M770,350 L862,348 L882,415 L814,435 L766,396 Z"
                  fill="#0c1627"
                  stroke="#1e3a5f"
                  strokeWidth="1.6"
                />
              </svg>

              {/* Sweeping Radar Line */}
              <motion.div
                initial={{ left: '-12%' }}
                animate={{ left: ['-12%', '112%'] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-y-0 w-24 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(56,189,248,0.14), rgba(56,189,248,0.35), transparent)',
                }}
              />

              {/* Animated Crosshair Lock Tracking Selected Coordinate Pin */}
              <motion.div
                animate={{ left: `${incident.x}%`, top: `${incident.y}%` }}
                transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10"
              >
                <div className="relative w-14 h-14 flex items-center justify-center">
                  <span className="absolute inset-0 rounded-full border border-sky-400/70 animate-ping opacity-35" />
                  <span className="w-10 h-10 rounded-full border border-sky-400/80" />
                  <span className="absolute inset-x-0 h-px bg-sky-400/70" />
                  <span className="absolute inset-y-0 w-px bg-sky-400/70" />
                </div>
              </motion.div>

              {/* Interactive Incident Coordinate Pins */}
              {INCIDENTS.map((inc) => {
                const isSel = inc.id === incident.id;
                const badge = THREAT_BADGE[inc.threat] || THREAT_BADGE.GEOPOLITICAL;
                return (
                  <button
                    key={inc.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedId(inc.id);
                    }}
                    style={{ left: `${inc.x}%`, top: `${inc.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group cursor-pointer focus:outline-none"
                  >
                    <span
                      className="block w-3 h-3 rounded-full border border-white/80 transition-transform group-hover:scale-125"
                      style={{
                        backgroundColor: badge.pin,
                        boxShadow: isSel
                          ? `0 0 16px ${badge.pin}`
                          : `0 0 8px ${badge.pin}88`,
                        transform: isSel ? 'scale(1.25)' : 'scale(1)',
                      }}
                    />
                    <span
                      className={`hidden sm:block absolute left-1/2 -translate-x-1/2 top-4 whitespace-nowrap px-1.5 py-0.5 rounded font-mono-hud text-[9px] tracking-wider border transition-opacity ${
                        isSel
                          ? 'opacity-100 bg-black/90 text-white border-sky-400/60'
                          : 'opacity-70 group-hover:opacity-100 bg-black/75 text-slate-300 border-slate-700'
                      }`}
                    >
                      {inc.title}
                    </span>
                  </button>
                );
              })}

              {/* Top-Left Live GPS Telemetry */}
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-black/85 border border-slate-700/80 font-mono-hud text-[10px] text-sky-300 pointer-events-none">
                LOCK // {incident.gps}
              </div>
            </div>

            {/* Selector Grid Under Map */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
              {INCIDENTS.map((inc) => {
                const isSel = inc.id === incident.id;
                return (
                  <button
                    key={inc.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedId(inc.id);
                    }}
                    className={`px-3 py-2 rounded-lg border text-left transition-all cursor-pointer font-mono-hud ${
                      isSel
                        ? 'bg-slate-800/90 border-sky-400/60 text-white'
                        : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-[9px] tracking-widest text-slate-500">{inc.code}</div>
                    <div className="text-[11px] font-bold truncate mt-0.5">{inc.title}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 5 Cols: Level 10 Declassified Dossier */}
          <div className="lg:col-span-5 p-5 sm:p-6 bg-[#060a12] flex flex-col justify-between gap-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="font-mono-hud text-[11px] tracking-[0.2em] text-slate-400">
                  {incident.code} // {incident.date}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded border font-mono-hud text-[10px] font-bold tracking-widest ${threatStyle.text} ${threatStyle.border} ${threatStyle.bg}`}
                >
                  {incident.threat}
                </span>
              </div>

              <h3 className="font-display text-xl sm:text-2xl font-black text-white">
                {incident.title}
              </h3>
              <p className="font-mono-hud text-xs text-sky-400 tracking-wider mt-0.5">
                {incident.subtitle}
              </p>

              {/* GPS & Collateral Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 my-4 font-mono-hud text-[10px]">
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                  <div className="text-slate-500">COORDINATES</div>
                  <div className="text-slate-200 mt-0.5">{incident.gps}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                  <div className="text-slate-500">COLLATERAL ESTIMATE</div>
                  <div className="text-slate-200 mt-0.5">{incident.collateral}</div>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-5">
                {incident.summary}
              </p>

              {/* Click-to-Declassify [REDACTED] Intel Lines */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between font-mono-hud text-[10px] tracking-widest text-slate-400">
                  <span>CLASSIFIED ANNEX</span>
                  <span className="text-sky-400">CLICK BAR TO DECLASSIFY</span>
                </div>
                {incident.redactions.map((item, idx) => {
                  const key = `${incident.id}-${idx}`;
                  const isRevealed = Boolean(revealedMap[key]);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleRedaction(key)}
                      className="w-full text-left p-3 rounded-lg border border-slate-800 bg-slate-950 hover:border-slate-700 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between font-mono-hud text-[10px] tracking-widest text-slate-400 mb-1">
                        <span>{item.label}</span>
                        <span className={isRevealed ? 'text-emerald-400' : 'text-rose-400'}>
                          {isRevealed ? 'DECLASSIFIED' : '[REDACTED]'}
                        </span>
                      </div>
                      {isRevealed ? (
                        <p className="text-xs text-slate-200 leading-relaxed font-mono-hud">
                          {item.classified}
                        </p>
                      ) : (
                        <div className="h-5 w-full rounded bg-slate-800 flex items-center px-2 overflow-hidden">
                          <span className="font-mono-hud text-[10px] tracking-[0.25em] text-slate-600 select-none">
                            ████████████████████████████
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clickable Deployed Operatives */}
            <div className="pt-4 border-t border-slate-800">
              <div className="font-mono-hud text-[10px] tracking-widest text-slate-400 uppercase mb-2.5">
                DEPLOYED OPERATIVES ({deployedOperatives.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {deployedOperatives.map((hero) => (
                  <button
                    key={hero.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectHero(hero);
                    }}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-mono-hud text-slate-200 hover:text-white transition-all cursor-pointer"
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: hero.theme.primary }}
                    />
                    <span>{hero.alias}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
