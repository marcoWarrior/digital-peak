# Checklist Pre-Produzione — Digital Peak

Elenco delle attività obbligatorie prima della messa in produzione definitiva sul dominio pubblico.

## 1. Dati Legali & GDPR (Obbligatorio)
- [ ] Sostituire **tutti i segnaposto evidenziati** in `pages/privacy-policy.html` e `pages/cookie-policy.html` nelle **tre lingue (`IT`, `EN`, `ES`)**:
  - `[RAGIONE SOCIALE]`
  - `[PARTITA IVA]`
  - `[SEDE LEGALE COMPLETA]`
  - `[EMAIL PRIVACY / PEC]`
- [ ] Rimuovere il contatto provvisorio (`marco.guerriero1994@gmail.com`) dove indicato come temporaneo e sostituirlo con l'indirizzo email/PEC aziendale ufficiale (anche nel messaggio di fallback errore di `assets/js/main.js`).
- [ ] Rimuovere la classe `.legal-placeholder` dai dati compilati e rimuovere i banner `<div class="legal-alert">` (*Avviso pre-produzione*) da `pages/privacy-policy.html` e `pages/cookie-policy.html`.
- [ ] Far revisionare/validare i testi finali di Privacy Policy e Cookie Policy da un consulente legale o DPO.

## 2. Database Cloudflare D1
- [ ] Eseguire la migrazione SQL per aggiungere le colonne di tracciamento consenso GDPR (`privacy_accepted`, `privacy_accepted_at`, `privacy_policy_version`) sul database D1 di produzione:
  ```bash
  npx wrangler d1 execute <DB_NAME> --remote --file=db/migrations/001_add_privacy_consent.sql
  ```
- [ ] Verificare su Cloudflare D1 che i nuovi lead salvati dal form contatti popolino correttamente `privacy_accepted = 1`, `privacy_accepted_at` e `privacy_policy_version`.

## 3. Email Transazionali & Variabili Cloudflare Pages
- [ ] Verificare le variabili d'ambiente/segreti su Cloudflare Pages (ambiente Production):
  - `BREVO_API_KEY` configurata e valida
  - `BREVO_SENDER_EMAIL` impostata su un indirizzo verificato su Brevo con record SPF e DKIM attivi (nessun placeholder `[TUA_EMAIL_VERIFICATA_SU_BREVO]`)
  - `BREVO_SENDER_NAME` impostata su `Digital Peak`
  - `SITE_URL` impostata sul dominio definitivo (es. `https://...`)
  - `NOTIFICATION_EMAILS` aggiornata con i destinatari definitivi del team

## 4. Asset di Terze Parti (Privacy-by-Design)
- [ ] Sostituire tutte le immagini esterne Unsplash (`https://images.unsplash.com/...`) presenti in `index.html` e in `pages/*.html` con immagini ottimizzate salvate localmente in `assets/img/`, così il browser dell'utente non invia il proprio IP a CDN esterne e le pagine non dipendono da URL terze.
- [ ] Valutare il self-hosting dei font (`Inter`, `Space Grotesk`, `JetBrains Mono`) in `assets/fonts/` al posto di Google Fonts, oppure mantenere Google Fonts documentato nella Cookie Policy.

## 5. Tracking, Analytics & Campagne (Quando verranno attivati)
- [ ] Collegare eventuali futuri script (Google Analytics 4, Google Tag Manager, LinkedIn Insight Tag, Meta Pixel) al sistema di consenso `window.DPConsent`:
  - Controllare `window.DPConsent.has('analytics')` / `window.DPConsent.has('marketing')` prima di iniettare gli script.
  - Ascoltare l'evento `dp:consent` (`window.addEventListener('dp:consent', ...)`) e integrare Google Consent Mode v2 (o una CMP certificata se richiesto).
- [ ] Aggiornare la sezione 4 e la tabella cookie in `pages/cookie-policy.html` (IT/EN/ES) e i badge descrittivi in `assets/js/cookie-consent.js` non appena vengono attivati cookie analitici o di marketing.

## 6. Go-Live, SEO & Test Finale E2E
- [ ] Verificare dominio custom definitivo, certificato SSL/HTTPS e redirect `www`/apex su Cloudflare.
- [ ] Verificare/aggiungere `robots.txt` e `sitemap.xml` (includendo anche le pagine legali se opportuno).
- [ ] Eseguire un test completo end-to-end su mobile e desktop:
  - Invio form contatti **senza** spunta Privacy -> bloccato sia lato client che lato API (`400`)
  - Invio form contatti **con** spunta Privacy -> `200`, record su D1 con consenso, email team + email conferma cliente
  - Test cambio lingua `IT / EN / ES` su Home, pagine servizi, Privacy Policy, Cookie Policy, Cookie Banner e Modale Preferenze
  - Verifica su Home 3D che interagire con Cookie Banner / Modale / Launcher `Privacy · Cookie · Cookie` non muova la camera 3D.
