# 🏔️ Digital Peak — Growth Without Limits

> Sito web istituzionale di **Digital Peak**, agenzia B2B ad alto contenuto tecnologico specializzata in Lead Generation, eCommerce B2B, Agentic AI, Marketing Automation, Marketing Strategy e Web App su misura.

---

## 📁 Struttura del Progetto (Clean Architecture)

Il progetto adotta un'architettura standard per siti web moderni, scalabile e manutenibile:

```text
digital-peak/
│
├── index.html                     # Homepage con navigazione e panoramica dei 6 servizi
├── README.md                      # Documentazione completa e guida operativa
│
├── assets/                        # Risorse statiche condivise
│   ├── css/
│   │   └── style.css              # Foglio di stile globale (design system, variabili CSS, responsive)
│   ├── js/
│   │   ├── i18n.js                # Motore multilingua (IT, EN, ES) con supporto offline
│   │   └── main.js                # Interazioni UI, hamburger menu, scroll reveal, parallax, form
│   ├── img/
│   │   └── DigitalPeak_Logo.png   # Logo ufficiale dell'agenzia
│   └── locales/                   # File JSON delle traduzioni (modificabili dal team marketing)
│       ├── it.json                # Italiano (default)
│       ├── en.json                # Inglese
│       └── es.json                # Spagnolo
│
└── pages/                         # Pagine dedicate alle 6 macro-aree di servizio
    ├── agentic-ai.html            # Area Agentic AI (Marco)
    ├── marketing-automation.html  # Area Marketing Automation (Marco)
    ├── siti-web.html              # Area Siti & App Web (Marco)
    ├── lead-generation.html       # Area Lead Generation B2B (Giuliano)
    ├── ecommerce-cro.html         # Area eCommerce B2B & CRO (Giuliano)
    └── strategia-marketing.html   # Area Marketing Strategy (Giuliano)
```

---

## 🎨 Design attivi (branch estyling-digital-peak\)

| Design | Stato | Note |
|---|---|---|
| **D — Peak Run** | Attivo | Scena WebGL2 (raymarching) con navigazione spaziale e micro-gioco. File: \ssets/css/design-d.css\, \ssets/js/d/*\ |
| **B — POV Coastal 3D (PBR)** | Attivo (default) | Esperienza 3D in Prima Persona (POV/VR style) solo su Home: 3 Step interattivi (Studio con binocolo, Preparazione tavola/leash/GPS, Azione surf in 1ª persona con tavola e piedi visibili) + costa PBR fino a The Peak. Pagine interne pulite senza 3D. File: `assets/css/design-b.css`, `assets/js/b/*` |
| **B-backup — Golden Coast PBR** | Backup congelato | Snapshot precedente in 3ª persona accessibile via `?design=B-backup`. File: `assets/css/design-b-backup.css`, `assets/js/b-backup/*` |

Le vecchie varianti A/B/C sono state rimosse. Il parametro \?design=D\ viene propagato su tutti i link interni da \ssets/js/design-boot.js\.

**Avvio locale:** ode dev-server.js\ e apri \http://localhost:3000/?design=D\.

> **Audio:** la traccia in \ssets/audio/\ è caricata solo al primo click/scroll. È un brano commerciale: va bene per prove interne, per la produzione serve una licenza.

---

## 👥 Divisione dei Ruoli & Responsabilità

| Responsabile | Ruolo | Macro-aree di Competenza |
|---|---|---|
| **Marco** | Developer | **Agentic AI** · **Marketing Automation** · **Siti & App Web** |
| **Giuliano** | Growth Hacker | **Lead Generation B2B** · **eCommerce B2B** · **Marketing Strategy** |

---

## 🌐 Guida alle Traduzioni (Per Giuliano / Content Manager)

Tutti i testi della homepage sono centralizzati nei file JSON dentro la cartella `assets/locales/`:
- `assets/locales/it.json` per l'Italiano
- `assets/locales/en.json` per l'Inglese
- `assets/locales/es.json` per lo Spagnolo

### Come modificare o aggiungere un testo:
1. Apri il file corrispondente con un editor di testo o VS Code.
2. Trova la chiave corrispondente (es. `"hero_title"`, `"s1_title"`, `"form_submit"`).
3. Modifica la frase mantenendo intatte le virgolette e la virgola alla fine della riga.
4. Salva il file. Al ricaricamento del browser le modifiche saranno attive istantaneamente.

> **💡 Nota tecnica:** Il file `assets/js/i18n.js` include un meccanismo automatico di fallback: se apri il file `index.html` direttamente con doppio click (protocollo `file://`), il sito userà il dizionario interno senza errori CORS; se il sito gira su un server web locale o in produzione su Cloudflare Pages, caricherà dinamicamente i file JSON.

---

## 🖱️ Risoluzione del Cursore

**Problema riscontrato:** Su schermi desktop il puntatore del mouse spariva improvvisamente su qualsiasi sfondo (bianco, scuro o colorato).  
**Causa:** Nel CSS era presente la regola globale `body { cursor: none; }` unita a script del cursore custom basati su `mix-blend-mode: difference`, che rendevano invisibile il cursore di sistema.  
**Soluzione applicata:** 
- Rimosso `cursor: none;` dal `body`.
- Eliminati tutti gli overlay del cursore custom.
- Il puntatore di sistema standard è ora sempre visibile su ogni dispositivo, con feedback `cursor: pointer` su tutti i bottoni e link cliccabili.

---

## 🧪 Come Testare il Sito

### Metodo 1: Doppio Click Diretto su `index.html` (Test Rapido)
Puoi fare doppio click sul file `index.html` da Esplora File di Windows:
- Si aprirà nel tuo browser predefinito (`file:///...`).
- Funzionano tutte le grafiche, immagini, layout responsive, transizioni, menu hamburger e lo switcher di lingua (grazie al fallback offline).

### Metodo 2: VS Code Live Server (Consigliato per lo Sviluppo)
1. Installa l'estensione **Live Server** di VS Code.
2. Fai tasto destro su `index.html` ➔ **Open with Live Server**.
3. Il sito girerà su `http://127.0.0.1:5500`, consentendo l'aggiornamento automatico ad ogni salvataggio dei file JSON e del codice.

---

## ✉️ Gestione del Form Contatti (Full Stack Architecture)

Il form contatti invia i dati in modo completamente trasparente e asincrono (AJAX via `fetch`), **senza aprire alcun programma o client di posta sul computer dell'utente**, mostrando un feedback visivo immediato direttamente nella pagina (*Inviato con successo* o eventuale errore).

### 🛠️ Come funziona l'architettura:
1. **Frontend (`assets/js/main.js`):** Invia una richiesta HTTP `POST` a `/api/contact` con i campi compilati (`name`, `email`, `phone`, `message`, `lang`, `page_url`).
2. **Pages Function (`functions/api/contact.js`):** Eseguita automaticamente su **Cloudflare Pages**:
   - Salva il lead in tempo reale su **Cloudflare D1** (binding `DB`, tabella `leads`).
   - Invia tramite **Brevo** (`https://api.brevo.com/v3/smtp/email`):
     - una notifica interna al team (`NOTIFICATION_EMAILS`, es. `giulianoguerriero@gmail.com`, `marco.guerriero1994@gmail.com`);
     - un'email automatica di ringraziamento al cliente nella lingua rilevata (`it`, `en`, `es`).
   - Risponde al frontend con `{ success: true }`.

### 🗄️ Setup Database Cloudflare D1:
1. Apri la dashboard di **Cloudflare** ➔ **Storage & Databases** ➔ **D1 SQL Database**.
2. Seleziona (o crea) il database del progetto e apri la scheda **Console**.
3. Copia ed esegui l'intero contenuto del file [`db/schema.sql`](db/schema.sql) per creare la tabella `leads` e i relativi indici.
4. Nel progetto **Cloudflare Pages** ➔ **Settings** ➔ **Functions** ➔ **D1 database bindings**, verifica che esista il binding con **Variable name** `DB` collegato al database (sia per *Production* che per *Preview*).

### 🔑 Configurazione Variabili d'Ambiente su Cloudflare Pages:
Vai nel pannello del progetto su Cloudflare Pages ➔ **Settings** ➔ **Environment variables** (per *Production* e *Preview*) e inserisci le chiavi indicate in [`.env.example`](.env.example):
* `BREVO_API_KEY`: la tua API key v3 di [Brevo](https://www.brevo.com) (consigliata come *Secret*)
* `BREVO_SENDER_EMAIL`: l'indirizzo email del mittente verificato su Brevo
* `BREVO_SENDER_NAME`: il nome visualizzato del mittente (default: `Digital Peak`)
* `NOTIFICATION_EMAILS`: `giulianoguerriero@gmail.com,marco.guerriero1994@gmail.com`
* `SITE_URL`: URL pubblico del sito usato nei link delle email (default: `https://dev.jbm.agency`)

---

## 🚀 Architettura di Deployment & Cloud

```text
┌────────────────┐       ┌──────────────────┐       ┌───────────────────────┐
│     GITHUB     │ ────> │ CLOUDFLARE PAGES │ ────> │ CLOUDFLARE D1 + BREVO │
│ (Repo & CI/CD) │       │ (Static + Funcs) │       │ (DB SQLite & Email)   │
└────────────────┘       └──────────────────┘       └───────────────────────┘
```

1. **Version Control:** Repository Git su **GitHub**.
2. **Frontend & Serverless:** **Cloudflare Pages** collegato al repository GitHub per deploy automatici e funzioni edge in `functions/api/*`.
3. **Database & Email:** **Cloudflare D1** (SQLite serverless tramite binding `DB`) per la persistenza dei lead e **Brevo** (API REST v3) per notifiche al team ed email transazionali.
