// ─────────────────────────────────────────────────────────────────────────
//  renderer.js — Digital Peak · Design A "Sunny Coast"
//  Setup WebGLRenderer Three.js leggero, tone mapping solare, fog costiera.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

export function createCoastalRenderer(canvas, profile) {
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
  renderer.toneMappingExposure = 1.08;
  // Nessuna shadow map costosa in tempo reale: usiamo luci baked-style + blob shadow
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#9EDAF2');
  scene.fog = new THREE.FogExp2('#C7EBFA', 0.0042);

  const camera = new THREE.PerspectiveCamera(
    profile.isMobile ? 58 : 48,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.5,
    620
  );
  camera.position.set(0, 6, 16);

  function resize() {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.fov = w <= 860 ? 58 : 48;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  return { renderer, scene, camera, resize };
}
