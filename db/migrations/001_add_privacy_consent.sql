-- =============================================================================
-- DIGITAL PEAK — Migrazione D1 #001: Tracciamento consenso GDPR (Privacy Policy)
-- Eseguire su Cloudflare D1 remoto prima del go-live in produzione:
--   npx wrangler d1 execute <DB_NAME> --remote --file=db/migrations/001_add_privacy_consent.sql
-- E in locale (Wrangler dev):
--   npx wrangler d1 execute <DB_NAME> --local --file=db/migrations/001_add_privacy_consent.sql
-- =============================================================================

ALTER TABLE leads ADD COLUMN privacy_accepted INTEGER NOT NULL DEFAULT 0;
ALTER TABLE leads ADD COLUMN privacy_accepted_at TEXT;
ALTER TABLE leads ADD COLUMN privacy_policy_version TEXT;
