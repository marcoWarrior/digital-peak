// ─────────────────────────────────────────────────────────────────────────
//  scroll-rig.js — Digital Peak · Design A "Sunny Coast"
//  Definizione delle 7 tappe costiere, spline CatmullRomCurve3 della rotta
//  e integrazione nativa GSAP + ScrollTrigger per scrollytelling fluido.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

export const COASTAL_STOPS = [
  {
    idx: 0,
    id: 'launch',
    code: '01',
    name: 'LAUNCH',
    subtitle: 'La Spiaggia & Il Molo',
    t: 0.0,
    route: [0, 0, 0],
    landmarkPos: [16, 0, -10],
    landmarkSide: 'right',
    panelSide: 'left',
    camOffset: [-6.5, 5.2, 14.5],
    lookOffset: [5.5, 2.2, -12]
  },
  {
    idx: 1,
    id: 'strategy',
    code: '02',
    name: 'STRATEGY & DNA',
    subtitle: 'Il Faro & La Rosa dei Venti',
    t: 1 / 6,
    route: [-11, 0, -82],
    landmarkPos: [-28, 0, -88],
    landmarkSide: 'left',
    panelSide: 'right',
    camOffset: [6.8, 5.8, 15.0],
    lookOffset: [-7.0, 3.8, -11]
  },
  {
    idx: 2,
    id: 'leadgen',
    code: '03',
    name: 'LEAD GEN B2B',
    subtitle: 'Il Porto Commerciale',
    t: 2 / 6,
    route: [10, 0, -164],
    landmarkPos: [28, 0, -170],
    landmarkSide: 'right',
    panelSide: 'left',
    camOffset: [-6.8, 5.6, 15.0],
    lookOffset: [7.2, 2.8, -11]
  },
  {
    idx: 3,
    id: 'ecommerce',
    code: '04',
    name: 'ECOMMERCE & CRO',
    subtitle: 'La Baia del Mercato',
    t: 3 / 6,
    route: [-10, 0, -246],
    landmarkPos: [-26, 0, -252],
    landmarkSide: 'left',
    panelSide: 'right',
    camOffset: [6.6, 5.2, 14.2],
    lookOffset: [-7.5, 2.8, -10]
  },
  {
    idx: 4,
    id: 'agentic-ai',
    code: '05',
    name: 'AGENTIC AI',
    subtitle: 'Lo Scoglio del Robot Navigatore',
    t: 4 / 6,
    route: [11, 0, -328],
    landmarkPos: [24, 0, -334],
    landmarkSide: 'right',
    panelSide: 'left',
    camOffset: [-6.2, 4.8, 13.8],
    lookOffset: [6.0, 3.0, -10]
  },
  {
    idx: 5,
    id: 'automation',
    code: '06',
    name: 'AUTOMATION & WEB',
    subtitle: 'I Cantieri & Le Chiuse',
    t: 5 / 6,
    route: [-7, 0, -410],
    landmarkPos: [-7, 0, -418],
    landmarkSide: 'both',
    panelSide: 'right',
    camOffset: [5.5, 5.6, 15.2],
    lookOffset: [-1.5, 3.0, -14]
  },
  {
    idx: 6,
    id: 'the-peak',
    code: '07',
    name: 'THE PEAK',
    subtitle: 'L\'Onda Gigante & La Vetta',
    t: 1.0,
    route: [0, 0, -492],
    landmarkPos: [0, 0, -522],
    landmarkSide: 'center',
    panelSide: 'left',
    camOffset: [-5.2, 6.2, 17.5],
    lookOffset: [2.2, 5.5, -24]
  }
];

export function createCoastalSpline() {
  const points = COASTAL_STOPS.map(
    (s) => new THREE.Vector3(s.route[0], s.route[1], s.route[2])
  );
  return new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5);
}

export class ScrollRig {
  constructor(spline, scrollTrackEl, profile) {
    this.spline = spline;
    this.scrollTrackEl = scrollTrackEl;
    this.profile = profile;

    this.targetProgress = 0;
    this.progress = 0;
    this.velocity = 0;
    this.activeStopIdx = 0;
    this.scrollTriggerInstance = null;

    this._pos = new THREE.Vector3();
    this._tan = new THREE.Vector3();
    this._camOffset = new THREE.Vector3();
    this._lookOffset = new THREE.Vector3();
    this._camPos = new THREE.Vector3();
    this._lookPos = new THREE.Vector3();
  }

  init() {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    if (gsap && ScrollTrigger && this.scrollTrackEl) {
      gsap.registerPlugin(ScrollTrigger);
      const state = { p: 0 };
      this.scrollTriggerInstance = ScrollTrigger.create({
        trigger: this.scrollTrackEl,
        start: 'top top',
        end: 'bottom bottom',
        scrub: this.profile.reducedMotion ? false : 0.9,
        onUpdate: (self) => {
          this.targetProgress = Math.max(0, Math.min(1, self.progress));
          state.p = this.targetProgress;
        }
      });
    } else {
      // Fallback scroll listener nativo
      const onScroll = () => {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        this.targetProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      this._fallbackScroll = onScroll;
      onScroll();
    }
  }

  scrollToStop(idx) {
    const clamped = Math.max(0, Math.min(COASTAL_STOPS.length - 1, idx));
    const t = COASTAL_STOPS[clamped].t;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const y = Math.round(t * maxScroll);
    window.scrollTo({
      top: y,
      behavior: this.profile.reducedMotion ? 'auto' : 'smooth'
    });
  }

  sampleStopOffsets(progress) {
    const scaled = progress * (COASTAL_STOPS.length - 1);
    const i0 = Math.min(COASTAL_STOPS.length - 2, Math.max(0, Math.floor(scaled)));
    const i1 = i0 + 1;
    const frac = scaled - i0;
    const s = frac * frac * (3 - 2 * frac);

    const a = COASTAL_STOPS[i0];
    const b = COASTAL_STOPS[i1];

    this._camOffset.set(
      a.camOffset[0] + (b.camOffset[0] - a.camOffset[0]) * s,
      a.camOffset[1] + (b.camOffset[1] - a.camOffset[1]) * s,
      a.camOffset[2] + (b.camOffset[2] - a.camOffset[2]) * s
    );
    this._lookOffset.set(
      a.lookOffset[0] + (b.lookOffset[0] - a.lookOffset[0]) * s,
      a.lookOffset[1] + (b.lookOffset[1] - a.lookOffset[1]) * s,
      a.lookOffset[2] + (b.lookOffset[2] - a.lookOffset[2]) * s
    );
  }

  update(dt, camera, mouseX, mouseY) {
    const prev = this.progress;
    if (this.profile.reducedMotion) {
      this.progress = this.targetProgress;
    } else {
      const k = 1 - Math.exp(-dt * 7.5);
      this.progress += (this.targetProgress - this.progress) * k;
    }

    this.velocity = (this.progress - prev) / Math.max(0.001, dt);
    this.activeStopIdx = Math.round(this.progress * (COASTAL_STOPS.length - 1));

    const p = Math.max(0, Math.min(1, this.progress));
    this.spline.getPointAt(p, this._pos);
    this.spline.getTangentAt(p, this._tan);
    this.sampleStopOffsets(p);

    const mobileScale = this.profile.isMobile ? 0.55 : 1.0;
    const swayX = (mouseX - 0.5) * 3.2 * mobileScale;
    const swayY = (mouseY - 0.5) * 1.4 * mobileScale;

    this._camPos.set(
      this._pos.x + this._camOffset.x * mobileScale + swayX,
      this._pos.y + this._camOffset.y + swayY,
      this._pos.z + this._camOffset.z
    );
    this._lookPos.set(
      this._pos.x + this._lookOffset.x * mobileScale + swayX * 0.4,
      this._pos.y + this._lookOffset.y,
      this._pos.z + this._lookOffset.z
    );

    camera.position.lerp(this._camPos, this.profile.reducedMotion ? 1 : Math.min(1, dt * 8));
    camera.lookAt(this._lookPos);

    return {
      progress: p,
      velocity: this.velocity,
      activeStopIdx: this.activeStopIdx,
      surferPos: this._pos,
      surferTan: this._tan
    };
  }

  destroy() {
    if (this.scrollTriggerInstance) {
      this.scrollTriggerInstance.kill();
      this.scrollTriggerInstance = null;
    }
    if (this._fallbackScroll) {
      window.removeEventListener('scroll', this._fallbackScroll);
    }
  }
}
