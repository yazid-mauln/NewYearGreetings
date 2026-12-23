"use client";

import { assetPath } from "./asset-path";

/**
 * Web Audio engine for tactile cassette clicks, envelope opening harp chime,
 * authentic cartoon Pingu & Pinga "NOOT NOOT!" audio playback, camera shutter,
 * and a warm Rhodes/music-box fallback melody for "A note for you".
 */

let sharedAudioCtx: AudioContext | null = null;
let nootBuffer: AudioBuffer | null = null;
let nootBufferPromise: Promise<AudioBuffer | null> | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

async function loadNootBuffer(ctx: AudioContext): Promise<AudioBuffer | null> {
  if (nootBuffer) return nootBuffer;
  if (!nootBufferPromise) {
    nootBufferPromise = fetch(assetPath("/audio/noot-noot.mp3"))
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => (buf ? ctx.decodeAudioData(buf) : null))
      .then((decoded) => {
        nootBuffer = decoded;
        return decoded;
      })
      .catch(() => null);
  }
  return nootBufferPromise;
}

/** Pre-warm the real cartoon Pingu Noot Noot MP3 after first gesture */
export function preloadNootAudio(): void {
  const ctx = getAudioContext();
  if (ctx) {
    void loadNootBuffer(ctx);
  }
}

/**
 * Plays the authentic cartoon Pingu / Pinga "Noot Noot!" voice from /audio/noot-noot.mp3.
 * variant "pingu" = classic original pitch (1.0), "pinga" = playful higher pitch (1.22).
 */
export function playNootNoot(variant: "pingu" | "pinga" = "pingu"): void {
  if (typeof window === "undefined") return;

  const rate = variant === "pinga" ? 1.22 : 1.0;
  const ctx = getAudioContext();

  if (ctx) {
    void loadNootBuffer(ctx).then((decoded) => {
      if (decoded) {
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = decoded;
        source.playbackRate.setValueAtTime(rate, ctx.currentTime);
        gain.gain.setValueAtTime(0.92, ctx.currentTime);
        source.connect(gain);
        gain.connect(ctx.destination);
        source.start(0);
        return;
      }

      // Direct HTML5 Audio fallback if Web Audio decode wasn't ready
      const audio = new Audio(assetPath("/audio/noot-noot.mp3"));
      audio.volume = 0.9;
      audio.playbackRate = rate;
      audio.play().catch(() => {});
    });
    return;
  }

  const audio = new Audio(assetPath("/audio/noot-noot.mp3"));
  audio.volume = 0.9;
  audio.playbackRate = rate;
  audio.play().catch(() => {});
}

export function playEnvelopeChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  // Warm up Pingu audio right when the envelope opens so first tap is instant
  void loadNootBuffer(ctx);

  const notes = [349.23, 440.0, 523.25, 659.25, 783.99, 880.0];
  const now = ctx.currentTime + 0.02;

  notes.forEach((freq, index) => {
    const start = now + index * 0.085;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);

    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(freq * 2, start);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.06, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.075, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.85);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    harmonic.start(start);
    osc.stop(start + 1.9);
    harmonic.stop(start + 1.9);
  });
}

export function playCassetteClick(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.exponentialRampToValueAtTime(62, now + 0.045);

  gain.gain.setValueAtTime(0.085, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.06);
}

/** Crisp tactile analog camera shutter click for the interactive digicam & Instax */
export function playCameraShutter(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const bufferSize = Math.floor(ctx.sampleRate * 0.045);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.setValueAtTime(1200, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.11, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

/** Soft, warm tactile paper page-turn sound for the 4-page animated scrapbook */
export function playPageFlip(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const duration = 0.24;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    const t = i / bufferSize;
    // Soft bell-shaped paper rustle envelope
    const env = Math.sin(Math.PI * t) * Math.pow(1 - t, 0.55);
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1450, now);
  filter.frequency.exponentialRampToValueAtTime(680, now + duration);
  filter.Q.setValueAtTime(1.1, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.12, now + 0.055);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

interface MelodyEvent {
  time: number;
  freq: number;
  duration: number;
  velocity: number;
}

const VOICE_NOTE_MELODY: MelodyEvent[] = [
  { time: 0.0, freq: 174.61, duration: 2.2, velocity: 0.045 },
  { time: 0.0, freq: 349.23, duration: 2.0, velocity: 0.05 },
  { time: 0.45, freq: 440.0, duration: 1.5, velocity: 0.055 },
  { time: 0.9, freq: 523.25, duration: 1.4, velocity: 0.06 },
  { time: 1.5, freq: 659.25, duration: 1.9, velocity: 0.065 },
  { time: 2.1, freq: 587.33, duration: 1.4, velocity: 0.055 },
  { time: 2.7, freq: 523.25, duration: 1.7, velocity: 0.055 },
  { time: 3.6, freq: 220.0, duration: 2.3, velocity: 0.045 },
  { time: 3.6, freq: 329.63, duration: 2.1, velocity: 0.045 },
  { time: 4.1, freq: 440.0, duration: 1.5, velocity: 0.055 },
  { time: 4.65, freq: 523.25, duration: 1.5, velocity: 0.06 },
  { time: 5.25, freq: 659.25, duration: 1.8, velocity: 0.065 },
  { time: 6.0, freq: 783.99, duration: 2.0, velocity: 0.06 },
  { time: 7.2, freq: 233.08, duration: 2.4, velocity: 0.048 },
  { time: 7.2, freq: 349.23, duration: 2.2, velocity: 0.048 },
  { time: 7.7, freq: 587.33, duration: 1.7, velocity: 0.06 },
  { time: 8.4, freq: 659.25, duration: 1.6, velocity: 0.06 },
  { time: 9.0, freq: 587.33, duration: 1.6, velocity: 0.055 },
  { time: 9.7, freq: 523.25, duration: 1.9, velocity: 0.055 },
  { time: 10.8, freq: 261.63, duration: 2.4, velocity: 0.045 },
  { time: 10.8, freq: 392.0, duration: 2.0, velocity: 0.048 },
  { time: 11.4, freq: 587.33, duration: 1.6, velocity: 0.055 },
  { time: 12.1, freq: 523.25, duration: 1.6, velocity: 0.06 },
  { time: 12.8, freq: 440.0, duration: 1.7, velocity: 0.055 },
  { time: 13.5, freq: 392.0, duration: 1.8, velocity: 0.05 },
  { time: 14.4, freq: 174.61, duration: 3.4, velocity: 0.05 },
  { time: 14.55, freq: 349.23, duration: 3.2, velocity: 0.05 },
  { time: 14.75, freq: 440.0, duration: 3.0, velocity: 0.055 },
  { time: 15.0, freq: 523.25, duration: 2.8, velocity: 0.06 },
  { time: 15.3, freq: 659.25, duration: 2.6, velocity: 0.06 },
  { time: 15.7, freq: 783.99, duration: 2.3, velocity: 0.055 },
];

export class GentleMelodyPlayer {
  private timers: number[] = [];
  private activeNodes: AudioNode[] = [];
  private progressRaf: number | null = null;
  private startTimestamp = 0;
  private durationSec: number;
  private onProgress: (progress: number, elapsedSec: number) => void;
  private onEnd: () => void;

  constructor(
    durationSec: number,
    onProgress: (progress: number, elapsedSec: number) => void,
    onEnd: () => void
  ) {
    this.durationSec = durationSec;
    this.onProgress = onProgress;
    this.onEnd = onEnd;
  }

  start(): void {
    this.stop();
    const ctx = getAudioContext();
    if (!ctx) return;

    this.startTimestamp = performance.now();

    VOICE_NOTE_MELODY.forEach((ev) => {
      const timerId = window.setTimeout(() => {
        const currentCtx = getAudioContext();
        if (!currentCtx) return;
        const now = currentCtx.currentTime;

        const osc = currentCtx.createOscillator();
        const overtone = currentCtx.createOscillator();
        const gain = currentCtx.createGain();
        const overtoneGain = currentCtx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(ev.freq, now);

        overtone.type = "triangle";
        overtone.frequency.setValueAtTime(ev.freq * 2, now);
        overtoneGain.gain.setValueAtTime(0.14, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(ev.velocity, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + ev.duration);

        osc.connect(gain);
        overtone.connect(overtoneGain);
        overtoneGain.connect(gain);
        gain.connect(currentCtx.destination);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + ev.duration + 0.05);
        overtone.stop(now + ev.duration + 0.05);

        this.activeNodes.push(osc, overtone, gain);
      }, ev.time * 1000);

      this.timers.push(timerId);
    });

    const tick = () => {
      const elapsedSec = (performance.now() - this.startTimestamp) / 1000;
      const clamped = Math.min(elapsedSec, this.durationSec);
      this.onProgress(clamped / this.durationSec, clamped);

      if (elapsedSec >= this.durationSec) {
        this.stop();
        this.onEnd();
        return;
      }
      this.progressRaf = window.requestAnimationFrame(tick);
    };

    this.progressRaf = window.requestAnimationFrame(tick);
  }

  stop(): void {
    this.timers.forEach((id) => window.clearTimeout(id));
    this.timers = [];
    if (this.progressRaf !== null) {
      window.cancelAnimationFrame(this.progressRaf);
      this.progressRaf = null;
    }
    this.activeNodes.forEach((node) => {
      try {
        if ("stop" in node && typeof (node as OscillatorNode).stop === "function") {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    });
    this.activeNodes = [];
  }
}
