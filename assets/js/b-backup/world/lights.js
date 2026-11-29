// ─────────────────────────────────────────────────────────────────────────
//  lights.js — Digital Peak · Design B "Sunny Coast Realistic (PBR)"
//  Luce dorata radente (Golden Hour dietro The Peak) con ombre direzionali
//  morbide localizzate che seguono surfista e landmark attivo.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

// Sole basso e caldo sull'orizzonte verso The Peak (destra-fondo come reference)
export const SUN_DIRECTION = new THREE.Vector3(0.32, 0.23, -0.92).normalize();

export function createRealisticLights(scene, profile) {
  // Rimbalzo fisico cielo pallido caldo / mare verde smeraldo-ottanio
  const hemi = new THREE.HemisphereLight('#F3EBD8', '#144D54', 0.92);
  scene.add(hemi);

  // Luce solare calda Golden Hour con shadow frustum localizzato
  const sun = new THREE.DirectionalLight('#FFE4AC', 2.75);
  sun.position.set(SUN_DIRECTION.x * 85, SUN_DIRECTION.y * 85, SUN_DIRECTION.z * 85);

  if (profile.shadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.width = profile.shadowMapSize;
    sun.shadow.mapSize.height = profile.shadowMapSize;
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 195;
    const d = 44;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.045;
  }

  scene.add(sun);
  scene.add(sun.target);

  // Fill azzurro-mare morbido sul lato in ombra per scolpire i rilievi rocciosi
  const fill = new THREE.DirectionalLight('#86BCC4', 0.55);
  fill.position.set(-48, 26, 42);
  scene.add(fill);

  function update(focusPos) {
    if (!focusPos) return;
    sun.target.position.set(focusPos.x, 2, focusPos.z - 8);
    sun.position.set(
      focusPos.x + SUN_DIRECTION.x * 78,
      2 + SUN_DIRECTION.y * 78,
      focusPos.z - 8 + SUN_DIRECTION.z * 78
    );
    sun.target.updateMatrixWorld();
  }

  return { hemi, sun, fill, update };
}
