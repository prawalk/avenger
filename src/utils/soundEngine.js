// Custom Web Audio API Procedural Synthesizer for MCU Archives
// Zero external MP3 dependencies required; supports optional customAudioUrl overrides.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.reverbNode = null;
    this.noiseBuffer = null;
    this.isMuted = false;
    this.listeners = new Set();
    this.activeTimers = new Set();
    this.activeSources = new Set();
    this.activeAudioEl = null;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this.listeners.forEach((fn) => fn(this.isMuted));
  }

  setMuted(muted) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.85, now, 0.03);
    }
    if (muted) {
      this.stopQuoteSpeech();
    }
    if (this.activeAudioEl) {
      this.activeAudioEl.muted = muted;
    }
    if (this.activeQuoteAudio) {
      this.activeQuoteAudio.muted = muted;
    }
    this.notify();
  }

  toggleMute() {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.18, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(
        this.isMuted ? 0.0001 : 0.85,
        this.ctx.currentTime
      );

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.noiseBuffer = this.createNoiseBuffer(2.5);
      this.reverbNode = this.createReverb(1.8, 2.6);
      const reverbGain = this.ctx.createGain();
      reverbGain.gain.value = 0.24;
      this.reverbNode.connect(reverbGain);
      reverbGain.connect(this.compressor);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  createNoiseBuffer(durationSec = 2) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  createReverb(duration = 1.6, decay = 2.4) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const impulse = this.ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const channelData = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        channelData[i] =
          (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    const convolver = this.ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  trackSource(source) {
    this.activeSources.add(source);
    source.onended = () => {
      this.activeSources.delete(source);
    };
  }

  schedule(fn, delayMs) {
    const id = setTimeout(() => {
      this.activeTimers.delete(id);
      fn();
    }, delayMs);
    this.activeTimers.add(id);
    return id;
  }

  stopAllEffects() {
    this.activeTimers.forEach((id) => clearTimeout(id));
    this.activeTimers.clear();
    this.activeSources.forEach((src) => {
      try {
        src.stop();
      } catch {
        // already stopped
      }
    });
    this.activeSources.clear();
    if (this.activeAudioEl) {
      try {
        this.activeAudioEl.pause();
        this.activeAudioEl.currentTime = 0;
      } catch {
        // ignore
      }
      this.activeAudioEl = null;
    }
  }

  // Helper: route node to dry compressor + optional reverb send
  connectOut(node, reverbAmount = 0.35) {
    node.connect(this.compressor);
    if (reverbAmount > 0 && this.reverbNode) {
      const send = this.ctx.createGain();
      send.gain.value = reverbAmount;
      node.connect(send);
      send.connect(this.reverbNode);
    }
  }

  // Helper: play shaped oscillator tone
  playTone({
    type = 'sine',
    freq = 440,
    endFreq = null,
    startTime = 0,
    duration = 0.3,
    gain = 0.25,
    attack = 0.01,
    reverb = 0.3,
    filterFreq = null,
    filterType = 'lowpass',
  }) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + startTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        t0 + duration
      );
    }

    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    if (filterFreq) {
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, t0);
      osc.connect(filter);
      filter.connect(env);
    } else {
      osc.connect(env);
    }

    this.connectOut(env, reverb);
    this.trackSource(osc);
    osc.start(t0);
    osc.stop(t0 + duration + 0.04);
  }

  // Helper: play filtered noise burst
  playNoise({
    startTime = 0,
    duration = 0.3,
    gain = 0.25,
    attack = 0.005,
    filterType = 'bandpass',
    freq = 1200,
    endFreq = null,
    q = 1.5,
    reverb = 0.35,
  }) {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const t0 = ctx.currentTime + startTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(Math.max(30, freq), t0);
    filter.Q.setValueAtTime(q, t0);
    if (endFreq !== null) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(30, endFreq),
        t0 + duration
      );
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    src.connect(filter);
    filter.connect(env);
    this.connectOut(env, reverb);
    this.trackSource(src);
    src.start(t0);
    src.stop(t0 + duration + 0.05);
  }

  // --- UI MICRO-SOUNDS ---

  playHover(accentPitch = 680) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone({
      type: 'sine',
      freq: accentPitch,
      endFreq: accentPitch * 1.18,
      duration: 0.065,
      gain: 0.055,
      attack: 0.004,
      reverb: 0.15,
    });
    this.playNoise({
      duration: 0.03,
      gain: 0.025,
      filterType: 'highpass',
      freq: 3600,
      reverb: 0.1,
    });
  }

  playClick() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone({
      type: 'triangle',
      freq: 920,
      endFreq: 480,
      duration: 0.08,
      gain: 0.12,
      attack: 0.002,
      reverb: 0.2,
    });
    this.playTone({
      type: 'sine',
      freq: 1480,
      endFreq: 1840,
      startTime: 0.03,
      duration: 0.09,
      gain: 0.08,
      attack: 0.003,
      reverb: 0.25,
    });
  }

  playIntroBoot() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    // Stark HUD boot sequence chord
    const notes = [220, 329.63, 440, 659.25, 880];
    notes.forEach((f, idx) => {
      this.playTone({
        type: idx % 2 === 0 ? 'sawtooth' : 'sine',
        freq: f * 0.96,
        endFreq: f,
        startTime: idx * 0.09,
        duration: 0.65,
        gain: 0.065,
        attack: 0.02,
        filterFreq: 2200,
        reverb: 0.45,
      });
    });
    this.playNoise({
      startTime: 0.1,
      duration: 0.6,
      gain: 0.07,
      filterType: 'bandpass',
      freq: 400,
      endFreq: 3400,
      q: 2.5,
      reverb: 0.4,
    });
  }

  playDossierReveal() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone({
      type: 'sine',
      freq: 380,
      endFreq: 760,
      duration: 0.28,
      gain: 0.09,
      attack: 0.01,
      reverb: 0.35,
    });
    this.playTone({
      type: 'triangle',
      freq: 1140,
      endFreq: 1520,
      startTime: 0.08,
      duration: 0.25,
      gain: 0.06,
      attack: 0.01,
      reverb: 0.3,
    });
  }

  // --- QUOTE VOICE PLAYBACK (Local MP3 first, Avengers Radio-Comm Web Audio + SpeechSynthesis fallback) ---

  stopQuoteSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (this.quoteBedStop) {
      this.quoteBedStop();
      this.quoteBedStop = null;
    }
    if (this.activeQuoteAudio) {
      try {
        this.activeQuoteAudio.pause();
        this.activeQuoteAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.activeQuoteAudio = null;
    }
  }

  playCommsChirp(isEnd = false) {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;

    if (!isEnd) {
      // Opening metallic Stark helmet comms chirp + squelch
      this.playTone({
        type: 'sine',
        freq: 1480,
        endFreq: 2150,
        duration: 0.055,
        gain: 0.11,
        attack: 0.002,
        reverb: 0.35,
      });
      this.playTone({
        type: 'triangle',
        freq: 2150,
        endFreq: 2560,
        startTime: 0.055,
        duration: 0.06,
        gain: 0.08,
        attack: 0.002,
        reverb: 0.4,
      });
      this.playNoise({
        duration: 0.09,
        gain: 0.14,
        filterType: 'bandpass',
        freq: 2200,
        endFreq: 1400,
        q: 2.8,
        reverb: 0.35,
      });
    } else {
      // Closing metallic Avengers radio squelch
      this.playNoise({
        duration: 0.11,
        gain: 0.15,
        filterType: 'bandpass',
        freq: 1950,
        endFreq: 900,
        q: 3.2,
        reverb: 0.4,
      });
      this.playTone({
        type: 'sine',
        freq: 1840,
        endFreq: 960,
        startTime: 0.02,
        duration: 0.08,
        gain: 0.09,
        attack: 0.002,
        reverb: 0.35,
      });
    }
  }

  startRadioCommBed() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer || this.isMuted) return () => {};

    const now = ctx.currentTime;
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.noiseBuffer;
    noiseSrc.loop = true;

    // Bandpass radio filter (380Hz - 2400Hz style tactical comms)
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, now);
    bp.Q.setValueAtTime(1.8, now);

    // Subtle carrier hum
    const hum = ctx.createOscillator();
    hum.type = 'sine';
    hum.frequency.setValueAtTime(118, now);

    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(0.0001, now);
    bedGain.gain.linearRampToValueAtTime(0.042, now + 0.08);

    const humGain = ctx.createGain();
    humGain.gain.setValueAtTime(0.025, now);

    noiseSrc.connect(bp);
    bp.connect(bedGain);
    hum.connect(humGain);
    humGain.connect(bedGain);

    this.connectOut(bedGain, 0.45);
    noiseSrc.start(now);
    hum.start(now);

    let stopped = false;
    return () => {
      if (stopped) return;
      stopped = true;
      try {
        const t = ctx.currentTime;
        bedGain.gain.cancelScheduledValues(t);
        bedGain.gain.setTargetAtTime(0.0001, t, 0.04);
        noiseSrc.stop(t + 0.15);
        hum.stop(t + 0.15);
      } catch {
        // already stopped
      }
    };
  }

  playQuote(hero, onEnd) {
    this.stopQuoteSpeech();
    if (this.isMuted) {
      if (onEnd) onEnd();
      return;
    }

    const mp3Path = hero.customAudioUrl || `/audio/${hero.id}.mp3`;
    let fellBack = false;
    const fallback = () => {
      if (fellBack) return;
      fellBack = true;
      this.activeQuoteAudio = null;
      this.speakRadioComm(hero, onEnd);
    };

    try {
      const audio = new Audio(mp3Path);
      audio.volume = 0.95;
      audio.muted = this.isMuted;
      this.activeQuoteAudio = audio;
      audio.onended = () => {
        this.activeQuoteAudio = null;
        onEnd?.();
      };
      audio.onerror = fallback;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(fallback);
      }
      return;
    } catch {
      fallback();
    }
  }

  /**
   * Plays the hero's real MP3 dialogue clip during the climax of SignatureAnimation
   * (no SpeechSynthesis fallback during VFX).
   */
  playSignatureDialogue(hero) {
    if (this.isMuted) return;
    const mp3Path = hero.customAudioUrl || `/audio/${hero.id}.mp3`;
    try {
      const audio = new Audio(mp3Path);
      audio.volume = 0.85;
      audio.muted = this.isMuted;
      this.activeAudioEl = audio;
      audio.onended = () => {
        if (this.activeAudioEl === audio) this.activeAudioEl = null;
      };
      audio.play().catch(() => {});
    } catch {
      // ignore if missing
    }
  }

  speakRadioComm(hero, onEnd) {
    this.playCommsChirp(false);
    const stopBed = this.startRadioCommBed();
    this.quoteBedStop = stopBed;

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.schedule(() => {
        stopBed();
        this.quoteBedStop = null;
        this.playCommsChirp(true);
        onEnd?.();
      }, 1600);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(hero.quote);
    utterance.pitch = hero.speechConfig?.pitch ?? 1.0;
    utterance.rate = hero.speechConfig?.rate ?? 0.95;
    utterance.volume = 0.95;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const english = voices.find((v) => v.lang.startsWith('en'));
      if (english) utterance.voice = english;
    }

    const finish = () => {
      stopBed();
      this.quoteBedStop = null;
      this.playCommsChirp(true);
      onEnd?.();
    };

    utterance.onend = finish;
    utterance.onerror = finish;

    // Slight delay so opening Stark comms beep finishes cleanly before voice
    this.schedule(() => {
      window.speechSynthesis.speak(utterance);
    }, 130);
  }

  // --- 12 HERO SIGNATURE SOUND EFFECTS ---

  playHeroSignature(hero) {
    this.stopAllEffects();
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Optional drop-in custom signature SFX file support
    if (hero.customSignatureAudioUrl) {
      try {
        const audio = new Audio(hero.customSignatureAudioUrl);
        audio.muted = this.isMuted;
        audio.volume = 0.95;
        this.activeAudioEl = audio;
        audio.play().catch(() => this.synthesizeHero(hero.id));
        return;
      } catch {
        // fall through to procedural synthesizer
      }
    }

    this.synthesizeHero(hero.id);
  }

  synthesizeHero(heroId) {
    switch (heroId) {
      case 'black-panther':
        return this.fxBlackPanther();
      case 'iron-man':
        return this.fxIronMan();
      case 'thor':
        return this.fxThor();
      case 'doctor-strange':
        return this.fxDoctorStrange();
      case 'captain-america':
        return this.fxCaptainAmerica();
      case 'spider-man':
        return this.fxSpiderMan();
      case 'scarlet-witch':
        return this.fxScarletWitch();
      case 'hulk':
        return this.fxHulk();
      case 'black-widow':
        return this.fxBlackWidow();
      case 'ant-man':
        return this.fxAntMan();
      case 'captain-marvel':
        return this.fxCaptainMarvel();
      case 'star-lord':
        return this.fxStarLord();
      default:
        return this.fxIronMan();
    }
  }

  // 1. Black Panther: Wakandan tribal drums + Vibranium kinetic charge + purple shockwave drop
  fxBlackPanther() {
    const drumHits = [0, 0.24, 0.48, 0.7, 0.92];
    drumHits.forEach((t, i) => {
      const base = i % 2 === 0 ? 115 : 155;
      this.playTone({
        type: 'sine',
        freq: base * 1.8,
        endFreq: base * 0.55,
        startTime: t,
        duration: 0.22,
        gain: 0.34,
        attack: 0.004,
        reverb: 0.4,
      });
      this.playNoise({
        startTime: t,
        duration: 0.06,
        gain: 0.16,
        filterType: 'bandpass',
        freq: 900,
        q: 1.8,
        reverb: 0.2,
      });
    });

    // Vibranium resonance buildup
    this.playTone({
      type: 'sawtooth',
      freq: 140,
      endFreq: 560,
      startTime: 0.55,
      duration: 0.72,
      gain: 0.14,
      attack: 0.15,
      filterFreq: 1400,
      reverb: 0.55,
    });

    // Massive kinetic shockwave explosion at 1.3s
    this.playTone({
      type: 'sine',
      freq: 180,
      endFreq: 28,
      startTime: 1.28,
      duration: 1.15,
      gain: 0.55,
      attack: 0.005,
      reverb: 0.65,
    });
    this.playTone({
      type: 'triangle',
      freq: 330,
      endFreq: 110,
      startTime: 1.28,
      duration: 0.9,
      gain: 0.22,
      attack: 0.008,
      reverb: 0.6,
    });
    this.playNoise({
      startTime: 1.28,
      duration: 0.85,
      gain: 0.34,
      filterType: 'lowpass',
      freq: 2800,
      endFreq: 180,
      q: 1.1,
      reverb: 0.55,
    });
  }

  // 2. Iron Man: Servo lock + Jarvis target chirps + Arc Reactor whine + Repulsor blast
  fxIronMan() {
    // Mechanical servo lock
    this.playNoise({
      startTime: 0.05,
      duration: 0.18,
      gain: 0.14,
      filterType: 'bandpass',
      freq: 600,
      endFreq: 1600,
      q: 4,
      reverb: 0.2,
    });
    // HUD target lock chirps
    [0.2, 0.34, 0.48].forEach((t, idx) => {
      this.playTone({
        type: 'sine',
        freq: 1320 + idx * 240,
        endFreq: 1580 + idx * 260,
        startTime: t,
        duration: 0.075,
        gain: 0.13,
        attack: 0.002,
        reverb: 0.2,
      });
    });

    // Iconic Repulsor capacitor whine rising
    this.playTone({
      type: 'sawtooth',
      freq: 190,
      endFreq: 2600,
      startTime: 0.52,
      duration: 0.78,
      gain: 0.16,
      attack: 0.08,
      filterFreq: 3800,
      reverb: 0.4,
    });
    this.playTone({
      type: 'sine',
      freq: 380,
      endFreq: 3200,
      startTime: 0.52,
      duration: 0.78,
      gain: 0.18,
      attack: 0.08,
      reverb: 0.45,
    });

    // Repulsor blast discharge at 1.3s
    this.playTone({
      type: 'sawtooth',
      freq: 1400,
      endFreq: 68,
      startTime: 1.3,
      duration: 0.75,
      gain: 0.38,
      attack: 0.003,
      filterFreq: 3200,
      reverb: 0.55,
    });
    this.playTone({
      type: 'sine',
      freq: 150,
      endFreq: 36,
      startTime: 1.3,
      duration: 0.85,
      gain: 0.45,
      attack: 0.003,
      reverb: 0.5,
    });
    this.playNoise({
      startTime: 1.3,
      duration: 0.7,
      gain: 0.36,
      filterType: 'bandpass',
      freq: 2600,
      endFreq: 260,
      q: 0.9,
      reverb: 0.6,
    });
  }

  // 3. Thor: Gathering storm + electric lightning arcs + Bifrost chime + massive thunderclap
  fxThor() {
    // Low rolling storm rumble
    this.playNoise({
      startTime: 0,
      duration: 1.1,
      gain: 0.22,
      attack: 0.2,
      filterType: 'lowpass',
      freq: 280,
      endFreq: 480,
      q: 1.2,
      reverb: 0.6,
    });

    // Electric arcs crackling
    [0.35, 0.68, 0.96].forEach((t) => {
      this.playTone({
        type: 'sawtooth',
        freq: 2200,
        endFreq: 320,
        startTime: t,
        duration: 0.12,
        gain: 0.16,
        attack: 0.002,
        filterFreq: 4200,
        reverb: 0.35,
      });
      this.playNoise({
        startTime: t,
        duration: 0.14,
        gain: 0.2,
        filterType: 'highpass',
        freq: 2400,
        reverb: 0.4,
      });
    });

    // Bifrost harmonic shimmer
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone({
        type: 'triangle',
        freq: f,
        startTime: 0.95 + idx * 0.04,
        duration: 0.75,
        gain: 0.08,
        attack: 0.03,
        reverb: 0.6,
      });
    });

    // Booming Thunderclap at 1.25s
    this.playTone({
      type: 'sine',
      freq: 145,
      endFreq: 26,
      startTime: 1.25,
      duration: 1.25,
      gain: 0.58,
      attack: 0.004,
      reverb: 0.7,
    });
    this.playNoise({
      startTime: 1.25,
      duration: 1.2,
      gain: 0.44,
      attack: 0.003,
      filterType: 'lowpass',
      freq: 3600,
      endFreq: 110,
      q: 0.8,
      reverb: 0.75,
    });
  }

  // 4. Doctor Strange: Mystical chime partials + swirling Sling Ring portal whoosh
  fxDoctorStrange() {
    // Mystical bell/crystal partials
    const partials = [440, 660, 880, 1188, 1540, 2112];
    partials.forEach((f, i) => {
      this.playTone({
        type: 'sine',
        freq: f,
        endFreq: f * 1.015,
        startTime: i * 0.07,
        duration: 1.4,
        gain: 0.09 / (1 + i * 0.2),
        attack: 0.015,
        reverb: 0.7,
      });
    });

    // Spinning spark orbit whooshes
    [0.25, 0.58, 0.92].forEach((t, idx) => {
      this.playNoise({
        startTime: t,
        duration: 0.42,
        gain: 0.16,
        attack: 0.08,
        filterType: 'bandpass',
        freq: 700 + idx * 350,
        endFreq: 2600 + idx * 400,
        q: 3.5,
        reverb: 0.6,
      });
    });

    // Portal snap open at 1.25s
    this.playTone({
      type: 'triangle',
      freq: 220,
      endFreq: 880,
      startTime: 1.2,
      duration: 0.45,
      gain: 0.2,
      attack: 0.02,
      reverb: 0.65,
    });
    this.playTone({
      type: 'sine',
      freq: 130,
      endFreq: 48,
      startTime: 1.26,
      duration: 0.85,
      gain: 0.34,
      attack: 0.01,
      reverb: 0.6,
    });
    this.playNoise({
      startTime: 1.24,
      duration: 0.8,
      gain: 0.24,
      filterType: 'bandpass',
      freq: 1800,
      endFreq: 420,
      q: 1.4,
      reverb: 0.7,
    });
  }

  // 5. Captain America: Air whip + iconic Vibranium metallic CLANG + ricochets
  fxCaptainAmerica() {
    // High-speed shield throw whoosh
    this.playNoise({
      startTime: 0.08,
      duration: 0.35,
      gain: 0.2,
      attack: 0.05,
      filterType: 'bandpass',
      freq: 450,
      endFreq: 2200,
      q: 2.2,
      reverb: 0.35,
    });

    // Helper for resonant Vibranium metallic clang
    const clang = (startTime, pitchScale = 1, volume = 1) => {
      const modes = [680, 1045, 1620, 2390, 3180];
      modes.forEach((f, idx) => {
        this.playTone({
          type: idx < 2 ? 'triangle' : 'sine',
          freq: f * pitchScale,
          endFreq: f * pitchScale * 0.985,
          startTime,
          duration: 0.75 - idx * 0.08,
          gain: (0.18 / (idx + 1)) * volume,
          attack: 0.001,
          reverb: 0.55,
        });
      });
      this.playTone({
        type: 'sine',
        freq: 210 * pitchScale,
        endFreq: 85,
        startTime,
        duration: 0.25,
        gain: 0.26 * volume,
        attack: 0.002,
        reverb: 0.3,
      });
    };

    // Triple ricochet sequence
    clang(0.45, 1.0, 0.9);
    clang(0.85, 1.18, 0.75);
    clang(1.28, 0.92, 1.15);

    // Heroic sub-swell finish
    [130.81, 196.0, 261.63].forEach((f) => {
      this.playTone({
        type: 'sawtooth',
        freq: f,
        startTime: 1.32,
        duration: 0.9,
        gain: 0.075,
        attack: 0.1,
        filterFreq: 900,
        reverb: 0.55,
      });
    });
  }

  // 6. Spider-Man: Dual THWIP! web shots + eerie Spider-Sense harmonic ripple
  fxSpiderMan() {
    const thwip = (t, pitch = 1) => {
      this.playNoise({
        startTime: t,
        duration: 0.14,
        gain: 0.32,
        attack: 0.002,
        filterType: 'bandpass',
        freq: 2800 * pitch,
        endFreq: 680 * pitch,
        q: 2.8,
        reverb: 0.25,
      });
      this.playTone({
        type: 'triangle',
        freq: 1450 * pitch,
        endFreq: 210 * pitch,
        startTime: t,
        duration: 0.13,
        gain: 0.24,
        attack: 0.001,
        reverb: 0.2,
      });
    };

    thwip(0.18, 1.0);
    thwip(0.52, 1.12);
    thwip(0.88, 0.94);

    // Spider-Sense tingle wave
    [1.15, 1.32, 1.5].forEach((t, i) => {
      this.playTone({
        type: 'sine',
        freq: 1680 + i * 220,
        endFreq: 1180 + i * 150,
        startTime: t,
        duration: 0.42,
        gain: 0.11,
        attack: 0.03,
        reverb: 0.65,
      });
    });
    this.playTone({
      type: 'sine',
      freq: 140,
      endFreq: 45,
      startTime: 1.2,
      duration: 0.6,
      gain: 0.26,
      attack: 0.01,
      reverb: 0.45,
    });
  }

  // 7. Scarlet Witch: Ominous Chaos Magic hum + reality-warp dissonant shimmer + hex pulse
  fxScarletWitch() {
    // Deep ominous Chaos sub-drone
    this.playTone({
      type: 'sawtooth',
      freq: 73.4,
      endFreq: 65.4,
      startTime: 0.05,
      duration: 1.6,
      gain: 0.18,
      attack: 0.25,
      filterFreq: 420,
      reverb: 0.6,
    });

    // Dissonant reality-warping sweeps
    [311.13, 329.63, 466.16, 622.25].forEach((f, idx) => {
      this.playTone({
        type: 'sine',
        freq: f * 0.92,
        endFreq: f * 1.06,
        startTime: 0.2 + idx * 0.1,
        duration: 1.2,
        gain: 0.09,
        attack: 0.18,
        reverb: 0.7,
      });
    });

    // Glitchy hex stutters
    [0.75, 0.88, 1.02].forEach((t) => {
      this.playNoise({
        startTime: t,
        duration: 0.07,
        gain: 0.18,
        filterType: 'bandpass',
        freq: 1950,
        q: 5,
        reverb: 0.4,
      });
    });

    // Reality hex implosion boom at 1.28s
    this.playTone({
      type: 'sine',
      freq: 165,
      endFreq: 30,
      startTime: 1.28,
      duration: 1.0,
      gain: 0.48,
      attack: 0.008,
      reverb: 0.65,
    });
    this.playNoise({
      startTime: 1.28,
      duration: 0.75,
      gain: 0.26,
      filterType: 'bandpass',
      freq: 1400,
      endFreq: 220,
      q: 1.2,
      reverb: 0.65,
    });
  }

  // 8. Hulk: Deep monstrous gamma rumble + earth-shattering seismic SMASH
  fxHulk() {
    // Guttural growl / gamma charge
    this.playTone({
      type: 'sawtooth',
      freq: 82,
      endFreq: 54,
      startTime: 0.08,
      duration: 0.95,
      gain: 0.25,
      attack: 0.12,
      filterFreq: 260,
      reverb: 0.45,
    });
    this.playTone({
      type: 'sawtooth',
      freq: 86,
      endFreq: 57,
      startTime: 0.1,
      duration: 0.95,
      gain: 0.22,
      attack: 0.12,
      filterFreq: 320,
      reverb: 0.45,
    });

    // Seismic SMASH impact at 1.15s
    this.playTone({
      type: 'sine',
      freq: 160,
      endFreq: 24,
      startTime: 1.15,
      duration: 1.3,
      gain: 0.65,
      attack: 0.002,
      reverb: 0.7,
    });
    this.playTone({
      type: 'triangle',
      freq: 240,
      endFreq: 42,
      startTime: 1.15,
      duration: 0.7,
      gain: 0.36,
      attack: 0.002,
      reverb: 0.55,
    });
    // Concrete shatter / debris crackle
    this.playNoise({
      startTime: 1.15,
      duration: 1.1,
      gain: 0.46,
      attack: 0.002,
      filterType: 'lowpass',
      freq: 3800,
      endFreq: 140,
      q: 0.9,
      reverb: 0.65,
    });
  }

  // 9. Black Widow: Tactical lock + rapid Widow's Bite high-voltage electric zaps
  fxBlackWidow() {
    this.playTone({
      type: 'triangle',
      freq: 1200,
      endFreq: 620,
      startTime: 0.1,
      duration: 0.09,
      gain: 0.14,
      reverb: 0.2,
    });

    // Rapid Widow's Bite electrostatic discharges
    [0.32, 0.52, 0.72, 1.15].forEach((t, idx) => {
      const dur = idx === 3 ? 0.55 : 0.14;
      this.playTone({
        type: 'sawtooth',
        freq: 1850 + idx * 140,
        endFreq: 340,
        startTime: t,
        duration: dur,
        gain: idx === 3 ? 0.28 : 0.18,
        attack: 0.002,
        filterFreq: 4200,
        reverb: 0.35,
      });
      this.playNoise({
        startTime: t,
        duration: dur,
        gain: idx === 3 ? 0.28 : 0.18,
        filterType: 'highpass',
        freq: 2800,
        reverb: 0.35,
      });
    });

    // Kinetic strike thud
    this.playTone({
      type: 'sine',
      freq: 170,
      endFreq: 42,
      startTime: 1.15,
      duration: 0.45,
      gain: 0.38,
      attack: 0.003,
      reverb: 0.4,
    });
  }

  // 10. Ant-Man: Pym shrink high-to-low zip + Quantum shimmer + Giant-Man expansion boom
  fxAntMan() {
    // Shrink zip!
    this.playTone({
      type: 'sine',
      freq: 2800,
      endFreq: 140,
      startTime: 0.18,
      duration: 0.38,
      gain: 0.22,
      attack: 0.01,
      reverb: 0.35,
    });
    this.playNoise({
      startTime: 0.2,
      duration: 0.3,
      gain: 0.14,
      filterType: 'bandpass',
      freq: 3200,
      endFreq: 450,
      q: 3,
      reverb: 0.3,
    });

    // Quantum realm shimmer
    this.playTone({
      type: 'triangle',
      freq: 740,
      endFreq: 1480,
      startTime: 0.65,
      duration: 0.45,
      gain: 0.1,
      attack: 0.05,
      reverb: 0.6,
    });

    // Giant-Man expansion sweep & colossal stomp at 1.25s
    this.playTone({
      type: 'sawtooth',
      freq: 95,
      endFreq: 480,
      startTime: 1.0,
      duration: 0.3,
      gain: 0.16,
      filterFreq: 1200,
      reverb: 0.4,
    });
    this.playTone({
      type: 'sine',
      freq: 140,
      endFreq: 26,
      startTime: 1.28,
      duration: 1.0,
      gain: 0.56,
      attack: 0.004,
      reverb: 0.6,
    });
    this.playNoise({
      startTime: 1.28,
      duration: 0.65,
      gain: 0.3,
      filterType: 'lowpass',
      freq: 1400,
      endFreq: 120,
      reverb: 0.55,
    });
  }

  // 11. Captain Marvel: Cosmic photon turbine charge + radiant Binary star burst
  fxCaptainMarvel() {
    // Cosmic photon charge up
    this.playTone({
      type: 'sawtooth',
      freq: 180,
      endFreq: 1440,
      startTime: 0.1,
      duration: 1.05,
      gain: 0.14,
      attack: 0.15,
      filterFreq: 3200,
      reverb: 0.55,
    });
    this.playTone({
      type: 'sine',
      freq: 360,
      endFreq: 2160,
      startTime: 0.1,
      duration: 1.05,
      gain: 0.16,
      attack: 0.15,
      reverb: 0.6,
    });

    // Binary Supernova Burst at 1.2s
    const chord = [261.63, 392.0, 523.25, 659.25, 1046.5];
    chord.forEach((f, idx) => {
      this.playTone({
        type: idx === 0 ? 'sawtooth' : 'triangle',
        freq: f,
        startTime: 1.2,
        duration: 1.1,
        gain: 0.095,
        attack: 0.02,
        filterFreq: 2800,
        reverb: 0.7,
      });
    });
    this.playTone({
      type: 'sine',
      freq: 180,
      endFreq: 34,
      startTime: 1.2,
      duration: 0.9,
      gain: 0.45,
      attack: 0.005,
      reverb: 0.6,
    });
    this.playNoise({
      startTime: 1.2,
      duration: 0.9,
      gain: 0.3,
      filterType: 'bandpass',
      freq: 2400,
      endFreq: 400,
      q: 0.9,
      reverb: 0.65,
    });
  }

  // 12. Star-Lord: Walkman cassette click + retro 80s synth arp + Quad Blaster PEW-PEW
  fxStarLord() {
    // Walkman mechanical cassette play click
    this.playNoise({
      startTime: 0.08,
      duration: 0.04,
      gain: 0.24,
      filterType: 'bandpass',
      freq: 1400,
      q: 3,
      reverb: 0.15,
    });
    this.playTone({
      type: 'square',
      freq: 180,
      endFreq: 90,
      startTime: 0.08,
      duration: 0.05,
      gain: 0.14,
      reverb: 0.1,
    });

    // 80s Synthwave arpeggio flourish
    const arp = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
    arp.forEach((f, idx) => {
      this.playTone({
        type: 'sawtooth',
        freq: f,
        startTime: 0.25 + idx * 0.11,
        duration: 0.38,
        gain: 0.1,
        attack: 0.01,
        filterFreq: 2400,
        reverb: 0.5,
      });
    });

    // Dual Quad Blaster PEW-PEW shots
    [1.05, 1.26, 1.48].forEach((t, idx) => {
      this.playTone({
        type: 'sawtooth',
        freq: 1900 + idx * 120,
        endFreq: 160,
        startTime: t,
        duration: 0.22,
        gain: 0.26,
        attack: 0.002,
        filterFreq: 3600,
        reverb: 0.45,
      });
      this.playTone({
        type: 'sine',
        freq: 120,
        endFreq: 40,
        startTime: t,
        duration: 0.22,
        gain: 0.22,
        attack: 0.003,
        reverb: 0.35,
      });
    });
  }
}

export const soundEngine = new SoundEngine();
