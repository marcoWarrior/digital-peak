-- =============================================================================
-- DIGITAL PEAK — Database Schema per Cloudflare D1 (SQLite)
-- Tabella: leads (Salvataggio richieste dal form contatti del sito)
-- =============================================================================

CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    message TEXT NOT NULL,
    lang TEXT NOT NULL DEFAULT 'it',
    page_url TEXT,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'closed', 'archived')),
    notes TEXT,
    source TEXT NOT NULL DEFAULT 'website_contact_form',
    privacy_accepted INTEGER NOT NULL DEFAULT 0,
    privacy_accepted_at TEXT,
    privacy_policy_version TEXT
);

CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads (status);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads (email);
