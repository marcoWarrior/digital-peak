// ─────────────────────────────────────────────────────────────────────────
//  main-b.js — Digital Peak · Design B "Sunny Coast Realistic (PBR)"
//  Orchestratore ES Module: PBR procedurale, PMREM Environment Map,
//  ombre direzionali morbide localizzate, oceano Gerstner/FBM con risacca
//  sulle 7 isole, costruzione progressiva dei landmark e pagine interne 3D.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../vendor/three.module.min.js';
import { detectQualityProfile, AdaptiveScaler } from './core/quality.js';
import { createPBRMaterialLibrary } from './core/materials.js';
import { CoastalModelLoader } from './core/model-loader.js';
import { createRealisticRenderer } from './core/renderer.js';
import { PreloaderController } from './core/preloader.js';
import { COASTAL_STOPS, createCoastalSpline, ScrollRig } from './core/scroll-rig.js';
import { createRealisticLights } from './world/lights.js';
import { createRealisticSkyAndEnv } from './world/sky.js';
import { createRealisticOcean } from './world/ocean.js';
import { createRealisticSurfer } from './actor/surfer.js';
import { createSeagullFlock, createDistantCoastBackdrop } from './landmarks/_factory.js';
import { createLaunchLandmark } from './landmarks/01-launch.js';
import { createStrategyLandmark } from './landmarks/02-strategy.js';
import { createLeadGenLandmark } from './landmarks/03-leadgen.js';
import { createEcommerceLandmark } from './landmarks/04-ecommerce.js';
import { createAgenticAiLandmark } from './landmarks/05-agentic-ai.js';
import { createAutomationLandmark } from './landmarks/06-automation.js';
import { createPeakLandmark } from './landmarks/07-peak.js';
import {
  buildHomeExperienceShell,
  buildInnerExperienceShell,
  applyDesignBStrings
} from './ui/panels.js';

const LANDMARK_BUILDERS = [
  createLaunchLandmark,
  createStrategyLandmark,
  createLeadGenLandmark,
  createEcommerceLandmark,
  createAgenticAiLandmark,
  createAutomationLandmark,
  createPeakLandmark
];

function detectInnerStopIndex() {
  const p = window.location.pathname.toLowerCase();
  if (p.includes('strategia-marketing')) return 1;
  if (p.includes('lead-generation')) return 2;
  if (p.includes('ecommerce-cro')) return 3;
  if (p.includes('agentic-ai')) return 4;
  if (p.includes('marketing-automation')) return 5;
  if (p.includes('siti-web')) return 5;
  return 0;
}

function isWebGLSupported() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (_) {
    return false;
  }
}

let activeInstance = null;

function bootDesignB() {
  if (document.documentElement.getAttribute('data-design') !== 'B') return;
  if (activeInstance) return;

  const preloader = new PreloaderController();
  preloader.set(16);

  const profile = detectQualityProfile();
  const isHomePage = !!document.getElementById('home');

  if (!isWebGLSupported()) {
    document.documentElement.setAttribute('data-b-fallback', '1');
    preloader.complete();
    return;
  }

  let rig = null;
  let shell = null;

  if (isHomePage) {
    shell = buildHomeExperienceShell((stopIdx) => {
      ensureLandmarkBuilt(stopIdx);
      if (rig) rig.scrollToStop(stopIdx);
    });
  } else {
    shell = buildInnerExperienceShell();
  }
  preloader.set(30);

  const { renderer, scene, camera, resize } = createRealisticRenderer(shell.canvas, profile);
  const scaler = new AdaptiveScaler(renderer, profile);
  const lights = createRealisticLights(scene, profile);
  const sky = createRealisticSkyAndEnv(renderer, scene, profile);
  preloader.set(48);

  const mats = createPBRMaterialLibrary(renderer, profile);
  const modelLoader = new CoastalModelLoader(renderer, profile);
  const ocean = createRealisticOcean(scene, profile, COASTAL_STOPS);
  const surfer = createRealisticSurfer(scene, mats, profile, modelLoader);
  const gulls = createSeagullFlock(scene, profile);
  preloader.set(70);

  const landmarks = new Array(LANDMARK_BUILDERS.length).fill(null);

  function ensureLandmarkBuilt(idx) {
    if (idx < 0 || idx >= LANDMARK_BUILDERS.length || landmarks[idx]) return;
    const stop = COASTAL_STOPS[idx];
    const lm = LANDMARK_BUILDERS[idx](mats, stop.landmarkPos, profile, modelLoader);
    scene.add(lm.group);
    landmarks[idx] = lm;
  }

  let backdrop = null;
  let innerStopIdx = 0;

  if (isHomePage) {
    backdrop = createDistantCoastBackdrop(scene, mats, COASTAL_STOPS);
    ensureLandmarkBuilt(0);
    ensureLandmarkBuilt(1);
    preloader.set(90);

    const spline = createCoastalSpline();
    rig = new ScrollRig(spline, shell.scrollTrack, profile);
    rig.init();

    // Costruzione progressiva delle tappe 03..07 nei frame idle
    const queue = [2, 3, 4, 5, 6];
    const scheduleIdle = window.requestIdleCallback || ((cb) => window.setTimeout(cb, 50));
    const buildNext = () => {
      if (!activeInstance || queue.length === 0) return;
      ensureLandmarkBuilt(queue.shift());
      if (queue.length > 0) scheduleIdle(buildNext);
    };
    scheduleIdle(buildNext);
  } else {
    innerStopIdx = detectInnerStopIndex();
    ensureLandmarkBuilt(innerStopIdx);
    preloader.set(92);
  }

  const pointer = { x: 0.5, y: 0.5 };
  const onPointerMove = (e) => {
    pointer.x = Math.max(0, Math.min(1, e.clientX / Math.max(1, window.innerWidth)));
    pointer.y = Math.max(0, Math.min(1, 1 - e.clientY / Math.max(1, window.innerHeight)));
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const onNavClick = (e) => {
    if (!isHomePage || !rig) return;
    const anchor = e.target.closest('a[data-target], a.nav-logo[href="#home"]');
    if (!anchor) return;
    const target = anchor.getAttribute('data-target') || anchor.getAttribute('href');
    if (target === '#home') {
      e.preventDefault();
      e.stopImmediatePropagation();
      rig.scrollToStop(0);
    } else if (target === '#about') {
      e.preventDefault();
      e.stopImmediatePropagation();
      rig.scrollToStop(1);
    } else if (target === '#services') {
      e.preventDefault();
      e.stopImmediatePropagation();
      ensureLandmarkBuilt(2);
      rig.scrollToStop(2);
    } else if (target === '#contact') {
      e.preventDefault();
      e.stopImmediatePropagation();
      ensureLandmarkBuilt(6);
      rig.scrollToStop(6);
    }
  };
  document.addEventListener('click', onNavClick, true);

  const onLangChange = () => applyDesignBStrings(shell.root);
  window.addEventListener('dp:lang', onLangChange);

  const onResize = () => {
    resize();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  };
  window.addEventListener('resize', onResize);

  if (isHomePage && window.location.hash) {
    const h = window.location.hash;
    const map = { '#about': 1, '#services': 2, '#contact': 6 };
    if (map[h] !== undefined) {
      ensureLandmarkBuilt(map[h]);
      window.setTimeout(() => rig && rig.scrollToStop(map[h]), 120);
    }
  }

  let rafId = 0;
  let running = true;
  let paused = document.hidden;
  let lastNow = performance.now();
  let elapsed = 0;
  let firstFrameDone = false;

  const innerRoutePos = new THREE.Vector3();
  const innerRouteTan = new THREE.Vector3(0, 0, -1);

  function renderFrame(now) {
    if (!running || paused) {
      rafId = 0;
      return;
    }
    const dtMs = now - lastNow;
    lastNow = now;
    const dt = Math.min(0.05, Math.max(0.001, dtMs / 1000));
    if (!profile.reducedMotion) elapsed += dt;

    scaler.sample(dtMs);

    let surferWorldPos;
    let surferForward = innerRouteTan;

    if (isHomePage && rig) {
      const state = rig.update(dt, camera, pointer.x, pointer.y);
      ensureLandmarkBuilt(state.activeStopIdx);
      ensureLandmarkBuilt(state.activeStopIdx + 1);

      surferWorldPos = surfer.update(
        dt,
        elapsed,
        state.surferPos,
        state.surferTan,
        pointer.x,
        state.velocity
      );
      surferForward = state.surferTan;
      lights.update(surferWorldPos);
      shell.updateUI(state.progress, state.activeStopIdx);
    } else {
      const stop = COASTAL_STOPS[innerStopIdx];
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      const orbitAngle = -0.35 + scrollRatio * 0.95 + (pointer.x - 0.5) * 0.25;
      const dist = profile.isMobile ? 35 : 30;
      const lx = stop.landmarkPos[0];
      const lz = stop.landmarkPos[2];

      camera.position.set(
        lx + Math.sin(orbitAngle) * dist,
        8.6 + scrollRatio * 4.2 + (pointer.y - 0.5) * 1.6,
        lz + Math.cos(orbitAngle) * dist
      );
      camera.lookAt(lx, 4.2, lz);

      innerRoutePos.set(
        stop.route[0] + Math.sin(elapsed * 0.45) * 4.2,
        0,
        stop.route[2] + Math.cos(elapsed * 0.45) * 6.2
      );
      innerRouteTan.set(Math.cos(elapsed * 0.45), 0, -Math.sin(elapsed * 0.45)).normalize();
      surferWorldPos = surfer.update(dt, elapsed, innerRoutePos, innerRouteTan, pointer.x, 0.02);
      lights.update(surferWorldPos);
    }

    ocean.update(elapsed, surferWorldPos, surferForward);
    sky.update(elapsed, camera.position);
    if (!profile.reducedMotion) {
      modelLoader.update(dt);
      gulls.update(elapsed);
      if (backdrop) backdrop.update(elapsed);
      for (let i = 0; i < landmarks.length; i++) {
        if (landmarks[i] && typeof landmarks[i].update === 'function') {
          landmarks[i].update(elapsed, surferWorldPos);
        }
      }
    }

    renderer.render(scene, camera);

    if (!firstFrameDone) {
      firstFrameDone = true;
      preloader.complete();
    }

    rafId = window.requestAnimationFrame(renderFrame);
  }

  const onVisibilityChange = () => {
    paused = document.hidden;
    if (!paused && running && !rafId) {
      lastNow = performance.now();
      rafId = window.requestAnimationFrame(renderFrame);
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  activeInstance = {
    destroy() {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('dp:lang', onLangChange);
      document.removeEventListener('click', onNavClick, true);
      if (rig) rig.destroy();
      if (shell && shell.restoreForm) shell.restoreForm();
      if (shell && shell.root && shell.root.parentNode) {
        shell.root.parentNode.removeChild(shell.root);
      }
      modelLoader.dispose();
      sky.dispose();
      ocean.dispose();
      mats.dispose();
      renderer.dispose();
      activeInstance = null;
    }
  };

  rafId = window.requestAnimationFrame(renderFrame);
}

function teardownDesignB() {
  if (activeInstance) activeInstance.destroy();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootDesignB);
} else {
  bootDesignB();
}

window.addEventListener('dp:designchange', (e) => {
  const next = e && e.detail && e.detail.design;
  if (next === 'B') bootDesignB();
  else teardownDesignB();
});
