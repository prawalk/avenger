import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SimulationShell } from '../SimulationShell';
import { createStudioComposer } from '../core/postProcessing';
import { createBrushedSteelTextures } from '../core/proceduralTextures';
import { createStudioRenderer, disposeSceneGraph } from '../core/rendererFactory';
import { simAudio } from '../core/simAudio';
import { soundEngine } from '../../utils/soundEngine';

const SYNTH_TRACKS = [
  { id: 0, title: 'MORAG GROOVE', bpm: 118, notes: [220, 261.63, 293.66, 329.63, 293.66, 261.63, 246.94, 196] },
  { id: 1, title: 'AWESOME PULSE', bpm: 128, notes: [196, 196, 293.66, 261.63, 246.94, 220, 246.94, 293.66] },
  { id: 2, title: 'MILANO DRIFT', bpm: 108, notes: [164.81, 220, 246.94, 293.66, 329.63, 293.66, 246.94, 220] },
];

export function StarLordSim() {
  const [playing, setPlaying] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const [ejected, setEjected] = useState(false);
  const [shuttleSpeed, setShuttleSpeed] = useState(0); // -1 REW, 0 normal, +1 FF

  const audioRef = useRef({
    ctx: null,
    analyser: null,
    bins: new Uint8Array(32),
    timer: null,
    step: 0,
  });
  const ctrlRef = useRef({ playing: false, ejected: false, shuttle: 0 });

  useEffect(() => {
    ctrlRef.current.playing = playing;
    ctrlRef.current.ejected = ejected;
    ctrlRef.current.shuttle = shuttleSpeed;
  }, [playing, ejected, shuttleSpeed]);

  const stopSynth = useCallback(() => {
    if (audioRef.current.timer) {
      clearInterval(audioRef.current.timer);
      audioRef.current.timer = null;
    }
  }, []);

  const startSynth = useCallback((idx, shuttle) => {
    stopSynth();
    if (soundEngine.isMuted || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const a = audioRef.current;
    if (!a.ctx) {
      a.ctx = new AudioCtx();
      a.analyser = a.ctx.createAnalyser();
      a.analyser.fftSize = 64;
      a.analyser.smoothingTimeConstant = 0.72;
      a.analyser.connect(a.ctx.destination);
      a.bins = new Uint8Array(a.analyser.frequencyBinCount);
    }
    if (a.ctx.state === 'suspended') a.ctx.resume().catch(() => {});

    const track = SYNTH_TRACKS[idx] || SYNTH_TRACKS[0];
    const mult = shuttle !== 0 ? 1.8 : 1.0;
    const stepMs = Math.round((60 / (track.bpm * mult) / 2) * 1000);

    const playStep = () => {
      if (!a.ctx || soundEngine.isMuted) return;
      const now = a.ctx.currentTime;
      const freq = track.notes[a.step % track.notes.length] * (shuttle !== 0 ? 1.25 : 1);
      a.step++;
      const osc = a.ctx.createOscillator();
      const filter = a.ctx.createBiquadFilter();
      const gain = a.ctx.createGain();
      osc.type = a.step % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1050, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.1, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(filter).connect(gain).connect(a.analyser);
      osc.start(now);
      osc.stop(now + 0.22);
    };

    playStep();
    a.timer = setInterval(playStep, stepMs);
  }, [stopSynth]);

  useEffect(() => {
    if (playing || shuttleSpeed !== 0) startSynth(trackIdx, shuttleSpeed);
    else stopSynth();
    return () => stopSynth();
  }, [playing, trackIdx, shuttleSpeed, startSynth, stopSynth]);

  useEffect(() => {
    const aRef = audioRef;
    return () => {
      const a = aRef.current;
      if (a.timer) clearInterval(a.timer);
      if (a.ctx) {
        a.ctx.close().catch(() => {});
        a.ctx = null;
      }
    };
  }, []);

  const setup = useCallback(({ canvas, width, height }) => {
    const studio = createStudioRenderer(canvas, width, height, {
      exposure: 1.15,
      background: 0x040407,
    });
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 80);
    camera.position.set(0.4, 0.5, 5.2);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.minDistance = 3.2;
    controls.maxDistance = 8.5;

    const composer = createStudioComposer(renderer, scene, camera, width, height, {
      bloomStrength: 0.48,
      bloomRadius: 0.36,
      bloomThreshold: 0.68,
    });

    const steelMaps = createBrushedSteelTextures(512, '#94a3b8');
    const keyLight = new THREE.DirectionalLight(0xfef3c7, 1.4);
    keyLight.position.set(4, 6, 5);
    const magentaRim = new THREE.DirectionalLight(0xd946ef, 0.9);
    magentaRim.position.set(-4, -3, 2);
    scene.add(keyLight, magentaRim);

    const deck = new THREE.Group();
    scene.add(deck);

    // Anodized Cobalt Housing + Brushed Aluminum Faceplate
    const cobaltBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 3.3, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.84, roughness: 0.28, bumpMap: steelMaps.bumpMap, bumpScale: 0.008 })
    );
    const aluminumStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 3.32, 0.74),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.92, roughness: 0.2, roughnessMap: steelMaps.roughnessMap })
    );
    aluminumStrip.position.x = 0.93;
    deck.add(cobaltBody, aluminumStrip);

    // Recessed Cassette Cavity & Dual Tape Reels whose spool radii visibly transfer tape
    const cavity = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 2.25, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x090b10, metalness: 0.4, roughness: 0.7 })
    );
    cavity.position.set(-0.26, 0.2, 0.32);
    deck.add(cavity);

    const cassetteBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.28, 1.95, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.3, roughness: 0.55 })
    );
    cassetteBody.position.set(-0.26, 0.2, 0.38);
    deck.add(cassetteBody);

    const spoolMat = new THREE.MeshStandardMaterial({ color: 0x291911, roughness: 0.85 });
    const hubMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.2, roughness: 0.4 });
    const makeReel = (y) => {
      const g = new THREE.Group();
      const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 28), spoolMat);
      spool.rotation.x = Math.PI * 0.5;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 6), hubMat);
      hub.rotation.x = Math.PI * 0.5;
      g.add(spool, hub);
      g.position.set(-0.26, y, 0.42);
      deck.add(g);
      return { g, spool };
    };
    const topReel = makeReel(0.68);
    const botReel = makeReel(-0.28);

    // Hinged Clear Acrylic Cassette Door
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-1.02, 0.2, 0.45);
    const doorGlass = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 2.26, 0.05),
      new THREE.MeshPhysicalMaterial({
        color: 0xe2e8f0,
        metalness: 0.08,
        roughness: 0.08,
        transmission: 0.72,
        transparent: true,
        opacity: 0.55,
        clearcoat: 1.0,
      })
    );
    doorGlass.position.set(0.76, 0, 0);
    doorPivot.add(doorGlass);
    deck.add(doorPivot);

    // Recessed Amber-Glowing 3D VU Equalizer Bars along bottom housing
    const vuBars = Array.from({ length: 8 }, (_, i) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.45, 0.08),
        new THREE.MeshBasicMaterial({ color: i > 5 ? 0xf43f5e : 0xf59e0b })
      );
      m.position.set(-0.82 + i * 0.16, -1.25, 0.38);
      deck.add(m);
      return m;
    });

    // Ambient Deep-Space Amber Starfield Streaks
    const STARS = 350;
    const stPos = new Float32Array(STARS * 3);
    for (let i = 0; i < STARS; i++) {
      stPos[i * 3] = (Math.random() - 0.5) * 14;
      stPos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      stPos[i * 3 + 2] = -2.5 - Math.random() * 8;
    }
    const stGeo = new THREE.BufferGeometry();
    stGeo.setAttribute('position', new THREE.BufferAttribute(stPos, 3));
    scene.add(new THREE.Points(stGeo, new THREE.PointsMaterial({ color: 0xfde047, size: 0.06, transparent: true, opacity: 0.65 })));

    let tapeProgress = 0.25;
    let doorAngle = 0;

    return {
      onFrame(dt) {
        controls.update();

        const targetDoor = ctrlRef.current.ejected ? -1.05 : 0;
        doorAngle += (targetDoor - doorAngle) * Math.min(1, dt * 8);
        doorPivot.rotation.y = doorAngle;

        const sh = ctrlRef.current.shuttle;
        const spin = sh !== 0 ? sh * 14 : ctrlRef.current.playing ? 3.8 : 0;
        topReel.g.rotation.z -= spin * dt;
        botReel.g.rotation.z -= spin * dt;

        if (spin !== 0) {
          tapeProgress = Math.max(0.05, Math.min(0.95, tapeProgress + spin * dt * 0.015));
        }
        topReel.spool.scale.set(0.65 + (1 - tapeProgress) * 0.55, 1, 0.65 + (1 - tapeProgress) * 0.55);
        botReel.spool.scale.set(0.65 + tapeProgress * 0.55, 1, 0.65 + tapeProgress * 0.55);

        // Live Web Audio AnalyserNode driving 3D VU equalizer bars
        const a = audioRef.current;
        if ((ctrlRef.current.playing || sh !== 0) && a.analyser && !soundEngine.isMuted) {
          a.analyser.getByteFrequencyData(a.bins);
          vuBars.forEach((b, i) => {
            const val = (a.bins[i + 1] || 0) / 255;
            b.scale.y = Math.max(0.15, 0.2 + val * 1.45);
          });
        } else {
          vuBars.forEach((b) => {
            b.scale.y += (0.15 - b.scale.y) * Math.min(1, dt * 10);
          });
        }

        composer.render();
      },
      onResize(w, h) {
        camera.aspect = w / Math.max(h, 1);
        camera.updateProjectionMatrix();
        studio.setSize(w, h);
        composer.setSize(w, h);
      },
      dispose() {
        controls.dispose();
        disposeSceneGraph(scene);
        composer.dispose();
        studio.dispose();
      },
    };
  }, []);

  const currentTrack = SYNTH_TRACKS[trackIdx];

  return (
    <SimulationShell
      title="TPS-L2 WALKMAN & SYNTH EQUALIZER"
      readout={`${currentTrack.title} · ${playing ? 'PLAYING' : 'PAUSED'}`}
      hint="DRAG TO ORBIT WALKMAN · OPERATE MECHANICAL DECK KEYS"
      setup={setup}
      controls={
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              simAudio.playMetallicClang(1.85);
              setPlaying((p) => !p);
            }}
            className={`px-2.5 py-1.5 backdrop-blur-md border text-[9px] tracking-[0.18em] cursor-pointer ${
              playing ? 'border-amber-400 bg-amber-500/25 text-amber-100' : 'border-white/20 bg-black/65 text-white'
            }`}
          >
            {playing ? 'PAUSE' : 'PLAY'}
          </button>
          <button
            type="button"
            onPointerDown={() => {
              simAudio.playMetallicClang(2.1);
              setShuttleSpeed(-1);
            }}
            onPointerUp={() => setShuttleSpeed(0)}
            onPointerLeave={() => setShuttleSpeed(0)}
            className="px-2 py-1.5 backdrop-blur-md bg-black/65 border border-white/20 text-[9px] text-neutral-200 cursor-pointer"
          >
            REW
          </button>
          <button
            type="button"
            onPointerDown={() => {
              simAudio.playMetallicClang(2.1);
              setShuttleSpeed(1);
            }}
            onPointerUp={() => setShuttleSpeed(0)}
            onPointerLeave={() => setShuttleSpeed(0)}
            className="px-2 py-1.5 backdrop-blur-md bg-black/65 border border-white/20 text-[9px] text-neutral-200 cursor-pointer"
          >
            FF
          </button>
          <button
            type="button"
            onClick={() => {
              simAudio.playMetallicClang(1.9);
              setTrackIdx((i) => (i - 1 + SYNTH_TRACKS.length) % SYNTH_TRACKS.length);
            }}
            className="px-2 py-1.5 backdrop-blur-md bg-black/65 border border-white/20 text-[9px] text-neutral-200 cursor-pointer"
          >
            PREV
          </button>
          <button
            type="button"
            onClick={() => {
              simAudio.playMetallicClang(1.9);
              setTrackIdx((i) => (i + 1) % SYNTH_TRACKS.length);
            }}
            className="px-2 py-1.5 backdrop-blur-md bg-black/65 border border-white/20 text-[9px] text-neutral-200 cursor-pointer"
          >
            NEXT
          </button>
          <button
            type="button"
            onClick={() => {
              simAudio.playServoWhir(1.1);
              setEjected((e) => !e);
            }}
            className={`px-2.5 py-1.5 backdrop-blur-md border text-[9px] tracking-[0.16em] cursor-pointer ${
              ejected ? 'border-fuchsia-400 bg-fuchsia-500/25 text-fuchsia-100' : 'border-white/20 bg-black/65 text-neutral-300'
            }`}
          >
            {ejected ? 'CLOSE' : 'EJECT'}
          </button>
        </div>
      }
    />
  );
}
