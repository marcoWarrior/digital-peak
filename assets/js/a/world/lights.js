// ─────────────────────────────────────────────────────────────────────────
//  lights.js — Digital Peak · Design A "Sunny Coast"
//  Illuminazione solare naturale (zero shadow map realtime):
//  Hemisphere sky/sea + luce solare calda + luce di rimbalzo turchese.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

export function createCoastalLights(scene) {
  const hemi = new THREE.HemisphereLight('#DDF4FF', '#1F8EB2', 1.15);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#FFF5DC', 1.85);
  sun.position.set(60, 95, 45);
  scene.add(sun);

  // Luce di riempimento tiepida dalla costa per valorizzare le facce in ombra
  const bounce = new THREE.DirectionalLight('#9BE5F8', 0.45);
  bounce.position.set(-50, 28, -40);
  scene.add(bounce);

  return { hemi, sun, bounce };
}
