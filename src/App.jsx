import React, { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, Sparkles, Radar, Layers } from 'lucide-react';
import { HEROES_DATA, HERO_CATEGORIES } from './data/heroesData';
import { soundEngine } from './utils/soundEngine';
import { AmbientBackground } from './components/AmbientBackground';
import { StarkIntro } from './components/StarkIntro';
import { Navbar } from './components/Navbar';
import { HeroCard } from './components/HeroCard';
import { SignatureAnimation } from './components/SignatureAnimation';
import { HeroDossier } from './components/HeroDossier';
import { CompareHeroesModal } from './components/CompareHeroesModal';
import { InfinityVaultModal } from './components/InfinityVaultModal';
import { InfinityStoneFXOverlay } from './components/InfinityStoneFXOverlay';
import { VoiceQuizModal } from './components/VoiceQuizModal';

export function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isAmbientOn, setIsAmbientOn] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [showVault, setShowVault] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [stoneFX, setStoneFX] = useState(null);
  const [snapMap, setSnapMap] = useState({});
  // Active state: null = Roster Grid | { hero, stage: 'animating' | 'dossier' }
  const [activeState, setActiveState] = useState(null);
  const [hoveredHero, setHoveredHero] = useState(null);
  const [fxOnSwitch, setFxOnSwitch] = useState(true);
  const fxTimerRef = useRef(null);
  const snapTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (fxTimerRef.current) clearTimeout(fxTimerRef.current);
      if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
    };
  }, []);

  const triggerStoneFX = useCallback((effectId, durationMs = 2600) => {
    if (fxTimerRef.current) clearTimeout(fxTimerRef.current);
    setStoneFX(effectId);
    fxTimerRef.current = setTimeout(() => {
      setStoneFX(null);
    }, durationMs);
  }, []);

  const handleInitiateSnap = useCallback(() => {
    if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
    setShowVault(false);
    setActiveState(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    triggerStoneFX('snap-flash', 2300);

    const shuffled = [...HEROES_DATA].sort(() => Math.random() - 0.5);
    const half = shuffled.slice(0, Math.floor(HEROES_DATA.length / 2));

    const dusting = {};
    half.forEach((h) => {
      dusting[h.id] = 'dusting';
    });
    setSnapMap(dusting);

    snapTimerRef.current = setTimeout(() => {
      const dusted = {};
      half.forEach((h) => {
        dusted[h.id] = 'dusted';
      });
      setSnapMap(dusted);
    }, 2150);
  }, [triggerStoneFX]);

  const handleReverseSnap = useCallback(() => {
    if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
    setShowVault(false);
    setActiveState(null);
    triggerStoneFX('reverse-snap', 2400);

    setSnapMap((prev) => {
      const restoring = {};
      Object.keys(prev).forEach((id) => {
        restoring[id] = 'restoring';
      });
      return restoring;
    });

    snapTimerRef.current = setTimeout(() => {
      setSnapMap({});
    }, 1500);
  }, [triggerStoneFX]);

  const snappedCount = useMemo(
    () =>
      Object.values(snapMap).filter(
        (v) => v === 'dusted' || v === 'dusting'
      ).length,
    [snapMap]
  );

  // Roster filters
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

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

  const filteredHeroes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HEROES_DATA.filter((hero) => {
      const matchesCat =
        selectedCategory === 'All' || hero.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        hero.alias.toLowerCase().includes(q) ||
        hero.realName.toLowerCase().includes(q) ||
        hero.affiliation.toLowerCase().includes(q) ||
        hero.category.toLowerCase().includes(q) ||
        hero.quote.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleSelectHero = useCallback((hero, playAnimation = true) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveState({
      hero,
      stage: playAnimation ? 'animating' : 'dossier',
    });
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

  const activeAccent =
    activeState?.hero?.theme?.primary ||
    hoveredHero?.theme?.primary ||
    '#38bdf8';

  return (
    <div className="min-h-screen relative text-slate-100 flex flex-col">
      {/* Dynamic Holographic Background */}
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

      {/* Full-Screen Infinity Stone & Snap VFX Overlay */}
      <AnimatePresence>
        {stoneFX && <InfinityStoneFXOverlay key={`fx-${stoneFX}`} effectId={stoneFX} />}
      </AnimatePresence>

      {/* Infinity Vault: 6 Interactive Stones & Thanos Snap Modal */}
      <AnimatePresence>
        {showVault && (
          <InfinityVaultModal
            onClose={() => setShowVault(false)}
            onTriggerStoneFX={triggerStoneFX}
            onInitiateSnap={handleInitiateSnap}
            onReverseSnap={handleReverseSnap}
            snappedCount={snappedCount}
            totalHeroes={HEROES_DATA.length}
          />
        )}
      </AnimatePresence>

      {/* Voice Quiz Real-Dialogue Mini-Game Modal */}
      <AnimatePresence>
        {showQuiz && <VoiceQuizModal onClose={() => setShowQuiz(false)} />}
      </AnimatePresence>

      {/* Persistent Stark HUD Navbar */}
      <Navbar
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        isAmbientOn={isAmbientOn}
        onToggleAmbient={handleToggleAmbient}
        onOpenCompare={() => setShowCompare(true)}
        onOpenVault={() => setShowVault(true)}
        onOpenQuiz={() => setShowQuiz(true)}
        onReplayIntro={() => setShowIntro(true)}
        onGoHome={() => {
          soundEngine.stopAllEffects();
          soundEngine.stopQuoteSpeech();
          setActiveState(null);
        }}
        activeHero={activeState?.hero}
        heroCount={HEROES_DATA.length}
        snappedCount={snappedCount}
      />

      {/* Main Content */}
      <main className="relative z-10 flex-1">
        <AnimatePresence mode="wait">
          {activeState?.stage === 'dossier' ? (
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
            <motion.div
              key="roster-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10"
            >
              {/* Heroic HUD Header Banner */}
              <div className="relative rounded-3xl hud-glass border border-white/10 p-6 sm:p-9 mb-8 overflow-hidden">
                <div
                  className="absolute -right-24 -top-24 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none transition-colors duration-700"
                  style={{ backgroundColor: activeAccent }}
                />

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/30 text-[11px] font-mono-hud tracking-[0.22em] text-sky-300 uppercase mb-3">
                      <Radar className="w-3.5 h-3.5 animate-pulse" />
                      S.H.I.E.L.D. HOLOGRAPHIC DATABASE // ACTIVE
                    </div>
                    <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-white">
                      AVENGERS INITIATIVE
                    </h1>
                    <p className="mt-2.5 text-sm sm:text-base text-slate-300 max-w-2xl">
                      Select any Earth’s Mightiest Hero to trigger their{' '}
                      <span className="text-sky-300 font-medium">
                        signature cinematic sequence
                      </span>{' '}
                      and unlock full combat telemetry, iconic quotes, and Stark-grade gear archives.
                    </p>
                  </div>

                  {/* Quick HUD Telemetry Pills */}
                  <div className="flex flex-wrap items-center gap-3 shrink-0 font-mono-hud text-xs">
                    <div className="px-4 py-2.5 rounded-2xl bg-black/40 border border-white/10">
                      <div className="text-[10px] text-slate-400 tracking-widest">
                        FILES INDEXED
                      </div>
                      <div className="text-lg font-bold text-white">
                        {HEROES_DATA.length} HEROES
                      </div>
                    </div>
                    <div className="px-4 py-2.5 rounded-2xl bg-black/40 border border-white/10">
                      <div className="text-[10px] text-slate-400 tracking-widest">
                        AUDIO ENGINE
                      </div>
                      <div className="text-lg font-bold text-sky-300 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4" />
                        SYNTH READY
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Search & Category Filter Bar */}
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
                {/* Category Filter Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {HERO_CATEGORIES.map((category) => {
                    const isSelected = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setSelectedCategory(category);
                        }}
                        className={`relative px-4 py-2 rounded-xl text-xs sm:text-sm font-tech font-semibold tracking-wider uppercase whitespace-nowrap transition-colors cursor-pointer ${
                          isSelected
                            ? 'text-white'
                            : 'text-slate-400 hover:text-slate-200 bg-white/[0.03] border border-white/10'
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="category-pill"
                            transition={{
                              type: 'spring',
                              stiffness: 380,
                              damping: 30,
                            }}
                            className="absolute inset-0 rounded-xl bg-sky-500/20 border border-sky-400/60 shadow-[0_0_20px_rgba(56,189,248,0.28)]"
                          />
                        )}
                        <span className="relative z-10">{category}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Real-Time Search Input */}
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search hero, alias, or affiliation..."
                    className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-900/75 border border-white/15 focus:border-sky-400/70 focus:outline-none focus:ring-2 focus:ring-sky-500/20 text-sm text-white placeholder:text-slate-500 font-sans transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Floating Time Stone Reversal Banner during The Blip */}
              <AnimatePresence>
                {snappedCount > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="mb-6 rounded-2xl border border-emerald-400/50 bg-emerald-950/45 backdrop-blur-xl px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[0_0_32px_rgba(34,197,94,0.22)]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
                      <div>
                        <div className="font-mono-hud text-[10px] tracking-[0.24em] text-emerald-300 uppercase">
                          INFINITY SNAP EXECUTED // {snappedCount} AVENGERS BLIPPED
                        </div>
                        <div className="font-display text-sm sm:text-base font-bold text-white">
                          50% of the archive has turned to cosmic ash.
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playReverseSnap();
                        handleReverseSnap();
                      }}
                      className="shrink-0 px-5 py-2.5 rounded-xl font-display text-xs font-black tracking-[0.16em] text-slate-950 bg-gradient-to-r from-emerald-300 via-green-400 to-teal-300 hover:brightness-110 shadow-[0_0_24px_rgba(34,197,94,0.5)] cursor-pointer transition-all"
                    >
                      [ USE TIME STONE: REVERSE SNAP ]
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Hero Roster Grid */}
              {filteredHeroes.length > 0 ? (
                <motion.div
                  layout
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6"
                >
                  <AnimatePresence>
                    {filteredHeroes.map((hero, idx) => (
                      <HeroCard
                        key={hero.id}
                        hero={hero}
                        index={idx}
                        onSelect={(h) => handleSelectHero(h, true)}
                        onHoverHero={setHoveredHero}
                        snapStatus={snapMap[hero.id] || 'normal'}
                      />
                    ))}
                  </AnimatePresence>
                </motion.div>
              ) : (
                <div className="rounded-3xl hud-glass border border-white/10 p-12 text-center">
                  <Layers className="w-10 h-10 text-slate-500 mx-auto mb-3" />
                  <h3 className="font-display text-lg font-bold text-white mb-1">
                    NO MATCHING HERO FILES
                  </h3>
                  <p className="text-sm text-slate-400 mb-5">
                    Adjust your search query or category filter to inspect the Avengers roster.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedCategory('All');
                      setSearchQuery('');
                    }}
                    className="px-5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-xs font-mono-hud tracking-widest text-sky-200 uppercase cursor-pointer"
                  >
                    RESET FILTERS
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Subtle Footer */}
      <footer className="relative z-10 border-t border-white/5 py-5 text-center font-mono-hud text-[11px] tracking-[0.2em] text-slate-500">
        STARK INDUSTRIES // S.H.I.E.L.D. ARCHIVAL SYSTEM — EARTH-199999
      </footer>
    </div>
  );
}

export default App;
