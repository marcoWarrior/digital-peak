// ─────────────────────────────────────────────────────────────────────────
//  cookie-consent.js — Digital Peak
//  Gestione consenso Cookie/Storage GDPR (IT/EN/ES), Modale Preferenze,
//  Launcher discreto su Home 3D e sincronizzazione blocchi [data-legal-lang].
// ─────────────────────────────────────────────────────────────────────────
(function () {
  'use strict';

  var STORAGE_KEY = 'dp_cookie_prefs';
  var CONSENT_VERSION = '2026-01';

  var COPY = {
    it: {
      bannerTitle: 'Cookie & Privacy',
      bannerText: 'Utilizziamo storage tecnico necessario al funzionamento del sito (lingua, grafica 3D). Nessun cookie analitico o di marketing è attualmente attivo; puoi gestire o aggiornare le tue preferenze in qualsiasi momento.',
      acceptAll: 'Accetta tutti',
      onlyEssential: 'Solo tecnici',
      preferences: 'Preferenze',
      privacyLink: 'Privacy Policy',
      cookieLink: 'Cookie Policy',
      modalTitle: 'Preferenze Cookie & Storage',
      modalDesc: 'Scegli quali categorie abilitare. Gli strumenti analitici e di marketing sono disattivati di default e verranno attivati solo previo consenso esplicito.',
      catNecessaryTitle: 'Tecnici / Necessari',
      catNecessaryBadge: 'Sempre attivo',
      catNecessaryDesc: 'Indispensabili per memorizzare la lingua selezionata, le preferenze di accessibilità (onde 3D) e questa scelta di consenso.',
      catAnalyticsTitle: 'Analytics / Statistiche',
      catAnalyticsBadge: 'Non attivo sul sito',
      catAnalyticsDesc: 'Predisposto per future statistiche aggregate sulle visite. Attualmente nessuno script analitico di terze parti è installato.',
      catMarketingTitle: 'Marketing / Profilazione',
      catMarketingBadge: 'Non attivo sul sito',
      catMarketingDesc: 'Predisposto per eventuali campagne future (Google Ads, LinkedIn, Meta). Attualmente nessuno script pubblicitario è attivo.',
      savePrefs: 'Salva preferenze',
      closeLabel: 'Chiudi pannello preferenze',
      launcherAria: 'Link legali e preferenze cookie',
      launcherPrefs: 'Cookie'
    },
    en: {
      bannerTitle: 'Cookies & Privacy',
      bannerText: 'We use technical storage strictly necessary for the site to work (language, 3D preferences). No analytics or marketing cookies are currently active; you can manage or update your preferences at any time.',
      acceptAll: 'Accept all',
      onlyEssential: 'Essential only',
      preferences: 'Preferences',
      privacyLink: 'Privacy Policy',
      cookieLink: 'Cookie Policy',
      modalTitle: 'Cookie & Storage Preferences',
      modalDesc: 'Choose which categories to enable. Analytics and marketing tools are disabled by default and will only run with your explicit consent.',
      catNecessaryTitle: 'Technical / Necessary',
      catNecessaryBadge: 'Always active',
      catNecessaryDesc: 'Essential to remember your selected language, accessibility settings (3D waves), and this consent choice.',
      catAnalyticsTitle: 'Analytics / Statistics',
      catAnalyticsBadge: 'Currently inactive',
      catAnalyticsDesc: 'Prepared for future aggregated visit statistics. Currently no third-party analytics scripts are installed.',
      catMarketingTitle: 'Marketing / Profiling',
      catMarketingBadge: 'Currently inactive',
      catMarketingDesc: 'Prepared for potential future campaigns (Google Ads, LinkedIn, Meta). Currently no advertising scripts are active.',
      savePrefs: 'Save preferences',
      closeLabel: 'Close preferences dialog',
      launcherAria: 'Legal links and cookie preferences',
      launcherPrefs: 'Cookies'
    },
    es: {
      bannerTitle: 'Cookies y Privacidad',
      bannerText: 'Utilizamos almacenamiento técnico necesario para el funcionamiento del sitio (idioma, preferencias 3D). Actualmente no hay cookies analíticas ni de marketing activas; puedes gestionar tus preferencias en cualquier momento.',
      acceptAll: 'Aceptar todas',
      onlyEssential: 'Solo técnicas',
      preferences: 'Preferencias',
      privacyLink: 'Política de Privacidad',
      cookieLink: 'Política de Cookies',
      modalTitle: 'Preferencias de Cookies y Almacenamiento',
      modalDesc: 'Elige qué categorías habilitar. Las herramientas analíticas y de marketing están desactivadas por defecto y solo se activarán con tu consentimiento explícito.',
      catNecessaryTitle: 'Técnicas / Necesarias',
      catNecessaryBadge: 'Siempre activo',
      catNecessaryDesc: 'Imprescindibles para recordar el idioma seleccionado, los ajustes de accesibilidad (olas 3D) y esta elección de consentimiento.',
      catAnalyticsTitle: 'Analíticas / Estadísticas',
      catAnalyticsBadge: 'Inactivo actualmente',
      catAnalyticsDesc: 'Preparado para futuras estadísticas agregadas de visitas. Actualmente no hay scripts analíticos de terceros instalados.',
      catMarketingTitle: 'Marketing / Perfilado',
      catMarketingBadge: 'Inactivo actualmente',
      catMarketingDesc: 'Preparado para eventuales campañas futuras (Google Ads, LinkedIn, Meta). Actualmente no hay scripts publicitarios activos.',
      savePrefs: 'Guardar preferencias',
      closeLabel: 'Cerrar panel de preferencias',
      launcherAria: 'Enlaces legales y preferencias de cookies',
      launcherPrefs: 'Cookies'
    }
  };

  function getPagesPrefix() {
    var path = (window.location.pathname || '').replace(/\\/g, '/');
    return path.indexOf('/pages/') !== -1 ? '' : 'pages/';
  }

  function resolveUrl(file) {
    var raw = getPagesPrefix() + file;
    if (window.DPDesign && typeof window.DPDesign.withDesign === 'function') {
      return window.DPDesign.withDesign(raw);
    }
    return raw;
  }

  function getLang() {
    var lang = '';
    if (window.DPI18n && typeof window.DPI18n.getLang === 'function') {
      lang = window.DPI18n.getLang();
    }
    if (!lang) {
      try {
        lang = localStorage.getItem('dp_lang') || '';
      } catch (_) {}
    }
    if (!lang) {
      lang = document.documentElement.lang || 'it';
    }
    lang = String(lang).toLowerCase().slice(0, 2);
    return COPY[lang] ? lang : 'it';
  }

  function readSavedPrefs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      return {
        version: parsed.version || CONSENT_VERSION,
        necessary: true,
        analytics: Boolean(parsed.analytics),
        marketing: Boolean(parsed.marketing),
        updatedAt: parsed.updatedAt || null
      };
    } catch (_) {
      return null;
    }
  }

  function dispatchConsent(prefs) {
    try {
      window.dispatchEvent(new CustomEvent('dp:consent', { detail: prefs }));
    } catch (_) {}
  }

  function savePrefs(input) {
    var prefs = {
      version: CONSENT_VERSION,
      necessary: true,
      analytics: Boolean(input && input.analytics),
      marketing: Boolean(input && input.marketing),
      updatedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (_) {}
    dispatchConsent(prefs);
    syncVisibility();
    return prefs;
  }

  function syncLegalBlocks(lang) {
    var blocks = document.querySelectorAll('[data-legal-lang]');
    if (!blocks.length) return;
    var active = lang || getLang();
    var hasMatch = false;
    blocks.forEach(function (el) {
      if (el.getAttribute('data-legal-lang') === active) hasMatch = true;
    });
    var target = hasMatch ? active : 'it';
    blocks.forEach(function (el) {
      var match = el.getAttribute('data-legal-lang') === target;
      el.hidden = !match;
      el.style.display = match ? '' : 'none';
    });
  }

  function stop3DBubble(el) {
    if (!el) return;
    ['pointerdown', 'touchstart'].forEach(function (evt) {
      el.addEventListener(evt, function (e) {
        e.stopPropagation();
      }, { passive: true });
    });
    el.addEventListener('wheel', function (e) {
      e.stopPropagation();
    }, { passive: true });
  }

  var bannerEl = null;
  var modalEl = null;
  var launcherEl = null;
  var analyticsInput = null;
  var marketingInput = null;
  var lastFocusedBeforeModal = null;

  function ensureUI() {
    if (!document.body) return;
    if (!bannerEl) {
      bannerEl = document.createElement('aside');
      bannerEl.id = 'dpCookieBanner';
      bannerEl.className = 'dp-cookie-banner';
      bannerEl.setAttribute('role', 'region');
      bannerEl.setAttribute('aria-live', 'polite');
      bannerEl.hidden = true;
      document.body.appendChild(bannerEl);
      stop3DBubble(bannerEl);

      bannerEl.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-consent-action]');
        if (!btn) return;
        var action = btn.getAttribute('data-consent-action');
        if (action === 'accept-all') {
          savePrefs({ analytics: true, marketing: true });
        } else if (action === 'essential-only') {
          savePrefs({ analytics: false, marketing: false });
        } else if (action === 'open-prefs') {
          openPreferences();
        }
      });
    }

    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.id = 'dpCookieModal';
      modalEl.className = 'dp-cookie-modal';
      modalEl.setAttribute('role', 'dialog');
      modalEl.setAttribute('aria-modal', 'true');
      modalEl.setAttribute('aria-labelledby', 'dpCookieModalTitle');
      modalEl.hidden = true;
      document.body.appendChild(modalEl);
      stop3DBubble(modalEl);

      modalEl.addEventListener('click', function (e) {
        if (e.target === modalEl || e.target.closest('[data-consent-close]')) {
          closePreferences();
          return;
        }
        var btn = e.target.closest('[data-consent-action]');
        if (!btn) return;
        var action = btn.getAttribute('data-consent-action');
        if (action === 'save-prefs') {
          savePrefs({
            analytics: analyticsInput ? analyticsInput.checked : false,
            marketing: marketingInput ? marketingInput.checked : false
          });
          closePreferences();
        } else if (action === 'accept-all') {
          savePrefs({ analytics: true, marketing: true });
          closePreferences();
        } else if (action === 'essential-only') {
          savePrefs({ analytics: false, marketing: false });
          closePreferences();
        }
      });
    }

    if (!launcherEl && document.getElementById('home')) {
      launcherEl = document.createElement('div');
      launcherEl.id = 'dpCookieLauncher';
      launcherEl.className = 'dp-cookie-launcher';
      launcherEl.hidden = true;
      document.body.appendChild(launcherEl);
      stop3DBubble(launcherEl);

      launcherEl.addEventListener('click', function (e) {
        var prefsBtn = e.target.closest('[data-cookie-prefs]');
        if (prefsBtn) {
          e.preventDefault();
          openPreferences();
        }
      });
    }

    renderStrings();
  }

  function renderStrings() {
    var lang = getLang();
    var t = COPY[lang] || COPY.it;
    var privacyHref = resolveUrl('privacy-policy.html');
    var cookieHref = resolveUrl('cookie-policy.html');
    var saved = readSavedPrefs();

    if (bannerEl) {
      bannerEl.setAttribute('aria-label', t.bannerTitle);
      bannerEl.innerHTML =
        '<div class="dp-cb-head">' +
          '<span class="dp-cb-title">' + t.bannerTitle + '</span>' +
          '<div class="dp-cb-links">' +
            '<a href="' + privacyHref + '">' + t.privacyLink + '</a>' +
            '<span aria-hidden="true">·</span>' +
            '<a href="' + cookieHref + '">' + t.cookieLink + '</a>' +
          '</div>' +
        '</div>' +
        '<p class="dp-cb-text">' + t.bannerText + '</p>' +
        '<div class="dp-cb-actions">' +
          '<button type="button" class="dp-cb-btn dp-cb-btn-ghost" data-consent-action="open-prefs">' + t.preferences + '</button>' +
          '<button type="button" class="dp-cb-btn dp-cb-btn-ghost" data-consent-action="essential-only">' + t.onlyEssential + '</button>' +
          '<button type="button" class="dp-cb-btn dp-cb-btn-primary" data-consent-action="accept-all">' + t.acceptAll + '</button>' +
        '</div>';
    }

    if (modalEl) {
      var analyticsChecked = saved ? saved.analytics : false;
      var marketingChecked = saved ? saved.marketing : false;
      modalEl.innerHTML =
        '<div class="dp-cm-dialog">' +
          '<div class="dp-cm-head">' +
            '<h2 class="dp-cm-title" id="dpCookieModalTitle">' + t.modalTitle + '</h2>' +
            '<button type="button" class="dp-cm-close" data-consent-close aria-label="' + t.closeLabel + '">✕</button>' +
          '</div>' +
          '<p class="dp-cm-desc">' + t.modalDesc + '</p>' +
          '<div class="dp-cm-cats">' +
            '<div class="dp-cm-cat">' +
              '<div class="dp-cm-cat-info">' +
                '<div class="dp-cm-cat-head">' +
                  '<strong>' + t.catNecessaryTitle + '</strong>' +
                  '<span class="dp-cm-badge dp-cm-badge-on">' + t.catNecessaryBadge + '</span>' +
                '</div>' +
                '<p>' + t.catNecessaryDesc + '</p>' +
              '</div>' +
              '<label class="dp-cm-switch is-locked">' +
                '<input type="checkbox" checked disabled aria-label="' + t.catNecessaryTitle + '">' +
                '<span class="dp-cm-slider"></span>' +
              '</label>' +
            '</div>' +
            '<div class="dp-cm-cat">' +
              '<div class="dp-cm-cat-info">' +
                '<div class="dp-cm-cat-head">' +
                  '<strong>' + t.catAnalyticsTitle + '</strong>' +
                  '<span class="dp-cm-badge">' + t.catAnalyticsBadge + '</span>' +
                '</div>' +
                '<p>' + t.catAnalyticsDesc + '</p>' +
              '</div>' +
              '<label class="dp-cm-switch">' +
                '<input type="checkbox" id="dpConsentAnalytics"' + (analyticsChecked ? ' checked' : '') + ' aria-label="' + t.catAnalyticsTitle + '">' +
                '<span class="dp-cm-slider"></span>' +
              '</label>' +
            '</div>' +
            '<div class="dp-cm-cat">' +
              '<div class="dp-cm-cat-info">' +
                '<div class="dp-cm-cat-head">' +
                  '<strong>' + t.catMarketingTitle + '</strong>' +
                  '<span class="dp-cm-badge">' + t.catMarketingBadge + '</span>' +
                '</div>' +
                '<p>' + t.catMarketingDesc + '</p>' +
              '</div>' +
              '<label class="dp-cm-switch">' +
                '<input type="checkbox" id="dpConsentMarketing"' + (marketingChecked ? ' checked' : '') + ' aria-label="' + t.catMarketingTitle + '">' +
                '<span class="dp-cm-slider"></span>' +
              '</label>' +
            '</div>' +
          '</div>' +
          '<div class="dp-cm-foot">' +
            '<div class="dp-cm-foot-links">' +
              '<a href="' + privacyHref + '">' + t.privacyLink + '</a>' +
              '<a href="' + cookieHref + '">' + t.cookieLink + '</a>' +
            '</div>' +
            '<div class="dp-cm-foot-actions">' +
              '<button type="button" class="dp-cb-btn dp-cb-btn-ghost" data-consent-action="essential-only">' + t.onlyEssential + '</button>' +
              '<button type="button" class="dp-cb-btn dp-cb-btn-ghost" data-consent-action="save-prefs">' + t.savePrefs + '</button>' +
              '<button type="button" class="dp-cb-btn dp-cb-btn-primary" data-consent-action="accept-all">' + t.acceptAll + '</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      analyticsInput = modalEl.querySelector('#dpConsentAnalytics');
      marketingInput = modalEl.querySelector('#dpConsentMarketing');
    }

    if (launcherEl) {
      launcherEl.setAttribute('aria-label', t.launcherAria);
      launcherEl.innerHTML =
        '<a href="' + privacyHref + '">' + t.privacyLink + '</a>' +
        '<span aria-hidden="true">·</span>' +
        '<a href="' + cookieHref + '">' + t.cookieLink + '</a>' +
        '<span aria-hidden="true">·</span>' +
        '<button type="button" class="dp-cl-btn" data-cookie-prefs>' + t.launcherPrefs + '</button>';
    }
  }

  function syncVisibility() {
    var saved = readSavedPrefs();
    var hasSaved = Boolean(saved);
    if (bannerEl) {
      bannerEl.hidden = hasSaved;
      bannerEl.classList.toggle('is-visible', !hasSaved);
    }
    if (launcherEl) {
      var showLauncher = hasSaved && !(modalEl && !modalEl.hidden);
      launcherEl.hidden = !showLauncher;
      launcherEl.classList.toggle('is-visible', showLauncher);
    }
  }

  function openPreferences() {
    ensureUI();
    renderStrings();
    var saved = readSavedPrefs();
    if (analyticsInput) analyticsInput.checked = saved ? saved.analytics : false;
    if (marketingInput) marketingInput.checked = saved ? saved.marketing : false;
    lastFocusedBeforeModal = document.activeElement;
    if (modalEl) {
      modalEl.hidden = false;
      modalEl.classList.add('is-open');
      var closeBtn = modalEl.querySelector('.dp-cm-close');
      if (closeBtn) closeBtn.focus();
    }
    if (launcherEl) {
      launcherEl.hidden = true;
      launcherEl.classList.remove('is-visible');
    }
  }

  function closePreferences() {
    if (modalEl) {
      modalEl.classList.remove('is-open');
      modalEl.hidden = true;
    }
    syncVisibility();
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      try {
        lastFocusedBeforeModal.focus();
      } catch (_) {}
    }
  }

  function resetConsent() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
    renderStrings();
    syncVisibility();
  }

  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-cookie-prefs]');
    if (!trigger) return;
    if (launcherEl && launcherEl.contains(trigger)) return;
    e.preventDefault();
    openPreferences();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalEl && !modalEl.hidden) {
      closePreferences();
    }
  });

  window.addEventListener('dp:lang', function (e) {
    var nextLang = e && e.detail && e.detail.lang ? e.detail.lang : getLang();
    syncLegalBlocks(nextLang);
    if (bannerEl || modalEl || launcherEl) {
      renderStrings();
      syncVisibility();
    }
  });

  window.DPConsent = {
    get: readSavedPrefs,
    has: function (category) {
      if (category === 'necessary') return true;
      var saved = readSavedPrefs();
      return Boolean(saved && saved[category]);
    },
    save: savePrefs,
    openPreferences: openPreferences,
    reset: resetConsent
  };

  function init() {
    syncLegalBlocks(getLang());
    ensureUI();
    syncVisibility();
    var existing = readSavedPrefs();
    if (existing) {
      dispatchConsent(existing);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
