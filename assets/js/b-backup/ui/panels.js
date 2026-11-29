// ─────────────────────────────────────────────────────────────────────────
//  panels.js — Digital Peak · Design B "POV Coastal Experience (PBR)"
//  HUD in Prima Persona:
//  - Nessuna card Hero sovrapposta all'ingresso e nessuna barra scroll finta
//  - Avanzamento e ritorno SOLO tramite click/tap sulle destinazioni e sul dock
//  - Transizione rapida tra Ambiente 1 (Baia Diorama 360°) e Ambiente 2 (Surf POV 180°)
//  - Rimosso "Guarda Tavola & Piedi"
// ─────────────────────────────────────────────────────────────────────────
import { POV_CHAPTERS } from '../core/scroll-rig.js';

const B_I18N = {
  it: {
    b_look_hint_bay: 'Visuale 360° attiva: muovi il mouse o scorri in orizzontale · Clicca le tappe per avanzare',
    b_look_hint_surf: 'Visuale 180° attiva: muovi il mouse o scorri in orizzontale · Clicca le tappe per spostarti',
    b_step1_kicker: 'STEP 01 · BAIA DI PARTENZA (360°)',
    b_step2_kicker: 'STEP 02 · PREPARAZIONE SULLA RIVA (360°)',
    b_step3_kicker: 'STEP 03 · IN ACQUA (SURF POV 180°)',
    b_bino_on: '🔭 Usa Binocolo ( Correnti )',
    b_bino_off: '✕ Abbassa Binocolo',
    b_back_step1: '← 01 Studio',
    b_back_step2: '← 02 Preparazione',
    b_to_step2: '02 Preparazione →',
    b_prep_btn: '⚙️ Check Wax, Leash & GPS',
    b_prep_done: '✓ Infrastruttura & Tracking Pronti',
    b_to_step3: '🌊 03 Azione →',
    b_to_coast: '04 Esplora la Costa →',
    b_prev_bay: '← Precedente',
    b_next_bay: 'Prossima baia →',
    b_trans_surf: 'INGRESSO IN MARE APERTO · SURF POV',
    b_trans_bay: 'RIENTRO ALLA BAIA DI PARTENZA',
    b_bino_scan: 'SCANSIONE CORRENTI MARINE · CLUSTER AD ALTA RESA ATTIVO',
    b_bays: {
      3: 'Il Faro & La Rosa dei Venti',
      4: 'Il Porto Commerciale',
      5: 'La Baia del Mercato',
      6: 'Lo Scoglio del Robot AI',
      7: 'I Cantieri & Le Chiuse',
      8: 'L\'Arco Naturale & La Vetta'
    }
  },
  en: {
    b_look_hint_bay: '360° look active: move mouse or swipe horizontally · Click destinations to advance',
    b_look_hint_surf: '180° look active: move mouse or swipe horizontally · Click waypoints to navigate',
    b_step1_kicker: 'STEP 01 · STARTING BAY (360°)',
    b_step2_kicker: 'STEP 02 · SHORELINE GEAR PREP (360°)',
    b_step3_kicker: 'STEP 03 · IN THE WATER (SURF POV 180°)',
    b_bino_on: '🔭 Use Binoculars ( Currents )',
    b_bino_off: '✕ Lower Binoculars',
    b_back_step1: '← 01 Study',
    b_back_step2: '← 02 Preparation',
    b_to_step2: '02 Preparation →',
    b_prep_btn: '⚙️ Check Wax, Leash & GPS',
    b_prep_done: '✓ Tech Stack & Tracking Ready',
    b_to_step3: '🌊 03 Action →',
    b_to_coast: '04 Explore the Coast →',
    b_prev_bay: '← Previous',
    b_next_bay: 'Next bay →',
    b_trans_surf: 'ENTERING OPEN OCEAN · SURF POV',
    b_trans_bay: 'RETURNING TO STARTING BAY',
    b_bino_scan: 'OCEAN CURRENT SCAN · HIGH-YIELD CLUSTER DETECTED',
    b_bays: {
      3: 'Lighthouse & Compass Rose',
      4: 'Commercial Harbor',
      5: 'Seaside Market Bay',
      6: 'AI Navigator Islet',
      7: 'Shipyards & Smart Locks',
      8: 'Sea Arch & The Peak'
    }
  },
  es: {
    b_look_hint_bay: 'Vista 360° activa: mueve ratón o desliza horizontalmente · Haz clic en las etapas para avanzar',
    b_look_hint_surf: 'Vista 180° activa: mueve ratón o desliza horizontalmente · Haz clic para navegar',
    b_step1_kicker: 'PASO 01 · BAHÍA INICIAL (360°)',
    b_step2_kicker: 'PASO 02 · PREPARACIÓN EN LA ORILLA (360°)',
    b_step3_kicker: 'PASO 03 · EN EL AGUA (SURF POV 180°)',
    b_bino_on: '🔭 Usar Prismáticos ( Corrientes )',
    b_bino_off: '✕ Bajar Prismáticos',
    b_back_step1: '← 01 Estudio',
    b_back_step2: '← 02 Preparación',
    b_to_step2: '02 Preparación →',
    b_prep_btn: '⚙️ Check Wax, Leash y GPS',
    b_prep_done: '✓ Infraestructura y Tracking Listos',
    b_to_step3: '🌊 03 Acción →',
    b_to_coast: '04 Explorar la Costa →',
    b_prev_bay: '← Anterior',
    b_next_bay: 'Siguiente bahía →',
    b_trans_surf: 'ENTRANDO AL MAR ABIERTO · SURF POV',
    b_trans_bay: 'REGRESANDO A LA BAHÍA INICIAL',
    b_bino_scan: 'ESCANEO DE CORRIENTES · CLÚSTER DE ALTO RENDIMIENTO',
    b_bays: {
      3: 'El Faro y La Rosa Náutica',
      4: 'El Puerto Comercial',
      5: 'La Bahía del Mercado',
      6: 'El Islote del Robot IA',
      7: 'Astilleros y Esclusas',
      8: 'El Arco Natural y La Cima'
    }
  }
};

const CARDINALS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

function getLang() {
  try {
    return localStorage.getItem('dp_lang') || document.documentElement.lang || 'it';
  } catch (_) {
    return 'it';
  }
}

export function applyDesignBStrings(rootEl, stateFlags = {}) {
  const lang = getLang();
  const dict = B_I18N[lang] || B_I18N.it;
  const scope = rootEl || document;

  scope.querySelectorAll('[data-bb-i18n]').forEach((el) => {
    const k = el.getAttribute('data-bb-i18n');
    if (k && dict[k]) el.textContent = dict[k];
  });
  scope.querySelectorAll('[data-bb-bay-sub]').forEach((el) => {
    const idx = parseInt(el.getAttribute('data-bb-bay-sub'), 10);
    if (dict.b_bays && dict.b_bays[idx]) {
      el.textContent = dict.b_bays[idx];
    }
  });

  const binoBtn = document.getElementById('dpbbBinoToggle');
  if (binoBtn) {
    binoBtn.textContent = stateFlags.binoculars ? dict.b_bino_off : dict.b_bino_on;
    binoBtn.classList.toggle('is-active', !!stateFlags.binoculars);
  }

  const lookHint = document.getElementById('dpbbLookHint');
  if (lookHint) {
    lookHint.textContent =
      stateFlags.worldStage === 'surf' ? dict.b_look_hint_surf : dict.b_look_hint_bay;
  }
}

export function buildPovHomeShell(handlers) {
  let root = document.getElementById('dpbbRoot');
  if (root) {
    return {
      root,
      canvas: document.getElementById('dpbbWorldCanvas'),
      setStageTransition: () => {},
      updateUI: () => {},
      restoreForm: () => {}
    };
  }

  root = document.createElement('div');
  root.id = 'dpbbRoot';
  root.className = 'dpbb-root dpbb-pov-home';

  const stepChapters = POV_CHAPTERS.slice(0, 3);
  const bayChapters = POV_CHAPTERS.slice(3);

  root.innerHTML = `
    <canvas id="dpbbWorldCanvas" class="dpbb-world-canvas" aria-hidden="true"></canvas>

    <!-- Overlay Transizione Rapida tra Baia Diorama (01-02) e Surf POV (03-09) -->
    <div class="dpbb-stage-transition" id="dpbbStageTransition" aria-hidden="true">
      <div class="dpbb-stage-trans-box">
        <span class="dpbb-stage-trans-dot"></span>
        <span class="dpbb-stage-trans-label" id="dpbbStageTransLabel">INGRESSO IN MARE APERTO · SURF POV</span>
        <div class="dpbb-stage-trans-bar"><span></span></div>
      </div>
    </div>

    <!-- Maschera Ottica Binocolo (Step 01 Zoom 2.3x) -->
    <div class="dpbb-bino-hud" id="dpbbBinoHud" aria-hidden="true">
      <div class="dpbb-bino-mask"></div>
      <div class="dpbb-bino-reticle">
        <div class="dpbb-bino-top">
          <span class="dpbb-bino-compass" id="dpbbBinoCompass">000° N</span>
          <span class="dpbb-bino-zoom">OPTICAL 2.3× · FOV 22°</span>
        </div>
        <div class="dpbb-bino-crosshair"></div>
        <div class="dpbb-bino-bottom">
          <span data-bb-i18n="b_bino_scan">SCANSIONE CORRENTI MARINE · CLUSTER AD ALTA RESA ATTIVO</span>
          <button type="button" class="dpbb-bino-exit" id="dpbbBinoExitBtn" data-bb-i18n="b_bino_off">✕ Abbassa Binocolo</button>
        </div>
      </div>
    </div>

    <!-- Suggerimento discreto sguardo libero -->
    <div class="dpbb-look-hint" id="dpbbLookHint" data-bb-i18n="b_look_hint_bay">
      Visuale 360° attiva: muovi il mouse o scorri in orizzontale · Clicca le tappe per avanzare
    </div>

    <!-- Barra progresso sottile -->
    <div class="dpbb-progress-line" aria-hidden="true">
      <div class="dpbb-progress-fill" id="dpbbProgressFill"></div>
    </div>

    <!-- Barra di navigazione inferiore: tutti i punti 01..09 cliccabili (anche su mobile!) -->
    <nav class="dpbb-waypoints" id="dpbbWaypoints" aria-label="Fasi POV e Tappe Costiere">
      <div class="dpbb-wp-steps">
        ${stepChapters
          .map(
            (s, i) => `
          <button type="button" class="dpbb-wp-btn dpbb-wp-step ${i === 0 ? 'is-active' : ''}" data-chapter-idx="${s.idx}">
            <span class="dpbb-wp-code">${s.code}</span>
            <span class="dpbb-wp-step-label" data-i18n="method_${s.stepNum}_title">${s.name}</span>
          </button>`
          )
          .join('')}
      </div>
      <span class="dpbb-wp-sep" aria-hidden="true"></span>
      <div class="dpbb-wp-bays">
        ${bayChapters
          .map(
            (s) => `
          <button type="button" class="dpbb-wp-btn" data-chapter-idx="${s.idx}" aria-label="${s.code} ${s.name}">
            <span class="dpbb-wp-code">${s.code}</span>
            <span class="dpbb-wp-dot"></span>
            <span class="dpbb-wp-name">${s.name}</span>
          </button>`
          )
          .join('')}
      </div>
    </nav>

    <!-- Layer Pannelli: 3 capsule compatte POV + 6 card costiere -->
    <main class="dpbb-stage-layer" id="dpbbStageLayer">

      <!-- STEP 01 · STUDIO (Baia Diorama 360°) -->
      <section class="dpbb-panel dpbb-panel-pov is-active" data-chapter-idx="0">
        <div class="dpbb-pov-card">
          <div class="dpbb-meta">
            <span class="dpbb-badge">01 · STUDIO</span>
            <span class="dpbb-sub-tag" data-bb-i18n="b_step1_kicker">STEP 01 · BAIA DI PARTENZA (360°)</span>
          </div>
          <h1 class="dpbb-pov-title" data-i18n="method_1_title">Studio</h1>
          <p class="dpbb-pov-desc" data-i18n="method_1_text">Leggiamo le correnti prima di entrare in acqua. Analizziamo il mercato, identifichiamo i cluster di acquisto ad alta resa e definiamo un posizionamento inattaccabile.</p>
          <div class="dpbb-actions">
            <button type="button" class="dpbb-btn dpbb-btn-primary" id="dpbbBinoToggle" data-bb-i18n="b_bino_on">🔭 Usa Binocolo ( Correnti )</button>
            <button type="button" class="dpbb-btn dpbb-btn-ghost" data-jump-chapter="1" data-bb-i18n="b_to_step2">02 Preparazione →</button>
          </div>
        </div>
      </section>

      <!-- STEP 02 · PREPARAZIONE (Tavola GLB + Mano Waxing + Leash & GPS) -->
      <section class="dpbb-panel dpbb-panel-pov" data-chapter-idx="1">
        <div class="dpbb-pov-card">
          <div class="dpbb-meta">
            <span class="dpbb-badge">02 · PREPARAZIONE</span>
            <span class="dpbb-sub-tag" data-bb-i18n="b_step2_kicker">STEP 02 · PREPARAZIONE SULLA RIVA (360°)</span>
          </div>
          <h2 class="dpbb-pov-title" data-i18n="method_2_title">Preparazione</h2>
          <p class="dpbb-pov-desc" data-i18n="method_2_text">Costruiamo l'infrastruttura tecnologica. Integriamo CRM, marketing automation e sistemi di tracciamento affinché nessun dato e nessuna opportunità vengano dispersi.</p>
          <div class="dpbb-prep-tags" id="dpbbPrepTags">
            <span>✓ WAX GRIP</span>
            <span>✓ LEASH LOCK</span>
            <span>✓ GPS / CRM SYNC</span>
          </div>
          <div class="dpbb-actions">
            <button type="button" class="dpbb-btn dpbb-btn-ghost" data-jump-chapter="0" data-bb-i18n="b_back_step1">← 01 Studio</button>
            <button type="button" class="dpbb-btn dpbb-btn-ghost" id="dpbbPrepActionBtn" data-bb-i18n="b_prep_btn">⚙️ Check Wax, Leash &amp; GPS</button>
            <button type="button" class="dpbb-btn dpbb-btn-primary" data-jump-chapter="2" data-bb-i18n="b_to_step3">🌊 03 Azione →</button>
          </div>
        </div>
      </section>

      <!-- STEP 03 · AZIONE (Surf in Prima Persona senza bottone piedi!) -->
      <section class="dpbb-panel dpbb-panel-pov" data-chapter-idx="2">
        <div class="dpbb-pov-card">
          <div class="dpbb-meta">
            <span class="dpbb-badge">03 · AZIONE</span>
            <span class="dpbb-sub-tag" data-bb-i18n="b_step3_kicker">STEP 03 · IN ACQUA (SURF POV 180°)</span>
          </div>
          <h2 class="dpbb-pov-title" data-i18n="method_3_title">Azione</h2>
          <p class="dpbb-pov-desc" data-i18n="method_3_text">Cavalchiamo l'onda. Attiviamo strategie di acquisizione mirate e ottimizziamo i tassi di conversione in modo continuo, con un focus ossessivo sull'esecuzione.</p>
          <div class="dpbb-actions">
            <button type="button" class="dpbb-btn dpbb-btn-ghost" data-jump-chapter="1" data-bb-i18n="b_back_step2">← 02 Preparazione</button>
            <button type="button" class="dpbb-btn dpbb-btn-primary" data-jump-chapter="3" data-bb-i18n="b_to_coast">04 Esplora la Costa →</button>
          </div>
        </div>
      </section>

      <!-- 04 · STRATEGY & DNA -->
      <section class="dpbb-panel dpbb-side-right" data-chapter-idx="3">
        <div class="dpbb-card">
          <div class="dpbb-meta">
            <span class="dpbb-badge">04 · STRATEGY &amp; DNA</span>
            <span class="dpbb-sub-tag" data-bb-bay-sub="3">Il Faro &amp; La Rosa dei Venti</span>
          </div>
          <div class="dpbb-eyebrow" data-i18n="about_eye"><span class="eye-num">002</span> Chi Siamo</div>
          <h2 class="dpbb-title-md" data-i18n="about_title">Da oltre 15 anni lavoriamo nel <span class="cy">B2B</span></h2>
          <p class="dpbb-desc" data-i18n="s5_desc">La strategia digitale che unisce tutti i canali e le automazioni in un sistema di crescita coerente e misurabile. Definiamo le metriche da scalare e l'architettura dei canali.</p>
          <div class="dpbb-actions">
            <a href="pages/strategia-marketing.html" class="dpbb-btn dpbb-btn-primary" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
            <button type="button" class="dpbb-btn dpbb-btn-ghost" data-jump-chapter="2" data-bb-i18n="b_prev_bay">← Precedente</button>
            <button type="button" class="dpbb-btn dpbb-btn-ghost" data-jump-chapter="4" data-bb-i18n="b_next_bay">Prossima baia →</button>
          </div>
        </div>
      </section>

      <!-- 05 · LEAD GEN B2B -->
      <section class="dpbb-panel dpbb-side-left" data-chapter-idx="4">
        <div class="dpbb-card">
          <div class="dpbb-meta">
            <span class="dpbb-badge">05 · LEAD GEN B2B</span>
            <span class="dpbb-sub-tag" data-bb-bay-sub="4">Il Porto Commerciale</span>
          </div>
          <h2 class="dpbb-title-md" data-i18n="s1_heading">LEAD <br><span class="og-title-outline">GENERATION</span></h2>
          <h3 class="dpbb-subtitle" data-i18n="s1_title">Acquisizione B2B</h3>
          <p class="dpbb-desc" data-i18n="s1_desc">Costruiamo sistemi prevedibili che ti portano contatti qualificati. Intercettiamo chi ha già bisogno del tuo prodotto e risvegliamo l'interesse di chi non ti conosce, azzerando la dispersione di budget.</p>
          <div class="dpbb-chips">
            <span>LinkedIn + Google Intent</span>
            <span>ABM &amp; ICP Profiling</span>
            <span>SQL Routing su CRM</span>
          </div>
          <div class="dpbb-actions">
            <a href="pages/lead-generation.html" class="dpbb-btn dpbb-btn-primary" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
            <button type="button" class="dpbb-btn dpbb-btn-ghost" data-jump-chapter="3" data-bb-i18n="b_prev_bay">← Precedente</button>
            <button type="button" class="dpbb-btn dpbb-btn-ghost" data-jump-chapter="5" data-bb-i18n="b_next_bay">Prossima baia →</button>
          </div>
        </div>
      </section>

      <!-- 06 · ECOMMERCE & CRO -->
      <section class="dpbb-panel dpbb-side-right" data-chapter-idx="5">
        <div class="dpbb-card">
          <div class="dpbb-meta">
            <span class="dpbb-badge">06 · ECOMMERCE &amp; CRO</span>
            <span class="dpbb-sub-tag" data-bb-bay-sub="5">La Baia del Mercato</span>
          </div>
          <h2 class="dpbb-title-md" data-i18n="s2_heading"><span class="og-title-outline">ECOMMERCE</span><br>B2B</h2>
          <h3 class="dpbb-subtitle" data-i18n="s2_title">Ottimizzazione Conversioni</h3>
          <p class="dpbb-desc" data-i18n="s2_desc">Miglioramento netto della conversione nel mondo eCommerce. Rimuoviamo ogni ostacolo all'acquisto, ottimizzando l'esperienza dell'utente per massimizzare il volume delle transazioni.</p>
          <div class="dpbb-chips">
            <span>Checkout senza attriti</span>
            <span>Listini B2B &amp; Riordino</span>
            <span>A/B Testing &amp; CRO</span>
          </div>
          <div class="dpbb-actions">
            <a href="pages/ecommerce-cro.html" class="dpbb-btn dpbb-btn-primary" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
            <button type="button" class="dpbb-btn dpbb-btn-ghost" data-jump-chapter="4" data-bb-i18n="b_prev_bay">← Precedente</button>
            <button type="button" class="dpbb-btn dpbb-btn-ghost" data-jump-chapter="6" data-bb-i18n="b_next_bay">Prossima baia →</button>
          </div>
        </div>
      </section>

      <!-- 07 · AGENTIC AI -->
      <section class="dpbb-panel dpbb-side-left" data-chapter-idx="6">
        <div class="dpbb-card">
          <div class="dpbb-meta">
            <span class="dpbb-badge">07 · AGENTIC AI</span>
            <span class="dpbb-sub-tag" data-bb-bay-sub="6">Lo Scoglio del Robot AI</span>
          </div>
          <h2 class="dpbb-title-md" data-i18n="s3_heading">AGENTIC <br><span class="og-title-outline">AI</span></h2>
          <h3 class="dpbb-subtitle" data-i18n="s3_title">Agenti su Misura</h3>
          <p class="dpbb-desc" data-i18n="s3_desc">La soluzione AI giusta per il tuo business: analizziamo i processi, individuiamo dove l'AI genera impatto e costruiamo agenti su misura, senza soluzioni preconfezionate.</p>
          <div class="dpbb-chips">
            <span>AI Audit &amp; Custom Agents</span>
            <span>Sales &amp; Research Copilot</span>
            <span>Human-in-the-Loop</span>
          </div>
          <div class="dpbb-actions">
            <a href="pages/agentic-ai.html" class="dpbb-btn dpbb-btn-primary" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
            <button type="button" class="dpbb-btn dpbb-btn-ghost" data-jump-chapter="5" data-bb-i18n="b_prev_bay">← Precedente</button>
            <button type="button" class="dpbb-btn dpbb-btn-ghost" data-jump-chapter="7" data-bb-i18n="b_next_bay">Prossima baia →</button>
          </div>
        </div>
      </section>

      <!-- 08 · AUTOMATION & WEB -->
      <section class="dpbb-panel dpbb-side-right" data-chapter-idx="7">
        <div class="dpbb-card">
          <div class="dpbb-meta">
            <span class="dpbb-badge">08 · AUTOMATION &amp; WEB</span>
            <span class="dpbb-sub-tag" data-bb-bay-sub="7">I Cantieri &amp; Le Chiuse</span>
          </div>
          <div class="dpbb-dual-svc">
            <div>
              <h2 class="dpbb-title-sm" data-i18n="s4_heading"><span class="og-title-outline">MARKETING</span> AUTOMATION</h2>
              <p class="dpbb-desc-sm" data-i18n="s4_desc">Eliminiamo i silos tra social, ads, web, database e CRM in un'unica infrastruttura connessa.</p>
              <a href="pages/marketing-automation.html" class="dpbb-link-inline" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
            </div>
            <div class="dpbb-divider"></div>
            <div>
              <h2 class="dpbb-title-sm" data-i18n="s6_heading"><span class="og-title-outline">SITI</span> &amp; APP WEB</h2>
              <p class="dpbb-desc-sm" data-i18n="s6_desc">Siti B2B ad alta conversione e web application su misura con integrazione CRM nativa.</p>
              <a href="pages/siti-web.html" class="dpbb-link-inline" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
            </div>
          </div>
          <div class="dpbb-actions">
            <button type="button" class="dpbb-btn dpbb-btn-ghost" data-jump-chapter="6" data-bb-i18n="b_prev_bay">← Precedente</button>
            <button type="button" class="dpbb-btn dpbb-btn-primary" data-jump-chapter="8">THE PEAK →</button>
          </div>
        </div>
      </section>

      <!-- 09 · THE PEAK (CONTATTI FINALI) -->
      <section class="dpbb-panel dpbb-side-left dpbb-panel-peak" data-chapter-idx="8">
        <div class="dpbb-card dpbb-card-peak">
          <div class="dpbb-meta">
            <span class="dpbb-badge dpbb-badge-gold">09 · THE PEAK</span>
            <span class="dpbb-sub-tag" data-bb-bay-sub="8">L'Arco Naturale &amp; La Vetta</span>
            <button type="button" class="dpbb-btn dpbb-btn-ghost dpbb-btn-xs" data-jump-chapter="7" data-bb-i18n="b_prev_bay">← Precedente</button>
          </div>
          <div class="dpbb-eyebrow" data-i18n="contact_eye"><span class="eye-num">004</span> Contatti</div>
          <h2 class="dpbb-title-md" data-i18n="contact_title">Dove vuoi migliorare il tuo <span class="cy">business?</span></h2>
          <p class="dpbb-desc" data-i18n="contact_sub">Non usiamo script preimpostati. Inviaci la tua richiesta: analizzeremo i tuoi dati e fisseremo una chiacchierata esplorativa senza impegno.</p>
          <div id="dpbbContactHost" class="dpbb-contact-host"></div>
        </div>
      </section>

    </main>
  `;

  document.body.appendChild(root);

  const form = document.getElementById('contactForm');
  const host = document.getElementById('dpbbContactHost');
  let origParent = null;
  let origNext = null;
  if (form && host) {
    origParent = form.parentNode;
    origNext = form.nextSibling;
    host.appendChild(form);
  }

  root.addEventListener('click', (e) => {
    const wp = e.target.closest('[data-chapter-idx].dpbb-wp-btn');
    if (wp && handlers.onJumpChapter) {
      handlers.onJumpChapter(parseInt(wp.getAttribute('data-chapter-idx'), 10));
      return;
    }
    const jump = e.target.closest('[data-jump-chapter]');
    if (jump && handlers.onJumpChapter) {
      handlers.onJumpChapter(parseInt(jump.getAttribute('data-jump-chapter'), 10));
      return;
    }
    if (e.target.closest('#dpbbBinoToggle') || e.target.closest('#dpbbBinoExitBtn')) {
      if (handlers.onToggleBinoculars) handlers.onToggleBinoculars();
      return;
    }
    if (e.target.closest('#dpbbPrepActionBtn')) {
      if (handlers.onTriggerPrep) handlers.onTriggerPrep();
      const tags = document.getElementById('dpbbPrepTags');
      if (tags) tags.classList.add('is-highlighted');
      const btn = document.getElementById('dpbbPrepActionBtn');
      const dict = B_I18N[getLang()] || B_I18N.it;
      if (btn) btn.textContent = dict.b_prep_done;
    }
  });

  if (window.DPDesign && typeof window.DPDesign.decorateLinks === 'function') {
    window.DPDesign.decorateLinks('B-BACKUP');
  }
  if (window.DPI18n && typeof window.DPI18n.refresh === 'function') {
    window.DPI18n.refresh();
  }
  applyDesignBStrings(root, { worldStage: 'diorama' });

  const panels = Array.from(root.querySelectorAll('.dpbb-panel'));
  const wpBtns = Array.from(root.querySelectorAll('.dpbb-wp-btn'));
  const progressFill = document.getElementById('dpbbProgressFill');
  const binoHud = document.getElementById('dpbbBinoHud');
  const binoCompass = document.getElementById('dpbbBinoCompass');
  const lookHint = document.getElementById('dpbbLookHint');
  const stageTransEl = document.getElementById('dpbbStageTransition');
  const stageTransLabel = document.getElementById('dpbbStageTransLabel');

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

    if (worldStage !== lastStageShown) {
      lastStageShown = worldStage;
      const dict = B_I18N[getLang()] || B_I18N.it;
      if (lookHint) {
        lookHint.textContent =
          worldStage === 'surf' ? dict.b_look_hint_surf : dict.b_look_hint_bay;
        lookHint.classList.remove('is-hidden');
      }
    }

    // Maschera ottica binocolo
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

    for (let i = 0; i < wpBtns.length; i++) {
      const cIdx = parseInt(wpBtns[i].getAttribute('data-chapter-idx'), 10);
      wpBtns[i].classList.toggle('is-active', cIdx === activeChapterIdx);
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
      panel.style.pointerEvents = isInteractive ? 'auto' : 'none';
      const shiftY = (i - scaled) * 18;
      panel.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
    }

    const binoBtn = document.getElementById('dpbbBinoToggle');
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
    canvas: document.getElementById('dpbbWorldCanvas'),
    setStageTransition,
    updateUI,
    restoreForm
  };
}
