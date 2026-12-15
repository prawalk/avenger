import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { HEROES_DATA } from '../data/heroesData';
import { HeroPortrait } from './HeroArtwork';
import { soundEngine } from '../utils/soundEngine';

const CHAMFER_STYLE = {
  clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)',
};

const BOSSES = [
  {
    id: 'thanos',
    name: 'Thanos',
    title: 'THE MAD TITAN // FOUR STONES',
    image: '/images/bosses/thanos.jpg',
    maxHp: 4600,
    attackDamage: 240,
    benchmark: 2180,
    color: '#a855f7',
    accent: '#e9d5ff',
    attackName: 'Power Stone Meteor Strike',
    weakness: 'High Energy Projection + Tank frontline + Mystic disruption.',
  },
  {
    id: 'ultron',
    name: 'Ultron',
    title: 'VIBRANIUM PRIME // HIVE-MIND',
    image: '/images/bosses/ultron.jpg',
    maxHp: 3900,
    attackDamage: 205,
    benchmark: 1840,
    color: '#ef4444',
    accent: '#fecaca',
    attackName: 'Crimson Repulsor Volley',
    weakness: 'Genius Strategists and sustained Vibranium-piercing energy.',
  },
  {
    id: 'hela',
    name: 'Hela',
    title: 'GODDESS OF DEATH // ASGARD',
    image: '/images/bosses/hela.jpg',
    maxHp: 4300,
    attackDamage: 225,
    benchmark: 2050,
    color: '#10b981',
    accent: '#a7f3d0',
    attackName: 'Obsidian Necrosword Barrage',
    weakness: 'Cosmic/Omega Striker burst and coordinated Asgardian/Mystic counters.',
  },
  {
    id: 'doctor-doom',
    name: 'Doctor Doom',
    title: 'MULTIVERSAL ARCANE SOVEREIGN',
    image: '/images/bosses/doctor-doom.jpg',
    maxHp: 4850,
    attackDamage: 250,
    benchmark: 2260,
    color: '#22c55e',
    accent: '#bbf7d0',
    attackName: 'Latverian Arcane Storm',
    weakness: 'Full 4-role tactical balance and elite Mystic + Genius synergy.',
  },
];

const ROLES = ['Tank', 'Strategist', 'Striker', 'Mystic'];

// Custom sharp Stark tactical SVG emblems (zero childish icons)
function StarkHexEmblem({ className = 'w-5 h-5', color = '#38bdf8' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none">
      <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" stroke={color} strokeWidth="2" />
      <polygon points="16,8 22,12 22,20 16,24 10,20 10,12" stroke={color} strokeWidth="1.5" opacity="0.7" />
      <circle cx="16" cy="16" r="2.5" fill={color} />
    </svg>
  );
}

function StarkReticleIcon({ className = 'w-4 h-4', color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <circle cx="12" cy="12" r="8" stroke={color} strokeWidth="1.8" strokeDasharray="4 2" />
      <line x1="12" y1="1" x2="12" y2="6" stroke={color} strokeWidth="1.8" />
      <line x1="12" y1="18" x2="12" y2="23" stroke={color} strokeWidth="1.8" />
      <line x1="1" y1="12" x2="6" y2="12" stroke={color} strokeWidth="1.8" />
      <line x1="18" y1="12" x2="23" y2="12" stroke={color} strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2" fill={color} />
    </svg>
  );
}

function StarkDeployIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 12h8M12 8v8" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function StarkPurgeIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <polygon points="4,4 20,4 18,20 6,20" stroke="currentColor" strokeWidth="1.8" />
      <line x1="9" y1="9" x2="15" y2="15" stroke="currentColor" strokeWidth="1.8" />
      <line x1="15" y1="9" x2="9" y2="15" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function computeSynergies(squad) {
  const ids = new Set(squad.map((h) => h.id));
  const synergies = [];

  if (ids.has('iron-man') && ids.has('captain-america') && ids.has('thor')) {
    synergies.push({ name: 'Big Three Synergy', bonusPct: 15, desc: 'Iron Man + Cap + Thor command link' });
  }
  if (
    (ids.has('shang-chi') && ids.has('doctor-strange')) ||
    (ids.has('doctor-strange') && ids.has('scarlet-witch'))
  ) {
    synergies.push({ name: 'Mystic Mastery', bonusPct: 10, desc: 'Mystic Arts & Ten Rings resonance' });
  }
  const wakandaCount = ['black-panther', 'winter-soldier', 'sam-wilson'].filter((id) =>
    ids.has(id)
  ).length;
  if (wakandaCount >= 2) {
    synergies.push({ name: 'Wakandan Vanguard', bonusPct: 12, desc: 'Coordinated Vibranium strike protocol' });
  }
  if (ids.has('wolverine') && ids.has('deadpool')) {
    synergies.push({ name: 'Adamantium & Maximum Effort', bonusPct: 12, desc: 'Mutant healing-factor synergy' });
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
    synergies.push({ name: 'Avengers 2012 Legacy', bonusPct: 14, desc: '4+ Founding Avengers bond' });
  }
  const streetCount = ['spider-man', 'daredevil', 'ant-man'].filter((id) =>
    ids.has(id)
  ).length;
  if (streetCount >= 2) {
    synergies.push({ name: 'Street-Level Ambush', bonusPct: 8, desc: 'High-agility urban infiltration' });
  }

  return synergies;
}

function heroAttackFlavor(hero) {
  switch (hero.id) {
    case 'iron-man':
      return { style: 'beam', verb: 'fires Mark LXXXV Repulsor' };
    case 'thor':
      return { style: 'lightning', verb: 'calls Stormbreaker lightning' };
    case 'doctor-strange':
      return { style: 'mandala', verb: 'unleashes Eldritch Mandala' };
    case 'black-panther':
      return { style: 'shockwave', verb: 'discharges Vibranium Kinetic Wave' };
    case 'scarlet-witch':
      return { style: 'hex', verb: 'warps reality with Chaos Hex' };
    case 'captain-america':
    case 'sam-wilson':
      return { style: 'shield', verb: 'hurls Vibranium Shield' };
    case 'hulk':
      return { style: 'shockwave', verb: 'delivers Gamma Smash' };
    case 'shang-chi':
      return { style: 'rings', verb: 'launches The Ten Rings' };
    case 'wolverine':
    case 'deadpool':
      return { style: 'slash', verb: 'rushes with Adamantium strikes' };
    default:
      return { style: 'bolt', verb: 'executes tactical strike' };
  }
}

export function AssembleSquadModal({ onClose }) {
  const [phase, setPhase] = useState('warroom'); // 'warroom' | 'battle' | 'debrief'
  const [squadIds, setSquadIds] = useState([
    'iron-man',
    'captain-america',
    'thor',
    'doctor-strange',
    'scarlet-witch',
  ]);
  const [selectedBossId, setSelectedBossId] = useState('thanos');

  // Live Battle React Display State
  const [battleState, setBattleState] = useState(null);
  const [combatLog, setCombatLog] = useState([]);
  const [floaters, setFloaters] = useState([]);
  const [shakeClass, setShakeClass] = useState('');
  const [bulletTimeFlash, setBulletTimeFlash] = useState(false);

  const canvasRef = useRef(null);
  const engineRef = useRef(null);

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

  const synergyPct = useMemo(
    () => synergies.reduce((sum, s) => sum + s.bonusPct, 0),
    [synergies]
  );
  const roleBalanceBonus = useMemo(
    () => ROLES.filter((r) => roleCounts[r] > 0).length * 45,
    [roleCounts]
  );
  const combinedPower = Math.round(
    basePower * (1 + synergyPct / 100) + roleBalanceBonus
  );

  const toggleHero = (id) => {
    soundEngine.playClick();
    setSquadIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 5) return prev;
      return [...prev, id];
    });
  };

  const handleAutoDeploy = () => {
    soundEngine.playClick();
    setSquadIds([
      'iron-man',
      'captain-america',
      'thor',
      'doctor-strange',
      'black-panther',
    ]);
  };

  const triggerShake = useCallback((type = 'impact') => {
    setShakeClass(type === 'seismic' ? 'animate-shake-seismic' : 'animate-shake-impact');
    setTimeout(() => setShakeClass(''), 620);
  }, []);

  const pushFloater = useCallback((text, side, color, isCrit = false) => {
    const id = `${Date.now()}-${Math.random()}`;
    const yPct = 20 + Math.random() * 60;
    const xPct = side === 'boss' ? 68 + Math.random() * 18 : 14 + Math.random() * 18;
    setFloaters((prev) => [...prev.slice(-10), { id, text, xPct, yPct, color, isCrit }]);
    setTimeout(() => {
      setFloaters((prev) => prev.filter((f) => f.id !== id));
    }, 950);
  }, []);

  const appendLog = useCallback((elapsedSec, message, tone = 'info') => {
    const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
    const ss = String(Math.floor(elapsedSec % 60)).padStart(2, '0');
    setCombatLog((prev) => [
      { id: `${Date.now()}-${Math.random()}`, time: `[${mm}:${ss}]`, message, tone },
      ...prev.slice(0, 14),
    ]);
  }, []);

  // Launch Live Real-Time Animated Battlefield Arena
  const startBattle = useCallback(() => {
    if (squad.length === 0) return;
    soundEngine.playDossierReveal();

    const syMult = 1 + synergyPct / 100;
    const initialHeroes = squad.map((h, idx) => {
      const role = h.tactical?.role || 'Striker';
      const roleHpBoost = role === 'Tank' ? 280 : role === 'Mystic' ? 80 : 120;
      const maxHp = Math.round(520 + h.stats.strength * 4 + roleHpBoost);
      return {
        id: h.id,
        alias: h.alias,
        hero: h,
        index: idx,
        maxHp,
        hp: maxHp,
        ult: 15,
        damageDealt: 0,
        attackPower: Math.round(
          ((h.stats.strength + h.stats.energy + h.stats.combat) / 3) * 2.15 * syMult
        ),
        critChance: 0.16 + h.stats.speed / 500,
        cooldownMs: Math.max(950, 1750 - h.stats.speed * 7),
        nextAttackAt: 450 + idx * 320,
        state: 'idle', // 'idle' | 'attacking' | 'hit' | 'ko'
      };
    });

    const initialState = {
      startTime: performance.now(),
      heroes: initialHeroes,
      boss: {
        ...boss,
        hp: boss.maxHp,
        phase2: false,
        attackCharge: 0,
        state: 'idle',
      },
      teamUlt: synergyPct >= 10 ? 25 : 10,
      projectiles: [],
      sparks: [],
      ended: false,
      victory: false,
      durationSec: 0,
    };

    engineRef.current = initialState;
    setCombatLog([]);
    setFloaters([]);
    setBattleState({
      heroes: initialHeroes.map((h) => ({ ...h })),
      boss: { ...initialState.boss },
      teamUlt: initialState.teamUlt,
    });
    setPhase('battle');

    appendLog(0, `DEPLOYMENT CONFIRMED // ENGAGING ${boss.name.toUpperCase()}`, 'system');
    if (synergyPct > 0) {
      appendLog(0, `SYNERGY LINK ACTIVE: +${synergyPct}% COMBAT OUTPUT`, 'synergy');
    }
  }, [squad, boss, synergyPct, appendLog]);

  // Interactive Combined Team Ultimate Finisher
  const triggerCombinedUltimate = () => {
    const st = engineRef.current;
    if (!st || st.ended || st.teamUlt < 100) return;

    st.teamUlt = 0;
    setBulletTimeFlash(true);
    setTimeout(() => setBulletTimeFlash(false), 450);

    soundEngine.playTeamUltimate();
    triggerShake('seismic');

    const alive = st.heroes.filter((h) => h.hp > 0);
    const totalUltDamage = alive.reduce(
      (sum, h) => sum + Math.round(h.attackPower * 3.1),
      0
    );

    // Spawn massive convergence beams from every surviving hero into Boss
    alive.forEach((h, i) => {
      const heroY = (i + 0.5) / Math.max(1, st.heroes.length);
      const portion = Math.round(h.attackPower * 3.1);
      h.damageDealt += portion;
      h.state = 'attacking';
      setTimeout(() => {
        if (engineRef.current) h.state = h.hp > 0 ? 'idle' : 'ko';
      }, 420);

      st.projectiles.push({
        x: 0.08,
        y: heroY,
        tx: 0.9,
        ty: 0.5,
        progress: 0,
        speed: 0.045,
        color: h.hero.theme.primary,
        secondary: h.hero.theme.accent,
        style: 'ultimate',
        damage: 0,
      });
    });

    st.boss.hp = Math.max(0, st.boss.hp - totalUltDamage);
    st.boss.state = 'hit';
    setTimeout(() => {
      if (engineRef.current) st.boss.state = 'idle';
    }, 350);

    const elapsedSec = (performance.now() - st.startTime) / 1000;
    pushFloater(`-${totalUltDamage} ASSEMBLE!`, 'boss', '#fde047', true);
    appendLog(
      elapsedSec,
      `AVENGERS COMBINED ULTIMATE -> ${totalUltDamage} MASSIVE DAMAGE!`,
      'ult'
    );
  };

  // 60FPS Live Battlefield Simulation + HTML5 Canvas VFX Loop
  useEffect(() => {
    if (phase !== 'battle') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animId;
    let lastSync = 0;

    const resize = () => {
      if (!canvas || !canvas.parentElement) return;
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnSparks = (st, nx, ny, color, count = 18) => {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 0.004 + Math.random() * 0.014;
        st.sparks.push({
          x: nx,
          y: ny,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          color: i % 3 === 0 ? '#ffffff' : color,
          size: 1.5 + Math.random() * 3,
        });
      }
    };

    let lastTick = performance.now();
    const loop = (now) => {
      const dt = Math.min(50, now - lastTick);
      lastTick = now;
      const st = engineRef.current;
      if (!st) return;

      const elapsedMs = now - st.startTime;
      const elapsedSec = elapsedMs / 1000;
      const w = canvas.width;
      const h = canvas.height;

      if (!st.ended) {
        // 1. Hero auto-attacks
        st.heroes.forEach((heroObj, idx) => {
          if (heroObj.hp <= 0) return;
          if (elapsedMs >= heroObj.nextAttackAt) {
            heroObj.nextAttackAt = elapsedMs + heroObj.cooldownMs;
            heroObj.ult = Math.min(100, heroObj.ult + 22);
            const isCrit = Math.random() < heroObj.critChance;
            const dmg = Math.round(
              heroObj.attackPower * (0.88 + Math.random() * 0.28) * (isCrit ? 1.65 : 1)
            );

            heroObj.state = 'attacking';
            setTimeout(() => {
              if (heroObj.hp > 0) heroObj.state = 'idle';
            }, 240);

            const flavor = heroAttackFlavor(heroObj.hero);
            soundEngine.playCombatAttack(heroObj.id);

            const startY = (idx + 0.5) / Math.max(1, st.heroes.length);
            st.projectiles.push({
              x: 0.05,
              y: startY,
              tx: 0.94,
              ty: 0.5 + (Math.random() - 0.5) * 0.24,
              progress: 0,
              speed: 0.036 + Math.random() * 0.015,
              color: heroObj.hero.theme.primary,
              secondary: heroObj.hero.theme.accent,
              style: flavor.style,
              onImpact: () => {
                if (st.ended) return;
                st.boss.hp = Math.max(0, st.boss.hp - dmg);
                st.boss.state = 'hit';
                heroObj.damageDealt += dmg;
                st.teamUlt = Math.min(100, st.teamUlt + (isCrit ? 12 : 8));
                setTimeout(() => {
                  st.boss.state = 'idle';
                }, 160);

                soundEngine.playCombatHit(isCrit);
                spawnSparks(st, 0.92, 0.5, heroObj.hero.theme.primary, isCrit ? 26 : 14);
                pushFloater(
                  isCrit ? `-${dmg} CRIT!` : `-${dmg}`,
                  'boss',
                  isCrit ? '#fde047' : heroObj.hero.theme.accent,
                  isCrit
                );

                if (isCrit) {
                  triggerShake('impact');
                  appendLog(
                    elapsedSec,
                    `${heroObj.alias.toUpperCase()} ${flavor.verb} -> ${dmg} CRIT!`,
                    'crit'
                  );
                }

                // Boss Phase 2 Enrage at 50% HP
                if (!st.boss.phase2 && st.boss.hp > 0 && st.boss.hp <= st.boss.maxHp * 0.5) {
                  st.boss.phase2 = true;
                  triggerShake('seismic');
                  appendLog(
                    elapsedSec,
                    `WARNING: ${st.boss.name.toUpperCase()} ENTERED PHASE 2 ENRAGE!`,
                    'boss'
                  );
                }
              },
            });
          }
        });

        // 2. Boss Attack Charge & Counterattacks
        const chargeRate = st.boss.phase2 ? 0.044 : 0.031;
        st.boss.attackCharge = Math.min(100, st.boss.attackCharge + dt * chargeRate);

        if (st.boss.attackCharge >= 100 && st.boss.hp > 0) {
          st.boss.attackCharge = 0;
          st.boss.state = 'attacking';
          setTimeout(() => {
            st.boss.state = 'idle';
          }, 320);

          soundEngine.playBossAttack(st.boss.id);
          const aliveHeroes = st.heroes.filter((hObj) => hObj.hp > 0);
          if (aliveHeroes.length > 0) {
            const isAoE = st.boss.phase2 && Math.random() > 0.45;
            const targets = isAoE
              ? aliveHeroes
              : [aliveHeroes[Math.floor(Math.random() * aliveHeroes.length)]];

            appendLog(
              elapsedSec,
              `${st.boss.name.toUpperCase()} unleashes ${st.boss.attackName}${isAoE ? ' (AoE)' : ''}!`,
              'boss'
            );

            targets.forEach((target) => {
              const targetY = (target.index + 0.5) / Math.max(1, st.heroes.length);
              const blocked =
                (target.hero.tactical?.role === 'Tank' || target.id === 'captain-america') &&
                Math.random() < 0.28;
              const rawDmg = st.boss.attackDamage * (isAoE ? 0.62 : 1.05) * (st.boss.phase2 ? 1.25 : 1);
              const finalDmg = blocked ? Math.round(rawDmg * 0.25) : Math.round(rawDmg);

              st.projectiles.push({
                x: 0.94,
                y: 0.5,
                tx: 0.06,
                ty: targetY,
                progress: 0,
                speed: 0.032,
                color: st.boss.color,
                secondary: '#ffffff',
                style: 'boss-blast',
                onImpact: () => {
                  if (st.ended || target.hp <= 0) return;
                  target.hp = Math.max(0, target.hp - finalDmg);
                  target.state = target.hp <= 0 ? 'ko' : 'hit';
                  if (target.hp > 0) {
                    setTimeout(() => {
                      if (target.hp > 0) target.state = 'idle';
                    }, 260);
                  } else {
                    appendLog(elapsedSec, `${target.alias.toUpperCase()} IS DOWN!`, 'ko');
                  }
                  spawnSparks(st, 0.08, targetY, st.boss.color, 18);
                  triggerShake('impact');
                  pushFloater(
                    blocked ? `BLOCKED (-${finalDmg})` : `-${finalDmg}`,
                    'hero',
                    blocked ? '#38bdf8' : '#fb7185',
                    !blocked
                  );
                },
              });
            });
          }
        }

        // 3. Check Victory / Defeat End Condition
        const anyAlive = st.heroes.some((hObj) => hObj.hp > 0);
        if (st.boss.hp <= 0 || !anyAlive) {
          st.ended = true;
          st.victory = st.boss.hp <= 0;
          st.durationSec = Math.max(1, Math.round(elapsedSec));
          soundEngine.playBattleOutcome(st.victory);
          triggerShake(st.victory ? 'seismic' : 'impact');
          appendLog(
            elapsedSec,
            st.victory
              ? `HOSTILE NEUTRALIZED // ${st.boss.name.toUpperCase()} DEFEATED!`
              : 'SQUAD OVERWHELMED // INITIATING EXTRACTION',
            st.victory ? 'ult' : 'boss'
          );

          setTimeout(() => {
            setBattleState({
              heroes: st.heroes.map((x) => ({ ...x })),
              boss: { ...st.boss },
              teamUlt: st.teamUlt,
              victory: st.victory,
              durationSec: st.durationSec,
            });
            setPhase('debrief');
          }, 950);
        }
      }

      // ---- RENDER 60FPS CANVAS PROJECTILES & PARTICLES ----
      ctx.clearRect(0, 0, w, h);

      // Subtle Battlefield Radar Crosshair in Center
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
      ctx.restore();

      // Update & draw projectiles
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = st.projectiles.length - 1; i >= 0; i--) {
        const p = st.projectiles[i];
        p.progress += p.speed;
        const px = (p.x + (p.tx - p.x) * p.progress) * w;
        const py = (p.y + (p.ty - p.y) * p.progress) * h;
        const prevX = (p.x + (p.tx - p.x) * Math.max(0, p.progress - 0.12)) * w;
        const prevY = (p.y + (p.ty - p.y) * Math.max(0, p.progress - 0.12)) * h;

        ctx.strokeStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 18;
        ctx.lineWidth = p.style === 'ultimate' ? 8 : p.style === 'beam' ? 5 : 4;
        ctx.beginPath();
        if (p.style === 'lightning') {
          const midX = (prevX + px) / 2 + (Math.random() - 0.5) * 18;
          const midY = (prevY + py) / 2 + (Math.random() - 0.5) * 18;
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(midX, midY);
          ctx.lineTo(px, py);
        } else {
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Bright core orb
        ctx.fillStyle = p.secondary || '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, p.style === 'ultimate' ? 7 : 4.5, 0, Math.PI * 2);
        ctx.fill();

        if (p.progress >= 1) {
          p.onImpact?.();
          st.projectiles.splice(i, 1);
        }
      }

      // Update & draw hit sparks
      for (let i = st.sparks.length - 1; i >= 0; i--) {
        const sp = st.sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.045;
        if (sp.life <= 0) {
          st.sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = sp.life;
        ctx.beginPath();
        ctx.arc(sp.x * w, sp.y * h, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // Sync React HUD bars at ~16fps
      if (now - lastSync > 60) {
        lastSync = now;
        setBattleState({
          heroes: st.heroes.map((x) => ({ ...x })),
          boss: { ...st.boss },
          teamUlt: st.teamUlt,
        });
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [phase, appendLog, pushFloater, triggerShake]);

  // Computed Debrief MVP
  const mvpHero = useMemo(() => {
    if (!battleState?.heroes?.length) return null;
    return [...battleState.heroes].sort((a, b) => b.damageDealt - a.damageDealt)[0];
  }, [battleState]);

  const maxDamageDealt = useMemo(() => {
    if (!battleState?.heroes?.length) return 1;
    return Math.max(1, ...battleState.heroes.map((h) => h.damageDealt));
  }, [battleState]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/90 backdrop-blur-xl overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 18 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-6xl rounded-3xl border border-sky-400/35 bg-[#03050b] overflow-hidden my-auto max-h-[94vh] overflow-y-auto shadow-[0_30px_100px_-15px_rgba(56,189,248,0.35)] ${shakeClass}`}
      >
        {/* Holographic Grid & Animated Helicarrier Radar Sweep */}
        <div className="absolute inset-0 hud-grid opacity-55 pointer-events-none" />
        <div className="absolute inset-0 hud-scanlines opacity-40 pointer-events-none" />

        {/* Sticky Stark War-Room Top Header */}
        <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-3.5 border-b border-sky-400/20 bg-[#040710]/95 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-400/40 flex items-center justify-center">
              <StarkHexEmblem className="w-5 h-5" color="#38bdf8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <h2 className="font-display text-sm sm:text-base font-black tracking-[0.14em] text-white uppercase">
                  STARK WAR-ROOM //{' '}
                  {phase === 'warroom'
                    ? 'TACTICAL BRIEFING'
                    : phase === 'battle'
                      ? 'LIVE BATTLEFIELD'
                      : 'MISSION DEBRIEF'}
                </h2>
              </div>
              <p className="font-mono-hud text-[10px] tracking-[0.22em] text-slate-400 uppercase">
                AVENGERS COMPOUND // SQUAD {squad.length}/5 // TARGET: {boss.name.toUpperCase()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {phase === 'warroom' && (
              <>
                <button
                  type="button"
                  onClick={handleAutoDeploy}
                  style={CHAMFER_STYLE}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/50 text-[11px] font-mono-hud font-semibold tracking-widest text-sky-200 cursor-pointer transition-colors"
                >
                  <StarkDeployIcon className="w-3.5 h-3.5" />
                  <span>AUTO-DEPLOY</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSquadIds([]);
                  }}
                  style={CHAMFER_STYLE}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/40 text-[11px] font-mono-hud font-semibold tracking-widest text-rose-200 cursor-pointer transition-colors"
                >
                  <StarkPurgeIcon className="w-3.5 h-3.5" />
                  <span>PURGE SQUAD</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              aria-label="Close War Room"
              className="p-2 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* PHASE 1: STARK WAR-ROOM SQUAD & TARGET BRIEFING */}
        {phase === 'warroom' && (
          <div className="relative z-10 p-5 sm:p-7 space-y-6">
            {/* 5-Slot Chamfered Squad Deployment Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {Array.from({ length: 5 }).map((_, idx) => {
                const member = squad[idx];
                if (!member) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      style={CHAMFER_STYLE}
                      className="h-32 border border-dashed border-sky-400/25 bg-slate-950/60 flex flex-col items-center justify-center text-slate-500 font-mono-hud text-[11px]"
                    >
                      <StarkReticleIcon className="w-5 h-5 mb-1.5 opacity-45" />
                      <span>UNIT 0{idx + 1} // STANDBY</span>
                    </div>
                  );
                }
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => toggleHero(member.id)}
                    style={{
                      ...CHAMFER_STYLE,
                      boxShadow: `inset 0 0 22px ${member.theme.primary}33`,
                    }}
                    className="group relative h-32 border border-white/20 overflow-hidden text-left cursor-pointer bg-slate-950"
                  >
                    <HeroPortrait
                      hero={member}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
                    <span
                      className="absolute top-2 right-2 px-1.5 py-0.5 bg-black/80 border font-mono-hud text-[9px] uppercase tracking-wider"
                      style={{
                        borderColor: `${member.theme.primary}66`,
                        color: member.theme.accent,
                      }}
                    >
                      {member.tactical?.role || 'Striker'}
                    </span>
                    <div className="absolute bottom-2 left-2.5 right-2.5">
                      <div className="font-display text-xs font-bold text-white truncate">
                        {member.alias}
                      </div>
                      <div className="font-mono-hud text-[9px] text-rose-300 opacity-0 group-hover:opacity-100 transition-opacity">
                        REMOVE UNIT
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Telemetry + Boss Selection Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left: Power, Roles & Synergies */}
              <div className="lg:col-span-5 rounded-2xl border border-sky-400/20 bg-slate-950/75 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <div className="font-mono-hud text-[10px] tracking-[0.25em] text-slate-400">
                      COMBINED COMBAT RATING
                    </div>
                    <div className="font-display text-3xl font-black text-sky-300">
                      {combinedPower.toLocaleString()}
                    </div>
                  </div>
                  <div className="text-right font-mono-hud text-xs">
                    <div className="text-emerald-300 font-bold">+{synergyPct}% SYNERGY</div>
                    <div className="text-[10px] text-slate-400">BASE {basePower}</div>
                  </div>
                </div>

                {/* Role Coverage */}
                <div>
                  <div className="font-mono-hud text-[10px] tracking-[0.25em] text-slate-400 mb-2">
                    TACTICAL ROLE DISTRIBUTION
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {ROLES.map((role) => {
                      const count = roleCounts[role] || 0;
                      return (
                        <div
                          key={role}
                          className={`px-2 py-2 rounded-lg border text-center font-mono-hud text-[10px] ${
                            count > 0
                              ? 'bg-sky-500/15 border-sky-400/50 text-sky-200'
                              : 'bg-black/40 border-white/10 text-slate-500'
                          }`}
                        >
                          <div className="font-bold uppercase">{role}</div>
                          <div>x{count}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Synergies */}
                <div>
                  <div className="font-mono-hud text-[10px] tracking-[0.25em] text-slate-400 mb-2">
                    ACTIVE SYNERGY PROTOCOLS
                  </div>
                  {synergies.length > 0 ? (
                    <div className="space-y-1.5">
                      {synergies.map((syn) => (
                        <div
                          key={syn.name}
                          className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-400/35 text-xs"
                        >
                          <span className="font-mono-hud font-bold text-emerald-200">
                            {syn.name}
                          </span>
                          <span className="font-mono-hud text-emerald-300">
                            +{syn.bonusPct}%
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="font-mono-hud text-[11px] text-slate-500">
                      NO ACTIVE SYNERGY LINKS DETECTED.
                    </p>
                  )}
                </div>
              </div>

              {/* Right: Real HD Omega Boss Selector + ENGAGE HOSTILE */}
              <div className="lg:col-span-7 rounded-2xl border border-rose-500/25 bg-slate-950/75 p-5 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono-hud text-[10px] tracking-[0.25em] text-rose-300 uppercase">
                      HOSTILE TARGET SELECTION // OMEGA THREATS
                    </span>
                    <span className="font-mono-hud text-[10px] text-slate-400">
                      HP: {boss.maxHp.toLocaleString()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {BOSSES.map((b) => {
                      const active = b.id === selectedBossId;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setSelectedBossId(b.id);
                          }}
                          className="group relative aspect-video rounded-xl overflow-hidden border text-left transition-all cursor-pointer bg-black"
                          style={{
                            borderColor: active ? b.color : 'rgba(255,255,255,0.12)',
                            boxShadow: active ? `0 0 24px ${b.color}55` : 'none',
                          }}
                        >
                          <img
                            src={b.image}
                            alt={b.name}
                            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                          />
                          <div
                            className="absolute inset-0 pointer-events-none"
                            style={{
                              background: `linear-gradient(to top, rgba(3,5,11,0.95) 8%, rgba(3,5,11,0.25) 60%, transparent 100%)`,
                              boxShadow: active ? `inset 0 0 26px ${b.color}77` : 'none',
                            }}
                          />
                          {active && (
                            <span
                              className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded bg-black/80 border font-mono-hud text-[9px] font-bold tracking-widest"
                              style={{ borderColor: b.color, color: b.accent }}
                            >
                              <StarkReticleIcon className="w-3 h-3" color={b.color} />
                              LOCKED
                            </span>
                          )}
                          <div className="absolute bottom-2 left-3 right-3">
                            <div className="font-display text-sm font-black text-white">
                              {b.name}
                            </div>
                            <div className="font-mono-hud text-[9px] text-slate-300 truncate">
                              {b.title}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-white/10">
                  <div className="font-mono-hud text-[11px] text-slate-300">
                    <span className="text-rose-400 font-bold">INTEL:</span> {boss.weakness}
                  </div>

                  <button
                    type="button"
                    disabled={squad.length === 0}
                    onClick={startBattle}
                    style={{
                      ...CHAMFER_STYLE,
                      background: `linear-gradient(90deg, ${boss.color}, #38bdf8)`,
                      boxShadow: `0 0 32px ${boss.color}66`,
                    }}
                    className="shrink-0 px-7 py-3 font-display text-xs sm:text-sm font-black tracking-[0.22em] text-slate-950 uppercase flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 hover:brightness-110 transition-all"
                  >
                    <StarkReticleIcon className="w-4 h-4" color="#03050a" />
                    <span>ENGAGE HOSTILE</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 22-Hero Roster Grid */}
            <div>
              <div className="font-mono-hud text-[10px] tracking-[0.25em] text-slate-400 uppercase mb-2.5">
                DEPLOY UNITS FROM ROSTER (22 AVAILABLE)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {HEROES_DATA.map((h) => {
                  const selected = squadIds.includes(h.id);
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => toggleHero(h.id)}
                      className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-sky-500/20 border-sky-400 text-white'
                          : 'bg-slate-950/70 border-white/10 text-slate-300 hover:border-white/30'
                      }`}
                    >
                      <div
                        className="w-8 h-8 rounded overflow-hidden shrink-0 border"
                        style={{ borderColor: h.theme.primary }}
                      >
                        <HeroPortrait hero={h} className="w-full h-full object-cover object-top" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-tech text-xs font-bold truncate">{h.alias}</div>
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
        )}

        {/* PHASE 2: LIVE REAL-TIME ANIMATED BATTLEFIELD ARENA */}
        {phase === 'battle' && battleState && (
          <div className="relative z-10 p-4 sm:p-6 space-y-4">
            {/* Team Ultimate Charge Bar + Combined Ultimate Trigger */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 px-4 py-3 rounded-xl border border-sky-400/25 bg-slate-950/85">
              <div className="flex-1">
                <div className="flex items-center justify-between font-mono-hud text-[11px] mb-1.5">
                  <span className="text-sky-300 tracking-widest uppercase">
                    TEAM ULTIMATE CONVERGENCE
                  </span>
                  <span className="font-bold text-amber-300">
                    {Math.round(battleState.teamUlt)}%
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-900 border border-white/10 overflow-hidden">
                  <div
                    className="h-full transition-all duration-150"
                    style={{
                      width: `${battleState.teamUlt}%`,
                      background: 'linear-gradient(90deg, #38bdf8, #f59e0b, #fde047)',
                      boxShadow: '0 0 14px #f59e0b',
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={battleState.teamUlt < 100}
                onClick={triggerCombinedUltimate}
                style={CHAMFER_STYLE}
                className={`px-5 py-2.5 font-display text-xs font-black tracking-[0.18em] uppercase transition-all cursor-pointer ${
                  battleState.teamUlt >= 100
                    ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-sky-400 text-slate-950 animate-pulse shadow-[0_0_28px_rgba(250,204,21,0.75)]'
                    : 'bg-white/5 border border-white/10 text-slate-500 cursor-not-allowed'
                }`}
              >
                [ TRIGGER COMBINED ULTIMATE ]
              </button>
            </div>

            {/* 3-Column Live Arena: Left Heroes | Center Canvas VFX | Right Omega Boss */}
            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch min-h-[390px] rounded-2xl border border-white/10 bg-[#02040a] p-3 sm:p-4 overflow-hidden">
              {/* Center & Full-Arena 60FPS HTML5 Canvas VFX Layer */}
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full z-20 pointer-events-none"
              />

              {/* Bullet-Time Flash Overlay on Combined Ultimate */}
              {bulletTimeFlash && (
                <motion.div
                  initial={{ opacity: 0.75 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                  className="absolute inset-0 bg-amber-300/35 z-30 pointer-events-none"
                />
              )}

              {/* Floating Damage Numbers Layer */}
              <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden">
                {floaters.map((f) => (
                  <motion.div
                    key={f.id}
                    initial={{ opacity: 1, y: 0, scale: f.isCrit ? 1.25 : 0.95 }}
                    animate={{ opacity: 0, y: -44, scale: 1 }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                    style={{
                      left: `${f.xPct}%`,
                      top: `${f.yPct}%`,
                      color: f.color,
                      textShadow: '0 2px 10px rgba(0,0,0,0.95)',
                    }}
                    className="absolute font-display text-sm sm:text-base font-black tracking-wider whitespace-nowrap"
                  >
                    {f.text}
                  </motion.div>
                ))}
              </div>

              {/* Left Flank: Avengers Formation */}
              <div className="lg:col-span-4 relative z-10 flex flex-col justify-center gap-2.5">
                {battleState.heroes.map((hObj) => {
                  const isKo = hObj.hp <= 0;
                  const hpPct = Math.round((hObj.hp / hObj.maxHp) * 100);
                  return (
                    <motion.div
                      key={hObj.id}
                      animate={{
                        x:
                          hObj.state === 'attacking'
                            ? 18
                            : hObj.state === 'hit'
                              ? -8
                              : 0,
                      }}
                      transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                      className={`relative flex items-center gap-3 p-2.5 rounded-xl border transition-colors ${
                        isKo
                          ? 'bg-slate-950/60 border-white/5 opacity-45 grayscale'
                          : hObj.state === 'hit'
                            ? 'bg-rose-950/60 border-rose-500'
                            : 'bg-slate-950/90 border-white/15'
                      }`}
                      style={{
                        boxShadow:
                          hObj.state === 'attacking'
                            ? `0 0 22px ${hObj.hero.theme.primary}88`
                            : 'none',
                      }}
                    >
                      <div
                        className="w-12 h-12 rounded-lg overflow-hidden border shrink-0"
                        style={{ borderColor: hObj.hero.theme.primary }}
                      >
                        <HeroPortrait
                          hero={hObj.hero}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-display font-bold text-white truncate">
                            {hObj.alias}
                          </span>
                          <span className="font-mono-hud text-[10px] text-slate-300">
                            {isKo ? 'OFFLINE' : `${hObj.hp}/${hObj.maxHp}`}
                          </span>
                        </div>
                        {/* HP Bar */}
                        <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden mb-1">
                          <div
                            className="h-full transition-all duration-150"
                            style={{
                              width: `${hpPct}%`,
                              backgroundColor:
                                hpPct > 45 ? '#22c55e' : hpPct > 20 ? '#eab308' : '#ef4444',
                            }}
                          />
                        </div>
                        {/* Energy Bar */}
                        <div className="h-1 w-full rounded-full bg-slate-900 overflow-hidden">
                          <div
                            className="h-full transition-all duration-150"
                            style={{
                              width: `${hObj.ult}%`,
                              backgroundColor: hObj.hero.theme.primary,
                            }}
                          />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Center Spacer (Canvas Projectile Arena) */}
              <div className="hidden lg:flex lg:col-span-3 relative z-10 items-center justify-center pointer-events-none">
                <div className="px-3 py-1 rounded-full bg-black/65 border border-sky-400/20 font-mono-hud text-[10px] tracking-[0.25em] text-sky-300/80">
                  COMBAT ZONE // LIVE
                </div>
              </div>

              {/* Right Flank: Omega Boss Card */}
              <div className="lg:col-span-5 relative z-10 flex flex-col justify-center">
                <motion.div
                  animate={{
                    x:
                      battleState.boss.state === 'attacking'
                        ? -16
                        : battleState.boss.state === 'hit'
                          ? 8
                          : 0,
                  }}
                  transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                  className="relative rounded-2xl border overflow-hidden bg-slate-950"
                  style={{
                    borderColor: battleState.boss.phase2
                      ? '#ef4444'
                      : battleState.boss.color,
                    boxShadow: `0 0 42px ${
                      battleState.boss.phase2
                        ? 'rgba(239,68,68,0.55)'
                        : `${battleState.boss.color}55`
                    }`,
                  }}
                >
                  <div className="relative aspect-video w-full overflow-hidden">
                    <img
                      src={battleState.boss.image}
                      alt={battleState.boss.name}
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-black/30 to-transparent" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-black/80 border border-rose-500/50 font-mono-hud text-[10px] font-bold tracking-widest text-rose-300">
                      {battleState.boss.phase2
                        ? 'PHASE 2 // ENRAGED'
                        : 'PHASE 1 // ENGAGED'}
                    </span>
                  </div>

                  <div className="p-4 space-y-3">
                    <div className="flex items-end justify-between">
                      <div>
                        <div className="font-mono-hud text-[10px] tracking-widest text-slate-400">
                          OMEGA HOSTILE
                        </div>
                        <h3 className="font-display text-xl font-black text-white">
                          {battleState.boss.name}
                        </h3>
                      </div>
                      <span className="font-mono-hud text-sm font-bold text-rose-300">
                        {battleState.boss.hp.toLocaleString()} /{' '}
                        {battleState.boss.maxHp.toLocaleString()} HP
                      </span>
                    </div>

                    {/* Multi-Segment Boss HP Bar */}
                    <div className="h-3.5 w-full rounded-full bg-slate-900 border border-white/15 overflow-hidden p-0.5">
                      <div
                        className="h-full rounded-full transition-all duration-150"
                        style={{
                          width: `${Math.round(
                            (battleState.boss.hp / battleState.boss.maxHp) * 100
                          )}%`,
                          background: battleState.boss.phase2
                            ? 'linear-gradient(90deg, #dc2626, #f97316)'
                            : `linear-gradient(90deg, ${battleState.boss.color}, #f43f5e)`,
                        }}
                      />
                    </div>

                    {/* Boss Attack Charge Bar */}
                    <div>
                      <div className="flex justify-between font-mono-hud text-[10px] text-slate-400 mb-1">
                        <span>HOSTILE CHARGE: {battleState.boss.attackName}</span>
                        <span>{Math.round(battleState.boss.attackCharge)}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
                        <div
                          className="h-full bg-rose-500 transition-all duration-100"
                          style={{ width: `${battleState.boss.attackCharge}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Live Tactical Combat Feed Ticker */}
            <div className="rounded-xl border border-white/10 bg-black/75 p-3 h-28 overflow-y-auto font-mono-hud text-[11px] space-y-1">
              {combatLog.map((entry) => (
                <div
                  key={entry.id}
                  className={
                    entry.tone === 'ult'
                      ? 'text-amber-300 font-bold'
                      : entry.tone === 'boss' || entry.tone === 'ko'
                        ? 'text-rose-400'
                        : entry.tone === 'crit'
                          ? 'text-sky-300'
                          : 'text-slate-300'
                  }
                >
                  <span className="text-slate-500 mr-2">{entry.time}</span>
                  {entry.message}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PHASE 3: CINEMATIC MISSION DEBRIEF (VICTORY / DEFEAT) */}
        {phase === 'debrief' && battleState && (
          <div className="relative z-10 p-6 sm:p-8 space-y-6">
            <div
              className="rounded-2xl border p-6 flex flex-col sm:flex-row items-center justify-between gap-4"
              style={{
                borderColor: battleState.victory ? '#22c55e' : '#ef4444',
                background: battleState.victory
                  ? 'linear-gradient(120deg, rgba(34,197,94,0.18), rgba(4,6,12,0.95))'
                  : 'linear-gradient(120deg, rgba(239,68,68,0.18), rgba(4,6,12,0.95))',
              }}
            >
              <div>
                <div className="font-mono-hud text-xs tracking-[0.28em] uppercase text-slate-300 mb-1">
                  TACTICAL MISSION DEBRIEF // {battleState.durationSec}s ELAPSED
                </div>
                <h3 className="font-display text-2xl sm:text-4xl font-black text-white">
                  {battleState.victory
                    ? `VICTORY // ${boss.name.toUpperCase()} NEUTRALIZED`
                    : `DEFEAT // EXTRACTION REQUIRED`}
                </h3>
              </div>

              {mvpHero && (
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-black/55 border border-amber-400/45 shrink-0">
                  <div
                    className="w-12 h-12 rounded-lg overflow-hidden border"
                    style={{ borderColor: mvpHero.hero.theme.primary }}
                  >
                    <HeroPortrait
                      hero={mvpHero.hero}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div>
                    <div className="font-mono-hud text-[10px] tracking-widest text-amber-300">
                      MVP AVENGER
                    </div>
                    <div className="font-display text-base font-black text-white">
                      {mvpHero.alias}
                    </div>
                    <div className="font-mono-hud text-xs text-slate-300">
                      {mvpHero.damageDealt.toLocaleString()} DMG
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Per-Hero Damage Breakdown */}
            <div className="rounded-2xl border border-white/10 bg-slate-950/75 p-5 space-y-3.5">
              <div className="font-mono-hud text-[11px] tracking-[0.25em] text-slate-400 uppercase">
                UNIT DAMAGE TELEMETRY BREAKDOWN
              </div>
              {battleState.heroes.map((hObj) => {
                const pct = Math.round((hObj.damageDealt / maxDamageDealt) * 100);
                return (
                  <div key={hObj.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono-hud">
                      <span className="text-white font-bold">
                        {hObj.alias}{' '}
                        {hObj.hp <= 0 && (
                          <span className="text-rose-400 text-[10px]">[K.O.]</span>
                        )}
                      </span>
                      <span style={{ color: hObj.hero.theme.accent }}>
                        {hObj.damageDealt.toLocaleString()} DMG
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-900 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                        className="h-full rounded-full"
                        style={{
                          backgroundColor: hObj.hero.theme.primary,
                          boxShadow: `0 0 10px ${hObj.hero.theme.primary}`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPhase('warroom');
                }}
                style={CHAMFER_STYLE}
                className="px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 font-display text-xs font-bold tracking-widest text-white uppercase cursor-pointer"
              >
                [ SWITCH TARGET / SQUAD ]
              </button>
              <button
                type="button"
                onClick={startBattle}
                style={{
                  ...CHAMFER_STYLE,
                  background: `linear-gradient(90deg, ${boss.color}, #38bdf8)`,
                }}
                className="px-6 py-2.5 font-display text-xs font-black tracking-widest text-slate-950 uppercase cursor-pointer"
              >
                [ REMATCH HOSTILE ]
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
