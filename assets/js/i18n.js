// ─────────────────────────────────────────────────────────────────────────
//  i18n.js — Digital Peak
//  Sistema multilingua: carica JSON da assets/locales/ con fallback offline
//  Lingue: it (default), en, es
// ─────────────────────────────────────────────────────────────────────────

const SUPPORTED_LANGS = ['it', 'en', 'es'];
const DEFAULT_LANG    = 'it';
const STORAGE_KEY     = 'dp_lang';

// Dizionari di fallback offline
const FALLBACK_TRANSLATIONS = {
  it: {
  "nav_about": "Chi Siamo",
  "nav_services": "Servizi",
  "nav_contact": "Contatti",
  "nav_cta": "Inizia ora",
  "nav_consult": "Richiedi una consulenza",
  "nav_consult_short": "Contattaci",
  "p_sv_meta_title": "Servizi B2B — Digital Peak",
  "p_sv_eyebrow": "003 — Architettura di Crescita B2B",
  "p_sv_title": "I NOSTRI<br><span>SERVIZI</span>",
  "hero_eyebrow": "001 — L'onda perfetta",
  "hero_title": "Cavalca l'onda del<br><span class=\"accent\">cambiamento</span>",
  "hero_sub": "Strategia, tecnologia e azione per aziende che vogliono dominare il mercato e scalare senza rallentare.",
  "about_eye": "<span class=\"eye-num\">002</span> Chi Siamo",
  "about_title": "Da oltre 15 anni lavoriamo nel <span class=\"cy\">B2B</span>",
  "about_p": "Siamo specialisti nell'analisi della parte bassa del funnel. Non ci interessano i numeri che fanno solo scena: creiamo valore concentrandoci in modo ossessivo sulle azioni che impattano realmente il tuo business in termini di conversione e lead generation.",
  "method_0_title": "Intro",
  "intro_title": "Nel business, come nel surf, <span class=\"cy\">non si improvvisa.</span>",
  "intro_subtitle": "Da oltre 15 anni lavoriamo sul punto in cui si decide il business, la parte bassa del funnel: lead qualificati nel B2B, vendite nel B2C.",
  "intro_p1": "Nel surf non basta buttarsi in acqua, bisogna conoscere il mare, essere pronti e capire quando arriva l'onda giusta.",
  "intro_p2": "Nel business funziona allo stesso modo, sei preso dalla gestione quotidiana e trovare il tempo per analizzare cosa non va è difficile. Per questo ci siamo noi: lavoriamo sui dati per ottimizzare i costi e le performance, miglioriamo un passo alla volta, senza sprecare tempo, budget ed energie.",
  "intro_cta": "Il nostro metodo →",
  "method_eyebrow": "Il nostro metodo",
  "method_1_title": "Studio",
  "method_1_hook": "Leggiamo il mare prima di entrare in acqua.",
  "method_1_text": "Analizziamo il mercato, capiamo cosa spinge davvero i tuoi clienti a comprare e costruiamo un posizionamento chiaro, difficile da copiare.",
  "method_2_title": "Preparazione",
  "method_2_hook": "Ci prepariamo su come muoverci in acqua.",
  "method_2_text": "Colleghiamo CRM, marketing automation e strumenti di tracciamento. Ogni contatto viene registrato, ogni opportunità viene seguita. Nessun dato va perso.",
  "method_3_title": "Azione",
  "method_3_hook": "Cavalchiamo l’onda giusta.",
  "method_3_text": "Lanciamo campagne mirate per portarti i contatti giusti. Il ciclo è testare, misurare e migliorare in continuazione. Sono i dati a parlare e portare risultati.",
  "method_cta": "Parliamo della tua prossima onda →",
  "s1_heading": "LEAD <br><span class=\"og-title-outline\">GENERATION</span>",
  "s1_title": "Acquisizione B2B",
  "s1_desc": "Costruiamo sistemi prevedibili che ti portano contatti qualificati. Intercettiamo chi ha già bisogno del tuo prodotto e risvegliamo l'interesse di chi non ti conosce, azzerando la dispersione di budget.",
  "s2_heading": "<span class=\"og-title-outline\">ECOMMERCE</span><br>B2B",
  "s2_title": "Ottimizzazione Conversioni",
  "s2_desc": "Miglioramento netto della conversione nel mondo eCommerce. Rimuoviamo ogni ostacolo all'acquisto, ottimizzando l'esperienza dell'utente per massimizzare il volume delle transazioni.",
  "s3_heading": "AGENTIC <br><span class=\"og-title-outline\">AI</span>",
  "s3_title": "Agenti su Misura",
  "s3_desc": "La soluzione AI giusta per il tuo business: analizziamo i processi, individuiamo dove l'AI genera impatto e costruiamo agenti su misura, senza soluzioni preconfezionate.",
  "s4_heading": "<span class=\"og-title-outline\">MARKETING</span><br>AUTOMATION",
  "s4_title": "Integrazione di Sistema",
  "s4_desc": "Eliminiamo i silos tra social, ads, web, database e CRM. Le stesse automazioni che accelerano la lead generation B2B scalano anche nell'eCommerce: una sola infrastruttura, molti contesti.",
  "s5_heading": "MARKETING <br><span class=\"og-title-outline\">STRATEGY</span>",
  "s5_title": "Consulenza Direzionale",
  "s5_desc": "La strategia digitale che unisce tutti i canali e le automazioni in un sistema di crescita coerente e misurabile. Definiamo le metriche da scalare e l'architettura dei canali.",
  "s6_heading": "<span class=\"og-title-outline\">SITI</span><br>& APP WEB",
  "s6_title": "Web Design & Sviluppo",
  "s6_desc": "Siti B2B ad alta conversione e web application su misura, con integrazione CRM nativa. Design premium, performance ottimale e collegamento nativo con il tuo stack tecnologico.",
  "s_discover": "Scopri il servizio <span>→</span>",
  "contact_eye": "<span class=\"eye-num\">004</span> Contatti",
  "contact_title": "Dove vuoi migliorare il tuo <span class=\"cy\">business?</span>",
  "contact_sub": "Non usiamo script preimpostati. Inviaci la tua richiesta: analizzeremo i tuoi dati e fisseremo una chiacchierata esplorativa, senza impegno, per capire come scalare i tuoi risultati.",
  "form_name": "Nome e Cognome",
  "form_email": "Mail Aziendale",
  "form_phone": "Telefono",
  "form_message": "Raccontaci la tua sfida (Campo Libero)",
  "form_submit": "Invia Richiesta →",
  "form_placeholder_name": "Mario Rossi",
  "form_placeholder_email": "mario@tuaazienda.it",
  "form_placeholder_phone": "+39 000 000 0000",
  "form_placeholder_message": "Di cosa hai bisogno o cosa vuoi migliorare?",
  "form_success": "✓ Inviato!",
  "footer_copy": "© 2026 Digital Peak. Growth Without Limits.",
  "tag_core": "Core",
  "tag_distinctive": "Know-how Distintivo",
  "tag_cross": "Trasversale",
  "tag_upcoming": "In Arrivo",
  "p_lg_eyebrow": "001 — Lead Generation B2B",
  "p_lg_title": "LEAD<br><span>GENERATION</span>",
  "p_lg_subtitle": "Profilazione, outreach e ABM per portare nel CRM solo lead qualificati. Pipeline reale, non solo traffico.",
  "p_lg_intro_label": "Il nostro approccio",
  "p_lg_intro_h2": "Dati di Mercato,<br>Non Ipotesi",
  "p_lg_intro_p": "Costruiamo sistemi prevedibili che ti portano contatti qualificati. Intercettiamo chi ha già bisogno del tuo prodotto e risvegliamo l'interesse di chi non ti conosce, azzerando la dispersione di budget. Le campagne sono costruite sul buyer journey, con KPI su pipeline e deal vinti invece di click e impressioni.",
  "p_lg_c1_h3": "ICP & Targeting",
  "p_lg_c1_p": "Si parte dai dati di mercato, non da ipotesi: ruolo, settore e dimensione aziendale definiscono ogni campagna successiva. Include buyer persona e mappatura degli account.",
  "p_lg_c2_h3": "LinkedIn Lead Gen",
  "p_lg_c2_p": "Outreach, Sales Navigator e LinkedIn Ads in un unico sistema. USP: la lead generation su LinkedIn è combinata con Google Ads, non gestita in silos separati.",
  "p_lg_c3_h3": "Google Ads B2B (Intent-First)",
  "p_lg_c3_p": "Campagne sul buyer journey, con KPI su pipeline e deal vinti. Search intent mapping, bid strategy su obiettivi di pipeline, conversion tracking MQL/SQL, Performance Max e segnali AI per audience ad alto intento.",
  "p_lg_c4_h3": "Outbound Multicanale",
  "p_lg_c4_p": "Email, LinkedIn e chiamate coordinate per segmento. USP: sequenze personalizzate per ogni target, non invii di massa.",
  "p_lg_c5_h3": "ABM Strategy",
  "p_lg_c5_p": "Campagne per gli account strategici e per ogni decision maker del buying committee. Sales e marketing perfettamente allineati su ogni account.",
  "p_lg_c6_h3": "Lead Scoring & Reporting",
  "p_lg_c6_p": "Scoring comportamentale e firmografico per dare priorità ai lead con più probabilità di chiusura. Dashboard connessa al CRM, senza ambiguità sui numeri.",
  "p_lg_cta_h2": "Vuoi riempire la tua pipeline commerciale?",
  "p_lg_cta_p": "Definiamo insieme il tuo ICP e costruiamo una strategia di acquisizione prevedibile e misurabile.",
  "p_lg_cta_btn": "Richiedi una consulenza →",
  "p_ec_eyebrow": "002 — eCommerce B2B & CRO",
  "p_ec_title": "ECOMMERCE<br><span>B2B & CRO</span>",
  "p_ec_subtitle": "Consulenza, logiche CRM e ottimizzazione UX per aumentare il valore di ogni ordine e costruire relazioni commerciali durature.",
  "p_ec_intro_label": "Il nostro approccio",
  "p_ec_intro_h2": "Meno Frizioni,<br>Ordini di Maggior Valore",
  "p_ec_intro_p": "Rimuoviamo ogni ostacolo all'acquisto, ottimizzando l'esperienza dell'utente per massimizzare il volume delle transazioni. Applichiamo al mondo eCommerce le stesse logiche di segmentazione e automazione CRM della lead generation B2B: ogni cliente viene guidato nel riordino e nell'upselling continuo.",
  "p_ec_c1_h3": "Consulenza eCommerce B2B",
  "p_ec_c1_p": "Audit del funnel d'acquisto, analisi competitor e benchmark di settore, roadmap di ottimizzazione prioritizzata per ROI, setup accurato di KPI e tracciamento avanzato delle conversioni.",
  "p_ec_c2_h3": "Logiche CRM & Promozioni",
  "p_ec_c2_p": "Segmentazione clienti per valore e frequenza, promozioni dinamiche per categoria e tier, trigger automatici di riordino e upsell, loyalty integrata nel CRM. USP: le stesse logiche CRM della lead generation B2B applicate allo shop.",
  "p_ec_c3_h3": "UX & CRO B2B",
  "p_ec_c3_p": "Audit UX con heatmap e session recording, ottimizzazione di checkout e form B2B complessi (richiesta preventivi, listini dedicati), A/B test continui su landing e schede prodotto, performance mobile ottimizzata.",
  "p_ec_cta_h2": "Vuoi aumentare il tasso di conversione del tuo store B2B?",
  "p_ec_cta_p": "Analizziamo il tuo funnel d'acquisto e individuiamo i punti di perdita di fatturato.",
  "p_ec_cta_btn": "Richiedi un Audit eCommerce →",
  "p_ai_eyebrow": "003 — Agentic AI",
  "p_ai_title": "AGENTIC<br><span>AI</span>",
  "p_ai_subtitle": "La soluzione AI giusta per il tuo business: analizziamo i processi, individuiamo dove l'AI genera impatto e costruiamo agenti su misura, senza soluzioni preconfezionate.",
  "p_ai_intro_label": "Il nostro approccio",
  "p_ai_intro_h2": "Prima il Problema,<br>Poi la Soluzione",
  "p_ai_intro_p": "Non vendiamo soluzioni AI preconfezionate. Partiamo dall'analisi dei tuoi processi: identifichiamo i colli di bottiglia, mappiamo le opportunità di automazione e costruiamo agenti su misura che si integrano nel tuo stack senza interrompere l'operatività. Ogni agente è misurato su KPI di business reali.",
  "p_ai_c1_h3": "AI Audit & Opportunity Mapping",
  "p_ai_c1_p": "Analisi di processi e colli di bottiglia per capire dove gli agenti AI portano il ritorno più alto nel minor tempo. Prima si capisce il problema, poi si costruisce la soluzione. Output: mappa delle opportunità prioritizzate per ROI.",
  "p_ai_c2_h3": "Agenti su Misura",
  "p_ai_c2_p": "Agenti per sales, research e processi, progettati sul contesto del cliente. Use case: prospecting automatizzato, qualifica lead in tempo reale, ricerca competitiva continua, supporto al sales nella preparazione delle trattative.",
  "p_ai_c3_h3": "Integrazione nello Stack",
  "p_ai_c3_p": "Gli agenti si collegano a CRM, strumenti di outreach e processi esistenti, senza interrompere l'operatività. Compatibilità con i principali CRM (HubSpot, Salesforce, Pipedrive) e strumenti di automazione.",
  "p_ai_c4_h3": "Governance & KPI degli Agenti",
  "p_ai_c4_p": "Soglie di autonomia chiare e controllo umano sempre garantito. Ogni agente è misurato su KPI di business (lead qualificati, ore risparmiate, processi accelerati) e riadattato se non porta valore.",
  "p_ai_c5_h3": "Compliance AI",
  "p_ai_c5_p": "Framework di governance per l'uso responsabile dell'AI in azienda: policy, audit trail, gestione dei dati sensibili e conformità alle normative europee sull'intelligenza artificiale (AI Act).",
  "p_ai_c6_h3": "API Custom",
  "p_ai_c6_p": "Sviluppo di API personalizzate per connettere i tuoi agenti AI con sistemi proprietari, database interni e fonti di dati specifiche del settore. Integrazione sicura e scalabile.",
  "p_ai_cta_h2": "Pronto a costruire il tuo agente?",
  "p_ai_cta_p": "Inizia con un AI Audit gratuito: analizziamo i tuoi processi e identifichiamo le prime opportunità di automazione.",
  "p_ai_cta_btn": "Parliamo del tuo progetto →",
  "p_ma_eyebrow": "004 — Marketing Automation",
  "p_ma_title": "MARKETING<br><span>AUTOMATION</span>",
  "p_ma_subtitle": "Eliminiamo i silos tra social, ads, web, database e CRM. Una sola infrastruttura, molti contesti: dalla lead generation all'eCommerce.",
  "p_ma_intro_label": "Il nostro approccio",
  "p_ma_intro_h2": "Un'Unica Infrastruttura,<br>Molti Contesti",
  "p_ma_intro_p": "Le stesse automazioni che accelerano la lead generation B2B scalano anche nell'eCommerce. Non costruiamo sistemi in silos: ogni flusso è progettato per connettersi con CRM, canali paid, database e touchpoint web in modo nativo. Il risultato è un'architettura dati che trasforma il CRM da archivio a motore attivo di revenue.",
  "p_ma_c1_h3": "Flussi & Integrazioni",
  "p_ma_c1_p": "Sincronizzazione tra social, ads, web, database e CRM: lead da social al CRM, aggiornamento audience in base agli stage, trigger da comportamento web. Nessun dato si perde tra i canali.",
  "p_ma_c2_h3": "CRM Automation",
  "p_ma_c2_p": "Pipeline architecture sui cicli di vendita B2B, lead scoring multi-variabile, sequenze di nurturing e routing automatico verso il sales. USP: architettura dati pensata per far diventare il CRM un motore attivo di revenue.",
  "p_ma_c3_h3": "Attribution & Revenue Tracking",
  "p_ma_c3_p": "Attribution multi-touch collegata al CRM: ogni deal chiuso è ricondotto a canale, campagna e contenuto. Reporting unificato per decisioni di budget basate sui dati, non sulle impressioni.",
  "p_ma_c4_h3": "API Custom",
  "p_ma_c4_p": "Integrazione con sistemi proprietari, ERP, database interni e fonti dati custom. Costruiamo i connettori che i tool standard non offrono, per automatizzare processi unici del tuo business.",
  "p_ma_cta_h2": "Pronto ad eliminare i silos?",
  "p_ma_cta_p": "Analizziamo il tuo stack attuale e costruiamo un'infrastruttura di automazione che scala con il tuo business.",
  "p_ma_cta_btn": "Inizia l'analisi →",
  "p_ms_eyebrow": "005 — Marketing Strategy",
  "p_ms_title": "MARKETING<br><span>STRATEGY</span>",
  "p_ms_subtitle": "La strategia digitale che unisce tutti i canali e le automazioni in un sistema di crescita coerente e misurabile.",
  "p_ms_intro_label": "Il nostro approccio",
  "p_ms_intro_h2": "Consulenza Direzionale<br>Orientata al ROI",
  "p_ms_intro_p": "Definiamo le metriche da scalare e l'architettura dei canali per assicurarti una crescita stabile e prevedibile nel tempo. Colleghiamo ogni touchpoint, dal posizionamento di brand fino alla retention, in un framework strategico in cui ogni euro investito genera impatto diretto sui ricavi.",
  "p_ms_c1_h3": "Go-to-Market Strategy",
  "p_ms_c1_p": "Posizionamento, messaggi chiave e piano di lancio strutturato per entrare o consolidarsi con successo in un mercato B2B altamente competitivo.",
  "p_ms_c2_h3": "Content & SEO Strategy",
  "p_ms_c2_p": "Strategia editoriale e SEO B2B orientata al buyer journey: contenuti autorevoli che attirano, educano e convertono i profili target.",
  "p_ms_c3_h3": "Paid Media & Performance",
  "p_ms_c3_p": "Campagne Google Ads, LinkedIn Ads e Meta con approccio full-funnel, tracciate e attribuite con precisione fino alla pipeline di vendita.",
  "p_ms_c4_h3": "Brand & Comunicazione",
  "p_ms_c4_p": "Tono di voce, identità visiva e linee guida chiare per un brand B2B riconoscibile, autorevole e coerente su tutti i touchpoint digitali.",
  "p_ms_c5_h3": "Analytics & Growth Reporting",
  "p_ms_c5_p": "Setup avanzato di web analytics, modelli di attribuzione multi-touch e dashboard executive con dati puliti, trasparenti e affidabili.",
  "p_ms_c6_h3": "Retention & Lifecycle Marketing",
  "p_ms_c6_p": "Programmi di retention, fidelizzazione, upsell e cross-sell orchestrati perfettamente tra CRM, sequenze email e canali paid dedicati.",
  "p_ms_cta_h2": "Vuoi allineare strategia e risultati?",
  "p_ms_cta_p": "Costruiamo insieme la roadmap di crescita del tuo brand B2B.",
  "p_ms_cta_btn": "Prenota una sessione strategica →",
  "p_sw_eyebrow": "006 — Siti & App Web",
  "p_sw_title": "SITI &<br><span>APP WEB</span>",
  "p_sw_subtitle": "Siti B2B ad alta conversione e web application su misura, con integrazione CRM nativa. Design premium, performance ottimale.",
  "p_sw_intro_label": "Il nostro approccio",
  "p_sw_intro_h2": "Costruiti per<br>Convertire",
  "p_sw_intro_p": "Non facciamo siti vetrina. Ogni progetto parte dall'analisi del buyer journey del tuo cliente B2B: struttura, contenuti e UX sono progettati per guidare il visitatore verso l'azione. L'integrazione CRM e analytics è nativa, non aggiunta in un secondo momento. Il risultato è un sito che lavora come un membro del team commerciale.",
  "p_sw_c1_h3": "Web Design B2B",
  "p_sw_c1_p": "Siti ad alta conversione con design premium e performance ottimale. Struttura pensata per il buyer journey B2B: dalla prima visita alla richiesta di contatto, ogni pagina ha un obiettivo chiaro.",
  "p_sw_c2_h3": "Sviluppo Web App & Portali",
  "p_sw_c2_p": "Applicazioni e portali custom costruiti sul processo commerciale del cliente. Dal portale clienti al configuratore di prodotto, sviluppiamo strumenti web che automatizzano processi e creano valore.",
  "p_sw_c3_h3": "Integrazione CRM & Analytics",
  "p_sw_c3_p": "Collegamento nativo con CRM, analytics e strumenti di marketing dal primo giorno. Ogni lead generato dal sito entra automaticamente nel CRM con il contesto corretto: fonte, pagine visitate, comportamento.",
  "p_sw_c4_h3": "Performance & Core Web Vitals",
  "p_sw_c4_p": "Ottimizzazione tecnica per velocità, SEO e Core Web Vitals. Un sito lento perde clienti: garantiamo caricamenti rapidi su ogni dispositivo e visibilità organica nei motori di ricerca.",
  "p_sw_c5_h3": "Landing Page & CRO",
  "p_sw_c5_p": "Landing page ad alta conversione per campagne paid e organiche. A/B test, heatmap e ottimizzazione continua per massimizzare il tasso di conversione su ogni touchpoint.",
  "p_sw_c6_h3": "Stack Tecnico Consigliato",
  "p_sw_c6_p": "Lavoriamo con tecnologie moderne e scalabili: Next.js / React per il frontend, Supabase per database e backend, Vercel per hosting e deployment, con CI/CD e version control su GitHub.",
  "p_sw_cta_h2": "Pronto a costruire il tuo sito?",
  "p_sw_cta_p": "Analizziamo il tuo buyer journey e costruiamo un sito che converte. Nessun template, solo soluzioni su misura.",
  "p_sw_cta_btn": "Inizia il progetto →",
  "meta_title_home": "Digital Peak — Growth Without Limits",
  "hero_explore": "Esplora i servizi",
  "hero_pillar_label": "Architettura di crescita B2B",
  "services_eye": "<span class=\"eye-num\">003</span> Servizi",
  "services_title": "Sei aree integrate per <span class=\"cy\">scalare</span>",
  "services_sub": "Ogni disciplina lavora in sinergia con CRM, dati e automazione: zero silos, impatto misurabile sulla pipeline.",
  "breadcrumb_home": "Home",
  "svc_other_eye": "Continua a esplorare",
  "svc_other_title": "Le altre aree di Digital Peak",
  "footer_tagline": "Agenzia B2B ad alto contenuto tecnologico specializzata in acquisizione, automazione, eCommerce e Agentic AI.",
  "footer_services": "Servizi",
  "footer_nav": "Navigazione",
  "nav_s1": "Lead Generation B2B",
  "nav_s2": "eCommerce B2B & CRO",
  "nav_s3": "Agentic AI",
  "nav_s4": "Marketing Automation",
  "nav_s5": "Marketing Strategy",
  "nav_s6": "Siti & App Web"
},
  en: {
  "nav_about": "About Us",
  "nav_services": "Services",
  "nav_contact": "Contact",
  "nav_cta": "Get Started",
  "nav_consult": "Request a consultation",
  "nav_consult_short": "Contact us",
  "p_sv_meta_title": "B2B Services — Digital Peak",
  "p_sv_eyebrow": "003 — B2B Growth Architecture",
  "p_sv_title": "OUR<br><span>SERVICES</span>",
  "hero_eyebrow": "001 — The Perfect Wave",
  "hero_title": "Ride the wave of<br><span class=\"accent\">change</span>",
  "hero_sub": "Strategy, technology and execution for businesses determined to lead their market and scale with momentum.",
  "about_eye": "<span class=\"eye-num\">002</span> About Us",
  "about_title": "Over 15 years operating in <span class=\"cy\">B2B</span>",
  "about_p": "Specialized in lower-funnel acquisition architecture. We ignore vanity metrics: we generate real value by obsessively focusing on the exact actions that drive conversion and revenue.",
  "method_0_title": "Intro",
  "intro_title": "In business, just like in surfing, <span class=\"cy\">nothing is improvised.</span>",
  "intro_subtitle": "For over 15 years we have worked at the point where business is decided—the bottom of the funnel: qualified leads in B2B, sales in B2C.",
  "intro_p1": "In surfing, jumping into the water isn't enough—you need to read the ocean, be ready, and know when the right wave is coming.",
  "intro_p2": "Business works the same way: daily operations take over, and finding time to analyze what isn't working is hard. That's why we're here: we work with data to optimize costs and performance, improving one step at a time without wasting time, budget, or energy.",
  "intro_cta": "Our method →",
  "method_eyebrow": "Our method",
  "method_1_title": "Research",
  "method_1_hook": "We read the ocean before entering the water.",
  "method_1_text": "We analyze the market, uncover what truly drives your customers to buy, and build a clear positioning that is hard to copy.",
  "method_2_title": "Preparation",
  "method_2_hook": "We prepare how to move in the water.",
  "method_2_text": "We connect CRM, marketing automation, and tracking tools. Every lead is recorded, every opportunity is followed up. No data is ever lost.",
  "method_3_title": "Action",
  "method_3_hook": "We ride the right wave.",
  "method_3_text": "We launch targeted campaigns to bring you the right leads. The cycle is continuous testing, measuring, and improving. Data does the talking and delivers results.",
  "method_cta": "Let's talk about your next wave →",
  "s1_heading": "LEAD <br><span class=\"og-title-outline\">GENERATION</span>",
  "s1_title": "B2B Acquisition",
  "s1_desc": "We build predictable pipeline engines that deliver qualified accounts. We capture active in-market intent and activate dormant demand, eliminating wasted ad spend.",
  "s2_heading": "<span class=\"og-title-outline\">ECOMMERCE</span><br>B2B",
  "s2_title": "Conversion Optimization",
  "s2_desc": "Measurable conversion lift for digital B2B commerce. We eliminate checkout friction and optimize user journeys to maximize transaction velocity and account value.",
  "s3_heading": "AGENTIC <br><span class=\"og-title-outline\">AI</span>",
  "s3_title": "Bespoke AI Agents",
  "s3_desc": "The right AI solution engineered for your exact operations: we map bottlenecks, pinpoint high-leverage workflows and build custom autonomous agents.",
  "s4_heading": "<span class=\"og-title-outline\">MARKETING</span><br>AUTOMATION",
  "s4_title": "System Integration",
  "s4_desc": "Tearing down silos between advertising, web, databases and CRM. The same workflows powering B2B lead generation scale into eCommerce: one unified infrastructure.",
  "s5_heading": "MARKETING <br><span class=\"og-title-outline\">STRATEGY</span>",
  "s5_title": "Executive Advisory",
  "s5_desc": "Comprehensive digital strategy integrating all channels and automations into a compounding growth engine with clean revenue attribution.",
  "s6_heading": "<span class=\"og-title-outline\">WEBSITES</span><br>& WEB APPS",
  "s6_title": "Web Design & Engineering",
  "s6_desc": "High-converting B2B websites and custom web applications with native CRM data pipelines. Premium aesthetic, speed and commercial focus.",
  "s_discover": "Discover the service <span>→</span>",
  "contact_eye": "<span class=\"eye-num\">004</span> Contact",
  "contact_title": "Where do you want to scale your <span class=\"cy\">business?</span>",
  "contact_sub": "No generic sales pitches. Share your goals: we will analyze your metrics and schedule an exploratory strategy call to map your growth.",
  "form_name": "Full Name",
  "form_email": "Business Email",
  "form_phone": "Phone Number",
  "form_message": "Tell us about your challenge (Free Field)",
  "form_submit": "Send Request →",
  "form_placeholder_name": "John Smith",
  "form_placeholder_email": "john@yourcompany.com",
  "form_placeholder_phone": "+1 000 000 0000",
  "form_placeholder_message": "What are your core objectives or bottlenecks?",
  "form_success": "✓ Sent!",
  "footer_copy": "© 2026 Digital Peak. Growth Without Limits.",
  "tag_core": "Core",
  "tag_distinctive": "Signature Know-How",
  "tag_cross": "Cross-Functional",
  "tag_upcoming": "Upcoming",
  "p_lg_eyebrow": "001 — Lead Generation B2B",
  "p_lg_title": "LEAD<br><span>GENERATION</span>",
  "p_lg_subtitle": "Targeting, outreach, and ABM engineered to funnel verified decision-makers into your CRM. Tangible pipeline, not vanity clicks.",
  "p_lg_intro_label": "Our Approach",
  "p_lg_intro_h2": "Market Evidence,<br>Not Assumptions",
  "p_lg_intro_p": "We construct reliable acquisition frameworks delivering verified sales opportunities. We capture prospects seeking your exact capabilities and warm up target accounts, eradicating ad waste. Every campaign is tied directly to pipeline velocity and closed revenue.",
  "p_lg_c1_h3": "ICP & Account Targeting",
  "p_lg_c1_p": "Built on empirical market data: job seniority, sector verticals, and account headcount define every downstream campaign. Includes committee mapping and buying personas.",
  "p_lg_c2_h3": "LinkedIn Lead Gen",
  "p_lg_c2_p": "Unified system combining Sales Navigator, precision outreach, and targeted LinkedIn Ads. Signature advantage: LinkedIn demand gen orchestrated with Google Search intent.",
  "p_lg_c3_h3": "Google Ads B2B (Intent-First)",
  "p_lg_c3_p": "Campaign architecture built around the buyer journey, evaluated on pipeline value rather than impressions. Intent mapping, value bidding, MQL/SQL conversion tracking, and AI audience signals.",
  "p_lg_c4_h3": "Multi-Channel Outbound",
  "p_lg_c4_p": "Coordinated cold email, LinkedIn touchpoints, and phone outreach. Signature advantage: bespoke cadences customized by vertical, never spam broadcasts.",
  "p_lg_c5_h3": "ABM Strategy",
  "p_lg_c5_p": "Targeted multi-stakeholder campaigns tailored for high-value enterprise accounts. Complete alignment between sales and marketing teams.",
  "p_lg_c6_h3": "Lead Scoring & Analytics",
  "p_lg_c6_p": "Firmographic and behavioral scoring models prioritizing high-velocity deals. Unified CRM dashboards delivering absolute clarity on deal attribution.",
  "p_lg_cta_h2": "Ready to supercharge your sales pipeline?",
  "p_lg_cta_p": "Let us define your ideal customer profile and build an acquisition engine engineered for predictable scale.",
  "p_lg_cta_btn": "Schedule a consultation →",
  "p_ec_eyebrow": "002 — eCommerce B2B & CRO",
  "p_ec_title": "ECOMMERCE<br><span>B2B & CRO</span>",
  "p_ec_subtitle": "Strategic advisory, CRM architecture, and UX optimization to boost order sizes and cultivate high lifetime value customer relationships.",
  "p_ec_intro_label": "Our Approach",
  "p_ec_intro_h2": "Fewer Frictions,<br>Higher Value Orders",
  "p_ec_intro_p": "We eradicate purchase friction and fine-tune buyer experiences to maximize transaction volume. We transplant B2B CRM segmentation discipline directly into your digital storefront: triggering automated reorders, custom tier promotions, and ongoing account expansion.",
  "p_ec_c1_h3": "B2B eCommerce Advisory",
  "p_ec_c1_p": "Comprehensive funnel audit, competitive benchmarking, ROI-prioritized optimization roadmaps, and enterprise analytics instrumentation.",
  "p_ec_c2_h3": "CRM Logic & Dynamic Pricing",
  "p_ec_c2_p": "Account segmentation by RFM and order volume, dynamic tiered pricing, automated replenishment alerts, and integrated loyalty rewards within your CRM.",
  "p_ec_c3_h3": "UX & CRO for B2B",
  "p_ec_c3_p": "UX diagnostics via heatmaps and session recordings, streamlined custom quoting and checkout flows, continuous A/B experimentation, and mobile optimization.",
  "p_ec_cta_h2": "Want to elevate your B2B commerce conversion rates?",
  "p_ec_cta_p": "We diagnose your full transaction funnel and pinpoint where revenue is leaking.",
  "p_ec_cta_btn": "Request an eCommerce Audit →",
  "p_ai_eyebrow": "003 — Agentic AI",
  "p_ai_title": "AGENTIC<br><span>AI</span>",
  "p_ai_subtitle": "Autonomous AI systems custom-engineered for your operations: we evaluate workflows, identify leverage, and build bespoke agents without cookie-cutter constraints.",
  "p_ai_intro_label": "Our Approach",
  "p_ai_intro_h2": "Diagnose First,<br>Engineer Second",
  "p_ai_intro_p": "We never sell generic AI wraps. We start with in-depth operational analysis: locating productivity bottlenecks, mapping high-leverage workflows, and deploying autonomous agents natively integrated into your software stack. Every agent is measured against hard business KPIs.",
  "p_ai_c1_h3": "AI Audit & Opportunity Mapping",
  "p_ai_c1_p": "Granular workflow audit pinpointing where AI agents produce immediate ROI. Output: prioritized implementation matrix ranked by impact and feasibility.",
  "p_ai_c2_h3": "Custom Autonomous Agents",
  "p_ai_c2_p": "Bespoke agents for prospecting, inbound lead qualification, autonomous market research, and pre-meeting deal intelligence for sales reps.",
  "p_ai_c3_h3": "Stack Integration",
  "p_ai_c3_p": "Frictionless integration into HubSpot, Salesforce, Pipedrive, outreach platforms, and internal databases without interrupting day-to-day operations.",
  "p_ai_c4_h3": "Governance & Performance KPIs",
  "p_ai_c4_p": "Strict autonomy boundaries with human-in-the-loop safeguards. Every agent is benchmarked on hours saved, qualification accuracy, and process speed.",
  "p_ai_c5_h3": "AI Compliance Framework",
  "p_ai_c5_p": "Enterprise governance framework ensuring strict adherence to EU AI Act guidelines, secure data residency, audit trails, and privacy protocols.",
  "p_ai_c6_h3": "Custom API Engineering",
  "p_ai_c6_p": "Custom endpoints connecting AI models to legacy systems, enterprise ERPs, and secure internal data lakes.",
  "p_ai_cta_h2": "Ready to deploy intelligent agents across your business?",
  "p_ai_cta_p": "Start with a complimentary AI Audit: we uncover operational bottlenecks and identify your highest-impact automation targets.",
  "p_ai_cta_btn": "Discuss your project →",
  "p_ma_eyebrow": "004 — Marketing Automation",
  "p_ma_title": "MARKETING<br><span>AUTOMATION</span>",
  "p_ma_subtitle": "Dismantling data silos between paid advertising, web activity, databases, and CRM. One cohesive infrastructure serving both B2B lead gen and commerce.",
  "p_ma_intro_label": "Our Approach",
  "p_ma_intro_h2": "One Unified Engine,<br>Multiple Workflows",
  "p_ma_intro_p": "The automated architectures accelerating B2B lead generation compound value when extended across eCommerce. We reject siloed point solutions: every flow communicates bidirectionally across CRM, advertising audiences, databases, and digital touchpoints.",
  "p_ma_c1_h3": "Data Flows & Integrations",
  "p_ma_c1_p": "Real-time synchronization between paid channels, web behaviors, and CRM records: dynamic audience segment updates and event-driven automation triggers.",
  "p_ma_c2_h3": "CRM Automation Architecture",
  "p_ma_c2_p": "Lifecycle pipeline architecture, multi-variable lead scoring, account nurturing sequences, and intelligent sales routing turning CRM into a revenue engine.",
  "p_ma_c3_h3": "Attribution & Revenue Analytics",
  "p_ma_c3_p": "Multi-touch attribution models connecting every won deal to its initiating campaigns, touchpoints, and assets. Budget decisions guided strictly by revenue.",
  "p_ma_c4_h3": "Custom Connectors & APIs",
  "p_ma_c4_p": "Custom-developed middleware connecting proprietary databases, legacy ERPs, and non-standard toolsets for frictionless data continuity.",
  "p_ma_cta_h2": "Ready to eradicate operational data silos?",
  "p_ma_cta_p": "Let us audit your current stack and architect an automation foundation that scales seamlessly with your business expansion.",
  "p_ma_cta_btn": "Initiate the audit →",
  "p_ms_eyebrow": "005 — Marketing Strategy",
  "p_ms_title": "MARKETING<br><span>STRATEGY</span>",
  "p_ms_subtitle": "The overarching digital strategy synthesizing all channels, campaigns, and automations into an auditable, compounding growth engine.",
  "p_ms_intro_label": "Our Approach",
  "p_ms_intro_h2": "Executive Advisory<br>Anchored to ROI",
  "p_ms_intro_p": "We engineer channel ecosystems and define scalable growth metrics ensuring resilient long-term market dominance. We connect every touchpoint from top-of-funnel positioning down to retention into a coherent framework where every dollar invested drives enterprise value.",
  "p_ms_c1_h3": "Go-to-Market Strategy",
  "p_ms_c1_p": "Strategic positioning, differentiated core value propositions, and phased rollout roadmaps designed to capture market share in competitive B2B spaces.",
  "p_ms_c2_h3": "Content & B2B SEO Strategy",
  "p_ms_c2_p": "Intent-driven content strategy mapped to committee buyer journeys: high-authority thought leadership that attracts, educates, and converts target accounts.",
  "p_ms_c3_h3": "Paid Media & Performance",
  "p_ms_c3_p": "Full-funnel Google, LinkedIn, and Meta media campaigns orchestrated and attributed directly to qualified opportunity pipeline.",
  "p_ms_c4_h3": "Brand Identity & Messaging",
  "p_ms_c4_p": "Corporate narrative, visual systems, and communication playbooks delivering cohesive, authoritative presence across every buyer touchpoint.",
  "p_ms_c5_h3": "Analytics & Executive Dashboards",
  "p_ms_c5_p": "Modern analytics engineering, multi-touch attribution frameworks, and board-ready reporting dashboards built on verified data.",
  "p_ms_c6_h3": "Retention & Account Lifecycle",
  "p_ms_c6_p": "Systematic retention, expansion, and cross-sell programs orchestrated across CRM workflows, automated sequences, and targeted account ads.",
  "p_ms_cta_h2": "Ready to align marketing execution with business revenue?",
  "p_ms_cta_p": "Let us build a comprehensive, quantifiable growth roadmap tailored to your B2B enterprise.",
  "p_ms_cta_btn": "Book a strategy session →",
  "p_sw_eyebrow": "006 — Websites & Web Apps",
  "p_sw_title": "WEBSITES &<br><span>WEB APPS</span>",
  "p_sw_subtitle": "High-converting B2B web experiences and custom web applications with native CRM data pipelines. Engineered for speed and commercial outcomes.",
  "p_sw_intro_label": "Our Approach",
  "p_sw_intro_h2": "Engineered to<br>Convert",
  "p_sw_intro_p": "We do not build passive digital brochures. Every project begins with an in-depth analysis of your B2B buying cycle: navigation, copy, and interaction flows are engineered to guide visitors to high-intent actions. Native CRM and analytics integration ensures every lead is captured with rich context.",
  "p_sw_c1_h3": "B2B Web Design",
  "p_sw_c1_p": "High-impact digital flagships with elevated aesthetics and lightning speed. Every page structured around specific buyer journey conversion milestones.",
  "p_sw_c2_h3": "Custom Web Apps & Portals",
  "p_sw_c2_p": "Tailor-made portals and web tools built around your commercial operations: customer portals, self-serve calculators, and workflow engines that drive efficiency.",
  "p_sw_c3_h3": "Native CRM & Analytics Pipelines",
  "p_sw_c3_p": "Direct integration with CRM systems, product analytics, and event tracking from day zero: leads automatically enriched with visit source and engagement history.",
  "p_sw_c4_h3": "Performance & Core Web Vitals",
  "p_sw_c4_p": "Deep technical performance optimization: sub-second load times, superior Core Web Vitals, and structural technical SEO ensuring organic search dominance.",
  "p_sw_c5_h3": "High-Velocity Landing Pages & CRO",
  "p_sw_c5_p": "Surgical landing pages engineered for paid acquisition: continuous A/B testing, heatmap analysis, and funnel CRO to drive maximum conversion rates.",
  "p_sw_c6_h3": "Modern Enterprise Tech Stack",
  "p_sw_c6_p": "Built on resilient modern web technologies: Next.js / React on the frontend, Supabase for relational data and auth, Vercel for edge hosting, and GitHub CI/CD.",
  "p_sw_cta_h2": "Ready to build a web presence that drives revenue?",
  "p_sw_cta_p": "We map your buyer journey and build an experience engineered to convert. No rigid templates, only custom architecture.",
  "p_sw_cta_btn": "Start your project →",
  "meta_title_home": "Digital Peak — Growth Without Limits",
  "hero_explore": "Explore services",
  "hero_pillar_label": "B2B Growth Architecture",
  "services_eye": "<span class=\"eye-num\">003</span> Services",
  "services_title": "Six integrated practices to <span class=\"cy\">scale</span>",
  "services_sub": "Every discipline works in sync with CRM, data and automation: zero silos, measurable pipeline impact.",
  "breadcrumb_home": "Home",
  "svc_other_eye": "Keep exploring",
  "svc_other_title": "Other Digital Peak practices",
  "footer_tagline": "High-tech B2B agency specializing in acquisition, automation, eCommerce, and Agentic AI.",
  "footer_services": "Services",
  "footer_nav": "Navigation",
  "nav_s1": "B2B Lead Generation",
  "nav_s2": "B2B eCommerce & CRO",
  "nav_s3": "Agentic AI",
  "nav_s4": "Marketing Automation",
  "nav_s5": "Marketing Strategy",
  "nav_s6": "Websites & Web Apps"
},
  es: {
  "nav_about": "Quiénes Somos",
  "nav_services": "Servicios",
  "nav_contact": "Contacto",
  "nav_cta": "Comenzar",
  "nav_consult": "Solicita una consultoría",
  "nav_consult_short": "Contacto",
  "p_sv_meta_title": "Servicios B2B — Digital Peak",
  "p_sv_eyebrow": "003 — Arquitectura de Crecimiento B2B",
  "p_sv_title": "NUESTROS<br><span>SERVICIOS</span>",
  "hero_eyebrow": "001 — La Ola Perfecta",
  "hero_title": "Cabalga la ola del<br><span class=\"accent\">cambio</span>",
  "hero_sub": "Estrategia, tecnología y acción para empresas que quieren dominar el mercado y escalar sin detenerse.",
  "about_eye": "<span class=\"eye-num\">002</span> Quiénes Somos",
  "about_title": "Más de 15 años trabajando en <span class=\"cy\">B2B</span>",
  "about_p": "Especialistas en el análisis de la parte baja del funnel. No nos interesan las métricas de vanidad: creamos valor concentrándonos de manera obsesiva en las acciones que realmente impactan en la conversión y generación de ingresos.",
  "method_0_title": "Intro",
  "intro_title": "En los negocios, como en el surf, <span class=\"cy\">no se improvisa.</span>",
  "intro_subtitle": "Desde hace más de 15 años trabajamos en el punto donde se decide el negocio, la parte baja del funnel: leads cualificados en B2B, ventas en B2C.",
  "intro_p1": "En el surf no basta con lanzarse al agua: hay que conocer el mar, estar preparado y saber cuándo llega la ola adecuada.",
  "intro_p2": "En los negocios funciona igual: la gestión diaria te absorbe y encontrar tiempo para analizar qué falla es difícil. Para eso estamos nosotros: trabajamos con datos para optimizar costes y rendimiento, mejorando paso a paso sin desperdiciar tiempo, presupuesto ni energía.",
  "intro_cta": "Nuestro método →",
  "method_eyebrow": "Nuestro método",
  "method_1_title": "Estudio",
  "method_1_hook": "Leemos el mar antes de entrar al agua.",
  "method_1_text": "Analizamos el mercado, entendemos qué impulsa realmente a tus clientes a comprar y construimos un posicionamiento claro, difícil de copiar.",
  "method_2_title": "Preparación",
  "method_2_hook": "Nos preparamos sobre cómo movernos en el agua.",
  "method_2_text": "Conectamos CRM, marketing automation y herramientas de seguimiento. Cada contacto queda registrado, cada oportunidad recibe seguimiento. Ningún dato se pierde.",
  "method_3_title": "Acción",
  "method_3_hook": "Cabalgamos la ola adecuada.",
  "method_3_text": "Lanzamos campañas dirigidas para traerte los contactos adecuados. El ciclo es probar, medir y mejorar continuamente. Son los datos los que hablan y traen resultados.",
  "method_cta": "Hablemos de tu próxima ola →",
  "s1_heading": "LEAD <br><span class=\"og-title-outline\">GENERATION</span>",
  "s1_title": "Adquisición B2B",
  "s1_desc": "Construimos sistemas predecibles que te traen contactos calificados. Interceptamos a quienes ya necesitan tu producto y despertamos el interés de cuentas clave, eliminando el desperdicio de presupuesto.",
  "s2_heading": "<span class=\"og-title-outline\">ECOMMERCE</span><br>B2B",
  "s2_title": "Optimización de Conversiones",
  "s2_desc": "Mejora neta y medible de la conversión en el mundo eCommerce B2B. Eliminamos fricciones y optimizamos el flujo de usuario para maximizar el valor y volumen de transacciones.",
  "s3_heading": "AGENTIC <br><span class=\"og-title-outline\">AI</span>",
  "s3_title": "Agentes de IA a Medida",
  "s3_desc": "La solución de IA adecuada para tu negocio: analizamos procesos, identificamos dónde la IA genera impacto real y construimos agentes a medida, sin soluciones prefabricadas.",
  "s4_heading": "<span class=\"og-title-outline\">MARKETING</span><br>AUTOMATION",
  "s4_title": "Integración de Sistemas",
  "s4_desc": "Eliminamos los silos entre canales sociales, anuncios, web, bases de datos y CRM. Una sola infraestructura robusta, tanto para lead gen como para eCommerce.",
  "s5_heading": "MARKETING <br><span class=\"og-title-outline\">STRATEGY</span>",
  "s5_title": "Consultoría Estratégica",
  "s5_desc": "La estrategia digital que une todos los canales y automatizaciones en un sistema de crecimiento coherente, con atribución clara de ingresos.",
  "s6_heading": "<span class=\"og-title-outline\">SITIOS</span><br>& APP WEB",
  "s6_title": "Diseño Web & Desarrollo",
  "s6_desc": "Sitios B2B de alta conversión y aplicaciones web a medida, con integración nativa al CRM. Diseño premium, máxima velocidad y enfoque comercial.",
  "s_discover": "Descubrir el servicio <span>→</span>",
  "contact_eye": "<span class=\"eye-num\">004</span> Contacto",
  "contact_title": "¿Dónde quieres hacer crecer tu <span class=\"cy\">negocio?</span>",
  "contact_sub": "Sin discursos genéricos. Envíanos tus objetivos: analizaremos tus métricas y programaremos una llamada exploratoria para diseñar tu plan de escala.",
  "form_name": "Nombre y Apellido",
  "form_email": "Email Corporativo",
  "form_phone": "Teléfono",
  "form_message": "Cuéntanos tu desafío (Campo Libre)",
  "form_submit": "Enviar Solicitud →",
  "form_placeholder_name": "Juan García",
  "form_placeholder_email": "juan@tuempresa.com",
  "form_placeholder_phone": "+34 000 000 000",
  "form_placeholder_message": "¿Cuáles son tus objetivos prioritarios o cuellos de botella?",
  "form_success": "✓ Enviado!",
  "footer_copy": "© 2026 Digital Peak. Growth Without Limits.",
  "tag_core": "Core",
  "tag_distinctive": "Know-How Distintivo",
  "tag_cross": "Transversal",
  "tag_upcoming": "Próximamente",
  "p_lg_eyebrow": "001 — Lead Generation B2B",
  "p_lg_title": "LEAD<br><span>GENERATION</span>",
  "p_lg_subtitle": "Perfilado, outreach y ABM diseñados para incorporar al CRM únicamente leads calificados. Pipeline real, no clics de vanidad.",
  "p_lg_intro_label": "Nuestro Enfoque",
  "p_lg_intro_h2": "Datos de Mercado,<br>No Suposiciones",
  "p_lg_intro_p": "Construimos sistemas predecibles que generan oportunidades comerciales reales. Interceptamos cuentas con intención activa y reactivamos demanda dormida, eliminando el gasto publicitario inútil. Cada campaña se vincula directamente a acuerdos cerrados.",
  "p_lg_c1_h3": "ICP & Segmentación de Cuentas",
  "p_lg_c1_p": "Basado en datos empíricos de mercado: rol, vertical de industria y tamaño corporativo definen cada campaña. Incluye mapeo de comités de compra.",
  "p_lg_c2_h3": "LinkedIn Lead Gen",
  "p_lg_c2_p": "Outreach, Sales Navigator y LinkedIn Ads en un ecosistema integrado. Ventaja clave: generación de demanda en LinkedIn coordinada con intención de búsqueda en Google.",
  "p_lg_c3_h3": "Google Ads B2B (Intent-First)",
  "p_lg_c3_p": "Campañas estructuradas en base al buyer journey y medidas por pipeline generado. Mapeo de intención de búsqueda, smart bidding, seguimiento MQL/SQL y audiencias impulsadas por IA.",
  "p_lg_c4_h3": "Outbound Multicanal",
  "p_lg_c4_p": "Email, LinkedIn y contacto telefónico coordinados. Ventaja clave: secuencias personalizadas para cada segmento objetivo, nunca envíos masivos impersonales.",
  "p_lg_c5_h3": "Estrategia ABM",
  "p_lg_c5_p": "Campañas dirigidas a cuentas clave y a cada tomador de decisiones del comité de compras. Total alineación entre ventas y marketing.",
  "p_lg_c6_h3": "Lead Scoring & Reporting",
  "p_lg_c6_p": "Modelos de scoring firmográfico y comportamental para priorizar las oportunidades con mayor probabilidad de cierre. Dashboards conectados al CRM.",
  "p_lg_cta_h2": "¿Listo para llenar tu pipeline comercial?",
  "p_lg_cta_p": "Definamos juntos tu cliente ideal y construyamos un motor de adquisición predecible y escalable.",
  "p_lg_cta_btn": "Solicita una consulta →",
  "p_ec_eyebrow": "002 — eCommerce B2B & CRO",
  "p_ec_title": "ECOMMERCE<br><span>B2B & CRO</span>",
  "p_ec_subtitle": "Consultoría estratégica, arquitectura CRM y optimización UX para aumentar el valor de cada pedido y forjar relaciones duraderas.",
  "p_ec_intro_label": "Nuestro Enfoque",
  "p_ec_intro_h2": "Menos Fricción,<br>Pedidos de Mayor Valor",
  "p_ec_intro_p": "Eliminamos cualquier barrera de compra y optimizamos la experiencia para elevar el volumen de transacciones. Aplicamos al eCommerce la misma disciplina de segmentación y automatización CRM que a la generación de leads B2B: automatizando recompras y ventas cruzadas.",
  "p_ec_c1_h3": "Consultoría eCommerce B2B",
  "p_ec_c1_p": "Auditoría integral del funnel de compra, análisis competitivo, hoja de ruta de optimización priorizada por ROI y configuración analítica de conversiones.",
  "p_ec_c2_h3": "Lógica CRM & Precios Dinámicos",
  "p_ec_c2_p": "Segmentación de clientes por valor y frecuencia, precios y promociones dinámicas por niveles, alertas automatizadas de reposición y fidelización en el CRM.",
  "p_ec_c3_h3": "UX & CRO para B2B",
  "p_ec_c3_p": "Auditoría UX con mapas de calor y grabaciones, simplificación de checkouts y formularios complejos (solicitudes de presupuesto), test A/B y optimización móvil.",
  "p_ec_cta_h2": "¿Quieres aumentar la conversión de tu tienda B2B?",
  "p_ec_cta_p": "Analizamos tu funnel comercial e identificamos con exactitud dónde se están perdiendo ingresos.",
  "p_ec_cta_btn": "Solicita una Auditoría eCommerce →",
  "p_ai_eyebrow": "003 — Agentic AI",
  "p_ai_title": "AGENTIC<br><span>AI</span>",
  "p_ai_subtitle": "Sistemas de IA autónomos construidos para tus procesos: diagnosticamos cuellos de botella y desarrollamos agentes a medida sin soluciones enlatadas.",
  "p_ai_intro_label": "Nuestro Enfoque",
  "p_ai_intro_h2": "Primero el Problema,<br>Luego la Solución",
  "p_ai_intro_p": "No vendemos soluciones prefabricadas. Partimos del análisis exhaustivo de tus procesos de negocio: detectamos cuellos de botella, mapeamos oportunidades y construimos agentes autónomos que se integran en tu stack sin alterar las operaciones diarias. Medidos siempre por KPIs reales.",
  "p_ai_c1_h3": "Auditoría de IA & Mapa de Oportunidades",
  "p_ai_c1_p": "Análisis de procesos para identificar dónde los agentes de IA ofrecen el retorno más rápido. Entregable: mapa de iniciativas priorizadas por ROI.",
  "p_ai_c2_h3": "Agentes Autónomos a Medida",
  "p_ai_c2_p": "Agentes para prospección, cualificación en tiempo real, investigación de mercado competitiva y preparación de reuniones para el equipo de ventas.",
  "p_ai_c3_h3": "Integración en el Stack",
  "p_ai_c3_p": "Conexión nativa con HubSpot, Salesforce, Pipedrive, herramientas de outreach y bases de datos internas, sin interrupciones operativas.",
  "p_ai_c4_h3": "Gobernanza & KPIs de Agentes",
  "p_ai_c4_p": "Límites claros de autonomía con supervisión humana garantizada. Cada agente se mide por horas ahorradas, leads cualificados y aceleración de procesos.",
  "p_ai_c5_h3": "Cumplimiento Normativo de IA",
  "p_ai_c5_p": "Marco de gobernanza y privacidad conforme a la normativa europea (EU AI Act), seguridad de datos, trazas de auditoría y gestión ética.",
  "p_ai_c6_h3": "Desarrollo de APIs Personalizadas",
  "p_ai_c6_p": "Desarrollo de conectores seguros para enlazar modelos de IA con sistemas propietarios, ERPs corporativos y almacenes de datos internos.",
  "p_ai_cta_h2": "¿Listo para incorporar agentes inteligentes a tu empresa?",
  "p_ai_cta_p": "Comienza con una Auditoría de IA sin coste: analizamos tus flujos de trabajo e identificamos los primeros objetivos de automatización.",
  "p_ai_cta_btn": "Hablemos de tu proyecto →",
  "p_ma_eyebrow": "004 — Marketing Automation",
  "p_ma_title": "MARKETING<br><span>AUTOMATION</span>",
  "p_ma_subtitle": "Eliminamos silos entre redes, anuncios, tráfico web, bases de datos y CRM. Una única arquitectura integrada tanto para lead gen como para eCommerce.",
  "p_ma_intro_label": "Nuestro Enfoque",
  "p_ma_intro_h2": "Una Infraestructura,<br>Múltiples Contextos",
  "p_ma_intro_p": "Las automatizaciones que impulsan la generación de leads B2B potencian también el eCommerce. Diseñamos ecosistemas donde cada flujo se conecta de forma bidireccional entre CRM, audiencias publicitarias y puntos de contacto digitales.",
  "p_ma_c1_h3": "Flujos & Integraciones",
  "p_ma_c1_p": "Sincronización en tiempo real entre canales publicitarios, interacciones web y CRM: enriquecimiento automático de datos y actualización dinámica de audiencias.",
  "p_ma_c2_h3": "Arquitectura de Automatización CRM",
  "p_ma_c2_p": "Estructuración de pipeline sobre ciclos de venta B2B, lead scoring multicriterio, secuencias de maduración y enrutamiento inteligente hacia ventas.",
  "p_ma_c3_h3": "Atribución & Seguimiento de Ingresos",
  "p_ma_c3_p": "Modelos de atribución multitáctil conectados al CRM: cada contrato ganado se vincula a su campaña y contenido de origen, basando las decisiones en ingresos reales.",
  "p_ma_c4_h3": "APIs & Conectores a Medida",
  "p_ma_c4_p": "Desarrollo de conectores específicos para enlazar bases de datos propias y ERPs empresariales, asegurando la continuidad total de la información.",
  "p_ma_cta_h2": "¿Listo para derribar los silos de información?",
  "p_ma_cta_p": "Analicemos tu tecnología actual y creemos una infraestructura de automatización que acompañe el crecimiento de tu negocio.",
  "p_ma_cta_btn": "Iniciar el análisis →",
  "p_ms_eyebrow": "005 — Marketing Strategy",
  "p_ms_title": "MARKETING<br><span>STRATEGY</span>",
  "p_ms_subtitle": "La estrategia digital global que integra todos los canales y automatizaciones en un sistema de crecimiento medible y de alto rendimiento.",
  "p_ms_intro_label": "Nuestro Enfoque",
  "p_ms_intro_h2": "Consultoría de Dirección<br>Orientada al ROI",
  "p_ms_intro_p": "Definimos las métricas de escala y la arquitectura de canales para garantizar un crecimiento sostenido. Alineamos cada punto de contacto, desde el posicionamiento de marca hasta la retención, en un marco donde cada inversión genera retorno tangible.",
  "p_ms_c1_h3": "Estrategia Go-to-Market",
  "p_ms_c1_p": "Posicionamiento estratégico, propuesta de valor diferenciada y plan de lanzamiento para penetrar o consolidarse en mercados B2B competitivos.",
  "p_ms_c2_h3": "Contenidos & SEO para B2B",
  "p_ms_c2_p": "Estrategia de contenidos y SEO orientada al buyer journey: activos de alto valor que atraen, educan y convierten a las cuentas deseadas.",
  "p_ms_c3_h3": "Medios de Pago & Rendimiento",
  "p_ms_c3_p": "Campañas en Google, LinkedIn y Meta con enfoque full-funnel, medidas y atribuidas directamente a la generación de oportunidades de venta.",
  "p_ms_c4_h3": "Identidad de Marca & Comunicación",
  "p_ms_c4_p": "Tono de voz, identidad visual y directrices para una marca B2B reconocible, prestigiosa y coherente en todos los canales digitales.",
  "p_ms_c5_h3": "Analítica & Dashboards de Dirección",
  "p_ms_c5_p": "Implementación analítica avanzada, modelos de atribución multitáctil y cuadros de mando ejecutivos con datos transparentes y fiables.",
  "p_ms_c6_h3": "Retención & Ciclo de Vida del Cliente",
  "p_ms_c6_p": "Programas de retención, upselling y venta cruzada coordinados entre el CRM, secuencias de email y campañas segmentadas.",
  "p_ms_cta_h2": "¿Quieres alinear tu estrategia de marketing con los ingresos?",
  "p_ms_cta_p": "Construyamos juntos una hoja de ruta de crecimiento sólida para tu marca B2B.",
  "p_ms_cta_btn": "Reservar sesión estratégica →",
  "p_sw_eyebrow": "006 — Sitios & App Web",
  "p_sw_title": "SITIOS &<br><span>APP WEB</span>",
  "p_sw_subtitle": "Sitios B2B de alta conversión y aplicaciones web a medida con integración nativa al CRM. Diseño premium y máximo rendimiento.",
  "p_sw_intro_label": "Nuestro Enfoque",
  "p_sw_intro_h2": "Construidos para<br>Convertir",
  "p_sw_intro_p": "No hacemos páginas web estáticas ni folletos digitales. Cada desarrollo parte del buyer journey de tu cliente B2B: estructura, mensajes y UX se diseñan para guiar al usuario hacia la acción comercial. La integración con CRM y analítica es nativa desde el primer día.",
  "p_sw_c1_h3": "Diseño Web B2B",
  "p_sw_c1_p": "Presencia digital de alto impacto con diseño prémium y velocidad superior. Cada página estructurada con un objetivo de conversión definido.",
  "p_sw_c2_h3": "Desarrollo de Web Apps & Portales",
  "p_sw_c2_p": "Portales corporativos y aplicaciones web adaptadas a los procesos comerciales: áreas de cliente, configuradores y herramientas que automatizan tareas.",
  "p_sw_c3_h3": "Integración Nativa CRM & Analítica",
  "p_sw_c3_p": "Conexión desde el día uno con tu CRM y herramientas analíticas: cada lead generado ingresa enriquecido con su historial de navegación y procedencia.",
  "p_sw_c4_h3": "Velocidad & Core Web Vitals",
  "p_sw_c4_p": "Optimización técnica profunda para tiempos de carga ultrarrápidos, cumplimiento sobresaliente de Core Web Vitals y visibilidad en motores de búsqueda.",
  "p_sw_c5_h3": "Landing Pages de Alta Conversión & CRO",
  "p_sw_c5_p": "Landing pages específicas para campañas de captación: test A/B sistemáticos, mapas de calor y refinamiento continuo del porcentaje de conversión.",
  "p_sw_c6_h3": "Stack Tecnológico Moderno y Escalable",
  "p_sw_c6_p": "Tecnologías modernas de primer nivel: Next.js / React en frontend, Supabase para base de datos y backend, hosting en Vercel y control con GitHub.",
  "p_sw_cta_h2": "¿Listo para desarrollar una web que genere negocio real?",
  "p_sw_cta_p": "Analizamos el recorrido de tu comprador y construimos una solución pensada para convertir. Cero plantillas genéricas.",
  "p_sw_cta_btn": "Comienza el proyecto →",
  "meta_title_home": "Digital Peak — Growth Without Limits",
  "hero_explore": "Explorar servicios",
  "hero_pillar_label": "Arquitectura de crecimiento B2B",
  "services_eye": "<span class=\"eye-num\">003</span> Servicios",
  "services_title": "Seis áreas integradas para <span class=\"cy\">escalar</span>",
  "services_sub": "Cada disciplina trabaja en sinergia con CRM, datos y automatización: cero silos, impacto medible en pipeline.",
  "breadcrumb_home": "Inicio",
  "svc_other_eye": "Sigue explorando",
  "svc_other_title": "Otras áreas de Digital Peak",
  "footer_tagline": "Agencia B2B de alto contenido tecnológico especializada en captación, automatización, eCommerce y Agentic AI.",
  "footer_services": "Servicios",
  "footer_nav": "Navegación",
  "nav_s1": "Lead Generation B2B",
  "nav_s2": "eCommerce B2B & CRO",
  "nav_s3": "Agentic AI",
  "nav_s4": "Marketing Automation",
  "nav_s5": "Marketing Strategy",
  "nav_s6": "Sitios & Apps Web"
}
};

// Determina il percorso corretto per i file JSON (root vs pages/)
const LOCALES_BASE = (() => {
  const path = window.location.pathname.replace(/\\/g, '/');
  return path.includes('/pages/') ? '../assets/locales/' : 'assets/locales/';
})();

let currentLang = localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG;
let translations = {};

// Carica il file JSON per la lingua richiesta; se fetch fallisce (es. protocollo file://), usa il fallback offline
async function loadLocale(lang) {
  try {
    const res = await fetch(`${LOCALES_BASE}${lang}.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { ...FALLBACK_TRANSLATIONS[lang], ...data };
  } catch (err) {
    return FALLBACK_TRANSLATIONS[lang] || FALLBACK_TRANSLATIONS[DEFAULT_LANG];
  }
}

// Applica le traduzioni a tutti gli elementi con [data-i18n]
function applyTranslations(t) {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (key === 'nav_consult' && el.classList.contains('nav-cta')) {
      const fullTxt = t.nav_consult || 'Richiedi una consulenza';
      const shortTxt = t.nav_consult_short || 'Contattaci';
      el.innerHTML = `<span class="nav-cta-full">${fullTxt}</span><span class="nav-cta-short">${shortTxt}</span>`;
    } else if (key && (key in t)) {
      el.innerHTML = t[key];
    }
  });

  // Placeholder form
  const inputs = document.querySelectorAll('.f-input');
  if (inputs.length >= 4) {
    if (t['form_placeholder_name']) inputs[0].placeholder = t['form_placeholder_name'];
    if (t['form_placeholder_email']) inputs[1].placeholder = t['form_placeholder_email'];
    if (t['form_placeholder_phone']) inputs[2].placeholder = t['form_placeholder_phone'];
    if (t['form_placeholder_message']) inputs[3].placeholder = t['form_placeholder_message'];
  }

  // Pulsanti lingua attivi e trigger dropdown mobile ("IT ▾")
  document.querySelectorAll('.lang-btn').forEach(btn => {
    const isAct = btn.dataset.lang === currentLang;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
  });
  document.querySelectorAll('.lang-trigger-code').forEach(el => {
    el.textContent = currentLang.toUpperCase();
  });

  document.documentElement.lang = currentLang;

  try {
    window.dispatchEvent(new CustomEvent('dp:lang', { detail: { lang: currentLang, translations: t } }));
  } catch (_) {}
}

// Switcher lingua
async function switchLang(lang) {
  if (!SUPPORTED_LANGS.includes(lang)) return;
  currentLang = lang;
  localStorage.setItem(STORAGE_KEY, lang);
  translations = await loadLocale(lang);
  applyTranslations(translations);
}

function bindLangButtons() {
  document.querySelectorAll('.lang-switcher').forEach(switcher => {
    if (switcher.dataset.dropdownReady === '1') return;
    switcher.dataset.dropdownReady = '1';

    const btns = Array.from(switcher.querySelectorAll('.lang-btn'));
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'lang-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-label', 'Seleziona lingua');
    trigger.innerHTML = `<span class="lang-trigger-code">${currentLang.toUpperCase()}</span><span class="lang-trigger-caret" aria-hidden="true">▾</span>`;

    const menu = document.createElement('div');
    menu.className = 'lang-dropdown-menu';
    menu.setAttribute('role', 'listbox');
    btns.forEach(btn => {
      btn.setAttribute('role', 'option');
      menu.appendChild(btn);
    });

    switcher.appendChild(trigger);
    switcher.appendChild(menu);

    const closeDropdown = () => {
      switcher.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    };

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !switcher.classList.contains('is-open');
      switcher.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    btns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeDropdown();
        switchLang(btn.dataset.lang);
      });
    });

    document.addEventListener('click', (e) => {
      if (!switcher.contains(e.target)) closeDropdown();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDropdown();
    });
  });
}

window.DPI18n = {
  getLang: () => currentLang,
  getTranslations: () => translations,
  refresh: () => applyTranslations(translations),
  switchLang
};

// Inizializzazione automatica
(async () => {
  bindLangButtons();
  translations = await loadLocale(currentLang);
  applyTranslations(translations);
})();
