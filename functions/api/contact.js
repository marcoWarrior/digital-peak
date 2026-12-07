// =============================================================================
//  functions/api/contact.js — Cloudflare Pages Function per Digital Peak
//  Riceve i dati del form contatti, li salva su Cloudflare D1 (binding `DB`)
//  e invia le email (notifica al team + ringraziamento al cliente) via Brevo
// =============================================================================

const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept'
};

const PRIVACY_POLICY_VERSION = '2026-01';

const VALIDATION_ERRORS = {
  it: {
    name: 'Inserisci nome e cognome (almeno 2 caratteri).',
    email: 'Inserisci un indirizzo email valido (es. nome@azienda.it).',
    phone: 'Inserisci un numero di telefono valido (es. +39 333 123 4567).',
    message: 'Il messaggio deve contenere almeno 5 caratteri.',
    privacy: 'È necessario accettare la Privacy Policy per inviare la richiesta.'
  },
  en: {
    name: 'Please enter your full name (at least 2 characters).',
    email: 'Please enter a valid email address (e.g. name@company.com).',
    phone: 'Please enter a valid phone number (e.g. +1 555 123 4567).',
    message: 'Your message must be at least 5 characters long.',
    privacy: 'You must accept the Privacy Policy to submit your request.'
  },
  es: {
    name: 'Introduce tu nombre y apellido (al menos 2 caracteres).',
    email: 'Introduce una dirección de correo válida (ej. nombre@empresa.es).',
    phone: 'Introduce un número de teléfono válido (ej. +34 600 123 456).',
    message: 'El mensaje debe tener al menos 5 caracteres.',
    privacy: 'Es necesario aceptar la Política de Privacidad para enviar la solicitud.'
  }
};

function isValidPhone(raw) {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (!/^[+\d\s().-]{6,24}$/.test(trimmed)) return false;
  const digits = (trimmed.match(/\d/g) || []).length;
  return digits >= 7 && digits <= 15;
}

const THANKS_MESSAGES = {
  it: {
    subject: 'Grazie per averci contattato — Digital Peak',
    greeting: (name) => `Ciao ${name},`,
    body: 'Grazie per averci scritto! Abbiamo ricevuto la tua richiesta e un nostro consulente ti contatterà al più presto per capire come possiamo aiutarti a raggiungere i tuoi obiettivi.',
    messageLabel: 'Il tuo messaggio:',
    ctaText: 'Nel frattempo, scopri i nostri servizi',
    footer: 'Il team di Digital Peak',
    ignoreNotice: 'Hai ricevuto questa email perché il tuo indirizzo è stato inserito nel modulo di contatto di Digital Peak. Se non sei stato tu a inviare la richiesta, puoi semplicemente ignorare questo messaggio.'
  },
  en: {
    subject: 'Thank you for contacting us — Digital Peak',
    greeting: (name) => `Hi ${name},`,
    body: 'Thank you for reaching out! We have received your request and one of our consultants will contact you shortly to understand how we can help you achieve your goals.',
    messageLabel: 'Your message:',
    ctaText: 'In the meantime, explore our services',
    footer: 'The Digital Peak team',
    ignoreNotice: 'You received this email because your address was entered in the Digital Peak contact form. If you did not submit this request, you can safely ignore this message.'
  },
  es: {
    subject: 'Gracias por contactarnos — Digital Peak',
    greeting: (name) => `Hola ${name},`,
    body: 'Gracias por escribirnos. Hemos recibido tu solicitud y uno de nuestros consultores se pondrá en contacto contigo pronto para ver cómo podemos ayudarte a alcanzar tus objetivos.',
    messageLabel: 'Tu mensaje:',
    ctaText: 'Mientras tanto, conoce nuestros servicios',
    footer: 'El equipo de Digital Peak',
    ignoreNotice: 'Has recibido este correo porque tu dirección fue introducida en el formulario de contacto de Digital Peak. Si no enviaste esta solicitud, puedes ignorar este mensaje.'
  }
};

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS
    }
  });
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim());
}

function buildNotificationHtml(cleanData) {
  const safeName = escapeHtml(cleanData.name);
  const safeEmail = escapeHtml(cleanData.email);
  const safePhone = escapeHtml(cleanData.phone || 'Non specificato');
  const safeLang = escapeHtml(cleanData.lang);
  const safeMessage = escapeHtml(cleanData.message);
  const safePageUrl = escapeHtml(cleanData.page_url);
  const pageUrlCell = isSafeHttpUrl(cleanData.page_url)
    ? `<a href="${safePageUrl}" style="color: #00e5ff; text-decoration: none; word-break: break-all;">${safePageUrl}</a>`
    : `<span style="color: #718096;">${safePageUrl}</span>`;
  const formattedDate = escapeHtml(
    new Date(cleanData.receivedAt).toLocaleString('it-IT', { timeZone: 'Europe/Rome' })
  );

  return `
    <div style="font-family: Arial, sans-serif; background-color: #f4f6fa; padding: 40px 20px; color: #181c2e;">
      <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
        <div style="background: #181c2e; padding: 24px 32px; border-bottom: 3px solid #8c52ff;">
          <h2 style="color: #ffffff; margin: 0; font-size: 20px; letter-spacing: 0.05em; text-transform: uppercase;">
            🎯 Nuovo Lead Ricevuto — Digital Peak
          </h2>
        </div>
        <div style="padding: 32px;">
          <p style="font-size: 15px; color: #4a5568; margin-top: 0;">È arrivata una nuova richiesta di contatto dal sito web.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #edf2f7; font-weight: bold; width: 140px; color: #4a5568;">Nome e Cognome:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #edf2f7; color: #181c2e; font-size: 16px;"><strong>${safeName}</strong></td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #edf2f7; font-weight: bold; color: #4a5568;">Email:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #edf2f7;"><a href="mailto:${safeEmail}" style="color: #8c52ff; text-decoration: none;">${safeEmail}</a></td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #edf2f7; font-weight: bold; color: #4a5568;">Telefono:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #edf2f7; color: #181c2e;">${safePhone}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #edf2f7; font-weight: bold; color: #4a5568;">Pagina sorgente:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #edf2f7;">${pageUrlCell}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #edf2f7; font-weight: bold; color: #4a5568;">Lingua usata:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #edf2f7; text-transform: uppercase; color: #718096;">${safeLang}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #edf2f7; font-weight: bold; color: #4a5568;">Data e ora:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #edf2f7; color: #718096;">${formattedDate}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; font-weight: bold; color: #4a5568;">Consenso Privacy:</td>
              <td style="padding: 10px 0; color: #0f5c63; font-weight: bold;">Accettato (${formattedDate} · v${escapeHtml(cleanData.privacy_policy_version)})</td>
            </tr>
          </table>
          <div style="background: #f8fafc; border-left: 4px solid #00e5ff; padding: 16px 20px; margin: 24px 0; border-radius: 4px;">
            <div style="font-size: 12px; font-weight: bold; text-transform: uppercase; color: #718096; margin-bottom: 8px;">Messaggio / Sfida del cliente:</div>
            <div style="font-size: 15px; line-height: 1.6; color: #181c2e; white-space: pre-line;">${safeMessage}</div>
          </div>
          <div style="margin-top: 32px; text-align: center;">
            <a href="mailto:${safeEmail}?subject=Re:%20Richiesta%20Digital%20Peak" style="background: #8c52ff; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 4px; font-weight: bold; font-size: 14px; display: inline-block;">
              Rispondi direttamente a ${safeName} →
            </a>
          </div>
        </div>
        <div style="background: #edf2f7; padding: 16px 32px; text-align: center; font-size: 12px; color: #718096;">
          Digital Peak Website Lead Notification • ${escapeHtml(cleanData.receivedAt)}
        </div>
      </div>
    </div>
  `;
}

function buildThanksHtml(cleanData, t, siteUrl) {
  const safeName = escapeHtml(cleanData.name);
  const safeMessage = escapeHtml(cleanData.message);
  const safeSiteUrl = escapeHtml(siteUrl);
  const safeSiteLabel = escapeHtml(siteUrl.replace(/^https?:\/\//i, ''));

  return `
    <div style="font-family: Arial, sans-serif; background-color: #f4f6fa; padding: 40px 20px; color: #181c2e;">
      <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
        <div style="background: #181c2e; padding: 32px; border-bottom: 3px solid #8c52ff; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 0.05em; text-transform: uppercase;">Digital Peak</h1>
          <p style="color: #8c52ff; margin: 8px 0 0; font-size: 13px; letter-spacing: 0.1em; text-transform: uppercase;">Growth Without Limits</p>
        </div>
        <div style="padding: 40px 32px;">
          <p style="font-size: 20px; font-weight: bold; color: #181c2e; margin-top: 0;">${escapeHtml(t.greeting(cleanData.name))}</p>
          <p style="font-size: 16px; line-height: 1.7; color: #4a5568;">${escapeHtml(t.body)}</p>
          <div style="background: #f8fafc; border-left: 4px solid #8c52ff; padding: 16px 20px; margin: 28px 0; border-radius: 4px;">
            <div style="font-size: 13px; font-weight: bold; text-transform: uppercase; color: #718096; margin-bottom: 8px;">${escapeHtml(t.messageLabel)}</div>
            <div style="font-size: 14px; line-height: 1.6; color: #4a5568; white-space: pre-line;">${safeMessage}</div>
          </div>
          <div style="text-align: center; margin-top: 32px;">
            <a href="${safeSiteUrl}/#services" style="background: #8c52ff; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 4px; font-weight: bold; font-size: 14px; display: inline-block; letter-spacing: 0.05em;">
              ${escapeHtml(t.ctaText)} →
            </a>
          </div>
        </div>
        <div style="background: #edf2f7; padding: 20px 32px; text-align: center; font-size: 12px; color: #718096;">
          <p style="margin: 0;">${escapeHtml(t.footer)}</p>
          <p style="margin: 8px 0 0;">© 2026 Digital Peak — <a href="${safeSiteUrl}" style="color: #8c52ff; text-decoration: none;">${safeSiteLabel}</a></p>
          <p style="margin: 12px 0 0; font-size: 11px; line-height: 1.5; color: #94a3b8;">${escapeHtml(t.ignoreNotice)}</p>
        </div>
      </div>
    </div>
  `;
}

async function sendBrevoEmail({ apiKey, sender, to, replyTo, subject, htmlContent }) {
  const payload = {
    sender,
    to,
    subject,
    htmlContent
  };

  if (replyTo) {
    payload.replyTo = replyTo;
  }

  const res = await fetch(BREVO_ENDPOINT, {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (res.ok) {
    return { ok: true };
  }

  const errBody = await res.text();
  return { ok: false, error: errBody };
}

export function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS
  });
}

export function onRequest() {
  return jsonResponse(
    { success: false, error: 'Metodo non consentito. Utilizzare POST.' },
    405
  );
}

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    let body;
    try {
      body = await request.json();
    } catch (_) {
      return jsonResponse(
        { success: false, error: 'Payload JSON non valido.' },
        400
      );
    }

    const {
      name,
      email,
      phone,
      message,
      lang = 'it',
      page_url = '',
      privacy_accepted,
      privacy_policy_version
    } = body || {};

    const normalizedLang = typeof lang === 'string' && THANKS_MESSAGES[lang.trim().toLowerCase()]
      ? lang.trim().toLowerCase()
      : 'it';

    const errs = VALIDATION_ERRORS[normalizedLang] || VALIDATION_ERRORS.it;

    // ─── VALIDAZIONE ───
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return jsonResponse(
        { success: false, field: 'name', error: errs.name },
        400
      );
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return jsonResponse(
        { success: false, field: 'email', error: errs.email },
        400
      );
    }
    if (typeof phone === 'string' && phone.trim() && !isValidPhone(phone)) {
      return jsonResponse(
        { success: false, field: 'phone', error: errs.phone },
        400
      );
    }
    if (!message || typeof message !== 'string' || message.trim().length < 5) {
      return jsonResponse(
        { success: false, field: 'message', error: errs.message },
        400
      );
    }

    const isPrivacyAccepted =
      privacy_accepted === true ||
      privacy_accepted === 'true' ||
      privacy_accepted === '1' ||
      privacy_accepted === 1 ||
      privacy_accepted === 'on';

    if (!isPrivacyAccepted) {
      return jsonResponse(
        { success: false, field: 'privacy', error: errs.privacy },
        400
      );
    }

    const policyVersion =
      typeof privacy_policy_version === 'string' && privacy_policy_version.trim()
        ? privacy_policy_version.trim().slice(0, 32)
        : PRIVACY_POLICY_VERSION;

    const receivedAt = new Date().toISOString();
    const cleanData = {
      name: name.trim(),
      email: email.trim(),
      phone: typeof phone === 'string' && phone.trim() ? phone.trim() : null,
      message: message.trim(),
      lang: normalizedLang,
      page_url: typeof page_url === 'string' && page_url.trim() ? page_url.trim() : 'Non rilevato',
      receivedAt,
      privacy_accepted: 1,
      privacy_accepted_at: receivedAt,
      privacy_policy_version: policyVersion
    };

    let d1Saved = false;
    let emailNotifSent = false;
    let emailThanksSent = false;

    // ─── 1. SALVATAGGIO SU CLOUDFLARE D1 ───
    if (env.DB) {
      try {
        await env.DB.prepare(
          `INSERT INTO leads (
             name, email, phone, message, lang, page_url, status, source,
             privacy_accepted, privacy_accepted_at, privacy_policy_version
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'new', 'website_contact_form', ?7, ?8, ?9)`
        )
          .bind(
            cleanData.name,
            cleanData.email,
            cleanData.phone,
            cleanData.message,
            cleanData.lang,
            cleanData.page_url,
            cleanData.privacy_accepted,
            cleanData.privacy_accepted_at,
            cleanData.privacy_policy_version
          )
          .run();

        d1Saved = true;
        console.log('[D1] Lead salvato con successo.');
      } catch (dbErr) {
        const errMsg = String(dbErr && dbErr.message ? dbErr.message : '');
        if (/no such column/i.test(errMsg)) {
          console.warn(
            '[D1] Colonne privacy non ancora migrate (eseguire db/migrations/001_add_privacy_consent.sql). Uso fallback in notes.'
          );
          try {
            const consentNote = `GDPR privacy consent accepted at ${cleanData.privacy_accepted_at} (${cleanData.privacy_policy_version})`;
            await env.DB.prepare(
              `INSERT INTO leads (name, email, phone, message, lang, page_url, status, source, notes)
               VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'new', 'website_contact_form', ?7)`
            )
              .bind(
                cleanData.name,
                cleanData.email,
                cleanData.phone,
                cleanData.message,
                cleanData.lang,
                cleanData.page_url,
                consentNote
              )
              .run();
            d1Saved = true;
          } catch (fallbackErr) {
            console.error('[D1] Errore fallback inserimento lead:', fallbackErr.message);
            return jsonResponse(
              {
                success: false,
                error: `Errore durante il salvataggio su database: ${fallbackErr.message || 'impossibile inserire il record'}`
              },
              500
            );
          }
        } else {
          console.error('[D1] Errore inserimento lead:', errMsg);
          return jsonResponse(
            {
              success: false,
              error: `Errore durante il salvataggio su database: ${errMsg || 'impossibile inserire il record'}`
            },
            500
          );
        }
      }
    } else {
      console.warn('[D1] Binding DB non configurato — salvataggio su database saltato.');
    }

    // ─── 2. INVIO EMAIL VIA BREVO ───
    const brevoApiKey = env.BREVO_API_KEY ? env.BREVO_API_KEY.trim() : '';
    const senderEmail = (env.BREVO_SENDER_EMAIL || '[TUA_EMAIL_VERIFICATA_SU_BREVO]').trim();
    const senderName = (env.BREVO_SENDER_NAME || 'Digital Peak').trim();
    const siteUrl = (env.SITE_URL || 'https://dev.jbm.agency').trim().replace(/\/+$/, '');
    const notificationEmails = (
      env.NOTIFICATION_EMAILS || 'giulianoguerriero@gmail.com,marco.guerriero1994@gmail.com'
    )
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean);

    if (brevoApiKey) {
      if (senderEmail === '[TUA_EMAIL_VERIFICATA_SU_BREVO]') {
        console.warn('[Brevo] BREVO_SENDER_EMAIL non impostata: il fallback placeholder potrebbe essere rifiutato da Brevo.');
      }

      const sender = { name: senderName, email: senderEmail };

      // ── 2a. NOTIFICA INTERNA AL TEAM ──
      if (notificationEmails.length > 0) {
        try {
          const notifResult = await sendBrevoEmail({
            apiKey: brevoApiKey,
            sender,
            to: notificationEmails.map((recipient) => ({ email: recipient })),
            replyTo: { email: cleanData.email, name: cleanData.name },
            subject: `🎯 Nuovo Lead Digital Peak — ${cleanData.name}`,
            htmlContent: buildNotificationHtml(cleanData)
          });

          if (notifResult.ok) {
            emailNotifSent = true;
            console.log('[Brevo] Email di notifica inviata con successo al team.');
          } else {
            console.error('[Brevo] Errore invio notifica team:', notifResult.error);
          }
        } catch (mailErr) {
          console.error('[Brevo] Eccezione notifica team:', mailErr.message);
        }
      }

      // ── 2b. EMAIL DI RINGRAZIAMENTO MULTILINGUA AL CLIENTE ──
      try {
        const t = THANKS_MESSAGES[cleanData.lang] || THANKS_MESSAGES.it;
        const thanksResult = await sendBrevoEmail({
          apiKey: brevoApiKey,
          sender,
          to: [{ email: cleanData.email, name: cleanData.name }],
          subject: t.subject,
          htmlContent: buildThanksHtml(cleanData, t, siteUrl)
        });

        if (thanksResult.ok) {
          emailThanksSent = true;
          console.log(`[Brevo] Email di ringraziamento inviata a ${cleanData.email}`);
        } else {
          // Logghiamo ma NON facciamo fallire la richiesta: il lead è già salvato
          console.warn('[Brevo] Ringraziamento non inviato:', thanksResult.error);
        }
      } catch (thanksErr) {
        console.warn('[Brevo] Eccezione ringraziamento cliente:', thanksErr.message);
      }
    } else {
      console.info('[Brevo] BREVO_API_KEY non configurata — email non inviate.');
    }

    return jsonResponse({
      success: true,
      message: 'Richiesta ricevuta con successo.',
      savedToDatabase: d1Saved,
      notificationSent: emailNotifSent,
      thanksSent: emailThanksSent
    });
  } catch (error) {
    console.error('[API /api/contact] Errore server non gestito:', error.message, error.stack);
    return jsonResponse(
      {
        success: false,
        error: "Errore interno del server durante l'elaborazione della richiesta."
      },
      500
    );
  }
}
