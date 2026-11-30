// ─────────────────────────────────────────────────────────────────────────
//  soundscape.js — Digital Peak · Design B "POV Coastal Experience (PBR)"
//  Soundscape ambientale procedurale 100% Web Audio API (zero file MP3):
//  a) Onde del mare sul bagnasciuga: rumore rosa/marrone filtrato passa-basso
//     modulato da un LFO lento (ciclo ~8.5s, 7–10s) su cutoff e volume per
//     simulare il flusso e riflusso dolce e continuo delle onde a riva.
//  b) Brezza leggera: secondo layer di rumore filtrato molto tenue e costante.
//  c) Gabbiani sporadici in lontananza: ogni 15–35s (intervalli casuali),
//     richiamo delicato con pitch glide discendente ed eco leggero a basso volume.
//  Istanza singleton persistente: non si rigenera passando tra Baia e Surf.
// ─────────────────────────────────────────────────────────────────────────

class CoastalAmbientSoundscape {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.enabled = true; // Sempre attivo (ON) di default all'avvio
    this.volume = 0.35;  // Volume di default basso e non invasivo (35%)
    this.gullTimer = 0;
    this.isRunning = false;
    this._unlockBound = false;

    try {
      const savedVol = parseFloat(localStorage.getItem('dp_b_audio_vol'));
      if (Number.isFinite(savedVol) && savedVol > 0.05 && savedVol <= 1) {
        this.volume = savedVol;
      }
    } catch (_) {}

    this._bindAutoUnlock();
  }

  _bindAutoUnlock() {
    if (this._unlockBound || typeof window === 'undefined') return;
    this._unlockBound = true;
    const events = ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend', 'keydown'];
    const unlock = () => {
      if (!this.isRunning || !this.enabled) return;
      if (!this.ctx) this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.ctx && this.ctx.state === 'running') {
        events.forEach((ev) => window.removeEventListener(ev, unlock, true));
      }
    };
    events.forEach((ev) => window.addEventListener(ev, unlock, { capture: true, passive: true }));
  }

  _createPinkBrownBuffer(ctx, durationSec = 12, mode = 'brown') {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * durationSec);
    const buf = ctx.createBuffer(2, len, sr);
    const fadeSamples = Math.floor(sr * 0.4); // Crossfade morbido di 0.4s ai bordi del loop

    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      let brown = 0;

      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        if (mode === 'brown') {
          // Filtro integratore leaky per rumore marrone/rosa caldo di risacca marina
          brown = (brown + 0.022 * white) / 1.022;
          b0 = 0.99765 * b0 + white * 0.0990460;
          b1 = 0.96300 * b1 + white * 0.2965164;
          b2 = 0.57000 * b2 + white * 1.0526913;
          const pink = (b0 + b1 + b2 + white * 0.1848) * 0.04;
          data[i] = brown * 1.85 + pink * 0.55;
        } else {
          // Filtro Paul Kellet per rumore rosa morbido (brezza costiera)
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.035;
          b6 = white * 0.115926;
        }
      }

      // Raccordo seamless tra fine e inizio buffer per evitare qualsiasi click al loop
      for (let i = 0; i < fadeSamples; i++) {
        const u = i / fadeSamples;
        const tailIdx = len - fadeSamples + i;
        data[tailIdx] = data[tailIdx] * (1 - u) + data[i] * u;
      }
    }
    return buf;
  }

  init() {
    if (this.ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;

    try {
      const ctx = new AC();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = this.enabled ? this._effectiveMasterGain() : 0.0001;
      master.connect(ctx.destination);
      this.masterGain = master;

      // ───────────────────────────────────────────────────────────────────
      // a) ONDE DEL MARE SUL BAGNASCIUGA (Pink/Brown Noise + LFO 8.5s)
      // ───────────────────────────────────────────────────────────────────
      const waveBuf = this._createPinkBrownBuffer(ctx, 12, 'brown');
      const waveSrc = ctx.createBufferSource();
      waveSrc.buffer = waveBuf;
      waveSrc.loop = true;

      const waveFilter = ctx.createBiquadFilter();
      waveFilter.type = 'lowpass';
      waveFilter.frequency.value = 230; // Frequenza centrale morbida
      waveFilter.Q.value = 0.65;

      const waveGain = ctx.createGain();
      waveGain.gain.value = 0.22;

      // LFO lento (ciclo di ~8.5 secondi = 0.118 Hz) che modula sia cutoff sia volume
      const waveLfo = ctx.createOscillator();
      waveLfo.type = 'sine';
      waveLfo.frequency.value = 0.118; // ~8.5s per onda

      const lfoFilterDepth = ctx.createGain();
      lfoFilterDepth.gain.value = 140; // Cutoff oscilla dolcemente tra 90 Hz e 370 Hz

      const lfoGainDepth = ctx.createGain();
      lfoGainDepth.gain.value = 0.14; // Il volume sale con l'onda e scende nel riflusso

      waveLfo.connect(lfoFilterDepth);
      lfoFilterDepth.connect(waveFilter.frequency);

      waveLfo.connect(lfoGainDepth);
      lfoGainDepth.connect(waveGain.gain);

      waveSrc.connect(waveFilter);
      waveFilter.connect(waveGain);
      waveGain.connect(master);

      waveSrc.start();
      waveLfo.start();

      // Leggero secondo strato di spuma sul bagnasciuga sfasato (ciclo ~7.6s)
      const washSrc = ctx.createBufferSource();
      washSrc.buffer = this._createPinkBrownBuffer(ctx, 10, 'pink');
      washSrc.loop = true;

      const washFilter = ctx.createBiquadFilter();
      washFilter.type = 'lowpass';
      washFilter.frequency.value = 460;
      washFilter.Q.value = 0.4;

      const washGain = ctx.createGain();
      washGain.gain.value = 0.045;

      const washLfo = ctx.createOscillator();
      washLfo.type = 'sine';
      washLfo.frequency.value = 0.131; // ~7.6s

      const washLfoDepth = ctx.createGain();
      washLfoDepth.gain.value = 0.032;
      washLfo.connect(washLfoDepth);
      washLfoDepth.connect(washGain.gain);

      washSrc.connect(washFilter);
      washFilter.connect(washGain);
      washGain.connect(master);

      washSrc.start();
      washLfo.start();

      // ───────────────────────────────────────────────────────────────────
      // b) BREZZA LEGGERA COSTIERA (Rumore rosa filtrato tenue e costante)
      // ───────────────────────────────────────────────────────────────────
      const breezeSrc = ctx.createBufferSource();
      breezeSrc.buffer = this._createPinkBrownBuffer(ctx, 11, 'pink');
      breezeSrc.loop = true;

      const breezeBand = ctx.createBiquadFilter();
      breezeBand.type = 'bandpass';
      breezeBand.frequency.value = 390;
      breezeBand.Q.value = 0.45;

      const breezeLow = ctx.createBiquadFilter();
      breezeLow.type = 'lowpass';
      breezeLow.frequency.value = 780;

      const breezeGain = ctx.createGain();
      breezeGain.gain.value = 0.048;

      breezeSrc.connect(breezeBand);
      breezeBand.connect(breezeLow);
      breezeLow.connect(breezeGain);
      breezeGain.connect(master);
      breezeSrc.start();

      // ───────────────────────────────────────────────────────────────────
      // c) GABBIANI SPORADICI IN LONTANANZA (Ogni 15–35 secondi con eco)
      // ───────────────────────────────────────────────────────────────────
      this._scheduleNextSeagull();
      this.isRunning = true;
      return true;
    } catch (_) {
      return false;
    }
  }

  _effectiveMasterGain() {
    // Scala non lineare morbida: anche al 100% resta rilassante e mai aggressivo
    return Math.max(0.0001, Math.pow(this.volume, 1.35) * 0.65);
  }

  _scheduleNextSeagull() {
    if (this.gullTimer) window.clearTimeout(this.gullTimer);
    // Intervallo casuale tra 15 e 35 secondi
    const delayMs = Math.round(15000 + Math.random() * 20000);
    this.gullTimer = window.setTimeout(() => {
      if (this.isRunning && this.enabled && this.ctx && this.ctx.state === 'running') {
        this._triggerDistantSeagull();
      }
      if (this.isRunning) {
        this._scheduleNextSeagull();
      }
    }, delayMs);
  }

  _triggerDistantSeagull() {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1 o 2 richiami morbidi ravvicinati in lontananza
    const callCount = Math.random() > 0.45 ? 2 : 1;

    // Rete di eco/riverbero leggero per dare profondità spaziale marina
    const dryBus = ctx.createGain();
    dryBus.gain.value = 0.72;
    dryBus.connect(this.masterGain);

    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.24;
    const fb = ctx.createGain();
    fb.gain.value = 0.26;
    const echoFilter = ctx.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.value = 1650;
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.34;

    dryBus.connect(delay);
    delay.connect(echoFilter);
    echoFilter.connect(fb);
    fb.connect(delay);
    echoFilter.connect(wetGain);
    wetGain.connect(this.masterGain);

    for (let c = 0; c < callCount; c++) {
      const t0 = now + c * (0.62 + Math.random() * 0.18);
      const dur = 0.48 + Math.random() * 0.12;
      const peakFreq = (2050 + Math.random() * 280) * (c === 1 ? 0.93 : 1.0);
      const endFreq = peakFreq * (0.61 + Math.random() * 0.05);

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      // Lieve attacco ascendente seguito dal caratteristico pitch glide discendente
      osc.frequency.setValueAtTime(peakFreq * 0.82, t0);
      osc.frequency.linearRampToValueAtTime(peakFreq, t0 + 0.08);
      osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);

      // Filtro formante nasale morbido
      const formant = ctx.createBiquadFilter();
      formant.type = 'bandpass';
      formant.frequency.setValueAtTime(1950, t0);
      formant.Q.value = 2.6;

      const env = ctx.createGain();
      const peakAmp = 0.016 + Math.random() * 0.008; // Volume molto basso e lontano
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(peakAmp, t0 + 0.07);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(formant);
      formant.connect(env);
      env.connect(dryBus);

      osc.start(t0);
      osc.stop(t0 + dur + 0.04);
    }
  }

  resumeOnGesture() {
    if (!this.enabled) return;
    if (!this.ctx) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(next) {
    this.enabled = !!next;
    try {
      localStorage.setItem('dp_b_audio', this.enabled ? '1' : '0');
    } catch (_) {}

    if (this.enabled && !this.ctx) {
      this.init();
    }
    if (!this.ctx || !this.masterGain) return this.enabled;

    if (this.enabled && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(
      this.enabled ? this._effectiveMasterGain() : 0.0001,
      now,
      0.18
    );
    return this.enabled;
  }

  setVolume(vol01) {
    const v = Math.max(0, Math.min(1, Number(vol01)));
    this.volume = v;
    try {
      localStorage.setItem('dp_b_audio_vol', v.toFixed(2));
    } catch (_) {}

    if (v > 0.01 && !this.enabled) {
      this.setEnabled(true);
      return;
    }
    if (v <= 0.005 && this.enabled) {
      this.setEnabled(false);
      return;
    }

    if (this.ctx && this.masterGain && this.enabled) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this._effectiveMasterGain(), now, 0.08);
    }
  }

  suspend() {
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }
}

let sharedSoundscape = null;

export function getCoastalSoundscape() {
  if (!sharedSoundscape) {
    sharedSoundscape = new CoastalAmbientSoundscape();
  }
  return sharedSoundscape;
}
