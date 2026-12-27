import React, { lazy, Suspense } from 'react';

// All 22 MCU Hero Interactive Modules (WebGL GLSL + 3-Pass Bloom + Soft Sprites)
const LokiModule = lazy(() =>
  import('./interactive/heroes/LokiModule').then((m) => ({ default: m.LokiModule }))
);
const IronManModule = lazy(() =>
  import('./interactive/heroes/IronManModule').then((m) => ({ default: m.IronManModule }))
);
const BlackPantherModule = lazy(() =>
  import('./interactive/heroes/BlackPantherModule').then((m) => ({ default: m.BlackPantherModule }))
);
const DoctorStrangeModule = lazy(() =>
  import('./interactive/heroes/DoctorStrangeModule').then((m) => ({ default: m.DoctorStrangeModule }))
);
const ScarletWitchModule = lazy(() =>
  import('./interactive/heroes/ScarletWitchModule').then((m) => ({ default: m.ScarletWitchModule }))
);
const ThorModule = lazy(() =>
  import('./interactive/heroes/ThorModule').then((m) => ({ default: m.ThorModule }))
);
const CaptainAmericaModule = lazy(() =>
  import('./interactive/heroes/CaptainAmericaModule').then((m) => ({ default: m.CaptainAmericaModule }))
);
const HulkModule = lazy(() =>
  import('./interactive/heroes/HulkModule').then((m) => ({ default: m.HulkModule }))
);
const WolverineModule = lazy(() =>
  import('./interactive/heroes/WolverineModule').then((m) => ({ default: m.WolverineModule }))
);
const DaredevilModule = lazy(() =>
  import('./interactive/heroes/DaredevilModule').then((m) => ({ default: m.DaredevilModule }))
);
const MoonKnightModule = lazy(() =>
  import('./interactive/heroes/MoonKnightModule').then((m) => ({ default: m.MoonKnightModule }))
);
const HawkeyeModule = lazy(() =>
  import('./interactive/heroes/HawkeyeModule').then((m) => ({ default: m.HawkeyeModule }))
);
const BlackWidowModule = lazy(() =>
  import('./interactive/heroes/BlackWidowModule').then((m) => ({ default: m.BlackWidowModule }))
);
const ShangChiModule = lazy(() =>
  import('./interactive/heroes/ShangChiModule').then((m) => ({ default: m.ShangChiModule }))
);
const CaptainMarvelModule = lazy(() =>
  import('./interactive/heroes/CaptainMarvelModule').then((m) => ({ default: m.CaptainMarvelModule }))
);
const VisionModule = lazy(() =>
  import('./interactive/heroes/VisionModule').then((m) => ({ default: m.VisionModule }))
);
const SpiderManModule = lazy(() =>
  import('./interactive/heroes/SpiderManModule').then((m) => ({ default: m.SpiderManModule }))
);
const AntManModule = lazy(() =>
  import('./interactive/heroes/AntManModule').then((m) => ({ default: m.AntManModule }))
);
const WinterSoldierModule = lazy(() =>
  import('./interactive/heroes/WinterSoldierModule').then((m) => ({ default: m.WinterSoldierModule }))
);
const SamWilsonModule = lazy(() =>
  import('./interactive/heroes/SamWilsonModule').then((m) => ({ default: m.SamWilsonModule }))
);
const StarLordModule = lazy(() =>
  import('./interactive/heroes/StarLordModule').then((m) => ({ default: m.StarLordModule }))
);
const DeadpoolModule = lazy(() =>
  import('./interactive/heroes/DeadpoolModule').then((m) => ({ default: m.DeadpoolModule }))
);

const CONSOLE_META = {
  'spider-man': {
    eyebrow: 'KAREN AI · NEW YORK CITY',
    title: 'NYC SPIDEY TRACKER & SILK WEB-SHOOTER',
  },
  'iron-man': {
    eyebrow: 'F.R.I.D.A.Y. · MARK LXXXV GLSL',
    title: 'OPTICAL SOBEL X-RAY CUTAWAY PEEL',
  },
  thor: {
    eyebrow: 'ASGARDIAN ENCHANTMENT · MJOLNIR',
    title: 'STORM LIGHTNING & WORTHINESS LAB',
  },
  'black-panther': {
    eyebrow: 'SHURI LAB · VIBRANIUM SHADER',
    title: 'KINETIC REFRACTION MESH & DISCHARGE',
  },
  'captain-america': {
    eyebrow: 'VIBRANIUM BALLISTICS · SHIELD OPS',
    title: 'ANISOTROPIC SHIELD RICOCHET RANGE',
  },
  'doctor-strange': {
    eyebrow: 'KAMAR-TAJ · GLSL PORTAL',
    title: 'SLING RING APERTURE & EMBER SWIRL',
  },
  'scarlet-witch': {
    eyebrow: 'WESTVIEW ANOMALY · CHAOS HEX',
    title: 'RGB HEX PROBABILITY FIELD & ERA MORPH',
  },
  hulk: {
    eyebrow: 'GAMMA CORE · VORONOI FRACTURE',
    title: 'SHATTERED VAULT & BIO-PULSE RECOVERY',
  },
  loki: {
    eyebrow: 'GOD OF STORIES · MULTIVERSE',
    title: 'YGGDRASIL — TREE OF STORIES',
  },
  'ant-man': {
    eyebrow: 'PYM PARTICLES · OPTICAL ZOOM',
    title: 'INFINITE DIVE SCALE & BOKEH CHAMBER',
  },
  vision: {
    eyebrow: 'MIND STONE · PHASE MATRIX',
    title: 'OPTICAL FLARE & CHROMATIC PHASE SHIFT',
  },
  hawkeye: {
    eyebrow: 'STARK QUIVER · ROOFTOP RANGE',
    title: 'TRICK-ARROW OPTICAL IMPACT LAB',
  },
  'black-widow': {
    eyebrow: 'RED ROOM · VOLUMETRIC OPTICS',
    title: 'DUST-SCATTERED LASER CORRIDOR',
  },
  'winter-soldier': {
    eyebrow: 'WAKANDAN CALIBRATION · TITANIUM',
    title: 'MACHINED BRUSHED-STEEL CIPHER RINGS',
  },
  'sam-wilson': {
    eyebrow: 'EXO-7 FALCON · SUPERSONIC',
    title: 'AIRFLOW & PRANDTL-GLAUERT VAPOR CONE',
  },
  'shang-chi': {
    eyebrow: 'TA LO · TEN RINGS',
    title: '3D-FORESHORTENED RINGS & SILK RIBBONS',
  },
  'captain-marvel': {
    eyebrow: 'KREE PHOTON CORE · BINARY',
    title: 'COSMIC ACCRETION DISK & SUPERNOVA',
  },
  'star-lord': {
    eyebrow: 'SONY TPS-L2 · MILANO CABIN',
    title: 'TACTILE WALKMAN SYNTH & VU DECK',
  },
  daredevil: {
    eyebrow: "HELL'S KITCHEN · ACOUSTIC GLSL",
    title: 'SOBEL SONAR RELIGHT ROOFTOP',
  },
  'moon-knight': {
    eyebrow: 'KHONSHU · LUNAR ARCHIVE',
    title: 'NORMAL-MAPPED CELESTIAL MOONLIGHT',
  },
  wolverine: {
    eyebrow: 'WEAPON X · ADAMANTIUM LAB',
    title: 'BLACKBODY CLAW CARVING & HEALING',
  },
  deadpool: {
    eyebrow: 'EARTH-10005 · FOURTH-WALL BREAK',
    title: 'CYLINDRICAL PAGE PEEL & KATANA SLICER',
  },
};

const MODULE_MAP = {
  loki: LokiModule,
  'iron-man': IronManModule,
  'black-panther': BlackPantherModule,
  'doctor-strange': DoctorStrangeModule,
  'scarlet-witch': ScarletWitchModule,
  'spider-man': SpiderManModule,
  thor: ThorModule,
  'captain-america': CaptainAmericaModule,
  hulk: HulkModule,
  'ant-man': AntManModule,
  vision: VisionModule,
  hawkeye: HawkeyeModule,
  'black-widow': BlackWidowModule,
  'winter-soldier': WinterSoldierModule,
  'sam-wilson': SamWilsonModule,
  'shang-chi': ShangChiModule,
  'captain-marvel': CaptainMarvelModule,
  'star-lord': StarLordModule,
  daredevil: DaredevilModule,
  'moon-knight': MoonKnightModule,
  wolverine: WolverineModule,
  deadpool: DeadpoolModule,
};

export function HeroTacticalModule({ hero }) {
  const meta = CONSOLE_META[hero.id] || {
    eyebrow: 'MCU FEATURED ARCHIVE',
    title: `${hero.alias.toUpperCase()} INTERACTIVE LAB`,
  };
  const ActiveModule = MODULE_MAP[hero.id];
  if (!ActiveModule) return null;

  return (
    <section className="border-t border-white/10 pt-10 mt-14">
      <div className="flex flex-wrap items-end justify-between gap-2 pb-4 border-b border-white/10 mb-6">
        <div>
          <p className="font-mono-hud text-[10px] tracking-[0.32em] text-neutral-500 uppercase">
            {meta.eyebrow}
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[0.06em] text-white uppercase mt-1 flex items-center gap-3">
            <span
              className="w-4 h-[2px] inline-block"
              style={{ backgroundColor: hero.theme.primary }}
            />
            {meta.title}
          </h2>
        </div>
        <span className="font-mono-hud text-[10px] tracking-[0.22em] text-neutral-500 uppercase">
          INTERACTIVE STAGE · {hero.code}
        </span>
      </div>

      <Suspense
        fallback={
          <div className="aspect-[16/9] w-full border border-white/10 bg-[#040507] flex items-center justify-center font-mono-hud text-[10px] tracking-[0.26em] text-neutral-500 uppercase">
            INITIALIZING WEBGL STAGE...
          </div>
        }
      >
        <ActiveModule hero={hero} />
      </Suspense>
    </section>
  );
}
