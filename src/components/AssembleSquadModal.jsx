import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  ShieldAlert,
  X,
  Plus,
  Trash2,
  Wand2,
  Swords,
  CheckCircle2,
} from 'lucide-react';
import { HEROES_DATA } from '../data/heroesData';
import { HeroPortrait } from './HeroArtwork';
import { soundEngine } from '../utils/soundEngine';

const BOSSES = [
  {
    id: 'thanos',
    name: 'Thanos',
    title: 'The Mad Titan (Four Stones)',
    benchmark: 2180,
    color: '#a855f7',
    weakness: 'Requires high Energy Projection + Tank frontline + Mystic disruption.',
  },
  {
    id: 'ultron',
    name: 'Ultron',
    title: 'Vibranium Prime Hive-Mind',
    benchmark: 1840,
    color: '#ef4444',
    weakness: 'Vulnerable to high Intelligence Strategists and Mind/Energy surges.',
  },
  {
    id: 'hela',
    name: 'Hela',
    title: 'Asgardian Goddess of Death',
    benchmark: 2050,
    color: '#10b981',
    weakness: 'Requires Cosmic/Omega Striker burst and Asgardian/Mystic counters.',
  },
  {
    id: 'doom',
    name: 'Doctor Doom',
    title: 'Multiversal Arcane Sovereign',
    benchmark: 2260,
    color: '#22c55e',
    weakness: 'Demands full 4-role tactical balance and elite Mystic + Genius synergy.',
  },
];

const ROLES = ['Tank', 'Strategist', 'Striker', 'Mystic'];

function computeSynergies(squad) {
  const ids = new Set(squad.map((h) => h.id));
  const synergies = [];

  if (ids.has('iron-man') && ids.has('captain-america') && ids.has('thor')) {
    synergies.push({ name: 'Big Three Synergy', bonusPct: 15, desc: 'Iron Man + Cap + Thor core leadership' });
  }
  if (
    (ids.has('shang-chi') && ids.has('doctor-strange')) ||
    (ids.has('doctor-strange') && ids.has('scarlet-witch'))
  ) {
    synergies.push({ name: 'Mystic Mastery', bonusPct: 10, desc: 'Combined Mystic Arts & Ten Rings resonance' });
  }
  const wakandaCount = ['black-panther', 'winter-soldier', 'sam-wilson'].filter((id) =>
    ids.has(id)
  ).length;
  if (wakandaCount >= 2) {
    synergies.push({ name: 'Wakandan Vanguard', bonusPct: 12, desc: 'Coordinated Vibranium strike protocols' });
  }
  if (ids.has('wolverine') && ids.has('deadpool')) {
    synergies.push({ name: 'Adamantium & Maximum Effort', bonusPct: 12, desc: 'Unstoppable healing-factor duo' });
  }
  const origSixCount = [
    'iron-man',
    'captain-america',
    'thor',
    'hulk',
    'black-widow',
    'hawkeye',
  ].filter((id) => ids.has(id)).length;
  if (origSixCount >= 4) {
    synergies.push({ name: 'Avengers 2012 Legacy', bonusPct: 14, desc: '4+ Founding Avengers battle-tested bond' });
  }
  const streetCount = ['spider-man', 'daredevil', 'ant-man'].filter((id) =>
    ids.has(id)
  ).length;
  if (streetCount >= 2) {
    synergies.push({ name: 'Street-Level Ambush', bonusPct: 8, desc: 'High-agility urban infiltration unit' });
  }

  return synergies;
}

export function AssembleSquadModal({ onClose }) {
  const [squadIds, setSquadIds] = useState([
    'iron-man',
    'captain-america',
    'thor',
    'doctor-strange',
  ]);
  const [selectedBossId, setSelectedBossId] = useState('thanos');
  const [simulating, setSimulating] = useState(false);
  const [simResult, setSimResult] = useState(null);

  const squad = useMemo(
    () => squadIds.map((id) => HEROES_DATA.find((h) => h.id === id)).filter(Boolean),
    [squadIds]
  );

  const boss = useMemo(
    () => BOSSES.find((b) => b.id === selectedBossId) || BOSSES[0],
    [selectedBossId]
  );

  const synergies = useMemo(() => computeSynergies(squad), [squad]);

  const roleCounts = useMemo(() => {
    const counts = { Tank: 0, Strategist: 0, Striker: 0, Mystic: 0 };
    squad.forEach((h) => {
      const r = h.tactical?.role || 'Striker';
      counts[r] = (counts[r] || 0) + 1;
    });
    return counts;
  }, [squad]);

  const basePower = useMemo(
    () =>
      squad.reduce(
        (acc, h) => acc + Object.values(h.stats).reduce((s, v) => s + v, 0),
        0
      ),
    [squad]
  );

  const synergyMultiplier = useMemo(() => {
    const pct = synergies.reduce((sum, s) => sum + s.bonusPct, 0);
    return 1 + pct / 100;
  }, [synergies]);

  const roleBalanceBonus = useMemo(() => {
    const covered = ROLES.filter((r) => roleCounts[r] > 0).length;
    return covered * 45;
  }, [roleCounts]);

  const combinedPower = Math.round(basePower * synergyMultiplier + roleBalanceBonus);

  const toggleHero = (id) => {
    soundEngine.playClick();
    setSimResult(null);
    setSquadIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 5) return prev;
      return [...prev, id];
    });
  };

  const handleAutoFill = () => {
    soundEngine.playClick();
    setSimResult(null);
    setSquadIds([
      'iron-man',
      'captain-america',
      'thor',
      'doctor-strange',
      'scarlet-witch',
    ]);
  };

  const handleSimulateThreat = () => {
    if (squad.length === 0) return;
    soundEngine.playDossierReveal();
    setSimulating(true);
    setSimResult(null);

    setTimeout(() => {
      const ratio = combinedPower / boss.benchmark;
      const winProb = Math.max(8, Math.min(99, Math.round(ratio * 58 + (synergies.length * 4))));
      const mvp = [...squad].sort((a, b) => {
        const ta = Object.values(a.stats).reduce((s, v) => s + v, 0);
        const tb = Object.values(b.stats).reduce((s, v) => s + v, 0);
        return tb - ta;
      })[0];

      setSimResult({
        winProb,
        victory: winProb >= 55,
        mvp,
        coveredRoles: ROLES.filter((r) => roleCounts[r] > 0).length,
      });
      setSimulating(false);
    }, 850);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 18 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-6xl rounded-3xl hud-glass border border-sky-400/35 overflow-hidden my-auto max-h-[92vh] overflow-y-auto shadow-[0_30px_90px_-15px_rgba(56,189,248,0.35)]"
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-4 border-b border-white/10 bg-[#050811]/95 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center">
              <Users className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-black tracking-wider text-white">
                ASSEMBLE SQUAD // BOSS SIMULATOR
              </h2>
              <p className="font-mono-hud text-[10px] tracking-[0.22em] text-slate-400 uppercase">
                SELECT UP TO 5 AVENGERS ({squad.length}/5 DEPLOYED)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAutoFill}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-xs font-mono-hud text-amber-200 cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>AUTO-ASSEMBLE</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSquadIds([]);
                setSimResult(null);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-mono-hud text-slate-300 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>CLEAR</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              aria-label="Close Squad Builder"
              className="p-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-6">
          {/* 5-Slot Active Squad Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {Array.from({ length: 5 }).map((_, idx) => {
              const member = squad[idx];
              if (!member) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="h-36 rounded-2xl border border-dashed border-white/15 bg-black/30 flex flex-col items-center justify-center text-slate-500 font-mono-hud text-xs"
                  >
                    <Plus className="w-5 h-5 mb-1 opacity-50" />
                    <span>SLOT 0{idx + 1}</span>
                  </div>
                );
              }
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => toggleHero(member.id)}
                  className="group relative h-36 rounded-2xl border overflow-hidden text-left cursor-pointer"
                  style={{
                    borderColor: member.theme.primary,
                    boxShadow: `0 10px 26px -10px ${member.theme.glow}`,
                  }}
                >
                  <HeroPortrait
                    hero={member}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
                  <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/75 border border-white/15 font-mono-hud text-[9px] text-slate-300">
                    {member.tactical?.role || 'Striker'}
                  </span>
                  <div className="absolute bottom-2 left-2.5 right-2.5">
                    <div className="font-display text-xs font-bold text-white truncate">
                      {member.alias}
                    </div>
                    <div className="font-mono-hud text-[9px] text-rose-300 opacity-0 group-hover:opacity-100 transition-opacity">
                      CLICK TO REMOVE
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Squad Power, Role Balance, Synergies & Boss Battle */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Telemetry & Synergies */}
            <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-black/40 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-mono-hud text-[10px] tracking-[0.25em] text-slate-400 uppercase">
                    COMBINED SQUAD POWER RATING
                  </div>
                  <div className="font-display text-3xl font-black text-sky-300">
                    {combinedPower.toLocaleString()}{' '}
                    <span className="text-xs font-mono-hud text-slate-400">
                      (BASE {basePower})
                    </span>
                  </div>
                </div>
                <div className="text-right font-mono-hud text-xs text-emerald-300">
                  +{Math.round((synergyMultiplier - 1) * 100)}% SYNERGY
                </div>
              </div>

              {/* Role Balance Meter */}
              <div>
                <div className="font-mono-hud text-[10px] tracking-[0.25em] text-slate-400 uppercase mb-2">
                  ROLE BALANCE COVERAGE
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {ROLES.map((role) => {
                    const count = roleCounts[role] || 0;
                    return (
                      <div
                        key={role}
                        className={`px-2.5 py-2 rounded-xl border text-center font-mono-hud text-[11px] ${
                          count > 0
                            ? 'bg-sky-500/15 border-sky-400/50 text-sky-200'
                            : 'bg-white/[0.02] border-white/10 text-slate-500'
                        }`}
                      >
                        <div className="font-bold">{role}</div>
                        <div className="text-[10px]">x{count}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Active Team Synergies */}
              <div>
                <div className="font-mono-hud text-[10px] tracking-[0.25em] text-slate-400 uppercase mb-2">
                  ACTIVE TEAM SYNERGIES
                </div>
                {synergies.length > 0 ? (
                  <div className="space-y-2">
                    {synergies.map((syn) => (
                      <div
                        key={syn.name}
                        className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/35 text-xs"
                      >
                        <div>
                          <span className="font-display font-bold text-emerald-200">
                            {syn.name}
                          </span>
                          <span className="text-slate-400 ml-2 hidden sm:inline">
                            — {syn.desc}
                          </span>
                        </div>
                        <span className="font-mono-hud font-bold text-emerald-300">
                          +{syn.bonusPct}%
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 font-mono-hud">
                    Pair iconic allies (e.g., Iron Man + Cap + Thor, Shang-Chi + Strange, Wolverine + Deadpool) to unlock team synergies.
                  </p>
                )}
              </div>
            </div>

            {/* Right: Boss Battle Threat Simulator */}
            <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-black/40 p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="font-mono-hud text-[10px] tracking-[0.25em] text-slate-400 uppercase mb-2">
                  SELECT OMEGA-LEVEL BOSS THREAT
                </div>
                <div className="grid grid-cols-2 gap-2.5 mb-4">
                  {BOSSES.map((b) => {
                    const active = b.id === selectedBossId;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setSelectedBossId(b.id);
                          setSimResult(null);
                        }}
                        className="text-left px-3.5 py-2.5 rounded-xl border transition-all cursor-pointer"
                        style={{
                          borderColor: active ? b.color : 'rgba(255,255,255,0.1)',
                          backgroundColor: active ? `${b.color}22` : 'rgba(255,255,255,0.03)',
                        }}
                      >
                        <div className="font-display text-sm font-bold text-white">
                          {b.name}
                        </div>
                        <div className="font-mono-hud text-[10px] text-slate-400 truncate">
                          {b.title}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={squad.length === 0 || simulating}
                  onClick={handleSimulateThreat}
                  className="w-full py-3 rounded-xl font-display text-sm font-black tracking-widest uppercase flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-40"
                  style={{
                    background: `linear-gradient(90deg, ${boss.color}, #38bdf8)`,
                    color: '#03050a',
                    boxShadow: `0 0 28px ${boss.color}55`,
                  }}
                >
                  <Swords className="w-4 h-4" />
                  <span>
                    {simulating ? 'RUNNING TACTICAL SIMULATION...' : `SIMULATE THREAT: VS ${boss.name.toUpperCase()}`}
                  </span>
                </button>
              </div>

              {simResult ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-2xl border p-4 ${
                    simResult.victory
                      ? 'bg-emerald-500/10 border-emerald-400/45'
                      : 'bg-rose-500/10 border-rose-400/45'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-display text-base font-black text-white flex items-center gap-2">
                      {simResult.victory ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <ShieldAlert className="w-5 h-5 text-rose-400" />
                      )}
                      {simResult.victory
                        ? `SQUAD VICTORY PROJECTED`
                        : `THREAT OVERWHELMING — REINFORCE`}
                    </span>
                    <span className="font-display text-xl font-black text-white">
                      {simResult.winProb}% WIN
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    MVP: <strong className="text-white">{simResult.mvp?.alias}</strong> | Roles Covered: {simResult.coveredRoles}/4 | {boss.weakness}
                  </p>
                </motion.div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs text-slate-400 font-mono-hud">
                  TARGET INTEL ({boss.name.toUpperCase()}): {boss.weakness}
                </div>
              )}
            </div>
          </div>

          {/* 22-Hero Quick Roster Selector */}
          <div>
            <div className="font-mono-hud text-[10px] tracking-[0.25em] text-slate-400 uppercase mb-3">
              ALL 22 HEROES — CLICK TO ADD OR REMOVE FROM SQUAD
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
              {HEROES_DATA.map((h) => {
                const selected = squadIds.includes(h.id);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => toggleHero(h.id)}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                      selected
                        ? 'bg-sky-500/20 border-sky-400 text-white'
                        : 'bg-black/40 border-white/10 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    <div
                      className="w-9 h-9 rounded-lg overflow-hidden shrink-0 border"
                      style={{ borderColor: h.theme.primary }}
                    >
                      <HeroPortrait hero={h} className="w-full h-full object-cover object-top" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-tech text-xs font-bold truncate">
                        {h.alias}
                      </div>
                      <div className="font-mono-hud text-[9px] text-slate-400">
                        {h.tactical?.role || 'Striker'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
