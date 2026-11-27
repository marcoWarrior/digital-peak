// ─────────────────────────────────────────────────────────────────────────
//  renderer.js — Digital Peak · Design B "Sunny Coast Realistic (PBR)"
//  WebGLRenderer fisico calibrato sulla Golden Hour mediterranea:
//  ACESFilmicToneMapping, PCFSoftShadowMap e foschia dorata d'orizzonte.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

export const FOG_COLOR = '#E2DEC8';
export const FOG_DENSITY = 0.0034;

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

  const camera = new THREE.PerspectiveCamera(
    profile.isMobile ? 56 : 45,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.5,
    680
  );
  camera.position.set(0, 6, 16);

  function resize() {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.fov = w <= 860 ? 56 : 45;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  return { renderer, scene, camera, resize };
}
