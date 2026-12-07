// ─────────────────────────────────────────────
//  main.js — Digital Peak
//  Navigazione, animazioni, parallax, form
// ─────────────────────────────────────────────

const prefersReducedMotion =
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ─── HAMBURGER MENU ───
const navToggle  = document.getElementById('navToggle');
const navLinksEl = document.getElementById('navLinks');
const navOverlay = document.getElementById('navOverlay');

const isMenuOpen = () => navLinksEl?.classList.contains('open') ?? false;

function openMenu() {
  navToggle?.classList.add('open');
  navLinksEl?.classList.add('open');
  navOverlay?.classList.add('open');
  navToggle?.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMenu(restoreFocus = false) {
  const wasOpen = isMenuOpen();
  navToggle?.classList.remove('open');
  navLinksEl?.classList.remove('open');
  navOverlay?.classList.remove('open');
  navToggle?.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
  if (restoreFocus && wasOpen) {
    navToggle?.focus();
  }
}

navToggle?.addEventListener('click', () => (isMenuOpen() ? closeMenu() : openMenu()));
navOverlay?.addEventListener('click', () => closeMenu());
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && isMenuOpen()) closeMenu(true);
});
window.addEventListener('resize', () => {
  if (window.innerWidth >= 768 && isMenuOpen()) closeMenu();
});

// Chiudi il menu mobile al click sui link interni della nav
navLinksEl?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    if (isMenuOpen()) closeMenu();
  });
});

// ─── NAVIGAZIONE INTERNA (smooth scroll + persistenza variante cross-page) ───
document.querySelectorAll('a[data-target]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const target = link.getAttribute('data-target');
    if (!target) return;
    e.preventDefault();
    closeMenu();
    const section = document.querySelector(target);
    if (section) {
      section.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
    } else {
      const dest = window.DPDesign
        ? window.DPDesign.withDesign('../index.html' + target)
        : '../index.html' + target;
      window.location.href = dest;
    }
  });
});

// Logo in homepage: scrolla al top senza ricaricare
const homeLogo = document.querySelector('a.nav-logo[href="#home"]');
if (homeLogo) {
  homeLogo.addEventListener('click', (e) => {
    const homeEl = document.getElementById('home');
    if (!homeEl) return;
    e.preventDefault();
    closeMenu();
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
  });
}

// ─── NAVBAR SCROLL ───
const nav = document.getElementById('mainNav');
if (nav) {
  const updateNavScrolled = () => {
    nav.classList.toggle('scrolled', window.scrollY > 32);
  };
  updateNavScrolled();
  window.addEventListener('scroll', updateNavScrolled, { passive: true });
}

// ─── PARALLAX CONTENUTO E CLAMPED ───
const parallaxImgs = Array.from(document.querySelectorAll('.parallax-img'));
if (parallaxImgs.length > 0 && !prefersReducedMotion) {
  let parallaxTicking = false;

  const updateParallax = () => {
    parallaxTicking = false;
    const vh = window.innerHeight || 800;
    parallaxImgs.forEach((img) => {
      const container = img.closest('.service-media, .parallax-container') || img.parentElement;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > vh + 80) return;
      const centerProgress = (rect.top + rect.height / 2 - vh / 2) / vh;
      const shift = Math.max(-16, Math.min(16, centerProgress * -24));
      img.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.04)`;
    });
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!parallaxTicking) {
        parallaxTicking = true;
        window.requestAnimationFrame(updateParallax);
      }
    },
    { passive: true }
  );
  updateParallax();
}

// ─── SCROLL REVEAL ───
const revealTargets = Array.from(document.querySelectorAll('.rv-base, .rv-trigger'));
if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealTargets.forEach((el) => el.classList.add('in'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  revealTargets.forEach((el) => revealObserver.observe(el));

  // Safety check iniziale per elementi già in viewport
  window.requestAnimationFrame(() => {
    const vh = window.innerHeight || 800;
    revealTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.95 && rect.bottom > 0) {
        el.classList.add('in');
        revealObserver.unobserve(el);
      }
    });
  });
}

// ─── CONTACT FORM (Validazione immediata + feedback centrale + invio asincrono) ───
const contactForm = document.getElementById('contactForm');
const formFeedback = document.getElementById('formFeedback');

if (contactForm) {
  let statusOverlayEl = null;
  let statusTimer = 0;

  const getFormI18n = (lang) => {
    const dict = {
      it: {
        nameInvalid: 'Inserisci nome e cognome (almeno 2 caratteri).',
        emailInvalid: 'Inserisci un indirizzo email valido (es. nome@azienda.it).',
        phoneInvalid: 'Inserisci un numero di telefono valido (es. +39 333 123 4567).',
        messageInvalid: 'Il messaggio deve contenere almeno 5 caratteri.',
        privacyRequired: 'Per inviare la richiesta è necessario accettare la Privacy Policy.',
        sending: 'Invio in corso...',
        successTitle: 'Richiesta inviata!',
        success: '✓ Grazie! La tua richiesta è stata inviata con successo. Ti risponderemo al più presto.',
        errorTitle: 'Controlla i dati inseriti',
        error: '⚠ Si è verificato un errore durante l\'invio. Puoi contattarci direttamente a: marco.guerriero1994@gmail.com',
        closeLabel: 'Chiudi avviso'
      },
      en: {
        nameInvalid: 'Please enter your full name (at least 2 characters).',
        emailInvalid: 'Please enter a valid email address (e.g. name@company.com).',
        phoneInvalid: 'Please enter a valid phone number (e.g. +1 555 123 4567).',
        messageInvalid: 'Your message must be at least 5 characters long.',
        privacyRequired: 'Please accept the Privacy Policy before submitting your request.',
        sending: 'Sending...',
        successTitle: 'Request sent!',
        success: '✓ Thank you! Your request has been sent successfully. We will get back to you shortly.',
        errorTitle: 'Please check your input',
        error: '⚠ An error occurred during submission. You can reach out directly to: marco.guerriero1994@gmail.com',
        closeLabel: 'Close notice'
      },
      es: {
        nameInvalid: 'Introduce tu nombre y apellido (al menos 2 caracteres).',
        emailInvalid: 'Introduce una dirección de correo válida (ej. nombre@empresa.es).',
        phoneInvalid: 'Introduce un número de teléfono válido (ej. +34 600 123 456).',
        messageInvalid: 'El mensaje debe tener al menos 5 caracteres.',
        privacyRequired: 'Para enviar la solicitud es necesario aceptar la Política de Privacidad.',
        sending: 'Enviando...',
        successTitle: '¡Solicitud enviada!',
        success: '✓ ¡Gracias! Tu solicitud ha sido enviada con éxito. Nos pondremos en contacto contigo pronto.',
        errorTitle: 'Revisa los datos',
        error: '⚠ Ocurrió un error al enviar el formulario. Puedes contactarnos directamente en: marco.guerriero1994@gmail.com',
        closeLabel: 'Cerrar aviso'
      }
    };
    return dict[lang] || dict.it;
  };

  const hideCenterFeedback = () => {
    if (statusTimer) {
      window.clearTimeout(statusTimer);
      statusTimer = 0;
    }
    if (statusOverlayEl) {
      statusOverlayEl.classList.remove('is-open');
      statusOverlayEl.hidden = true;
    }
  };

  const showCenterFeedback = (type, title, message, durationMs = 3400) => {
    if (!statusOverlayEl) {
      statusOverlayEl = document.createElement('div');
      statusOverlayEl.id = 'dpFormStatusOverlay';
      statusOverlayEl.className = 'dp-form-status-overlay';
      statusOverlayEl.setAttribute('role', 'status');
      statusOverlayEl.setAttribute('aria-live', 'polite');
      statusOverlayEl.hidden = true;
      document.body.appendChild(statusOverlayEl);

      ['pointerdown', 'touchstart'].forEach((evt) => {
        statusOverlayEl.addEventListener(evt, (ev) => ev.stopPropagation(), { passive: true });
      });
      statusOverlayEl.addEventListener('click', (ev) => {
        if (ev.target === statusOverlayEl || ev.target.closest('.dp-fs-close')) {
          hideCenterFeedback();
        }
      });
      document.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape' && statusOverlayEl && !statusOverlayEl.hidden) {
          hideCenterFeedback();
        }
      });
    }

    const icon = type === 'success' ? '✓' : '!';
    const lang = localStorage.getItem('dp_lang') || 'it';
    const t = getFormI18n(lang);

    statusOverlayEl.innerHTML = `
      <div class="dp-form-status-card is-${type}">
        <span class="dp-fs-icon" aria-hidden="true">${icon}</span>
        <div class="dp-fs-body">
          <strong class="dp-fs-title"></strong>
          <p class="dp-fs-msg"></p>
        </div>
        <button type="button" class="dp-fs-close" aria-label="${t.closeLabel}">✕</button>
      </div>
    `;
    statusOverlayEl.querySelector('.dp-fs-title').textContent = title;
    statusOverlayEl.querySelector('.dp-fs-msg').textContent = message;
    statusOverlayEl.hidden = false;
    statusOverlayEl.classList.add('is-open');

    if (statusTimer) window.clearTimeout(statusTimer);
    if (durationMs > 0) {
      statusTimer = window.setTimeout(hideCenterFeedback, durationMs);
    }
  };

  const clearFieldErrors = () => {
    contactForm.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
  };

  const setFieldError = (el, msg, title) => {
    if (el) {
      el.classList.add('is-invalid');
      try {
        el.focus({ preventScroll: false });
        el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      } catch (_) {}
    }
    if (formFeedback) {
      formFeedback.textContent = `⚠ ${msg}`;
      formFeedback.className = 'form-feedback error';
      formFeedback.style.display = 'flex';
    }
    showCenterFeedback('error', title, msg, 3800);
  };

  contactForm.querySelectorAll('input, textarea').forEach((field) => {
    field.addEventListener('input', () => field.classList.remove('is-invalid'));
    field.addEventListener('change', () => field.classList.remove('is-invalid'));
  });

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearFieldErrors();

    const btn = contactForm.querySelector('.btn-submit');
    const originalText = btn.innerHTML;
    const lang = localStorage.getItem('dp_lang') || 'it';
    const currentFeedback = getFormI18n(lang);

    const nameInput = contactForm.querySelector('#dp-name');
    const emailInput = contactForm.querySelector('#dp-email');
    const phoneInput = contactForm.querySelector('#dp-phone');
    const messageInput = contactForm.querySelector('#dp-message');
    const privacyCheckbox = contactForm.querySelector('#dp-privacy');

    const nameVal = (nameInput?.value || '').trim();
    const emailVal = (emailInput?.value || '').trim();
    const phoneVal = (phoneInput?.value || '').trim();
    const msgVal = (messageInput?.value || '').trim();

    if (nameVal.length < 2) {
      setFieldError(nameInput, currentFeedback.nameInvalid, currentFeedback.errorTitle);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      setFieldError(emailInput, currentFeedback.emailInvalid, currentFeedback.errorTitle);
      return;
    }
    if (phoneVal) {
      const digits = (phoneVal.match(/\d/g) || []).length;
      if (!/^[+\d\s().-]{6,24}$/.test(phoneVal) || digits < 7 || digits > 15) {
        setFieldError(phoneInput, currentFeedback.phoneInvalid, currentFeedback.errorTitle);
        return;
      }
    }
    if (msgVal.length < 5) {
      setFieldError(messageInput, currentFeedback.messageInvalid, currentFeedback.errorTitle);
      return;
    }
    if (privacyCheckbox && !privacyCheckbox.checked) {
      setFieldError(privacyCheckbox, currentFeedback.privacyRequired, currentFeedback.errorTitle);
      return;
    }

    btn.textContent = currentFeedback.sending;
    btn.disabled = true;

    if (formFeedback) {
      formFeedback.style.display = 'none';
      formFeedback.className = 'form-feedback';
    }

    const data = Object.fromEntries(new FormData(contactForm).entries());
    data.lang = lang;
    data.page_url = window.location.href;
    data.privacy_accepted = privacyCheckbox ? Boolean(privacyCheckbox.checked) : true;
    data.privacy_policy_version = '2026-01';

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(data)
      });

      const resData = await response.json().catch(() => ({}));

      if (response.ok && resData.success !== false) {
        contactForm.reset();
        clearFieldErrors();
        if (formFeedback) {
          formFeedback.textContent = currentFeedback.success;
          formFeedback.className = 'form-feedback success';
          formFeedback.style.display = 'flex';
        }
        showCenterFeedback('success', currentFeedback.successTitle, currentFeedback.success, 3400);
      } else {
        const serverMsg = resData && typeof resData.error === 'string' && resData.error.trim()
          ? resData.error.trim()
          : currentFeedback.error;
        const fieldMap = {
          name: nameInput,
          email: emailInput,
          phone: phoneInput,
          message: messageInput,
          privacy: privacyCheckbox
        };
        const targetField = resData && resData.field ? fieldMap[resData.field] : null;
        setFieldError(targetField, serverMsg, currentFeedback.errorTitle);
      }
    } catch (err) {
      console.warn('[Contact Form] Errore invio:', err);
      if (formFeedback) {
        formFeedback.textContent = currentFeedback.error;
        formFeedback.className = 'form-feedback error';
        formFeedback.style.display = 'flex';
      }
      showCenterFeedback('error', currentFeedback.errorTitle, currentFeedback.error, 4200);
    } finally {
      btn.innerHTML = originalText;
      btn.disabled = false;
    }
  });
}
