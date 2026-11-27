// ─────────────────────────────────────────────────────────────────────────
//  quality.js — Digital Peak · Design A "Sunny Coast"
//  Profili prestazionali (desktop / mobile-lite / reduced-motion) e
//  scaling adattivo leggero del pixelRatio per mantenere 60fps fluidi.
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
    oceanSegsX: isMobile ? 48 : 88,
    oceanSegsZ: isMobile ? 76 : 140,
    cloudCount: isMobile ? 10 : 22,
    sprayCount: isMobile ? 24 : 56,
    gullCount: isMobile ? 5 : 12,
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
    if (this.elapsed < 1800) return;
    this.elapsed = 0;

    const targetMax = Math.min(window.devicePixelRatio || 1, this.profile.dprMax);
    if (this.emaMs > 23 && this.currentDpr > this.profile.dprMin) {
      this.currentDpr = Math.max(this.profile.dprMin, +(this.currentDpr - 0.15).toFixed(2));
      this.renderer.setPixelRatio(this.currentDpr);
    } else if (this.emaMs < 14 && this.currentDpr < targetMax) {
      this.currentDpr = Math.min(targetMax, +(this.currentDpr + 0.1).toFixed(2));
      this.renderer.setPixelRatio(this.currentDpr);
    }
  }
}
