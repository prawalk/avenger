import React, { useState } from 'react';
import { HEROES_DATA } from '../../data/heroesData';
import { HeroPortrait } from '../HeroArtwork';
import { soundEngine } from '../../utils/soundEngine';

// 1. IRON MAN — SUIT EVOLUTION LAB
const IRON_MAN_MARKS = [
  {
    mark: 'MARK I',
    title: 'AFGHANISTAN CAVE ARMOR',
    year: '2008',
    power: 'Palladium Arc Reactor I (3 GJ/s)',
    upgrade: 'Flamethrowers, hand-hammered iron scrap & single-use thruster jets',
    why: 'Built in captivity by Tony Stark and Ho Yinsen to survive shrapnel and escape the Ten Rings.',
    img: '/images/gallery/iron-man/4.jpg?v=1',
  },
  {
    mark: 'MARK III',
    title: 'CLASSIC GOLD-TITANIUM',
    year: '2008',
    power: 'Palladium RT Reactor II',
    upgrade: 'Solved high-altitude icing with satellite titanium-gold alloy & hot-rod crimson finish',
    why: 'Designed to eliminate Stark weapons trafficking cleanly with precision targeting.',
    img: '/images/gallery/iron-man/3.jpg?v=1',
  },
  {
    mark: 'MARK VII',
    title: 'BATTLE OF NEW YORK',
    year: '2012',
    power: 'Synthesized New Element Core',
    upgrade: 'Auto-deploying flight pods & laser wrist arrays tracking biometric bracelets',
    why: 'Engineered for rapid mid-air suit-up after Loki threw Tony from Stark Tower.',
    img: '/images/gallery/iron-man/2.jpg?v=1',
  },
  {
    mark: 'MARK XLIV',
    title: 'HULKBUSTER (VERONICA)',
    year: '2015',
    power: 'Eleven Integrated Arc Reactors',
    upgrade: 'Orbital satellite drop-cage deploying instant replaceable hydraulic limb pods',
    why: 'Co-designed with Bruce Banner as an emergency containment measure if Hulk lost control.',
    img: '/images/weapons/iron-man-new-element-arc-reactor.jpg?v=3',
  },
  {
    mark: 'MARK LXXXV',
    title: 'ENDGAME NANOTECH',
    year: '2023',
    power: 'Nano-Housing RT Core (Infinite Gauntlet Capable)',
    upgrade: 'Liquid nanite reconfiguration, energy shields, Lightning Refocuser & Infinity Stone transfer',
    why: 'Final masterpiece forged after Titan defeat—capable of wielding all six Infinity Stones.',
    img: '/images/suits/iron-man-suit.jpg?v=1',
  },
];

export function IronManSuitEvolution() {
  const [idx, setIdx] = useState(4);
  const current = IRON_MAN_MARKS[idx];

  return (
    <div className="space-y-5 font-mono-hud">
      {/* Timeline Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 border border-white/10 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
        {IRON_MAN_MARKS.map((m, i) => {
          const active = i === idx;
          return (
            <button
              key={m.mark}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIdx(i);
              }}
              className={`p-3 text-left transition-colors cursor-pointer ${
                active ? 'bg-white/[0.07] text-white' : 'bg-black text-neutral-500 hover:text-neutral-200'
              }`}
            >
              <div className="text-[9px] tracking-[0.22em]">{m.year}</div>
              <div className="font-display text-xs font-bold mt-0.5">{m.mark}</div>
            </button>
          );
        })}
      </div>

      {/* Visual Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 relative aspect-video border border-white/15 bg-black overflow-hidden">
          <img
            src={current.img}
            alt={current.title}
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(to top, #000000 4%, transparent 50%)' }}
          />
          <span className="absolute bottom-3 left-3 text-[10px] tracking-[0.24em] text-white bg-black/80 px-2.5 py-1 border border-white/15">
            {current.mark} · {current.year}
          </span>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="border-b border-white/10 pb-3">
            <div className="text-[9px] tracking-[0.26em] text-neutral-500">ARMOR EVOLUTION</div>
            <h4 className="font-display text-xl font-bold text-white mt-0.5">{current.title}</h4>
          </div>
          <div className="space-y-3 text-xs">
            <div className="border-l-2 border-red-500/80 pl-3.5">
              <div className="text-[9px] tracking-[0.22em] text-neutral-500">POWER SOURCE</div>
              <div className="text-white mt-0.5">{current.power}</div>
            </div>
            <div className="border-l-2 border-sky-400/80 pl-3.5">
              <div className="text-[9px] tracking-[0.22em] text-neutral-500">KEY UPGRADE</div>
              <div className="text-neutral-200 mt-0.5">{current.upgrade}</div>
            </div>
            <div className="border-l-2 border-white/25 pl-3.5">
              <div className="text-[9px] tracking-[0.22em] text-neutral-500">WHY HE BUILT IT</div>
              <div className="text-neutral-300 mt-0.5 leading-relaxed">{current.why}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 2. BLACK PANTHER — WAKANDA TRIBES & KINETIC SUIT CHARGE
const TRIBES = [
  { name: 'GOLDEN TRIBE', leader: "T'Challa / Shuri", specialty: 'Royal House & Vibranium Governance', allegiance: 'SOVEREIGN CROWN' },
  { name: 'BORDER TRIBE', leader: "W'Kabi (Reformed)", specialty: 'Vibranium Cloak Shields & Armored Rhinos', allegiance: 'WAKANDA DEFENSE' },
  { name: 'RIVER TRIBE', leader: 'Nakia / Elder', specialty: 'Covert Foreign Intelligence & Stealth Recon', allegiance: 'ALLIED / CROWN' },
  { name: 'MINING TRIBE', leader: 'Great Mound Council', specialty: 'Sound-Damped Vibranium Extraction & Maglev', allegiance: 'ALLIED / CROWN' },
  { name: 'JABARI TRIBE', leader: "M'Baku", specialty: 'High-Altitude Mountain Infantry & Hanumans', allegiance: 'RECONCILED ALLY' },
];

export function BlackPantherTribesConsole() {
  const [tribeIdx, setTribeIdx] = useState(0);
  const [charge, setCharge] = useState(36);
  const [discharging, setDischarging] = useState(false);
  const tribe = TRIBES[tribeIdx];

  const handleStrike = () => {
    soundEngine.playHover(420 + charge * 3);
    setCharge((c) => Math.min(100, c + 22));
  };

  const handleDischarge = () => {
    soundEngine.playHeroSignature({ id: 'black-panther' });
    setDischarging(true);
    setCharge(0);
    setTimeout(() => setDischarging(false), 850);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud">
      {/* Interactive Kinetic Charge Over Real Suit Photo */}
      <div className="lg:col-span-6 space-y-3">
        <div
          onClick={handleStrike}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleStrike()}
          className="relative aspect-video border border-white/15 bg-black overflow-hidden cursor-pointer group select-none"
        >
          <img
            src="/images/suits/black-panther-suit.jpg?v=1"
            alt="Black Panther Vibranium Suit"
            className="w-full h-full object-cover object-center transition-transform duration-300 group-active:scale-[1.03]"
          />
          <div
            className="absolute inset-0 pointer-events-none transition-all duration-300"
            style={{
              background: `radial-gradient(circle at 50% 45%, rgba(147,51,234,${
                discharging ? 0.9 : charge / 145
              }) 0%, rgba(0,0,0,0.65) 85%)`,
            }}
          />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px]">
            <span className="px-2.5 py-1 bg-black/85 border border-white/15 text-purple-300">
              CLICK SUIT TO CHARGE KINETICS · {charge}%
            </span>
            {charge > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDischarge();
                }}
                className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white font-bold cursor-pointer"
              >
                DISCHARGE PULSE
              </button>
            )}
          </div>
        </div>
        <div className="h-[3px] w-full bg-white/10">
          <div
            className="h-full bg-purple-500 transition-all duration-200"
            style={{ width: `${charge}%` }}
          />
        </div>
      </div>

      {/* 5 Wakandan Tribes Switcher */}
      <div className="lg:col-span-6 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-5 border border-white/10 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
          {TRIBES.map((t, i) => (
            <button
              key={t.name}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTribeIdx(i);
              }}
              className={`p-2.5 text-left text-[10px] cursor-pointer ${
                tribeIdx === i ? 'bg-white/[0.08] text-white font-bold' : 'bg-black text-neutral-500 hover:text-neutral-200'
              }`}
            >
              {t.name.split(' ')[0]}
            </button>
          ))}
        </div>

        <div className="border border-white/10 bg-[#040406] p-5 space-y-3">
          <div className="flex justify-between items-center border-b border-white/10 pb-2.5">
            <h4 className="font-display text-lg font-bold text-white">{tribe.name}</h4>
            <span className="text-[10px] text-purple-300 tracking-[0.2em]">{tribe.allegiance}</span>
          </div>
          <div className="text-xs space-y-2">
            <div>
              <span className="text-neutral-500">COUNCIL LEADERSHIP: </span>
              <span className="text-white">{tribe.leader}</span>
            </div>
            <div>
              <span className="text-neutral-500">SPECIALTY: </span>
              <span className="text-neutral-300">{tribe.specialty}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 3. CAPTAIN AMERICA (STEVE ROGERS) — CIVIL WAR ACCORDS: CHOOSE A SIDE + ERA SWITCHER
const TEAM_CAP_IDS = ['captain-america', 'winter-soldier', 'sam-wilson', 'scarlet-witch', 'hawkeye', 'ant-man'];
const TEAM_IRON_IDS = ['iron-man', 'black-widow', 'black-panther', 'vision', 'spider-man'];

const CAP_ERAS = [
  { era: '1943 WWII', note: 'Original USO triangle shield evolved to Howard Stark Vibranium disc against HYDRA.', img: '/images/gallery/captain-america/4.jpg?v=1' },
  { era: '2012 AVENGERS', note: 'Chitauri Manhattan defense; tactical leadership of Earth’s newly united roster.', img: '/images/gallery/captain-america/3.jpg?v=1' },
  { era: 'NOMAD (2018)', note: 'Post-Accords covert missions with Natasha & Sam using stealth black suit & Wakandan shields.', img: '/images/gallery/captain-america/2.jpg?v=1' },
  { era: 'WORTHY ENDGAME', note: 'Summoned Mjolnir at Avengers Compound ruins; led final "Avengers... Assemble" charge.', img: '/images/gallery/captain-america/1.jpg?v=1' },
];

export function CaptainAmericaAccordsConsole({ onSelectHero }) {
  const [side, setSide] = useState('cap');
  const [eraIdx, setEraIdx] = useState(3);

  const rosterIds = side === 'cap' ? TEAM_CAP_IDS : TEAM_IRON_IDS;
  const members = rosterIds.map((id) => HEROES_DATA.find((h) => h.id === id)).filter(Boolean);
  const era = CAP_ERAS[eraIdx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud">
      {/* Civil War Accords Roster */}
      <div className="lg:col-span-7 border border-white/10 bg-[#040406] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <div className="text-[9px] tracking-[0.26em] text-neutral-500">SOKOVIA ACCORDS · 2016 SCHISM</div>
            <h4 className="font-display text-base font-bold text-white">CHOOSE A SIDE (CLICK HERO TO INSPECT)</h4>
          </div>
          <div className="flex border border-white/15 divide-x divide-white/15 text-[10px]">
            <button
              type="button"
              onClick={() => { soundEngine.playClick(); setSide('cap'); }}
              className={`px-3 py-1.5 cursor-pointer ${side === 'cap' ? 'bg-blue-600/30 text-white font-bold' : 'text-neutral-400'}`}
            >
              TEAM CAP (OPPOSED)
            </button>
            <button
              type="button"
              onClick={() => { soundEngine.playClick(); setSide('iron'); }}
              className={`px-3 py-1.5 cursor-pointer ${side === 'iron' ? 'bg-red-600/30 text-white font-bold' : 'text-neutral-400'}`}
            >
              TEAM IRON MAN (SIGNED)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {members.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelectHero?.(m);
              }}
              className="group flex items-center gap-2.5 p-2 border border-white/10 hover:border-white/40 bg-black text-left cursor-pointer"
            >
              <div className="w-10 h-10 shrink-0 overflow-hidden bg-neutral-900">
                <HeroPortrait hero={m} className="w-full h-full object-cover object-top" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-white truncate">{m.alias}</div>
                <div className="text-[9px] text-neutral-500 truncate">{m.realName}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Steve's Era Switcher */}
      <div className="lg:col-span-5 space-y-3">
        <div className="grid grid-cols-4 border border-white/10 divide-x divide-white/10 text-[9px]">
          {CAP_ERAS.map((e, i) => (
            <button
              key={e.era}
              type="button"
              onClick={() => { soundEngine.playClick(); setEraIdx(i); }}
              className={`p-2 text-center cursor-pointer ${eraIdx === i ? 'bg-white/[0.08] text-white font-bold' : 'text-neutral-500'}`}
            >
              {e.era}
            </button>
          ))}
        </div>
        <div className="relative aspect-video border border-white/15 bg-black overflow-hidden">
          <img src={era.img} alt={era.era} className="w-full h-full object-cover object-center" />
        </div>
        <p className="text-xs text-neutral-300 leading-relaxed">{era.note}</p>
      </div>
    </div>
  );
}

// 4. BLACK WIDOW — RED ROOM COVER IDENTITIES
const COVERS = [
  { alias: 'NATALIE RUSHMAN', role: 'Stark Industries Legal', secret: 'Cover deployed by Nick Fury to evaluate Tony Stark during Palladium crisis (2010).', img: '/images/gallery/black-widow/1.jpg?v=1' },
  { alias: 'BUDAPEST OPERATIVE', role: 'S.H.I.E.L.D. Strike Defect', secret: 'Joint extraction with Clint Barton detonating Dreykov headquarters in Budapest.', img: '/images/gallery/black-widow/2.jpg?v=1' },
  { alias: 'COUNCIL INFILTRATOR', role: 'Councilwoman Hawley Disguise', secret: 'Used Photostatic Veil inside Triskelion to help Fury & Rogers expose HYDRA Insight.', img: '/images/gallery/black-widow/3.jpg?v=1' },
  { alias: 'AVENGERS INTERIM LEAD', role: 'Blip Command (2018–2023)', secret: 'Coordinated global crisis response for five years before sacrificing herself on Vormir.', img: '/images/suits/black-widow-suit.jpg?v=1' },
];

export function BlackWidowCoversConsole() {
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState({});
  const cover = COVERS[idx];
  const open = Boolean(revealed[idx]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-6 relative aspect-video border border-white/15 bg-black overflow-hidden">
        <img src={cover.img} alt={cover.alias} className="w-full h-full object-cover object-center" />
        <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-black/85 border border-white/15 text-[10px] text-white">
          ALIAS · {cover.alias}
        </span>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-white/10 divide-x divide-white/10 text-[9px]">
          {COVERS.map((c, i) => (
            <button
              key={c.alias}
              type="button"
              onClick={() => { soundEngine.playClick(); setIdx(i); }}
              className={`p-2 text-left cursor-pointer ${idx === i ? 'bg-white/[0.08] text-white font-bold' : 'text-neutral-500'}`}
            >
              {c.alias.split(' ')[0]}
            </button>
          ))}
        </div>

        <div className="border border-white/10 bg-[#040406] p-5 space-y-3">
          <div className="text-[10px] text-rose-400">{cover.role}</div>
          <h4 className="font-display text-lg font-bold text-white">{cover.alias}</h4>
          <button
            type="button"
            onClick={() => {
              soundEngine.playDecrypt();
              setRevealed((r) => ({ ...r, [idx]: !open }));
            }}
            className="w-full p-3 border border-white/10 bg-black text-left cursor-pointer"
          >
            <div className="text-[9px] text-neutral-500 mb-1">
              {open ? 'CLASSIFIED DOSSIER UNREDACTED' : 'CLICK TO UNREDACT MISSION NOTE'}
            </div>
            <div className="text-xs text-neutral-200 leading-relaxed">
              {open ? cover.secret : '██████████████████████████████████████'}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

// 5. WINTER SOLDIER — FROM HYDRA ASSET TO WHITE WOLF
const BUCKY_ERAS = [
  { era: '1943 SGT. BARNES', status: 'HOWLING COMMANDO', note: 'Saved Steve Rogers before falling from the Zola Alps train; recovered by HYDRA.', img: '/images/gallery/winter-soldier/4.jpg?v=1' },
  { era: 'HYDRA WINTER SOLDIER', status: 'COMPROMISED ASSET', note: 'Cybernetic titanium arm & cryo-stasis conditioning across Cold War assassinations.', img: '/images/gallery/winter-soldier/2.jpg?v=1' },
  { era: 'CIVIL WAR FUGITIVE', status: 'FRAMED BY ZEMO', note: 'Protected by Steve Rogers and T’Challa until granted refuge in Wakanda.', img: '/images/gallery/winter-soldier/3.jpg?v=1' },
  { era: 'WHITE WOLF', status: 'TRIGGER WORDS PURGED', note: 'Shuri erased HYDRA brainwashing cleanly; gifted black-gold Vibranium arm.', img: '/images/suits/winter-soldier-suit.jpg?v=1' },
];

export function WinterSoldierHistoryConsole() {
  const [idx, setIdx] = useState(3);
  const [purged, setPurged] = useState(true);
  const era = BUCKY_ERAS[idx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-6 relative aspect-video border border-white/15 bg-black overflow-hidden">
        <img src={era.img} alt={era.era} className="w-full h-full object-cover object-center" />
        <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-black/85 border border-white/15 text-[10px] text-white">
          {era.era}
        </span>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-white/10 divide-x divide-white/10 text-[9px]">
          {BUCKY_ERAS.map((e, i) => (
            <button
              key={e.era}
              type="button"
              onClick={() => { soundEngine.playClick(); setIdx(i); }}
              className={`p-2 text-left cursor-pointer ${idx === i ? 'bg-white/[0.08] text-white font-bold' : 'text-neutral-500'}`}
            >
              {e.era.split(' ')[0]}
            </button>
          ))}
        </div>

        <div className="border border-white/10 bg-[#040406] p-5 space-y-3">
          <div className="text-[10px] text-neutral-400">{era.status}</div>
          <h4 className="font-display text-lg font-bold text-white">{era.era}</h4>
          <p className="text-xs text-neutral-300 leading-relaxed">{era.note}</p>
          <button
            type="button"
            onClick={() => {
              soundEngine.playDecrypt();
              setPurged((v) => !v);
            }}
            className={`w-full py-2.5 border text-[10px] tracking-[0.22em] cursor-pointer ${
              purged ? 'border-emerald-500/50 text-emerald-300' : 'border-rose-500/50 text-rose-300'
            }`}
          >
            {purged ? 'SHURI NEURAL PURGE: FREE (ZERO TRIGGERS)' : 'TRIGGER CONDITIONING SIMULATION ACTIVE — CLICK TO PURGE'}
          </button>
        </div>
      </div>
    </div>
  );
}

// 6. SAM WILSON — SHIELD LEGACY TRACKER
const SAM_STEPS = [
  { stage: 'PARARESCUE', note: 'USAF combat rescue specialist counseling fellow veterans after losing wingman Riley.', img: '/images/gallery/sam-wilson/4.jpg?v=1' },
  { stage: 'EXO-7 FALCON', note: 'Joined Steve Rogers to bring down HYDRA’s Project Insight Helicarriers over Washington D.C.', img: '/images/gallery/sam-wilson/2.jpg?v=1' },
  { stage: 'INHERITED SHIELD', note: 'Passed the Vibranium shield by an elderly Steve Rogers on the shores of Upstate NY (2023).', img: '/images/gallery/sam-wilson/3.jpg?v=1' },
  { stage: 'CAPTAIN AMERICA', note: 'Soared through New York wearing Wakandan Vibranium wings to stop the Flag Smashers.', img: '/images/suits/sam-wilson-suit.jpg?v=1' },
];

export function SamWilsonLegacyConsole() {
  const [idx, setIdx] = useState(3);
  const step = SAM_STEPS[idx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-6 relative aspect-video border border-white/15 bg-black overflow-hidden">
        <img src={step.img} alt={step.stage} className="w-full h-full object-cover object-center" />
      </div>
      <div className="lg:col-span-6 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-white/10 divide-x divide-white/10 text-[9px]">
          {SAM_STEPS.map((s, i) => (
            <button
              key={s.stage}
              type="button"
              onClick={() => { soundEngine.playClick(); setIdx(i); }}
              className={`p-2 text-left cursor-pointer ${idx === i ? 'bg-white/[0.08] text-white font-bold' : 'text-neutral-500'}`}
            >
              {s.stage}
            </button>
          ))}
        </div>
        <div className="border border-white/10 bg-[#040406] p-5 space-y-2">
          <div className="text-[10px] text-blue-400">STAGE 0{idx + 1} / 04</div>
          <h4 className="font-display text-lg font-bold text-white">{step.stage}</h4>
          <p className="text-xs text-neutral-300 leading-relaxed">{step.note}</p>
        </div>
      </div>
    </div>
  );
}
