import React from 'react';
import { SpideyTrackerConsole } from './tactical/SpideyTrackerConsole';
import {
  IronManSuitEvolution,
  BlackPantherTribesConsole,
  CaptainAmericaAccordsConsole,
  BlackWidowCoversConsole,
  WinterSoldierHistoryConsole,
  SamWilsonLegacyConsole,
} from './tactical/TechArmorConsoles';
import {
  ThorRealmsAndMjolnir,
  DoctorStrangeGrimoire,
  WandaVisionTuner,
  ShangChiStyleConsole,
  CaptainMarvelModeConsole,
  StarLordCassetteDeck,
} from './tactical/MysticCosmicConsoles';
import {
  HulkEraTracker,
  AntManSizeVisualizer,
  VisionLineageConsole,
  HawkeyeArrowRack,
} from './tactical/ScienceOpsConsoles';
import {
  LokiVariantsConsole,
  DaredevilIdentityConsole,
  MoonKnightMirrorConsole,
  WolverineArchiveConsole,
  DeadpoolScriptTerminal,
} from './tactical/NocturnalTimelineConsoles';

const CONSOLE_META = {
  'spider-man': {
    eyebrow: 'KAREN AI · NEW YORK CITY',
    title: 'NYC SPIDEY TRACKER & SUIT PROTOCOLS',
  },
  'iron-man': {
    eyebrow: 'STARK ARCHIVE · HALL OF ARMOR',
    title: 'SUIT EVOLUTION LAB',
  },
  thor: {
    eyebrow: 'ASGARDIAN ARCHIVES · MJOLNIR ENCHANTMENT',
    title: 'NINE REALMS VISUAL ATLAS & WORTHINESS BOARD',
  },
  'black-panther': {
    eyebrow: 'WAKANDA COUNCIL · VIBRANIUM WEAVE',
    title: 'WAKANDA TRIBES & KINETIC SUIT CHARGE',
  },
  'captain-america': {
    eyebrow: 'SOKOVIA ACCORDS · 2016 SCHISM',
    title: 'CIVIL WAR ACCORDS: CHOOSE A SIDE',
  },
  'doctor-strange': {
    eyebrow: 'KAMAR-TAJ · BOOK OF CAGLIOSTRO',
    title: 'MULTIVERSE SPELLS & DORMAMMU TIME LOOP',
  },
  'scarlet-witch': {
    eyebrow: 'WESTVIEW ANOMALY · HEX BROADCAST',
    title: 'WANDAVISION TV ERA TUNER',
  },
  hulk: {
    eyebrow: 'GAMMA CHRONOLOGY',
    title: 'BANNER-TO-HULK ERA TRACKER',
  },
  loki: {
    eyebrow: 'TIME VARIANCE AUTHORITY',
    title: 'TVA VARIANT CASE FILES',
  },
  'ant-man': {
    eyebrow: 'PYM PARTICLES · SCALE COMPARISON',
    title: 'REAL-WORLD SIZE VISUALIZER',
  },
  vision: {
    eyebrow: 'SYNTHETIC ORIGIN LINEAGE',
    title: 'VISION CREATION LINEAGE',
  },
  hawkeye: {
    eyebrow: 'STARK QUIVER · ARCHERY ARMORY',
    title: 'TRICK ARROW RACK',
  },
  'black-widow': {
    eyebrow: 'ESPIONAGE & COVERT OPS',
    title: 'RED ROOM COVER IDENTITIES',
  },
  'winter-soldier': {
    eyebrow: 'REDEMPTION & WAKANDA RECOVERY',
    title: 'FROM HYDRA ASSET TO WHITE WOLF',
  },
  'sam-wilson': {
    eyebrow: 'PARARESCUE TO SENTINEL',
    title: 'SHIELD LEGACY TRACKER',
  },
  'shang-chi': {
    eyebrow: 'TA LO MARTIAL DOCTRINE',
    title: 'TA LO FIGHTING PHILOSOPHY',
  },
  'captain-marvel': {
    eyebrow: 'KREE & TESSERACT POWER',
    title: 'KREE VS. BINARY SWITCHER',
  },
  'star-lord': {
    eyebrow: 'SONY TPS-L2 · MILANO BRIDGE',
    title: 'AWESOME MIX VOL. 1 & 2 CASSETTE DECK',
  },
  daredevil: {
    eyebrow: "HELL'S KITCHEN DUAL IDENTITY",
    title: 'MATT MURDOCK VS. DAREDEVIL IDENTITY TOGGLE',
  },
  'moon-knight': {
    eyebrow: 'SYSTEM RECONSTRUCTION',
    title: 'BROKEN MIRROR ALTER SWITCHER',
  },
  wolverine: {
    eyebrow: 'WEAPON X ARCHIVE',
    title: 'TIMELINE & WEAPON X ARCHIVE',
  },
  deadpool: {
    eyebrow: 'EARTH-10005 // META LOG',
    title: 'FOURTH-WALL SCRIPT TERMINAL',
  },
};

export function HeroTacticalModule({ hero, onSelectHero }) {
  const meta = CONSOLE_META[hero.id] || {
    eyebrow: 'MCU FEATURED ARCHIVE',
    title: `${hero.alias.toUpperCase()} SPECIAL FEATURE`,
  };

  const renderFeature = () => {
    switch (hero.id) {
      case 'spider-man':
        return <SpideyTrackerConsole hero={hero} />;
      case 'iron-man':
        return <IronManSuitEvolution />;
      case 'thor':
        return <ThorRealmsAndMjolnir />;
      case 'black-panther':
        return <BlackPantherTribesConsole />;
      case 'captain-america':
        return <CaptainAmericaAccordsConsole onSelectHero={onSelectHero} />;
      case 'doctor-strange':
        return <DoctorStrangeGrimoire />;
      case 'scarlet-witch':
        return <WandaVisionTuner />;
      case 'hulk':
        return <HulkEraTracker />;
      case 'loki':
        return <LokiVariantsConsole />;
      case 'ant-man':
        return <AntManSizeVisualizer />;
      case 'vision':
        return <VisionLineageConsole />;
      case 'hawkeye':
        return <HawkeyeArrowRack />;
      case 'black-widow':
        return <BlackWidowCoversConsole />;
      case 'winter-soldier':
        return <WinterSoldierHistoryConsole />;
      case 'sam-wilson':
        return <SamWilsonLegacyConsole />;
      case 'shang-chi':
        return <ShangChiStyleConsole />;
      case 'captain-marvel':
        return <CaptainMarvelModeConsole />;
      case 'star-lord':
        return <StarLordCassetteDeck />;
      case 'daredevil':
        return <DaredevilIdentityConsole />;
      case 'moon-knight':
        return <MoonKnightMirrorConsole />;
      case 'wolverine':
        return <WolverineArchiveConsole />;
      case 'deadpool':
        return <DeadpoolScriptTerminal />;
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
          ARCHIVAL MODULE · {hero.code}
        </span>
      </div>

      {renderFeature()}
    </section>
  );
}
