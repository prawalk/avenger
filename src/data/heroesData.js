export const HERO_CATEGORIES = [
  'All',
  'Original Avengers',
  'Wakanda',
  'Mystic & Cosmic',
  'Street-Level',
  'Multiverse',
];

export const HEROES_DATA = [
  {
    id: 'black-panther',
    code: 'SHIELD-01',
    alias: 'Black Panther',
    realName: "T'Challa",
    category: 'Wakanda',
    theme: {
      primary: '#9333ea',
      secondary: '#c084fc',
      accent: '#e9d5ff',
      glow: 'rgba(147, 51, 234, 0.55)',
      bgTint: 'rgba(147, 51, 234, 0.14)',
    },
    firstAppearance: "Civil War (2016)",
    affiliation: "Wakanda · Avengers",
    primaryBase: "Birnin Zana",
    status: "Legacy Honored",
    threatLevel: 'OMEGA-TIER VIBRANIUM',
    quote: 'Wakanda Forever!',
    signatureTitle: 'WAKANDA FOREVER!',
    signatureSubtitle: 'KINETIC VIBRANIUM SHOCKWAVE DISCHARGE',
    signatureDurationMs: 2700,
    bio: "Sovereign protector of Wakanda wielding kinetic-absorbing Vibranium nanotech.",
    timeline: [
      { year: '2016', film: 'Civil War', event: 'Mantle Assumed', detail: 'Pursued Winter Soldier and aided Zemo’s capture in Siberia.', youtubeId: 'bjhTuUOpdAA', thumbnail: '/images/timeline/black-panther-0.jpg?v=1' },
      { year: '2018', film: 'Black Panther', event: 'Battle of Mount Bashenga', detail: 'Defeated Killmonger and opened Wakanda to the world.', youtubeId: 'd09lpHURU4o', thumbnail: '/images/timeline/black-panther-1.jpg?v=1' },
      { year: '2018', film: 'Infinity War', event: 'Battle of Wakanda', detail: 'Led Wakandan armies against Thanos’ Outrider invasion.', youtubeId: '7E7-CNl5qUI', thumbnail: '/images/timeline/black-panther-2.jpg?v=1' },
      { year: '2023', film: 'Endgame', event: 'Battle of Earth', detail: 'Returned via portal to lead the Avengers charge.', youtubeId: '7E7-CNl5qUI', thumbnail: '/images/timeline/black-panther-3.jpg?v=1' },
    ],
    allies: ['captain-america', 'winter-soldier', 'sam-wilson', 'black-widow'],
    rivals: ['Erik Killmonger', 'Ulysses Klaue', 'Thanos'],
    eras: [
          {
                "id": "cw",
                "label": "2016 · CIVIL WAR",
                "stamp": "SOVEREIGN VENGEANCE PROTOCOL",
                "accent": "#a855f7",
                "stats": {
                      "strength": 82,
                      "speed": 88,
                      "intelligence": 88,
                      "combat": 94,
                      "energy": 60,
                      "durability": 86
                }
          },
          {
                "id": "bp",
                "label": "2018 · KING",
                "stamp": "SHURI NANOTECH HABIT ONLINE",
                "accent": "#9333ea",
                "stats": {
                      "strength": 84,
                      "speed": 88,
                      "intelligence": 90,
                      "combat": 96,
                      "energy": 78,
                      "durability": 92
                }
          },
          {
                "id": "eg",
                "label": "2023 · ENDGAME",
                "stamp": "VANGUARD OF EARTH CHARGE",
                "accent": "#c084fc",
                "stats": {
                      "strength": 86,
                      "speed": 90,
                      "intelligence": 90,
                      "combat": 96,
                      "energy": 82,
                      "durability": 94
                }
          }
    ],
    stats: { strength: 84, speed: 88, intelligence: 90, combat: 96, energy: 78 },
    gear: [
      {
        name: 'Vibranium Panther Habit',
        type: 'Nanotech Armor',
        icon: 'panther-mask',
        image: '/images/weapons/black-panther-vibranium-panther-habit.jpg?v=3',
        description:
          'Woven Vibranium nanites stored within a ceremonial necklace that materialize on command and store kinetic energy for radial pulse blasts.',
        specs: "VIBRANIUM · KINETIC ABSORPTION",
      },
      {
        name: 'Kimoyo Beads',
        type: 'Wakandan Tech',
        icon: 'beads',
        image: '/images/weapons/black-panther-kimoyo-beads.jpg?v=3',
        description:
          'Multi-purpose Vibranium bead bracelet functioning as holographic communicator, medical stabilizer, EMP disruptor, and remote vehicle interface.',
        specs: "QUANTUM-LINK · GLOBAL COMMS",
      },
      {
        name: 'Anti-Metal Vibranium Claws',
        type: 'Melee Weaponry',
        icon: 'claws',
        image: '/images/weapons/black-panther-anti-metal-vibranium-claws.jpg?v=3',
        description:
          'Retractable Vibranium talons capable of slicing through reinforced steel alloys, titanium armor, and Captain America’s shield finish.',
        specs: "ANTI-METAL · MONOMOLECULAR EDGE",
      },
    ],
    speechConfig: { pitch: 0.85, rate: 0.94 },
    portraitUrl: '/images/heroes/black-panther.jpg?v=3',
    gallery: [
      '/images/gallery/black-panther/1.jpg?v=1',
      '/images/gallery/black-panther/2.jpg?v=1',
      '/images/gallery/black-panther/3.jpg?v=1',
      '/images/gallery/black-panther/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/black-panther.mp3?v=5',
    audio: '/audio/black-panther.mp3?v=5',
    sketchfabSuitUid: '9fd5a208be564c05ae2fefd4afd65a0b',
    sketchfabWeaponUid: '80e1f615de5b445d8deca082febfa824',
    sketchfabWeaponFallbackUid: '83a0d1ce2d124bcd84f92608c1ed422b',
    customVideoUrl: '',
  },
  {
    id: 'iron-man',
    code: 'SHIELD-02',
    alias: 'Iron Man',
    realName: 'Tony Stark',
    category: 'Original Avengers',
    theme: {
      primary: '#38bdf8',
      secondary: '#ef4444',
      accent: '#bae6fd',
      glow: 'rgba(56, 189, 248, 0.6)',
      bgTint: 'rgba(239, 68, 68, 0.14)',
    },
    firstAppearance: "Iron Man (2008)",
    affiliation: "Stark · Avengers",
    primaryBase: "Upstate Compound",
    status: "KIA · Savior",
    threatLevel: 'ALPHA-GENIUS / NANOTECH',
    quote: 'And I... am... Iron Man.',
    signatureTitle: 'REPULSOR OVERDRIVE',
    signatureSubtitle: 'MARK LXXXV TARGET LOCK // MAXIMUM OUTPUT',
    signatureDurationMs: 2700,
    bio: "Billionaire engineer operating the Mark LXXXV nanotech platform.",
    timeline: [
      { year: '2008', film: 'Iron Man', event: 'Mark I Escape & Reveal', detail: 'Built first reactor in captivity and declared "I am Iron Man."', youtubeId: '8HT6-gvm0u8', thumbnail: '/images/timeline/iron-man-0.jpg?v=1' },
      { year: '2012', film: 'The Avengers', event: 'Battle of New York', detail: 'Redirected a nuclear missile through the Chitauri wormhole.', youtubeId: 'yEcwwiVeBDQ', thumbnail: '/images/timeline/iron-man-1.jpg?v=1' },
      { year: '2018', film: 'Infinity War', event: 'Battle of Titan', detail: 'Drew blood from Thanos in single combat with Mark L.', youtubeId: 'ItY5chvVZoA', thumbnail: '/images/timeline/iron-man-2.jpg?v=1' },
      { year: '2023', film: 'Endgame', event: 'The Ultimate Snap', detail: 'Wielded all six Infinity Stones to erase Thanos’ army.', youtubeId: 'TWB31WFomz4', thumbnail: '/images/timeline/iron-man-3.jpg?v=1' },
    ],
    allies: ['captain-america', 'spider-man', 'hulk', 'thor', 'vision'],
    rivals: ['Thanos', 'Ultron', 'Obadiah Stane', 'Aldrich Killian'],
    eras: [
          {
                "id": "mk3",
                "label": "2008 · MK III",
                "stamp": "GOLD-TITANIUM ALLOY ONLINE",
                "accent": "#ef4444",
                "stats": {
                      "strength": 76,
                      "speed": 78,
                      "intelligence": 98,
                      "combat": 70,
                      "energy": 82,
                      "durability": 84
                }
          },
          {
                "id": "mk7",
                "label": "2012 · MK VII",
                "stamp": "LASER POD DEPLOYMENT READY",
                "accent": "#f97316",
                "stats": {
                      "strength": 82,
                      "speed": 86,
                      "intelligence": 99,
                      "combat": 78,
                      "energy": 90,
                      "durability": 88
                }
          },
          {
                "id": "mk85",
                "label": "2019 · MK LXXXV",
                "stamp": "NANOTECH INFINITY CONDUIT",
                "accent": "#38bdf8",
                "stats": {
                      "strength": 88,
                      "speed": 92,
                      "intelligence": 100,
                      "combat": 84,
                      "energy": 98,
                      "durability": 94
                }
          }
    ],
    stats: { strength: 86, speed: 90, intelligence: 100, combat: 82, energy: 96 },
    gear: [
      {
        name: 'Mark LXXXV Nanotech Armor',
        type: 'Exo-Suit',
        icon: 'helmet',
        image: '/images/weapons/iron-man-mark-lxxxv-nanotech-armor.jpg?v=3',
        description:
          'Liquid-metal gold-titanium nanoparticle armor housed in a detachable chest RT unit, capable of instantaneous weapon formation and self-repair.',
        specs: "NANOTECH · 400% REACTOR LINK",
      },
      {
        name: 'New-Element Arc Reactor',
        type: 'Power Core',
        icon: 'reactor',
        image: '/images/weapons/iron-man-new-element-arc-reactor.jpg?v=3',
        description:
          'Clean-fusion palladium-free energy core synthesized from Howard Stark’s blueprint, delivering limitless repulsor power.',
        specs: "NEW ELEMENT · CLEAN FUSION CORE",
      },
      {
        name: 'F.R.I.D.A.Y. Tactical HUD',
        type: 'Combat AI',
        icon: 'hud',
        image: '/images/weapons/iron-man-f-r-i-d-a-y-tactical-hud.jpg?v=3',
        description:
          'Successor to J.A.R.V.I.S., executing real-time multi-target ballistics, biometric analysis, and fight-pattern prediction.',
        specs: "F.R.I.D.A.Y. · SATELLITE TARGETING",
      },
    ],
    speechConfig: { pitch: 0.95, rate: 1.0 },
    portraitUrl: '/images/heroes/iron-man.jpg?v=3',
    gallery: [
      '/images/gallery/iron-man/1.jpg?v=1',
      '/images/gallery/iron-man/2.jpg?v=1',
      '/images/gallery/iron-man/3.jpg?v=1',
      '/images/gallery/iron-man/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/iron-man.mp3?v=5',
    audio: '/audio/iron-man.mp3?v=5',
    sketchfabSuitUid: '8da781aa74024366844b36444c650d69',
    sketchfabWeaponUid: '60cdb76b50af464e86e7ccd548464bc9',
    sketchfabWeaponFallbackUid: '4164df7d99c3480eba7bf7c05261e764',
    customVideoUrl: '',
  },
  {
    id: 'thor',
    code: 'SHIELD-03',
    alias: 'Thor',
    realName: 'Thor Odinson',
    category: 'Original Avengers',
    theme: {
      primary: '#0ea5e9',
      secondary: '#7dd3fc',
      accent: '#e0f2fe',
      glow: 'rgba(14, 165, 233, 0.65)',
      bgTint: 'rgba(14, 165, 233, 0.16)',
    },
    firstAppearance: "Thor (2011)",
    affiliation: "Asgard · Avengers",
    primaryBase: "New Asgard",
    status: "Off-World",
    threatLevel: 'ASGARDIAN GOD-TIER',
    quote: 'Bring me Thanos!',
    signatureTitle: 'BRING ME THANOS!',
    signatureSubtitle: 'BIFROST CONVERGENCE // ODINFORCE LIGHTNING',
    signatureDurationMs: 2800,
    bio: "Asgardian thunder god channeling Bifrost energy through Stormbreaker.",
    timeline: [
      { year: '2011', film: 'Thor', event: 'Worthy of Mjolnir', detail: 'Reclaimed his hammer in New Mexico after sacrificing himself.', youtubeId: 'erpH3I7Ce2A', thumbnail: '/images/timeline/thor-0.jpg?v=1' },
      { year: '2017', film: 'Ragnarok', event: 'Awakened Thunder', detail: 'Unlocked innate lightning on the Bifrost Bridge against Hela.', youtubeId: '-mHaq88BAV4', thumbnail: '/images/timeline/thor-1.jpg?v=1' },
      { year: '2018', film: 'Infinity War', event: 'Stormbreaker Arrival', detail: 'Forged Stormbreaker and cleaved Thanos’ Infinity beam in Wakanda.', youtubeId: 'qKfjx54UQrI', thumbnail: '/images/timeline/thor-2.jpg?v=1' },
      { year: '2023', film: 'Endgame', event: 'Dual-Wielding Showdown', detail: 'Battled Thanos with both Mjolnir and Stormbreaker.', youtubeId: 'eN193OtY1W8', thumbnail: '/images/timeline/thor-3.jpg?v=1' },
    ],
    allies: ['iron-man', 'captain-america', 'hulk', 'star-lord', 'loki'],
    rivals: ['Hela', 'Thanos', 'Gorr the God Butcher', 'Loki'],
    eras: [
          {
                "id": "mjolnir",
                "label": "2011 · MJOLNIR",
                "stamp": "ODIN WORTHINESS ENCHANTMENT ACTIVE",
                "accent": "#60a5fa",
                "stats": {
                      "strength": 95,
                      "speed": 82,
                      "intelligence": 72,
                      "combat": 92,
                      "energy": 88,
                      "durability": 95
                }
          },
          {
                "id": "rag",
                "label": "2017 · RAGNAROK",
                "stamp": "INNATE STORM POWER AWAKENED",
                "accent": "#38bdf8",
                "stats": {
                      "strength": 97,
                      "speed": 86,
                      "intelligence": 74,
                      "combat": 95,
                      "energy": 96,
                      "durability": 97
                }
          },
          {
                "id": "sb",
                "label": "2018 · STORMBREAKER",
                "stamp": "URU AXE · BIFROST SUMMON",
                "accent": "#0ea5e9",
                "stats": {
                      "strength": 100,
                      "speed": 90,
                      "intelligence": 76,
                      "combat": 96,
                      "energy": 99,
                      "durability": 98
                }
          }
    ],
    stats: { strength: 99, speed: 88, intelligence: 74, combat: 95, energy: 98 },
    gear: [
      {
        name: 'Stormbreaker',
        type: 'Uru King-Weapon',
        icon: 'axe',
        image: '/images/weapons/thor-stormbreaker.jpg?v=3',
        description:
          'Enchanted battleaxe forged at Nidavellir capable of summoning the Bifrost and cleaving through a full Infinity Gauntlet beam.',
        specs: "NIDAVELLIR URU · BIFROST SUMMON",
      },
      {
        name: 'Mjolnir',
        type: 'Enchanted Hammer',
        icon: 'hammer',
        image: '/images/weapons/thor-mjolnir.jpg?v=3',
        description:
          'Iconic Uru hammer bound by Odin’s worthiness enchantment, channeling and focusing Thor’s lightning across realms.',
        specs: "ODIN ENCHANTMENT · LIGHTNING CONDUIT",
      },
      {
        name: 'Asgardian Storm Plate',
        type: 'Battle Armor',
        icon: 'lightning',
        image: '/images/weapons/thor-asgardian-storm-plate.jpg?v=3',
        description:
          'Conductive Asgardian war armor that manifests via lightning transformation and withstands neutron star radiation.',
        specs: "ASGARDIAN STEEL · STORM PLATE",
      },
    ],
    speechConfig: { pitch: 0.78, rate: 0.92 },
    portraitUrl: '/images/heroes/thor.jpg?v=3',
    gallery: [
      '/images/gallery/thor/1.jpg?v=1',
      '/images/gallery/thor/2.jpg?v=1',
      '/images/gallery/thor/3.jpg?v=1',
      '/images/gallery/thor/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/thor.mp3?v=5',
    audio: '/audio/thor.mp3?v=5',
    sketchfabSuitUid: 'af8a4939ae914826a82d0ee9cd475be8',
    sketchfabWeaponUid: '93fb284742094dfb86ca9c2de2695b70',
    sketchfabWeaponFallbackUid: '6aa5c15a4c8948688783a10b18d52871',
    customVideoUrl: '',
  },
  {
    id: 'captain-america',
    code: 'SHIELD-04',
    alias: 'Captain America',
    realName: 'Steve Rogers',
    category: 'Original Avengers',
    theme: {
      primary: '#2563eb',
      secondary: '#ef4444',
      accent: '#dbeafe',
      glow: 'rgba(37, 99, 235, 0.6)',
      bgTint: 'rgba(37, 99, 235, 0.16)',
    },
    firstAppearance: "First Avenger (2011)",
    affiliation: "Avengers · S.H.I.E.L.D.",
    primaryBase: "Brooklyn · Compound",
    status: "Retired",
    threatLevel: 'APEX SUPER-SOLDIER',
    quote: 'Avengers... Assemble.',
    signatureTitle: 'AVENGERS... ASSEMBLE',
    signatureSubtitle: 'VIBRANIUM SHIELD RICOCHET TRAJECTORY',
    signatureDurationMs: 2650,
    bio: "Super-soldier tactician anchoring the Avengers with Vibranium precision.",
    timeline: [
      { year: '1945', film: 'First Avenger', event: 'Valkyrie Crash', detail: 'Sacrificed himself in the Arctic to stop Red Skull’s payload.', youtubeId: 'GOYBn11xb5I', thumbnail: '/images/timeline/captain-america-0.jpg?v=1' },
      { year: '2014', film: 'Winter Soldier', event: 'Fall of S.H.I.E.L.D.', detail: 'Exposed HYDRA’s Project Insight and saved Bucky Barnes.', youtubeId: 'XOWAe6m9PD0', thumbnail: '/images/timeline/captain-america-1.jpg?v=1' },
      { year: '2016', film: 'Civil War', event: 'Siberian Bunker Duel', detail: 'Stood by Bucky and fractured the Sokovia Accords.', youtubeId: 'IeuAmAwB000', thumbnail: '/images/timeline/captain-america-2.jpg?v=1' },
      { year: '2023', film: 'Endgame', event: 'Avengers Assemble', detail: 'Lifted Mjolnir and united every hero across the galaxy.', youtubeId: '4WGMhicoCa8', thumbnail: '/images/timeline/captain-america-3.jpg?v=1' },
    ],
    allies: ['winter-soldier', 'sam-wilson', 'black-widow', 'iron-man', 'thor'],
    rivals: ['Red Skull', 'Thanos', 'Alexander Pierce', 'Baron Zemo'],
    eras: [
          {
                "id": "ww2",
                "label": "1943 · WWII",
                "stamp": "SSR HOWLING COMMANDO LEAD",
                "accent": "#3b82f6",
                "stats": {
                      "strength": 80,
                      "speed": 78,
                      "intelligence": 78,
                      "combat": 88,
                      "energy": 40,
                      "durability": 84
                }
          },
          {
                "id": "strike",
                "label": "2014 · STRIKE",
                "stamp": "STEALTH RECON · SHIELD OPS",
                "accent": "#64748b",
                "stats": {
                      "strength": 82,
                      "speed": 82,
                      "intelligence": 84,
                      "combat": 98,
                      "energy": 45,
                      "durability": 86
                }
          },
          {
                "id": "worthy",
                "label": "2019 · WORTHY",
                "stamp": "VIBRANIUM SHIELD + MJOLNIR",
                "accent": "#2563eb",
                "stats": {
                      "strength": 92,
                      "speed": 86,
                      "intelligence": 86,
                      "combat": 99,
                      "energy": 88,
                      "durability": 92
                }
          }
    ],
    stats: { strength: 82, speed: 80, intelligence: 82, combat: 98, energy: 45 },
    gear: [
      {
        name: 'Proto-Adamantium Vibranium Shield',
        type: 'Defensive / Ricochet',
        icon: 'shield',
        image: '/images/weapons/captain-america-proto-adamantium-vibranium-shield.jpg?v=3',
        description:
          'Virtually indestructible disc crafted by Howard Stark that absorbs kinetic shock and rebounds off surfaces with pinpoint geometric precision.',
        specs: "VIBRANIUM · ZERO KINETIC RECOIL",
      },
      {
        name: 'Scale-Mail Tactical Uniform',
        type: 'Combat Suit',
        icon: 'star',
        image: '/images/weapons/captain-america-scale-mail-tactical-uniform.jpg?v=3',
        description:
          'Kevlar-Nomex weave reinforced with ballistic scale plating and magnetic gauntlet tethers for instant shield retrieval.',
        specs: "SCALE-MAIL · BALLISTIC WEAVE",
      },
      {
        name: 'Compass & Peggy Portrait',
        type: 'Personal Relic',
        icon: 'compass',
        image: '/images/weapons/captain-america-compass-peggy-portrait.jpg?v=3',
        description:
          'WWII brass compass housing a photograph of Peggy Carter—an anchor through time and war.',
        specs: "SSR COMPASS · FIELD RELIC",
      },
    ],
    speechConfig: { pitch: 0.9, rate: 0.95 },
    portraitUrl: '/images/heroes/captain-america.jpg?v=3',
    gallery: [
      '/images/gallery/captain-america/1.jpg?v=1',
      '/images/gallery/captain-america/2.jpg?v=1',
      '/images/gallery/captain-america/3.jpg?v=1',
      '/images/gallery/captain-america/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/captain-america.mp3?v=5',
    audio: '/audio/captain-america.mp3?v=5',
    sketchfabSuitUid: '69082ddd79994a28a8f5423576724d7a',
    sketchfabWeaponUid: '29bc752ad43146338fd9f85ea8a2fafc',
    sketchfabWeaponFallbackUid: 'd707bdda7ab24b16a0f5ad35572c0e58',
    customVideoUrl: '',
  },
  {
    id: 'spider-man',
    code: 'SHIELD-05',
    alias: 'Spider-Man',
    realName: 'Peter Parker',
    category: 'Street-Level',
    theme: {
      primary: '#dc2626',
      secondary: '#38bdf8',
      accent: '#fecaca',
      glow: 'rgba(220, 38, 38, 0.6)',
      bgTint: 'rgba(220, 38, 38, 0.16)',
    },
    firstAppearance: "Civil War (2016)",
    affiliation: "Queens · Avengers",
    primaryBase: "Queens, NYC",
    status: "Redacted",
    threatLevel: 'BETA-PLUS / SPIDER-SENSE',
    quote: "Mr. Stark? I don't feel so good.",
    signatureTitle: 'SPIDER-SENSE: MAXIMUM',
    signatureSubtitle: 'DUAL WEB-SHOOTER INTERCEPT // PETER TINGLE',
    signatureDurationMs: 2600,
    bio: "Queens prodigy swinging with Stark nanotech and danger intuition.",
    timeline: [
      { year: '2016', film: 'Civil War', event: 'Leipzig Airport Clash', detail: 'Recruited by Tony Stark and disarmed Captain America.', youtubeId: 'GV9AEEIeHrQ', thumbnail: '/images/timeline/spider-man-0.jpg?v=1' },
      { year: '2017', film: 'Homecoming', event: 'Vulture Defeat', detail: 'Stopped Adrian Toomes from hijacking the Stark cargo plane.', youtubeId: '_MIIyul_9fk', thumbnail: '/images/timeline/spider-man-1.jpg?v=1' },
      { year: '2018', film: 'Infinity War', event: 'Battle of Titan', detail: 'Saved Doctor Strange aboard the Q-Ship and fought Thanos.', youtubeId: 'W5M7M6WRdEs', thumbnail: '/images/timeline/spider-man-2.jpg?v=1' },
      { year: '2021', film: 'No Way Home', event: 'Multiversal Cure', detail: 'Teamed up with two variant Spider-Men at Liberty Island.', youtubeId: '7U92j0rJqww', thumbnail: '/images/timeline/spider-man-3.jpg?v=1' },
    ],
    allies: ['iron-man', 'doctor-strange', 'daredevil', 'deadpool'],
    rivals: ['Green Goblin', 'Mysterio', 'Vulture', 'Doc Ock'],
    eras: [
          {
                "id": "hc",
                "label": "2017 · STARK SUIT",
                "stamp": "KAREN AI · 576 WEB MODES",
                "accent": "#ef4444",
                "stats": {
                      "strength": 76,
                      "speed": 90,
                      "intelligence": 92,
                      "combat": 78,
                      "energy": 48,
                      "durability": 80
                }
          },
          {
                "id": "iron",
                "label": "2018 · IRON SPIDER",
                "stamp": "NANOTECH WALDOES DEPLOYED",
                "accent": "#dc2626",
                "stats": {
                      "strength": 84,
                      "speed": 94,
                      "intelligence": 94,
                      "combat": 84,
                      "energy": 64,
                      "durability": 90
                }
          },
          {
                "id": "nwh",
                "label": "2021 · FINAL SWING",
                "stamp": "CLASSIC FABRIC · UNRECORDED",
                "accent": "#b91c1c",
                "stats": {
                      "strength": 82,
                      "speed": 93,
                      "intelligence": 96,
                      "combat": 90,
                      "energy": 46,
                      "durability": 84
                }
          }
    ],
    stats: { strength: 80, speed: 92, intelligence: 94, combat: 84, energy: 52 },
    gear: [
      {
        name: 'Dual Web-Shooters',
        type: 'Wrist Launchers',
        icon: 'web',
        image: '/images/weapons/spider-man-dual-web-shooters.jpg?v=3',
        description:
          'Custom pressurized wrist mechanisms firing synthetic shear-thinning web fluid with 576 possible nozzle combinations.',
        specs: "SYNTHETIC SILK · 300 PSI TENSILE",
      },
      {
        name: 'Iron Spider Nanotech Suit',
        type: 'Stark Tech Suit',
        icon: 'spider',
        image: '/images/weapons/spider-man-iron-spider-nanotech-suit.jpg?v=3',
        description:
          'High-altitude pressurized armor featuring four articulated golden waldoes and Instant-Kill combat protocol.',
        specs: "IRON SPIDER · ARTICULATED WALDOES",
      },
      {
        name: 'E.D.I.T.H. Tactical Glasses',
        type: 'Stark Legacy Tech',
        icon: 'glasses',
        image: '/images/weapons/spider-man-e-d-i-t-h-tactical-glasses.jpg?v=3',
        description:
          'Augmented reality eyewear connected to Stark Industries global orbital defense satellite network.',
        specs: "E.D.I.T.H. · ORBITAL DRONE LINK",
      },
    ],
    speechConfig: { pitch: 1.15, rate: 1.08 },
    portraitUrl: '/images/heroes/spider-man.jpg?v=3',
    gallery: [
      '/images/gallery/spider-man/1.jpg?v=1',
      '/images/gallery/spider-man/2.jpg?v=1',
      '/images/gallery/spider-man/3.jpg?v=1',
      '/images/gallery/spider-man/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/spider-man.mp3?v=5',
    audio: '/audio/spider-man.mp3?v=5',
    sketchfabSuitUid: '3468153bf0f94c2d82bc4ef011b1e1d8',
    sketchfabWeaponUid: '2c27615fc68c4344aca315c091065f4b',
    sketchfabWeaponFallbackUid: '9bf6fc3be6e5456ead9526e932ea46e8',
    customVideoUrl: '',
  },
  {
    id: 'doctor-strange',
    code: 'SHIELD-06',
    alias: 'Doctor Strange',
    realName: 'Stephen Strange',
    category: 'Mystic & Cosmic',
    theme: {
      primary: '#f59e0b',
      secondary: '#fbbf24',
      accent: '#fef3c7',
      glow: 'rgba(245, 158, 11, 0.6)',
      bgTint: 'rgba(245, 158, 11, 0.14)',
    },
    firstAppearance: "Doctor Strange (2016)",
    affiliation: "Masters Mystic Arts",
    primaryBase: "Bleecker Sanctum",
    status: "Active",
    threatLevel: 'SORCERER SUPREME TIER',
    quote: "We're in the endgame now.",
    signatureTitle: 'ELDRITCH SLING PORTAL',
    signatureSubtitle: 'DIMENSIONAL GATEWAY // 14,000,605 FUTURES',
    signatureDurationMs: 2750,
    bio: "Master of Mystic Arts defending Earth across fractured dimensions.",
    timeline: [
      { year: '2016', film: 'Doctor Strange', event: 'Dormammu Bargain', detail: 'Trapped the Dread Dormammu in an infinite time loop.', youtubeId: 'DCrFkaZL254', thumbnail: '/images/timeline/doctor-strange-0.jpg?v=1' },
      { year: '2018', film: 'Infinity War', event: '14,000,605 Futures', detail: 'Foresaw the single timeline where the Avengers win.', youtubeId: 'ZCPN9SfdH7c', thumbnail: '/images/timeline/doctor-strange-1.jpg?v=1' },
      { year: '2021', film: 'No Way Home', event: 'Mirror Dimension Duel', detail: 'Held back multiversal fractures above New York.', youtubeId: 'chFMfUMqZK4', thumbnail: '/images/timeline/doctor-strange-2.jpg?v=1' },
      { year: '2022', film: 'Multiverse of Madness', event: 'Dreamwalking Defense', detail: 'Protected America Chavez across Earth-838 and Gap Junction.', youtubeId: 'DCrFkaZL254', thumbnail: '/images/timeline/doctor-strange-3.jpg?v=1' },
    ],
    allies: ['iron-man', 'spider-man', 'shang-chi', 'scarlet-witch', 'thor'],
    rivals: ['Dormammu', 'Scarlet Witch', 'Kaecilius', 'Baron Mordo'],
    eras: [
          {
                "id": "kt",
                "label": "2016 · KAMAR-TAJ",
                "stamp": "EYE OF AGAMOTTO TIME LOOP",
                "accent": "#f59e0b",
                "stats": {
                      "strength": 50,
                      "speed": 74,
                      "intelligence": 95,
                      "combat": 74,
                      "energy": 92,
                      "durability": 68
                }
          },
          {
                "id": "iw",
                "label": "2018 · TITAN",
                "stamp": "14 MILLION TIMELINE SCANS",
                "accent": "#d97706",
                "stats": {
                      "strength": 52,
                      "speed": 78,
                      "intelligence": 98,
                      "combat": 82,
                      "energy": 98,
                      "durability": 74
                }
          },
          {
                "id": "mom",
                "label": "2022 · MULTIVERSE",
                "stamp": "ASTRAL INCURSION RESPONSE",
                "accent": "#fbbf24",
                "stats": {
                      "strength": 54,
                      "speed": 80,
                      "intelligence": 98,
                      "combat": 84,
                      "energy": 100,
                      "durability": 76
                }
          }
    ],
    stats: { strength: 52, speed: 78, intelligence: 96, combat: 80, energy: 98 },
    gear: [
      {
        name: 'Sling Ring',
        type: 'Mystic Artifact',
        icon: 'portal',
        image: '/images/weapons/doctor-strange-sling-ring.jpg?v=3',
        description:
          'Two-fingered enchanted brass ring enabling instantaneous dimensional gateways across continents, planets, and realities.',
        specs: "SLING RING · MULTIVERSAL APERTURE",
      },
      {
        name: 'Cloak of Levitation',
        type: 'Sentient Relic',
        icon: 'cloak',
        image: '/images/weapons/doctor-strange-cloak-of-levitation.jpg?v=3',
        description:
          'Ancient red mystic cloak with independent sentience that grants flight, shields Strange from ambush, and fights autonomously.',
        specs: "RELIC CLOAK · AUTONOMOUS FLIGHT",
      },
      {
        name: 'Eye of Agamotto',
        type: 'Sanctum Relic',
        icon: 'eye',
        image: '/images/weapons/doctor-strange-eye-of-agamotto.jpg?v=3',
        description:
          'Mystic containment amulet crafted by the first Sorcerer Supreme to harness and safeguard the Time Stone.',
        specs: "AGAMOTTO · TEMPORAL CONTAINMENT",
      },
    ],
    speechConfig: { pitch: 0.86, rate: 0.95 },
    portraitUrl: '/images/heroes/doctor-strange.jpg?v=3',
    gallery: [
      '/images/gallery/doctor-strange/1.jpg?v=1',
      '/images/gallery/doctor-strange/2.jpg?v=1',
      '/images/gallery/doctor-strange/3.jpg?v=1',
      '/images/gallery/doctor-strange/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/doctor-strange.mp3?v=5',
    audio: '/audio/doctor-strange.mp3?v=5',
    sketchfabSuitUid: '77a8072408024034a32dd924e017d11a',
    sketchfabWeaponUid: '18bd4659b9ca47e280ac6e8c0bb7d601',
    sketchfabWeaponFallbackUid: 'f38a00f8ff1148f487fbfc4717e3cbb8',
    customVideoUrl: '',
  },
  {
    id: 'scarlet-witch',
    code: 'SHIELD-07',
    alias: 'Scarlet Witch',
    realName: 'Wanda Maximoff',
    category: 'Mystic & Cosmic',
    theme: {
      primary: '#e11d48',
      secondary: '#fb7185',
      accent: '#ffe4e6',
      glow: 'rgba(225, 29, 72, 0.65)',
      bgTint: 'rgba(225, 29, 72, 0.16)',
    },
    firstAppearance: "Winter Soldier (2014)",
    affiliation: "Mystic Nexus",
    primaryBase: "Mount Wundagore",
    status: "Presumed KIA",
    threatLevel: 'NEXUS BEING // REALITY-WARP',
    quote: 'This is me being reasonable.',
    signatureTitle: 'CHAOS HEX REALITY',
    signatureSubtitle: 'PROBABILITY DISTORTION // DARKHOLD RESONANCE',
    signatureDurationMs: 2750,
    bio: "Reality-rewriting nexus mage channeling unbridled Chthonian chaos magic.",
    timeline: [
      { year: '2015', film: 'Age of Ultron', event: 'Sokovia Awakening', detail: 'Joined the Avengers and obliterated Ultron’s core.', youtubeId: 'ffwJQ2LoABE', thumbnail: '/images/timeline/scarlet-witch-0.jpg?v=1' },
      { year: '2019', film: 'Endgame', event: 'Thanos Ambush', detail: 'Nearly crushed Thanos solo in vengeance for Vision.', youtubeId: 'Z-RMCM0NxaY', thumbnail: '/images/timeline/scarlet-witch-1.jpg?v=1' },
      { year: '2021', film: 'WandaVision', event: 'Westview Anomaly', detail: 'Ascended as the prophesied Scarlet Witch.', youtubeId: 'W61qeEHsWJE', thumbnail: '/images/timeline/scarlet-witch-2.jpg?v=1' },
      { year: '2022', film: 'Multiverse of Madness', event: 'Mount Wundagore', detail: 'Destroyed every Darkhold across the multiverse.', youtubeId: '8nC-pBUPQSM', thumbnail: '/images/timeline/scarlet-witch-3.jpg?v=1' },
    ],
    allies: ['vision', 'captain-america', 'hawkeye', 'black-widow'],
    rivals: ['Agatha Harkness', 'Thanos', 'Doctor Strange', 'Illuminati'],
    eras: [
          {
                "id": "aou",
                "label": "2015 · SOKOVIA",
                "stamp": "TELEKINETIC HEX AWAKENING",
                "accent": "#f43f5e",
                "stats": {
                      "strength": 54,
                      "speed": 74,
                      "intelligence": 78,
                      "combat": 70,
                      "energy": 88,
                      "durability": 64
                }
          },
          {
                "id": "wv",
                "label": "2021 · WESTVIEW",
                "stamp": "SPONTANEOUS HEX CREATION",
                "accent": "#e11d48",
                "stats": {
                      "strength": 58,
                      "speed": 78,
                      "intelligence": 82,
                      "combat": 76,
                      "energy": 98,
                      "durability": 72
                }
          },
          {
                "id": "sw",
                "label": "2022 · SCARLET WITCH",
                "stamp": "DARKHOLD REALITY OVERRIDE",
                "accent": "#be123c",
                "stats": {
                      "strength": 62,
                      "speed": 82,
                      "intelligence": 88,
                      "combat": 84,
                      "energy": 100,
                      "durability": 82
                }
          }
    ],
    stats: { strength: 58, speed: 78, intelligence: 82, combat: 76, energy: 100 },
    gear: [
      {
        name: 'Chaos Magic Hex Bolts',
        type: 'Innate Eldritch Power',
        icon: 'hex',
        image: '/images/weapons/scarlet-witch-chaos-magic-hex-bolts.jpg?v=3',
        description:
          'Crimson probability-altering energy waves capable of shattering Vibranium, erecting town-wide reality hexes, and warping matter.',
        specs: "CHAOS MAGIC · REALITY PROBABILITY",
      },
      {
        name: 'Crown of the Scarlet Witch',
        type: 'Mystic Manifestation',
        icon: 'crown',
        image: '/images/weapons/scarlet-witch-crown-of-the-scarlet-witch.jpg?v=3',
        description:
          'Ethereal crimson headpiece materialized upon ascending to full Chaos Magic mastery over the Darkhold.',
        specs: "SCARLET CROWN · NEXUS AMPLIFIER",
      },
      {
        name: 'Mind-Warp Telekinesis',
        type: 'Psionic Projection',
        icon: 'psionic',
        image: '/images/weapons/scarlet-witch-mind-warp-telekinesis.jpg?v=3',
        description:
          'Fine-grained telekinetic and telepathic control able to suspend multi-ton structures and induce nightmare visions.',
        specs: "TELEKINESIS · MOLECULAR CONTROL",
      },
    ],
    speechConfig: { pitch: 1.02, rate: 0.92 },
    portraitUrl: '/images/heroes/scarlet-witch.jpg?v=3',
    gallery: [
      '/images/gallery/scarlet-witch/1.jpg?v=1',
      '/images/gallery/scarlet-witch/2.jpg?v=1',
      '/images/gallery/scarlet-witch/3.jpg?v=1',
      '/images/gallery/scarlet-witch/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/scarlet-witch.mp3?v=5',
    audio: '/audio/scarlet-witch.mp3?v=5',
    sketchfabSuitUid: '2da97874dbda41149fc22c4617810d1c',
    sketchfabWeaponUid: null,
    sketchfabWeaponFallbackUid: null,
    customVideoUrl: '',
  },
  {
    id: 'hulk',
    code: 'SHIELD-08',
    alias: 'Hulk',
    realName: 'Bruce Banner',
    category: 'Original Avengers',
    theme: {
      primary: '#22c55e',
      secondary: '#86efac',
      accent: '#dcfce7',
      glow: 'rgba(34, 197, 94, 0.6)',
      bgTint: 'rgba(34, 197, 94, 0.16)',
    },
    firstAppearance: "Incredible Hulk (2008)",
    affiliation: "Avengers",
    primaryBase: "Mexico Lab · Sakaar",
    status: "Active",
    threatLevel: 'SEISMIC GAMMA TITAN',
    quote: 'Hulk... Smash!',
    signatureTitle: 'HULK SMASH!',
    signatureSubtitle: 'GAMMA SEISMIC IMPACT // MAGNITUDE 9.4',
    signatureDurationMs: 2700,
    bio: "Gamma-mutated powerhouse merging boundless strength with Banner's intellect.",
    timeline: [
      { year: '2012', film: 'The Avengers', event: 'Leviathan Punch', detail: '"I’m always angry" — halted the Chitauri invasion in New York.', youtubeId: '-2TAcsBM0Io', thumbnail: '/images/timeline/hulk-0.jpg?v=1' },
      { year: '2015', film: 'Ragnarok', event: 'Sakaar Champion', detail: 'Reigned two years as the Grandmaster’s undefeated gladiator.', youtubeId: 'PRTyArPzE1w', thumbnail: '/images/timeline/hulk-1.jpg?v=1' },
      { year: '2023', film: 'Endgame', event: 'Nano-Gauntlet Snap', detail: 'Merged Banner & Hulk and brought back half of all life.', youtubeId: 'yzrjibEGwlg', thumbnail: '/images/timeline/hulk-2.jpg?v=1' },
      { year: '2025', film: 'She-Hulk', event: 'Sakaar Return', detail: 'Mentored Jennifer Walters and introduced his son Skaar.', youtubeId: 'gEgeuWohozs', thumbnail: '/images/timeline/hulk-3.jpg?v=1' },
    ],
    allies: ['iron-man', 'thor', 'black-widow', 'captain-america'],
    rivals: ['Abomination', 'Thanos', 'Fenris Wolf', 'Red Hulk'],
    eras: [
          {
                "id": "sav",
                "label": "2012 · SAVAGE",
                "stamp": "UNCHECKED GAMMA RAGE SURGE",
                "accent": "#22c55e",
                "stats": {
                      "strength": 100,
                      "speed": 80,
                      "intelligence": 48,
                      "combat": 84,
                      "energy": 70,
                      "durability": 99
                }
          },
          {
                "id": "sak",
                "label": "2017 · GLADIATOR",
                "stamp": "SAKAAR ARENA CHAMPION",
                "accent": "#16a34a",
                "stats": {
                      "strength": 100,
                      "speed": 82,
                      "intelligence": 58,
                      "combat": 90,
                      "energy": 72,
                      "durability": 99
                }
          },
          {
                "id": "smart",
                "label": "2019 · SMART HULK",
                "stamp": "NANO GAUNTLET REVERSE SNAP",
                "accent": "#4ade80",
                "stats": {
                      "strength": 96,
                      "speed": 76,
                      "intelligence": 98,
                      "combat": 86,
                      "energy": 76,
                      "durability": 98
                }
          }
    ],
    stats: { strength: 100, speed: 78, intelligence: 96, combat: 86, energy: 74 },
    gear: [
      {
        name: 'Gamma-Infused Physiology',
        type: 'Bio-Mutation',
        icon: 'gamma',
        image: '/images/weapons/hulk-gamma-infused-physiology.jpg?v=3',
        description:
          'Cellular gamma saturation granting near-instantaneous tissue regeneration, limitless strength scaling, and cosmic radiation resistance.',
        specs: "GAMMA CELLS · UNLIMITED SCALING",
      },
      {
        name: 'Stark Nano-Gauntlet Interface',
        type: 'Containment Tech',
        icon: 'gauntlet',
        image: '/images/weapons/hulk-stark-nano-gauntlet-interface.jpg?v=3',
        description:
          'Nanotech housing engineered with Tony Stark and Rocket to channel all six Infinity Stones and restore half of all life.',
        specs: "NANO GAUNTLET · RADIATION SHIELD",
      },
      {
        name: 'Inhibitor & Lab Suit',
        type: 'Adaptive Gear',
        icon: 'atom',
        image: '/images/weapons/hulk-inhibitor-lab-suit.jpg?v=3',
        description:
          'Unstable-molecule stretch containment weave designed to accommodate rapid biomass expansion without tearing.',
        specs: "INHIBITOR SUIT · STRETCH POLYMER",
      },
    ],
    speechConfig: { pitch: 0.68, rate: 0.88 },
    portraitUrl: '/images/heroes/hulk.jpg?v=3',
    gallery: [
      '/images/gallery/hulk/1.jpg?v=1',
      '/images/gallery/hulk/2.jpg?v=1',
      '/images/gallery/hulk/3.jpg?v=1',
      '/images/gallery/hulk/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/hulk.mp3?v=5',
    audio: '/audio/hulk.mp3?v=5',
    sketchfabSuitUid: 'pKjyIQ3YQaGW7CKd9lyVlNC6K7i',
    sketchfabWeaponUid: null,
    sketchfabWeaponFallbackUid: null,
    customVideoUrl: '',
  },
  {
    id: 'black-widow',
    code: 'SHIELD-09',
    alias: 'Black Widow',
    realName: 'Natasha Romanoff',
    category: 'Original Avengers',
    theme: {
      primary: '#b91c1c',
      secondary: '#38bdf8',
      accent: '#fee2e2',
      glow: 'rgba(185, 28, 28, 0.6)',
      bgTint: 'rgba(185, 28, 28, 0.16)',
    },
    firstAppearance: "Iron Man 2 (2010)",
    affiliation: "Avengers · S.H.I.E.L.D.",
    primaryBase: "Mobile Safehouses",
    status: "KIA · Vormir",
    threatLevel: 'MASTER ESPIONAGE / STRIKE',
    quote: 'I adore you.',
    signatureTitle: "WIDOW'S BITE",
    signatureSubtitle: 'HIGH-VOLTAGE ELECTRO-SHOCK DISCHARGE',
    signatureDurationMs: 2550,
    bio: "Master espionage operative armed with Widow's Bite electrostatic precision.",
    timeline: [
      { year: '2012', film: 'The Avengers', event: 'Chitauri Scepter Close', detail: 'Closed the Stark Tower portal using Selvig’s device.', youtubeId: 'LVv9VZJOcUI', thumbnail: '/images/timeline/black-widow-0.jpg?v=1' },
      { year: '2014', film: 'Winter Soldier', event: 'S.H.I.E.L.D. Leak', detail: 'Dumped HYDRA intelligence onto the global network.', youtubeId: 'BcVNAxBJrPY', thumbnail: '/images/timeline/black-widow-1.jpg?v=1' },
      { year: '2016', film: 'Black Widow', event: 'Red Room Collapse', detail: 'Freed the Widows and brought down Dreykov’s Sky Fortress.', youtubeId: 'kWT91Ftsi5o', thumbnail: '/images/timeline/black-widow-2.jpg?v=1' },
      { year: '2023', film: 'Endgame', event: 'Vormir Soul Stone', detail: 'Gave her life so Hawkeye could retrieve the Soul Stone.', youtubeId: 'iZGqQg6_DzE', thumbnail: '/images/timeline/black-widow-3.jpg?v=1' },
    ],
    allies: ['hawkeye', 'captain-america', 'hulk', 'black-panther', 'iron-man'],
    rivals: ['General Dreykov', 'Taskmaster', 'Proxima Midnight', 'Thanos'],
    eras: [
          {
                "id": "shield",
                "label": "2012 · AVENGERS",
                "stamp": "CHITAURI INTERCEPT CLEARANCE",
                "accent": "#dc2626",
                "stats": {
                      "strength": 60,
                      "speed": 82,
                      "intelligence": 88,
                      "combat": 97,
                      "energy": 58,
                      "durability": 68
                }
          },
          {
                "id": "ws",
                "label": "2014 · WINTER",
                "stamp": "SHIELD LEAK DECRYPTION",
                "accent": "#b91c1c",
                "stats": {
                      "strength": 62,
                      "speed": 82,
                      "intelligence": 90,
                      "combat": 98,
                      "energy": 64,
                      "durability": 70
                }
          },
          {
                "id": "bw",
                "label": "2021 · RED ROOM",
                "stamp": "SKY FORTRESS DISMANTLED",
                "accent": "#991b1b",
                "stats": {
                      "strength": 64,
                      "speed": 84,
                      "intelligence": 90,
                      "combat": 99,
                      "energy": 68,
                      "durability": 72
                }
          }
    ],
    stats: { strength: 62, speed: 82, intelligence: 88, combat: 99, energy: 64 },
    gear: [
      {
        name: "Widow's Bite Gauntlets",
        type: 'Electro-Shock Tech',
        icon: 'bite',
        image: '/images/weapons/black-widow-widows-bite-gauntlets.jpg?v=3',
        description:
          'Wrist-mounted electrostatic dischargers delivering 30,000-volt taser darts capable of shorting out Ultron drones and vibranium joints.',
        specs: "WIDOW'S BITE · 30KV DISCHARGE",
      },
      {
        name: 'Dual Shock Batons',
        type: 'Melee Weapons',
        icon: 'batons',
        image: '/images/weapons/black-widow-dual-shock-batons.jpg?v=3',
        description:
          'Collapsible electrified combat staves that combine into a single bo-staff for close-quarters Chitauri and Outrider engagements.',
        specs: "SHOCK BATONS · HIGH-VOLT PARRY",
      },
      {
        name: 'Stealth Infiltration Suit',
        type: 'Tactical Armor',
        icon: 'hourglass',
        image: '/images/weapons/black-widow-stealth-infiltration-suit.jpg?v=3',
        description:
          'Ballistic-weave tactical bodysuit equipped with grappling micro-lines, smoke capsules, and Photostatic Veil compatibility.',
        specs: "STEALTH WEAVE · PHOTOSTATIC VEIL",
      },
    ],
    speechConfig: { pitch: 1.06, rate: 0.96 },
    portraitUrl: '/images/heroes/black-widow.jpg?v=3',
    gallery: [
      '/images/gallery/black-widow/1.jpg?v=1',
      '/images/gallery/black-widow/2.jpg?v=1',
      '/images/gallery/black-widow/3.jpg?v=1',
      '/images/gallery/black-widow/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/black-widow.mp3?v=5',
    audio: '/audio/black-widow.mp3?v=5',
    sketchfabSuitUid: '28a9aeb7f5a94af1bb1c99bf57693b65',
    sketchfabWeaponUid: '2ecebe8cea9044188cb0cc6318d8bbcf',
    sketchfabWeaponFallbackUid: null,
    customVideoUrl: '',
  },
  {
    id: 'ant-man',
    code: 'SHIELD-10',
    alias: 'Ant-Man',
    realName: 'Scott Lang',
    category: 'Street-Level',
    theme: {
      primary: '#f43f5e',
      secondary: '#fda4af',
      accent: '#ffe4e6',
      glow: 'rgba(244, 63, 94, 0.6)',
      bgTint: 'rgba(244, 63, 94, 0.15)',
    },
    firstAppearance: "Ant-Man (2015)",
    affiliation: "Avengers · Pym Tech",
    primaryBase: "San Francisco",
    status: "Active",
    threatLevel: 'QUANTUM SCALE-SHIFTER',
    quote: "No, I'm serious, man. I'm not going back. I got a daughter to take care of.",
    signatureTitle: 'PYM PARTICLE SHIFT',
    signatureSubtitle: 'SUB-ATOMIC SHRINK -> GIANT-MAN EXPANSION',
    signatureDurationMs: 2650,
    bio: "Quantum-realm infiltrator scaling effortlessly between ant-size and Giant-Man.",
    timeline: [
      { year: '2015', film: 'Ant-Man', event: 'Cross Technologies Heist', detail: 'Defeated Yellowjacket by going subatomic.', youtubeId: 'ErWEaNhagwk', thumbnail: '/images/timeline/ant-man-0.jpg?v=1' },
      { year: '2016', film: 'Civil War', event: 'First Giant-Man Debut', detail: 'Grew 65 feet tall at Leipzig Airport to cover Cap’s escape.', youtubeId: 'UqJqSmjPTiw', thumbnail: '/images/timeline/ant-man-1.jpg?v=1' },
      { year: '2023', film: 'Endgame', event: 'Time Heist Architect', detail: 'Proposed the Quantum Time-Vortex rescue plan.', youtubeId: 'zx5TAXq1blc', thumbnail: '/images/timeline/ant-man-2.jpg?v=1' },
      { year: '2023', film: 'Quantumania', event: 'Kang Confrontation', detail: 'Battled Kang the Conqueror inside the Quantum Realm.', youtubeId: 'GAd4YZAoL3E', thumbnail: '/images/timeline/ant-man-3.jpg?v=1' },
    ],
    allies: ['captain-america', 'sam-wilson', 'iron-man', 'hulk'],
    rivals: ['Kang the Conqueror', 'Yellowjacket', 'Ghost', 'M.O.D.O.K.'],
    eras: [
          {
                "id": "heist",
                "label": "2015 · HEIST",
                "stamp": "PYM REGULATOR INITIALIZED",
                "accent": "#f43f5e",
                "stats": {
                      "strength": 70,
                      "speed": 74,
                      "intelligence": 80,
                      "combat": 74,
                      "energy": 55,
                      "durability": 74
                }
          },
          {
                "id": "giant",
                "label": "2016 · GIANT-MAN",
                "stamp": "65-FOOT MASS DENSITY SURGE",
                "accent": "#e11d48",
                "stats": {
                      "strength": 92,
                      "speed": 72,
                      "intelligence": 82,
                      "combat": 76,
                      "energy": 62,
                      "durability": 88
                }
          },
          {
                "id": "qt",
                "label": "2023 · QUANTUM",
                "stamp": "TIME HEIST VORTEX NAVIGATOR",
                "accent": "#fb7185",
                "stats": {
                      "strength": 88,
                      "speed": 78,
                      "intelligence": 84,
                      "combat": 80,
                      "energy": 70,
                      "durability": 86
                }
          }
    ],
    stats: { strength: 86, speed: 78, intelligence: 82, combat: 76, energy: 66 },
    gear: [
      {
        name: 'Pym Particle Regulator Suit',
        type: 'Scale-Shift Armor',
        icon: 'pym',
        image: '/images/weapons/ant-man-pym-particle-regulator-suit.jpg?v=3',
        description:
          'Pressurized suit with red/blue Pym Particle vials regulating inter-atomic distance from sub-millimeter size to colossus scale.',
        specs: "PYM REGULATOR · SUBATOMIC SCALE",
      },
      {
        name: 'EMP Ant-Control Helmet',
        type: 'Neural Interface',
        icon: 'ant-helm',
        image: '/images/weapons/ant-man-emp-ant-control-helmet.jpg?v=3',
        description:
          'Cybernetic headgear transmitting olfactory and electromagnetic signals to command swarms of carpenter, fire, and crazy ants.',
        specs: "EMP HELMET · FORMICIDAE LINK",
      },
      {
        name: 'Pym Shrink / Grow Discs',
        type: 'Thrown Munitions',
        icon: 'disc',
        image: '/images/weapons/ant-man-pym-shrink-grow-discs.jpg?v=3',
        description:
          'Red and blue throwing discs capable of instantly shrinking buildings to pocket-size or enlarging toy trucks into battering rams.',
        specs: "PYM DISCS · INSTANT MASS SHIFT",
      },
    ],
    speechConfig: { pitch: 1.0, rate: 1.06 },
    portraitUrl: '/images/heroes/ant-man.jpg?v=3',
    gallery: [
      '/images/gallery/ant-man/1.jpg?v=1',
      '/images/gallery/ant-man/2.jpg?v=1',
      '/images/gallery/ant-man/3.jpg?v=1',
      '/images/gallery/ant-man/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/ant-man.mp3?v=5',
    audio: '/audio/ant-man.mp3?v=5',
    sketchfabSuitUid: '90122763afa94acc8f53a411d7203e51',
    sketchfabWeaponUid: '3463b16ffbc84d8181e21f65f318cc57',
    sketchfabWeaponFallbackUid: 'c8d50d2710494b7ea3a956db174c7e64',
    customVideoUrl: '',
  },
  {
    id: 'captain-marvel',
    code: 'SHIELD-11',
    alias: 'Captain Marvel',
    realName: 'Carol Danvers',
    category: 'Mystic & Cosmic',
    theme: {
      primary: '#eab308',
      secondary: '#3b82f6',
      accent: '#fef9c3',
      glow: 'rgba(234, 179, 8, 0.65)',
      bgTint: 'rgba(234, 179, 8, 0.14)',
    },
    firstAppearance: "Captain Marvel (2019)",
    affiliation: "Avengers · S.A.B.E.R.",
    primaryBase: "Deep Space",
    status: "Active",
    threatLevel: 'COSMIC BINARY / PLANETARY',
    quote: 'Higher, further, faster, baby.',
    signatureTitle: 'BINARY PHOTON FLARE',
    signatureSubtitle: 'TESSERACT COSMIC OVERCHARGE // WARP SPEED',
    signatureDurationMs: 2700,
    bio: "Photon-powered cosmic guardian defending deep-space star sectors at Mach-plus.",
    timeline: [
      { year: '1995', film: 'Captain Marvel', event: 'Binary Unleashed', detail: 'Removed the Kree inhibitor and drove off Ronan’s fleet.', youtubeId: 'P5NXCdNDiD4', thumbnail: '/images/timeline/captain-marvel-0.jpg?v=1' },
      { year: '2019', film: 'Endgame', event: 'Sanctuary II Destruction', detail: 'Annihilated Thanos’ flagship single-handedly.', youtubeId: 'SMK7QiobVnI', thumbnail: '/images/timeline/captain-marvel-1.jpg?v=1' },
      { year: '2023', film: 'The Marvels', event: 'Hala Sun Reignited', detail: 'Reignited Hala’s dying star at full Binary output.', youtubeId: 'RPycW6C0n4w', thumbnail: '/images/timeline/captain-marvel-2.jpg?v=1' },
    ],
    allies: ['thor', 'iron-man', 'captain-america', 'black-widow'],
    rivals: ['Yon-Rogg', 'Supreme Intelligence', 'Dar-Benn', 'Thanos'],
    eras: [
          {
                "id": "kree",
                "label": "1995 · STARFORCE",
                "stamp": "KREE INHIBITOR REMOVED",
                "accent": "#3b82f6",
                "stats": {
                      "strength": 92,
                      "speed": 94,
                      "intelligence": 80,
                      "combat": 90,
                      "energy": 94,
                      "durability": 94
                }
          },
          {
                "id": "eg",
                "label": "2023 · BINARY",
                "stamp": "SANCTUARY II ORBITAL BREACH",
                "accent": "#eab308",
                "stats": {
                      "strength": 98,
                      "speed": 100,
                      "intelligence": 82,
                      "combat": 92,
                      "energy": 100,
                      "durability": 98
                }
          },
          {
                "id": "mar",
                "label": "2023 · COSMIC",
                "stamp": "HALA SUN RE-IGNITED",
                "accent": "#facc15",
                "stats": {
                      "strength": 99,
                      "speed": 100,
                      "intelligence": 84,
                      "combat": 92,
                      "energy": 100,
                      "durability": 99
                }
          }
    ],
    stats: { strength: 97, speed: 100, intelligence: 82, combat: 90, energy: 100 },
    gear: [
      {
        name: 'Binary Photon Absorption',
        type: 'Cosmic Power',
        icon: 'starburst',
        image: '/images/weapons/captain-marvel-binary-photon-absorption.jpg?v=3',
        description:
          'Cellular absorption of cosmic radiation and kinetic beams, fueling devastating photon blasts and incandescent Binary flight.',
        specs: "TESSERACT CORE · PHOTON ABSORPTION",
      },
      {
        name: 'Kree-Modified Tactical Suit',
        type: 'Space-Grade Armor',
        icon: 'kree-suit',
        image: '/images/weapons/captain-marvel-kree-modified-tactical-suit.jpg?v=3',
        description:
          'Color-customizable vacuum-sealed space combat armor with retractable helmet breathing apparatus for deep-space battles.',
        specs: "KREE SUIT · HYPER-SPACE SEAL",
      },
      {
        name: 'Quantum-Tuned Pager',
        type: 'Universal Beacon',
        icon: 'pager',
        image: '/images/weapons/captain-marvel-quantum-tuned-pager.jpg?v=3',
        description:
          'Upgraded 1995 Motorola transceiver modified by Danvers to signal across multiple galaxies in extreme emergencies.',
        specs: "FURY PAGER · QUANTUM RELAY",
      },
    ],
    speechConfig: { pitch: 1.04, rate: 0.98 },
    portraitUrl: '/images/heroes/captain-marvel.jpg?v=3',
    gallery: [
      '/images/gallery/captain-marvel/1.jpg?v=1',
      '/images/gallery/captain-marvel/2.jpg?v=1',
      '/images/gallery/captain-marvel/3.jpg?v=1',
      '/images/gallery/captain-marvel/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/captain-marvel.mp3?v=5',
    audio: '/audio/captain-marvel.mp3?v=5',
    sketchfabSuitUid: '7675732842ff4798ba3d9665f1debd04',
    sketchfabWeaponUid: null,
    sketchfabWeaponFallbackUid: null,
    customVideoUrl: '',
  },
  {
    id: 'star-lord',
    code: 'SHIELD-12',
    alias: 'Star-Lord',
    realName: 'Peter Quill',
    category: 'Mystic & Cosmic',
    theme: {
      primary: '#d946ef',
      secondary: '#eab308',
      accent: '#fae8ff',
      glow: 'rgba(217, 70, 239, 0.6)',
      bgTint: 'rgba(217, 70, 239, 0.15)',
    },
    firstAppearance: "Guardians (2014)",
    affiliation: "Guardians",
    primaryBase: "Knowhere · Milano",
    status: "Active",
    threatLevel: 'COSMIC OUTLAW / CELESTIAL',
    quote: "You shoot my guy and I'll blast him. Let's go!",
    signatureTitle: 'AWESOME MIX OVERDRIVE',
    signatureSubtitle: 'WALKMAN SYNC // QUAD BLASTER BARRAGE',
    signatureDurationMs: 2650,
    bio: "Outlaw cosmic captain commanding the Guardians with quad plasma blasters.",
    timeline: [
      { year: '2014', film: 'Guardians Vol. 1', event: 'Battle of Xandar', detail: 'Distracted Ronan with a dance-off and shared the Power Stone.', youtubeId: 'rLM-bmdTuy0', thumbnail: '/images/timeline/star-lord-0.jpg?v=1' },
      { year: '2017', film: 'Guardians Vol. 2', event: 'Ego Destruction', detail: 'Sacrificed Celestial immortality to save the galaxy from Ego.', youtubeId: 'NuWC6-ZfaZE', thumbnail: '/images/timeline/star-lord-1.jpg?v=1' },
      { year: '2018', film: 'Infinity War', event: 'Titan Ambush', detail: 'Coordinated Iron Man, Strange, and Guardians against Thanos.', youtubeId: 'WeyCKtgzzsg', thumbnail: '/images/timeline/star-lord-2.jpg?v=1' },
      { year: '2023', film: 'Guardians Vol. 3', event: 'Return to Earth', detail: 'Stopped High Evolutionary and passed leadership to Rocket.', youtubeId: 'C7baphtX4SQ', thumbnail: '/images/timeline/star-lord-3.jpg?v=1' },
    ],
    allies: ['thor', 'iron-man', 'spider-man', 'doctor-strange'],
    rivals: ['Ronan the Accuser', 'Ego the Living Planet', 'High Evolutionary'],
    eras: [
          {
                "id": "morag",
                "label": "2014 · MILANO",
                "stamp": "POWER STONE CONTAINMENT",
                "accent": "#d946ef",
                "stats": {
                      "strength": 66,
                      "speed": 76,
                      "intelligence": 76,
                      "combat": 80,
                      "energy": 74,
                      "durability": 72
                }
          },
          {
                "id": "ego",
                "label": "2017 · CELESTIAL",
                "stamp": "ETERNITY SPARK CHANNELED",
                "accent": "#ec4899",
                "stats": {
                      "strength": 78,
                      "speed": 82,
                      "intelligence": 78,
                      "combat": 82,
                      "energy": 90,
                      "durability": 82
                }
          },
          {
                "id": "v3",
                "label": "2023 · KNOWHERE",
                "stamp": "LEGENDARY STAR-LORD EARTHBOUND",
                "accent": "#e879f9",
                "stats": {
                      "strength": 68,
                      "speed": 78,
                      "intelligence": 82,
                      "combat": 85,
                      "energy": 78,
                      "durability": 74
                }
          }
    ],
    stats: { strength: 68, speed: 78, intelligence: 78, combat: 82, energy: 78 },
    gear: [
      {
        name: 'Dual Quad Blasters',
        type: 'Cosmic Firearms',
        icon: 'blaster',
        image: '/images/weapons/star-lord-dual-quad-blasters.jpg?v=3',
        description:
          'Twin multi-barrel energy pistols firing either lethal plasma bolts or non-lethal high-voltage stun arcs.',
        specs: "QUAD BLASTERS · PLASMA + LETHAL",
      },
      {
        name: 'Star-Lord Retractable Helmet',
        type: 'Space Mask',
        icon: 'starlord-helm',
        image: '/images/weapons/star-lord-star-lord-retractable-helmet.jpg?v=3',
        description:
          'Ear-piece deployed nanotech mask providing thermal HUD optics, universal translator, and vacuum oxygen supply.',
        specs: "AERO-HELMET · VACUUM OXYGEN",
      },
      {
        name: 'Sony Walkman TPS-L2 & Jet Boots',
        type: 'Relic & Propulsion',
        icon: 'cassette',
        image: '/images/weapons/star-lord-sony-walkman-tps-l2-jet-boots.jpg?v=3',
        description:
          'Classic 1979 cassette player spinning Awesome Mix Vol. 1 & 2, paired with ankle thrusters for zero-G acrobatics.',
        specs: "TPS-L2 DECK · AWESOME MIX",
      },
    ],
    speechConfig: { pitch: 0.98, rate: 1.03 },
    portraitUrl: '/images/heroes/star-lord.jpg?v=3',
    gallery: [
      '/images/gallery/star-lord/1.jpg?v=1',
      '/images/gallery/star-lord/2.jpg?v=1',
      '/images/gallery/star-lord/3.jpg?v=1',
      '/images/gallery/star-lord/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/star-lord.mp3?v=5',
    audio: '/audio/star-lord.mp3?v=5',
    sketchfabSuitUid: '7c33186c06af410ca1fe2cbc57ebb084',
    sketchfabWeaponUid: '86b6ca5a4b774daab05484c1ce5f1966',
    sketchfabWeaponFallbackUid: 'f878424c4d2f4ddabf8eda88bee2c081',
    customVideoUrl: '',
  },
  // --- 10 NEW MCU HEROES ---
  {
    id: 'hawkeye',
    code: 'SHIELD-13',
    alias: 'Hawkeye',
    realName: 'Clint Barton',
    category: 'Original Avengers',
    theme: {
      primary: '#7e22ce',
      secondary: '#c084fc',
      accent: '#f3e8ff',
      glow: 'rgba(126, 34, 206, 0.6)',
      bgTint: 'rgba(126, 34, 206, 0.16)',
    },
    firstAppearance: "Thor (2011)",
    affiliation: "Avengers · S.H.I.E.L.D.",
    primaryBase: "Iowa Homestead",
    status: "Active",
    threatLevel: 'ALPHA MARKSMAN / RONIN',
    quote: "All right, we're all clear here.",
    signatureTitle: 'BULLSEYE VOLLEY',
    signatureSubtitle: 'TARGET LOCK // TRICK ARROW PRECISION',
    signatureDurationMs: 2600,
    bio: "Unerring S.H.I.E.L.D. marksman turning impossible trajectories into precision strikes.",
    timeline: [
      { year: '2012', film: 'The Avengers', event: 'Battle of New York', detail: 'Held Chrysler Building perch calling Chitauri patterns.', youtubeId: 'DaG__ebOS-c', thumbnail: '/images/timeline/hawkeye-0.jpg?v=1' },
      { year: '2015', film: 'Age of Ultron', event: 'Sokovia Pep Talk', detail: 'Inspired Scarlet Witch to step out as an Avenger.', youtubeId: 'zWLwP9pEWB8', thumbnail: '/images/timeline/hawkeye-1.jpg?v=1' },
      { year: '2023', film: 'Endgame', event: 'Vormir Gauntlet Run', detail: 'Retrieved the Soul Stone and outran Outriders.', youtubeId: 'WxPSZ8uAb9Y', thumbnail: '/images/timeline/hawkeye-2.jpg?v=1' },
      { year: '2024', film: 'Hawkeye', event: 'Rockefeller Plaza', detail: 'Teamed with Kate Bishop to defeat the Tracksuit Mafia.', youtubeId: 'mMvu2TKLQSg', thumbnail: '/images/timeline/hawkeye-3.jpg?v=1' },
    ],
    allies: ['black-widow', 'scarlet-witch', 'captain-america', 'ant-man'],
    rivals: ['Kingpin', 'Yelena Belova', 'Ultron', 'Loki'],
    eras: [
          {
                "id": "ny",
                "label": "2012 · AVENGERS",
                "stamp": "OVERWATCH ZERO-MISS RECORD",
                "accent": "#9333ea",
                "stats": {
                      "strength": 64,
                      "speed": 76,
                      "intelligence": 82,
                      "combat": 92,
                      "energy": 56,
                      "durability": 70
                }
          },
          {
                "id": "ronin",
                "label": "2019 · RONIN",
                "stamp": "TOKYO UNDERWORLD PURGE",
                "accent": "#7e22ce",
                "stats": {
                      "strength": 66,
                      "speed": 80,
                      "intelligence": 84,
                      "combat": 96,
                      "energy": 45,
                      "durability": 72
                }
          },
          {
                "id": "nyc",
                "label": "2021 · MENTOR",
                "stamp": "PYM & TRICK ARROW ARSENAL",
                "accent": "#a855f7",
                "stats": {
                      "strength": 64,
                      "speed": 78,
                      "intelligence": 86,
                      "combat": 94,
                      "energy": 64,
                      "durability": 72
                }
          }
    ],
    stats: { strength: 64, speed: 78, intelligence: 84, combat: 94, energy: 58 },
    gear: [
      {
        name: 'Recurve Bow & Trick Arrows',
        type: 'Precision Ranged',
        icon: 'bow',
        image: '/images/weapons/hawkeye-recurve-bow-trick-arrows.jpg?v=3',
        description:
          'Collapsible tactical recurve bow paired with a motorized quiver cycling explosive, Pym-particle, acid, and EMP arrowheads.',
        specs: "RECURVE BOW · 250 LB DRAW",
      },
      {
        name: 'Ronin Katana',
        type: 'Melee Blade',
        icon: 'katana',
        image: '/images/weapons/hawkeye-ronin-katana.jpg?v=3',
        description:
          'Retractable high-carbon steel blade carried during Barton’s vigilante years dismantling global crime syndicates.',
        specs: "RONIN BLADE · CARBON FOLDED",
      },
      {
        name: 'Stark Tactical Quiver & Visor',
        type: 'Optic Tech',
        icon: 'hud',
        image: '/images/weapons/hawkeye-stark-tactical-quiver-visor.jpg?v=3',
        description:
          'Wind-telemetry ocular gear and motorized arrowhead selector engineered for instantaneous mid-air selection.',
        specs: "STARK QUIVER · AUTO-TIP SELECT",
      },
    ],
    speechConfig: { pitch: 0.94, rate: 1.0 },
    portraitUrl: '/images/heroes/hawkeye.jpg?v=3',
    gallery: [
      '/images/gallery/hawkeye/1.jpg?v=1',
      '/images/gallery/hawkeye/2.jpg?v=1',
      '/images/gallery/hawkeye/3.jpg?v=1',
      '/images/gallery/hawkeye/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/hawkeye.mp3?v=5',
    audio: '/audio/hawkeye.mp3?v=5',
    sketchfabSuitUid: 'a39be64c082a48a899571bae4468550b',
    sketchfabWeaponUid: '8df05bc1e2ae4be9854ffae1ef71ba1c',
    sketchfabWeaponFallbackUid: 'fe8001398ee24262b80657c657d036d3',
    customVideoUrl: '',
  },
  {
    id: 'shang-chi',
    code: 'SHIELD-14',
    alias: 'Shang-Chi',
    realName: 'Xu Shang-Chi',
    category: 'Mystic & Cosmic',
    theme: {
      primary: '#d97706',
      secondary: '#ef4444',
      accent: '#fef3c7',
      glow: 'rgba(217, 119, 6, 0.65)',
      bgTint: 'rgba(217, 119, 6, 0.16)',
    },
    firstAppearance: "Shang-Chi (2021)",
    affiliation: "Ta Lo · Avengers",
    primaryBase: "San Francisco",
    status: "Active",
    threatLevel: 'OMEGA / TEN RINGS WIELDER',
    quote: 'Are you here to help the people holding your own mother captive?',
    signatureTitle: 'TEN RINGS CONVERGENCE',
    signatureSubtitle: 'TA LO DRAGON AURA // KINETIC RING IMPACT',
    signatureDurationMs: 2700,
    bio: "Grandmaster martial artist harnessing Ta Lo grace and the Ten Rings.",
    timeline: [
      { year: '2024', film: 'Shang-Chi', event: 'San Francisco Bus Fight', detail: 'Fought Razor Fist while protecting Katy and the pendant.', youtubeId: 'gxCtHmPOqtg', thumbnail: '/images/timeline/shang-chi-0.jpg?v=1' },
      { year: '2024', film: 'Shang-Chi', event: 'Macau Scaffolding Duel', detail: 'Battled Death Dealer across neon bamboo scaffolding.', youtubeId: 'FGhgKRztpdE', thumbnail: '/images/timeline/shang-chi-1.jpg?v=1' },
      { year: '2024', film: 'Shang-Chi', event: 'Battle of Ta Lo', detail: 'Slayed the Dweller-in-Darkness alongside the Great Protector.', youtubeId: 'l66NJcjEy1k', thumbnail: '/images/timeline/shang-chi-2.jpg?v=1' },
      { year: '2024', film: 'Shang-Chi', event: 'Sanctum Holo-Briefing', detail: 'Met Wong, Bruce Banner, and Carol Danvers over the Rings’ beacon.', youtubeId: 'bpm6P4oQZbU', thumbnail: '/images/timeline/shang-chi-3.jpg?v=1' },
    ],
    allies: ['doctor-strange', 'hulk', 'captain-marvel', 'thor'],
    rivals: ['Xu Wenwu', 'Dweller-in-Darkness', 'Razor Fist', 'Death Dealer'],
    eras: [
          {
                "id": "bus",
                "label": "2021 · BUS AMBUSH",
                "stamp": "TEN RINGS ASSASSIN TRAINING",
                "accent": "#ea580c",
                "stats": {
                      "strength": 74,
                      "speed": 86,
                      "intelligence": 78,
                      "combat": 97,
                      "energy": 42,
                      "durability": 78
                }
          },
          {
                "id": "talo",
                "label": "2021 · TA LO",
                "stamp": "GREAT PROTECTOR DRAGON WEAVE",
                "accent": "#d97706",
                "stats": {
                      "strength": 82,
                      "speed": 90,
                      "intelligence": 80,
                      "combat": 99,
                      "energy": 74,
                      "durability": 86
                }
          },
          {
                "id": "rings",
                "label": "2021 · TEN RINGS",
                "stamp": "COSMIC BEACON HARMONICS",
                "accent": "#f59e0b",
                "stats": {
                      "strength": 92,
                      "speed": 92,
                      "intelligence": 82,
                      "combat": 99,
                      "energy": 96,
                      "durability": 92
                }
          }
    ],
    stats: { strength: 88, speed: 90, intelligence: 80, combat: 99, energy: 92 },
    gear: [
      {
        name: 'The Ten Rings',
        type: 'Cosmic Artifact',
        icon: 'rings',
        image: '/images/weapons/shang-chi-the-ten-rings.jpg?v=3',
        description:
          'Ten near-indestructible forearm rings of unknown cosmic origin that grant longevity, orbital energy blasts, and explosive propulsion.',
        specs: "TEN RINGS · KINETIC SHOCKWAVE",
      },
      {
        name: 'Dragon Scale Armor',
        type: 'Ta Lo Battle Gear',
        icon: 'dragon',
        image: '/images/weapons/shang-chi-dragon-scale-armor.jpg?v=3',
        description:
          'Crimson-and-white ceremonial armor woven from sheds of the Great Protector dragon, resilient against soul-eater claws.',
        specs: "DRAGON SCALE · ENERGY DISPERSAL",
      },
      {
        name: 'Dragon-Scale Bo Staff',
        type: 'Mystic Melee',
        icon: 'staff',
        image: '/images/weapons/shang-chi-dragon-scale-bo-staff.jpg?v=3',
        description:
          'Lightweight Ta Lo combat staff carved from sacred wood and tipped with enchanted dragon scales.',
        specs: "TA LO STAFF · SPIRIT CONDUIT",
      },
    ],
    speechConfig: { pitch: 0.98, rate: 0.98 },
    portraitUrl: '/images/heroes/shang-chi.jpg?v=3',
    gallery: [
      '/images/gallery/shang-chi/1.jpg?v=1',
      '/images/gallery/shang-chi/2.jpg?v=1',
      '/images/gallery/shang-chi/3.jpg?v=1',
      '/images/gallery/shang-chi/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/shang-chi.mp3?v=5',
    audio: '/audio/shang-chi.mp3?v=5',
    sketchfabSuitUid: 'fadf9e85724a4cd5be294aef4354a6ba',
    sketchfabWeaponUid: '497a76539c3c4a089ab73ac8dc39e536',
    sketchfabWeaponFallbackUid: 'd3b3b3e746664133ad1dffdee02042a6',
    customVideoUrl: '',
  },
  {
    id: 'loki',
    code: 'SHIELD-15',
    alias: 'Loki',
    realName: 'Loki Laufeyson',
    category: 'Mystic & Cosmic',
    theme: {
      primary: '#10b981',
      secondary: '#f59e0b',
      accent: '#d1fae5',
      glow: 'rgba(16, 185, 129, 0.6)',
      bgTint: 'rgba(16, 185, 129, 0.16)',
    },
    firstAppearance: "Thor (2011)",
    affiliation: "TVA · Yggdrasil",
    primaryBase: "End of Time",
    status: "God of Stories",
    threatLevel: 'MULTIVERSAL / GOD OF STORIES',
    quote: "I have been falling... for thirty minutes!",
    signatureTitle: 'GLORIOUS PURPOSE',
    signatureSubtitle: 'EMERALD ILLUSION SHATTER // TIMELINE BRANCHES',
    signatureDurationMs: 2700,
    bio: "Asgardian trickster reborn as guardian of the living multiverse branches.",
    timeline: [
      { year: '2012', film: 'The Avengers', event: 'Invasion of New York', detail: 'Wielded the Mind Stone Scepter until captured at Stark Tower.', youtubeId: 'sgn8S3yFd0Q', thumbnail: '/images/timeline/loki-0.jpg?v=1' },
      { year: '2017', film: 'Ragnarok', event: 'Asgardian Rescue', detail: 'Arrived with the Statesman to evacuate the people of Asgard.', youtubeId: 'JwBah2Smyew', thumbnail: '/images/timeline/loki-1.jpg?v=1' },
      { year: '2021', film: 'Loki S1', event: 'Citadel at End of Time', detail: 'Uncovered He Who Remains and the Sacred Timeline.', youtubeId: 'MAuai0JZJ2E', thumbnail: '/images/timeline/loki-2.jpg?v=1' },
      { year: '2023', film: 'Loki S2', event: 'God of Stories Throne', detail: 'Replaced the Temporal Loom with the living Multiverse Tree.', youtubeId: '10bUekIxguY', thumbnail: '/images/timeline/loki-3.jpg?v=1' },
    ],
    allies: ['thor', 'doctor-strange', 'scarlet-witch', 'wolverine'],
    rivals: ['He Who Remains', 'Kang', 'Thanos', 'Ravonna Renslayer'],
    eras: [
          {
                "id": "ny",
                "label": "2012 · SCEPTER",
                "stamp": "CHITAURI MIND STONE INVASION",
                "accent": "#059669",
                "stats": {
                      "strength": 76,
                      "speed": 78,
                      "intelligence": 92,
                      "combat": 82,
                      "energy": 90,
                      "durability": 84
                }
          },
          {
                "id": "tva",
                "label": "2021 · VARIANT L1130",
                "stamp": "TEMPORAL TIME-SLIPPING ACTIVE",
                "accent": "#10b981",
                "stats": {
                      "strength": 74,
                      "speed": 80,
                      "intelligence": 95,
                      "combat": 84,
                      "energy": 88,
                      "durability": 82
                }
          },
          {
                "id": "god",
                "label": "2023 · GOD OF STORIES",
                "stamp": "LIVING MULTIVERSE ANCHOR",
                "accent": "#34d399",
                "stats": {
                      "strength": 82,
                      "speed": 84,
                      "intelligence": 98,
                      "combat": 86,
                      "energy": 99,
                      "durability": 94
                }
          }
    ],
    stats: { strength: 76, speed: 80, intelligence: 94, combat: 84, energy: 94 },
    gear: [
      {
        name: 'Laevateinn Dual Daggers',
        type: 'Asgardian Blades',
        icon: 'daggers',
        image: '/images/weapons/loki-laevateinn-dual-daggers.jpg?v=3',
        description:
          'Twin enchanted Uru-forged throwing and melee daggers conjured instantaneously from emerald pockets of space.',
        specs: "LAEVATEINN · ASGARDIAN STEEL",
      },
      {
        name: 'Chitauri Mind Scepter',
        type: 'Infinity Relic',
        icon: 'scepter',
        image: '/images/weapons/loki-chitauri-mind-scepter.jpg?v=3',
        description:
          'Gold staff housing the Mind Stone capable of firing concussive blue energy bolts and enslaving minds on contact.',
        specs: "CHITAURI SCEPTER · MIND MATRIX",
      },
      {
        name: 'TVA TemPad',
        type: 'Temporal Tech',
        icon: 'tempad',
        image: '/images/weapons/loki-tva-tempad.jpg?v=3',
        description:
          'Time Variance Authority handheld pad opening Timedoors across any historical era or branching reality.',
        specs: "TVA TEMPAD · TIMELINE DOOR",
      },
    ],
    speechConfig: { pitch: 0.9, rate: 0.95 },
    portraitUrl: '/images/heroes/loki.jpg?v=3',
    gallery: [
      '/images/gallery/loki/1.jpg?v=1',
      '/images/gallery/loki/2.jpg?v=1',
      '/images/gallery/loki/3.jpg?v=1',
      '/images/gallery/loki/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/loki.mp3?v=6',
    audio: '/audio/loki.mp3?v=6',
    sketchfabSuitUid: 'fcf9ca94b4954543ab1e68aebb968688',
    sketchfabWeaponUid: 'cd1e287240584e15a421a2d6430d1770',
    sketchfabWeaponFallbackUid: 'f5fe21ce5c9140b3984a430300f81350',
    customVideoUrl: '',
  },
  {
    id: 'vision',
    code: 'SHIELD-16',
    alias: 'Vision',
    realName: 'The Vision',
    category: 'Mystic & Cosmic',
    theme: {
      primary: '#eab308',
      secondary: '#dc2626',
      accent: '#fef9c3',
      glow: 'rgba(234, 179, 8, 0.6)',
      bgTint: 'rgba(234, 179, 8, 0.15)',
    },
    firstAppearance: "Age of Ultron (2015)",
    affiliation: "Avengers",
    primaryBase: "Upstate Compound",
    status: "White Vision",
    threatLevel: 'OMEGA SYNTHEZOID / MIND STONE',
    quote: "They're doomed.",
    signatureTitle: 'MIND STONE SOLAR BEAM',
    signatureSubtitle: 'SYNTHEZOID PHASE SHIFT // DENSITY OVERRIDE',
    signatureDurationMs: 2650,
    bio: "Vibranium synthezoid balancing density shifting with Mind Stone solar beams.",
    timeline: [
      { year: '2015', film: 'Age of Ultron', event: 'Birth in Avengers Tower', detail: 'Purged Ultron from the internet and proved worthy of Mjolnir.', youtubeId: 'T8eYicCBy1E', thumbnail: '/images/timeline/vision-0.jpg?v=1' },
      { year: '2016', film: 'Civil War', event: 'Berlin Airport', detail: 'Fought alongside Iron Man’s faction at Leipzig Airport.', youtubeId: 'GV9AEEIeHrQ', thumbnail: '/images/timeline/vision-1.jpg?v=1' },
      { year: '2018', film: 'Infinity War', event: 'Mind Stone Sacrifice', detail: 'Destroyed the Mind Stone before Thanos reversed time.', youtubeId: 'HPWlLyi45GA', thumbnail: '/images/timeline/vision-2.jpg?v=1' },
      { year: '2021', film: 'WandaVision', event: 'Ship of Theseus', detail: 'Hex Vision unlocked White Vision’s restored memories.', youtubeId: 'ldoh71uNZmk', thumbnail: '/images/timeline/vision-3.jpg?v=1' },
    ],
    allies: ['scarlet-witch', 'iron-man', 'thor', 'captain-america'],
    rivals: ['Ultron', 'Corvus Glaive', 'Thanos'],
    eras: [
          {
                "id": "aou",
                "label": "2015 · BIRTH",
                "stamp": "CRADLE SYNTHESIS COMPLETE",
                "accent": "#eab308",
                "stats": {
                      "strength": 92,
                      "speed": 86,
                      "intelligence": 98,
                      "combat": 82,
                      "energy": 98,
                      "durability": 94
                }
          },
          {
                "id": "cw",
                "label": "2016 · ACCORDS",
                "stamp": "DENSITY PHASE & OVERWATCH",
                "accent": "#ca8a04",
                "stats": {
                      "strength": 92,
                      "speed": 86,
                      "intelligence": 99,
                      "combat": 84,
                      "energy": 96,
                      "durability": 94
                }
          },
          {
                "id": "wv",
                "label": "2021 · WHITE VISION",
                "stamp": "MEMORIES UNLOCKED IN WESTVIEW",
                "accent": "#e2e8f0",
                "stats": {
                      "strength": 92,
                      "speed": 88,
                      "intelligence": 99,
                      "combat": 86,
                      "energy": 92,
                      "durability": 96
                }
          }
    ],
    stats: { strength: 92, speed: 86, intelligence: 98, combat: 82, energy: 98 },
    gear: [
      {
        name: 'Mind Stone Solar Beam',
        type: 'Infinity Energy',
        icon: 'mindstone',
        image: '/images/weapons/vision-mind-stone-solar-beam.jpg?v=3',
        description:
          'Focused golden-amber thermal energy beam channeled straight from the Mind Stone embedded in Vision’s forehead.',
        specs: "MIND STONE · SOLAR PLASMA BEAM",
      },
      {
        name: 'Synthezoid Vibranium Body',
        type: 'Bio-Synthetic Chassis',
        icon: 'synthezoid',
        image: '/images/weapons/vision-synthezoid-vibranium-body.jpg?v=3',
        description:
          'Organic cellular tissue bonded to Vibranium atoms, permitting seamless cellular regeneration, flight, and phasing.',
        specs: "VIBRANIUM BODY · PHASE SHIFT",
      },
      {
        name: 'Synthesized Phase Cape',
        type: 'Adaptive Mantle',
        icon: 'cloak',
        image: '/images/weapons/vision-synthesized-phase-cape.jpg?v=3',
        description:
          'Woven-matter golden cape manifested instantaneously after observing Thor’s Asgardian mantle.',
        specs: "SYNTH CAPE · AERO-STABILIZER",
      },
    ],
    speechConfig: { pitch: 0.92, rate: 0.94 },
    portraitUrl: '/images/heroes/vision.jpg?v=3',
    gallery: [
      '/images/gallery/vision/1.jpg?v=1',
      '/images/gallery/vision/2.jpg?v=1',
      '/images/gallery/vision/3.jpg?v=1',
      '/images/gallery/vision/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/vision.mp3?v=5',
    audio: '/audio/vision.mp3?v=5',
    sketchfabSuitUid: 'bd01137f611445f88950d3c35e44c6cf',
    sketchfabWeaponUid: null,
    sketchfabWeaponFallbackUid: null,
    customVideoUrl: '',
  },
  {
    id: 'winter-soldier',
    code: 'SHIELD-17',
    alias: 'Winter Soldier',
    realName: 'Bucky Barnes',
    category: 'Wakanda',
    theme: {
      primary: '#64748b',
      secondary: '#ef4444',
      accent: '#e2e8f0',
      glow: 'rgba(100, 116, 139, 0.65)',
      bgTint: 'rgba(100, 116, 139, 0.18)',
    },
    firstAppearance: "First Avenger (2011)",
    affiliation: "Wakanda · Avengers",
    primaryBase: "Brooklyn · Wakanda",
    status: "Cleared",
    threatLevel: 'ALPHA SUPER-SOLDIER',
    quote: 'Tell us what you know about the super soldier serum.',
    signatureTitle: 'WHITE WOLF LOCK',
    signatureSubtitle: 'WAKANDAN VIBRANIUM ARM // TACTICAL SWEEP',
    signatureDurationMs: 2600,
    bio: "Redeemed super-soldier wielding a Wakandan Vibranium cybernetic arm.",
    timeline: [
      { year: '2014', film: 'Winter Soldier', event: 'D.C. Highway Ambush', detail: 'Ambushed Cap and Black Widow before remembering Steve.', youtubeId: '2bWWBjKEiZA', thumbnail: '/images/timeline/winter-soldier-0.jpg?v=1' },
      { year: '2016', film: 'Civil War', event: 'Wakandan Sanctuary', detail: 'Entered cryo-sleep until Shuri purged his HYDRA triggers.', youtubeId: 'zZ3i35msNNg', thumbnail: '/images/timeline/winter-soldier-1.jpg?v=1' },
      { year: '2018', film: 'Infinity War', event: 'White Wolf Defense', detail: 'Fought beside Rocket and T’Challa at the Wakandan barrier.', youtubeId: '0_YlIA7tQgs', thumbnail: '/images/timeline/winter-soldier-2.jpg?v=1' },
      { year: '2021', film: 'Falcon & Winter Soldier', event: 'Atonement Complete', detail: 'Aided Sam Wilson in defeating the Flag Smashers.', youtubeId: 'H9GPm8uG8Es', thumbnail: '/images/timeline/winter-soldier-3.jpg?v=1' },
    ],
    allies: ['captain-america', 'sam-wilson', 'black-panther', 'black-widow'],
    rivals: ['Baron Zemo', 'Iron Man (Civil War)', 'John Walker', 'Flag Smashers'],
    eras: [
          {
                "id": "hydra",
                "label": "2014 · ASSET",
                "stamp": "D.C. HIGHWAY INTERCEPT",
                "accent": "#ef4444",
                "stats": {
                      "strength": 84,
                      "speed": 80,
                      "intelligence": 74,
                      "combat": 95,
                      "energy": 45,
                      "durability": 86
                }
          },
          {
                "id": "wolf",
                "label": "2018 · WHITE WOLF",
                "stamp": "TRIGGER PHRASES PURGED",
                "accent": "#64748b",
                "stats": {
                      "strength": 86,
                      "speed": 80,
                      "intelligence": 78,
                      "combat": 95,
                      "energy": 48,
                      "durability": 90
                }
          },
          {
                "id": "fatws",
                "label": "2021 · BUCK",
                "stamp": "WAKANDAN BLACK-GOLD PROSTHETIC",
                "accent": "#94a3b8",
                "stats": {
                      "strength": 88,
                      "speed": 82,
                      "intelligence": 82,
                      "combat": 96,
                      "energy": 50,
                      "durability": 92
                }
          }
    ],
    stats: { strength: 86, speed: 80, intelligence: 78, combat: 95, energy: 48 },
    gear: [
      {
        name: 'Wakandan Vibranium Arm',
        type: 'Cybernetic Prosthetic',
        icon: 'arm',
        image: '/images/weapons/winter-soldier-wakandan-vibranium-arm.jpg?v=3',
        description:
          'Black-and-gold Vibranium bionic arm crafted by Shuri to replace his HYDRA titanium prosthetic with unmatched strength.',
        specs: "WAKANDAN ARM · TITANIUM TORQUE",
      },
      {
        name: 'Tactical Marksman Rifle',
        type: 'Heavy Ordnance',
        icon: 'rifle',
        image: '/images/weapons/winter-soldier-tactical-marksman-rifle.jpg?v=3',
        description:
          'Custom M249 SAW / tactical marksman carbine deployed during the Battle of Wakanda and Battle of Earth.',
        specs: "MARKSMAN RIFLE · SUPPRESSED OPS",
      },
      {
        name: 'Gerber Combat Knife',
        type: 'CQC Sidearm',
        icon: 'dagger',
        image: '/images/weapons/winter-soldier-gerber-combat-knife.jpg?v=3',
        description:
          'Signature matte-black tactical dagger spun effortlessly mid-duel to deflect strikes at razor speed.',
        specs: "GERBER DAGGER · CQC PARRY",
      },
    ],
    speechConfig: { pitch: 0.85, rate: 0.94 },
    portraitUrl: '/images/heroes/winter-soldier.jpg?v=3',
    gallery: [
      '/images/gallery/winter-soldier/1.jpg?v=1',
      '/images/gallery/winter-soldier/2.jpg?v=1',
      '/images/gallery/winter-soldier/3.jpg?v=1',
      '/images/gallery/winter-soldier/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/winter-soldier.mp3?v=5',
    audio: '/audio/winter-soldier.mp3?v=5',
    sketchfabSuitUid: 'e064e4d42135479995d7a26850f5e0f4',
    sketchfabWeaponUid: null,
    sketchfabWeaponFallbackUid: null,
    customVideoUrl: '',
  },
  {
    id: 'sam-wilson',
    code: 'SHIELD-18',
    alias: 'Captain America (Sam)',
    realName: 'Sam Wilson',
    category: 'Wakanda',
    theme: {
      primary: '#2563eb',
      secondary: '#f8fafc',
      accent: '#bfdbfe',
      glow: 'rgba(37, 99, 235, 0.65)',
      bgTint: 'rgba(37, 99, 235, 0.16)',
    },
    firstAppearance: "Winter Soldier (2014)",
    affiliation: "Avengers · USAF",
    primaryBase: "New Orleans · DC",
    status: "Captain America",
    threatLevel: 'APEX AERIAL / VIBRANIUM SHIELD',
    quote: "On your left.",
    signatureTitle: 'ON YOUR LEFT!',
    signatureSubtitle: 'EXO-7 VIBRANIUM WINGS // REDWING LOCK',
    signatureDurationMs: 2650,
    bio: "Pararescue veteran soaring with Wakandan wings and the Vibranium shield.",
    timeline: [
      { year: '2014', film: 'Winter Soldier', event: 'On Your Left', detail: 'First met Steve Rogers in D.C. and destroyed Insight Helicarriers.', youtubeId: 'UPt_cJpOrfw', thumbnail: '/images/timeline/sam-wilson-0.jpg?v=1' },
      { year: '2018', film: 'Infinity War', event: 'Edinburgh & Wakanda', detail: 'Backed up Cap in Scotland and provided aerial fire in Wakanda.', youtubeId: 'rI0-Nb9g7XE', thumbnail: '/images/timeline/sam-wilson-1.jpg?v=1' },
      { year: '2023', film: 'Endgame', event: 'Portal Vanguard', detail: 'First voice through the portals: "Cap, it’s Sam. On your left."', youtubeId: 'R4nTeKOpFR4', thumbnail: '/images/timeline/sam-wilson-2.jpg?v=1' },
      { year: '2021', film: 'Falcon & Winter Soldier', event: 'New Captain America', detail: 'Donned the Wakandan flight suit and reclaimed the shield.', youtubeId: 'VNT0gRyKrFU', thumbnail: '/images/timeline/sam-wilson-3.jpg?v=1' },
    ],
    allies: ['captain-america', 'winter-soldier', 'black-panther', 'ant-man'],
    rivals: ['Karli Morgenthau', 'Red Hulk', 'Crossbones', 'Thanos'],
    eras: [
          {
                "id": "exo7",
                "label": "2014 · FALCON",
                "stamp": "TRISKELION AIRSPACE ASSAULT",
                "accent": "#ef4444",
                "stats": {
                      "strength": 66,
                      "speed": 90,
                      "intelligence": 82,
                      "combat": 86,
                      "energy": 56,
                      "durability": 72
                }
          },
          {
                "id": "iw",
                "label": "2018 · REDWING",
                "stamp": "DUAL-TURBINE RECON WINGSUIT",
                "accent": "#64748b",
                "stats": {
                      "strength": 70,
                      "speed": 92,
                      "intelligence": 84,
                      "combat": 88,
                      "energy": 64,
                      "durability": 78
                }
          },
          {
                "id": "cap",
                "label": "2021 · CAPTAIN",
                "stamp": "VIBRANIUM WINGS + SHIELD",
                "accent": "#2563eb",
                "stats": {
                      "strength": 78,
                      "speed": 96,
                      "intelligence": 86,
                      "combat": 92,
                      "energy": 68,
                      "durability": 88
                }
          }
    ],
    stats: { strength: 76, speed: 94, intelligence: 84, combat: 90, energy: 64 },
    gear: [
      {
        name: 'EXO-7 Vibranium Wings',
        type: 'Wakandan Flight Suit',
        icon: 'wings',
        image: '/images/weapons/sam-wilson-exo-7-vibranium-wings.jpg?v=3',
        description:
          'Custom Wakandan-engineered Vibranium flight harness capable of supersonic thrust, kinetic blast absorption, and defensive wing-cocooning.',
        specs: "EXO-7 WINGS · MACH 2+ THRUST",
      },
      {
        name: "Captain America's Shield",
        type: 'Vibranium Disc',
        icon: 'shield',
        image: '/images/weapons/sam-wilson-captain-americas-shield.jpg?v=3',
        description:
          'Steve Rogers’ legendary star-spangled Vibranium shield mastered by Sam through relentless training.',
        specs: "VIBRANIUM SHIELD · AERIAL REBOUND",
      },
      {
        name: 'Redwing Drone',
        type: 'Tactical Recon AI',
        icon: 'drone',
        image: '/images/weapons/sam-wilson-redwing-drone.jpg?v=3',
        description:
          'Back-mounted autonomous reconnaissance and combat drone equipped with X-ray scanners, grappling cables, and micro-lasers.',
        specs: "REDWING DRONE · LIDAR TELEMETRY",
      },
    ],
    speechConfig: { pitch: 0.96, rate: 1.0 },
    portraitUrl: '/images/heroes/sam-wilson.jpg?v=3',
    gallery: [
      '/images/gallery/sam-wilson/1.jpg?v=1',
      '/images/gallery/sam-wilson/2.jpg?v=1',
      '/images/gallery/sam-wilson/3.jpg?v=1',
      '/images/gallery/sam-wilson/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/sam-wilson.mp3?v=5',
    audio: '/audio/sam-wilson.mp3?v=5',
    sketchfabSuitUid: '2b181ce81c0a421e9d765ed0e746c7ff',
    sketchfabWeaponUid: '05708f80e13a470faf80102991b0a0c5',
    sketchfabWeaponFallbackUid: null,
    customVideoUrl: '',
  },
  {
    id: 'daredevil',
    code: 'SHIELD-19',
    alias: 'Daredevil',
    realName: 'Matt Murdock',
    category: 'Street-Level',
    theme: {
      primary: '#991b1b',
      secondary: '#ef4444',
      accent: '#fecaca',
      glow: 'rgba(153, 27, 27, 0.7)',
      bgTint: 'rgba(153, 27, 27, 0.18)',
    },
    firstAppearance: "Hell's Kitchen (2015)",
    affiliation: "Nelson & Murdock",
    primaryBase: "Hell's Kitchen",
    status: "Active",
    threatLevel: 'STREET APEX / RADAR SENSE',
    quote: "This would be easier if you tell me what you've done.",
    signatureTitle: 'SONAR WORLD ON FIRE',
    signatureSubtitle: '360° RADAR PERCEPTION // DEVIL OF HELL’S KITCHEN',
    signatureDurationMs: 2700,
    bio: "Blind Hell's Kitchen vigilante navigating combat via hyper-accurate radar sense.",
    timeline: [
      { year: '2015', film: 'Daredevil S1', event: 'Fisk Takedown', detail: 'Donned Melvin Potter’s red armor and imprisoned Kingpin.', youtubeId: 'lO61TCgbMas', thumbnail: '/images/timeline/daredevil-0.jpg?v=1' },
      { year: '2017', film: 'The Defenders', event: 'Midland Circle Stand', detail: 'Protected New York alongside Luke Cage, Jessica Jones, and Iron Fist.', youtubeId: 'd5yc8TEEMqA', thumbnail: '/images/timeline/daredevil-1.jpg?v=1' },
      { year: '2021', film: 'No Way Home', event: 'Very Good Lawyer', detail: 'Cleared Peter Parker of all charges against Mysterio’s framing.', youtubeId: 'QSQNucXNIE0', thumbnail: '/images/timeline/daredevil-2.jpg?v=1' },
      { year: '2025', film: 'Born Again', event: 'Return to Hell’s Kitchen', detail: 'Resumed vigilante protection against Wilson Fisk’s regime.', youtubeId: 'Ad1RCu768UQ', thumbnail: '/images/timeline/daredevil-3.jpg?v=1' },
    ],
    allies: ['spider-man', 'captain-america', 'black-widow'],
    rivals: ['Kingpin', 'Bullseye', 'The Hand', 'Punisher'],
    eras: [
          {
                "id": "mask",
                "label": "2015 · BLACK MASK",
                "stamp": "CORRIDOR BRAWL SURVIVAL",
                "accent": "#7f1d1d",
                "stats": {
                      "strength": 64,
                      "speed": 82,
                      "intelligence": 86,
                      "combat": 94,
                      "energy": 36,
                      "durability": 76
                }
          },
          {
                "id": "devil",
                "label": "2016 · DEVIL ARMOR",
                "stamp": "MELVIN POTTER BALLISTIC WEAVE",
                "accent": "#991b1b",
                "stats": {
                      "strength": 66,
                      "speed": 84,
                      "intelligence": 88,
                      "combat": 97,
                      "energy": 40,
                      "durability": 84
                }
          },
          {
                "id": "shehulk",
                "label": "2022 · GOLD COWL",
                "stamp": "WEST COAST RECON + ACROBATICS",
                "accent": "#b91c1c",
                "stats": {
                      "strength": 68,
                      "speed": 86,
                      "intelligence": 88,
                      "combat": 98,
                      "energy": 42,
                      "durability": 84
                }
          }
    ],
    stats: { strength: 66, speed: 84, intelligence: 88, combat: 97, energy: 40 },
    gear: [
      {
        name: 'Billy Clubs / Grappling Batons',
        type: 'Dual Combat Staves',
        icon: 'batons',
        image: '/images/weapons/daredevil-billy-clubs-grappling-batons.jpg?v=3',
        description:
          'Convertible dual Eskrima fighting sticks housing a 30-foot steel grappling cable, nunchaku link, and extended bo-staff.',
        specs: "BILLY CLUBS · RICOCHET GRAPPLE",
      },
      {
        name: 'Armored Devil Suit',
        type: 'Ballistic Armor',
        icon: 'helmet',
        image: '/images/weapons/daredevil-armored-devil-suit.jpg?v=3',
        description:
          'Custom carbon-weave and titanium-plated crimson armor designed to deflect knives, gunfire, and heavy blunt trauma.',
        specs: "DEVIL WEAVE · BLADE RESISTANT",
      },
      {
        name: 'Sonar Acoustic Cowl',
        type: 'Sensory Gear',
        icon: 'sonar',
        image: '/images/weapons/daredevil-sonar-acoustic-cowl.jpg?v=3',
        description:
          'Open-ear acoustic helmet preserving his 360-degree auditory radar while protecting against head trauma.',
        specs: "ACOUSTIC COWL · 360° SONAR",
      },
    ],
    speechConfig: { pitch: 0.88, rate: 0.94 },
    portraitUrl: '/images/heroes/daredevil.jpg?v=3',
    gallery: [
      '/images/gallery/daredevil/1.jpg?v=1',
      '/images/gallery/daredevil/2.jpg?v=1',
      '/images/gallery/daredevil/3.jpg?v=1',
      '/images/gallery/daredevil/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/daredevil.mp3?v=5',
    audio: '/audio/daredevil.mp3?v=5',
    sketchfabSuitUid: '3cf84b8108db49e1af0a0c8777c1d7a1',
    sketchfabWeaponUid: 'e6addd57e2004ecaa44d3114fa90d78a',
    sketchfabWeaponFallbackUid: '09300375acbc49a88ce288ae6315cd29',
    customVideoUrl: '',
  },
  {
    id: 'moon-knight',
    code: 'SHIELD-20',
    alias: 'Moon Knight',
    realName: 'Marc Spector',
    category: 'Mystic & Cosmic',
    theme: {
      primary: '#e2e8f0',
      secondary: '#94a3b8',
      accent: '#ffffff',
      glow: 'rgba(226, 232, 240, 0.55)',
      bgTint: 'rgba(226, 232, 240, 0.12)',
    },
    firstAppearance: "Moon Knight (2022)",
    affiliation: "Avatar of Khonshu",
    primaryBase: "London · Cairo",
    status: "Active",
    threatLevel: 'MYSTIC AVATAR / UNKILLABLE',
    quote: 'You okay? You have it? We need a car.',
    signatureTitle: 'FIST OF KHONSHU',
    signatureSubtitle: 'LUNAR ECLIPSE // CEREMONIAL WRAPS & CRESCENT BLADES',
    signatureDurationMs: 2700,
    bio: "Khonshu's nocturnal avatar switching between ceremonial armor and Mr. Knight.",
    timeline: [
      { year: '2025', film: 'Moon Knight E1', event: 'Museum Jackal Fight', detail: 'Steven relinquished control as Marc summoned the armor.', youtubeId: 'dtbFczHwfWM', thumbnail: '/images/timeline/moon-knight-0.jpg?v=1' },
      { year: '2025', film: 'Moon Knight E3', event: 'Cairo Sky Rewind', detail: 'Manipulated the stars to pinpoint Ammit’s tomb coordinates.', youtubeId: 'XDk9jjZxx70', thumbnail: '/images/timeline/moon-knight-1.jpg?v=1' },
      { year: '2025', film: 'Moon Knight E6', event: 'Battle of the Pyramids', detail: 'Defeated Arthur Harrow and sealed Ammit.', youtubeId: 'V_snbBYN1g4', thumbnail: '/images/timeline/moon-knight-2.jpg?v=1' },
    ],
    allies: ['doctor-strange', 'scarlet-witch', 'shang-chi', 'daredevil'],
    rivals: ['Arthur Harrow', 'Ammit', 'Anton Mogart'],
    eras: [
          {
                "id": "steven",
                "label": "MR. KNIGHT",
                "stamp": "CEREMONIAL SUIT · TRUNCHEONS",
                "accent": "#cbd5e1",
                "stats": {
                      "strength": 80,
                      "speed": 82,
                      "intelligence": 86,
                      "combat": 86,
                      "energy": 70,
                      "durability": 86
                }
          },
          {
                "id": "marc",
                "label": "MARC SPECTOR",
                "stamp": "KHONSHU CRESCENT ARMOR",
                "accent": "#e2e8f0",
                "stats": {
                      "strength": 86,
                      "speed": 84,
                      "intelligence": 80,
                      "combat": 94,
                      "energy": 78,
                      "durability": 92
                }
          },
          {
                "id": "jake",
                "label": "JAKE LOCKLEY",
                "stamp": "BLACKOUT LETHAL PROTOCOL",
                "accent": "#94a3b8",
                "stats": {
                      "strength": 88,
                      "speed": 86,
                      "intelligence": 78,
                      "combat": 97,
                      "energy": 80,
                      "durability": 94
                }
          }
    ],
    stats: { strength: 86, speed: 84, intelligence: 80, combat: 92, energy: 78 },
    gear: [
      {
        name: 'Crescent Darts',
        type: 'Mystic Throwing Blades',
        icon: 'crescent',
        image: '/images/weapons/moon-knight-crescent-darts.jpg?v=3',
        description:
          'Infinite crescent-shaped silver blades drawn directly from the moon emblem on his chestplate.',
        specs: "CRESCENT DARTS · LUNAR RETURN",
      },
      {
        name: 'Khonshu Ceremonial Armor',
        type: 'Supernatural Suit',
        icon: 'cloak',
        image: '/images/weapons/moon-knight-khonshu-ceremonial-armor.jpg?v=3',
        description:
          'Ancient Egyptian mummy-wrap armor granting superhuman strength, gliding crescent cape, and lethal wound regeneration.',
        specs: "KHONSHU SHROUD · SELF-HEALING",
      },
      {
        name: "Mr. Knight's Truncheons",
        type: 'Twin Batons',
        icon: 'batons',
        image: '/images/weapons/moon-knight-mr-knights-truncheons.jpg?v=3',
        description:
          'Pair of glowing Egyptian ceremonial truncheons manifested whenever Steven Grant takes the wheel.',
        specs: "TRUNCHEONS · DUAL IMPACT",
      },
    ],
    speechConfig: { pitch: 0.9, rate: 0.96 },
    portraitUrl: '/images/heroes/moon-knight.jpg?v=3',
    gallery: [
      '/images/gallery/moon-knight/1.jpg?v=1',
      '/images/gallery/moon-knight/2.jpg?v=1',
      '/images/gallery/moon-knight/3.jpg?v=1',
      '/images/gallery/moon-knight/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/moon-knight.mp3?v=5',
    audio: '/audio/moon-knight.mp3?v=5',
    sketchfabSuitUid: 'e5bfa670b39d43c5b0fc35d3cde9339b',
    sketchfabWeaponUid: 'd622754a5d30495aafbc46bab947a7c0',
    sketchfabWeaponFallbackUid: '29383396f92143049f62ee3c4c51b3c6',
    customVideoUrl: '',
  },
  {
    id: 'wolverine',
    code: 'SHIELD-21',
    alias: 'Wolverine',
    realName: 'Logan (James Howlett)',
    category: 'Multiverse',
    theme: {
      primary: '#ca8a04',
      secondary: '#eab308',
      accent: '#fef9c3',
      glow: 'rgba(202, 138, 4, 0.65)',
      bgTint: 'rgba(202, 138, 4, 0.16)',
    },
    firstAppearance: "Deadpool & Wolv. (2024)",
    affiliation: "X-Men · TVA",
    primaryBase: "Earth-10005",
    status: "Active",
    threatLevel: 'OMEGA HEALING / ADAMANTIUM',
    quote: "Let's f***ing go.",
    signatureTitle: 'SNIKT // BERSERKER SLASH',
    signatureSubtitle: 'INDESTRUCTIBLE ADAMANTIUM CLAWS // HEALING FACTOR',
    signatureDurationMs: 2650,
    bio: "Regenerating mutant survivor carving through multiversal threats with Adamantium claws.",
    timeline: [
      { year: '2024', film: 'Deadpool & Wolverine', event: 'Void Brawl', detail: 'Clashed relentlessly with Wade Wilson across the Void.', youtubeId: '7RaOqpmS4-s', thumbnail: '/images/timeline/wolverine-0.jpg?v=1' },
      { year: '2024', film: 'Deadpool & Wolverine', event: 'Classic Yellow Cowl', detail: 'Pulled down the iconic cowl against the Deadpool Corps.', youtubeId: 'mmwJsJANSxk', thumbnail: '/images/timeline/wolverine-1.jpg?v=1' },
      { year: '2024', film: 'Deadpool & Wolverine', event: 'Time Ripper Sacrifice', detail: 'Co-channeled the Time Ripper antimatter-matter loop to survive.', youtubeId: 'TUJr59UYYjg', thumbnail: '/images/timeline/wolverine-2.jpg?v=1' },
    ],
    allies: ['deadpool', 'loki', 'hulk', 'captain-america'],
    rivals: ['Cassandra Nova', 'Sabretooth', 'Magneto', 'Hulk (Brawl)'],
    eras: [
          {
                "id": "wx",
                "label": "WEAPON X",
                "stamp": "ADAMANTIUM SKELETON BONDED",
                "accent": "#eab308",
                "stats": {
                      "strength": 88,
                      "speed": 84,
                      "intelligence": 72,
                      "combat": 96,
                      "energy": 40,
                      "durability": 98
                }
          },
          {
                "id": "worst",
                "label": "THE ANCHOR",
                "stamp": "HARDENED VOID SURVIVOR",
                "accent": "#ca8a04",
                "stats": {
                      "strength": 88,
                      "speed": 84,
                      "intelligence": 76,
                      "combat": 98,
                      "energy": 45,
                      "durability": 99
                }
          },
          {
                "id": "cowl",
                "label": "YELLOW COWL",
                "stamp": "FULL X-MEN MANTLE RESTORED",
                "accent": "#facc15",
                "stats": {
                      "strength": 90,
                      "speed": 86,
                      "intelligence": 78,
                      "combat": 99,
                      "energy": 48,
                      "durability": 99
                }
          }
    ],
    stats: { strength: 88, speed: 84, intelligence: 76, combat: 98, energy: 45 },
    gear: [
      {
        name: 'Adamantium Claws',
        type: 'Mutant Weaponry',
        icon: 'claws',
        image: '/images/weapons/wolverine-adamantium-claws.jpg?v=3',
        description:
          'Six foot-long razor-sharp indestructible Adamantium blades housed in his forearms, erupting with an iconic *SNIKT*.',
        specs: "ADAMANTIUM CLAWS · INDESTRUCTIBLE",
      },
      {
        name: 'Mutant Healing Factor',
        type: 'Bio-Regeneration',
        icon: 'gamma',
        image: '/images/weapons/wolverine-mutant-healing-factor.jpg?v=3',
        description:
          'Accelerated cellular regeneration repairing massive trauma, toxins, and radiation in moments.',
        specs: "MUTANT FACTOR · INSTANT REGEN",
      },
      {
        name: 'Classic Yellow & Blue Cowl Suit',
        type: 'X-Men Armor',
        icon: 'helmet',
        image: '/images/weapons/wolverine-classic-yellow-blue-cowl-suit.jpg?v=3',
        description:
          'Reinforced yellow-and-blue X-Men tactical suit topped with his signature winged black cowl.',
        specs: "YELLOW-BLUE SUIT · X-MEN ARMOR",
      },
    ],
    speechConfig: { pitch: 0.78, rate: 0.92 },
    portraitUrl: '/images/heroes/wolverine.jpg?v=3',
    gallery: [
      '/images/gallery/wolverine/1.jpg?v=1',
      '/images/gallery/wolverine/2.jpg?v=1',
      '/images/gallery/wolverine/3.jpg?v=1',
      '/images/gallery/wolverine/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/wolverine.mp3?v=5',
    audio: '/audio/wolverine.mp3?v=5',
    sketchfabSuitUid: '6cd0036d982a48e4b51056b288b0d601',
    sketchfabWeaponUid: 'ac21c44c26114a61a071509cc3efced0',
    sketchfabWeaponFallbackUid: 'e7d5874f81a5432bb50ee819ed2d9587',
    customVideoUrl: '',
  },
  {
    id: 'deadpool',
    code: 'SHIELD-22',
    alias: 'Deadpool',
    realName: 'Wade Wilson',
    category: 'Multiverse',
    theme: {
      primary: '#dc2626',
      secondary: '#f8fafc',
      accent: '#fee2e2',
      glow: 'rgba(220, 38, 38, 0.65)',
      bgTint: 'rgba(220, 38, 38, 0.16)',
    },
    firstAppearance: "Deadpool & Wolv. (2024)",
    affiliation: "X-Force · TVA",
    primaryBase: "NYC · Void",
    status: "Active",
    threatLevel: '4TH-WALL / IMMORTAL MERC',
    quote: 'Maximum effort.',
    signatureTitle: 'MAXIMUM EFFORT!',
    signatureSubtitle: '4TH-WALL BREACH // DUAL ADAMANTIUM KATANAS',
    signatureDurationMs: 2650,
    bio: "Unkillable fourth-wall mercenary armed with Adamantium katanas and chaos.",
    timeline: [
      { year: '2024', film: 'Deadpool & Wolverine', event: 'TVA Recruitment', detail: 'Rejected Earth-616 Avengers tryout before Paradox’s ambush.', youtubeId: 'liFCRJOqQpM', thumbnail: '/images/timeline/deadpool-0.jpg?v=1' },
      { year: '2024', film: 'Deadpool & Wolverine', event: 'Bye Bye Bye Intro', detail: 'Fought TVA Minutemen using Logan’s Adamantium skeleton.', youtubeId: 'VHAK-gU9gi0', thumbnail: '/images/timeline/deadpool-1.jpg?v=1' },
      { year: '2024', film: 'Deadpool & Wolverine', event: 'Time Ripper Save', detail: 'Joined hands with Wolverine to save Earth-10005.', youtubeId: 'TUJr59UYYjg', thumbnail: '/images/timeline/deadpool-2.jpg?v=1' },
    ],
    allies: ['wolverine', 'spider-man', 'loki', 'thor'],
    rivals: ['Cassandra Nova', 'Mr. Paradox', 'Ajax', 'Cable (Former)'],
    eras: [
          {
                "id": "merc",
                "label": "2016 · MERC",
                "stamp": "TWELVE BULLETS MAX EFFORT",
                "accent": "#ef4444",
                "stats": {
                      "strength": 76,
                      "speed": 84,
                      "intelligence": 78,
                      "combat": 92,
                      "energy": 40,
                      "durability": 96
                }
          },
          {
                "id": "xforce",
                "label": "2018 · X-FORCE",
                "stamp": "CABLE TIME-SLIDE DEVICE",
                "accent": "#dc2626",
                "stats": {
                      "strength": 78,
                      "speed": 86,
                      "intelligence": 80,
                      "combat": 94,
                      "energy": 48,
                      "durability": 97
                }
          },
          {
                "id": "tva",
                "label": "2024 · MARVEL JESUS",
                "stamp": "ADAMANTIUM KATANAS + TEMPAD",
                "accent": "#b91c1c",
                "stats": {
                      "strength": 80,
                      "speed": 86,
                      "intelligence": 82,
                      "combat": 96,
                      "energy": 50,
                      "durability": 98
                }
          }
    ],
    stats: { strength: 78, speed: 86, intelligence: 80, combat: 94, energy: 45 },
    gear: [
      {
        name: 'Twin Adamantium Katanas',
        type: 'Back-Mounted Blades',
        icon: 'katana',
        image: '/images/weapons/deadpool-twin-adamantium-katanas.jpg?v=3',
        description:
          'Custom twin gold-hilted Adamantium katanas (Bea & Arthur) capable of clashing toe-to-toe with Wolverine’s claws.',
        specs: "ADAMANTIUM KATANAS · VOID FORGED",
      },
      {
        name: 'Dual Desert Eagles',
        type: 'Custom Sidearms',
        icon: 'blaster',
        image: '/images/weapons/deadpool-dual-desert-eagles.jpg?v=3',
        description:
          'Twin .50-caliber gold-plated Desert Eagle pistols with "Maximum Effort" engraving and reckless reload flair.',
        specs: "DESERT EAGLES · .50 AE GOLD",
      },
      {
        name: 'TVA TemPad & Red Suit',
        type: 'Multiverse Gear',
        icon: 'tempad',
        image: '/images/weapons/deadpool-tva-tempad-red-suit.jpg?v=3',
        description:
          'Stolen TVA TemPad paired with his blood-red tactical suit (chosen specifically so bad guys can’t see him bleed).',
        specs: "TVA TEMPAD · TIMELINE DOOR",
      },
    ],
    speechConfig: { pitch: 1.04, rate: 1.08 },
    portraitUrl: '/images/heroes/deadpool.jpg?v=3',
    gallery: [
      '/images/gallery/deadpool/1.jpg?v=1',
      '/images/gallery/deadpool/2.jpg?v=1',
      '/images/gallery/deadpool/3.jpg?v=1',
      '/images/gallery/deadpool/4.jpg?v=1',
    ],
    customAudioUrl: '/audio/deadpool.mp3?v=5',
    audio: '/audio/deadpool.mp3?v=5',
    sketchfabSuitUid: '58a0d7b89e5e4281af89dec7c07e11af',
    sketchfabWeaponUid: '264b8f0ec0104bf3aae6c7a624280f40',
    sketchfabWeaponFallbackUid: '5fd4c1578c934f8a9bf3b854fab078f0',
    customVideoUrl: '',
  },
];
