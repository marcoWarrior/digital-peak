// ─────────────────────────────────────────────────────────────────────────
//  quality.js — Digital Peak · Design B "Sunny Coast Realistic (PBR)"
//  Profili prestazionali calibrati per 60fps con PBR, PMREM, ombre morbide
//  localizzate e oceano Gerstner/FBM.
// ─────────────────────────────────────────────────────────────────────────

export function detectQualityProfile() {
  const isMobile =
    window.innerWidth <= 860 ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const reducedMotion =
    !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const cores = navigator.hardwareConcurrency || 4;
  const lowPower = isMobile || cores <= 4;

  return {
    isMobile,
    reducedMotion,
    lowPower,
    dprMax: isMobile ? 1.5 : 2.0,
    dprMin: isMobile ? 1.0 : 1.15,
    oceanSegsX: isMobile ? 64 : 128,
    oceanSegsZ: isMobile ? 96 : 176,
    cloudCount: isMobile ? 10 : 20,
    sprayCount: isMobile ? 32 : 72,
    gullCount: isMobile ? 6 : 14,
    shadows: !isMobile,
    shadowMapSize: lowPower ? 1024 : 2048,
    texSize: isMobile ? 256 : 512,
    rockDetail: isMobile ? 2 : 3,
    antialias: !isMobile
  };
}

export class AdaptiveScaler {
  constructor(renderer, profile) {
    this.renderer = renderer;
    this.profile = profile;
    this.currentDpr = Math.min(window.devicePixelRatio || 1, profile.dprMax);
    this.emaMs = 16.6;
    this.elapsed = 0;
  }

  sample(dtMs) {
    if (this.profile.reducedMotion) return;
    const clamped = Math.min(Math.max(dtMs, 4), 100);
    this.emaMs += (clamped - this.emaMs) * 0.06;
    this.elapsed += clamped;
    if (this.elapsed < 1600) return;
    this.elapsed = 0;

    const targetMax = Math.min(window.devicePixelRatio || 1, this.profile.dprMax);
    if (this.emaMs > 22 && this.currentDpr > this.profile.dprMin) {
      this.currentDpr = Math.max(this.profile.dprMin, +(this.currentDpr - 0.15).toFixed(2));
      this.renderer.setPixelRatio(this.currentDpr);
    } else if (this.emaMs < 13.5 && this.currentDpr < targetMax) {
      this.currentDpr = Math.min(targetMax, +(this.currentDpr + 0.1).toFixed(2));
      this.renderer.setPixelRatio(this.currentDpr);
    }
  }
}
