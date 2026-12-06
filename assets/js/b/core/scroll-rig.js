// ─────────────────────────────────────────────────────────────────────────
//  scroll-rig.js — Digital Peak · Design B "POV Coastal Experience (PBR)"
//  Navigazione POV interattiva comandata ESCLUSIVAMENTE da click/tap (zero
//  avanzamento allo scroll verticale o rotella mouse!):
//  - Ambiente 1 ('diorama'): 01 Studio & 02 Preparazione nella Baia Diorama
//  - Ambiente 2 ('surf'): 03 Azione & Tappe 04..09 con arresto calibrato
//    22–28 metri PRIMA e a lato di ogni baita/scoglio così l'asset 3D resta
//    sempre ben visibile davanti di tre-quarti accanto alla card testo!
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

// I 7 punti isola (idx 0 = Baia Diorama; idx 1..6 = Tappe Costiere in mare)
export const COASTAL_ISLANDS = [
  { idx: 0, id: 'launch', landmarkPos: [0, 0, 0], islandRadius: 16.5, route: [0, 0, -14] },
  { idx: 1, id: 'strategy', landmarkPos: [-28, 0, -88], islandRadius: 12.5, route: [-8.5, 0, -66] },
  { idx: 2, id: 'leadgen', landmarkPos: [28, 0, -170], islandRadius: 14.0, route: [7.5, 0, -146] },
  { idx: 3, id: 'ecommerce', landmarkPos: [-26, 0, -252], islandRadius: 14.0, route: [-7.5, 0, -228] },
  { idx: 4, id: 'agentic-ai', landmarkPos: [24, 0, -334], islandRadius: 9.8, route: [7.5, 0, -312] },
  { idx: 5, id: 'automation', landmarkPos: [-12, 0, -418], islandRadius: 11.5, route: [-5.5, 0, -390] },
  { idx: 6, id: 'the-peak', landmarkPos: [10, 0, -522], islandRadius: 24.5, route: [2.5, 0, -482] }
];

// I 10 capitoli sequenziali (0..2 nello Stage 'diorama', 3..9 nello Stage 'surf')
export const POV_CHAPTERS = [
  {
    idx: 0,
    id: 'step-intro',
    code: '',
    name: 'INTRO',
    kind: 'step',
    stage: 'diorama',
    stepNum: 0,
    t: 0,
    landmarkIdx: 0,
    eyePos: [0.65, 3.62, -1.65],
    lookAt: [-0.8, 2.55, -46.0]
  },
  {
    idx: 1,
    id: 'step-studio',
    code: '01',
    name: 'STUDIO',
    kind: 'step',
    stage: 'diorama',
    stepNum: 1,
    t: 1 / 9,
    landmarkIdx: 0,
    eyePos: [0.0, 3.46, -2.5],
    lookAt: [0.0, 2.7, -52.0]
  },
  {
    idx: 2,
    id: 'step-prep',
    code: '02',
    name: 'PREPARAZIONE',
    kind: 'step',
    stage: 'diorama',
    stepNum: 2,
    t: 2 / 9,
    landmarkIdx: 0,
    eyePos: [-2.15, 1.62, -4.85],
    lookAt: [-3.45, 0.36, -5.85]
  },
  {
    idx: 3,
    id: 'step-azione',
    code: '03',
    name: 'AZIONE',
    kind: 'step',
    stage: 'surf',
    stepNum: 3,
    t: 3 / 9,
    landmarkIdx: 1,
    stopZ: -25.0,
    focalPoint: [0.0, 1.85, -58.0]
  },
  {
    idx: 4,
    id: 'strategy',
    code: '04',
    name: 'STRATEGY & DNA',
    kind: 'bay',
    stage: 'surf',
    panelSide: 'right',
    t: 4 / 9,
    landmarkIdx: 1,
    // Faro a [-28, 0, -88]: ci fermiamo 22m prima (z=-66) puntando direttamente il Faro
    stopZ: -66.0,
    focalPoint: [-22.5, 5.6, -88.0],
    focalPointMobile: [-26.5, 6.2, -88.0]
  },
  {
    idx: 5,
    id: 'leadgen',
    code: '05',
    name: 'LEAD GEN B2B',
    kind: 'bay',
    stage: 'surf',
    panelSide: 'left',
    t: 5 / 9,
    landmarkIdx: 2,
    // Porto a [28, 0, -170]: ci fermiamo 24m prima (z=-146) puntando il Porto e i pescherecci
    stopZ: -146.0,
    focalPoint: [21.5, 3.8, -169.0],
    focalPointMobile: [24.5, 4.2, -169.0]
  },
  {
    idx: 6,
    id: 'ecommerce',
    code: '06',
    name: 'ECOMMERCE & CRO',
    kind: 'bay',
    stage: 'surf',
    panelSide: 'right',
    t: 6 / 9,
    landmarkIdx: 3,
    // Mercato & Carrello a [-26, 0, -252]: ci fermiamo 24m prima (z=-228) puntando Carrello e Mercato
    stopZ: -228.0,
    focalPoint: [-20.5, 3.2, -253.0],
    focalPointMobile: [-23.5, 3.4, -253.0]
  },
  {
    idx: 7,
    id: 'agentic-ai',
    code: '07',
    name: 'AGENTIC AI',
    kind: 'bay',
    stage: 'surf',
    panelSide: 'left',
    t: 7 / 9,
    landmarkIdx: 4,
    // Scoglio Robot AI a [24, 0, -334]: ci fermiamo 22m prima (z=-312) inquadrando il Robot di fronte!
    stopZ: -312.0,
    focalPoint: [20.5, 4.5, -334.0],
    focalPointMobile: [23.2, 4.8, -334.0]
  },
  {
    idx: 8,
    id: 'automation',
    code: '08',
    name: 'AUTOMATION & WEB',
    kind: 'bay',
    stage: 'surf',
    panelSide: 'right',
    t: 8 / 9,
    landmarkIdx: 5,
    // Canale & Chiuse a [-12, 0, -418]: ci fermiamo 28m prima (z=-390) puntando Chiuse e Pale
    stopZ: -390.0,
    focalPoint: [-11.5, 4.4, -418.0],
    focalPointMobile: [-12.0, 4.6, -418.0]
  },
  {
    idx: 9,
    id: 'the-peak',
    alias: '07-peak',
    code: '09',
    name: 'THE PEAK',
    kind: 'bay',
    stage: 'surf',
    panelSide: 'left',
    t: 1.0,
    landmarkIdx: 6,
    // Tramonto sull'orizzonte aperto e branco di delfini: ci fermiamo a z=-482
    stopZ: -482.0,
    focalPoint: [11.0, 2.4, -516.0],
    focalPointMobile: [9.5, 2.5, -516.0]
  }
];

export function resolveChapterIndex(target) {
  if (typeof target === 'number' && Number.isFinite(target)) {
    return Math.max(0, Math.min(POV_CHAPTERS.length - 1, Math.trunc(target)));
  }
  if (typeof target === 'string') {
    const clean = target.trim().toLowerCase();
    if (clean === '07-peak' || clean === 'the-peak' || clean === 'peak') {
      return POV_CHAPTERS.length - 1;
    }
    const byKey = POV_CHAPTERS.findIndex((c) => c.id === clean || c.alias === clean);
    if (byKey !== -1) return byKey;
    const parsed = parseInt(clean, 10);
    if (Number.isFinite(parsed)) {
      return Math.max(0, Math.min(POV_CHAPTERS.length - 1, parsed));
    }
  }
  return 0;
}

export function createSurfSpline() {
  return new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.0, 0, -14.0),   // ingresso in mare aperto
      new THREE.Vector3(0.0, 0, -25.0),   // 03 Azione
      new THREE.Vector3(-8.5, 0, -66.0),  // 04 Stop Strategy (22m prima del Faro)
      new THREE.Vector3(-9.5, 0, -94.0),  // sfilata a lato del Faro
      new THREE.Vector3(7.5, 0, -146.0),  // 05 Stop Lead Gen (24m prima del Porto)
      new THREE.Vector3(8.5, 0, -176.0),  // sfilata a lato del Porto
      new THREE.Vector3(-7.5, 0, -228.0), // 06 Stop eCommerce (24m prima del Carrello)
      new THREE.Vector3(-8.5, 0, -258.0), // sfilata a lato del Mercato
      new THREE.Vector3(7.5, 0, -312.0),  // 07 Stop Agentic AI (22m prima del Robot)
      new THREE.Vector3(8.0, 0, -340.0),  // sfilata a lato dello Scoglio Robot
      new THREE.Vector3(-5.5, 0, -390.0), // 08 Stop Automation (28m prima delle Chiuse)
      new THREE.Vector3(-11.5, 0, -420.0),// passaggio attraverso le Chiuse aperte!
      new THREE.Vector3(2.5, 0, -482.0)   // 09 Stop The Peak (davanti all'Arco e alla Vetta)
    ],
    false,
    'catmullrom',
    0.45
  );
}

// Ricerca monotona precisa del parametro u sulla spline corrispondente a targetZ
function findSplineUForZ(spline, targetZ) {
  let lo = 0.0;
  let hi = 1.0;
  const pt = new THREE.Vector3();
  for (let iter = 0; iter < 28; iter++) {
    const mid = (lo + hi) * 0.5;
    spline.getPointAt(mid, pt);
    // Lungo la spline Z decresce monotonicamente da -14 a -482
    if (pt.z > targetZ) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) * 0.5;
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(0.0001, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export class PovScrollRig {
  constructor(spline, profile) {
    this.spline = spline;
    this.profile = profile;

    // Calcola il surfU esatto al centimetro per ogni capitolo 'surf' (3..9)
    for (let i = 3; i < POV_CHAPTERS.length; i++) {
      POV_CHAPTERS[i].surfU = findSplineUForZ(this.spline, POV_CHAPTERS[i].stopZ);
    }

    this.targetChapterIdx = 0;
    this.activeChapterIdx = 0;
    this.targetProgress = 0;
    this.progress = 0;
    this.velocity = 0;

    this._surfPos = new THREE.Vector3();
    this._surfTan = new THREE.Vector3(0, 0, -1);
    this._eyePos = new THREE.Vector3();
    this._lookTarget = new THREE.Vector3();
  }

  init() {
    // Nessun listener scroll/wheel: l'avanzamento avviene solo tramite goToChapter()!
  }

  setDioramaHeights(studioGroundY, prepGroundY) {
    if (typeof studioGroundY === 'number' && Number.isFinite(studioGroundY)) {
      POV_CHAPTERS[0].eyePos[1] = studioGroundY + 1.82;
      POV_CHAPTERS[1].eyePos[1] = studioGroundY + 1.68;
    }
    if (typeof prepGroundY === 'number' && Number.isFinite(prepGroundY)) {
      POV_CHAPTERS[2].eyePos[1] = prepGroundY + 1.38;
      POV_CHAPTERS[2].lookAt[1] = prepGroundY + 0.14;
    }
  }

  goToChapter(idx, options = {}) {
    const clamped = resolveChapterIndex(idx);
    this.targetChapterIdx = clamped;
    this.targetProgress = POV_CHAPTERS[clamped].t;
    if (options.immediate || this.profile.reducedMotion) {
      this.progress = this.targetProgress;
      this.activeChapterIdx = clamped;
      this.velocity = 0;
    }
  }

  // Alias compatibilità
  scrollToChapter(idx, options = {}) {
    this.goToChapter(idx, options);
  }

  _sampleSurfSegment(p) {
    const firstSurfIdx = 3;
    const clampedP = Math.max(POV_CHAPTERS[firstSurfIdx].t, Math.min(1, p));
    let i0 = firstSurfIdx;
    while (i0 < POV_CHAPTERS.length - 2 && clampedP > POV_CHAPTERS[i0 + 1].t) {
      i0++;
    }
    const a = POV_CHAPTERS[i0];
    const b = POV_CHAPTERS[i0 + 1];
    const s = smoothstep(a.t, b.t, clampedP);
    const surfU = a.surfU + (b.surfU - a.surfU) * s;
    const isNarrow =
      (typeof window !== 'undefined' && window.innerWidth < 860) ||
      !!(this.profile && this.profile.isMobile);
    const fpA = (isNarrow && a.focalPointMobile) || a.focalPoint;
    const fpB = (isNarrow && b.focalPointMobile) || b.focalPoint;
    return {
      surfU,
      focalX: fpA[0] + (fpB[0] - fpA[0]) * s,
      focalY: fpA[1] + (fpB[1] - fpA[1]) * s,
      focalZ: fpA[2] + (fpB[2] - fpA[2]) * s
    };
  }

  sample(dt, waveHeightFn, time, carveOffset = 0, worldStage = 'diorama') {
    const prev = this.progress;
    if (this.profile.reducedMotion) {
      this.progress = this.targetProgress;
    } else {
      // Movimento fluido e cinematografico tra le destinazioni cliccate
      const speed = worldStage === 'diorama' ? 4.2 : 3.1;
      const k = 1 - Math.exp(-dt * speed);
      this.progress += (this.targetProgress - this.progress) * k;
      if (Math.abs(this.targetProgress - this.progress) < 0.0004) {
        this.progress = this.targetProgress;
      }
    }

    this.velocity = (this.progress - prev) / Math.max(0.001, dt);
    const p = Math.max(0, Math.min(1, this.progress));

    // Capitolo attivo (limitato allo stage corrente)
    let bestIdx = this.targetChapterIdx;
    let bestDist = Infinity;
    const startIdx = worldStage === 'diorama' ? 0 : 3;
    const endIdx = worldStage === 'diorama' ? 2 : POV_CHAPTERS.length - 1;
    for (let i = startIdx; i <= endIdx; i++) {
      const d = Math.abs(p - POV_CHAPTERS[i].t);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    this.activeChapterIdx = bestIdx;

    const c0 = POV_CHAPTERS[0];
    const c1 = POV_CHAPTERS[1];
    const c2 = POV_CHAPTERS[2];

    if (worldStage === 'diorama') {
      // Movimento fluido in Baia: 00 Intro -> 01 Studio (terrazza) -> 02 Preparazione (battigia tavola)
      let prepBlend = 0;
      let studioBlend = 0;
      if (p <= c1.t) {
        const s01 = smoothstep(c0.t, c1.t, p);
        this._eyePos.set(
          c0.eyePos[0] + (c1.eyePos[0] - c0.eyePos[0]) * s01,
          c0.eyePos[1] + (c1.eyePos[1] - c0.eyePos[1]) * s01,
          c0.eyePos[2] + (c1.eyePos[2] - c0.eyePos[2]) * s01
        );
        this._lookTarget.set(
          c0.lookAt[0] + (c1.lookAt[0] - c0.lookAt[0]) * s01,
          c0.lookAt[1] + (c1.lookAt[1] - c0.lookAt[1]) * s01,
          c0.lookAt[2] + (c1.lookAt[2] - c0.lookAt[2]) * s01
        );
        studioBlend = s01;
      } else {
        const s12 = smoothstep(c1.t, c2.t, Math.min(c2.t, p));
        this._eyePos.set(
          c1.eyePos[0] + (c2.eyePos[0] - c1.eyePos[0]) * s12,
          c1.eyePos[1] + (c2.eyePos[1] - c1.eyePos[1]) * s12,
          c1.eyePos[2] + (c2.eyePos[2] - c1.eyePos[2]) * s12
        );
        this._lookTarget.set(
          c1.lookAt[0] + (c2.lookAt[0] - c1.lookAt[0]) * s12,
          c1.lookAt[1] + (c2.lookAt[1] - c1.lookAt[1]) * s12,
          c1.lookAt[2] + (c2.lookAt[2] - c1.lookAt[2]) * s12
        );
        prepBlend = s12;
        studioBlend = 1 - s12;
      }
      this._surfPos.set(this._eyePos.x, 0, this._eyePos.z);
      this._surfTan.set(0, 0, -1);

      return {
        progress: p,
        velocity: this.velocity,
        activeChapterIdx: this.activeChapterIdx,
        chapter: POV_CHAPTERS[this.activeChapterIdx],
        inWaterBlend: 0,
        prepBlend,
        studioBlend,
        eyePos: this._eyePos,
        lookTarget: this._lookTarget,
        boardPos: this._surfPos,
        boardTan: this._surfTan
      };
    }

    // Stage 'surf' (03 Azione -> 09 The Peak): posizione esatta sulla spline!
    const seg = this._sampleSurfSegment(p);
    this.spline.getPointAt(seg.surfU, this._surfPos);
    this.spline.getTangentAt(seg.surfU, this._surfTan);

    // Leggero carve reattivo quando si è in movimento o col mouse
    const boardX = this._surfPos.x + carveOffset * 0.45;
    const boardZ = this._surfPos.z;
    const waveY = waveHeightFn(boardX, boardZ, time);

    this._surfPos.set(boardX, waveY, boardZ);
    this._eyePos.set(boardX, waveY + 1.52, boardZ);
    this._lookTarget.set(seg.focalX, waveY + seg.focalY, seg.focalZ);

    return {
      progress: p,
      velocity: this.velocity,
      activeChapterIdx: this.activeChapterIdx,
      chapter: POV_CHAPTERS[this.activeChapterIdx],
      inWaterBlend: 1,
      prepBlend: 0,
      studioBlend: 0,
      eyePos: this._eyePos,
      lookTarget: this._lookTarget,
      boardPos: this._surfPos,
      boardTan: this._surfTan
    };
  }

  destroy() {
    // Nessun listener esterno da rimuovere
  }
}
