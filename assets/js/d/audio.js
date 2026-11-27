// ─────────────────────────────────────────────────────────────────────────
//  audio.js — Digital Peak · Versione D "Peak Run"
//  Riproduzione colonna sonora ufficiale: "Justice - Flower In A Hurricane"
//  con Web Audio API: filtri dinamici a reazione con la velocità del surf,
//  sintesi procedurale sovrapposta per Data Nodes, Boost Gate e ostacoli.
// ─────────────────────────────────────────────────────────────────────────
(function (global) {
  'use strict';

  const TRACK_SRC = (window.location.pathname.indexOf('/pages/') !== -1 ? '../' : '') + 'assets/audio/Justice - Flower In A Hurricane.mp3';
  const SCALE = [293.66, 349.23, 440.0, 523.25, 587.33, 659.25, 698.46, 880.0, 1046.5, 1174.66]; // D Dorian

  class Soundscape {
    constructor() {
      this.ctx = null;
      this.enabled = true; // Di default attivo
      this.master = null;
      this.musicFilter = null;
      this.musicGain = null;
      this.audioEl = null;
      this.sourceNode = null;
    }

    init() {
      if (this.ctx) return true;
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return false;

      try {
        const ctx = new AC();
        this.ctx = ctx;

        const master = ctx.createGain();
        master.gain.value = this.enabled ? 0.75 : 0.0001;
        master.connect(ctx.destination);
        this.master = master;

        // 1. Traccia MP3 ufficiale: Justice - Flower In A Hurricane
        const audio = new Audio();
        audio.src = TRACK_SRC;
        audio.loop = true;
        audio.preload = 'none'; // il file (5 MB) si scarica solo al primo play
        this.audioEl = audio;

        // Filtro dinamico sulla musica: si apre quando acceleri sulle onde
        const musicFilter = ctx.createBiquadFilter();
        musicFilter.type = 'lowpass';
        musicFilter.frequency.value = 16000;
        musicFilter.Q.value = 1.0;
        this.musicFilter = musicFilter;

        const musicGain = ctx.createGain();
        musicGain.gain.value = 0.85;
        this.musicGain = musicGain;

        try {
          const source = ctx.createMediaElementSource(audio);
          source.connect(musicFilter);
          musicFilter.connect(musicGain);
          musicGain.connect(master);
          this.sourceNode = source;
        } catch (_) {
          // Fallback diretto all'elemento audio se CORS o restrizione
          audio.volume = 0.75;
        }

        return true;
      } catch (_) {
        return false;
      }
    }

    startPlayback() {
      if (!this.ctx) this.init();
      if (!this.ctx) return;

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      if (this.audioEl && this.enabled) {
        const playPromise = this.audioEl.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            // I browser bloccano autoplay senza prima interazione utente (click/touch/scroll)
          });
        }
      }
    }

    toggle(forceState) {
      const next = typeof forceState === 'boolean' ? forceState : !this.enabled;
      if (!this.ctx) {
        if (!this.init()) return false;
      }
      if (!this.ctx) return false;

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      this.enabled = next;
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(next ? 0.75 : 0.0001, now, 0.15);

      if (this.audioEl) {
        if (next) {
          this.audioEl.play().catch(() => {});
          this.playGate();
        } else {
          this.audioEl.pause();
        }
      }
      return this.enabled;
    }

    update(speedNorm, steerAmount, time) {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const s = Math.max(0, Math.min(1, speedNorm || 0));

      // Il filtro taglia o apre le frequenze in base alla velocità di surf
      if (this.musicFilter) {
        const targetFreq = 4500 + s * 15500;
        this.musicFilter.frequency.setTargetAtTime(targetFreq, now, 0.08);
      }
    }

    playNode(combo) {
      if (!this.enabled || !this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const idx = Math.min(SCALE.length - 2, Math.max(0, (combo || 1) - 1));
      const f1 = SCALE[idx];
      const f2 = SCALE[idx + 1];

      [f1, f2].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.045);
        g.gain.setValueAtTime(0.001, now + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.18, now + i * 0.045 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.045 + 0.34);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 0.36);
      });
    }

    playGate() {
      if (!this.enabled || !this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      [293.66, 440.0, 659.25].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq * 0.98, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.02, now + 0.42);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.11 / (i + 1), now + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 0.52);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now);
        osc.stop(now + 0.55);
      });
    }

    playHit() {
      if (!this.enabled || !this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.28);
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.32);
    }

    playWarp() {
      if (!this.enabled || !this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(720, now + 0.28);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.65);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.15, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.68);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.7);
    }

    playTick() {
      if (!this.enabled || !this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1320, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.035);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.04);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.045);
    }
  }

  global.DPAudio = { Soundscape };
})(window);
