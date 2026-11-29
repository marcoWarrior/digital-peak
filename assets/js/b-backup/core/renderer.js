// ─────────────────────────────────────────────────────────────────────────
//  renderer.js — Digital Peak · Design B "POV Coastal Experience (PBR)"
//  WebGLRenderer fisico calibrato sulla Golden Hour mediterranea:
//  Camera POV (FOV 50°, near 0.08 per props in 1ª persona senza clipping),
//  ACESFilmicToneMapping, PCFSoftShadowMap e foschia dorata d'orizzonte.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

export const FOG_COLOR = '#E2DEC8';
export const FOG_DENSITY = 0.0034;
export const BASE_POV_FOV_DESKTOP = 50;
export const BASE_POV_FOV_MOBILE = 56;

export function createRealisticRenderer(canvas, profile) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: profile.antialias,
    alpha: false,
    powerPreference: 'high-performance',
    stencil: false
  });

  const initialDpr = Math.min(window.devicePixelRatio || 1, profile.dprMax);
  renderer.setPixelRatio(initialDpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  renderer.shadowMap.enabled = profile.shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#CED9D2');
  scene.fog = new THREE.FogExp2(FOG_COLOR, FOG_DENSITY);

  const baseFov = profile.isMobile ? BASE_POV_FOV_MOBILE : BASE_POV_FOV_DESKTOP;
  const camera = new THREE.PerspectiveCamera(
    baseFov,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.08,
    650
  );
  camera.rotation.order = 'YXZ';
  camera.userData.baseFov = baseFov;
  camera.position.set(12.2, 3.26, -9.0);

  function resize() {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.userData.baseFov = w <= 860 ? BASE_POV_FOV_MOBILE : BASE_POV_FOV_DESKTOP;
    if (!camera.userData.zoomActive) {
      camera.fov = camera.userData.baseFov;
    }
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  return { renderer, scene, camera, resize };
}
