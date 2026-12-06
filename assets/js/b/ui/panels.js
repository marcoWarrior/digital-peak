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
    b_surf_btn: 'Servizi →',
    b_forward: 'Avanti →',
    b_back_bay: '← Baia',
    b_prev_bay: '← Indietro',
    b_next_bay: 'Avanti →',
    b_card_min: 'Riduci',
    b_card_open: 'Apri',
    b_gh_desktop: 'Tieni cliccato e trascina per esplorare a 360°',
    b_gh_touch: 'Puoi esplorare intorno a te',
    b_set_title: 'Impostazioni',
    b_set_audio: 'Audio ambientale',
    b_set_vol: 'Volume',
    b_set_waves: 'Movimento onde',
    b_hs_studio: '01 · Binocolo',
    b_hs_prep: '02 · Tavola',
    b_hs_action: '03 · Entra in Acqua',
    b_trans_surf: 'INGRESSO IN MARE APERTO · SURF POV',
    b_trans_bay: 'RIENTRO ALLA BAIA DI PARTENZA',
    b_bino_scan: 'SCANSIONE CORRENTI MARINE · CLUSTER AD ALTA RESA ATTIVO',
    b_bays: {
      4: 'Il Promontorio del Faro',
      5: 'Il Porto Commerciale',
      6: 'La Baia del Mercato',
      7: 'Lo Scoglio del Robot AI',
      8: 'I Cantieri & Le Chiuse',
      9: 'Tramonto sull\'Orizzonte & Delfini'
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
    b_surf_btn: 'Services →',
    b_forward: 'Next →',
    b_back_bay: '← Bay',
    b_prev_bay: '← Back',
    b_next_bay: 'Next →',
    b_card_min: 'Minimize',
    b_card_open: 'Open',
    b_gh_desktop: 'Click and hold, then drag to explore in 360°',
    b_gh_touch: 'You can explore around you',
    b_set_title: 'Settings',
    b_set_audio: 'Ambient audio',
    b_set_vol: 'Volume',
    b_set_waves: 'Wave motion',
    b_hs_studio: '01 · Binoculars',
    b_hs_prep: '02 · Surfboard',
    b_hs_action: '03 · Enter Water',
    b_trans_surf: 'ENTERING OPEN OCEAN · SURF POV',
    b_trans_bay: 'RETURNING TO STARTING BAY',
    b_bino_scan: 'OCEAN CURRENT SCAN · HIGH-YIELD CLUSTER DETECTED',
    b_bays: {
      4: 'Lighthouse Headland',
      5: 'Commercial Harbor',
      6: 'Seaside Market Bay',
      7: 'AI Navigator Islet',
      8: 'Shipyards & Smart Locks',
      9: 'Golden Sunset & Dolphin Pod'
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
    b_surf_btn: 'Servicios →',
    b_forward: 'Siguiente →',
    b_back_bay: '← Bahía',
    b_prev_bay: '← Atrás',
    b_next_bay: 'Siguiente →',
    b_card_min: 'Minimizar',
    b_card_open: 'Abrir',
    b_gh_desktop: 'Mantén pulsado y arrastra para explorar en 360°',
    b_gh_touch: 'Puedes explorar a tu alrededor',
    b_set_title: 'Ajustes',
    b_set_audio: 'Audio ambiental',
    b_set_vol: 'Volumen',
    b_set_waves: 'Movimiento olas',
    b_hs_studio: '01 · Prismáticos',
    b_hs_prep: '02 · Tabla',
    b_hs_action: '03 · Entrar al Agua',
    b_trans_surf: 'ENTRANDO AL MAR ABIERTO · SURF POV',
    b_trans_bay: 'REGRESANDO A LA BAHÍA INICIAL',
    b_bino_scan: 'ESCANEO DE CORRIENTES · CLÚSTER DE ALTO RENDIMIENTO',
    b_bays: {
      4: 'El Promontorio del Faro',
      5: 'El Puerto Comercial',
      6: 'La Bahía del Mercado',
      7: 'El Islote del Robot IA',
      8: 'Astilleros y Esclusas',
      9: 'Atardecer Dorado y Delfines'
    }
  }
};

const COMPASS_BAY_LABELS = {
  strategy: 'Strategy',
  leadgen: 'Lead Gen',
  ecommerce: 'Ecommerce',
  'agentic-ai': 'AI',
  automation: 'Automation',
  'the-peak': 'The Peak'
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

  const stepChapters = POV_CHAPTERS.filter((c) => c.kind === 'step');
  const bayChapters = POV_CHAPTERS.filter((c) => c.kind === 'bay');

  root.innerHTML = `
    <canvas id="dpbWorldCanvas" class="dpb-world-canvas" aria-hidden="true"></canvas>

    <!-- Hotspot Interattivi nella Scena 3D della Baia (PC + Smartphone >= 44px) -->
    <div class="dpb-hotspots-layer" id="dpbHotspotsLayer">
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
        <span class="dpb-gh-text" data-b-i18n="b_gh_touch">Puoi esplorare intorno a te</span>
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
            ${s.code ? `<span class="dpb-wp-code">${s.code}</span>` : ''}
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
            <span class="dpb-wp-name">${COMPASS_BAY_LABELS[s.id] || s.name}</span>
          </button>`
          )
          .join('')}
      </div>
    </nav>

    <!-- Layer Pannelli: tutte le card sono riducibili/riapribili a piacimento -->
    <main class="dpb-stage-layer" id="dpbStageLayer">

      <!-- MODULO 1 · INTRO -->
      <section class="dpb-panel dpb-panel-pov dpb-panel-intro is-active" data-chapter-idx="0">
        <div class="dpb-pov-card dpb-pov-card-intro">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge" data-i18n="method_0_title">Intro</span>
            </div>
            ${renderCollapseBtn()}
          </div>
          <div class="dpb-card-body">
            <div class="dpb-card-body-inner">
              <h1 class="dpb-title-md dpb-intro-title" data-i18n="intro_title">Nel business, come nel surf, <span class="cy">non si improvvisa.</span></h1>
              <p class="dpb-intro-lead" data-i18n="intro_subtitle">Da oltre 15 anni lavoriamo sul punto in cui si decide il business, la parte bassa del funnel: lead qualificati nel B2B, vendite nel B2C.</p>
              <div class="dpb-intro-copy">
                <p class="dpb-pov-desc" data-i18n="intro_p1">Nel surf non basta buttarsi in acqua, bisogna conoscere il mare, essere pronti e capire quando arriva l'onda giusta.</p>
                <p class="dpb-pov-desc" data-i18n="intro_p2">Nel business funziona allo stesso modo, sei preso dalla gestione quotidiana e trovare il tempo per analizzare cosa non va è difficile. Per questo ci siamo noi: lavoriamo sui dati per ottimizzare i costi e le performance, miglioriamo un passo alla volta, senza sprecare tempo, budget ed energie.</p>
              </div>
              <div class="dpb-pov-footer">
                <button type="button" class="dpb-btn dpb-btn-primary" data-jump-chapter="1" data-i18n="intro_cta">Il nostro metodo →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- MODULO 2 · STEP 01 · STUDIO -->
      <section class="dpb-panel dpb-panel-pov dpb-panel-studio" data-chapter-idx="1">
        <div class="dpb-pov-card">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge"><span class="dpb-badge-num">01 ·</span> <span data-i18n="method_1_title">STUDIO</span></span>
              <span class="dpb-method-kicker" data-i18n="method_eyebrow">Il nostro metodo</span>
            </div>
            ${renderCollapseBtn()}
          </div>
          <div class="dpb-card-body">
            <div class="dpb-card-body-inner">
              <h2 class="dpb-pov-hook" data-i18n="method_1_hook">Leggiamo il mare prima di entrare in acqua.</h2>
              <p class="dpb-pov-desc" data-i18n="method_1_text">Analizziamo il mercato, capiamo cosa spinge davvero i tuoi clienti a comprare e costruiamo un posizionamento chiaro, difficile da copiare.</p>
              <div class="dpb-pov-footer">
                <button type="button" class="dpb-btn dpb-btn-primary" data-jump-chapter="2" data-b-i18n="b_forward">Avanti →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- MODULO 2 · STEP 02 · PREPARAZIONE -->
      <section class="dpb-panel dpb-panel-pov dpb-panel-prep" data-chapter-idx="2">
        <div class="dpb-pov-card">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge"><span class="dpb-badge-num">02 ·</span> <span data-i18n="method_2_title">PREPARAZIONE</span></span>
              <span class="dpb-method-kicker" data-i18n="method_eyebrow">Il nostro metodo</span>
            </div>
            ${renderCollapseBtn()}
          </div>
          <div class="dpb-card-body">
            <div class="dpb-card-body-inner">
              <h2 class="dpb-pov-hook" data-i18n="method_2_hook">Ci prepariamo su come muoverci in acqua.</h2>
              <p class="dpb-pov-desc" data-i18n="method_2_text">Colleghiamo CRM, marketing automation e strumenti di tracciamento. Ogni contatto viene registrato, ogni opportunità viene seguita. Nessun dato va perso.</p>
              <div class="dpb-pov-footer">
                <button type="button" class="dpb-btn dpb-btn-primary" data-jump-chapter="3" data-b-i18n="b_enter_water">🌊 Entra in Acqua</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- MODULO 2 · STEP 03 · AZIONE -->
      <section class="dpb-panel dpb-panel-pov dpb-panel-action" data-chapter-idx="3">
        <div class="dpb-pov-card">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge"><span class="dpb-badge-num">03 ·</span> <span data-i18n="method_3_title">AZIONE</span></span>
              <span class="dpb-method-kicker" data-i18n="method_eyebrow">Il nostro metodo</span>
            </div>
            ${renderCollapseBtn()}
          </div>
          <div class="dpb-card-body">
            <div class="dpb-card-body-inner">
              <h2 class="dpb-pov-hook" data-i18n="method_3_hook">Cavalchiamo l’onda giusta.</h2>
              <p class="dpb-pov-desc" data-i18n="method_3_text">Lanciamo campagne mirate per portarti i contatti giusti. Il ciclo è testare, misurare e migliorare in continuazione. Sono i dati a parlare e portare risultati.</p>
              <div class="dpb-pov-footer dpb-pov-footer-dual">
                <button type="button" class="dpb-btn dpb-btn-primary" data-peak-target="07-peak" data-jump-chapter="9" data-i18n="method_cta">Parliamo della tua prossima onda →</button>
                <button type="button" class="dpb-btn dpb-btn-ghost" data-jump-chapter="4" data-b-i18n="b_surf_btn">Servizi →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 04 · STRATEGY & DNA -->
      <section class="dpb-panel dpb-side-right" data-chapter-idx="4">
        <div class="dpb-card">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge">STRATEGY</span>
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
                <button type="button" class="dpb-btn dpb-btn-ghost" data-jump-chapter="5" data-b-i18n="b_next_bay">Avanti →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 05 · LEAD GEN B2B -->
      <section class="dpb-panel dpb-side-left" data-chapter-idx="5">
        <div class="dpb-card">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge">LEAD GEN</span>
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
                <button type="button" class="dpb-btn dpb-btn-ghost" data-jump-chapter="6" data-b-i18n="b_next_bay">Avanti →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 06 · ECOMMERCE & CRO -->
      <section class="dpb-panel dpb-side-right" data-chapter-idx="6">
        <div class="dpb-card">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge">ECOMMERCE</span>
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
                <button type="button" class="dpb-btn dpb-btn-ghost" data-jump-chapter="7" data-b-i18n="b_next_bay">Avanti →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 07 · AGENTIC AI -->
      <section class="dpb-panel dpb-side-left" data-chapter-idx="7">
        <div class="dpb-card">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge">AI</span>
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
                <button type="button" class="dpb-btn dpb-btn-ghost" data-jump-chapter="8" data-b-i18n="b_next_bay">Avanti →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 08 · AUTOMATION & WEB -->
      <section class="dpb-panel dpb-side-right" data-chapter-idx="8">
        <div class="dpb-card">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge">AUTOMATION</span>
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
                <button type="button" class="dpb-btn dpb-btn-primary" id="dpbAutomationPeakBtn" data-peak-target="07-peak" data-jump-chapter="9">THE PEAK →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 09 · THE PEAK (CONTATTI FINALI) -->
      <section class="dpb-panel dpb-panel-peak" data-chapter-idx="9">
        <div class="dpb-card dpb-card-peak">
          <div class="dpb-card-topbar">
            <div class="dpb-topbar-left">
              <span class="dpb-badge dpb-badge-gold">THE PEAK</span>
            </div>
            ${renderCollapseBtn()}
          </div>
          <div class="dpb-card-body">
            <div class="dpb-card-body-inner">
              <div class="dpb-eyebrow" data-i18n="contact_eye"><span class="eye-num">004</span> Contatti</div>
              <h2 class="dpb-title-md" data-i18n="contact_title">Dove vuoi migliorare il tuo <span class="cy">business?</span></h2>
              <p class="dpb-desc" data-i18n="contact_sub">Non usiamo script preimpostati. Inviaci la tua richiesta: analizzeremo i tuoi dati e fisseremo una chiacchierata esplorativa senza impegno.</p>
              <div id="dpbContactHost" class="dpb-contact-host"></div>
            </div>
          </div>
        </div>
      </section>

    </main>
  `;

  document.body.appendChild(root);

  // Monta l'icona ingranaggio (senza scritta) nella Navbar, subito a destra del selettore lingua
  let qsEl = document.getElementById('dpbQuickSettings');
  if (!qsEl) {
    qsEl = document.createElement('div');
    qsEl.id = 'dpbQuickSettings';
    qsEl.className = 'dpb-quick-settings';
    qsEl.innerHTML = `
      <button type="button" class="dpb-qs-gear" id="dpbSettingsGearBtn" aria-expanded="false" aria-controls="dpbSettingsMenu" aria-label="Impostazioni audio e movimento onde" title="Impostazioni audio e onde">
        <svg class="dpb-qs-gear-svg" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
        </svg>
      </button>
      <div class="dpb-qs-menu" id="dpbSettingsMenu" role="group" aria-label="Controlli scena">
        <button type="button" class="dpb-qs-item is-on" id="dpbAudioToggleBtn" aria-pressed="true">
          <span class="dpb-qs-icon" aria-hidden="true">
            <svg class="dpb-icon-on" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
            </svg>
            <svg class="dpb-icon-off" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <line x1="23" y1="9" x2="17" y2="15"></line>
              <line x1="17" y1="9" x2="23" y2="15"></line>
            </svg>
          </span>
          <span class="dpb-qs-label" data-b-i18n="b_set_audio">Audio ambientale</span>
          <span class="dpb-qs-state" data-qs-state>ON</span>
        </button>
        <div class="dpb-qs-vol-row">
          <span class="dpb-qs-vol-label" data-b-i18n="b_set_vol">Volume</span>
          <input type="range" id="dpbAudioVolumeSlider" class="dpb-qs-slider" min="0" max="100" value="35" aria-label="Volume audio ambientale">
          <span class="dpb-qs-vol-pct" id="dpbAudioVolumeVal">35%</span>
        </div>
        <div class="dpb-qs-sep" aria-hidden="true"></div>
        <button type="button" class="dpb-qs-item is-on" id="dpbWavesToggleBtn" aria-pressed="true">
          <span class="dpb-qs-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"></path>
              <path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"></path>
              <path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"></path>
            </svg>
          </span>
          <span class="dpb-qs-label" data-b-i18n="b_set_waves">Movimento onde</span>
          <span class="dpb-qs-state" data-qs-state>ON</span>
        </button>
      </div>
    `;
    const navActions = document.querySelector('#mainNav .nav-actions');
    const langSw = document.getElementById('langSwitcher');
    if (navActions && langSw) {
      langSw.insertAdjacentElement('afterend', qsEl);
    } else if (navActions) {
      navActions.appendChild(qsEl);
    } else {
      root.appendChild(qsEl);
    }
  }

  const closeQsMenu = () => {
    if (!qsEl) return;
    qsEl.classList.remove('is-open');
    const gBtn = document.getElementById('dpbSettingsGearBtn');
    if (gBtn) gBtn.setAttribute('aria-expanded', 'false');
  };

  qsEl.addEventListener('click', (e) => {
    const gearBtn = e.target.closest('#dpbSettingsGearBtn');
    if (gearBtn) {
      e.stopPropagation();
      const open = qsEl.classList.toggle('is-open');
      gearBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      return;
    }
    const audioBtn = e.target.closest('#dpbAudioToggleBtn');
    if (audioBtn && handlers.onToggleAudio) {
      e.stopPropagation();
      handlers.onToggleAudio();
      return;
    }
    const wavesBtn = e.target.closest('#dpbWavesToggleBtn');
    if (wavesBtn && handlers.onToggleWaves) {
      e.stopPropagation();
      handlers.onToggleWaves();
      return;
    }
  });

  const volSlider = document.getElementById('dpbAudioVolumeSlider');
  if (volSlider) {
    volSlider.addEventListener('input', (e) => {
      e.stopPropagation();
      const pct = Math.max(0, Math.min(100, parseInt(volSlider.value, 10) || 0));
      const valEl = document.getElementById('dpbAudioVolumeVal');
      if (valEl) valEl.textContent = `${pct}%`;
      if (handlers.onVolumeChange) {
        handlers.onVolumeChange(pct / 100);
      }
    });
  }

  const onDocClickCloseQs = (e) => {
    if (qsEl && qsEl.classList.contains('is-open') && !qsEl.contains(e.target)) {
      closeQsMenu();
    }
  };
  const onDocKeyCloseQs = (e) => {
    if (e.key === 'Escape') closeQsMenu();
  };
  document.addEventListener('click', onDocClickCloseQs);
  document.addEventListener('keydown', onDocKeyCloseQs);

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
  });

  if (window.DPDesign && typeof window.DPDesign.decorateLinks === 'function') {
    window.DPDesign.decorateLinks('B');
  }
  if (window.DPI18n && typeof window.DPI18n.refresh === 'function') {
    window.DPI18n.refresh();
  }
  applyDesignBStrings(document, { worldStage: 'diorama' });

  const panels = Array.from(root.querySelectorAll('.dpb-panel'));
  const wpNav = document.getElementById('dpbWaypoints');
  const wpBtns = Array.from(root.querySelectorAll('.dpb-wp-btn'));
  const progressFill = document.getElementById('dpbProgressFill');
  const lookHint = document.getElementById('dpbLookHint');

  const hotspots = {
    layer: document.getElementById('dpbHotspotsLayer'),
    prep: document.getElementById('dpbHotspotPrep'),
    action: document.getElementById('dpbHotspotAction')
  };

  let lastStageShown = 'diorama';

  function setStageTransition() {}

  function updateUI(sampleState, _camInfo, flags) {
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
      panel.style.visibility = opacity > 0.02 ? 'visible' : 'hidden';
      if (isInteractive) panel.removeAttribute('inert');
      else panel.setAttribute('inert', '');
      // CRITICO: lascia .dpb-panel sempre pointer-events: none così non copre mai
      // gli hotspot 3D o il trascinamento della scena; solo la card interna è cliccabile!
      panel.style.pointerEvents = 'none';
      const shiftY = (i - scaled) * 16;
      panel.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
    }
  }

  function restoreForm() {
    document.removeEventListener('click', onDocClickCloseQs);
    document.removeEventListener('keydown', onDocKeyCloseQs);
    if (qsEl && qsEl.parentNode) {
      qsEl.parentNode.removeChild(qsEl);
    }
    if (form && origParent) {
      if (origNext) origParent.insertBefore(form, origNext);
      else origParent.appendChild(form);
    }
  }

  function syncQuickSettings({ audioEnabled = true, audioVolume = 0.35, wavesEnabled = true } = {}) {
    const audioBtn = document.getElementById('dpbAudioToggleBtn');
    if (audioBtn) {
      audioBtn.classList.toggle('is-on', !!audioEnabled);
      audioBtn.setAttribute('aria-pressed', audioEnabled ? 'true' : 'false');
      const st = audioBtn.querySelector('[data-qs-state]');
      if (st) st.textContent = audioEnabled ? 'ON' : 'OFF';
    }
    const sliderEl = document.getElementById('dpbAudioVolumeSlider');
    const valEl = document.getElementById('dpbAudioVolumeVal');
    const pct = Math.round(Math.max(0, Math.min(1, audioVolume)) * 100);
    if (sliderEl && document.activeElement !== sliderEl) {
      sliderEl.value = String(pct);
    }
    if (valEl) {
      valEl.textContent = `${pct}%`;
    }
    const wavesBtn = document.getElementById('dpbWavesToggleBtn');
    if (wavesBtn) {
      wavesBtn.classList.toggle('is-on', !!wavesEnabled);
      wavesBtn.setAttribute('aria-pressed', wavesEnabled ? 'true' : 'false');
      const st = wavesBtn.querySelector('[data-qs-state]');
      if (st) st.textContent = wavesEnabled ? 'ON' : 'OFF';
    }
  }

  return {
    root,
    canvas: document.getElementById('dpbWorldCanvas'),
    hotspots,
    setStageTransition,
    syncQuickSettings,
    updateUI,
    restoreForm
  };
}
