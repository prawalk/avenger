import React, { useState } from 'react';
import { soundEngine } from '../../utils/soundEngine';

// 13. HULK — BANNER-TO-HULK ERA TRACKER
const HULK_ERAS = [
  { era: '2008 SAVAGE', str: 96, ctrl: 15, intel: 12, note: 'Raw uncontrolled gamma rage tearing through Harlem against Abomination.', img: '/images/gallery/hulk/1.jpg?v=1' },
  { era: '2012 AVENGERS', str: 94, ctrl: 45, intel: 24, note: 'Bruce Banner revealed "I’m always angry" to punch a Chitauri Leviathan out cold.', img: '/images/gallery/hulk/2.jpg?v=1' },
  { era: '2017 GLADIATOR', str: 98, ctrl: 62, intel: 40, note: 'Spent two years speaking and training as Grandmaster’s reigning Sakaar Champion.', img: '/images/gallery/hulk/3.jpg?v=1' },
  { era: '2019 SMART HULK', str: 92, ctrl: 98, intel: 99, note: '18 months in the gamma lab merged Banner’s mind with Hulk’s strength to wield the Nano Gauntlet.', img: '/images/suits/hulk-suit.jpg?v=1' },
];

export function HulkEraTracker() {
  const [idx, setIdx] = useState(3);
  const era = HULK_ERAS[idx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-6 relative aspect-video border border-white/15 bg-black overflow-hidden">
        <img src={era.img} alt={era.era} className="w-full h-full object-cover object-center" />
        <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-black/85 border border-white/15 text-[10px] text-emerald-300">
          {era.era}
        </span>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-white/10 divide-x divide-white/10 text-[9px]">
          {HULK_ERAS.map((e, i) => (
            <button
              key={e.era}
              type="button"
              onClick={() => { soundEngine.playClick(); setIdx(i); }}
              className={`p-2 text-left cursor-pointer ${idx === i ? 'bg-white/[0.08] text-white font-bold' : 'text-neutral-500'}`}
            >
              {e.era}
            </button>
          ))}
        </div>

        <div className="border border-white/10 bg-[#040406] p-5 space-y-3.5">
          {[
            { label: 'STRENGTH', val: era.str },
            { label: 'CONTROL', val: era.ctrl },
            { label: 'INTELLIGENCE', val: era.intel },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="flex justify-between text-[10px] mb-1">
                <span className="text-neutral-400">{stat.label}</span>
                <span className="text-emerald-300 font-bold">{stat.val}/100</span>
              </div>
              <div className="h-[3px] w-full bg-white/10">
                <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${stat.val}%` }} />
              </div>
            </div>
          ))}
          <p className="text-xs text-neutral-300 leading-relaxed pt-1">{era.note}</p>
        </div>
      </div>
    </div>
  );
}

// 14. ANT-MAN — REAL-WORLD SIZE VISUALIZER
const SCALE_TIERS = [
  {
    label: 'GIANT-MAN (65 FT)',
    refObject: 'STATEN ISLAND FERRY / 6-STORY BUILDING',
    barPct: 100,
    scene: 'Ant-Man & the Wasp: Burst through San Francisco Bay beside the ferry & grabbed Sonny Burch’s boat.',
  },
  {
    label: "NORMAL (5'10\")",
    refObject: 'STANDARD HUMAN FRAME',
    barPct: 48,
    scene: 'Baseline Scott Lang size outside Pym regulator activation.',
  },
  {
    label: 'ANT-SCALE (0.5 IN)',
    refObject: 'SOLDIER ANT / THOMAS TANK ENGINE TOY',
    barPct: 18,
    scene: 'Retained 180-lb human striking density inside a half-inch silhouette during Pym Tech infiltration.',
  },
  {
    label: 'QUANTUM VOID (< 10⁻³⁵ M)',
    refObject: 'SUBATOMIC ATOM / PROBABILITY STORM',
    barPct: 6,
    scene: 'Endgame: Discovered 5 hours trapped in the Quantum Realm equaled 5 years on Earth, enabling the Time Heist.',
  },
];

export function AntManSizeVisualizer() {
  const [idx, setIdx] = useState(0);
  const tier = SCALE_TIERS[idx];

  return (
    <div className="space-y-4 font-mono-hud">
      <div className="grid grid-cols-2 sm:grid-cols-4 border border-white/10 divide-x divide-white/10 text-[10px]">
        {SCALE_TIERS.map((t, i) => (
          <button
            key={t.label}
            type="button"
            onClick={() => { soundEngine.playClick(); setIdx(i); }}
            className={`p-3 text-left cursor-pointer ${idx === i ? 'bg-white/[0.08] text-white font-bold' : 'text-neutral-500'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center border border-white/10 bg-[#040406] p-5">
        <div className="lg:col-span-5 space-y-3">
          <div className="text-[9px] text-neutral-500 tracking-[0.24em]">PROPORTIONAL REFERENCE</div>
          <div className="space-y-2">
            <div className="flex justify-between text-[10px] text-rose-300">
              <span>SCOTT LANG SCALE</span>
              <span>{tier.label}</span>
            </div>
            <div className="h-4 bg-white/10">
              <div className="h-full bg-rose-500 transition-all duration-300" style={{ width: `${tier.barPct}%` }} />
            </div>
          </div>
          <div className="text-xs text-neutral-300 pt-1">
            <span className="text-neutral-500">COMPARABLE OBJECT: </span>{tier.refObject}
          </div>
        </div>

        <div className="lg:col-span-7 border-l border-white/10 pl-0 lg:pl-6 text-xs text-neutral-300 leading-relaxed">
          <div className="text-[9px] text-neutral-500 tracking-[0.24em] mb-1">ICONIC MCU SCENE</div>
          {tier.scene}
        </div>
      </div>
    </div>
  );
}

// 15. VISION — CREATION LINEAGE
const LINEAGE_NODES = [
  { id: 'jarvis', name: 'J.A.R.V.I.S.', note: 'Tony Stark’s loyal AI conscience formed Vision’s empathetic voice, ethics, and speech.' },
  { id: 'ultron', name: 'ULTRON', note: 'Intended Vision as his ultimate organic-vibranium body—until the Avengers hijacked the Cradle.' },
  { id: 'mind-stone', name: 'MIND STONE', note: 'Provided cosmic sentience, solar forehead beam, and molecular phase-density shifting.' },
  { id: 'cradle', name: 'REGENERATION CRADLE', note: 'Helen Cho’s Korean lab bonded living cellular tissue directly with Wakandan Vibranium.' },
  { id: 'vision', name: 'VISION (2015)', note: 'Lifted Mjolnir immediately upon birth and fought for humanity from Sokovia to Wakanda.' },
  { id: 'white-vision', name: 'WHITE VISION (2023)', note: 'S.W.O.R.D. reassembled body unlocked original memories via Westview’s Ship of Theseus debate.' },
];

export function VisionLineageConsole() {
  const [idx, setIdx] = useState(4);
  const node = LINEAGE_NODES[idx];

  return (
    <div className="space-y-4 font-mono-hud">
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
        {LINEAGE_NODES.map((n, i) => (
          <button
            key={n.id}
            type="button"
            onClick={() => { soundEngine.playClick(); setIdx(i); }}
            className={`p-3 border text-left text-[10px] cursor-pointer ${
              idx === i ? 'border-amber-400 bg-amber-950/30 text-white font-bold' : 'border-white/10 bg-black text-neutral-400'
            }`}
          >
            <div className="text-[8px] text-neutral-500">0{i + 1}</div>
            <div className="mt-0.5 truncate">{n.name}</div>
          </button>
        ))}
      </div>

      <div className="border border-white/10 bg-[#040406] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[9px] text-amber-300 tracking-[0.26em]">SYNTHETIC ORIGIN COMPONENT</div>
          <h4 className="font-display text-lg font-bold text-white mt-0.5">{node.name}</h4>
          <p className="text-xs text-neutral-300 mt-1.5 leading-relaxed">{node.note}</p>
        </div>
      </div>
    </div>
  );
}

// 16. HAWKEYE — TRICK ARROW RACK
const ARROWS = [
  { name: 'EXPLOSIVE', scene: 'Battle of New York (2012): Detonated Loki’s Chitauri chariot right in front of his face.', img: '/images/weapons/hawkeye-recurve-bow-trick-arrows.jpg?v=3' },
  { name: 'EMP', scene: 'Avengers Tower / Sokovia: Short-circuited Ultron sentries & Scarlet Witch ambush.', img: '/images/gallery/hawkeye/2.jpg?v=1' },
  { name: 'GRAPPLE', scene: 'Manhattan Rooftop Drop: Anchored fast rappels straight into Chitauri combat.', img: '/images/gallery/hawkeye/3.jpg?v=1' },
  { name: 'PYM SHRINK', scene: 'Hawkeye (2021): Enlarged a rogue Tracksuit Mafia van’s pursuing arrow into a massive projectile over Manhattan Bridge.', img: '/images/gallery/hawkeye/4.jpg?v=1' },
  { name: 'USB HACK', scene: 'Helicarrier Attack (2012): Fired straight into the bridge terminal to breach S.H.I.E.L.D. turbine controls.', img: '/images/weapons/hawkeye-stark-tactical-quiver-visor.jpg?v=3' },
  { name: 'PLUNGER', scene: 'Hawkeye (2021): Kate Bishop questioned its existence right before Clint used it effectively.', img: '/images/gallery/hawkeye/1.jpg?v=1' },
];

export function HawkeyeArrowRack() {
  const [idx, setIdx] = useState(0);
  const arrow = ARROWS[idx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-6 relative aspect-video border border-white/15 bg-black overflow-hidden">
        <img src={arrow.img} alt={arrow.name} className="w-full h-full object-cover object-center" />
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="grid grid-cols-3 gap-2 text-[10px]">
          {ARROWS.map((a, i) => (
            <button
              key={a.name}
              type="button"
              onClick={() => { soundEngine.playClick(); setIdx(i); }}
              className={`p-2.5 border text-left cursor-pointer ${
                idx === i ? 'border-purple-400 bg-purple-950/35 text-white font-bold' : 'border-white/10 bg-black text-neutral-400'
              }`}
            >
              {a.name}
            </button>
          ))}
        </div>
        <div className="border border-white/10 bg-[#040406] p-5 space-y-1.5">
          <div className="text-[10px] text-purple-300">LOADED ARROWHEAD</div>
          <h4 className="font-display text-lg font-bold text-white">{arrow.name} ARROW</h4>
          <p className="text-xs text-neutral-300 leading-relaxed">{arrow.scene}</p>
        </div>
      </div>
    </div>
  );
}
