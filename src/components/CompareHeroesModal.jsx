import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Swords, Shuffle, Trophy, X, Sparkles, ArrowRight } from 'lucide-react';
import { HEROES_DATA } from '../data/heroesData';
import { HeroPortrait } from './HeroArtwork';
import { soundEngine } from '../utils/soundEngine';

const STAT_KEYS = [
  { key: 'strength', label: 'STR' },
  { key: 'speed', label: 'SPD' },
  { key: 'intelligence', label: 'INT' },
  { key: 'combat', label: 'CMB' },
  { key: 'energy', label: 'NRG' },
];

const STAT_FULL_LABELS = {
  strength: 'Strength',
  speed: 'Speed',
  intelligence: 'Intelligence',
  combat: 'Combat Skill',
  energy: 'Energy Projection',
};

function radarPoints(stats, radius = 92, cx = 130, cy = 130) {
  return STAT_KEYS.map(({ key }, i) => {
    const val = (stats[key] || 0) / 100;
    const angle = (i / STAT_KEYS.length) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(angle) * radius * val;
    const y = cy + Math.sin(angle) * radius * val;
    return { x, y };
  });
}

export function CompareHeroesModal({ onClose, onLaunchHero }) {
  const [heroAId, setHeroAId] = useState('iron-man');
  const [heroBId, setHeroBId] = useState('thor');

  const heroA = useMemo(
    () => HEROES_DATA.find((h) => h.id === heroAId) || HEROES_DATA[0],
    [heroAId]
  );
  const heroB = useMemo(
    () => HEROES_DATA.find((h) => h.id === heroBId) || HEROES_DATA[2],
    [heroBId]
  );

  const totalA = useMemo(
    () => Object.values(heroA.stats).reduce((sum, v) => sum + v, 0),
    [heroA]
  );
  const totalB = useMemo(
    () => Object.values(heroB.stats).reduce((sum, v) => sum + v, 0),
    [heroB]
  );

  const winner =
    totalA === totalB ? null : totalA > totalB ? heroA : heroB;

  const ptsA = useMemo(() => radarPoints(heroA.stats), [heroA]);
  const ptsB = useMemo(() => radarPoints(heroB.stats), [heroB]);

  const handleRandomize = () => {
    soundEngine.playClick();
    const i1 = Math.floor(Math.random() * HEROES_DATA.length);
    let i2 = Math.floor(Math.random() * HEROES_DATA.length);
    if (i2 === i1) i2 = (i1 + 1) % HEROES_DATA.length;
    setHeroAId(HEROES_DATA[i1].id);
    setHeroBId(HEROES_DATA[i2].id);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 18 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 12 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl rounded-3xl hud-glass border border-sky-400/35 overflow-hidden my-auto max-h-[92vh] overflow-y-auto shadow-[0_30px_90px_-15px_rgba(56,189,248,0.35)]"
      >
        {/* Header Bar */}
        <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-4 border-b border-white/10 bg-[#050811]/95 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/40 flex items-center justify-center">
              <Swords className="w-5 h-5 text-sky-300" />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-black tracking-wider text-white">
                ASSEMBLE // VERSUS SIMULATION
              </h2>
              <p className="font-mono-hud text-[10px] tracking-[0.22em] text-slate-400 uppercase">
                S.H.I.E.L.D. COMBAT TELEMETRY COMPARISON
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRandomize}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-mono-hud text-slate-200 cursor-pointer transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5 text-sky-400" />
              <span>RANDOM MATCHUP</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              aria-label="Close versus simulation"
              className="p-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-6">
          {/* Fighter Selectors + VS Portraits */}
          <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
            {/* Hero A Card */}
            <div
              className="md:col-span-5 rounded-2xl border p-4 bg-black/40"
              style={{
                borderColor: `${heroA.theme.primary}66`,
                boxShadow: `inset 0 0 28px ${heroA.theme.primary}22`,
              }}
            >
              <select
                value={heroA.id}
                onChange={(e) => {
                  soundEngine.playClick();
                  setHeroAId(e.target.value);
                }}
                aria-label="Select Challenger A"
                className="w-full mb-3 px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-sm font-display font-bold text-white focus:outline-none focus:border-sky-400 cursor-pointer"
              >
                {HEROES_DATA.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.alias} ({h.realName})
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-4">
                <div
                  className="w-24 h-24 rounded-2xl overflow-hidden border shrink-0"
                  style={{ borderColor: heroA.theme.primary }}
                >
                  <HeroPortrait hero={heroA} className="w-full h-full object-cover object-top" />
                </div>
                <div className="min-w-0">
                  <span
                    className="font-mono-hud text-[10px] tracking-widest uppercase"
                    style={{ color: heroA.theme.accent }}
                  >
                    {heroA.category}
                  </span>
                  <h3 className="font-display text-xl font-black text-white truncate">
                    {heroA.alias}
                  </h3>
                  <p className="font-mono-hud text-xs text-slate-400">
                    TOTAL POWER: <strong className="text-white">{totalA}</strong> / 500
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onLaunchHero(heroA);
                    }}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-mono-hud uppercase tracking-wider hover:underline cursor-pointer"
                    style={{ color: heroA.theme.primary }}
                  >
                    <span>OPEN DOSSIER</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* VS Center Badge */}
            <div className="md:col-span-1 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-500/25 to-rose-500/25 border border-white/25 flex items-center justify-center font-display font-black text-sm text-white shadow-[0_0_25px_rgba(56,189,248,0.3)]">
                VS
              </div>
            </div>

            {/* Hero B Card */}
            <div
              className="md:col-span-5 rounded-2xl border p-4 bg-black/40"
              style={{
                borderColor: `${heroB.theme.primary}66`,
                boxShadow: `inset 0 0 28px ${heroB.theme.primary}22`,
              }}
            >
              <select
                value={heroB.id}
                onChange={(e) => {
                  soundEngine.playClick();
                  setHeroBId(e.target.value);
                }}
                aria-label="Select Challenger B"
                className="w-full mb-3 px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-sm font-display font-bold text-white focus:outline-none focus:border-sky-400 cursor-pointer"
              >
                {HEROES_DATA.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.alias} ({h.realName})
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-4">
                <div
                  className="w-24 h-24 rounded-2xl overflow-hidden border shrink-0"
                  style={{ borderColor: heroB.theme.primary }}
                >
                  <HeroPortrait hero={heroB} className="w-full h-full object-cover object-top" />
                </div>
                <div className="min-w-0">
                  <span
                    className="font-mono-hud text-[10px] tracking-widest uppercase"
                    style={{ color: heroB.theme.accent }}
                  >
                    {heroB.category}
                  </span>
                  <h3 className="font-display text-xl font-black text-white truncate">
                    {heroB.alias}
                  </h3>
                  <p className="font-mono-hud text-xs text-slate-400">
                    TOTAL POWER: <strong className="text-white">{totalB}</strong> / 500
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onLaunchHero(heroB);
                    }}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-mono-hud uppercase tracking-wider hover:underline cursor-pointer"
                    style={{ color: heroB.theme.primary }}
                  >
                    <span>OPEN DOSSIER</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Radar Chart + Stat Bars */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Overlapping SVG Radar Chart */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/35 p-4">
              <svg viewBox="0 0 260 260" className="w-60 h-60 sm:w-64 sm:h-64">
                {[0.25, 0.5, 0.75, 1].map((scale) => {
                  const ringPts = STAT_KEYS.map((_, i) => {
                    const ang = (i / STAT_KEYS.length) * Math.PI * 2 - Math.PI / 2;
                    return `${130 + Math.cos(ang) * 92 * scale},${130 + Math.sin(ang) * 92 * scale}`;
                  }).join(' ');
                  return (
                    <polygon
                      key={scale}
                      points={ringPts}
                      fill="none"
                      stroke="rgba(148,163,184,0.18)"
                      strokeWidth="1"
                    />
                  );
                })}
                {STAT_KEYS.map(({ label }, i) => {
                  const ang = (i / STAT_KEYS.length) * Math.PI * 2 - Math.PI / 2;
                  const x2 = 130 + Math.cos(ang) * 92;
                  const y2 = 130 + Math.sin(ang) * 92;
                  const lx = 130 + Math.cos(ang) * 112;
                  const ly = 130 + Math.sin(ang) * 112;
                  return (
                    <g key={label}>
                      <line x1="130" y1="130" x2={x2} y2={y2} stroke="rgba(148,163,184,0.22)" />
                      <text
                        x={lx}
                        y={ly + 4}
                        textAnchor="middle"
                        fill="#cbd5e1"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight="700"
                      >
                        {label}
                      </text>
                    </g>
                  );
                })}

                {/* Hero A Polygon */}
                <motion.polygon
                  animate={{
                    points: ptsA.map((p) => `${p.x},${p.y}`).join(' '),
                  }}
                  transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                  fill={`${heroA.theme.primary}44`}
                  stroke={heroA.theme.primary}
                  strokeWidth="2.5"
                />

                {/* Hero B Polygon */}
                <motion.polygon
                  animate={{
                    points: ptsB.map((p) => `${p.x},${p.y}`).join(' '),
                  }}
                  transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                  fill={`${heroB.theme.primary}38`}
                  stroke={heroB.theme.primary}
                  strokeWidth="2.5"
                  strokeDasharray="5 3"
                />
              </svg>

              <div className="flex items-center gap-5 text-xs font-mono-hud mt-1">
                <span className="flex items-center gap-2 text-slate-200">
                  <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: heroA.theme.primary }} />
                  {heroA.alias}
                </span>
                <span className="flex items-center gap-2 text-slate-200">
                  <span
                    className="w-3 h-3 rounded-sm border border-dashed"
                    style={{ backgroundColor: `${heroB.theme.primary}88`, borderColor: heroB.theme.primary }}
                  />
                  {heroB.alias}
                </span>
              </div>
            </div>

            {/* Opposing Stat Comparison Bars */}
            <div className="lg:col-span-7 space-y-3.5 rounded-2xl border border-white/10 bg-black/35 p-5">
              {STAT_KEYS.map(({ key }) => {
                const valA = heroA.stats[key];
                const valB = heroB.stats[key];
                return (
                  <div key={key}>
                    <div className="flex items-center justify-between text-xs font-mono-hud mb-1">
                      <span
                        className="font-bold"
                        style={{ color: valA >= valB ? heroA.theme.accent : '#94a3b8' }}
                      >
                        {valA}
                      </span>
                      <span className="text-[11px] tracking-widest text-slate-300 uppercase">
                        {STAT_FULL_LABELS[key]}
                      </span>
                      <span
                        className="font-bold"
                        style={{ color: valB >= valA ? heroB.theme.accent : '#94a3b8' }}
                      >
                        {valB}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 h-2.5">
                      <div className="bg-slate-900 rounded-l-full overflow-hidden flex justify-end border border-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${valA}%` }}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                          className="h-full rounded-l-full"
                          style={{
                            backgroundColor: heroA.theme.primary,
                            boxShadow: `0 0 10px ${heroA.theme.primary}`,
                          }}
                        />
                      </div>
                      <div className="bg-slate-900 rounded-r-full overflow-hidden flex justify-start border border-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${valB}%` }}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                          className="h-full rounded-r-full"
                          style={{
                            backgroundColor: heroB.theme.primary,
                            boxShadow: `0 0 10px ${heroB.theme.primary}`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tactical Matchup Winner Banner */}
          <div
            className="rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4"
            style={{
              borderColor: winner ? `${winner.theme.primary}77` : 'rgba(56,189,248,0.45)',
              background: winner
                ? `linear-gradient(90deg, ${winner.theme.primary}24, rgba(5,8,17,0.92))`
                : 'rgba(15, 23, 42, 0.7)',
            }}
          >
            <div className="flex items-center gap-3.5">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center border shrink-0"
                style={{
                  borderColor: winner ? winner.theme.primary : '#38bdf8',
                  backgroundColor: winner ? `${winner.theme.primary}22` : 'rgba(56,189,248,0.15)',
                }}
              >
                <Trophy
                  className="w-5 h-5"
                  style={{ color: winner ? winner.theme.accent : '#7dd3fc' }}
                />
              </div>
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.28em] text-slate-400 uppercase">
                  SIMULATION VERDICT
                </p>
                <h4 className="font-display text-lg sm:text-xl font-black text-white flex items-center gap-2">
                  {winner ? (
                    <>
                      <span>TACTICAL WINNER: {winner.alias.toUpperCase()}</span>
                      <Sparkles className="w-4 h-4" style={{ color: winner.theme.primary }} />
                    </>
                  ) : (
                    <span>DEADLOCK TIE // EVEN MATCHUP ({totalA} PTS)</span>
                  )}
                </h4>
              </div>
            </div>

            <div className="font-mono-hud text-xs text-slate-300">
              {winner
                ? `EDGE: +${Math.abs(totalA - totalB)} COMBINED POWER POINTS`
                : 'BOTH HEROES EQUAL IN OVERALL COMBAT RATING'}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
