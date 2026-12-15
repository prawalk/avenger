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
    this.activeQuoteAudio = null;
    this.quoteSourceNode = null;
    this.quoteAnalyser = null;

    // Avengers Ambient Soundtrack state
    this.isAmbientOn = false;
    this.ambientListeners = new Set();
    this.ambientGain = null;
    this.ambientNodes = [];
    this.isDucked = false;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  subscribeAmbient(fn) {
    this.ambientListeners.add(fn);
    return () => this.ambientListeners.delete(fn);
  }

  notifyAmbient() {
    this.ambientListeners.forEach((fn) => fn(this.isAmbientOn));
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
    this.duckAmbient(false);
  }

  // --- AVENGERS AMBIENT SOUNDTRACK (With Auto-Ducking) ---

  toggleAmbient() {
    if (this.isAmbientOn) {
      this.stopAmbient();
    } else {
      this.startAmbient();
    }
    return this.isAmbientOn;
  }

  startAmbient() {
    const ctx = this.ensureContext();
    if (!ctx || this.isAmbientOn) return;

    const now = ctx.currentTime;
    const gainNode = ctx.createGain();
    const target = this.isDucked ? 0.025 : 0.13;
    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.linearRampToValueAtTime(target, now + 1.2);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    filter.Q.setValueAtTime(1.4, now);

    // Slow LFO sweeping filter cutoff for cinematic sci-fi pulse
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.09, now);
    lfoGain.gain.setValueAtTime(240, now);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    // Dark heroic D-minor / fifths ambient synth voices
    const freqs = [
      { f: 73.42, type: 'sawtooth', vol: 0.28 }, // D2 sub drone
      { f: 110.0, type: 'triangle', vol: 0.22 }, // A2 fifth
      { f: 146.83, type: 'sine', vol: 0.24 },    // D3 root
      { f: 174.61, type: 'sine', vol: 0.14 },    // F3 minor color
      { f: 220.0, type: 'triangle', vol: 0.12 }, // A3 shimmer
    ];

    const nodes = [lfo, lfoGain, filter, gainNode];
    freqs.forEach(({ f, type, vol }) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, now);
      voiceGain.gain.setValueAtTime(vol, now);
      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start(now);
      nodes.push(osc, voiceGain);
    });

    filter.connect(gainNode);
    this.connectOut(gainNode, 0.55);
    lfo.start(now);

    this.ambientGain = gainNode;
    this.ambientNodes = nodes;
    this.isAmbientOn = true;
    this.notifyAmbient();
  }

  stopAmbient() {
    this.isAmbientOn = false;
    const ctx = this.ctx;
    const nodes = this.ambientNodes;
    const gainNode = this.ambientGain;
    this.ambientNodes = [];
    this.ambientGain = null;

    if (ctx && gainNode) {
      const now = ctx.currentTime;
      try {
        gainNode.gain.cancelScheduledValues(now);
        gainNode.gain.setTargetAtTime(0.0001, now, 0.12);
      } catch {
        // ignore
      }
      setTimeout(() => {
        nodes.forEach((n) => {
          try {
            if (typeof n.stop === 'function') n.stop();
            n.disconnect();
          } catch {
            // ignore
          }
        });
      }, 350);
    }
    this.notifyAmbient();
  }

  duckAmbient(ducked) {
    this.isDucked = ducked;
    if (!this.ambientGain || !this.ctx || !this.isAmbientOn) return;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.setTargetAtTime(ducked ? 0.022 : 0.13, now, 0.15);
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

  // --- REAL MOVIE DIALOGUE MP3 PLAYBACK + LIVE ANALYSER (No AI / SpeechSynthesis voice) ---

  stopQuoteSpeech() {
    if (this.quoteSourceNode) {
      try {
        this.quoteSourceNode.disconnect();
      } catch {
        // ignore
      }
      this.quoteSourceNode = null;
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
    this.duckAmbient(false);
  }

  getQuoteFrequencyData(targetArray) {
    if (!this.quoteAnalyser || !this.activeQuoteAudio || this.activeQuoteAudio.paused) {
      return false;
    }
    this.quoteAnalyser.getByteFrequencyData(targetArray);
    return true;
  }

  playQuote(hero, onEnd) {
    this.stopQuoteSpeech();
    if (this.isMuted) {
      if (onEnd) onEnd();
      return;
    }

    const ctx = this.ensureContext();
    const mp3Path = hero.customAudioUrl || `/audio/${hero.id}.mp3?v=3`;
    this.duckAmbient(true);

    try {
      const audio = new Audio(mp3Path);
      audio.crossOrigin = 'anonymous';
      audio.volume = 0.95;
      audio.muted = this.isMuted;
      this.activeQuoteAudio = audio;

      // Wire Web Audio API AnalyserNode for real-time frequency visualizer
      if (ctx) {
        try {
          if (!this.quoteAnalyser) {
            this.quoteAnalyser = ctx.createAnalyser();
            this.quoteAnalyser.fftSize = 64;
            this.quoteAnalyser.smoothingTimeConstant = 0.76;
          }
          const srcNode = ctx.createMediaElementSource(audio);
          srcNode.connect(this.quoteAnalyser);
          this.quoteAnalyser.connect(this.compressor);
          this.quoteSourceNode = srcNode;
        } catch {
          // Audio still plays cleanly even if MediaElementSource cannot attach
        }
      }

      const finish = () => {
        this.stopQuoteSpeech();
        onEnd?.();
      };

      audio.onended = finish;
      audio.onerror = finish;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(finish);
      }
    } catch {
      this.stopQuoteSpeech();
      onEnd?.();
    }
  }

  // --- 12 HERO SIGNATURE SOUND EFFECTS ---

  playHeroSignature(hero) {
    this.stopAllEffects();
    this.duckAmbient(true);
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
      case 'hawkeye':
        return this.fxHawkeye();
      case 'shang-chi':
        return this.fxShangChi();
      case 'loki':
        return this.fxLoki();
      case 'vision':
        return this.fxVision();
      case 'winter-soldier':
        return this.fxWinterSoldier();
      case 'sam-wilson':
        return this.fxSamWilson();
      case 'daredevil':
        return this.fxDaredevil();
      case 'moon-knight':
        return this.fxMoonKnight();
      case 'wolverine':
        return this.fxWolverine();
      case 'deadpool':
        return this.fxDeadpool();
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

  // 13. Hawkeye: Bowstring twang + 3 high-speed arrow whooshes + bullseye impact
  fxHawkeye() {
    [0.18, 0.52, 0.92].forEach((t, idx) => {
      this.playTone({
        type: 'triangle',
        freq: 360 + idx * 45,
        endFreq: 180,
        startTime: t,
        duration: 0.14,
        gain: 0.2,
        attack: 0.002,
        reverb: 0.25,
      });
      this.playNoise({
        startTime: t + 0.02,
        duration: 0.16,
        gain: 0.22,
        filterType: 'bandpass',
        freq: 3200,
        endFreq: 1100,
        q: 2.5,
        reverb: 0.3,
      });
      this.playTone({
        type: 'sine',
        freq: 160,
        endFreq: 55,
        startTime: t + 0.14,
        duration: 0.12,
        gain: 0.28,
        attack: 0.002,
        reverb: 0.25,
      });
    });
  }

  // 14. Shang-Chi: Resonant bronze rings + kinetic Ta Lo gong slam
  fxShangChi() {
    [520, 780, 1040, 1360, 1720].forEach((f, i) => {
      this.playTone({
        type: 'sine',
        freq: f,
        endFreq: f * 1.02,
        startTime: i * 0.11,
        duration: 0.85,
        gain: 0.11,
        attack: 0.01,
        reverb: 0.6,
      });
    });
    this.playTone({
      type: 'sine',
      freq: 170,
      endFreq: 34,
      startTime: 1.18,
      duration: 1.15,
      gain: 0.52,
      attack: 0.005,
      reverb: 0.7,
    });
    this.playNoise({
      startTime: 1.18,
      duration: 0.75,
      gain: 0.28,
      filterType: 'bandpass',
      freq: 1200,
      endFreq: 260,
      q: 1.2,
      reverb: 0.6,
    });
  }

  // 15. Loki: Emerald glass illusion shatter + TVA temporal chord
  fxLoki() {
    [0.2, 0.36, 0.54, 1.12].forEach((t, i) => {
      this.playNoise({
        startTime: t,
        duration: 0.16,
        gain: 0.2,
        filterType: 'highpass',
        freq: 3400 + i * 400,
        reverb: 0.55,
      });
      this.playTone({
        type: 'sine',
        freq: 1840 - i * 180,
        endFreq: 980,
        startTime: t,
        duration: 0.24,
        gain: 0.12,
        reverb: 0.6,
      });
    });
    [293.66, 440, 587.33, 880].forEach((f) => {
      this.playTone({
        type: 'triangle',
        freq: f,
        startTime: 1.15,
        duration: 1.0,
        gain: 0.09,
        attack: 0.05,
        reverb: 0.65,
      });
    });
  }

  // 16. Vision: Phase hum + Mind Stone solar laser beam
  fxVision() {
    this.playTone({
      type: 'sine',
      freq: 220,
      endFreq: 880,
      startTime: 0.1,
      duration: 0.9,
      gain: 0.15,
      attack: 0.1,
      reverb: 0.5,
    });
    this.playTone({
      type: 'sawtooth',
      freq: 1680,
      endFreq: 420,
      startTime: 1.12,
      duration: 0.95,
      gain: 0.25,
      attack: 0.01,
      filterFreq: 3400,
      reverb: 0.55,
    });
    this.playNoise({
      startTime: 1.12,
      duration: 0.85,
      gain: 0.22,
      filterType: 'bandpass',
      freq: 2400,
      endFreq: 600,
      q: 1.8,
      reverb: 0.5,
    });
  }

  // 17. Winter Soldier: Cybernetic arm servo lock + marksman rifle crack
  fxWinterSoldier() {
    [0.15, 0.42].forEach((t) => {
      this.playNoise({
        startTime: t,
        duration: 0.12,
        gain: 0.18,
        filterType: 'bandpass',
        freq: 950,
        endFreq: 1900,
        q: 4,
        reverb: 0.2,
      });
      this.playTone({
        type: 'triangle',
        freq: 520,
        endFreq: 190,
        startTime: t + 0.06,
        duration: 0.14,
        gain: 0.2,
        reverb: 0.3,
      });
    });
    this.playTone({
      type: 'sine',
      freq: 200,
      endFreq: 36,
      startTime: 1.15,
      duration: 0.55,
      gain: 0.48,
      attack: 0.002,
      reverb: 0.45,
    });
    this.playNoise({
      startTime: 1.15,
      duration: 0.35,
      gain: 0.38,
      filterType: 'highpass',
      freq: 1400,
      reverb: 0.45,
    });
  }

  // 18. Captain America (Sam Wilson): Supersonic wing flyby + Redwing chirp
  fxSamWilson() {
    this.playNoise({
      startTime: 0.1,
      duration: 0.9,
      gain: 0.28,
      attack: 0.18,
      filterType: 'bandpass',
      freq: 380,
      endFreq: 2800,
      q: 1.4,
      reverb: 0.5,
    });
    [0.7, 0.85].forEach((t) => {
      this.playTone({
        type: 'sine',
        freq: 1560,
        endFreq: 2080,
        startTime: t,
        duration: 0.08,
        gain: 0.12,
        reverb: 0.2,
      });
    });
    this.playTone({
      type: 'triangle',
      freq: 760,
      endFreq: 740,
      startTime: 1.18,
      duration: 0.65,
      gain: 0.22,
      attack: 0.001,
      reverb: 0.5,
    });
  }

  // 19. Daredevil: Heartbeat sub-pulse + echoing red sonar pings
  fxDaredevil() {
    [0.1, 0.32, 0.72, 0.94].forEach((t, i) => {
      this.playTone({
        type: 'sine',
        freq: i % 2 === 0 ? 95 : 75,
        endFreq: 32,
        startTime: t,
        duration: 0.16,
        gain: 0.36,
        attack: 0.004,
        reverb: 0.35,
      });
    });
    [0.45, 0.95, 1.35].forEach((t, i) => {
      this.playTone({
        type: 'sine',
        freq: 1320 - i * 110,
        startTime: t,
        duration: 0.48,
        gain: 0.14,
        attack: 0.005,
        reverb: 0.72,
      });
    });
  }

  // 20. Moon Knight: Lunar wind + crescent blade slashes + Khonshu thunder
  fxMoonKnight() {
    this.playNoise({
      startTime: 0.05,
      duration: 0.9,
      gain: 0.16,
      attack: 0.2,
      filterType: 'bandpass',
      freq: 650,
      endFreq: 1450,
      q: 2.2,
      reverb: 0.6,
    });
    [0.65, 0.92, 1.18].forEach((t) => {
      this.playNoise({
        startTime: t,
        duration: 0.16,
        gain: 0.25,
        filterType: 'highpass',
        freq: 3600,
        reverb: 0.45,
      });
      this.playTone({
        type: 'triangle',
        freq: 2100,
        endFreq: 750,
        startTime: t,
        duration: 0.16,
        gain: 0.15,
        reverb: 0.5,
      });
    });
    this.playTone({
      type: 'sine',
      freq: 140,
      endFreq: 28,
      startTime: 1.2,
      duration: 1.0,
      gain: 0.48,
      attack: 0.005,
      reverb: 0.65,
    });
  }

  // 21. Wolverine: Iconic triple metallic SNIKT! + Adamantium slash sparks
  fxWolverine() {
    const snikt = (t, pitch) => {
      this.playNoise({
        startTime: t,
        duration: 0.14,
        gain: 0.28,
        filterType: 'bandpass',
        freq: 4200 * pitch,
        endFreq: 2100,
        q: 3.5,
        reverb: 0.4,
      });
      [2200, 3150, 4400].forEach((f, idx) => {
        this.playTone({
          type: 'triangle',
          freq: f * pitch,
          endFreq: f * pitch * 0.96,
          startTime: t,
          duration: 0.34 - idx * 0.06,
          gain: 0.13 / (idx + 1),
          attack: 0.001,
          reverb: 0.45,
        });
      });
    };
    snikt(0.25, 1.0);
    snikt(0.45, 1.08);
    snikt(1.12, 0.94);
    this.playTone({
      type: 'sine',
      freq: 160,
      endFreq: 38,
      startTime: 1.15,
      duration: 0.5,
      gain: 0.4,
      attack: 0.003,
      reverb: 0.4,
    });
  }

  // 22. Deadpool: Playful glitch chirp + katana slice + Desert Eagle blasts
  fxDeadpool() {
    this.playTone({
      type: 'square',
      freq: 420,
      endFreq: 980,
      startTime: 0.1,
      duration: 0.15,
      gain: 0.12,
      reverb: 0.25,
    });
    this.playNoise({
      startTime: 0.48,
      duration: 0.14,
      gain: 0.25,
      filterType: 'highpass',
      freq: 3800,
      reverb: 0.35,
    });
    [0.95, 1.22].forEach((t) => {
      this.playTone({
        type: 'sine',
        freq: 210,
        endFreq: 34,
        startTime: t,
        duration: 0.32,
        gain: 0.48,
        attack: 0.002,
        reverb: 0.45,
      });
      this.playNoise({
        startTime: t,
        duration: 0.28,
        gain: 0.42,
        filterType: 'lowpass',
        freq: 3400,
        endFreq: 220,
        reverb: 0.45,
      });
    });
  }

  // --- LIVE BATTLEFIELD ARENA COMBAT SFX ---

  playCombatAttack(heroId) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (['iron-man', 'captain-marvel', 'vision', 'star-lord'].includes(heroId)) {
      // Laser / Repulsor / Photon bolt
      this.playTone({
        type: 'sawtooth',
        freq: 1450,
        endFreq: 280,
        duration: 0.16,
        gain: 0.14,
        attack: 0.002,
        filterFreq: 3200,
        reverb: 0.3,
      });
    } else if (['thor', 'loki', 'doctor-strange', 'scarlet-witch', 'moon-knight'].includes(heroId)) {
      // Lightning snap / mystic chime bolt
      this.playTone({
        type: 'triangle',
        freq: 980,
        endFreq: 420,
        duration: 0.18,
        gain: 0.13,
        attack: 0.003,
        reverb: 0.45,
      });
      this.playNoise({
        duration: 0.1,
        gain: 0.12,
        filterType: 'highpass',
        freq: 2600,
        reverb: 0.3,
      });
    } else if (['captain-america', 'sam-wilson', 'wolverine', 'deadpool', 'black-panther'].includes(heroId)) {
      // Metallic shield clang / Vibranium / Adamantium slash
      this.playTone({
        type: 'triangle',
        freq: 1620,
        endFreq: 860,
        duration: 0.16,
        gain: 0.12,
        attack: 0.001,
        reverb: 0.35,
      });
      this.playNoise({
        duration: 0.08,
        gain: 0.14,
        filterType: 'bandpass',
        freq: 3400,
        q: 2.5,
        reverb: 0.25,
      });
    } else {
      // Kinetic smash / precision shot
      this.playTone({
        type: 'sine',
        freq: 260,
        endFreq: 68,
        duration: 0.18,
        gain: 0.22,
        attack: 0.002,
        reverb: 0.3,
      });
    }
  }

  playCombatHit(isCrit = false) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.playTone({
      type: 'sine',
      freq: isCrit ? 190 : 140,
      endFreq: isCrit ? 32 : 48,
      duration: isCrit ? 0.32 : 0.18,
      gain: isCrit ? 0.32 : 0.18,
      attack: 0.002,
      reverb: 0.4,
    });
    if (isCrit) {
      this.playNoise({
        duration: 0.18,
        gain: 0.18,
        filterType: 'bandpass',
        freq: 1800,
        endFreq: 420,
        q: 1.5,
        reverb: 0.4,
      });
    }
  }

  playBossAttack(bossId) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const base =
      bossId === 'ultron' ? 880 : bossId === 'hela' ? 520 : bossId === 'doctor-doom' ? 420 : 190;
    this.playTone({
      type: 'sawtooth',
      freq: base,
      endFreq: 54,
      duration: 0.45,
      gain: 0.26,
      attack: 0.01,
      filterFreq: 1800,
      reverb: 0.5,
    });
    this.playNoise({
      duration: 0.35,
      gain: 0.24,
      filterType: 'lowpass',
      freq: 2200,
      endFreq: 180,
      reverb: 0.5,
    });
  }

  playTeamUltimate() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Bullet-time charge dip -> massive combined convergence blast
    this.playTone({
      type: 'sine',
      freq: 140,
      endFreq: 960,
      duration: 0.34,
      gain: 0.22,
      attack: 0.02,
      reverb: 0.5,
    });
    [261.63, 392.0, 523.25, 783.99].forEach((f) => {
      this.playTone({
        type: 'sawtooth',
        freq: f,
        startTime: 0.32,
        duration: 0.95,
        gain: 0.1,
        attack: 0.02,
        filterFreq: 2800,
        reverb: 0.65,
      });
    });
    this.playTone({
      type: 'sine',
      freq: 175,
      endFreq: 26,
      startTime: 0.32,
      duration: 1.1,
      gain: 0.56,
      attack: 0.004,
      reverb: 0.7,
    });
    this.playNoise({
      startTime: 0.32,
      duration: 0.95,
      gain: 0.34,
      filterType: 'bandpass',
      freq: 2400,
      endFreq: 180,
      q: 0.9,
      reverb: 0.65,
    });
  }

  playBattleOutcome(victory) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (victory) {
      [293.66, 440.0, 587.33, 880.0].forEach((f, idx) => {
        this.playTone({
          type: 'triangle',
          freq: f,
          startTime: idx * 0.08,
          duration: 0.9,
          gain: 0.12,
          attack: 0.02,
          reverb: 0.6,
        });
      });
    } else {
      [220.0, 174.61, 130.81].forEach((f, idx) => {
        this.playTone({
          type: 'sawtooth',
          freq: f,
          endFreq: f * 0.85,
          startTime: idx * 0.12,
          duration: 0.75,
          gain: 0.1,
          filterFreq: 750,
          reverb: 0.55,
        });
      });
    }
  }
}

export const soundEngine = new SoundEngine();
