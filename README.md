# 🏔️ Digital Peak — Growth Without Limits

> Sito web istituzionale di **Digital Peak**, agenzia B2B ad alto contenuto tecnologico specializzata in Lead Generation, eCommerce B2B, Agentic AI, Marketing Automation, Marketing Strategy e Web App su misura.

---

## 📁 Struttura del Progetto (Clean Architecture)

Il progetto è **100% statico + Cloudflare Pages Functions**, senza bundler né dipendenze npm in produzione:

```text
digital-peak/
│
├── index.html                     # Homepage con esperienza 3D POV (Design B)
├── dev-server.js                  # Server HTTP statico locale (porta 3000)
├── AGENTS.md                      # Istruzioni sintetiche di progetto per agenti AI
├── README.md                      # Documentazione operativa e architettura
├── .env.example                   # Template variabili d'ambiente Cloudflare / Brevo
│
├── db/
│   └── schema.sql                 # Schema SQLite per Cloudflare D1 (tabella leads)
│
├── functions/
│   └── api/
│       └── contact.js             # Cloudflare Pages Function POST /api/contact (D1 + Brevo)
│
├── assets/
│   ├── css/
│   │   ├── base.css               # Design system base, variabili CSS, layout condiviso
│   │   ├── design-b.css           # Stili Design B (POV Coastal Experience + UI responsive)
│   │   └── style.css              # Stili aggiuntivi condivisi
│   ├── js/
│   │   ├── design-boot.js         # Attivazione sincrona Design B e anti-FOUC
│   │   ├── i18n.js                # Motore multilingua (IT, EN, ES) con fallback offline
│   │   ├── main.js                # UI condivisa, menu mobile, navigazione e form contatti
│   │   └── b/                     # Motore 3D POV Three.js (attivo SOLO su index.html)
│   │       ├── main-b.js          # Entry point scena 3D, tappe e ciclo di vita
│   │       ├── actor/             # Rig prima persona (tavola / mano)
│   │       ├── core/              # Camera POV, loader GLB, materiali PBR, scroll-rig, soundscape
│   │       ├── landmarks/         # Isole e monumenti 3D delle tappe (01..07)
│   │       ├── ui/panels.js       # Pannelli vetro, bussola, hint e controlli POV
│   │       └── world/             # Cielo, luci e oceano shader/PBR
│   ├── models/                    # Modelli 3D (.glb/.gltf) e texture PBR (assets_glb, polyhaven)
│   ├── vendor/                    # Librerie locali (Three.js ESM, GLTFLoader, DRACOLoader, GSAP)
│   ├── img/                       # Logo ufficiale e favicon
│   └── locales/                   # Dizionari traduzioni JSON modificabili dal team
│       ├── it.json                # Italiano (default)
│       ├── en.json                # Inglese
│       └── es.json                # Spagnolo
│
└── pages/                         # Pagine interne statiche (senza motore 3D)
    ├── servizi.html               # Indice panoramico dei servizi
    ├── agentic-ai.html            # Area Agentic AI (Marco)
    ├── marketing-automation.html  # Area Marketing Automation (Marco)
    ├── siti-web.html              # Area Siti & App Web (Marco)
    ├── lead-generation.html       # Area Lead Generation B2B (Giuliano)
    ├── ecommerce-cro.html         # Area eCommerce B2B & CRO (Giuliano)
    └── strategia-marketing.html   # Area Marketing Strategy (Giuliano)
```

---

## 🎨 Esperienza Attiva (branch `restyling-digital-peak`)

| Design | Stato | Note |
|---|---|---|
| **B — POV Coastal 3D (PBR)** | **Unico design attivo** | Esperienza 3D in Prima Persona (`?design=B` / default in [`assets/js/design-boot.js`](assets/js/design-boot.js)) attiva **solo su `index.html`**: Baia iniziale (`Studio` con binocolo, `Preparazione`, `Azione`) + navigazione costiera fino a `The Peak` (tramonto, delfini e form contatti). Pagine interne (`pages/*.html`) pulite senza WebGL. File: `assets/css/design-b.css`, `assets/js/b/*`. |

> Le varianti precedenti (A, C, B-backup e D) sono state rimosse.  
> **Audio ambientale:** gestito via Web Audio API procedurale in [`assets/js/b/core/soundscape.js`](assets/js/b/core/soundscape.js) (nessun file MP3 esterno richiesto).

---

## 👥 Divisione dei Ruoli & Responsabilità

| Responsabile | Ruolo | Macro-aree di Competenza |
|---|---|---|
| **Marco** | Developer | **Agentic AI** · **Marketing Automation** · **Siti & App Web** |
| **Giuliano** | Growth Hacker | **Lead Generation B2B** · **eCommerce B2B** · **Marketing Strategy** |

---

## 🌐 Guida alle Traduzioni (Per Giuliano / Content Manager)

Tutti i testi del sito sono centralizzati nei file JSON dentro `assets/locales/`:
- `assets/locales/it.json` per l'Italiano
- `assets/locales/en.json` per l'Inglese
- `assets/locales/es.json` per lo Spagnolo

### Come modificare o aggiungere un testo:
1. Apri il file corrispondente con un editor di testo o VS Code.
2. Trova la chiave corrispondente (es. `"hero_title"`, `"s1_title"`, `"form_submit"`).
3. Modifica la frase mantenendo intatte le virgolette e la virgola alla fine della riga.
4. Salva il file. Al ricaricamento del browser le modifiche saranno attive istantaneamente.

> **💡 Nota tecnica:** Il file [`assets/js/i18n.js`](assets/js/i18n.js) include un meccanismo automatico di fallback per i test statici, mentre su server HTTP locale o in produzione su Cloudflare Pages carica dinamicamente i file JSON.

---

## 🖱️ Risoluzione del Cursore

**Problema riscontrato:** Su schermi desktop il puntatore del mouse spariva improvvisamente su qualsiasi sfondo.  
**Soluzione applicata:**
- Rimosso `cursor: none;` e gli overlay del cursore custom.
- Il puntatore di sistema standard è sempre visibile, con feedback `cursor: pointer` sui controlli cliccabili e `grab`/`grabbing` sul canvas 3D durante l'esplorazione POV.

---

## 🧪 Avvio & Test Locale

### Metodo 1: Server Locale Node (Consigliato per Frontend & 3D)
Dalla root del progetto esegui:
```bash
node dev-server.js
```
Apri poi nel browser:
- `http://127.0.0.1:3000/?design=B` (oppure `http://localhost:3000`)

> Il server locale è necessario affinché funzionino i moduli JavaScript ES (`type="module"`), il caricamento dei modelli 3D `.glb`/`.gltf` e i file JSON di `assets/locales/`.

### Metodo 2: Test Full-Stack con Cloudflare Wrangler (Frontend + `/api/contact` + D1)
Per testare localmente anche l'invio del form e il salvataggio su D1:
1. Copia `.env.example` in `.dev.vars` (ignorato da Git) e compila le variabili Brevo.
2. Avvia Pages Dev con Wrangler collegando il database D1 locale (`DB`).

---

## ✉️ Gestione del Form Contatti (Full Stack Architecture)

Il form contatti invia i dati in modo asincrono (AJAX via `fetch`), **senza aprire client di posta esterni**, mostrando un feedback visivo immediato direttamente nella pagina.

### 🛠️ Come funziona l'architettura:
1. **Frontend ([`assets/js/main.js`](assets/js/main.js)):** invia `POST /api/contact` con `name`, `email`, `phone`, `message`, `lang`, `page_url`.
2. **Pages Function ([`functions/api/contact.js`](functions/api/contact.js)):** eseguita automaticamente su **Cloudflare Pages**:
   - Salva il lead in tempo reale su **Cloudflare D1** (binding `DB`, tabella `leads`).
   - Invia tramite **Brevo** (`https://api.brevo.com/v3/smtp/email`):
     - una notifica interna al team (`NOTIFICATION_EMAILS`);
     - un'email automatica di ringraziamento al cliente nella lingua rilevata (`it`, `en`, `es`).
   - Risponde al frontend con `{ success: true }`.

### 🗄️ Setup Database Cloudflare D1:
1. Apri la dashboard di **Cloudflare** ➔ **Storage & Databases** ➔ **D1 SQL Database**.
2. Seleziona (o crea) il database del progetto e apri la scheda **Console**.
3. Esegui il contenuto di [`db/schema.sql`](db/schema.sql) per creare la tabella `leads` e i relativi indici.
4. Nel progetto **Cloudflare Pages** ➔ **Settings** ➔ **Functions** ➔ **D1 database bindings**, configura **Variable name** `DB` verso il database (sia per *Production* che per *Preview*).

### 🔑 Configurazione Variabili d'Ambiente su Cloudflare Pages:
Inserisci le variabili indicate in [`.env.example`](.env.example) in **Settings** ➔ **Environment variables** (*Production* e *Preview*):
- `BREVO_API_KEY`: API key v3 di [Brevo](https://www.brevo.com) (consigliata come *Secret*)
- `BREVO_SENDER_EMAIL`: indirizzo email del mittente verificato su Brevo
- `BREVO_SENDER_NAME`: nome visualizzato del mittente (default: `Digital Peak`)
- `NOTIFICATION_EMAILS`: destinatari notifiche lead separati da virgola
- `SITE_URL`: URL pubblico del sito usato nei link delle email (default: `https://dev.jbm.agency`)

---

## 🚀 Architettura di Deployment & Cloud

```text
┌────────────────┐       ┌──────────────────┐       ┌───────────────────────┐
│     GITHUB     │ ────> │ CLOUDFLARE PAGES │ ────> │ CLOUDFLARE D1 + BREVO │
│ (Repo & CI/CD) │       │ (Static + Funcs) │       │ (DB SQLite & Email)   │
└────────────────┘       └──────────────────┘       └───────────────────────┘
```

1. **Version Control:** Repository Git su **GitHub** (branch attivo `restyling-digital-peak`).
2. **Frontend & Serverless:** **Cloudflare Pages** per hosting statico ed edge functions in `functions/api/*`.
3. **Database & Email:** **Cloudflare D1** (binding `DB`) per la persistenza dei lead e **Brevo** (API REST v3) per notifiche ed email transazionali.
