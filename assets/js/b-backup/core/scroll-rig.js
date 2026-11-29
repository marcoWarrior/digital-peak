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

// I 9 capitoli sequenziali (0..1 nello Stage 'diorama', 2..8 nello Stage 'surf')
export const POV_CHAPTERS = [
  {
    idx: 0,
    id: 'step-studio',
    code: '01',
    name: 'STUDIO',
    kind: 'step',
    stage: 'diorama',
    stepNum: 1,
    t: 0.0,
    landmarkIdx: 0,
    eyePos: [0.0, 3.52, -2.5],
    lookAt: [0.0, 2.75, -52.0]
  },
  {
    idx: 1,
    id: 'step-prep',
    code: '02',
    name: 'PREPARAZIONE',
    kind: 'step',
    stage: 'diorama',
    stepNum: 2,
    t: 0.125,
    landmarkIdx: 0,
    eyePos: [-4.45, 1.66, -5.55],
    lookAt: [-5.8, 0.36, -6.5]
  },
  {
    idx: 2,
    id: 'step-azione',
    code: '03',
    name: 'AZIONE',
    kind: 'step',
    stage: 'surf',
    stepNum: 3,
    t: 0.25,
    landmarkIdx: 1,
    stopZ: -25.0,
    focalPoint: [0.0, 1.85, -58.0]
  },
  {
    idx: 3,
    id: 'strategy',
    code: '04',
    name: 'STRATEGY & DNA',
    kind: 'bay',
    stage: 'surf',
    panelSide: 'right',
    t: 0.375,
    landmarkIdx: 1,
    // Faro a z=-88 (sinistra): ci fermiamo 22m prima (z=-66) guardando di 3/4 in avanti-sinistra
    stopZ: -66.0,
    focalPoint: [-15.5, 4.4, -90.0]
  },
  {
    idx: 4,
    id: 'leadgen',
    code: '05',
    name: 'LEAD GEN B2B',
    kind: 'bay',
    stage: 'surf',
    panelSide: 'left',
    t: 0.5,
    landmarkIdx: 2,
    // Porto a z=-170 (destra): ci fermiamo 24m prima (z=-146) guardando di 3/4 in avanti-destra
    stopZ: -146.0,
    focalPoint: [15.5, 3.6, -172.0]
  },
  {
    idx: 5,
    id: 'ecommerce',
    code: '06',
    name: 'ECOMMERCE & CRO',
    kind: 'bay',
    stage: 'surf',
    panelSide: 'right',
    t: 0.625,
    landmarkIdx: 3,
    // Mercato & Carrello a z=-252 (sinistra): ci fermiamo 24m prima (z=-228)
    stopZ: -228.0,
    focalPoint: [-14.2, 3.0, -254.0]
  },
  {
    idx: 6,
    id: 'agentic-ai',
    code: '07',
    name: 'AGENTIC AI',
    kind: 'bay',
    stage: 'surf',
    panelSide: 'left',
    t: 0.75,
    landmarkIdx: 4,
    // Scoglio Robot AI a z=-334 (destra): ci fermiamo 22m prima (z=-312) con il robot ben davanti!
    stopZ: -312.0,
    focalPoint: [14.5, 4.3, -335.0]
  },
  {
    idx: 7,
    id: 'automation',
    code: '08',
    name: 'AUTOMATION & WEB',
    kind: 'bay',
    stage: 'surf',
    panelSide: 'right',
    t: 0.875,
    landmarkIdx: 5,
    // Canale & Chiuse a z=-418 (centro-sinistra): ci fermiamo 28m prima (z=-390)
    stopZ: -390.0,
    focalPoint: [-10.8, 4.2, -418.0]
  },
  {
    idx: 8,
    id: 'the-peak',
    code: '09',
    name: 'THE PEAK',
    kind: 'bay',
    stage: 'surf',
    panelSide: 'left',
    t: 1.0,
    landmarkIdx: 6,
    // Arco Naturale a z=-501 e Vetta a z=-538 (destra): ci fermiamo a z=-482
    stopZ: -482.0,
    focalPoint: [7.2, 7.5, -522.0]
  }
];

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

    // Calcola il surfU esatto al centimetro per ogni capitolo 'surf' (2..8)
    for (let i = 2; i < POV_CHAPTERS.length; i++) {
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
      POV_CHAPTERS[0].eyePos[1] = studioGroundY + 1.68;
    }
    if (typeof prepGroundY === 'number' && Number.isFinite(prepGroundY)) {
      POV_CHAPTERS[1].eyePos[1] = prepGroundY + 1.38;
      POV_CHAPTERS[1].lookAt[1] = prepGroundY + 0.14;
    }
  }

  goToChapter(idx, options = {}) {
    const clamped = Math.max(0, Math.min(POV_CHAPTERS.length - 1, idx));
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
    const clampedP = Math.max(POV_CHAPTERS[2].t, Math.min(1, p));
    let i0 = 2;
    while (i0 < POV_CHAPTERS.length - 2 && clampedP > POV_CHAPTERS[i0 + 1].t) {
      i0++;
    }
    const a = POV_CHAPTERS[i0];
    const b = POV_CHAPTERS[i0 + 1];
    const s = smoothstep(a.t, b.t, clampedP);
    const surfU = a.surfU + (b.surfU - a.surfU) * s;
    const fpA = a.focalPoint;
    const fpB = b.focalPoint;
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
    const startIdx = worldStage === 'diorama' ? 0 : 2;
    const endIdx = worldStage === 'diorama' ? 1 : POV_CHAPTERS.length - 1;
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

    if (worldStage === 'diorama') {
      // Movimento tra 01 Studio (terrazza vista mare) e 02 Preparazione (battigia tavola)
      const s = smoothstep(c0.t, c1.t, Math.min(c1.t, p));
      this._eyePos.set(
        c0.eyePos[0] + (c1.eyePos[0] - c0.eyePos[0]) * s,
        c0.eyePos[1] + (c1.eyePos[1] - c0.eyePos[1]) * s,
        c0.eyePos[2] + (c1.eyePos[2] - c0.eyePos[2]) * s
      );
      this._lookTarget.set(
        c0.lookAt[0] + (c1.lookAt[0] - c0.lookAt[0]) * s,
        c0.lookAt[1] + (c1.lookAt[1] - c0.lookAt[1]) * s,
        c0.lookAt[2] + (c1.lookAt[2] - c0.lookAt[2]) * s
      );
      this._surfPos.set(this._eyePos.x, 0, this._eyePos.z);
      this._surfTan.set(0, 0, -1);

      return {
        progress: p,
        velocity: this.velocity,
        activeChapterIdx: this.activeChapterIdx,
        chapter: POV_CHAPTERS[this.activeChapterIdx],
        inWaterBlend: 0,
        prepBlend: s,
        studioBlend: 1 - s,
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
