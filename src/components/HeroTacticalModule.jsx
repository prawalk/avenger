import React, { Suspense } from 'react';
import { SIMULATION_REGISTRY } from '../simulations';

const STAGE_META = {
  'black-panther': { eyebrow: 'SHURI LAB · 3D WAVE PDE', title: 'VIBRANIUM KINETIC WAVE ARMOR' },
  'iron-man': { eyebrow: 'F.R.I.D.A.Y. · ENGINEERING BAY', title: 'MARK LXXXV ARC REACTOR' },
  thor: { eyebrow: 'NIDAVELLIR · URU PHYSICS', title: 'STORM & MJOLNIR WORTHINESS LAB' },
  'captain-america': { eyebrow: 'VIBRANIUM BALLISTICS · 3D RANGE', title: 'SHIELD RICOCHET SIMULATOR' },
  'spider-man': { eyebrow: 'KAREN AI · VERLET & NYC MAP', title: '3D WEB LAB & NYC TRACKER' },
  'doctor-strange': { eyebrow: 'KAMAR-TAJ · STENCIL PORTAL', title: 'SLING RING & MIRROR DIMENSION' },
  'scarlet-witch': { eyebrow: 'WESTVIEW · PROBABILITY LATTICE', title: 'CHAOS HEX REALITY BARRIER' },
  hulk: { eyebrow: 'GAMMA CONTAINMENT · VORONOI', title: 'BULKHEAD FRACTURE & REACTOR' },
  loki: { eyebrow: 'GOD OF STORIES · MULTIVERSE', title: 'YGGDRASIL — TREE OF STORIES' },
  'ant-man': { eyebrow: 'PYM PARTICLES · LOGARITHMIC DIVE', title: 'GIANT TO QUANTUM SCALE DIVE' },
  vision: { eyebrow: 'MIND STONE · MOLECULAR DENSITY', title: 'PHASE SHIFT & BALLISTIC CHAMBER' },
  hawkeye: { eyebrow: 'STARK QUIVER · 3D BALLISTICS', title: 'TRICK-ARROW TEST BAY' },
  'black-widow': { eyebrow: 'RED ROOM · VOLUMETRIC OPTICS', title: 'SCATTERED LASER CORRIDOR' },
  'winter-soldier': { eyebrow: 'WAKANDAN CALIBRATION · TITANIUM', title: 'CIPHER DRUM & HYDRAULIC TORQUE' },
  'sam-wilson': { eyebrow: 'EXO-7 FALCON · WIND TUNNEL', title: 'SUPERSONIC AIRFLOW & VAPOR CONE' },
  'shang-chi': { eyebrow: 'TA LO · COUPLED SPRING PHYSICS', title: 'TEN RINGS RIGID-BODY SANDBOX' },
  'captain-marvel': { eyebrow: 'KREE PHOTON CORE · GRAVITY WELL', title: 'BINARY ACCRETION & SUPERNOVA' },
  'star-lord': { eyebrow: 'SONY TPS-L2 · 3D SYNTH DECK', title: 'WALKMAN HARDWARE & VU METERS' },
  daredevil: { eyebrow: "HELL'S KITCHEN · 3D SONAR", title: 'ECHOLOCATION ROOFTOP ARENA' },
  'moon-knight': { eyebrow: 'KHONSHU · LUNAR SHADOWS', title: 'MOON ARC & TEMPLE MONOLITHS' },
  wolverine: { eyebrow: 'WEAPON X · THERMAL SHADER', title: 'ADAMANTIUM CLAW CARVING LAB' },
  deadpool: { eyebrow: 'EARTH-10005 · FOURTH-WALL 3D', title: 'SPEC SLAB KATANA SLICER' },
};

export function HeroTacticalModule({ hero }) {
  const ActiveSim = SIMULATION_REGISTRY[hero.id];
  if (!ActiveSim) return null;

  const meta = STAGE_META[hero.id] || {
    eyebrow: 'MCU FEATURED ARCHIVE',
    title: `${hero.alias.toUpperCase()} 3D SIMULATION`,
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
          3D WEBGL SIMULATION · {hero.code}
        </span>
      </div>

      <Suspense
        fallback={
          <div className="h-[500px] md:h-[580px] w-full border border-white/12 bg-[#040507] flex items-center justify-center font-mono-hud text-[10px] tracking-[0.28em] text-neutral-500 uppercase">
            INITIALIZING 3D SIMULATION ENGINE...
          </div>
        }
      >
        <ActiveSim hero={hero} />
      </Suspense>
    </section>
  );
}
