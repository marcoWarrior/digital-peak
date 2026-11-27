// ─────────────────────────────────────────────────────────────────────────
//  panels.js — Digital Peak · Design A "Sunny Coast"
//  Costruzione dei 7 pannelli UI in vetro chiaro ad alto contrasto sopra la
//  scena 3D (collegati a data-i18n e #contactForm) + shell 3D pagine interne.
// ─────────────────────────────────────────────────────────────────────────
import { COASTAL_STOPS } from '../core/scroll-rig.js';

const A_I18N = {
  it: {
    a_scroll_hint: 'Scorri per navigare la costa ↓',
    a_start_cta: 'Inizia il viaggio ↓',
    a_next_bay: 'Prossima baia →',
    a_back_coast: '← Torna al viaggio costiero (Sunny Coast)',
    a_inner_badge: 'DOSSIER COSTIERO 3D · SCORRI PER ESPLORARE',
    a_stops: [
      'La Spiaggia & Il Molo',
      'Il Faro & La Rosa dei Venti',
      'Il Porto Commerciale',
      'La Baia del Mercato',
      'Lo Scoglio del Robot AI',
      'I Cantieri & Le Chiuse',
      'L\'Onda Gigante & La Vetta'
    ]
  },
  en: {
    a_scroll_hint: 'Scroll to surf the coast ↓',
    a_start_cta: 'Start the voyage ↓',
    a_next_bay: 'Next bay →',
    a_back_coast: '← Back to Coastal Voyage (Sunny Coast)',
    a_inner_badge: '3D COASTAL DOSSIER · SCROLL TO EXPLORE',
    a_stops: [
      'The Beach & Pier',
      'Lighthouse & Compass Rose',
      'Commercial Harbor',
      'Seaside Market Bay',
      'AI Navigator Islet',
      'Shipyards & Smart Locks',
      'Giant Wave & The Peak'
    ]
  },
  es: {
    a_scroll_hint: 'Desplaza para navegar la costa ↓',
    a_start_cta: 'Empezar el viaje ↓',
    a_next_bay: 'Siguiente bahía →',
    a_back_coast: '← Volver al viaje costero (Sunny Coast)',
    a_inner_badge: 'DOSIER COSTERO 3D · DESPLAZA PARA EXPLORAR',
    a_stops: [
      'La Playa y El Muelle',
      'El Faro y La Rosa Náutica',
      'El Puerto Comercial',
      'La Bahía del Mercado',
      'El Islote del Robot IA',
      'Astilleros y Esclusas',
      'La Ola Gigante y La Cima'
    ]
  }
};

function getLang() {
  try {
    return localStorage.getItem('dp_lang') || document.documentElement.lang || 'it';
  } catch (_) {
    return 'it';
  }
}

export function applyDesignAStrings(rootEl) {
  const lang = getLang();
  const dict = A_I18N[lang] || A_I18N.it;
  const scope = rootEl || document;

  scope.querySelectorAll('[data-a-i18n]').forEach((el) => {
    const k = el.getAttribute('data-a-i18n');
    if (k && dict[k]) el.textContent = dict[k];
  });
  scope.querySelectorAll('[data-a-stop-sub]').forEach((el) => {
    const idx = parseInt(el.getAttribute('data-a-stop-sub'), 10);
    if (!Number.isNaN(idx) && dict.a_stops[idx]) {
      el.textContent = dict.a_stops[idx];
    }
  });
}

export function buildHomeExperienceShell(onJumpToStop) {
  let root = document.getElementById('dpaRoot');
  if (root) return { root, canvas: document.getElementById('dpaWorldCanvas'), scrollTrack: document.getElementById('dpaScrollTrack'), panels: Array.from(root.querySelectorAll('.dpa-panel')), restoreForm: () => {} };

  root = document.createElement('div');
  root.id = 'dpaRoot';
  root.className = 'dpa-root dpa-home';

  root.innerHTML = `
    <canvas id="dpaWorldCanvas" class="dpa-world-canvas" aria-hidden="true"></canvas>

    <!-- Traccia di scroll nativo per GSAP ScrollTrigger -->
    <div id="dpaScrollTrack" class="dpa-scroll-track" aria-hidden="true"></div>

    <!-- Barra di progresso minima in basso -->
    <div class="dpa-progress-line" aria-hidden="true">
      <div class="dpa-progress-fill" id="dpaProgressFill"></div>
    </div>

    <!-- Waypoints costieri discreti (solo desktop) -->
    <nav class="dpa-waypoints" id="dpaWaypoints" aria-label="Tappe costiere">
      ${COASTAL_STOPS.map(
        (s, i) => `
        <button type="button" class="dpa-wp-btn ${i === 0 ? 'is-active' : ''}" data-stop-idx="${i}" aria-label="${s.code} ${s.name}">
          <span class="dpa-wp-code">${s.code}</span>
          <span class="dpa-wp-dot"></span>
          <span class="dpa-wp-name">${s.name}</span>
        </button>`
      ).join('')}
    </nav>

    <!-- Viewport dei 7 pannelli costieri in vetro chiaro -->
    <main class="dpa-stage-layer" id="dpaStageLayer">

      <!-- 01 · LAUNCH -->
      <section class="dpa-panel dpa-side-left is-active" data-stop-idx="0">
        <div class="dpa-card dpa-card-hero">
          <div class="dpa-meta">
            <span class="dpa-badge">01 · LAUNCH</span>
            <span class="dpa-sub-tag" data-a-stop-sub="0">La Spiaggia &amp; Il Molo</span>
          </div>
          <div class="dpa-eyebrow" data-i18n="hero_eyebrow">001 — L'onda perfetta</div>
          <h1 class="dpa-title" data-i18n="hero_title">Cavalca l'onda del<br><span class="accent">cambiamento</span></h1>
          <p class="dpa-desc" data-i18n="hero_sub">Strategia, tecnologia e azione per aziende che vogliono dominare il mercato e scalare senza rallentare.</p>
          <div class="dpa-pillars">
            <span><strong>01</strong> <em data-i18n="method_1_title">Studio</em></span>
            <span><strong>02</strong> <em data-i18n="method_2_title">Preparazione</em></span>
            <span><strong>03</strong> <em data-i18n="method_3_title">Azione</em></span>
          </div>
          <div class="dpa-actions">
            <button type="button" class="dpa-btn dpa-btn-primary" data-jump-stop="1" data-a-i18n="a_start_cta">Inizia il viaggio ↓</button>
            <button type="button" class="dpa-btn dpa-btn-ghost" data-jump-stop="6" data-i18n="nav_cta">Inizia ora</button>
          </div>
          <div class="dpa-scroll-hint" data-a-i18n="a_scroll_hint">Scorri per navigare la costa ↓</div>
        </div>
      </section>

      <!-- 02 · STRATEGY & DNA -->
      <section class="dpa-panel dpa-side-right" data-stop-idx="1">
        <div class="dpa-card">
          <div class="dpa-meta">
            <span class="dpa-badge">02 · STRATEGY &amp; DNA</span>
            <span class="dpa-sub-tag" data-a-stop-sub="1">Il Faro &amp; La Rosa dei Venti</span>
          </div>
          <div class="dpa-eyebrow" data-i18n="about_eye"><span class="eye-num">002</span> Chi Siamo</div>
          <h2 class="dpa-title-md" data-i18n="about_title">Da oltre 15 anni lavoriamo nel <span class="cy">B2B</span></h2>
          <p class="dpa-desc" data-i18n="about_p">Siamo specialisti nell'analisi della parte bassa del funnel. Non ci interessano i numeri che fanno solo scena: creiamo valore concentrandoci in modo ossessivo sulle azioni che impattano realmente il tuo business.</p>
          <div class="dpa-method-list">
            <div><strong data-i18n="method_1_title">Studio</strong><p data-i18n="method_1_text">Leggiamo le correnti prima di entrare in acqua. Identifichiamo cluster ad alta resa e posizionamento.</p></div>
            <div><strong data-i18n="method_2_title">Preparazione</strong><p data-i18n="method_2_text">Costruiamo l'infrastruttura tecnologica: CRM, automation e tracciamento senza dispersioni.</p></div>
            <div><strong data-i18n="method_3_title">Azione</strong><p data-i18n="method_3_text">Cavalchiamo l'onda con strategie di acquisizione mirate ed esecuzione continua.</p></div>
          </div>
          <div class="dpa-actions">
            <a href="pages/strategia-marketing.html" class="dpa-btn dpa-btn-primary" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
            <button type="button" class="dpa-btn dpa-btn-ghost" data-jump-stop="2" data-a-i18n="a_next_bay">Prossima baia →</button>
          </div>
        </div>
      </section>

      <!-- 03 · LEAD GEN B2B -->
      <section class="dpa-panel dpa-side-left" data-stop-idx="2">
        <div class="dpa-card">
          <div class="dpa-meta">
            <span class="dpa-badge">03 · LEAD GEN B2B</span>
            <span class="dpa-sub-tag" data-a-stop-sub="2">Il Porto Commerciale</span>
          </div>
          <h2 class="dpa-title-md" data-i18n="s1_heading">LEAD <br><span class="og-title-outline">GENERATION</span></h2>
          <h3 class="dpa-subtitle" data-i18n="s1_title">Acquisizione B2B</h3>
          <p class="dpa-desc" data-i18n="s1_desc">Costruiamo sistemi prevedibili che ti portano contatti qualificati. Intercettiamo chi ha già bisogno del tuo prodotto e risvegliamo l'interesse di chi non ti conosce, azzerando la dispersione di budget.</p>
          <div class="dpa-chips">
            <span>LinkedIn + Google Intent</span>
            <span>ABM &amp; ICP Profiling</span>
            <span>SQL Routing su CRM</span>
          </div>
          <div class="dpa-actions">
            <a href="pages/lead-generation.html" class="dpa-btn dpa-btn-primary" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
            <button type="button" class="dpa-btn dpa-btn-ghost" data-jump-stop="3" data-a-i18n="a_next_bay">Prossima baia →</button>
          </div>
        </div>
      </section>

      <!-- 04 · ECOMMERCE & CRO -->
      <section class="dpa-panel dpa-side-right" data-stop-idx="3">
        <div class="dpa-card">
          <div class="dpa-meta">
            <span class="dpa-badge">04 · ECOMMERCE &amp; CRO</span>
            <span class="dpa-sub-tag" data-a-stop-sub="3">La Baia del Mercato</span>
          </div>
          <h2 class="dpa-title-md" data-i18n="s2_heading"><span class="og-title-outline">ECOMMERCE</span><br>B2B</h2>
          <h3 class="dpa-subtitle" data-i18n="s2_title">Ottimizzazione Conversioni</h3>
          <p class="dpa-desc" data-i18n="s2_desc">Miglioramento netto della conversione nel mondo eCommerce. Rimuoviamo ogni ostacolo all'acquisto, ottimizzando l'esperienza dell'utente per massimizzare il volume delle transazioni.</p>
          <div class="dpa-chips">
            <span>Checkout senza attriti</span>
            <span>Listini B2B &amp; Riordino</span>
            <span>A/B Testing &amp; CRO</span>
          </div>
          <div class="dpa-actions">
            <a href="pages/ecommerce-cro.html" class="dpa-btn dpa-btn-primary" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
            <button type="button" class="dpa-btn dpa-btn-ghost" data-jump-stop="4" data-a-i18n="a_next_bay">Prossima baia →</button>
          </div>
        </div>
      </section>

      <!-- 05 · AGENTIC AI -->
      <section class="dpa-panel dpa-side-left" data-stop-idx="4">
        <div class="dpa-card">
          <div class="dpa-meta">
            <span class="dpa-badge">05 · AGENTIC AI</span>
            <span class="dpa-sub-tag" data-a-stop-sub="4">Lo Scoglio del Robot AI</span>
          </div>
          <h2 class="dpa-title-md" data-i18n="s3_heading">AGENTIC <br><span class="og-title-outline">AI</span></h2>
          <h3 class="dpa-subtitle" data-i18n="s3_title">Agenti su Misura</h3>
          <p class="dpa-desc" data-i18n="s3_desc">La soluzione AI giusta per il tuo business: analizziamo i processi, individuiamo dove l'AI genera impatto e costruiamo agenti su misura, senza soluzioni preconfezionate.</p>
          <div class="dpa-chips">
            <span>AI Audit &amp; Custom Agents</span>
            <span>Sales &amp; Research Copilot</span>
            <span>Human-in-the-Loop</span>
          </div>
          <div class="dpa-actions">
            <a href="pages/agentic-ai.html" class="dpa-btn dpa-btn-primary" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
            <button type="button" class="dpa-btn dpa-btn-ghost" data-jump-stop="5" data-a-i18n="a_next_bay">Prossima baia →</button>
          </div>
        </div>
      </section>

      <!-- 06 · AUTOMATION & WEB -->
      <section class="dpa-panel dpa-side-right" data-stop-idx="5">
        <div class="dpa-card">
          <div class="dpa-meta">
            <span class="dpa-badge">06 · AUTOMATION &amp; WEB</span>
            <span class="dpa-sub-tag" data-a-stop-sub="5">I Cantieri &amp; Le Chiuse</span>
          </div>
          <div class="dpa-dual-svc">
            <div>
              <h2 class="dpa-title-sm" data-i18n="s4_heading"><span class="og-title-outline">MARKETING</span> AUTOMATION</h2>
              <p class="dpa-desc-sm" data-i18n="s4_desc">Eliminiamo i silos tra social, ads, web, database e CRM in un'unica infrastruttura connessa.</p>
              <a href="pages/marketing-automation.html" class="dpa-link-inline" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
            </div>
            <div class="dpa-divider"></div>
            <div>
              <h2 class="dpa-title-sm" data-i18n="s6_heading"><span class="og-title-outline">SITI</span> &amp; APP WEB</h2>
              <p class="dpa-desc-sm" data-i18n="s6_desc">Siti B2B ad alta conversione e web application su misura con integrazione CRM nativa.</p>
              <a href="pages/siti-web.html" class="dpa-link-inline" data-i18n="s_discover">Scopri il servizio <span>→</span></a>
            </div>
          </div>
          <div class="dpa-actions">
            <button type="button" class="dpa-btn dpa-btn-primary" data-jump-stop="6">THE PEAK →</button>
          </div>
        </div>
      </section>

      <!-- 07 · THE PEAK (CONTATTI & CTA FINALE) -->
      <section class="dpa-panel dpa-side-left dpa-panel-peak" data-stop-idx="6">
        <div class="dpa-card dpa-card-peak">
          <div class="dpa-meta">
            <span class="dpa-badge dpa-badge-gold">07 · THE PEAK</span>
            <span class="dpa-sub-tag" data-a-stop-sub="6">L'Onda Gigante &amp; La Vetta</span>
          </div>
          <div class="dpa-eyebrow" data-i18n="contact_eye"><span class="eye-num">004</span> Contatti</div>
          <h2 class="dpa-title-md" data-i18n="contact_title">Dove vuoi migliorare il tuo <span class="cy">business?</span></h2>
          <p class="dpa-desc" data-i18n="contact_sub">Non usiamo script preimpostati. Inviaci la tua richiesta: analizzeremo i tuoi dati e fisseremo una chiacchierata esplorativa senza impegno.</p>
          <div id="dpaContactHost" class="dpa-contact-host"></div>
        </div>
      </section>

    </main>
  `;

  document.body.appendChild(root);

  // Sposta il vero #contactForm dentro lo stage 07 (THE PEAK) preservando main.js + /api/contact + i18n
  const form = document.getElementById('contactForm');
  const host = document.getElementById('dpaContactHost');
  let origParent = null;
  let origNext = null;
  if (form && host) {
    origParent = form.parentNode;
    origNext = form.nextSibling;
    host.appendChild(form);
  }

  // Click su waypoint e CTA di salto tappa
  root.addEventListener('click', (e) => {
    const wp = e.target.closest('[data-stop-idx].dpa-wp-btn');
    if (wp && onJumpToStop) {
      onJumpToStop(parseInt(wp.getAttribute('data-stop-idx'), 10));
      return;
    }
    const jump = e.target.closest('[data-jump-stop]');
    if (jump && onJumpToStop) {
      onJumpToStop(parseInt(jump.getAttribute('data-jump-stop'), 10));
    }
  });

  if (window.DPDesign && typeof window.DPDesign.decorateLinks === 'function') {
    window.DPDesign.decorateLinks('A');
  }
  if (window.DPI18n && typeof window.DPI18n.refresh === 'function') {
    window.DPI18n.refresh();
  }
  applyDesignAStrings(root);

  const panels = Array.from(root.querySelectorAll('.dpa-panel'));
  const wpBtns = Array.from(root.querySelectorAll('.dpa-wp-btn'));
  const progressFill = document.getElementById('dpaProgressFill');

  function updateUI(progress, activeIdx) {
    if (progressFill) {
      progressFill.style.transform = `scaleX(${Math.max(0, Math.min(1, progress)).toFixed(4)})`;
    }
    for (let i = 0; i < wpBtns.length; i++) {
      wpBtns[i].classList.toggle('is-active', i === activeIdx);
    }

    const scaled = progress * (COASTAL_STOPS.length - 1);
    for (let i = 0; i < panels.length; i++) {
      const panel = panels[i];
      const dist = Math.abs(scaled - i);
      // Plateau ampio e nitido: da dist 0 a 0.28 opacità piena 1.0, poi fade rapido e pulito
      let opacity = 0;
      if (dist <= 0.28) {
        opacity = 1;
      } else if (dist < 0.62) {
        opacity = 1 - (dist - 0.28) / 0.34;
      }
      const isInteractive = i === activeIdx && opacity > 0.35;
      panel.classList.toggle('is-active', isInteractive);
      panel.style.opacity = opacity.toFixed(3);
      panel.style.pointerEvents = isInteractive ? 'auto' : 'none';
      const shiftY = (i - scaled) * 28;
      panel.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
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
    canvas: document.getElementById('dpaWorldCanvas'),
    scrollTrack: document.getElementById('dpaScrollTrack'),
    updateUI,
    restoreForm
  };
}

export function buildInnerExperienceShell() {
  let root = document.getElementById('dpaRoot');
  if (root) return { root, canvas: document.getElementById('dpaWorldCanvas') };

  root = document.createElement('div');
  root.id = 'dpaRoot';
  root.className = 'dpa-root dpa-inner';
  root.innerHTML = `
    <canvas id="dpaWorldCanvas" class="dpa-world-canvas" aria-hidden="true"></canvas>
    <aside class="dpa-inner-bar" aria-label="Navigazione Dossier Costiero">
      <a href="../index.html?design=A" class="dpa-inner-back" data-a-i18n="a_back_coast">← Torna al viaggio costiero (Sunny Coast)</a>
      <span class="dpa-inner-status" data-a-i18n="a_inner_badge">DOSSIER COSTIERO 3D · SCORRI PER ESPLORARE</span>
    </aside>
  `;
  document.body.insertBefore(root, document.body.firstChild);

  if (window.DPDesign && typeof window.DPDesign.decorateLinks === 'function') {
    window.DPDesign.decorateLinks('A');
  }
  applyDesignAStrings(root);

  return {
    root,
    canvas: document.getElementById('dpaWorldCanvas')
  };
}
