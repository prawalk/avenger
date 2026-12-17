import React, { useState } from 'react';
import { soundEngine } from '../../utils/soundEngine';

// 17. LOKI — TVA VARIANT CASE FILES
const LOKI_VARIANTS = [
  { id: 'sacred', name: 'SACRED TIMELINE LOKI (L1130)', nexus: 'Picked up the Tesseract after the 2012 Battle of New York Stark heist went sideways.', img: '/images/gallery/loki/1.jpg?v=1' },
  { id: 'sylvie', name: 'SYLVIE LAUFEYDOTTIR', nexus: 'Detained as a child on Asgard; escaped through stolen TemPads to hunt the Time-Keepers.', img: '/images/gallery/loki/2.jpg?v=1' },
  { id: 'classic', name: 'CLASSIC LOKI', nexus: 'Faked his death against Thanos and spent centuries alone until missing Thor broke his cover.', img: '/images/gallery/loki/3.jpg?v=1' },
  { id: 'alligator', name: 'ALLIGATOR LOKI', nexus: 'Ate the wrong neighbor’s cat on an alternate Asgard. Unquestionably a Loki.', img: '/images/gallery/loki/4.jpg?v=1' },
  { id: 'president', name: 'PRESIDENT LOKI', nexus: 'Attempted to seize Void leadership bunker before getting bitten on the hand by Alligator Loki.', img: '/images/suits/loki-suit.jpg?v=1' },
];

export function LokiVariantsConsole() {
  const [idx, setIdx] = useState(0);
  const [stamps, setStamps] = useState({ 0: 'CLEARED' });
  const v = LOKI_VARIANTS[idx];
  const currentStamp = stamps[idx] || 'PRUNED';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-6 relative aspect-video border border-white/15 bg-black overflow-hidden">
        <img src={v.img} alt={v.name} className="w-full h-full object-cover object-center" />
        <span
          className={`absolute top-3 right-3 px-3 py-1 border text-[10px] font-bold tracking-[0.26em] ${
            currentStamp === 'CLEARED'
              ? 'border-emerald-400 bg-black/85 text-emerald-300'
              : 'border-amber-400 bg-black/85 text-amber-300'
          }`}
        >
          TVA STAMP · {currentStamp}
        </span>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px]">
          {LOKI_VARIANTS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => { soundEngine.playClick(); setIdx(i); }}
              className={`p-2.5 border text-left cursor-pointer ${
                idx === i ? 'border-emerald-400 bg-emerald-950/30 text-white font-bold' : 'border-white/10 bg-black text-neutral-400'
              }`}
            >
              {item.name.split(' ')[0]} {item.name.split(' ')[1]}
            </button>
          ))}
        </div>

        <div className="border border-white/10 bg-[#040406] p-5 space-y-3">
          <h4 className="font-display text-base font-bold text-white">{v.name}</h4>
          <p className="text-xs text-neutral-300 leading-relaxed">{v.nexus}</p>
          <button
            type="button"
            onClick={() => {
              soundEngine.playDecrypt();
              setStamps((s) => ({ ...s, [idx]: currentStamp === 'PRUNED' ? 'CLEARED' : 'PRUNED' }));
            }}
            className="w-full py-2 border border-white/20 hover:border-emerald-400/60 text-[10px] text-white tracking-[0.24em] cursor-pointer"
          >
            [ TOGGLE TVA STAMP: {currentStamp === 'PRUNED' ? 'MARK CLEARED' : 'MARK PRUNED'} ]
          </button>
        </div>
      </div>
    </div>
  );
}

// 18. DAREDEVIL — MATT MURDOCK VS. DAREDEVIL IDENTITY TOGGLE
const MURDOCK_CASES = [
  { client: 'PEOPLE V. WILSON FISK', note: 'Exposed Kingpin’s Hell’s Kitchen racketeering network & RICO money trail in court.' },
  { client: 'THE PUNISHER (FRANK CASTLE)', note: 'Defended Castle in a high-profile criminal trial before learning of his Marine cover-up.' },
  { client: 'PETER PARKER LEGAL DEFENSE', note: 'Cleared Spider-Man of Mysterio’s murder charges effortlessly—catching a brick through the window.' },
];

export function DaredevilIdentityConsole() {
  const [mode, setMode] = useState('night'); // 'day' | 'night'

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-6 relative aspect-video border border-white/15 bg-black overflow-hidden">
        <img
          src="/images/suits/daredevil-suit.jpg?v=1"
          alt="Daredevil Identity"
          style={{
            filter:
              mode === 'night'
                ? 'contrast(1.3) saturate(1.4) brightness(0.88)'
                : 'grayscale(0.6) contrast(1.05)',
          }}
          className="w-full h-full object-cover object-center transition-all duration-500"
        />
        {mode === 'night' && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ boxShadow: 'inset 0 0 60px rgba(185,28,28,0.65)' }}
          />
        )}
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="grid grid-cols-2 border border-white/15 divide-x divide-white/15 text-[10px]">
          <button
            type="button"
            onClick={() => { soundEngine.playClick(); setMode('day'); }}
            className={`p-3 cursor-pointer ${mode === 'day' ? 'bg-white/10 text-white font-bold' : 'text-neutral-400'}`}
          >
            DAY: HELL&apos;S KITCHEN ATTORNEY
          </button>
          <button
            type="button"
            onClick={() => { soundEngine.playClick(); setMode('night'); }}
            className={`p-3 cursor-pointer ${mode === 'night' ? 'bg-rose-950/45 text-rose-200 font-bold' : 'text-neutral-400'}`}
          >
            NIGHT: DEVIL VIGILANTE
          </button>
        </div>

        {mode === 'day' ? (
          <div className="space-y-2.5">
            {MURDOCK_CASES.map((c) => (
              <div key={c.client} className="p-3 border border-white/10 bg-[#040406]">
                <div className="text-[10px] text-white font-bold">{c.client}</div>
                <p className="text-xs text-neutral-400 mt-0.5">{c.note}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-white/10 bg-[#040406] p-5 space-y-2">
            <div className="text-[10px] text-rose-400">CRIMSON NOIR COMBAT PROFILE</div>
            <h4 className="font-display text-lg font-bold text-white">WORLD ON FIRE // BILLY CLUB</h4>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Enhanced auditory echolocation maps heartbeats, footsteps, and weapons reloads across entire city blocks during pitch-black stairwell and hallway brawls.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// 19. MOON KNIGHT — BROKEN MIRROR ALTER SWITCHER
const MOON_ALTERS = [
  { name: 'STEVEN GRANT', role: 'EGYPTOLOGY / MR. KNIGHT', tone: 'Gentle British gift-shop clerk who fights in a tailored white three-piece suit.', filter: 'brightness(1.08) contrast(1.05)', img: '/images/weapons/moon-knight-mr-knights-truncheons.jpg?v=3' },
  { name: 'MARC SPECTOR', role: 'MERCENARY / MOON KNIGHT', tone: 'Guilt-driven former soldier wearing Khonshu’s ceremonial mummy armor across Cairo.', filter: 'grayscale(0.35) contrast(1.2)', img: '/images/suits/moon-knight-suit.jpg?v=1' },
  { name: 'JAKE LOCKLEY', role: 'CLASSIFIED BLACKOUT LOG', tone: 'Ruthless third alter who executes cold-blooded eliminations Marc and Steven never remember.', filter: 'contrast(1.35) brightness(0.75) sepia(0.25)', img: '/images/gallery/moon-knight/3.jpg?v=1' },
];

export function MoonKnightMirrorConsole() {
  const [idx, setIdx] = useState(1);
  const a = MOON_ALTERS[idx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-6 relative aspect-video border border-white/15 bg-black overflow-hidden">
        <img
          src={a.img}
          alt={a.name}
          style={{ filter: a.filter }}
          className="w-full h-full object-cover object-center transition-all duration-500"
        />
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="grid grid-cols-3 border border-white/10 divide-x divide-white/10 text-[10px]">
          {MOON_ALTERS.map((item, i) => (
            <button
              key={item.name}
              type="button"
              onClick={() => { soundEngine.playClick(); setIdx(i); }}
              className={`p-2.5 text-left cursor-pointer ${idx === i ? 'bg-white/10 text-white font-bold' : 'text-neutral-500'}`}
            >
              {item.name.split(' ')[0]}
            </button>
          ))}
        </div>

        <div className="border border-white/10 bg-[#040406] p-5 space-y-2">
          <div className="text-[10px] text-neutral-400">{a.role}</div>
          <h4 className="font-display text-lg font-bold text-white">{a.name}</h4>
          <p className="text-xs text-neutral-300 leading-relaxed">{a.tone}</p>
        </div>
      </div>
    </div>
  );
}

// 20. WOLVERINE — TIMELINE & WEAPON X ARCHIVE
const LOGAN_ERAS = [
  { era: '1845 ORIGINS', note: 'Mutant bone claws manifested as a boy in Canada alongside Victor Creed.', img: '/images/gallery/wolverine/4.jpg?v=1' },
  { era: 'WEAPON X', note: 'Alkali Lake surgeons bonded liquid indestructible Adamantium across his entire skeleton.', img: '/images/weapons/wolverine-adamantium-claws.jpg?v=3' },
  { era: 'X-MEN', note: 'Fought beside Charles Xavier’s X-Men wearing tactical black leather—refusing yellow spandex.', img: '/images/gallery/wolverine/2.jpg?v=1' },
  { era: 'LOGAN (2029)', note: 'Protected Laura across the border despite failing healing factor and Adamantium poisoning.', img: '/images/gallery/wolverine/3.jpg?v=1' },
  { era: 'DEADPOOL & WOLVERINE', note: 'Redeemed his dead world alongside Wade Wilson wearing the comic-accurate yellow-blue cowl.', img: '/images/suits/wolverine-suit.jpg?v=1' },
];

export function WolverineArchiveConsole() {
  const [idx, setIdx] = useState(4);
  const [adamantium, setAdamantium] = useState(true);
  const era = LOGAN_ERAS[idx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-6 relative aspect-video border border-white/15 bg-black overflow-hidden">
        <img src={era.img} alt={era.era} className="w-full h-full object-cover object-center" />
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-5 border border-white/10 divide-x divide-white/10 text-[9px]">
          {LOGAN_ERAS.map((e, i) => (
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
          <h4 className="font-display text-lg font-bold text-white">{era.era}</h4>
          <p className="text-xs text-neutral-300 leading-relaxed">{era.note}</p>
          <div className="grid grid-cols-2 border border-white/15 divide-x divide-white/15 text-[10px]">
            <button
              type="button"
              onClick={() => { soundEngine.playClick(); setAdamantium(false); }}
              className={`p-2.5 cursor-pointer ${!adamantium ? 'bg-white/10 text-white font-bold' : 'text-neutral-400'}`}
            >
              BONE CLAWS (NATURAL)
            </button>
            <button
              type="button"
              onClick={() => { soundEngine.playClick(); setAdamantium(true); }}
              className={`p-2.5 cursor-pointer ${adamantium ? 'bg-amber-500/20 text-amber-200 font-bold' : 'text-neutral-400'}`}
            >
              ADAMANTIUM (WEAPON X)
            </button>
          </div>
          <div className="text-[11px] text-neutral-400">
            {adamantium
              ? 'Indestructible metal alloy—slices clean through steel, Sentinel armor & TVA doors.'
              : 'Organic keratin bone claws—far lighter but vulnerable to breakage under heavy blades.'}
          </div>
        </div>
      </div>
    </div>
  );
}

// 21. DEADPOOL — FOURTH-WALL SCRIPT TERMINAL
const SCRIPT_OVERRIDES = [
  { id: 'happy', title: 'EARTH-616 INTERVIEW', note: 'Used Cable’s device to visit Happy Hogan in 2018—and got politely turned down by the Avengers.' },
  { id: 'credits', title: 'END-CREDITS TIMELINE FIX', note: 'Deleted X-Men Origins Barakapool, saved Vanessa, and rescued Peter from X-Force.' },
  { id: 'marvel-jesus', title: 'UNIVERSE JUMP TO MCU', note: 'Recruited by Mr. Paradox at TVA HQ—declared himself Marvel Jesus and stole Logan’s skeleton.' },
];

export function DeadpoolScriptTerminal() {
  const [idx, setIdx] = useState(2);
  const item = SCRIPT_OVERRIDES[idx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-6 relative aspect-video border border-white/15 bg-black overflow-hidden">
        <img
          src="/images/suits/deadpool-suit.jpg?v=1"
          alt="Deadpool Fourth Wall"
          className="w-full h-full object-cover object-center"
        />
        <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-black/85 border border-white/15 text-[10px] text-rose-400">
          UNIVERSE // EARTH-10005 → EARTH-199999
        </span>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="grid grid-cols-3 border border-white/10 divide-x divide-white/10 text-[9px]">
          {SCRIPT_OVERRIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => { soundEngine.playClick(); setIdx(i); }}
              className={`p-2.5 text-left cursor-pointer ${idx === i ? 'bg-white/[0.08] text-white font-bold' : 'text-neutral-500'}`}
            >
              {s.title.split(' ')[0]}
            </button>
          ))}
        </div>

        <div className="border border-white/10 bg-[#040406] p-5 space-y-2">
          <div className="text-[10px] text-rose-400">SCRIPT OVERRIDE LOG · 4TH WALL</div>
          <h4 className="font-display text-lg font-bold text-white">{item.title}</h4>
          <p className="text-xs text-neutral-300 leading-relaxed">{item.note}</p>
        </div>
      </div>
    </div>
  );
}
