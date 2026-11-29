// ─────────────────────────────────────────────────────────────────────────
//  main-b.js — Digital Peak · Design B "POV Coastal Experience (PBR)"
//  Esperienza 3D in Prima Persona attiva SOLO sulla Home Page (#home):
//  - Ambiente 1 ('diorama', 01 Studio & 02 Preparazione): Baia Diorama GLB
//    circondata da oceano e cielo, visuale libera a 360°, binocolo, tavola
//    GLB e mano realistica GLB per il wax. Le altre isole NON sono visibili.
//  - Ambiente 2 ('surf', 03 Azione -> 09 The Peak): attivato con transizione
//    rapida, visuale a 180° sulla tavola GLB (senza piedi) e stop calibrati
//    22–28 metri prima e a lato di ogni isola/baita.
//  - Zero avanzamento allo scroll verticale o rotella mouse: si naviga solo
//    cliccando destinazioni e punti della barra inferiore.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../vendor/three.module.min.js';
import { detectQualityProfile, AdaptiveScaler } from './core/quality.js';
import { createPBRMaterialLibrary } from './core/materials.js';
import { CoastalModelLoader } from './core/model-loader.js';
import { createRealisticRenderer } from './core/renderer.js';
import { PreloaderController } from './core/preloader.js';
import { FirstPersonCameraController } from './core/pov-camera.js';
import {
  COASTAL_ISLANDS,
  POV_CHAPTERS,
  createSurfSpline,
  PovScrollRig
} from './core/scroll-rig.js';
import { createRealisticLights } from './world/lights.js';
import { createRealisticSkyAndEnv } from './world/sky.js';
import { createRealisticOcean, sampleOceanHeight } from './world/ocean.js';
import { createFirstPersonRig } from './actor/pov-rig.js';
import { createSeagullFlock, createDistantCoastBackdrop } from './landmarks/_factory.js';
import { createLaunchLandmark } from './landmarks/01-launch.js';
import { createStrategyLandmark } from './landmarks/02-strategy.js';
import { createLeadGenLandmark } from './landmarks/03-leadgen.js';
import { createEcommerceLandmark } from './landmarks/04-ecommerce.js';
import { createAgenticAiLandmark } from './landmarks/05-agentic-ai.js';
import { createAutomationLandmark } from './landmarks/06-automation.js';
import { createPeakLandmark } from './landmarks/07-peak.js';
import { buildPovHomeShell, applyDesignBStrings } from './ui/panels.js';

const LANDMARK_BUILDERS = [
  createLaunchLandmark,
  createStrategyLandmark,
  createLeadGenLandmark,
  createEcommerceLandmark,
  createAgenticAiLandmark,
  createAutomationLandmark,
  createPeakLandmark
];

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
  if (document.documentElement.getAttribute('data-design') !== 'B-BACKUP') return;
  if (activeInstance) return;

  const isHomePage = !!document.getElementById('home');

  // 3D attivo SOLO sulla Home Page: sulle pagine interne chiude subito eventuale preloader ed esce
  if (!isHomePage) {
    const pre = document.getElementById('dpPreloader');
    if (pre && pre.parentNode) pre.parentNode.removeChild(pre);
    return;
  }

  const preloader = new PreloaderController();
  preloader.set(16);

  const profile = detectQualityProfile();

  if (!isWebGLSupported()) {
    document.documentElement.setAttribute('data-bb-fallback', '1');
    preloader.complete();
    return;
  }

  let rig = null;
  let povCam = null;
  let povRig = null;
  let worldStage = 'diorama'; // 'diorama' (01-02) | 'surf' (03-09)
  let stageSwapTimers = [];

  function clearSwapTimers() {
    while (stageSwapTimers.length > 0) {
      window.clearTimeout(stageSwapTimers.pop());
    }
  }

  const shell = buildPovHomeShell({
    onJumpChapter(chapterIdx) {
      navigateToChapter(chapterIdx);
    },
    onToggleBinoculars() {
      if (!povCam) return;
      if (worldStage !== 'diorama' || (rig && rig.activeChapterIdx !== 0)) {
        navigateToChapter(0, () => povCam.setBinoculars(true));
      } else {
        povCam.setBinoculars(!povCam.binocularsActive);
      }
    },
    onTriggerPrep() {
      if (worldStage !== 'diorama' || (rig && rig.activeChapterIdx !== 1)) {
        navigateToChapter(1, () => povRig && povRig.triggerPrepAction());
      } else if (povRig) {
        povRig.triggerPrepAction();
      }
    }
  });
  preloader.set(30);

  const { renderer, scene, camera, resize } = createRealisticRenderer(shell.canvas, profile);
  const scaler = new AdaptiveScaler(renderer, profile);
  const lights = createRealisticLights(scene, profile);
  const sky = createRealisticSkyAndEnv(renderer, scene, profile);
  preloader.set(48);

  const mats = createPBRMaterialLibrary(renderer, profile);
  const modelLoader = new CoastalModelLoader(renderer, profile);
  const ocean = createRealisticOcean(scene, profile, COASTAL_ISLANDS);
  povCam = new FirstPersonCameraController(camera, profile);
  povRig = createFirstPersonRig(scene, camera, mats, profile, modelLoader);
  const gulls = createSeagullFlock(scene, profile);
  preloader.set(66);

  // Due contenitori 3D mutuamente esclusivi per non sovraccaricare mai la scena:
  // 1) dioramaStageGroup -> visibile solo in 01 Studio e 02 Preparazione
  // 2) surfStageGroup    -> visibile solo da 03 Azione a 09 The Peak
  const dioramaStageGroup = new THREE.Group();
  const surfStageGroup = new THREE.Group();
  surfStageGroup.visible = false;
  scene.add(dioramaStageGroup, surfStageGroup);

  const landmarks = new Array(LANDMARK_BUILDERS.length).fill(null);
  let backdrop = null;
  let surfIdleScheduled = false;

  const spline = createSurfSpline();
  rig = new PovScrollRig(spline, profile);
  rig.init();

  function ensureBackdropBuilt() {
    if (backdrop) return;
    backdrop = createDistantCoastBackdrop(surfStageGroup, mats, COASTAL_ISLANDS);
  }

  function ensureLandmarkBuilt(idx) {
    if (idx < 0 || idx >= LANDMARK_BUILDERS.length || landmarks[idx]) return landmarks[idx];
    const isl = COASTAL_ISLANDS[idx];
    if (idx === 0) {
      const lm0 = createLaunchLandmark(mats, isl.landmarkPos, profile, modelLoader, ({ sampleGroundY }) => {
        const studioY = sampleGroundY(0.0, -2.5, 1.84);
        const prepY = sampleGroundY(-5.8, -6.5, 0.24);
        if (povRig) povRig.setPrepGroundY(prepY);
        if (rig) rig.setDioramaHeights(studioY, prepY);
      });
      dioramaStageGroup.add(lm0.group);
      landmarks[0] = lm0;
      return lm0;
    }

    const lm = LANDMARK_BUILDERS[idx](mats, isl.landmarkPos, profile, modelLoader);
    surfStageGroup.add(lm.group);
    landmarks[idx] = lm;
    return lm;
  }

  function scheduleRemainingSurfLandmarks() {
    if (surfIdleScheduled) return;
    surfIdleScheduled = true;
    const queue = [1, 2, 3, 4, 5, 6];
    const scheduleIdle = window.requestIdleCallback || ((cb) => window.setTimeout(cb, 60));
    const buildNext = () => {
      if (!activeInstance || queue.length === 0) return;
      ensureLandmarkBuilt(queue.shift());
      if (queue.length > 0) scheduleIdle(buildNext);
    };
    scheduleIdle(buildNext);
  }

  function applyWorldStage(nextStage) {
    worldStage = nextStage;
    dioramaStageGroup.visible = nextStage === 'diorama';
    surfStageGroup.visible = nextStage === 'surf';
    ocean.setStageIslands(nextStage);
    if (povCam) {
      povCam.setBinoculars(false);
      povCam.resetLookOffset();
    }
    if (nextStage === 'surf') {
      ensureBackdropBuilt();
      scheduleRemainingSurfLandmarks();
    }
  }

  function navigateToChapter(chapterIdx, afterSwapCb) {
    const clamped = Math.max(0, Math.min(POV_CHAPTERS.length - 1, chapterIdx));
    const ch = POV_CHAPTERS[clamped];
    const targetStage = ch.stage || (clamped <= 1 ? 'diorama' : 'surf');

    if (targetStage === worldStage) {
      // Stesso ambiente: movimento fluido sulla riva (01<->02) o surf lungo la spline (03..09)
      ensureLandmarkBuilt(ch.landmarkIdx);
      if (targetStage === 'surf') ensureLandmarkBuilt(ch.landmarkIdx + 1);
      rig.goToChapter(clamped, { immediate: false });
      const wpActive = shell.root.querySelector(`.dpbb-wp-btn[data-chapter-idx="${clamped}"]`);
      if (wpActive && typeof wpActive.scrollIntoView === 'function') {
        wpActive.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      }
      if (typeof afterSwapCb === 'function') afterSwapCb();
      return;
    }

    // Cambio ambiente ('diorama' <-> 'surf'): mostra rapido caricamento/transizione
    clearSwapTimers();
    shell.setStageTransition(true, targetStage);

    const t1 = window.setTimeout(() => {
      ensureLandmarkBuilt(ch.landmarkIdx);
      if (targetStage === 'surf') ensureLandmarkBuilt(ch.landmarkIdx + 1);
      applyWorldStage(targetStage);
      rig.goToChapter(clamped, { immediate: true });

      const wpActive = shell.root.querySelector(`.dpbb-wp-btn[data-chapter-idx="${clamped}"]`);
      if (wpActive && typeof wpActive.scrollIntoView === 'function') {
        wpActive.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      }
      if (typeof afterSwapCb === 'function') afterSwapCb();

      const t2 = window.setTimeout(() => {
        shell.setStageTransition(false, targetStage);
      }, 280);
      stageSwapTimers.push(t2);
    }, 220);
    stageSwapTimers.push(t1);
  }

  // Costruisce all'avvio SOLO la Baia Diorama (01-launch) così la GPU è leggerissima!
  const dioramaLm = ensureLandmarkBuilt(0);
  preloader.set(82);

  // Controlli Sguardo POV:
  // - Desktop/Notebook: mouse move (360° in baia, 180° in surf). Rotella mouse NON avanza.
  // - Smartphone: solo swipe laterale (X) muove la camera; swipe verticale NON avanza.
  const pointer = { x: 0.5, y: 0.52 };
  const onPointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    pointer.x = Math.max(0, Math.min(1, e.clientX / Math.max(1, window.innerWidth)));
    pointer.y = Math.max(0, Math.min(1, 1 - e.clientY / Math.max(1, window.innerHeight)));
    povCam.setPointerNormalized(pointer.x, pointer.y);
    const hint = document.getElementById('dpbbLookHint');
    if (hint) hint.classList.add('is-hidden');
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  let touchStartX = 0;
  let touchStartY = 0;
  let lastTouchX = null;
  let touchAxisLock = null; // 'x' | 'y' | null

  const onTouchStart = (e) => {
    if (e.touches.length === 1) {
      // Ignora lo swipe sulla barra waypoint inferiore
      if (e.target && e.target.closest && e.target.closest('#dpbbWaypoints')) {
        lastTouchX = null;
        touchAxisLock = null;
        return;
      }
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      lastTouchX = touchStartX;
      touchAxisLock = null;
    }
  };

  const onTouchMove = (e) => {
    if (e.touches.length !== 1 || lastTouchX === null) return;
    const cx = e.touches[0].clientX;
    const cy = e.touches[0].clientY;

    if (!touchAxisLock) {
      const adx = Math.abs(cx - touchStartX);
      const ady = Math.abs(cy - touchStartY);
      if (adx > 6 || ady > 6) {
        touchAxisLock = adx >= ady ? 'x' : 'y';
      }
    }

    const dx = cx - lastTouchX;
    lastTouchX = cx;

    // SOLO lo scorrimento laterale ('x') ruota la visuale; lo scroll verticale ('y') non fa nulla alla scena 3D!
    if (touchAxisLock === 'x') {
      povCam.nudgeTouchLook(dx, worldStage);
      pointer.x = Math.max(0, Math.min(1, cx / Math.max(1, window.innerWidth)));
      const hint = document.getElementById('dpbbLookHint');
      if (hint) hint.classList.add('is-hidden');
    }
  };

  const onTouchEnd = () => {
    lastTouchX = null;
    touchAxisLock = null;
  };

  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });

  // Tasto ESC chiude il binocolo
  const onKeyDown = (e) => {
    if (e.key === 'Escape' && povCam && povCam.binocularsActive) {
      povCam.setBinoculars(false);
    }
  };
  window.addEventListener('keydown', onKeyDown);

  // Link navbar superiore sulla Home (#home -> 01 Studio, #about -> 04 Strategy, #services -> 05 Lead Gen, #contact -> 09 The Peak)
  const onNavClick = (e) => {
    if (!rig) return;
    const anchor = e.target.closest('a[data-target], a.nav-logo[href="#home"]');
    if (!anchor) return;
    const target = anchor.getAttribute('data-target') || anchor.getAttribute('href');
    const navMap = { '#home': 0, '#about': 3, '#services': 4, '#contact': 8 };
    if (navMap[target] !== undefined) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const navLinks = document.getElementById('navLinks');
      const navToggle = document.getElementById('navToggle');
      const navOverlay = document.getElementById('navOverlay');
      if (navLinks && navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        if (navToggle) {
          navToggle.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
        if (navOverlay) navOverlay.classList.remove('open');
        document.body.style.overflow = '';
      }
      navigateToChapter(navMap[target]);
    }
  };
  document.addEventListener('click', onNavClick, true);

  const onLangChange = () =>
    applyDesignBStrings(shell.root, {
      binoculars: povCam && povCam.binocularsActive,
      worldStage
    });
  window.addEventListener('dp:lang', onLangChange);

  const onResize = () => {
    resize();
  };
  window.addEventListener('resize', onResize);

  if (window.location.hash) {
    const hashMap = { '#about': 3, '#services': 4, '#contact': 8 };
    const idx = hashMap[window.location.hash];
    if (idx !== undefined) {
      window.setTimeout(() => navigateToChapter(idx), 120);
    }
  }

  let assetsReady = false;
  Promise.race([
    Promise.all([
      dioramaLm && dioramaLm.readyPromise ? dioramaLm.readyPromise : Promise.resolve(),
      povRig && povRig.readyPromise ? povRig.readyPromise : Promise.resolve()
    ]),
    new Promise((res) => window.setTimeout(res, 3800))
  ]).then(() => {
    assetsReady = true;
    preloader.set(96);
    if (firstFrameDone) preloader.complete();
  });

  let rafId = 0;
  let running = true;
  let paused = document.hidden;
  let lastNow = performance.now();
  let elapsed = 0;
  let firstFrameDone = false;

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

    const carveInput = worldStage === 'surf' ? (pointer.x - 0.5) * 2.0 : 0;
    const carveLateralMeters = carveInput * (profile.isMobile ? 1.2 : 2.2);

    const sampleState = rig.sample(dt, sampleOceanHeight, elapsed, carveLateralMeters, worldStage);
    if (worldStage === 'surf') {
      const lIdx = sampleState.chapter.landmarkIdx;
      ensureLandmarkBuilt(lIdx);
      ensureLandmarkBuilt(lIdx + 1);
    }

    const camInfo = povCam.update(dt, elapsed, sampleState, carveInput, worldStage);
    povRig.update(dt, elapsed, sampleState, camInfo.zoomBlend, carveInput, worldStage);

    const focusPos = worldStage === 'surf' ? sampleState.boardPos : sampleState.eyePos;
    lights.update(focusPos);
    ocean.update(
      dt,
      elapsed,
      focusPos,
      sampleState.boardTan,
      worldStage === 'surf',
      povCam.binocularsActive || camInfo.zoomBlend > 0.25
    );
    sky.update(elapsed, camera.position);

    if (!profile.reducedMotion) {
      modelLoader.update(dt);
      gulls.update(elapsed);
      if (worldStage === 'surf') {
        if (backdrop) backdrop.update(elapsed);
        for (let i = 1; i < landmarks.length; i++) {
          if (landmarks[i] && typeof landmarks[i].update === 'function') {
            landmarks[i].update(elapsed, sampleState.boardPos);
          }
        }
      } else if (landmarks[0] && typeof landmarks[0].update === 'function') {
        landmarks[0].update(elapsed, sampleState.eyePos);
      }
    }

    shell.updateUI(sampleState, camInfo, {
      binoculars: povCam.binocularsActive,
      worldStage
    });

    renderer.render(scene, camera);

    if (!firstFrameDone) {
      firstFrameDone = true;
      if (assetsReady) preloader.complete();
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
      clearSwapTimers();
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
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
  if (next === 'B-BACKUP') bootDesignB();
  else teardownDesignB();
});
