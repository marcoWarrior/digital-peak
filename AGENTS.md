# AGENTS.md — Digital Peak

Istruzioni di progetto per l'agente. Mantieni questo file sintetico per risparmiare token.

## Contesto & Stack
- **Branch attivo:** `restyling-digital-peak` (non committare o pushare su `main` salvo richiesta esplicita).
- **Frontend:** HTML/CSS/JS vanilla (`index.html`, 7 pagine in `pages/*.html` inclusa `servizi.html`, `assets/css/{base,design-b,style}.css`, `assets/js/{design-boot,main}.js`), zero framework/dipendenze npm.
- **Esperienza 3D (Design B):** unico design attivo (`design-boot.js`, default `B`); il motore Three.js ESM + audio Web Audio (`assets/js/b/core/soundscape.js`) gira **solo** su `index.html`.
- **i18n:** `assets/js/i18n.js` + dizionari `assets/locales/{it,en,es}.json` (non alterare il copy marketing se non richiesto).
- **Backend & DB:** Cloudflare Pages Function in `functions/api/contact.js`, database Cloudflare D1 (binding `DB`, schema in `db/schema.sql`), email transazionali via Brevo (`https://api.brevo.com/v3/smtp/email`).
- **Server locale:** `node dev-server.js` (solo file statici su `127.0.0.1:3000`); per testare `/api/contact` e D1 in locale usare Wrangler (`npx wrangler pages dev .`) con `.dev.vars`.
- **Segreti:** mai committare `.dev.vars` o `.env` (protetti da `.gitignore`); usare `.env.example` come template.

## Aree Protette (Non Toccare Salvo Richiesta Esplicita)
- `assets/js/b/*` (motore WebGL/Three.js, UI POV e soundscape 3D).
- `assets/models/*` e `assets/vendor/*`.

## Regole Operative & Risparmio Token
- Leggi solo i file e le righe strettamente necessari; evita di aprire asset o file 3D se il task riguarda altro.
- Prima di modificare molti file o l'infrastruttura, proponi un piano sintetico se ci sono scelte aperte.
- Verifica sempre i file modificati (`node --check` su JS backend, controlli mirati) prima di concludere.

## Consiglio Modello a Fine Risposta (Solo Antigravity IDE)
*(Valido solo in chat su Antigravity IDE; Alfred, sub-agenti esterni e CLI possono ometterlo.)*
Alla fine di **ogni** risposta in Antigravity IDE, aggiungi sempre una breve sezione/riga (`💡 Modello consigliato:`) valutando se il task appena svolto o il prossimo passo richiede un modello diverso tra quelli disponibili all'utente:
- **`Gemini 4 Hydrogen High`** *(default risparmio quota)*: task chiari e mirati, HTML/CSS, JSON traduzioni, SQL, Git, testi/`README.md`, piccole fix JS.
- **`Orchestrator Gemini 4 Neon High`**: nuove feature end-to-end, refactor multi-file (es. frontend + `functions/api/*` + D1), task articolati.
- **`Gemini 4 Neon Medium`**: logica JS/debug di media complessità su 2–3 file.
- **`Claude Sonnet 5.5 Medium`**: rifiniture UI/CSS responsive, componenti frontend puliti o code review ("secondo parere").
- **`Gemini 4 Carbon Medium`**: debug profondo WebGL/Three.js (`assets/js/b/*`), architetture o analisi di performance/sicurezza complesse.
- **`Claude Opus 5.5 Medium`**: solo emergenze o bug/refactor critici su cui altri modelli si bloccano.
