import React from 'react';
import { SpideyTrackerConsole } from './tactical/SpideyTrackerConsole';
import {
  IronManArmorConsole,
  BlackPantherKineticConsole,
  WinterSoldierConsole,
  BlackWidowSpyConsole,
  SamWilsonFlightHUD,
} from './tactical/TechArmorConsoles';
import {
  DoctorStrangeConsole,
  ScarletWitchChaosConsole,
  ThorBifrostConsole,
  CaptainMarvelBinaryConsole,
  StarLordMilanoConsole,
  ShangChiTenRingsConsole,
} from './tactical/MysticCosmicConsoles';
import {
  CaptainAmericaDeflectionConsole,
  HawkeyeBallisticsConsole,
  HulkGammaBioConsole,
  AntManPymConsole,
  VisionDensityConsole,
} from './tactical/ScienceOpsConsoles';
import {
  LokiTvaTimelineConsole,
  DaredevilAcousticRadar,
  MoonKnightAlterConsole,
  WolverineHealingConsole,
  DeadpoolTimeSlideConsole,
} from './tactical/NocturnalTimelineConsoles';

const CONSOLE_META = {
  'spider-man': {
    eyebrow: 'STARK SUIT AI // SPIDEYTRACKER.NET',
    title: 'KAREN AI // NYC SPIDEY TRACKER',
  },
  'iron-man': {
    eyebrow: 'STARK INDUSTRIES // ARMOR TELEMETRY',
    title: 'F.R.I.D.A.Y. MARK LXXXV NANOTECH DIAGNOSTICS',
  },
  'black-panther': {
    eyebrow: 'WAKANDA DESIGN GROUP // SHURI OS',
    title: "SHURI'S KIMOYO KINETIC ABSORPTION LAB",
  },
  'doctor-strange': {
    eyebrow: 'SANCTUM SANCTORUM // ELDRITCH TELEMETRY',
    title: 'EYE OF AGAMOTTO & SANCTUM DIMENSIONAL SEAL',
  },
  'scarlet-witch': {
    eyebrow: 'HEX REALITY MONITOR // CHAOSTHEORY',
    title: 'CHAOS MAGIC PROBABILITY & HEX WAVE OSCILLATOR',
  },
  loki: {
    eyebrow: 'TIME VARIANCE AUTHORITY // TEMPAD LINK',
    title: 'TVA TEMPAD // SACRED TIMELINE & NEXUS MONITOR',
  },
  thor: {
    eyebrow: 'NIDAVELLIR // ASGARDIAN ASTROMETRY',
    title: 'NIDAVELLIR URU FORGE & BIFROST GATE ALIGNMENT',
  },
  'captain-america': {
    eyebrow: 'PROTO-ADAMANTIUM // BALLISTICS LAB',
    title: 'VIBRANIUM BALLISTIC DEFLECTION SIMULATOR',
  },
  'winter-soldier': {
    eyebrow: 'WAKANDA PSYCHE & PROSTHETICS DIVISION',
    title: 'HYDRA CIPHER OVERRIDE & WAKANDAN ARM CALIBRATION',
  },
  'black-widow': {
    eyebrow: 'COVERT SIGNALS // ESPIONAGE SUITE',
    title: "RED ROOM SIGNAL INTERCEPTOR & WIDOW'S BITE REGULATOR",
  },
  hawkeye: {
    eyebrow: 'S.H.I.E.L.D. RANGEFINDER // BAL-X',
    title: 'STARK QUIVER & TRICK ARROW BALLISTICS COMPUTER',
  },
  hulk: {
    eyebrow: 'AVENGER COMPOUND // BIO-GAMMA LAB',
    title: 'BANNER GAMMA BIO-PULSE & NEURAL DAMPENER',
  },
  'ant-man': {
    eyebrow: 'PYM TECHNOLOGIES // QUANTUM INTERFACE',
    title: 'PYM PARTICLE SUBATOMIC SCALE REGULATOR',
  },
  vision: {
    eyebrow: 'SYNTHEZOID MOLECULAR CONTROL',
    title: 'MIND STONE NEURAL & DENSITY PHASE CONTROLLER',
  },
  'captain-marvel': {
    eyebrow: 'S.A.B.E.R. // KREE ENERGY SYSTEMS',
    title: 'KREE PHOTON ABSORPTION & BINARY CORE',
  },
  'star-lord': {
    eyebrow: 'RAVAGER AVIONICS // DECK 02',
    title: 'MILANO JUMP-GATE NAVIGATOR & RETRO WALKMAN DECK',
  },
  'shang-chi': {
    eyebrow: 'TA LO ARTIFACT RESONANCE',
    title: 'TA LO TEN RINGS HARMONIC RESONANCE CONTROLLER',
  },
  'sam-wilson': {
    eyebrow: 'STARK AVIATION // RECON DRONE',
    title: 'EXO-7 FALCON FLIGHT HUD & REDWING RECON',
  },
  daredevil: {
    eyebrow: "HELL'S KITCHEN // SENSORY TELEMETRY",
    title: 'ACOUSTIC ECHOLOCATION RADAR ("WORLD ON FIRE")',
  },
  'moon-knight': {
    eyebrow: 'ENNEAD ASTRAL ALIGNMENT',
    title: 'KHONSHU LUNAR PHASE & ALTER SYNCHRONIZATION',
  },
  wolverine: {
    eyebrow: 'ALKALI LAKE // MUTANT GENETICS',
    title: 'WEAPON X ADAMANTIUM & CELLULAR REGENERATION LAB',
  },
  deadpool: {
    eyebrow: 'TEMPORAL HARDWARE // FOURTH-WALL SHELL',
    title: "CABLE'S TIME-SLIDE DEVICE & SCRIPT OVERRIDE",
  },
};

export function HeroTacticalModule({ hero }) {
  const meta = CONSOLE_META[hero.id] || {
    eyebrow: 'STARK TACTICAL HARDWARE',
    title: `${hero.alias.toUpperCase()} MISSION TERMINAL`,
  };

  const renderConsole = () => {
    switch (hero.id) {
      case 'spider-man':
        return <SpideyTrackerConsole hero={hero} />;
      case 'iron-man':
        return <IronManArmorConsole />;
      case 'black-panther':
        return <BlackPantherKineticConsole />;
      case 'doctor-strange':
        return <DoctorStrangeConsole />;
      case 'scarlet-witch':
        return <ScarletWitchChaosConsole />;
      case 'loki':
        return <LokiTvaTimelineConsole />;
      case 'thor':
        return <ThorBifrostConsole />;
      case 'captain-america':
        return <CaptainAmericaDeflectionConsole />;
      case 'winter-soldier':
        return <WinterSoldierConsole />;
      case 'black-widow':
        return <BlackWidowSpyConsole />;
      case 'hawkeye':
        return <HawkeyeBallisticsConsole />;
      case 'hulk':
        return <HulkGammaBioConsole />;
      case 'ant-man':
        return <AntManPymConsole />;
      case 'vision':
        return <VisionDensityConsole />;
      case 'captain-marvel':
        return <CaptainMarvelBinaryConsole />;
      case 'star-lord':
        return <StarLordMilanoConsole />;
      case 'shang-chi':
        return <ShangChiTenRingsConsole />;
      case 'sam-wilson':
        return <SamWilsonFlightHUD />;
      case 'daredevil':
        return <DaredevilAcousticRadar />;
      case 'moon-knight':
        return <MoonKnightAlterConsole />;
      case 'wolverine':
        return <WolverineHealingConsole />;
      case 'deadpool':
        return <DeadpoolTimeSlideConsole />;
      default:
        return <ShieldFallback hero={hero} />;
    }
  };

  return (
    <section className="rounded-3xl border border-slate-800 bg-[#05080f]/95 p-6 sm:p-8 mt-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-3 border-b border-slate-800/80">
        <div>
          <p className="font-mono-hud text-[11px] tracking-[0.26em] text-slate-400 uppercase">
            {meta.eyebrow}
          </p>
          <h2 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5 flex items-center gap-2.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{
                backgroundColor: hero.theme.primary,
                boxShadow: `0 0 10px ${hero.theme.primary}`,
              }}
            />
            {meta.title}
          </h2>
        </div>
        <span className="font-mono-hud text-[10px] tracking-widest text-slate-500 uppercase">
          OPERATIVE SYSTEM // {hero.code}
        </span>
      </div>

      {renderConsole()}
    </section>
  );
}

function ShieldFallback({ hero }) {
  return (
    <div className="p-4 rounded-xl border border-slate-800 bg-black/50 font-mono-hud text-xs text-slate-300">
      SYSTEM ONLINE // {hero.alias.toUpperCase()} TACTICAL TELEMETRY STANDBY
    </div>
  );
}
