// ─────────────────────────────────────────────────────────────────────────
//  pov-camera.js — Digital Peak · Design B "POV Coastal Experience (PBR)"
//  Telecamera immersiva in Prima Persona:
//  - 360° completi orizzontali nella Baia Diorama (01 Studio & 02 Preparazione)
//    per ammirare spiaggia, bar, casetta, piscina e scogliera
//  - 180° orizzontali in mare (03 Azione & tappe 04..09) con pitch in basso
//    per vedere la tavola GLB sull'acqua
//  - Su smartphone: solo lo swipe orizzontale ruota la visuale (nessun avanzamento
//    allo scroll verticale); su desktop: movimento fluido col mouse.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

export class FirstPersonCameraController {
  constructor(camera, profile) {
    this.camera = camera;
    this.profile = profile;

    this.inputMode = 'pointer'; // 'pointer' | 'touch'
    this.lookInputX = 0;        // [-1..+1] per mouse desktop
    this.lookInputY = 0;        // [-1..+1] per mouse desktop
    this.touchYawRad = 0;       // angolo yaw accumulato su touch (libero 360° in baia, +-90° in mare)

    this.binocularsActive = false;
    this.zoomBlend = 0; // 0 = FOV normale 50°, 1 = Zoom binocolo 22°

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
    // nx: 0 (bordo sinistro) .. 1 (bordo destro)
    // ny: 0 (basso schermo -> guarda in giù) .. 1 (alto schermo -> guarda in su)
    this.lookInputX = (nx - 0.5) * 2.0;
    this.lookInputY = (ny - 0.5) * 2.0;
  }

  nudgeTouchLook(dxPx, worldStage = 'diorama') {
    this.inputMode = 'touch';
    // Trascinando il dito a destra/sinistra ruota lo sguardo orizzontalmente
    const sens = 0.0062;
    this.touchYawRad -= dxPx * sens;
    if (worldStage !== 'diorama') {
      // In mare (03 Azione e baie 04..09): limitato a +-90° (180° totali)
      const halfPi = Math.PI * 0.5;
      this.touchYawRad = Math.max(-halfPi, Math.min(halfPi, this.touchYawRad));
    }
  }

  resetLookOffset() {
    this.touchYawRad = 0;
    this.smoothYawOffset = 0;
  }

  setBinoculars(active) {
    this.binocularsActive = !!active;
    this.camera.userData.zoomActive = this.binocularsActive;
  }

  update(dt, time, sampleState, carveInput, worldStage = 'diorama') {
    // Abbassa automaticamente il binocolo se si esce dallo Step 01 Studio
    if (this.binocularsActive && sampleState.activeChapterIdx !== 0) {
      this.setBinoculars(false);
    }

    // Se in modalità touch passiamo dalla baia 360° al mare 180°, rientriamo dolcemente nei +-90°
    if (worldStage !== 'diorama' && this.inputMode === 'touch') {
      while (this.touchYawRad > Math.PI) this.touchYawRad -= Math.PI * 2;
      while (this.touchYawRad < -Math.PI) this.touchYawRad += Math.PI * 2;
      const limit = Math.PI * 0.5;
      this.touchYawRad = Math.max(-limit, Math.min(limit, this.touchYawRad));
    }

    // 1. Interpolazione zoom ottico Binocolo (FOV 50° <-> 22°)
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

    // 2. Direzione base dello sguardo dal capitolo corrente
    this._dir.subVectors(sampleState.lookTarget, sampleState.eyePos).normalize();
    const baseYaw = Math.atan2(-this._dir.x, -this._dir.z);
    const basePitch = Math.asin(Math.max(-0.95, Math.min(0.95, this._dir.y)));

    // 3. Free-look orizzontale:
    //    - Baia Diorama (01 Studio & 02 Preparazione): +-180° = 360° completi!
    //    - Surf & Baie (03..09): +-90° = 180° frontali!
    const zoomDamp = 1.0 - this.zoomBlend * 0.55;
    const maxDesktopYaw = (worldStage === 'diorama' ? Math.PI : Math.PI * 0.5) * zoomDamp;

    const targetYawOffset =
      this.inputMode === 'touch'
        ? this.touchYawRad * zoomDamp
        : -this.lookInputX * maxDesktopYaw;

    const lookLerp = this.profile.reducedMotion ? 1 : Math.min(1, dt * 7.5);
    this.smoothYawOffset += (targetYawOffset - this.smoothYawOffset) * lookLerp;
    this.smoothLookY += (this.lookInputY - this.smoothLookY) * lookLerp;

    // Pitch verticale su desktop (fino a -46° verso il basso per vedere la tavola GLB in acqua)
    const pitchOffset =
      this.inputMode === 'touch'
        ? 0
        : this.smoothLookY >= 0
          ? this.smoothLookY * 0.36 * zoomDamp
          : this.smoothLookY * 0.8 * zoomDamp;

    const targetPitch = Math.max(-1.02, Math.min(0.65, basePitch + pitchOffset));

    // 4. Head-bobbing naturale + rollio idrodinamico in surfata
    let bobX = 0;
    let bobY = 0;
    let targetRoll = 0;

    if (!this.profile.reducedMotion) {
      if (worldStage === 'diorama') {
        const breathAmp = (1 - this.zoomBlend * 0.65) * 0.02;
        bobY = Math.sin(time * 1.45) * breathAmp;
        bobX = Math.cos(time * 0.75) * breathAmp * 0.55;
        targetRoll = Math.sin(time * 0.9) * 0.006;
      } else {
        const speedBoost = Math.min(1, Math.abs(sampleState.velocity) * 14);
        bobY = Math.sin(time * 3.1) * (0.028 + speedBoost * 0.028);
        targetRoll = -carveInput * 0.14 + Math.sin(time * 2.1) * 0.016;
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
      const rotLerp = this.profile.reducedMotion ? 1 : Math.min(1, dt * 9.0);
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
