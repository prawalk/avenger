import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { HEROES_DATA } from './data/heroesData';
import { soundEngine } from './utils/soundEngine';
import { AmbientBackground } from './components/AmbientBackground';
import { StarkIntro } from './components/StarkIntro';
import { Navbar } from './components/Navbar';
import { HeroStage } from './components/HeroStage';
import { RosterDrawer } from './components/RosterDrawer';
import { SignatureAnimation } from './components/SignatureAnimation';
import { HeroDossier } from './components/HeroDossier';
import { CompareHeroesModal } from './components/CompareHeroesModal';
import { GlobalIntelModal } from './components/GlobalIntelModal';
import { ShieldInfiltrationModal, CLEARANCE_STORAGE_KEY } from './components/ShieldInfiltrationModal';

export function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isAmbientOn, setIsAmbientOn] = useState(false);
  const [isRosterOpen, setIsRosterOpen] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [showIntel, setShowIntel] = useState(false);
  const [showInfiltrate, setShowInfiltrate] = useState(false);
  const [hasOmegaClearance, setHasOmegaClearance] = useState(() => {
    try {
      localStorage.removeItem('mcu_voice_quiz_highscore');
      return localStorage.getItem(CLEARANCE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  // Featured hero index on the full-viewport IMAX poster stage
  const [stageIndex, setStageIndex] = useState(0);

  // Active dossier/animation: null = Poster Stage | { hero, stage: 'animating' | 'dossier' }
  const [activeState, setActiveState] = useState(null);
  const [fxOnSwitch, setFxOnSwitch] = useState(true);

  useEffect(() => {
    const unsubMute = soundEngine.subscribe(setIsMuted);
    const unsubAmbient = soundEngine.subscribeAmbient(setIsAmbientOn);
    return () => {
      unsubMute();
      unsubAmbient();
    };
  }, []);

  const handleToggleMute = useCallback(() => {
    soundEngine.toggleMute();
  }, []);

  const handleToggleAmbient = useCallback(() => {
    soundEngine.playClick();
    soundEngine.toggleAmbient();
  }, []);

  const handleSelectHero = useCallback((hero, playAnimation = true) => {
    const idx = HEROES_DATA.findIndex((h) => h.id === hero.id);
    if (idx >= 0) setStageIndex(idx);
    setIsRosterOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveState({
      hero,
      stage: playAnimation ? 'animating' : 'dossier',
    });
  }, []);

  const handlePreviewHero = useCallback((hero) => {
    const idx = HEROES_DATA.findIndex((h) => h.id === hero.id);
    if (idx >= 0) setStageIndex(idx);
    setActiveState(null);
    setIsRosterOpen(false);
  }, []);

  const handleSignatureComplete = useCallback(() => {
    setActiveState((prev) =>
      prev ? { ...prev, stage: 'dossier' } : null
    );
  }, []);

  const handleNavigateAdjacent = useCallback(
    (direction) => {
      if (!activeState) return;
      const idx = HEROES_DATA.findIndex((h) => h.id === activeState.hero.id);
      const nextIdx =
        (idx + direction + HEROES_DATA.length) % HEROES_DATA.length;
      const targetHero = HEROES_DATA[nextIdx];
      handleSelectHero(targetHero, fxOnSwitch);
    },
    [activeState, fxOnSwitch, handleSelectHero]
  );

  const stageHero = HEROES_DATA[stageIndex] || HEROES_DATA[0];
  const activeAccent =
    activeState?.hero?.theme?.primary ||
    stageHero?.theme?.primary ||
    '#ffffff';

  const activeSection = showIntel
    ? 'intel'
    : showInfiltrate
      ? 'infiltrate'
      : showCompare
        ? 'compare'
        : isRosterOpen
          ? 'roster'
          : '';

  const isStageInteractive =
    !activeState && !isRosterOpen && !showCompare && !showIntel && !showInfiltrate && !showIntro;

  return (
    <div className="min-h-screen relative bg-black text-neutral-100 flex flex-col">
      {/* Subtle Film-Grain Cinema Backdrop */}
      <AmbientBackground accentColor={activeAccent} />

      {/* 2-Second Skippable Stark HUD Intro */}
      <AnimatePresence>
        {showIntro && <StarkIntro onComplete={() => setShowIntro(false)} />}
      </AnimatePresence>

      {/* Full-Screen Signature Move Animation Overlay */}
      <AnimatePresence>
        {activeState?.stage === 'animating' && (
          <SignatureAnimation
            key={`sig-${activeState.hero.id}`}
            hero={activeState.hero}
            onComplete={handleSignatureComplete}
          />
        )}
      </AnimatePresence>

      {/* Slide-Over Hero Index Drawer */}
      <AnimatePresence>
        {isRosterOpen && (
          <RosterDrawer
            heroes={HEROES_DATA}
            activeHeroId={(activeState?.hero || stageHero)?.id}
            onClose={() => setIsRosterOpen(false)}
            onPreviewHero={handlePreviewHero}
            onSelectHero={(h) => handleSelectHero(h, true)}
          />
        )}
      </AnimatePresence>

      {/* Compare Heroes Versus Simulation Modal */}
      <AnimatePresence>
        {showCompare && (
          <CompareHeroesModal
            onClose={() => setShowCompare(false)}
            onLaunchHero={(hero) => {
              setShowCompare(false);
              handleSelectHero(hero, true);
            }}
          />
        )}
      </AnimatePresence>

      {/* S.H.I.E.L.D. Global Incident Archive Modal */}
      <AnimatePresence>
        {showIntel && (
          <GlobalIntelModal
            onClose={() => setShowIntel(false)}
            onSelectHero={(hero) => {
              setShowIntel(false);
              handleSelectHero(hero, true);
            }}
          />
        )}
      </AnimatePresence>

      {/* S.H.I.E.L.D. Infiltration & Project Insight Terminal Modal */}
      <AnimatePresence>
        {showInfiltrate && (
          <ShieldInfiltrationModal
            onClose={() => setShowInfiltrate(false)}
            onUnlockClearance={() => setHasOmegaClearance(true)}
            onOpenHero={(hero) => {
              setShowInfiltrate(false);
              handleSelectHero(hero, true);
            }}
          />
        )}
      </AnimatePresence>

      {/* Minimalist IMAX Top Navigation Bar */}
      <Navbar
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        isAmbientOn={isAmbientOn}
        onToggleAmbient={handleToggleAmbient}
        isRosterOpen={isRosterOpen}
        onOpenRoster={() => setIsRosterOpen(true)}
        onOpenCompare={() => setShowCompare(true)}
        onOpenIntel={() => setShowIntel(true)}
        onOpenInfiltrate={() => setShowInfiltrate(true)}
        hasOmegaClearance={hasOmegaClearance}
        activeSection={activeSection}
        onGoHome={() => {
          soundEngine.stopAllEffects();
          soundEngine.stopQuoteSpeech();
          setIsRosterOpen(false);
          setActiveState(null);
        }}
      />

      {/* Main Content — HeroDossier mounts beneath SignatureAnimation during Pull-Through reveal */}
      <main className="relative z-10 flex-1">
        <AnimatePresence mode="wait">
          {activeState ? (
            <HeroDossier
              key={activeState.hero.id}
              hero={activeState.hero}
              onBack={() => {
                soundEngine.stopQuoteSpeech();
                setActiveState(null);
              }}
              onPrev={() => handleNavigateAdjacent(-1)}
              onNext={() => handleNavigateAdjacent(1)}
              onSelectHero={(target) => handleSelectHero(target, true)}
              onReplaySignature={() =>
                handleSelectHero(activeState.hero, true)
              }
              fxOnSwitch={fxOnSwitch}
              onToggleFxOnSwitch={() => setFxOnSwitch((v) => !v)}
            />
          ) : (
            <HeroStage
              heroes={HEROES_DATA}
              activeIndex={stageIndex}
              onChangeIndex={setStageIndex}
              onSelectHero={(h) => handleSelectHero(h, true)}
              onOpenRoster={() => setIsRosterOpen(true)}
              isInteractive={isStageInteractive}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Minimalist Archival Footer (visible on scrollable Dossier view) */}
      {activeState && (
        <footer className="relative z-10 border-t border-white/10 py-6 text-center font-mono-hud text-[10px] tracking-[0.28em] text-neutral-600 uppercase">
          STARK INDUSTRIES · S.H.I.E.L.D. ARCHIVAL SYSTEM — EARTH-199999
        </footer>
      )}
    </div>
  );
}

export default App;
