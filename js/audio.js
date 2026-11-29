// Background Music Playlist (3 Continuous Looping MP3 Tracks) + Crisp Web Audio SFX
import { store } from './store.js';

const BGM_TRACKS = [
  'assets/audio/bgm_1.mp3',
  'assets/audio/bgm_2.mp3',
  'assets/audio/bgm_3.mp3'
];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.currentArea = 'plaza';
    this.trackIdx = 0;
    this.bgm = new Audio(BGM_TRACKS[0]);
    this.bgm.preload = 'auto';
    this.bgm.volume = 0.36;
    this.bgmStarted = false;

    this.bgm.addEventListener('ended', () => {
      this.trackIdx = (this.trackIdx + 1) % BGM_TRACKS.length;
      this.bgm.src = BGM_TRACKS[this.trackIdx];
      this.bgm.load();
      if (!store.state.settings.musicMute) {
        this.bgm.play().catch(() => {});
      }
    });

    // Unlock audio smoothly on first user interaction
    const unlock = () => {
      this.ensureCtx();
      if (this.bgmStarted && !store.state.settings.musicMute && this.bgm.paused) {
        this.bgm.play().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
  }

  ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  startMusic(area = 'plaza') {
    this.currentArea = area;
    this.bgmStarted = true;
    this.syncMute();
    if (!store.state.settings.musicMute && this.bgm.paused) {
      this.bgm.play().catch(() => {});
    }
  }

  syncMute() {
    const muted = !!store.state.settings.musicMute;
    this.bgm.muted = muted;
    if (muted) {
      this.bgm.pause();
    } else if (this.bgmStarted) {
      this.bgm.play().catch(() => {});
    }
  }

  nextTrack() {
    this.trackIdx = (this.trackIdx + 1) % BGM_TRACKS.length;
    this.bgm.src = BGM_TRACKS[this.trackIdx];
    this.bgm.load();
    this.bgmStarted = true;
    if (!store.state.settings.musicMute) {
      this.bgm.play().catch(() => {});
    }
    return this.trackIdx + 1;
  }

  getTrackLabel() {
    return `${this.trackIdx + 1} از ${BGM_TRACKS.length}`;
  }

  setArea(area) {
    this.currentArea = area;
    // Keeps looping continuously across all 3 MP3 tracks smoothly
  }

  tone(freq, dur = 0.1, type = 'square', vol = 0.05, delay = 0) {
    if (store.state.settings.sfxMute) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  playSfx(name) {
    if (store.state.settings.sfxMute) return;
    switch (name) {
      case 'click':
        this.tone(520, 0.06, 'triangle', 0.04);
        break;
      case 'step':
        this.tone(140, 0.04, 'triangle', 0.018);
        break;
      case 'coin':
        this.tone(987, 0.07, 'square', 0.04);
        this.tone(1318, 0.14, 'square', 0.04, 0.07);
        break;
      case 'star':
        this.tone(523, 0.09, 'triangle', 0.06, 0);
        this.tone(659, 0.09, 'triangle', 0.06, 0.09);
        this.tone(784, 0.09, 'triangle', 0.06, 0.18);
        this.tone(1046, 0.22, 'triangle', 0.07, 0.27);
        break;
      case 'meow':
        if (!store.state.settings.sfxMute) {
          const ctx = this.ensureCtx();
          if (!ctx) return;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(620, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);
          osc.frequency.exponentialRampToValueAtTime(510, ctx.currentTime + 0.24);
          gain.gain.setValueAtTime(0.06, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.26);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.28);
        }
        break;
      case 'success':
        this.tone(440, 0.08, 'triangle', 0.05, 0);
        this.tone(554, 0.08, 'triangle', 0.05, 0.08);
        this.tone(659, 0.16, 'triangle', 0.06, 0.16);
        break;
      case 'fail':
        this.tone(300, 0.12, 'sawtooth', 0.04, 0);
        this.tone(220, 0.20, 'sawtooth', 0.04, 0.12);
        break;
      case 'door':
        this.tone(240, 0.08, 'sine', 0.05, 0);
        this.tone(360, 0.10, 'sine', 0.04, 0.06);
        break;
      default:
        this.tone(440, 0.07, 'sine', 0.03);
    }
  }
}

export const audio = new SoundEngine();
