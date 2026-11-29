// ─────────────────────────────────────────────────────────────────────────
//  lights.js — Digital Peak · Design B "POV Coastal Experience (PBR)"
//  Luce dorata Golden Hour che si scalda progressivamente in un tramonto
//  ambrato-corallo quando si raggiunge 09 · The Peak.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

export const SUN_DIRECTION = new THREE.Vector3(0.32, 0.23, -0.92).normalize();
export const SUNSET_DIRECTION = new THREE.Vector3(0.18, 0.075, -0.981).normalize();

export function createRealisticLights(scene, profile) {
  const cHemiDay = new THREE.Color('#F3EBD8');
  const cHemiSunset = new THREE.Color('#FFD3B0');
  const cSunDay = new THREE.Color('#FFE4AC');
  const cSunSunset = new THREE.Color('#FFA860');
  const curSunDir = SUN_DIRECTION.clone();

  const hemi = new THREE.HemisphereLight('#F3EBD8', '#144D54', 0.92);
  scene.add(hemi);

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

  const fill = new THREE.DirectionalLight('#86BCC4', 0.55);
  fill.position.set(-48, 26, 42);
  scene.add(fill);

  function update(focusPos, sunsetBlend = 0) {
    const s = Math.max(0, Math.min(1, sunsetBlend));
    hemi.color.copy(cHemiDay).lerp(cHemiSunset, s);
    sun.color.copy(cSunDay).lerp(cSunSunset, s);
    sun.intensity = 2.75 + s * 0.35;
    curSunDir.copy(SUN_DIRECTION).lerp(SUNSET_DIRECTION, s).normalize();

    if (!focusPos) return;
    sun.target.position.set(focusPos.x, 2, focusPos.z - 8);
    sun.position.set(
      focusPos.x + curSunDir.x * 78,
      2 + curSunDir.y * 78,
      focusPos.z - 8 + curSunDir.z * 78
    );
    sun.target.updateMatrixWorld();
  }

  return { hemi, sun, fill, curSunDir, update };
}
