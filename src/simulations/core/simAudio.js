import { soundEngine } from '../../utils/soundEngine';

/**
 * Procedural Web Audio foley utilities for all 3D physics simulations.
 * Respects soundEngine.isMuted globally and avoids creating stray contexts.
 */
export const simAudio = {
  isMuted() {
    return soundEngine.isMuted;
  },

  playKineticBoom(intensity = 1) {
    if (soundEngine.isMuted) return;
    soundEngine.ensureContext();
    const g = Math.min(0.45, 0.24 * intensity);
    soundEngine.playTone({
      type: 'sine',
      freq: 140,
      endFreq: 32,
      duration: 0.48,
      gain: g,
      attack: 0.003,
      reverb: 0.45,
    });
    soundEngine.playNoise({
      duration: 0.26,
      gain: g * 0.55,
      filterType: 'lowpass',
      freq: 520,
      endFreq: 110,
      reverb: 0.4,
    });
  },

  playMetallicClang(pitch = 1.0) {
    soundEngine.playClang(pitch);
  },

  playServoWhir(pitch = 1.0) {
    if (soundEngine.isMuted) return;
    soundEngine.ensureContext();
    soundEngine.playTone({
      type: 'sine',
      freq: 360 * pitch,
      endFreq: 720 * pitch,
      duration: 0.14,
      gain: 0.09,
      attack: 0.01,
      reverb: 0.2,
    });
  },

  playHarmonicChord(freqs = [220, 329.63, 440, 554.37]) {
    if (soundEngine.isMuted) return;
    soundEngine.ensureContext();
    freqs.forEach((f, idx) => {
      soundEngine.playTone({
        type: idx % 2 === 0 ? 'sine' : 'triangle',
        freq: f,
        startTime: idx * 0.03,
        duration: 0.55,
        gain: 0.055,
        attack: 0.02,
        reverb: 0.45,
      });
    });
  },

  playThunderCrack() {
    if (soundEngine.isMuted) return;
    soundEngine.ensureContext();
    soundEngine.playNoise({
      duration: 0.52,
      gain: 0.36,
      filterType: 'bandpass',
      freq: 1850,
      endFreq: 140,
      q: 0.85,
      reverb: 0.6,
    });
    soundEngine.playTone({
      type: 'sine',
      freq: 120,
      endFreq: 28,
      duration: 0.62,
      gain: 0.34,
      attack: 0.002,
      reverb: 0.55,
    });
  },

  playWebThwip() {
    soundEngine.playThwip();
  },

  playArrowSnap() {
    soundEngine.playBowRelease();
  },

  playGlassShatter() {
    soundEngine.playGlassShatter();
  },

  playStoneScrape() {
    if (soundEngine.isMuted) return;
    soundEngine.ensureContext();
    soundEngine.playNoise({
      duration: 0.22,
      gain: 0.18,
      filterType: 'bandpass',
      freq: 460,
      endFreq: 280,
      q: 1.8,
      reverb: 0.35,
    });
  },

  playPortalCrackle() {
    if (soundEngine.isMuted) return;
    soundEngine.ensureContext();
    soundEngine.playNoise({
      duration: 0.16,
      gain: 0.15,
      filterType: 'highpass',
      freq: 2600,
      reverb: 0.38,
    });
    soundEngine.playTone({
      type: 'triangle',
      freq: 520,
      endFreq: 840,
      duration: 0.18,
      gain: 0.08,
      reverb: 0.35,
    });
  },

  playSnikt() {
    soundEngine.playSnikt();
  },

  playSonicPing() {
    soundEngine.playSonicPing();
  },

  playClick() {
    soundEngine.playClick();
  },
};
