import React, { lazy, Suspense } from 'react';

// Batch 1 WebGL GLSL Shader + 3-Pass Bloom Showcase Modules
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

// Remaining Hero Modules (Batches 2-4 Pending Full GLSL Refactor)
const SpideyTrackerConsole = lazy(() =>
  import('./tactical/SpideyTrackerConsole').then((m) => ({ default: m.SpideyTrackerConsole }))
);
const CaptainAmericaRicochetRange = lazy(() =>
  import('./tactical/TechArmorConsoles').then((m) => ({ default: m.CaptainAmericaRicochetRange }))
);
const WinterSoldierCipherRings = lazy(() =>
  import('./tactical/TechArmorConsoles').then((m) => ({ default: m.WinterSoldierCipherRings }))
);
const BlackWidowLaserStealth = lazy(() =>
  import('./tactical/TechArmorConsoles').then((m) => ({ default: m.BlackWidowLaserStealth }))
);
const SamWilsonWindTunnel = lazy(() =>
  import('./tactical/TechArmorConsoles').then((m) => ({ default: m.SamWilsonWindTunnel }))
);
const ThorMjolnirLightningLab = lazy(() =>
  import('./tactical/MysticCosmicConsoles').then((m) => ({ default: m.ThorMjolnirLightningLab }))
);
const ShangChiSilkRingsLab = lazy(() =>
  import('./tactical/MysticCosmicConsoles').then((m) => ({ default: m.ShangChiSilkRingsLab }))
);
const CaptainMarvelGravityOrbits = lazy(() =>
  import('./tactical/MysticCosmicConsoles').then((m) => ({ default: m.CaptainMarvelGravityOrbits }))
);
const StarLordSynthWalkman = lazy(() =>
  import('./tactical/MysticCosmicConsoles').then((m) => ({ default: m.StarLordSynthWalkman }))
);
const HulkDemolitionWall = lazy(() =>
  import('./tactical/ScienceOpsConsoles').then((m) => ({ default: m.HulkDemolitionWall }))
);
const HawkeyeTrickArrowLab = lazy(() =>
  import('./tactical/ScienceOpsConsoles').then((m) => ({ default: m.HawkeyeTrickArrowLab }))
);
const AntManScaleChamber = lazy(() =>
  import('./tactical/ScienceOpsConsoles').then((m) => ({ default: m.AntManScaleChamber }))
);
const VisionNeuralPhaseLab = lazy(() =>
  import('./tactical/ScienceOpsConsoles').then((m) => ({ default: m.VisionNeuralPhaseLab }))
);
const DeadpoolFourthWallPeel = lazy(() =>
  import('./tactical/NocturnalTimelineConsoles').then((m) => ({ default: m.DeadpoolFourthWallPeel }))
);
const DaredevilRainSonarArena = lazy(() =>
  import('./tactical/NocturnalTimelineConsoles').then((m) => ({ default: m.DaredevilRainSonarArena }))
);
const MoonKnightArcShadow = lazy(() =>
  import('./tactical/NocturnalTimelineConsoles').then((m) => ({ default: m.MoonKnightArcShadow }))
);
const WolverineClawHealLab = lazy(() =>
  import('./tactical/NocturnalTimelineConsoles').then((m) => ({ default: m.WolverineClawHealLab }))
);

const CONSOLE_META = {
  'spider-man': {
    eyebrow: 'KAREN AI · NEW YORK CITY',
    title: 'NYC SPIDEY TRACKER & WEB-SHOOTER SANDBOX',
  },
  'iron-man': {
    eyebrow: 'F.R.I.D.A.Y. · MARK LXXXV GLSL',
    title: 'OPTICAL SOBEL X-RAY CUTAWAY PEEL',
  },
  thor: {
    eyebrow: 'ASGARDIAN ENCHANTMENT · MJOLNIR',
    title: 'WORTHINESS LIFT & LIGHTNING SANDBOX',
  },
  'black-panther': {
    eyebrow: 'SHURI LAB · VIBRANIUM SHADER',
    title: 'KINETIC REFRACTION MESH & DISCHARGE',
  },
  'captain-america': {
    eyebrow: 'VIBRANIUM BALLISTICS · SHIELD OPS',
    title: 'RICOCHET ANGLE & BOUNCE TARGET RANGE',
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
    eyebrow: 'GAMMA STRUCTURAL TEST',
    title: 'LAYERED DEMOLITION WALL & BIO-PULSE',
  },
  loki: {
    eyebrow: 'GOD OF STORIES · MULTIVERSE',
    title: 'YGGDRASIL — TREE OF STORIES',
  },
  'ant-man': {
    eyebrow: 'PYM PARTICLES · SCALE REGULATOR',
    title: 'REAL-TIME GIANT TO QUANTUM ZOOM CHAMBER',
  },
  vision: {
    eyebrow: 'MIND STONE · DENSITY MATRIX',
    title: 'NEURAL LATTICE & MOLECULAR PHASE SHIFT',
  },
  hawkeye: {
    eyebrow: 'STARK QUIVER · RECURVE WORKBENCH',
    title: 'MODULAR TRICK-ARROW PHYSICS RANGE',
  },
  'black-widow': {
    eyebrow: 'RED ROOM · COVERT ENTRY',
    title: 'LASER-CORRIDOR STEALTH BYPASS',
  },
  'winter-soldier': {
    eyebrow: 'WAKANDAN CALIBRATION · OVERRIDE',
    title: 'PROSTHETIC CONCENTRIC CIPHER RINGS',
  },
  'sam-wilson': {
    eyebrow: 'EXO-7 FALCON · AERODYNAMICS',
    title: 'SUPERSONIC WING WIND TUNNEL',
  },
  'shang-chi': {
    eyebrow: 'TA LO · TEN RINGS',
    title: 'SILK VERLET RIBBON & RING ORBIT LAB',
  },
  'captain-marvel': {
    eyebrow: 'KREE PHOTON CORE · ORBITAL',
    title: 'PHOTON GRAVITY-WELL & SOLAR FLARE',
  },
  'star-lord': {
    eyebrow: 'SONY TPS-L2 · SYNTH DECK',
    title: 'PLAYABLE DUAL-REEL WALKMAN SYNTHESIZER',
  },
  daredevil: {
    eyebrow: "HELL'S KITCHEN · ECHOLOCATION",
    title: 'FALLING RAIN ROOFTOP SONAR ARENA',
  },
  'moon-knight': {
    eyebrow: 'KHONSHU · LUNAR ARCHIVE',
    title: 'CELESTIAL MOON-ARC & TEMPLE SHADOWS',
  },
  wolverine: {
    eyebrow: 'WEAPON X · ADAMANTIUM LAB',
    title: 'STEEL CLAW CARVING & HEALING FACTOR',
  },
  deadpool: {
    eyebrow: 'EARTH-10005 · FOURTH-WALL BREAK',
    title: 'UI SOURCE PEEL & KATANA CUE SLICER',
  },
};

export function HeroTacticalModule({ hero }) {
  const meta = CONSOLE_META[hero.id] || {
    eyebrow: 'MCU FEATURED ARCHIVE',
    title: `${hero.alias.toUpperCase()} INTERACTIVE LAB`,
  };

  const renderModule = () => {
    switch (hero.id) {
      case 'loki':
        return <LokiModule />;
      case 'iron-man':
        return <IronManModule />;
      case 'black-panther':
        return <BlackPantherModule />;
      case 'doctor-strange':
        return <DoctorStrangeModule />;
      case 'scarlet-witch':
        return <ScarletWitchModule />;
      case 'spider-man':
        return <SpideyTrackerConsole hero={hero} />;
      case 'thor':
        return <ThorMjolnirLightningLab />;
      case 'captain-america':
        return <CaptainAmericaRicochetRange />;
      case 'hulk':
        return <HulkDemolitionWall />;
      case 'ant-man':
        return <AntManScaleChamber />;
      case 'vision':
        return <VisionNeuralPhaseLab />;
      case 'hawkeye':
        return <HawkeyeTrickArrowLab />;
      case 'black-widow':
        return <BlackWidowLaserStealth />;
      case 'winter-soldier':
        return <WinterSoldierCipherRings />;
      case 'sam-wilson':
        return <SamWilsonWindTunnel />;
      case 'shang-chi':
        return <ShangChiSilkRingsLab />;
      case 'captain-marvel':
        return <CaptainMarvelGravityOrbits />;
      case 'star-lord':
        return <StarLordSynthWalkman />;
      case 'daredevil':
        return <DaredevilRainSonarArena />;
      case 'moon-knight':
        return <MoonKnightArcShadow />;
      case 'wolverine':
        return <WolverineClawHealLab />;
      case 'deadpool':
        return <DeadpoolFourthWallPeel />;
      default:
        return null;
    }
  };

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
        {renderModule()}
      </Suspense>
    </section>
  );
}
