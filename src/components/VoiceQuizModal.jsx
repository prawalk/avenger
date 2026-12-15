import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Mic,
  Volume2,
  Trophy,
  Flame,
  X,
  ArrowRight,
  Timer,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { HEROES_DATA } from '../data/heroesData';
import { HeroPortrait } from './HeroArtwork';
import { soundEngine } from '../utils/soundEngine';

const HIGHSCORE_KEY = 'mcu_voice_quiz_highscore';
const ROUND_SECONDS = 10;

function pickRandomRound(excludeId = null) {
  const pool = HEROES_DATA.filter((h) => h.id !== excludeId);
  const target = pool[Math.floor(Math.random() * pool.length)];
  const distractors = HEROES_DATA.filter((h) => h.id !== target.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  const options = [target, ...distractors].sort(() => Math.random() - 0.5);
  return { target, options };
}

export function VoiceQuizModal({ onClose }) {
  const [round, setRound] = useState(() => pickRandomRound());
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [selectedId, setSelectedId] = useState(null);
  const [status, setStatus] = useState('playing'); // 'playing' | 'correct' | 'wrong' | 'timeout'
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem(HIGHSCORE_KEY) || 0);
    } catch {
      return 0;
    }
  });
  const [bars, setBars] = useState(() => Array(18).fill(18));
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  const audioRef = useRef(null);
  const analyserRef = useRef(null);
  const ctxRef = useRef(null);

  const stopQuizAudio = useCallback(() => {
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      audioRef.current = null;
    }
    setIsAudioPlaying(false);
    soundEngine.duckAmbient(false);
  }, []);

  const playClip = useCallback(
    (hero) => {
      stopQuizAudio();
      if (soundEngine.isMuted) return;

      const mp3 = hero.customAudioUrl || `/audio/${hero.id}.mp3?v=5`;
      soundEngine.duckAmbient(true);

      try {
        const audio = new Audio(mp3);
        audio.crossOrigin = 'anonymous';
        audio.volume = 0.95;
        audioRef.current = audio;

        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            if (!ctxRef.current) ctxRef.current = new AudioCtx();
            if (ctxRef.current.state === 'suspended') {
              ctxRef.current.resume().catch(() => {});
            }
            const analyser = ctxRef.current.createAnalyser();
            analyser.fftSize = 64;
            analyser.smoothingTimeConstant = 0.75;
            const src = ctxRef.current.createMediaElementSource(audio);
            src.connect(analyser);
            analyser.connect(ctxRef.current.destination);
            analyserRef.current = analyser;
          }
        } catch {
          analyserRef.current = null;
        }

        audio.onplay = () => setIsAudioPlaying(true);
        audio.onended = () => {
          setIsAudioPlaying(false);
          soundEngine.duckAmbient(false);
        };
        audio.onerror = () => {
          setIsAudioPlaying(false);
          soundEngine.duckAmbient(false);
        };
        audio.play().catch(() => setIsAudioPlaying(false));
      } catch {
        setIsAudioPlaying(false);
      }
    },
    [stopQuizAudio]
  );

  // Play clip automatically when round changes
  useEffect(() => {
    const t = setTimeout(() => playClip(round.target), 0);
    return () => {
      clearTimeout(t);
      stopQuizAudio();
    };
  }, [round, playClip, stopQuizAudio]);

  // Real-time audio visualizer loop
  useEffect(() => {
    if (!isAudioPlaying) return;
    let animId;
    const freq = new Uint8Array(32);

    const tick = () => {
      if (analyserRef.current) {
        analyserRef.current.getByteFrequencyData(freq);
        setBars(
          Array.from({ length: 18 }, (_, i) =>
            Math.max(14, Math.min(100, Math.round(((freq[i] || 0) / 255) * 100)))
          )
        );
      } else {
        const t = performance.now() * 0.012;
        setBars(
          Array.from({ length: 18 }, (_, i) =>
            Math.round(25 + 48 * Math.abs(Math.sin(t + i * 0.6)))
          )
        );
      }
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isAudioPlaying]);

  // 10-second countdown timer
  useEffect(() => {
    if (status !== 'playing') return;
    const id = setTimeout(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setStatus('timeout');
          setStreak(0);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearTimeout(id);
  }, [status, timeLeft]);

  const handleGuess = (hero) => {
    if (status !== 'playing') return;
    setSelectedId(hero.id);

    if (hero.id === round.target.id) {
      soundEngine.playDossierReveal();
      const newStreak = streak + 1;
      const newScore = score + 100 + timeLeft * 10;
      setStreak(newStreak);
      setScore(newScore);
      setStatus('correct');
      if (newScore > highScore) {
        setHighScore(newScore);
        try {
          localStorage.setItem(HIGHSCORE_KEY, String(newScore));
        } catch {
          // ignore
        }
      }
    } else {
      soundEngine.playClick();
      setStreak(0);
      setStatus('wrong');
    }
  };

  const handleNextRound = () => {
    soundEngine.playClick();
    setSelectedId(null);
    setTimeLeft(ROUND_SECONDS);
    setStatus('playing');
    setRound((prev) => pickRandomRound(prev.target.id));
  };

  const revealed = status !== 'playing';
  const accent = round.target.theme.primary;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => {
        stopQuizAudio();
        onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 18 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-3xl hud-glass border overflow-hidden my-auto shadow-[0_30px_90px_-15px_rgba(56,189,248,0.35)]"
        style={{
          borderColor:
            status === 'correct'
              ? '#22c55e'
              : status === 'wrong' || status === 'timeout'
                ? '#ef4444'
                : 'rgba(56,189,248,0.4)',
        }}
      >
        {/* Celebratory HUD Flash on Correct */}
        {status === 'correct' && (
          <motion.div
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 bg-emerald-400/25 pointer-events-none z-30"
          />
        )}

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#050811]/95">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/40 flex items-center justify-center">
              <Mic className="w-5 h-5 text-sky-300" />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-black text-white">
                MCU VOICE QUIZ
              </h2>
              <p className="font-mono-hud text-[10px] tracking-[0.22em] text-slate-400 uppercase">
                IDENTIFY THE AVENGER BY REAL DIALOGUE
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              stopQuizAudio();
              onClose();
            }}
            aria-label="Close Voice Quiz"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Score / Streak / High Score / Timer */}
          <div className="grid grid-cols-4 gap-2.5 font-mono-hud text-center">
            <div className="rounded-xl bg-black/45 border border-white/10 p-2.5">
              <div className="text-[10px] text-slate-400">SCORE</div>
              <div className="text-base font-bold text-white">{score}</div>
            </div>
            <div className="rounded-xl bg-black/45 border border-white/10 p-2.5">
              <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                <Flame className="w-3 h-3 text-amber-400" /> STREAK
              </div>
              <div className="text-base font-bold text-amber-300">{streak}</div>
            </div>
            <div className="rounded-xl bg-black/45 border border-white/10 p-2.5">
              <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                <Trophy className="w-3 h-3 text-sky-400" /> BEST
              </div>
              <div className="text-base font-bold text-sky-300">{highScore}</div>
            </div>
            <div
              className={`rounded-xl border p-2.5 ${
                timeLeft <= 3 && status === 'playing'
                  ? 'bg-rose-500/20 border-rose-500/50 text-rose-200'
                  : 'bg-black/45 border-white/10 text-white'
              }`}
            >
              <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                <Timer className="w-3 h-3" /> TIME
              </div>
              <div className="text-base font-bold">{timeLeft}s</div>
            </div>
          </div>

          {/* Mystery Silhouette + Audio Visualizer */}
          <div className="relative rounded-2xl border border-white/10 bg-black/50 p-5 flex flex-col sm:flex-row items-center gap-5">
            <div
              className="relative w-32 h-32 rounded-2xl overflow-hidden border shrink-0 bg-slate-950"
              style={{ borderColor: revealed ? accent : 'rgba(255,255,255,0.15)' }}
            >
              <HeroPortrait
                hero={round.target}
                className={`w-full h-full object-cover object-top transition-all duration-500 ${
                  revealed ? 'blur-0 brightness-100' : 'blur-xl brightness-0 scale-110'
                }`}
              />
              {!revealed && (
                <div className="absolute inset-0 flex items-center justify-center font-display text-3xl font-black text-sky-300/80">
                  ?
                </div>
              )}
            </div>

            <div className="flex-1 w-full space-y-3 text-center sm:text-left">
              <div className="flex items-end justify-center sm:justify-start gap-1 h-12">
                {bars.map((pct, i) => (
                  <span
                    key={i}
                    className="w-1.5 rounded-full transition-[height] duration-75"
                    style={{
                      height: `${isAudioPlaying ? pct : 16 + (i % 3) * 8}%`,
                      background: `linear-gradient(to top, ${revealed ? accent : '#38bdf8'}, #e2e8f0)`,
                      opacity: isAudioPlaying ? 0.95 : 0.35,
                    }}
                  />
                ))}
              </div>

              {revealed ? (
                <div>
                  <p className="font-display text-lg font-bold text-white">
                    {round.target.alias}
                  </p>
                  <p className="text-xs text-slate-300 italic">
                    “{round.target.quote}”
                  </p>
                </div>
              ) : (
                <p className="font-mono-hud text-xs text-slate-400">
                  TRANSMISSION ACTIVE — WHO SPOKE THIS LINE?
                </p>
              )}

              <button
                type="button"
                onClick={() => playClip(round.target)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-xs font-mono-hud text-sky-200 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>REPLAY VOICE CLIP</span>
              </button>
            </div>
          </div>

          {/* 4 Hero Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {round.options.map((opt) => {
              const isTarget = opt.id === round.target.id;
              const isPicked = opt.id === selectedId;
              let styleClass =
                'bg-white/[0.04] hover:bg-white/10 border-white/15 text-white';

              if (revealed) {
                if (isTarget) {
                  styleClass = 'bg-emerald-500/25 border-emerald-400 text-emerald-100';
                } else if (isPicked) {
                  styleClass = 'bg-rose-500/25 border-rose-400 text-rose-100';
                } else {
                  styleClass = 'bg-black/30 border-white/5 text-slate-500 opacity-60';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleGuess(opt)}
                  className={`flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl border text-left transition-all cursor-pointer disabled:cursor-default ${styleClass}`}
                >
                  <div>
                    <div className="font-display text-sm font-bold">{opt.alias}</div>
                    <div className="font-mono-hud text-[10px] opacity-75">
                      {opt.realName}
                    </div>
                  </div>
                  {revealed && isTarget && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  )}
                  {revealed && isPicked && !isTarget && (
                    <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Result Footer + Next Round */}
          {revealed && (
            <div className="flex items-center justify-between pt-2">
              <span className="font-mono-hud text-xs uppercase tracking-wider">
                {status === 'correct' ? (
                  <span className="text-emerald-300 font-bold">
                    IDENTIFICATION CONFIRMED! +{100 + timeLeft * 10} PTS
                  </span>
                ) : status === 'timeout' ? (
                  <span className="text-rose-300">TIME EXPIRED — STREAK RESET</span>
                ) : (
                  <span className="text-rose-300">INCORRECT — STREAK RESET</span>
                )}
              </span>

              <button
                type="button"
                onClick={handleNextRound}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-display text-xs font-black tracking-wider uppercase cursor-pointer transition-colors"
              >
                <span>NEXT ROUND</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
