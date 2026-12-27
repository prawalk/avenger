import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { HERO_CATEGORIES } from '../data/heroesData';
import { HeroPortrait } from './HeroArtwork';
import { soundEngine } from '../utils/soundEngine';

export function RosterDrawer({
  heroes,
  activeHeroId,
  onClose,
  onPreviewHero,
  onSelectHero,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return heroes.filter((h) => {
      const catMatch =
        selectedCategory === 'All' || h.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        h.alias.toLowerCase().includes(q) ||
        h.realName.toLowerCase().includes(q) ||
        h.affiliation.toLowerCase().includes(q) ||
        h.category.toLowerCase().includes(q)
      );
    });
  }, [heroes, selectedCategory, searchQuery]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex justify-start"
    >
      <motion.aside
        initial={{ x: '-100%' }}
        animate={{ x: 0 }}
        exit={{ x: '-100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[#040406] border-r border-white/15 flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <div className="font-mono-hud text-[10px] tracking-[0.28em] text-neutral-500 uppercase">
              ARCHIVE INDEX // {heroes.length} OPERATIVES
            </div>
            <h2 className="font-display text-lg font-bold tracking-[0.14em] text-white uppercase mt-0.5">
              AVENGERS ROSTER
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Close Roster Drawer"
            className="p-2 text-neutral-400 hover:text-white border border-white/10 hover:border-white/30 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Category Filter */}
        <div className="p-5 border-b border-white/10 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hero, alias, or affiliation..."
              className="w-full pl-9 pr-8 py-2 bg-black border border-white/15 focus:border-white/50 focus:outline-none text-xs text-white placeholder:text-neutral-600 font-mono-hud"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            {HERO_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedCategory(cat);
                  }}
                  className={`relative py-1 font-mono-hud text-[10px] tracking-[0.2em] uppercase whitespace-nowrap cursor-pointer transition-colors ${
                    active ? 'text-white' : 'text-neutral-500 hover:text-neutral-200'
                  }`}
                >
                  {cat}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-px bg-white" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Hero Index List */}
        <div className="flex-1 overflow-y-auto divide-y divide-white/[0.06]">
          {filtered.length > 0 ? (
            filtered.map((hero) => {
              const index = heroes.findIndex((h) => h.id === hero.id) + 1;
              const isCurrent = hero.id === activeHeroId;
              return (
                <div
                  key={hero.id}
                  className={`group relative flex items-center justify-between gap-3 px-6 py-3.5 transition-colors ${
                    isCurrent ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <span
                    className="absolute left-0 inset-y-2 w-[2px] opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ backgroundColor: hero.theme.primary }}
                  />

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onPreviewHero(hero);
                    }}
                    className="flex-1 flex items-center gap-3.5 text-left min-w-0 cursor-pointer"
                  >
                    <span className="font-mono-hud text-[10px] text-neutral-500 w-5 shrink-0">
                      {String(index).padStart(2, '0')}
                    </span>
                    <div className="w-10 h-10 shrink-0 overflow-hidden bg-neutral-950 border border-white/10">
                      <HeroPortrait
                        hero={hero}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display text-sm font-bold text-white truncate tracking-wide">
                        {hero.alias}
                      </div>
                      <div className="font-mono-hud text-[10px] text-neutral-500 truncate uppercase">
                        {hero.realName} · {hero.category}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectHero(hero);
                    }}
                    title={`Enter ${hero.alias} Dossier`}
                    className="shrink-0 p-2 text-neutral-500 hover:text-white border border-transparent hover:border-white/25 transition-colors cursor-pointer"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          ) : (
            <div className="p-10 text-center font-mono-hud text-xs text-neutral-500">
              NO MATCHING OPERATIVE FILES
            </div>
          )}
        </div>
      </motion.aside>
    </motion.div>
  );
}
