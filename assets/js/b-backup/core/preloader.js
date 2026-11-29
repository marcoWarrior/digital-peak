// ─────────────────────────────────────────────────────────────────────────
//  preloader.js — Digital Peak · Design B "Sunny Coast Realistic (PBR)"
//  Gestisce il preloader #dpPreloader con avanzamento reale e fade-out.
// ─────────────────────────────────────────────────────────────────────────

export class PreloaderController {
  constructor() {
    this.el = document.getElementById('dpPreloader');
    this.fill = document.getElementById('dpPreFill');
    this.pct = document.getElementById('dpPrePct');
    this.value = 0;
    this.done = false;
    this.safetyTimer = window.setTimeout(() => this.complete(), 5500);
  }

  set(progress) {
    if (this.done) return;
    this.value = Math.max(this.value, Math.min(100, progress));
    if (this.fill) {
      this.fill.style.transform = `scaleX(${(this.value / 100).toFixed(3)})`;
    }
    if (this.pct) {
      this.pct.textContent = `${Math.round(this.value)}%`;
    }
  }

  complete() {
    if (this.done) return;
    this.done = true;
    window.clearTimeout(this.safetyTimer);
    this.set(100);
    if (!this.el) return;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (!this.el) return;
        this.el.classList.add('is-done');
        window.setTimeout(() => {
          if (this.el && this.el.parentNode) {
            this.el.parentNode.removeChild(this.el);
          }
        }, 550);
      });
    });
  }
}
