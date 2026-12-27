import React from 'react';
import { SpideyTrackerConsole } from './tactical/SpideyTrackerConsole';
import {
  IronManCutawayLab,
  BlackPantherHitLab,
  CaptainAmericaRicochetRange,
  WinterSoldierCipherRings,
  BlackWidowLaserStealth,
  SamWilsonWindTunnel,
} from './tactical/TechArmorConsoles';
import {
  ThorMjolnirLightningLab,
  DoctorStrangePortalCanvas,
  ScarletWitchHexCloth,
  ShangChiSilkRingsLab,
  CaptainMarvelGravityOrbits,
  StarLordSynthWalkman,
} from './tactical/MysticCosmicConsoles';
import {
  HulkDemolitionWall,
  HawkeyeTrickArrowLab,
  AntManScaleChamber,
  VisionNeuralPhaseLab,
} from './tactical/ScienceOpsConsoles';
import {
  DeadpoolFourthWallPeel,
  LokiYggdrasilTree,
  DaredevilRainSonarArena,
  MoonKnightArcShadow,
  WolverineClawHealLab,
} from './tactical/NocturnalTimelineConsoles';

const CONSOLE_META = {
  'spider-man': {
    eyebrow: 'KAREN AI · NEW YORK CITY',
    title: 'NYC SPIDEY TRACKER & WEB-SHOOTER SANDBOX',
  },
  'iron-man': {
    eyebrow: 'F.R.I.D.A.Y. · MARK LXXXV',
    title: 'ARMOR X-RAY CUTAWAY PEEL & SERVO',
  },
  thor: {
    eyebrow: 'ASGARDIAN ENCHANTMENT · MJOLNIR',
    title: 'WORTHINESS LIFT & LIGHTNING SANDBOX',
  },
  'black-panther': {
    eyebrow: 'SHURI LAB · VIBRANIUM WEAVE',
    title: 'KINETIC IMPACT CHARGE & DISCHARGE CHAMBER',
  },
  'captain-america': {
    eyebrow: 'VIBRANIUM BALLISTICS · SHIELD OPS',
    title: 'RICOCHET ANGLE & BOUNCE TARGET RANGE',
  },
  'doctor-strange': {
    eyebrow: 'KAMAR-TAJ · ELDRITCH PORTAL',
    title: 'GESTURE SLING RING & TIME STONE SCRUBBER',
  },
  'scarlet-witch': {
    eyebrow: 'WESTVIEW ANOMALY · CHAOS HEX',
    title: 'PROBABILITY CLOTH MESH & HEX MORPH',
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

  const renderFeature = () => {
    switch (hero.id) {
      case 'spider-man':
        return <SpideyTrackerConsole hero={hero} />;
      case 'iron-man':
        return <IronManCutawayLab />;
      case 'thor':
        return <ThorMjolnirLightningLab />;
      case 'black-panther':
        return <BlackPantherHitLab />;
      case 'captain-america':
        return <CaptainAmericaRicochetRange />;
      case 'doctor-strange':
        return <DoctorStrangePortalCanvas />;
      case 'scarlet-witch':
        return <ScarletWitchHexCloth />;
      case 'hulk':
        return <HulkDemolitionWall />;
      case 'loki':
        return <LokiYggdrasilTree />;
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
          INTERACTIVE SANDBOX · {hero.code}
        </span>
      </div>

      {renderFeature()}
    </section>
  );
}
