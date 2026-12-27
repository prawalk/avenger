import React from 'react';
import { SpideyTrackerConsole } from './tactical/SpideyTrackerConsole';
import {
  IronManRepulsorLab,
  BlackPantherHitLab,
  CaptainAmericaRicochetRange,
  WinterSoldierSwitchLab,
  BlackWidowOscilloscope,
  SamWilsonSteerableHUD,
} from './tactical/TechArmorConsoles';
import {
  ThorMjolnirLightningLab,
  DoctorStrangePortalCanvas,
  ScarletWitchWarpCanvas,
  ShangChiRingsSandbox,
  CaptainMarvelBinaryReactor,
  StarLordWalkmanAndGuns,
} from './tactical/MysticCosmicConsoles';
import {
  HulkRageSmashChamber,
  HawkeyeBowRange,
  AntManScaleChamber,
  VisionPhaseBeamArena,
} from './tactical/ScienceOpsConsoles';
import {
  DeadpoolShootingScriptLab,
  LokiTvaPruneGame,
  DaredevilSonarArena,
  MoonKnightMirrorDarts,
  WolverineClawHealLab,
} from './tactical/NocturnalTimelineConsoles';

const CONSOLE_META = {
  'spider-man': {
    eyebrow: 'KAREN AI · NEW YORK CITY',
    title: 'NYC SPIDEY TRACKER & WEB-SHOOTER SANDBOX',
  },
  'iron-man': {
    eyebrow: 'F.R.I.D.A.Y. · MARK LXXXV LAB',
    title: 'POWER ALLOCATOR & REPULSOR TARGET RANGE',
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
    title: 'REALITY GRID WARP & ERA MORPH CONSOLE',
  },
  hulk: {
    eyebrow: 'BANNER BIO-TELEMETRY · GAMMA',
    title: 'LIVE HEARTBEAT RAGE & GLASS SMASH CHAMBER',
  },
  loki: {
    eyebrow: 'TIME VARIANCE AUTHORITY · TEMPAD',
    title: 'SACRED TIMELINE PRUNING SANDBOX',
  },
  'ant-man': {
    eyebrow: 'PYM PARTICLES · SCALE REGULATOR',
    title: 'REAL-TIME GIANT TO QUANTUM ZOOM CHAMBER',
  },
  vision: {
    eyebrow: 'MIND STONE · DENSITY MATRIX',
    title: 'SOLAR BEAM & INTANGIBLE PHASE ARENA',
  },
  hawkeye: {
    eyebrow: 'STARK QUIVER · RECURVE BALLISTICS',
    title: 'DRAW-TENSION & TRICK ARROW RANGE',
  },
  'black-widow': {
    eyebrow: 'RED ROOM · SIGNAL INTERCEPT',
    title: 'CRYPTIC FREQUENCY OSCILLOSCOPE & BITE VOLTAGE',
  },
  'winter-soldier': {
    eyebrow: 'HYDRA OVERRIDE · WAKANDAN ARM',
    title: 'CODEWORD PURGE & CYBERNETIC TORQUE LAB',
  },
  'sam-wilson': {
    eyebrow: 'EXO-7 FALCON · REDWING FLIGHT',
    title: 'STEERABLE AERIAL HUD & MISSILE LOCK',
  },
  'shang-chi': {
    eyebrow: 'TA LO · MYSTIC ARTIFACT',
    title: 'TEN RINGS SPRING-PHYSICS SANDBOX',
  },
  'captain-marvel': {
    eyebrow: 'KREE PHOTON CORE · BINARY',
    title: 'ABSORPTION & SUPERNOVA DISCHARGE LAB',
  },
  'star-lord': {
    eyebrow: 'SONY TPS-L2 · ELEMENT BLASTER',
    title: 'INTERACTIVE WALKMAN DECK & TARGET GALLERY',
  },
  daredevil: {
    eyebrow: "HELL'S KITCHEN · ACOUSTIC SENSE",
    title: 'PITCH-BLACK SONAR PING SURVEILLANCE',
  },
  'moon-knight': {
    eyebrow: 'KHONSHU · FRACTURED SYSTEM',
    title: 'SLIDABLE MIRROR ALTERS & CRESCENT DARTS',
  },
  wolverine: {
    eyebrow: 'WEAPON X · ADAMANTIUM LAB',
    title: 'CLAW SLASH CARVING & HEALING FACTOR',
  },
  deadpool: {
    eyebrow: 'EARTH-10005 · FOURTH-WALL BREAK',
    title: 'SHOOTABLE SCRIPT PAGE & CENSOR BAR',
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
        return <IronManRepulsorLab />;
      case 'thor':
        return <ThorMjolnirLightningLab />;
      case 'black-panther':
        return <BlackPantherHitLab />;
      case 'captain-america':
        return <CaptainAmericaRicochetRange />;
      case 'doctor-strange':
        return <DoctorStrangePortalCanvas />;
      case 'scarlet-witch':
        return <ScarletWitchWarpCanvas />;
      case 'hulk':
        return <HulkRageSmashChamber />;
      case 'loki':
        return <LokiTvaPruneGame />;
      case 'ant-man':
        return <AntManScaleChamber />;
      case 'vision':
        return <VisionPhaseBeamArena />;
      case 'hawkeye':
        return <HawkeyeBowRange />;
      case 'black-widow':
        return <BlackWidowOscilloscope />;
      case 'winter-soldier':
        return <WinterSoldierSwitchLab />;
      case 'sam-wilson':
        return <SamWilsonSteerableHUD />;
      case 'shang-chi':
        return <ShangChiRingsSandbox />;
      case 'captain-marvel':
        return <CaptainMarvelBinaryReactor />;
      case 'star-lord':
        return <StarLordWalkmanAndGuns />;
      case 'daredevil':
        return <DaredevilSonarArena />;
      case 'moon-knight':
        return <MoonKnightMirrorDarts />;
      case 'wolverine':
        return <WolverineClawHealLab />;
      case 'deadpool':
        return <DeadpoolShootingScriptLab />;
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
