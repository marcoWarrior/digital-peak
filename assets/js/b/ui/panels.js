// ─────────────────────────────────────────────────────────────────────────
//  panels.js — Digital Peak · Design B "POV Coastal Experience (PBR)"
//  UX/UI POV Desktop + Mobile Responsive:
//  - Card Step (Studio, Preparazione, Azione) posizionate lateralmente a
//    sinistra su PC e in basso su smartphone
//  - Tutte le card (01..09) riducibili a pillola compatta e riapribili con
//    animazione fluida e feedback visivo moderno
//  - 3 Hotspot 3D cliccabili sia da PC sia da smartphone (nessun overlay
//    invisibile davanti a essi!)
//  - Barra inferiore a 2 modalità (3 Step in baia | Bussola sezioni in mare)
// ─────────────────────────────────────────────────────────────────────────
import { POV_CHAPTERS } from '../core/scroll-rig.js';

const B_I18N = {
  it: {
    b_look_desktop_bay: '↔ Trascina per guardarti intorno (360°)',
    b_look_mobile_bay: '👆 Scorri con un dito per guardarti intorno',
    b_look_desktop_surf: '↔ Trascina per guardarti intorno (180°)',
    b_look_mobile_surf: '👆 Scorri in orizzontale per guardarti intorno',
    b_step1_kicker: '01 · STUDIO',
    b_step2_kicker: '02 · PREPARAZIONE',
    b_step3_kicker: '03 · AZIONE',
    b_bino_on: '🔭 Usa il Binocolo',
    b_bino_off: '✕ Abbassa Binocolo',
    b_prep_btn: '🏄 Prepara la Tavola',
    b_prep_done: '✓ Tavola Pronta',
    b_enter_water: '🌊 Entra in Acqua',
    b_forward: 'Avanti →',
    b_back_bay: '← Baia',
    b_prev_bay: '← Indietro',
    b_next_bay: 'Avanti →',
    b_card_min: 'Riduci',
    b_card_open: 'Apri',
    b_gh_desktop: 'Tieni cliccato e trascina per esplorare a 360°',
    b_gh_touch: 'Trascina con un dito per esplorare intorno a te',
    b_hs_studio: '01 · Binocolo',
    b_hs_prep: '02 · Tavola',
    b_hs_action: '03 · Entra in Acqua',
    b_trans_surf: 'INGRESSO IN MARE APERTO · SURF POV',
    b_trans_bay: 'RIENTRO ALLA BAIA DI PARTENZA',
    b_bino_scan: 'SCANSIONE CORRENTI MARINE · CLUSTER AD ALTA RESA ATTIVO',
    b_bays: {
      3: 'Il Promontorio del Faro',
      4: 'Il Porto Commerciale',
      5: 'La Baia del Mercato',
      6: 'Lo Scoglio del Robot AI',
      7: 'I Cantieri & Le Chiuse',
      8: 'Tramonto sull\'Orizzonte & Delfini'
    }
  },
  en: {
    b_look_desktop_bay: '↔ Drag to look around (360°)',
    b_look_mobile_bay: '👆 Swipe with one finger to look around',
    b_look_desktop_surf: '↔ Drag to look around (180°)',
    b_look_mobile_surf: '👆 Swipe horizontally to look around',
    b_step1_kicker: '01 · RESEARCH',
    b_step2_kicker: '02 · PREPARATION',
    b_step3_kicker: '03 · ACTION',
    b_bino_on: '🔭 Use Binoculars',
    b_bino_off: '✕ Lower Binoculars',
    b_prep_btn: '🏄 Prepare Surfboard',
    b_prep_done: '✓ Board Ready',
    b_enter_water: '🌊 Enter the Water',
    b_forward: 'Next →',
    b_back_bay: '← Bay',
    b_prev_bay: '← Back',
    b_next_bay: 'Next →',
    b_card_min: 'Minimize',
    b_card_open: 'Open',
    b_gh_desktop: 'Click and hold, then drag to explore in 360°',
    b_gh_touch: 'Drag with one finger to explore around you',
    b_hs_studio: '01 · Binoculars',
    b_hs_prep: '02 · Surfboard',
    b_hs_action: '03 · Enter Water',
    b_trans_surf: 'ENTERING OPEN OCEAN · SURF POV',
    b_trans_bay: 'RETURNING TO STARTING BAY',
    b_bino_scan: 'OCEAN CURRENT SCAN · HIGH-YIELD CLUSTER DETECTED',
    b_bays: {
      3: 'Lighthouse Headland',
      4: 'Commercial Harbor',
      5: 'Seaside Market Bay',
      6: 'AI Navigator Islet',
      7: 'Shipyards & Smart Locks',
      8: 'Golden Sunset & Dolphin Pod'
    }
  },
  es: {
    b_look_desktop_bay: '↔ Arrastra para mirar alrededor (360°)',
    b_look_mobile_bay: '👆 Desliza con un dedo para mirar alrededor',
    b_look_desktop_surf: '↔ Arrastra para mirar alrededor (180°)',
    b_look_mobile_surf: '👆 Desliza horizontalmente para mirar',
    b_step1_kicker: '01 · ESTUDIO',
    b_step2_kicker: '02 · PREPARACIÓN',
    b_step3_kicker: '03 · ACCIÓN',
    b_bino_on: '🔭 Usar Prismáticos',
    b_bino_off: '✕ Bajar Prismáticos',
    b_prep_btn: '🏄 Preparar la Tabla',
    b_prep_done: '✓ Tabla Lista',
    b_enter_water: '🌊 Entrar al Agua',
    b_forward: 'Siguiente →',
    b_back_bay: '← Bahía',
    b_prev_bay: '← Atrás',
    b_next_bay: 'Siguiente →',
    b_card_min: 'Minimizar',
    b_card_open: 'Abrir',
    b_gh_desktop: 'Mantén pulsado y arrastra para explorar en 360°',
    b_gh_touch: 'Arrastra con un dedo para explorar a tu alrededor',
    b_hs_studio: '01 · Prismáticos',
    b_hs_prep: '02 · Tabla',
    b_hs_action: '03 · Entrar al Agua',
    b_trans_surf: 'ENTRANDO AL MAR ABIERTO · SURF POV',
    b_trans_bay: 'REGRESANDO A LA BAHÍA INICIAL',
    b_bino_scan: 'ESCANEO DE CORRIENTES · CLÚSTER DE ALTO RENDIMIENTO',
    b_bays: {
      3: 'El Promontorio del Faro',
      4: 'El Puerto Comercial',
      5: 'La Bahía del Mercado',
      6: 'El Islote del Robot IA',
      7: 'Astilleros y Esclusas',
      8: 'Atardecer Dorado y Delfines'
    }
  }
};

const COMPASS_BAY_LABELS = {
  3: 'Strategy',
  4: 'Lead Gen',
  5: 'Ecommerce',
  6: 'AI',
  7: 'Automation',
  8: 'The Peak'
};

const CARDINALS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

function getLang() {
  try {
    return localStorage.getItem('dp_lang') || document.documentElement.lang || 'it';
  } catch (_) {
    return 'it';
  }
}

function isMobileViewport() {
  return window.innerWidth < 768 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
}

function getLookHintText(dict, worldStage) {
  const mob = isMobileViewport();
  if (worldStage === 'surf') {
    return mob ? dict.b_look_mobile_surf : dict.b_look_desktop_surf;
  }
  return mob ? dict.b_look_mobile_bay : dict.b_look_desktop_bay;
}

function renderCollapseBtn() {
  return `
    <button type="button" class="dpb-card-toggle" aria-expanded="true" aria-label="Riduci o riapri scheda">
      <span class="dpb-card-toggle-txt" data-card-toggle-txt>Riduci</span>
      <span class="dpb-card-toggle-icon" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="4 10 8 6 12 10"></polyline>
        </svg>
      </span>
    </button>
  `;
}

function syncCardToggleLabels(scope) {
  const dict = B_I18N[getLang()] || B_I18N.it;
  scope.querySelectorAll('.dpb-pov-card, .dpb-card').forEach((card) => {
    const collapsed = card.classList.contains('is-collapsed');
    const txtEl = card.querySelector('[data-card-toggle-txt]');
    const btnEl = card.querySelector('.dpb-card-toggle');
    if (txtEl) txtEl.textContent = collapsed ? dict.b_card_open : dict.b_card_min;
    if (btnEl) btnEl.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  });
}

export function applyDesignBStrings(rootEl, stateFlags = {}) {
  const lang = getLang();
  const dict = B_I18N[lang] || B_I18N.it;
  const scope = rootEl || document;

  scope.querySelectorAll('[data-b-i18n]').forEach((el) => {
    const k = el.getAttribute('data-b-i18n');
    if (k && dict[k]) el.textContent = dict[k];
  });
  scope.querySelectorAll('[data-b-bay-sub]').forEach((el) => {
    const idx = parseInt(el.getAttribute('data-b-bay-sub'), 10);
    if (dict.b_bays && dict.b_bays[idx]) {
      el.textContent = dict.b_bays[idx];
    }
  });

  const binoBtn = document.getElementById('dpbBinoToggle');
  if (binoBtn) {
    binoBtn.textContent = stateFlags.binoculars ? dict.b_bino_off : dict.b_bino_on;
    binoBtn.classList.toggle('is-active', !!stateFlags.binoculars);
  }

  const lookHint = document.getElementById('dpbLookHint');
  if (lookHint) {
    lookHint.textContent = getLookHintText(dict, stateFlags.worldStage || 'diorama');
  }

  syncCardToggleLabels(scope);
}

export function buildPovHomeShell(handlers) {
  let root = document.getElementById('dpbRoot');
  if (root) {
    return {
      root,
      canvas: document.getElementById('dpbWorldCanvas'),
      hotspots: {},
      setStageTransition: () => {},
      updateUI: () => {},
      restoreForm: () => {}
    };
  }

  root = document.createElement('div');
  root.id = 'dpbRoot';
  root.className = 'dpb-root dpb-pov-home';

  const stepChapters = POV_CHAPTERS.slice(0, 3);
  const bayChapters = POV_CHAPTERS.slice(3);

  root.innerHTML = `
    <canvas id="dpbWorldCanvas" class="dpb-world-canvas" aria-hidden="true"></canvas>

    <!-- Overlay Transizione Rapida tra Baia Diorama (01-02) e Surf POV (03-09) -->
    <div class="dpb-stage-transition" id="dpbStageTransition" aria-hidden="true">
      <div class="dpb-stage-trans-box">
        <span class="dpb-stage-trans-dot"></span>
        <span class="dpb-stage-trans-label" id="dpbStageTransLabel">INGRESSO IN MARE APERTO · SURF POV</span>
        <div class="dpb-stage-trans-bar"><span></span></div>
      </div>
    </div>

    <!-- 3 Hotspot Interattivi nella Scena 3D della Baia (PC + Smartphone >= 44px) -->
    <div class="dpb-hotspots-layer" id="dpbHotspotsLayer">
      <button type="button" class="dpb-hotspot" id="dpbHotspotStudio" data-hotspot="studio">
        <span class="dpb-hs-ring"></span>
        <span class="dpb-hs-dot"></span>
        <span class="dpb-hs-label" data-b-i18n="b_hs_studio">01 · Binocolo</span>
      </button>
      <button type="button" class="dpb-hotspot" id="dpbHotspotPrep" data-hotspot="prep">
        <span class="dpb-hs-ring"></span>
        <span class="dpb-hs-dot"></span>
        <span class="dpb-hs-label" data-b-i18n="b_hs_prep">02 · Tavola</span>
      </button>
      <button type="button" class="dpb-hotspot" id="dpbHotspotAction" data-hotspot="action">
        <span class="dpb-hs-ring"></span>
        <span class="dpb-hs-dot"></span>
        <span class="dpb-hs-label" data-b-i18n="b_hs_action">03 · Entra in Acqua</span>
      </button>
    </div>

    <!-- Maschera Ottica Binocolo (Step 01 Zoom 2.3x) -->
    <div class="dpb-bino-hud" id="dpbBinoHud" aria-hidden="true">
      <div class="dpb-bino-mask"></div>
      <div class="dpb-bino-reticle">
        <div class="dpb-bino-top">
          <span class="dpb-bino-compass" id="dpbBinoCompass">000° N</span>
          <span class="dpb-bino-zoom">OPTICAL 2.3× · FOV 22°</span>
        </div>
        <div class="dpb-bino-crosshair"></div>
        <div class="dpb-bino-bottom">
          <span data-b-i18n="b_bino_scan">SCANSIONE CORRENTI MARINE · CLUSTER AD ALTA RESA ATTIVO</span>
          <button type="button" class="dpb-bino-exit" id="dpbBinoExitBtn" data-b-i18n="b_bino_off">✕ Abbassa Binocolo</button>
        </div>
      </div>
    </div>

    <!-- Gesture Hint (onboarding): non intercetta mai input (pointer-events: none),
         svanisce definitivamente al primo pointerdown/touchstart o dopo pochi gradi di rotazione -->
    <div class="dpb-gesture-hint" id="dpbGestureHint" aria-hidden="true">
      <div class="dpb-gh-variant dpb-gh-desktop">
        <svg class="dpb-gh-icon dpb-gh-mouse" viewBox="0 0 64 64" width="56" height="56" fill="none" aria-hidden="true">
          <g class="dpb-gh-arrows" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <polyline class="dpb-gh-ar dpb-gh-ar-up" points="28 8 32 4 36 8"></polyline>
            <polyline class="dpb-gh-ar dpb-gh-ar-down" points="28 56 32 60 36 56"></polyline>
            <polyline class="dpb-gh-ar dpb-gh-ar-left" points="6 28 2 32 6 36"></polyline>
            <polyline class="dpb-gh-ar dpb-gh-ar-right" points="58 28 62 32 58 36"></polyline>
          </g>
          <g class="dpb-gh-mouse-body">
            <rect x="21" y="13" width="22" height="38" rx="11" stroke="currentColor" stroke-width="2.6"></rect>
            <path class="dpb-gh-lmb" d="M32 13h0a11 11 0 0 0-11 11v5h11V13z" fill="currentColor"></path>
            <line x1="32" y1="13" x2="32" y2="29" stroke="currentColor" stroke-width="2"></line>
            <line x1="21" y1="29" x2="43" y2="29" stroke="currentColor" stroke-width="2"></line>
          </g>
        </svg>
        <span class="dpb-gh-text" data-b-i18n="b_gh_desktop">Tieni cliccato e trascina per esplorare a 360°</span>
      </div>
      <div class="dpb-gh-variant dpb-gh-touch">
        <svg class="dpb-gh-icon dpb-gh-hand" viewBox="0 0 64 64" width="56" height="56" fill="none" aria-hidden="true">
          <g class="dpb-gh-trail" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 22 2 26 6 30"></polyline>
            <polyline points="58 22 62 26 58 30"></polyline>
            <polyline points="26 6 30 2 34 6" transform="translate(2 0)"></polyline>
          </g>
          <g class="dpb-gh-finger">
            <circle class="dpb-gh-ripple" cx="30" cy="22" r="6" stroke="currentColor" stroke-width="2"></circle>
            <circle cx="30" cy="22" r="3" fill="currentColor"></circle>
            <path d="M30 24v18" stroke="currentColor" stroke-width="5" stroke-linecap="round"></path>
            <path d="M24 38c0-2 1.6-3.4 3.4-3.4h9.8c3.8 0 6.8 3 6.8 6.8V48c0 5-4 9-9 9h-3.6c-3 0-5.4-1.4-7-3.8L18 46.4c-.9-1.4-.5-3.2.9-4 1.2-.7 2.8-.4 3.6.7L24 44.6V38z" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"></path>
          </g>
        </svg>
        <span class="dpb-gh-text" data-b-i18n="b_gh_touch">Trascina con un dito per esplorare intorno a te</span>
      </div>
    </div>

    <!-- Barra progresso sottile -->
    <div class="dpb-progress-line" aria-hidden="true">
      <div class="dpb-progress-fill" id="dpbProgressFill"></div>
    </div>

    <!-- Barra inferiore a 2 modalità:
         - data-bar-mode="bay": mostra SOLO i 3 Step (01 Studio, 02 Preparazione, 03 Azione)
         - data-bar-mode="surf": mostra la Bussola delle Tappe Costiere coi nomi reali -->
    <nav class="dpb-waypoints" id="dpbWaypoints" data-bar-mode="bay" aria-label="Navigazione Esperienza POV">
      <div class="dpb-wp-steps">
        ${stepChapters
          .map(
            (s, i) => `
          <button type="button" class="dpb-wp-btn dpb-wp-step ${i === 0 ? 'is-active' : ''}" data-chapter-idx="${s.idx}">
            <span class="dpb-wp-code">${s.code}</span>
            <span class="dpb-wp-step-label" data-i18n="method_${s.stepNum}_title">${s.name}</span>
          </button>`
          )
          .join('')}
      </div>
      <div class="dpb-wp-bays">
        <button type="button" class="dpb-wp-btn dpb-wp-back-bay" data-chapter-idx="0" data-b-i18n="b_back_bay">← Baia</button>
        <span class="dpb-wp-sep" aria-hidden="true"></span>
        ${bayChapters
          .map(
            (s) => `
          <button type="button" class="dpb-wp-btn dpb-wp-compass" data-chapter-idx="${s.idx}">
            <span class="dpb-wp-dot"></span>
            <span class="dpb-wp-name">${COMPASS_BAY_LABELS[s.idx] || s.name}</span>
          </button>`
          )
          .join('')}
      </div>
    </nav>

    <!-- Layer Pannelli: tutte le card sono riducibili/riapribili a piacimento -->
    <main class="dpb-stage-layer" id="dpbStageLayer">

      <!-- STEP 01 · STUDIO (Laterale sinistra su PC, riducibile) -->
      <section class="dpb-panel dpb-panel-pov is-active" data-chapter-idx="0">
        <div class="dpb-pov-card">
          <div class="dpb-card-topbar">
            <span class="dpb-badge" data-b-i18n="b_step1_kicker">01 · STUDIO</span>
            ${renderCollapseBtn()}
          </div>
          <div class="dpb-card-body">
            <div class="dpb-card-body-inner">
              <h1 class="dpb-pov-title" data-i18n="method_1_title">Studio</h1>
              <p class="dpb-pov-desc" data-i18n="method_1_text">Leggiamo le correnti prima di entrare in acqua. Analizziamo il mercato, identifichiamo i cluster di acquisto ad alta resa e definiamo un posizionamento inattaccabile.</p>
              <div class="dpb-pov-footer">
                <button type="button" class="dpb-btn dpb-btn-primary" id="dpbBinoToggle" data-b-i18n="b_bino_on">🔭 Usa il Binocolo</button>
                <button type="button" class="dpb-btn-step-next" data-jump-chapter="1" data-b-i18n="b_forward">Avanti →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- STEP 02 · PREPARAZIONE (Laterale sinistra su PC, riducibile) -->
      <section class="dpb-panel dpb-panel-pov" data-chapter-idx="1">
        <div class="dpb-pov-card">
          <div class="dpb-card-topbar">
            <span class="dpb-badge" data-b-i18n="b_step2_kicker">02 · PREPARAZIONE</span>
            ${renderCollapseBtn()}
          </div>
          <div class="dpb-card-body">
            <div class="dpb-card-body-inner">
              <h2 class="dpb-pov-title" data-i18n="method_2_title">Preparazione</h2>
              <p class="dpb-pov-desc" data-i18n="method_2_text">Costruiamo l'infrastruttura tecnologica. Integriamo CRM, marketing automation e sistemi di tracciamento affinché nessun dato e nessuna opportunità vengano dispersi.</p>
              <div class="dpb-pov-footer">
                <button type="button" class="dpb-btn dpb-btn-primary" id="dpbPrepActionBtn" data-b-i18n="b_prep_btn">🏄 Prepara la Tavola</button>
                <button type="button" class="dpb-btn-step-next" data-jump-chapter="2" data-b-i18n="b_forward">Avanti →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- STEP 03 · AZIONE (Laterale sinistra su PC, riducibile) -->
      <section class="dpb-panel dpb-panel-pov" data-chapter-idx="2">
        <div class="dpb-pov-card">
          <div class="dpb-card-topbar">
            <span class="dpb-badge" data-b-i18n="b_step3_kicker">03 · AZIONE</span>
            ${renderCollapseBtn()}
          </div>
          <div class="dpb-card-body">
            <div class="dpb-card-body-inner">
              <h2 class="dpb-pov-title" data-i18n="method_3_title">Azione</h2>
              <p class="dpb-pov-desc" data-i18n="method_3_text">Cavalchiamo l'onda. Attiviamo strategie di acquisizione mirate e ottimizziamo i tassi di conversione in modo continuo, con un focus ossessivo sull'esecuzione.</p>
              <div class="dpb-pov-footer">
                <button type="button" class="dpb-btn dpb-btn-primary" data-jump-chapter="3" data-b-i18n="b_enter_water">🌊 Entra in Acqua</button>
                <button type="button" class="dpb-btn-step-next" data-jump-chapter="3" data-b-i18n="b_forward">Avanti →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 04 · STRATEGY & DNA -->
      <section class="dpb-panel dpb-side-right" data-chapter-idx="3">
        <div class="dpb-card">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge">STRATEGY</span>
              <span class="dpb-sub-tag" data-b-bay-sub="3">Il Promontorio del Faro</span>
            </div>
            ${renderCollapseBtn()}
          </div>
          <div class="dpb-card-body">
            <div class="dpb-card-body-inner">
              <div class="dpb-eyebrow" data-i18n="about_eye"><span class="eye-num">002</span> Chi Siamo</div>
              <h2 class="dpb-title-md" data-i18n="about_title">Da oltre 15 anni lavoriamo nel <span class="cy">B2B</span></h2>
              <p class="dpb-desc" data-i18n="s5_desc">La strategia digitale che unisce tutti i canali e le automazioni in un sistema di crescita coerente e misurabile. Definiamo le metriche da scalare e l'architettura dei canali.</p>
              <div class="dpb-actions">
                <a href="pages/strategia-marketing.html" class="dpb-btn dpb-btn-primary" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
                <button type="button" class="dpb-btn dpb-btn-ghost" data-jump-chapter="2" data-b-i18n="b_prev_bay">← Indietro</button>
                <button type="button" class="dpb-btn dpb-btn-ghost" data-jump-chapter="4" data-b-i18n="b_next_bay">Avanti →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 05 · LEAD GEN B2B -->
      <section class="dpb-panel dpb-side-left" data-chapter-idx="4">
        <div class="dpb-card">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge">LEAD GEN</span>
              <span class="dpb-sub-tag" data-b-bay-sub="4">Il Porto Commerciale</span>
            </div>
            ${renderCollapseBtn()}
          </div>
          <div class="dpb-card-body">
            <div class="dpb-card-body-inner">
              <h2 class="dpb-title-md" data-i18n="s1_heading">LEAD <br><span class="og-title-outline">GENERATION</span></h2>
              <h3 class="dpb-subtitle" data-i18n="s1_title">Acquisizione B2B</h3>
              <p class="dpb-desc" data-i18n="s1_desc">Costruiamo sistemi prevedibili che ti portano contatti qualificati. Intercettiamo chi ha già bisogno del tuo prodotto e risvegliamo l'interesse di chi non ti conosce, azzerando la dispersione di budget.</p>
              <div class="dpb-chips">
                <span>LinkedIn + Google Intent</span>
                <span>ABM &amp; ICP Profiling</span>
                <span>SQL Routing su CRM</span>
              </div>
              <div class="dpb-actions">
                <a href="pages/lead-generation.html" class="dpb-btn dpb-btn-primary" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
                <button type="button" class="dpb-btn dpb-btn-ghost" data-jump-chapter="3" data-b-i18n="b_prev_bay">← Indietro</button>
                <button type="button" class="dpb-btn dpb-btn-ghost" data-jump-chapter="5" data-b-i18n="b_next_bay">Avanti →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 06 · ECOMMERCE & CRO -->
      <section class="dpb-panel dpb-side-right" data-chapter-idx="5">
        <div class="dpb-card">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge">ECOMMERCE</span>
              <span class="dpb-sub-tag" data-b-bay-sub="5">La Baia del Mercato</span>
            </div>
            ${renderCollapseBtn()}
          </div>
          <div class="dpb-card-body">
            <div class="dpb-card-body-inner">
              <h2 class="dpb-title-md" data-i18n="s2_heading"><span class="og-title-outline">ECOMMERCE</span><br>B2B</h2>
              <h3 class="dpb-subtitle" data-i18n="s2_title">Ottimizzazione Conversioni</h3>
              <p class="dpb-desc" data-i18n="s2_desc">Miglioramento netto della conversione nel mondo eCommerce. Rimuoviamo ogni ostacolo all'acquisto, ottimizzando l'esperienza dell'utente per massimizzare il volume delle transazioni.</p>
              <div class="dpb-chips">
                <span>Checkout senza attriti</span>
                <span>Listini B2B &amp; Riordino</span>
                <span>A/B Testing &amp; CRO</span>
              </div>
              <div class="dpb-actions">
                <a href="pages/ecommerce-cro.html" class="dpb-btn dpb-btn-primary" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
                <button type="button" class="dpb-btn dpb-btn-ghost" data-jump-chapter="4" data-b-i18n="b_prev_bay">← Indietro</button>
                <button type="button" class="dpb-btn dpb-btn-ghost" data-jump-chapter="6" data-b-i18n="b_next_bay">Avanti →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 07 · AGENTIC AI -->
      <section class="dpb-panel dpb-side-left" data-chapter-idx="6">
        <div class="dpb-card">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge">AI</span>
              <span class="dpb-sub-tag" data-b-bay-sub="6">Lo Scoglio del Robot AI</span>
            </div>
            ${renderCollapseBtn()}
          </div>
          <div class="dpb-card-body">
            <div class="dpb-card-body-inner">
              <h2 class="dpb-title-md" data-i18n="s3_heading">AGENTIC <br><span class="og-title-outline">AI</span></h2>
              <h3 class="dpb-subtitle" data-i18n="s3_title">Agenti su Misura</h3>
              <p class="dpb-desc" data-i18n="s3_desc">La soluzione AI giusta per il tuo business: analizziamo i processi, individuiamo dove l'AI genera impatto e costruiamo agenti su misura, senza soluzioni preconfezionate.</p>
              <div class="dpb-chips">
                <span>AI Audit &amp; Custom Agents</span>
                <span>Sales &amp; Research Copilot</span>
                <span>Human-in-the-Loop</span>
              </div>
              <div class="dpb-actions">
                <a href="pages/agentic-ai.html" class="dpb-btn dpb-btn-primary" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
                <button type="button" class="dpb-btn dpb-btn-ghost" data-jump-chapter="5" data-b-i18n="b_prev_bay">← Indietro</button>
                <button type="button" class="dpb-btn dpb-btn-ghost" data-jump-chapter="7" data-b-i18n="b_next_bay">Avanti →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 08 · AUTOMATION & WEB -->
      <section class="dpb-panel dpb-side-right" data-chapter-idx="7">
        <div class="dpb-card">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge">AUTOMATION</span>
              <span class="dpb-sub-tag" data-b-bay-sub="7">I Cantieri &amp; Le Chiuse</span>
            </div>
            ${renderCollapseBtn()}
          </div>
          <div class="dpb-card-body">
            <div class="dpb-card-body-inner">
              <div class="dpb-dual-svc">
                <div>
                  <h2 class="dpb-title-sm" data-i18n="s4_heading"><span class="og-title-outline">MARKETING</span> AUTOMATION</h2>
                  <p class="dpb-desc-sm" data-i18n="s4_desc">Eliminiamo i silos tra social, ads, web, database e CRM in un'unica infrastruttura connessa.</p>
                  <a href="pages/marketing-automation.html" class="dpb-link-inline" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
                </div>
                <div class="dpb-divider"></div>
                <div>
                  <h2 class="dpb-title-sm" data-i18n="s6_heading"><span class="og-title-outline">SITI</span> &amp; APP WEB</h2>
                  <p class="dpb-desc-sm" data-i18n="s6_desc">Siti B2B ad alta conversione e web application su misura con integrazione CRM nativa.</p>
                  <a href="pages/siti-web.html" class="dpb-link-inline" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
                </div>
              </div>
              <div class="dpb-actions">
                <button type="button" class="dpb-btn dpb-btn-ghost" data-jump-chapter="6" data-b-i18n="b_prev_bay">← Indietro</button>
                <button type="button" class="dpb-btn dpb-btn-primary" id="dpbAutomationPeakBtn" data-peak-target="07-peak" data-jump-chapter="8">THE PEAK →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 09 · THE PEAK (CONTATTI FINALI) -->
      <section class="dpb-panel dpb-panel-peak" data-chapter-idx="8">
        <div class="dpb-card dpb-card-peak">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge dpb-badge-gold">THE PEAK</span>
              <span class="dpb-sub-tag" data-b-bay-sub="8">Tramonto sull'Orizzonte &amp; Delfini</span>
            </div>
            ${renderCollapseBtn()}
          </div>
          <div class="dpb-card-body">
            <div class="dpb-card-body-inner">
              <div class="dpb-eyebrow" data-i18n="contact_eye"><span class="eye-num">004</span> Contatti</div>
              <h2 class="dpb-title-md" data-i18n="contact_title">Dove vuoi migliorare il tuo <span class="cy">business?</span></h2>
              <p class="dpb-desc" data-i18n="contact_sub">Non usiamo script preimpostati. Inviaci la tua richiesta: analizzeremo i tuoi dati e fisseremo una chiacchierata esplorativa senza impegno.</p>
              <div id="dpbContactHost" class="dpb-contact-host"></div>
              <div class="dpb-actions" style="margin-top: 12px;">
                <button type="button" class="dpb-btn dpb-btn-ghost" data-jump-chapter="7" data-b-i18n="b_prev_bay">← Indietro</button>
              </div>
            </div>
          </div>
        </div>
      </section>

    </main>
  `;

  document.body.appendChild(root);

  const form = document.getElementById('contactForm');
  const host = document.getElementById('dpbContactHost');
  let origParent = null;
  let origNext = null;
  if (form && host) {
    origParent = form.parentNode;
    origNext = form.nextSibling;
    host.appendChild(form);
  }

  root.addEventListener('click', (e) => {
    // 0) CTA "THE PEAK" (card Automation): atterraggio esplicito alla tappa finale 07-peak
    //    (tramonto + delfini + form contatti), mai instradata altrove.
    const peakBtn = e.target.closest('[data-peak-target]');
    if (peakBtn && handlers.onJumpChapter) {
      e.preventDefault();
      e.stopPropagation();
      handlers.onJumpChapter(peakBtn.getAttribute('data-peak-target'));
      return;
    }

    // 1) Toggle riduzione / riapertura card (cliccando sul bottone o sull'intera topbar se ridotta!)
    const toggleBtn = e.target.closest('.dpb-card-toggle');
    const topbar = e.target.closest('.dpb-card-topbar');
    if (toggleBtn || topbar) {
      const card = (toggleBtn || topbar).closest('.dpb-pov-card, .dpb-card');
      if (card && (toggleBtn || card.classList.contains('is-collapsed'))) {
        card.classList.toggle('is-collapsed');
        card.classList.remove('dpb-pulse-feedback');
        void card.offsetWidth;
        card.classList.add('dpb-pulse-feedback');
        syncCardToggleLabels(card.parentNode || root);
        return;
      }
    }

    // 2) Hotspot 3D interattivi nella Baia
    const hs = e.target.closest('[data-hotspot]');
    if (hs && handlers.onHotspot) {
      e.stopPropagation();
      handlers.onHotspot(hs.getAttribute('data-hotspot'));
      return;
    }

    // 3) Barra inferiore & bottoni destinazione
    const wp = e.target.closest('[data-chapter-idx].dpb-wp-btn');
    if (wp && handlers.onJumpChapter) {
      handlers.onJumpChapter(parseInt(wp.getAttribute('data-chapter-idx'), 10));
      return;
    }
    const jump = e.target.closest('[data-jump-chapter]');
    if (jump && handlers.onJumpChapter) {
      handlers.onJumpChapter(parseInt(jump.getAttribute('data-jump-chapter'), 10));
      return;
    }
    if (e.target.closest('#dpbBinoToggle') || e.target.closest('#dpbBinoExitBtn')) {
      if (handlers.onToggleBinoculars) handlers.onToggleBinoculars();
      return;
    }
    if (e.target.closest('#dpbPrepActionBtn')) {
      if (handlers.onTriggerPrep) handlers.onTriggerPrep();
      const btn = document.getElementById('dpbPrepActionBtn');
      const dict = B_I18N[getLang()] || B_I18N.it;
      if (btn) btn.textContent = dict.b_prep_done;
    }
  });

  if (window.DPDesign && typeof window.DPDesign.decorateLinks === 'function') {
    window.DPDesign.decorateLinks('B');
  }
  if (window.DPI18n && typeof window.DPI18n.refresh === 'function') {
    window.DPI18n.refresh();
  }
  applyDesignBStrings(root, { worldStage: 'diorama' });

  const panels = Array.from(root.querySelectorAll('.dpb-panel'));
  const wpNav = document.getElementById('dpbWaypoints');
  const wpBtns = Array.from(root.querySelectorAll('.dpb-wp-btn'));
  const progressFill = document.getElementById('dpbProgressFill');
  const binoHud = document.getElementById('dpbBinoHud');
  const binoCompass = document.getElementById('dpbBinoCompass');
  const lookHint = document.getElementById('dpbLookHint');
  const stageTransEl = document.getElementById('dpbStageTransition');
  const stageTransLabel = document.getElementById('dpbStageTransLabel');
  const stageLayerEl = document.getElementById('dpbStageLayer');
  let lastBinoHidden = false;

  const hotspots = {
    layer: document.getElementById('dpbHotspotsLayer'),
    studio: document.getElementById('dpbHotspotStudio'),
    prep: document.getElementById('dpbHotspotPrep'),
    action: document.getElementById('dpbHotspotAction')
  };

  let lastStageShown = 'diorama';

  function setStageTransition(active, targetStage = 'surf') {
    if (!stageTransEl) return;
    if (active && stageTransLabel) {
      const dict = B_I18N[getLang()] || B_I18N.it;
      stageTransLabel.textContent =
        targetStage === 'surf' ? dict.b_trans_surf : dict.b_trans_bay;
    }
    stageTransEl.classList.toggle('is-active', !!active);
  }

  function updateUI(sampleState, camInfo, flags) {
    const { progress, activeChapterIdx } = sampleState;
    const worldStage = flags.worldStage || 'diorama';

    if (progressFill) {
      progressFill.style.transform = `scaleX(${Math.max(0, Math.min(1, progress)).toFixed(4)})`;
    }

    const barMode = worldStage === 'surf' ? 'surf' : 'bay';
    if (wpNav && wpNav.getAttribute('data-bar-mode') !== barMode) {
      wpNav.setAttribute('data-bar-mode', barMode);
    }

    if (worldStage !== lastStageShown) {
      lastStageShown = worldStage;
      const dict = B_I18N[getLang()] || B_I18N.it;
      if (lookHint) {
        lookHint.textContent = getLookHintText(dict, worldStage);
        lookHint.classList.remove('is-hidden');
      }
    }

    if (binoHud) {
      const binoOpacity = Math.max(0, Math.min(1, (camInfo.zoomBlend - 0.55) / 0.4));
      binoHud.style.opacity = binoOpacity.toFixed(3);
      binoHud.style.pointerEvents = binoOpacity > 0.6 ? 'auto' : 'none';
      if (binoCompass && binoOpacity > 0.05) {
        const deg = Math.round(camInfo.headingDeg);
        const card = CARDINALS[Math.round(deg / 45) % 8];
        binoCompass.textContent = `${String(deg).padStart(3, '0')}° ${card}`;
      }
    }

    // Con il binocolo attivo le card escono di scena (si vede solo il mare); tornano all'uscita.
    const binoOn = !!flags.binoculars || camInfo.zoomBlend > 0.12;
    if (binoOn !== lastBinoHidden) {
      lastBinoHidden = binoOn;
      root.classList.toggle('is-bino-active', binoOn);
      if (stageLayerEl) {
        if (binoOn) stageLayerEl.setAttribute('inert', '');
        else stageLayerEl.removeAttribute('inert');
      }
    }

    for (let i = 0; i < wpBtns.length; i++) {
      const btn = wpBtns[i];
      if (btn.classList.contains('dpb-wp-back-bay')) continue;
      const cIdx = parseInt(btn.getAttribute('data-chapter-idx'), 10);
      btn.classList.toggle('is-active', cIdx === activeChapterIdx);
    }

    const totalSpans = POV_CHAPTERS.length - 1;
    const scaled = progress * totalSpans;

    for (let i = 0; i < panels.length; i++) {
      const panel = panels[i];
      const dist = Math.abs(scaled - i);
      let opacity = 0;
      if (dist <= 0.3) opacity = 1;
      else if (dist < 0.64) opacity = 1 - (dist - 0.3) / 0.34;

      const isInteractive = i === activeChapterIdx && opacity > 0.35;
      panel.classList.toggle('is-active', isInteractive);
      panel.style.opacity = opacity.toFixed(3);
      // I pannelli non attivi escono dall'hit-testing e dal focus da tastiera: nessun loro
      // pulsante (es. Binocolo dello Step 01) può mai ricevere click o Invio.
      panel.style.visibility = opacity > 0.02 ? 'visible' : 'hidden';
      if (isInteractive) panel.removeAttribute('inert');
      else panel.setAttribute('inert', '');
      // CRITICO: lascia .dpb-panel sempre pointer-events: none così non copre mai
      // gli hotspot 3D o il trascinamento della scena; solo la card interna è cliccabile!
      panel.style.pointerEvents = 'none';
      const shiftY = (i - scaled) * 16;
      panel.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
    }

    const binoBtn = document.getElementById('dpbBinoToggle');
    const dict = B_I18N[getLang()] || B_I18N.it;
    if (binoBtn) {
      const nextLabel = flags.binoculars ? dict.b_bino_off : dict.b_bino_on;
      if (binoBtn.textContent !== nextLabel) binoBtn.textContent = nextLabel;
      binoBtn.classList.toggle('is-active', !!flags.binoculars);
    }
  }

  function restoreForm() {
    if (form && origParent) {
      if (origNext) origParent.insertBefore(form, origNext);
      else origParent.appendChild(form);
    }
  }

  return {
    root,
    canvas: document.getElementById('dpbWorldCanvas'),
    hotspots,
    setStageTransition,
    updateUI,
    restoreForm
  };
}
