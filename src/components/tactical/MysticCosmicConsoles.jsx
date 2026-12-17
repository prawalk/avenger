import React, { useState } from 'react';
import { HEROES_DATA } from '../../data/heroesData';
import { HeroPortrait } from '../HeroArtwork';
import { soundEngine } from '../../utils/soundEngine';

// 7. THOR — NINE REALMS VISUAL ATLAS & MJOLNIR WORTHINESS BOARD
const REALMS = [
  { name: 'ASGARD', event: 'Destroyed by Surtur during Ragnarok to stop Hela’s rule.', img: '/images/gallery/thor/2.jpg?v=1' },
  { name: 'NEW ASGARD', event: 'Coastal Tønsberg settlement rebuilding Asgardian civilization on Earth.', img: '/images/gallery/thor/3.jpg?v=1' },
  { name: 'NIDAVELLIR', event: 'Dwarven neutron-star forge where Eitri forged Mjolnir & Stormbreaker.', img: '/images/weapons/thor-stormbreaker.jpg?v=3' },
  { name: 'JOTUNHEIM', event: 'Frozen realm of the Frost Giants where young Thor sparked an early war.', img: '/images/gallery/thor/4.jpg?v=1' },
  { name: 'SAKAAR', event: 'Grandmaster’s gladiator arena where Thor fought Hulk and unlocked true thunder.', img: '/images/gallery/thor/1.jpg?v=1' },
];

const MJOLNIR_CANDIDATES = [
  { id: 'thor', verdict: 'WORTHY', reaction: 'Commands thunder instinctively—calls Mjolnir across continents at will.' },
  { id: 'captain-america', verdict: 'WORTHY', reaction: 'Slightly budged in 2015, then famously wielded in Endgame: "I knew it!"' },
  { id: 'vision', verdict: 'WORTHY', reaction: 'Minutes after awakening in Avengers Tower, casually handed the hammer straight to Thor.' },
  { id: 'iron-man', verdict: 'NOT WORTHY', reaction: 'Tugged with Mark XLIII gauntlet AND War Machine together—zero movement.' },
  { id: 'hulk', verdict: 'NOT WORTHY', reaction: 'Roared and ripped the Helicarrier deck floor beneath it instead.' },
  { id: 'spider-man', verdict: 'SWUNG VIA WEB', reaction: 'Not tested—hitched a thrilling web-line ride on Mjolnir mid-Battle of Earth.' },
];

export function ThorRealmsAndMjolnir() {
  const [realmIdx, setRealmIdx] = useState(2);
  const [candidateIdx, setCandidateIdx] = useState(1);

  const realm = REALMS[realmIdx];
  const candidate = MJOLNIR_CANDIDATES[candidateIdx];
  const candHero = HEROES_DATA.find((h) => h.id === candidate.id);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud">
      {/* Left: Nine Realms Visual Atlas */}
      <div className="lg:col-span-6 space-y-3">
        <div className="grid grid-cols-3 sm:grid-cols-5 border border-white/10 divide-x divide-white/10 text-[9px]">
          {REALMS.map((r, i) => (
            <button
              key={r.name}
              type="button"
              onClick={() => { soundEngine.playClick(); setRealmIdx(i); }}
              className={`p-2 text-center cursor-pointer ${realmIdx === i ? 'bg-white/[0.08] text-white font-bold' : 'text-neutral-500 hover:text-neutral-200'}`}
            >
              {r.name}
            </button>
          ))}
        </div>

        <div className="relative aspect-video border border-white/15 bg-black overflow-hidden">
          <img src={realm.img} alt={realm.name} className="w-full h-full object-cover object-center" />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(to top, #000000 8%, transparent 55%)' }}
          />
          <div className="absolute bottom-3 left-3 right-3">
            <div className="text-[10px] text-sky-300 tracking-[0.24em]">{realm.name}</div>
            <p className="text-xs text-neutral-200 mt-0.5">{realm.event}</p>
          </div>
        </div>
      </div>

      {/* Right: Who Could Lift Mjolnir? Click-Test Board */}
      <div className="lg:col-span-6 border border-white/10 bg-[#040406] p-5 flex flex-col justify-between gap-4">
        <div>
          <div className="text-[9px] tracking-[0.26em] text-neutral-500 mb-1">
            ASGARDIAN ENCHANTMENT TEST
          </div>
          <h4 className="font-display text-base font-bold text-white mb-4">
            WHO COULD LIFT MJOLNIR?
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {MJOLNIR_CANDIDATES.map((c, i) => {
              const h = HEROES_DATA.find((item) => item.id === c.id);
              const active = i === candidateIdx;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setCandidateIdx(i);
                  }}
                  className={`flex items-center gap-2 p-2 border text-left cursor-pointer ${
                    active ? 'border-white/50 bg-white/[0.08]' : 'border-white/10 bg-black hover:border-white/25'
                  }`}
                >
                  {h && (
                    <div className="w-8 h-8 shrink-0 overflow-hidden bg-neutral-900">
                      <HeroPortrait hero={h} className="w-full h-full object-cover object-top" />
                    </div>
                  )}
                  <span className="text-[10px] text-white font-bold truncate">
                    {h?.alias || c.id}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 border-l-2 bg-black/70 space-y-1.5" style={{
          borderColor:
            candidate.verdict === 'WORTHY'
              ? '#22c55e'
              : candidate.verdict === 'NOT WORTHY'
                ? '#f43f5e'
                : '#38bdf8',
        }}>
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-neutral-400">{candHero?.alias?.toUpperCase()}</span>
            <span className="font-bold text-white tracking-widest">{candidate.verdict}</span>
          </div>
          <p className="text-xs text-neutral-300 leading-relaxed">{candidate.reaction}</p>
        </div>
      </div>
    </div>
  );
}

// 8. DOCTOR STRANGE — MULTIVERSE SPELLS & DORMAMMU TIME LOOP
const SPELLS = [
  { name: 'SLING RING PORTAL', effect: 'Cuts glowing golden spatial gateways across planets and dimensions.', img: '/images/weapons/doctor-strange-sling-ring.jpg?v=3' },
  { name: 'MIRROR DIMENSION', effect: 'Folds reality into fractured geometric space invisible to civilians.', img: '/images/gallery/doctor-strange/2.jpg?v=1' },
  { name: 'CRIMSON BANDS', effect: 'Conjures glowing Eldritch restraints tough enough to bind Thanos.', img: '/images/gallery/doctor-strange/1.jpg?v=1' },
  { name: 'IMAGES OF IKONN', effect: 'Duplicates dozens of astral copies to overwhelm Titan with Mystic whips.', img: '/images/gallery/doctor-strange/3.jpg?v=1' },
  { name: 'TIME LOOP', effect: 'Anchors an endless Time Stone temporal point inside the Dark Dimension.', img: '/images/weapons/doctor-strange-eye-of-agamotto.jpg?v=3' },
];

export function DoctorStrangeGrimoire() {
  const [spellIdx, setSpellIdx] = useState(0);
  const [loopCount, setLoopCount] = useState(1);
  const spell = SPELLS[spellIdx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud">
      <div className="lg:col-span-6 space-y-3">
        <div className="relative aspect-video border border-white/15 bg-black overflow-hidden">
          <img src={spell.img} alt={spell.name} className="w-full h-full object-cover object-center" />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(to top, #000000 5%, transparent 50%)' }}
          />
          <span className="absolute bottom-3 left-3 text-[10px] tracking-[0.22em] text-amber-300 bg-black/80 px-2.5 py-1 border border-white/15">
            {spell.name}
          </span>
        </div>
      </div>

      <div className="lg:col-span-6 space-y-4 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SPELLS.map((s, i) => (
              <button
                key={s.name}
                type="button"
                onClick={() => { soundEngine.playClick(); setSpellIdx(i); }}
                className={`p-2.5 border text-left text-[10px] cursor-pointer ${
                  spellIdx === i ? 'border-amber-400/70 bg-amber-950/25 text-white font-bold' : 'border-white/10 bg-black text-neutral-400'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>

          <p className="text-xs text-neutral-300 leading-relaxed border-l-2 border-amber-400/70 pl-3.5">
            {spell.effect}
          </p>
        </div>

        <div className="border border-white/10 bg-[#040406] p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[9px] text-emerald-400 tracking-[0.24em]">DARK DIMENSION BARGAIN</div>
            <div className="font-display text-sm font-bold text-white mt-0.5">
              LOOP #{loopCount} · &quot;DORMAMMU, I&apos;VE COME TO BARGAIN.&quot;
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playDecrypt();
              setLoopCount((c) => c + 1);
            }}
            className="px-4 py-2 border border-emerald-400/50 bg-emerald-950/30 hover:bg-emerald-900/40 text-[10px] text-emerald-200 tracking-widest cursor-pointer"
          >
            [ REWIND LOOP +1 ]
          </button>
        </div>
      </div>
    </div>
  );
}

// 9. SCARLET WITCH — WANDAVISION TV ERA TUNER
const WV_ERAS = [
  { era: '1950s B&W', show: 'Studio Sitcom Ep. 1', filter: 'grayscale(1) contrast(1.25)', note: 'Classic monochrome 4:3 domestic illusion hiding Vision’s vibranium origin.' },
  { era: '1960s', show: 'Suburban Bewitched', filter: 'grayscale(0.75) sepia(0.25) contrast(1.1)', note: 'First bursts of color break into the black-and-white household anomaly.' },
  { era: '1970s', show: 'Technicolor Harvest', filter: 'sepia(0.35) saturate(1.4) contrast(1.05)', note: 'Warm retro Kodachrome tones mask Geraldine’s S.W.O.R.D. ejection.' },
  { era: '1980s', show: 'VHS Family Broadcast', filter: 'saturate(1.65) hue-rotate(-8deg) contrast(1.15)', note: 'Bright neon saturation shifts when Pietro returns at the front door.' },
  { era: '1990s / 00s', show: 'Malcolm Mockumentary', filter: 'contrast(1.12) saturate(0.92)', note: 'Hex boundary fractures as Agatha Harkness exposes Chaos Magic runes.' },
  { era: 'THE HEX FALLS', show: 'Scarlet Witch Awakened', filter: 'saturate(1.35) contrast(1.2) drop-shadow(0 0 18px rgba(225,29,72,0.5))', note: 'Chthonian crown forged in Westview—full Scarlet Witch prophesied power unlocked.' },
];

export function WandaVisionTuner() {
  const [eraIdx, setEraIdx] = useState(5);
  const current = WV_ERAS[eraIdx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-6 relative aspect-video border border-white/15 bg-black overflow-hidden">
        <img
          src="/images/suits/scarlet-witch-suit.jpg?v=1"
          alt="WandaVision Era Broadcast"
          style={{ filter: current.filter }}
          className="w-full h-full object-cover object-center transition-all duration-500"
        />
        <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/85 border border-white/15 text-[10px] text-white">
          CH-WESTVIEW · {current.era}
        </span>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="grid grid-cols-3 gap-2 text-[10px]">
          {WV_ERAS.map((e, i) => (
            <button
              key={e.era}
              type="button"
              onClick={() => { soundEngine.playClick(); setEraIdx(i); }}
              className={`p-2.5 border text-left cursor-pointer ${
                eraIdx === i ? 'border-rose-500 bg-rose-950/35 text-white font-bold' : 'border-white/10 bg-black text-neutral-400'
              }`}
            >
              {e.era}
            </button>
          ))}
        </div>
        <div className="border border-white/10 bg-[#040406] p-5 space-y-2">
          <div className="text-[10px] text-rose-400">{current.show}</div>
          <h4 className="font-display text-lg font-bold text-white">{current.era}</h4>
          <p className="text-xs text-neutral-300 leading-relaxed">{current.note}</p>
        </div>
      </div>
    </div>
  );
}

// 10. SHANG-CHI — TA LO FIGHTING PHILOSOPHY
const SHANG_STYLES = [
  { style: "WENWU'S RIGID CONQUEST", tone: 'CLOSED FIST · IRON DOMINANCE', desc: 'Wenwu slammed all ten rings in heavy, rigid strikes built over a millennium of warlord conquest.', img: '/images/weapons/shang-chi-the-ten-rings.jpg?v=3' },
  { style: 'TA LO FLUID MASTERY', tone: 'OPEN PALM · WIND & WATER', desc: 'Ying Nan taught Shang-Chi to flow around force rather than clash—turning strength back onto itself.', img: '/images/gallery/shang-chi/3.jpg?v=1' },
  { style: 'DRAGON AWAKENING', tone: 'GOLDEN RESONANCE · PROTECTOR', desc: 'Combining Ta Lo fluid balance with Wenwu’s rings turned the weapon gold to slay the Dweller-in-Darkness.', img: '/images/suits/shang-chi-suit.jpg?v=1' },
];

export function ShangChiStyleConsole() {
  const [idx, setIdx] = useState(2);
  const style = SHANG_STYLES[idx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-6 relative aspect-video border border-white/15 bg-black overflow-hidden">
        <img src={style.img} alt={style.style} className="w-full h-full object-cover object-center" />
      </div>
      <div className="lg:col-span-6 space-y-4">
        <div className="grid grid-cols-3 border border-white/10 divide-x divide-white/10 text-[9px]">
          {SHANG_STYLES.map((s, i) => (
            <button
              key={s.style}
              type="button"
              onClick={() => { soundEngine.playClick(); setIdx(i); }}
              className={`p-2.5 text-left cursor-pointer ${idx === i ? 'bg-white/[0.08] text-white font-bold' : 'text-neutral-500'}`}
            >
              {s.style.split(' ')[0]}
            </button>
          ))}
        </div>
        <div className="border border-white/10 bg-[#040406] p-5 space-y-2">
          <div className="text-[10px] text-amber-300">{style.tone}</div>
          <h4 className="font-display text-lg font-bold text-white">{style.style}</h4>
          <p className="text-xs text-neutral-300 leading-relaxed">{style.desc}</p>
        </div>
      </div>
    </div>
  );
}

// 11. CAPTAIN MARVEL — KREE VS. BINARY SWITCHER
export function CaptainMarvelModeConsole() {
  const [binary, setBinary] = useState(true);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      <div className="lg:col-span-6 relative aspect-video border border-white/15 bg-black overflow-hidden">
        <img
          src="/images/suits/captain-marvel-suit.jpg?v=1"
          alt="Captain Marvel Cosmic State"
          style={{
            filter: binary
              ? 'saturate(1.45) contrast(1.18) brightness(1.08)'
              : 'saturate(0.7) hue-rotate(140deg) contrast(1.05)',
          }}
          className="w-full h-full object-cover object-center transition-all duration-500"
        />
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-500"
          style={{
            boxShadow: binary ? 'inset 0 0 65px rgba(250,204,21,0.55)' : 'inset 0 0 35px rgba(16,185,129,0.28)',
          }}
        />
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="grid grid-cols-2 border border-white/15 divide-x divide-white/15 text-[10px]">
          <button
            type="button"
            onClick={() => { soundEngine.playClick(); setBinary(false); }}
            className={`p-3 cursor-pointer ${!binary ? 'bg-emerald-950/40 text-emerald-300 font-bold' : 'text-neutral-400'}`}
          >
            KREE STARFORCE (INHIBITOR ON)
          </button>
          <button
            type="button"
            onClick={() => { soundEngine.playClick(); setBinary(true); }}
            className={`p-3 cursor-pointer ${binary ? 'bg-amber-500/20 text-amber-200 font-bold' : 'text-neutral-400'}`}
          >
            BINARY MODE (UNLEASHED)
          </button>
        </div>

        <div className="border border-white/10 bg-[#040406] p-5 space-y-2.5">
          <div className="text-[10px] text-amber-300">
            {binary ? 'TESERRACT CORE IGNITED · MACH 900+ WARP FLIGHT' : 'SUPREME INTELLIGENCE CONTROL CHIP ACTIVE'}
          </div>
          <h4 className="font-display text-lg font-bold text-white">
            {binary ? 'UNLEASHED COSMIC POWER' : 'KREE TACTICAL RECON UNIT'}
          </h4>
          <p className="text-xs text-neutral-300 leading-relaxed">
            {binary
              ? 'Ripping off the Kree neck inhibitor let Carol absorb Sanctuary II’s orbital cannons and shatter capital warships on impact.'
              : 'Serving Yon-Rogg under the name "Vers", her Space Stone photon blasts were dampened to basic hand-mounted bursts.'}
          </p>
        </div>
      </div>
    </div>
  );
}

// 12. STAR-LORD — AWESOME MIX VOL. 1 & 2 CASSETTE DECK
const MIX_TRACKS = [
  { track: 'COME AND GET YOUR LOVE', artist: 'Redbone', scene: 'Morag Temple dance sequence opening Guardians of the Galaxy (2014).' },
  { track: 'HOOKED ON A FEELING', artist: 'Blue Swede', scene: 'Kyln prison intake escort as Quill fights to save his Sony Walkman.' },
  { track: 'THE CHAIN', artist: 'Fleetwood Mac', scene: 'Ego’s planet Celestial battle as the Guardians stand united.' },
  { track: 'MR. BLUE SKY', artist: 'Electric Light Orchestra', scene: 'Baby Groot dancing through the Abilisk tentacle brawl on Sovereign.' },
  { track: 'FATHER AND SON', artist: 'Cat Stevens', scene: 'Yondu Udonta’s Ravager funeral salute across open space.' },
];

export function StarLordCassetteDeck() {
  const [idx, setIdx] = useState(0);
  const [spinning, setSpinning] = useState(true);
  const track = MIX_TRACKS[idx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud items-center">
      {/* Cassette Window */}
      <div className="lg:col-span-5 border border-white/15 bg-[#040406] p-5 space-y-4">
        <div className="flex justify-between text-[9px] tracking-[0.26em] text-amber-300">
          <span>AWESOME MIX VOL. 1 &amp; 2</span>
          <button
            type="button"
            onClick={() => { soundEngine.playClick(); setSpinning((s) => !s); }}
            className="text-neutral-400 hover:text-white cursor-pointer"
          >
            {spinning ? '[ PAUSE TAPE ]' : '[ PLAY TAPE ]'}
          </button>
        </div>

        <div className="border border-white/15 bg-black p-4 flex items-center justify-around">
          {[0, 1].map((reel) => (
            <div
              key={reel}
              className={`w-14 h-14 rounded-full border-2 border-dashed border-amber-400/70 flex items-center justify-center ${
                spinning ? 'animate-spin' : ''
              }`}
              style={{ animationDuration: '4s' }}
            >
              <div className="w-4 h-4 rounded-full border border-white/40" />
            </div>
          ))}
        </div>

        <div className="text-center">
          <div className="font-display text-sm font-bold text-white">{track.track}</div>
          <div className="text-[10px] text-neutral-400 mt-0.5">{track.artist}</div>
        </div>
      </div>

      {/* Track List */}
      <div className="lg:col-span-7 space-y-2">
        {MIX_TRACKS.map((t, i) => (
          <button
            key={t.track}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setIdx(i);
              setSpinning(true);
            }}
            className={`w-full p-3 border text-left cursor-pointer transition-colors ${
              idx === i
                ? 'border-fuchsia-400/70 bg-fuchsia-950/20 text-white'
                : 'border-white/10 bg-black text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <div className="flex justify-between text-[11px] font-bold">
              <span>0{i + 1}. {t.track}</span>
              <span className="text-neutral-500 font-normal">{t.artist}</span>
            </div>
            {idx === i && (
              <p className="text-xs text-neutral-300 mt-1.5">{t.scene}</p>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
