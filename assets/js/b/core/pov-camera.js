// ─────────────────────────────────────────────────────────────────────────
//  pov-camera.js — Digital Peak · Design B "POV Coastal Experience (PBR)"
//  Telecamera immersiva in Prima Persona:
//  - Desktop/PC: trascinamento mouse (click & drag) per ruotare liberamente a
//    360° nella Baia (180° in Surf) + leggerissimo micro-parallasse al solo
//    movimento del cursore (così gli hotspot 3D restano fermi e cliccabili!).
//  - Smartphone: swipe orizzontale con un dito per ruotare a 360° / 180°.
//  - Auto-focus morbido: cliccando una qualsiasi tappa (es. Strategy, AI),
//    l'offset di rotazione manuale rientra dolcemente a 0 per inquadrare
//    subito la struttura 3D di riferimento, lasciando poi libertà totale!
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

export class FirstPersonCameraController {
  constructor(camera, profile) {
    this.camera = camera;
    this.profile = profile;

    this.inputMode = 'pointer'; // 'pointer' | 'touch'
    this.lookInputX = 0;        // [-1..+1] micro-parallasse cursore su PC
    this.lookInputY = 0;        // [-1..+1] inclinazione verticale cursore su PC
    this.dragYawRad = 0;        // rotazione libera 360°/180° trascinando col mouse su PC
    this.dragPitchRad = 0;      // inclinazione verticale trascinando col mouse su PC
    this.touchYawRad = 0;       // rotazione libera 360°/180° con swipe orizzontale su smartphone
    this.touchPitchRad = 0;     // inclinazione verticale con trascinamento a un dito su smartphone
    this.hoveringHotspot = false;

    this.binocularsActive = false;
    this.zoomBlend = 0;

    this.smoothBaseYaw = 0;
    this.smoothYawOffset = 0;
    this.smoothLookY = 0;
    this.currentYaw = 0;
    this.currentPitch = 0;
    this.currentRoll = 0;
    this.initialized = false;

    this._dir = new THREE.Vector3();
  }

  setPointerNormalized(nx, ny) {
    this.inputMode = 'pointer';
    this.lookInputX = (nx - 0.5) * 2.0;
    this.lookInputY = (ny - 0.5) * 2.0;
  }

  setHoveringHotspot(hovering) {
    this.hoveringHotspot = !!hovering;
  }

  nudgeDesktopDrag(dxPx, dyPx = 0, worldStage = 'diorama') {
    this.inputMode = 'pointer';
    // Trascinando su PC si esplora l'intero 360° nella baia e 180° (+-90°) in mare
    this.dragYawRad -= dxPx * 0.0058;
    this.dragPitchRad = Math.max(-0.75, Math.min(0.42, this.dragPitchRad - dyPx * 0.0042));
    if (worldStage !== 'diorama') {
      const halfPi = Math.PI * 0.5;
      this.dragYawRad = Math.max(-halfPi, Math.min(halfPi, this.dragYawRad));
    }
  }

  nudgeTouchLook(dxPx, dyPx = 0, worldStage = 'diorama') {
    this.inputMode = 'touch';
    const sens = 0.0064;
    this.touchYawRad -= dxPx * sens;
    // Panning omnidirezionale: il trascinamento verticale inclina lo sguardo (mai la tappa)
    this.touchPitchRad = Math.max(-0.75, Math.min(0.42, this.touchPitchRad - dyPx * 0.0046));
    if (worldStage !== 'diorama') {
      const halfPi = Math.PI * 0.5;
      this.touchYawRad = Math.max(-halfPi, Math.min(halfPi, this.touchYawRad));
    }
  }

  // Riporta dolcemente lo sguardo sul soggetto della tappa appena selezionata
  // (senza scatto brusco: smoothYawOffset sfuma morbido verso 0!)
  focusOnTarget() {
    this.touchYawRad = 0;
    this.touchPitchRad = 0;
    this.dragYawRad = 0;
    this.dragPitchRad = 0;
  }

  resetLookOffset() {
    this.touchYawRad = 0;
    this.touchPitchRad = 0;
    this.dragYawRad = 0;
    this.dragPitchRad = 0;
    this.smoothYawOffset = 0;
  }

  // Rotazione manuale corrente (rad) usata per spegnere il Gesture Hint
  get manualLookMagnitude() {
    return Math.max(
      Math.abs(this.dragYawRad),
      Math.abs(this.dragPitchRad),
      Math.abs(this.touchYawRad),
      Math.abs(this.touchPitchRad)
    );
  }

  setBinoculars(active) {
    this.binocularsActive = !!active;
    this.camera.userData.zoomActive = this.binocularsActive;
  }

  update(dt, time, sampleState, carveInput, worldStage = 'diorama') {
    if (this.binocularsActive && sampleState.activeChapterIdx !== 0) {
      this.setBinoculars(false);
    }

    if (worldStage !== 'diorama') {
      const limit = Math.PI * 0.5;
      if (this.inputMode === 'touch') {
        while (this.touchYawRad > Math.PI) this.touchYawRad -= Math.PI * 2;
        while (this.touchYawRad < -Math.PI) this.touchYawRad += Math.PI * 2;
        this.touchYawRad = Math.max(-limit, Math.min(limit, this.touchYawRad));
      } else {
        while (this.dragYawRad > Math.PI) this.dragYawRad -= Math.PI * 2;
        while (this.dragYawRad < -Math.PI) this.dragYawRad += Math.PI * 2;
        this.dragYawRad = Math.max(-limit, Math.min(limit, this.dragYawRad));
      }
    }

    // 1. Zoom ottico Binocolo (FOV 50° <-> 22°)
    const targetZoom = this.binocularsActive ? 1.0 : 0.0;
    const zoomSpeed = this.profile.reducedMotion ? 1 : Math.min(1, dt * 6.0);
    const prevZoom = this.zoomBlend;
    this.zoomBlend += (targetZoom - this.zoomBlend) * zoomSpeed;

    const baseFov = this.camera.userData.baseFov || 50;
    const nextFov = baseFov + (22 - baseFov) * this.zoomBlend;
    if (Math.abs(nextFov - this.camera.fov) > 0.02 || Math.abs(prevZoom - this.zoomBlend) > 0.001) {
      this.camera.fov = nextFov;
      this.camera.updateProjectionMatrix();
    }

    // 2. Direzione base dello sguardo (punta già alla struttura 3D di riferimento!)
    this._dir.subVectors(sampleState.lookTarget, sampleState.eyePos).normalize();
    const baseYaw = Math.atan2(-this._dir.x, -this._dir.z);
    const basePitch = Math.asin(Math.max(-0.95, Math.min(0.95, this._dir.y)));

    // 3. Calcolo rotazione libera utente:
    //    - Su PC: dragYawRad permette l'intero 360°/180°, mentre il semplice movimento
    //      del cursore aggiunge solo un micro-parallasse morbido (+-4.5°, azzerato sugli
    //      hotspot così i pulsanti 3D non "scappano" mai dal mouse!).
    //    - Su Smartphone: touchYawRad ruota liberamente con lo swipe orizzontale.
    const zoomDamp = 1.0 - this.zoomBlend * 0.55;
    const hoverScale = this.hoveringHotspot ? 0.0 : 1.0;
    const subtleHoverYaw = -this.lookInputX * 0.08 * hoverScale * zoomDamp;

    const targetYawOffset =
      this.inputMode === 'touch'
        ? this.touchYawRad * zoomDamp
        : this.dragYawRad * zoomDamp + subtleHoverYaw;

    const lookLerp = this.profile.reducedMotion ? 1 : Math.min(1, dt * 7.5);
    let dOffset = targetYawOffset - this.smoothYawOffset;
    if (worldStage === 'diorama') {
      // Evita salti oltre +-PI quando si ruota di multipli di 360°
      while (dOffset > Math.PI) dOffset -= Math.PI * 2;
      while (dOffset < -Math.PI) dOffset += Math.PI * 2;
    }
    this.smoothYawOffset += dOffset * lookLerp;
    this.smoothLookY += (this.lookInputY - this.smoothLookY) * lookLerp;

    let pitchOffset = 0;
    if (this.inputMode !== 'touch') {
      const hoverPitch =
        worldStage === 'surf'
          ? (this.smoothLookY >= 0 ? this.smoothLookY * 0.18 : this.smoothLookY * 0.58)
          : this.smoothLookY * 0.07 * hoverScale;
      pitchOffset = (this.dragPitchRad + hoverPitch) * zoomDamp;
    } else {
      pitchOffset = this.touchPitchRad * zoomDamp;
    }

    const targetPitch = Math.max(-1.02, Math.min(0.65, basePitch + pitchOffset));

    // 4. Head-bobbing naturale + rollio in surfata
    let bobX = 0;
    let bobY = 0;
    let targetRoll = 0;

    if (!this.profile.reducedMotion) {
      if (worldStage === 'diorama') {
        const breathAmp = (1 - this.zoomBlend * 0.65) * 0.018;
        bobY = Math.sin(time * 1.45) * breathAmp;
        bobX = Math.cos(time * 0.75) * breathAmp * 0.55;
        targetRoll = Math.sin(time * 0.9) * 0.005;
      } else {
        const speedBoost = Math.min(1, Math.abs(sampleState.velocity) * 14);
        bobY = Math.sin(time * 3.1) * (0.026 + speedBoost * 0.026);
        targetRoll = -carveInput * 0.12 + Math.sin(time * 2.1) * 0.014;
      }
    }

    this.camera.position.set(
      sampleState.eyePos.x + bobX,
      sampleState.eyePos.y + bobY,
      sampleState.eyePos.z
    );

    if (!this.initialized) {
      this.smoothBaseYaw = baseYaw;
      this.currentPitch = targetPitch;
      this.currentRoll = targetRoll;
      this.initialized = true;
    } else {
      let dBase = baseYaw - this.smoothBaseYaw;
      while (dBase > Math.PI) dBase -= Math.PI * 2;
      while (dBase < -Math.PI) dBase += Math.PI * 2;
      const rotLerp = this.profile.reducedMotion ? 1 : Math.min(1, dt * 8.5);
      this.smoothBaseYaw += dBase * rotLerp;
      this.currentPitch += (targetPitch - this.currentPitch) * rotLerp;
      this.currentRoll += (targetRoll - this.currentRoll) * rotLerp;
    }

    this.currentYaw = this.smoothBaseYaw + this.smoothYawOffset;
    this.camera.rotation.set(this.currentPitch, this.currentYaw, this.currentRoll, 'YXZ');

    const headingDeg = (((-this.currentYaw * 180) / Math.PI) % 360 + 360) % 360;

    return {
      zoomBlend: this.zoomBlend,
      headingDeg,
      pitchDeg: (this.currentPitch * 180) / Math.PI
    };
  }
}
