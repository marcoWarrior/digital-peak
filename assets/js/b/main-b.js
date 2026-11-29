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
  resolveChapterIndex,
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
  if (document.documentElement.getAttribute('data-design') !== 'B') return;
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
    document.documentElement.setAttribute('data-b-fallback', '1');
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
    },
    onHotspot(key) {
      if (key === 'studio') {
        if (worldStage !== 'diorama' || (rig && rig.activeChapterIdx !== 0)) {
          navigateToChapter(0, () => povCam && povCam.setBinoculars(true));
        } else if (povCam) {
          povCam.setBinoculars(!povCam.binocularsActive);
        }
      } else if (key === 'prep') {
        navigateToChapter(1, () => povRig && povRig.triggerPrepAction());
      } else if (key === 'action') {
        navigateToChapter(2);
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
  const failedLandmarks = new Set();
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
    if (failedLandmarks.has(idx)) return null;
    const isl = COASTAL_ISLANDS[idx];
    try {
      if (idx === 0) {
        const lm0 = createLaunchLandmark(mats, isl.landmarkPos, profile, modelLoader, ({ sampleGroundY }) => {
          const studioY = sampleGroundY(0.0, -2.5, 1.78);
          const prepY = sampleGroundY(-3.45, -5.85, 0.22);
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
    } catch (err) {
      // Un landmark che fallisce non deve mai bloccare navigazione o render loop
      failedLandmarks.add(idx);
      if (window.console && console.warn) console.warn('[design-b] landmark', idx, 'non costruito:', err);
      return null;
    }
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

  function navigateToChapter(chapterTarget, afterSwapCb) {
    const clamped = resolveChapterIndex(chapterTarget);
    const ch = POV_CHAPTERS[clamped];
    const targetStage = ch.stage || (clamped <= 1 ? 'diorama' : 'surf');

    if (targetStage === worldStage) {
      // Stesso ambiente: riporta dolcemente il focus della camera sul soggetto 3D
      // della sezione scelta (es. Faro su Strategy, Robot su AI), lasciando poi
      // libertà totale di ruotare orizzontalmente!
      ensureLandmarkBuilt(ch.landmarkIdx);
      if (targetStage === 'surf') ensureLandmarkBuilt(ch.landmarkIdx + 1);
      if (povCam) povCam.focusOnTarget();
      rig.goToChapter(clamped, { immediate: false });
      const wpActive = shell.root.querySelector(`.dpb-wp-btn[data-chapter-idx="${clamped}"]`);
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

      const wpActive = shell.root.querySelector(`.dpb-wp-btn[data-chapter-idx="${clamped}"]`);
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
  // - Desktop/Notebook: click & drag (cursore grab/grabbing) 360° in baia, 180° in surf.
  // - Smartphone: drag a un dito in tutte le direzioni (yaw + pitch); non avanza mai le tappe.
  const pointer = { x: 0.5, y: 0.52 };
  let isDesktopDragging = false;
  let lastDesktopX = 0;
  let lastDesktopY = 0;

  // Gesture Hint: svanisce DEFINITIVAMENTE al primo input o a qualche grado di rotazione
  const gestureHintEl = document.getElementById('dpbGestureHint');
  let gestureHintDismissed = false;
  function dismissGestureHint() {
    if (gestureHintDismissed) return;
    gestureHintDismissed = true;
    if (gestureHintEl) {
      gestureHintEl.classList.add('is-dismissed');
      gestureHintEl.style.opacity = '0';
      gestureHintEl.style.pointerEvents = 'none';
    }
  }

  // Cursore dinamico (solo pointer: fine via CSS): grab sulla scena, grabbing durante il drag
  const rootEl = document.documentElement;
  rootEl.classList.add('dpb-pov-active');
  function setDragging(on) {
    shell.root.classList.toggle('is-dragging', on);
    rootEl.classList.toggle('dpb-pov-dragging', on);
  }

  const onPointerDown = (e) => {
    dismissGestureHint();
    if (e.pointerType === 'touch' || e.button !== 0) return;
    if (
      e.target &&
      e.target.closest &&
      e.target.closest('button, a, input, textarea, select, .dpb-hotspot, .dpb-card, .dpb-pov-card, .dpb-waypoints')
    ) {
      return;
    }
    isDesktopDragging = true;
    lastDesktopX = e.clientX;
    lastDesktopY = e.clientY;
    setDragging(true);
  };

  // Rilascio ovunque (anche fuori dal canvas/finestra) => il cursore torna sempre a grab
  const onPointerUp = () => {
    isDesktopDragging = false;
    setDragging(false);
  };
  const onWindowBlur = () => onPointerUp();

  const onPointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    pointer.x = Math.max(0, Math.min(1, e.clientX / Math.max(1, window.innerWidth)));
    pointer.y = Math.max(0, Math.min(1, 1 - e.clientY / Math.max(1, window.innerHeight)));
    const overHs = !!(e.target && e.target.closest && e.target.closest('.dpb-hotspot'));
    povCam.setHoveringHotspot(overHs);
    povCam.setPointerNormalized(pointer.x, pointer.y);
    if (isDesktopDragging) {
      // Pulsante rilasciato fuori dalla finestra senza evento: ripristina
      if (e.buttons === 0) {
        onPointerUp();
        return;
      }
      const dx = e.clientX - lastDesktopX;
      const dy = e.clientY - lastDesktopY;
      lastDesktopX = e.clientX;
      lastDesktopY = e.clientY;
      povCam.nudgeDesktopDrag(dx, dy, worldStage);
    }
  };
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  window.addEventListener('pointercancel', onPointerUp, { passive: true });
  window.addEventListener('blur', onWindowBlur);
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  let lastTouchX = null;
  let lastTouchY = null;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchFromCard = false;

  const onTouchStart = (e) => {
    dismissGestureHint();
    if (e.touches.length === 1) {
      // Ignora il drag sulla barra waypoint inferiore
      if (e.target && e.target.closest && e.target.closest('#dpbWaypoints')) {
        lastTouchX = null;
        lastTouchY = null;
        return;
      }
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      lastTouchX = touchStartX;
      lastTouchY = touchStartY;
      // Se il dito parte da una card, il verticale resta per scorrere il contenuto
      touchFromCard = !!(
        e.target &&
        e.target.closest &&
        e.target.closest('.dpb-card, .dpb-pov-card')
      );
    }
  };

  const onTouchMove = (e) => {
    if (e.touches.length !== 1 || lastTouchX === null) return;
    const cx = e.touches[0].clientX;
    const cy = e.touches[0].clientY;
    const dx = cx - lastTouchX;
    const dy = cy - lastTouchY;
    lastTouchX = cx;
    lastTouchY = cy;

    // Panning omnidirezionale sulla scena; da una card solo lo swipe orizzontale ruota.
    // In nessun caso il touch avanza o arretra le tappe.
    povCam.nudgeTouchLook(dx, touchFromCard ? 0 : dy, worldStage);
    pointer.x = Math.max(0, Math.min(1, cx / Math.max(1, window.innerWidth)));
  };

  const onTouchEnd = () => {
    lastTouchX = null;
    lastTouchY = null;
    touchFromCard = false;
  };

  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  window.addEventListener('touchcancel', onTouchEnd, { passive: true });

  // Tasto ESC chiude il binocolo
  const onKeyDown = (e) => {
    if (e.key === 'Escape' && povCam && povCam.binocularsActive) {
      povCam.setBinoculars(false);
    }
  };
  window.addEventListener('keydown', onKeyDown);

  // Link navbar superiore sulla Home (#home -> 01 Studio, #about -> 04 Strategy, #services -> 04 Strategy, #contact -> 09 The Peak)
  const onNavClick = (e) => {
    if (!rig) return;
    const anchor = e.target.closest('a[data-target], a.nav-logo[href="#home"]');
    if (!anchor) return;
    const target = anchor.getAttribute('data-target') || anchor.getAttribute('href');
    const navMap = { '#home': 0, '#about': 3, '#services': 3, '#contact': 8 };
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
    const hashMap = { '#about': 3, '#services': 3, '#contact': 8 };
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

  // Coordinate 3D dei 3 Hotspot nella Baia calibrate per cadere nella zona libera
  // del frustum sia su PC (16:9 con card a sinistra) sia su Smartphone (9:16)!
  const hotspotDefs = [
    { key: 'studio', pos: new THREE.Vector3(0.35, 3.35, -18.5) },
    { key: 'prep', pos: new THREE.Vector3(-0.85, 2.55, -9.8) },
    { key: 'action', pos: new THREE.Vector3(1.55, 2.25, -12.4) }
  ];
  const projVec = new THREE.Vector3();

  // Hotspot 3D (Binocolo / Tavola / Entra in Acqua) disattivati temporaneamente per dare
  // più risalto alle card Studio e Preparazione. Porta a true per riattivarli.
  const HOTSPOTS_ENABLED = false;

  function updateHotspots3D() {
    const hs = shell.hotspots;
    if (!hs || !hs.layer) return;
    const showLayer =
      HOTSPOTS_ENABLED && worldStage === 'diorama' && !(povCam && povCam.binocularsActive);
    hs.layer.style.display = showLayer ? 'block' : 'none';
    if (!showLayer) return;

    camera.updateMatrixWorld();
    const w = window.innerWidth;
    const h = window.innerHeight;

    for (let i = 0; i < hotspotDefs.length; i++) {
      const def = hotspotDefs[i];
      const el = hs[def.key];
      if (!el) continue;

      projVec.copy(def.pos).project(camera);
      const inFront = projVec.z > -1.0 && projVec.z < 0.995;
      const inBounds = Math.abs(projVec.x) < 0.94 && Math.abs(projVec.y) < 0.88;

      if (inFront && inBounds) {
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      } else {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      }
    }
  }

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
    // Qualche grado di rotazione manuale (~3.5°) spegne definitivamente il Gesture Hint
    if (!gestureHintDismissed && povCam.manualLookMagnitude > 0.06) dismissGestureHint();
    povRig.update(dt, elapsed, sampleState, camInfo.zoomBlend, carveInput, worldStage);

    // Transizione graduale al tramonto dorato-corallo avvicinandosi a 09 · The Peak
    const sunsetBlend =
      worldStage === 'surf'
        ? Math.max(0, Math.min(1, (sampleState.progress - 0.88) / 0.11))
        : 0;

    const focusPos = worldStage === 'surf' ? sampleState.boardPos : sampleState.eyePos;
    lights.update(focusPos, sunsetBlend);
    ocean.update(
      dt,
      elapsed,
      focusPos,
      sampleState.boardTan,
      worldStage === 'surf',
      povCam.binocularsActive || camInfo.zoomBlend > 0.25,
      sunsetBlend
    );
    sky.update(elapsed, camera.position, sunsetBlend);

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
    updateHotspots3D();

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
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      rootEl.classList.remove('dpb-pov-active', 'dpb-pov-dragging');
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
  if (next === 'B') bootDesignB();
  else teardownDesignB();
});
