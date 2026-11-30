-- ====================================================================
-- THE UNWRITTEN — Production Newsroom Automation Migration (Additive)
-- Date: 2026-11-30
-- Description: Adds tables for news sources, discovered stories,
--              verification logs, automation jobs, and editorial activity.
--              Extends the articles table with provenance and source fields.
-- ====================================================================

-- 1. Ensure UUID Extension is available
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Extend Categories with New Editorial Desks
INSERT INTO categories (id, name, slug, description, editorial_lead, cover_image)
VALUES 
  ('india-governance', 'India & Governance', 'india-governance', 'Constitutional law, public policy, institutional reforms, democratic governance, civic infrastructure, and federal affairs.', 'Critical inquiry into policy, institutional integrity, and democratic evolution.', 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1400&q=80'),
  ('world-diplomacy', 'World & Diplomacy', 'world-diplomacy', 'Geopolitics, multilateral treaties, international diplomacy, global trade pacts, sovereign security, and cross-border cooperation.', 'Unraveling the currents of global power, diplomatic statecraft, and human migration.', 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1400&q=80'),
  ('business-economy', 'Business & Economy', 'business-economy', 'Macroeconomics, fiscal policy, monetary systems, supply chains, capital allocation, labor markets, and sustainable industry.', 'Illuminating markets, financial currents, and the architecture of shared prosperity.', 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1400&q=80'),
  ('sports', 'Sports', 'sports', 'Tactical analysis, athletic psychology, tournament history, cultural sociology of games, and human physical endurance.', 'Celebrating athleticism, human limits, and the cultural theatre of competition.', 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1400&q=80')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  editorial_lead = EXCLUDED.editorial_lead;

-- 3. Extend Articles Table with Newsroom Attribution & Provenance
ALTER TABLE articles ADD COLUMN IF NOT EXISTS source_links TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE articles ADD COLUMN IF NOT EXISTS primary_source_name TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS source_published_at TIMESTAMPTZ;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS ai_assisted BOOLEAN DEFAULT FALSE;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS editorial_verification_status TEXT DEFAULT 'editorial_verified';
ALTER TABLE articles ADD COLUMN IF NOT EXISTS review_status TEXT DEFAULT 'approved';
ALTER TABLE articles ADD COLUMN IF NOT EXISTS publication_provenance JSONB DEFAULT '{}'::jsonb;

-- 4. News Sources Table
CREATE TABLE IF NOT EXISTS news_sources (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  name TEXT NOT NULL,
  feed_url TEXT NOT NULL UNIQUE,
  desk TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  country_or_region TEXT NOT NULL DEFAULT 'Global',
  reliability_level TEXT NOT NULL DEFAULT 'tier_1' CHECK (reliability_level IN ('tier_1', 'tier_2', 'official', 'independent')),
  feed_type TEXT NOT NULL DEFAULT 'rss' CHECK (feed_type IN ('rss', 'atom', 'api', 'press_release')),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  last_successful_scan TIMESTAMPTZ,
  last_error TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. News Items (Discovered Stories Pipeline)
CREATE TABLE IF NOT EXISTS news_items (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  canonical_url TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  normalized_title TEXT NOT NULL,
  content_fingerprint TEXT NOT NULL,
  source_id TEXT REFERENCES news_sources(id) ON DELETE SET NULL,
  source_name TEXT NOT NULL,
  original_published_at TIMESTAMPTZ NOT NULL,
  summary TEXT NOT NULL,
  raw_content TEXT,
  suggested_category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
  suggested_category_name TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'corroborated', 'partially_verified', 'conflicting', 'unverified', 'rejected')),
  verification_confidence INT DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'discovered' CHECK (status IN ('discovered', 'verified', 'drafted', 'pending_review', 'auto_publish_eligible', 'approved', 'published', 'rejected')),
  draft_article_id TEXT REFERENCES articles(id) ON DELETE SET NULL,
  discovered_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. News Verifications Table (Fact-checking & Corroboration Engine)
CREATE TABLE IF NOT EXISTS news_verifications (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  news_item_id TEXT NOT NULL REFERENCES news_items(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('pending', 'corroborated', 'partially_verified', 'conflicting', 'unverified', 'rejected')),
  confidence_score INT NOT NULL DEFAULT 50,
  confirmed_facts JSONB NOT NULL DEFAULT '[]'::jsonb,
  claims_and_opinions JSONB NOT NULL DEFAULT '[]'::jsonb,
  conflicting_information JSONB NOT NULL DEFAULT '[]'::jsonb,
  corroborating_sources JSONB NOT NULL DEFAULT '[]'::jsonb,
  evidence_urls TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  requires_human_approval BOOLEAN NOT NULL DEFAULT TRUE,
  sensitive_topics_detected TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  verification_notes TEXT,
  verified_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. News Jobs Table (Audit of Scans, Crons, and Batch Pipeline Runs)
CREATE TABLE IF NOT EXISTS news_jobs (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  job_type TEXT NOT NULL CHECK (job_type IN ('scheduled_cron', 'manual_scan', 'single_source_scan', 'draft_batch')),
  status TEXT NOT NULL CHECK (status IN ('running', 'completed', 'failed', 'partial')),
  stories_discovered INT DEFAULT 0,
  stories_verified INT DEFAULT 0,
  drafts_generated INT DEFAULT 0,
  articles_published INT DEFAULT 0,
  failed_sources JSONB DEFAULT '[]'::jsonb,
  details JSONB DEFAULT '{}'::jsonb,
  error_message TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- 8. Editorial Activity Logs Table
CREATE TABLE IF NOT EXISTS editorial_activity_logs (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  action TEXT NOT NULL CHECK (action IN ('scan', 'verify', 'generate', 'auto_publish', 'manual_publish', 'approve', 'reject', 'source_add', 'source_edit', 'settings_update', 'error')),
  title TEXT NOT NULL,
  details TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('success', 'warning', 'error', 'info')),
  entity_id TEXT,
  entity_type TEXT,
  actor TEXT DEFAULT 'AI Editorial System',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_news_items_canonical_url ON news_items(canonical_url);
CREATE INDEX IF NOT EXISTS idx_news_items_status ON news_items(status);
CREATE INDEX IF NOT EXISTS idx_news_items_verification_status ON news_items(verification_status);
CREATE INDEX IF NOT EXISTS idx_news_items_discovered_at ON news_items(discovered_at DESC);
CREATE INDEX IF NOT EXISTS idx_news_sources_desk ON news_sources(desk);
CREATE INDEX IF NOT EXISTS idx_news_verifications_item ON news_verifications(news_item_id);
CREATE INDEX IF NOT EXISTS idx_news_jobs_started_at ON news_jobs(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_editorial_activity_logs_created ON editorial_activity_logs(created_at DESC);

-- 10. Row-Level Security (RLS) Setup
ALTER TABLE news_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE editorial_activity_logs ENABLE ROW LEVEL SECURITY;

-- Anonymous public visitors have NO access to newsroom pipeline internals
-- Only authenticated editors / service-role can access newsroom tables
CREATE POLICY "Admins full access to news_sources" ON news_sources FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admins full access to news_items" ON news_items FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admins full access to news_verifications" ON news_verifications FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admins full access to news_jobs" ON news_jobs FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admins full access to editorial_activity_logs" ON editorial_activity_logs FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');

-- Seed Approved Global & National Trusted Feeds
INSERT INTO news_sources (name, feed_url, desk, country_or_region, reliability_level, feed_type, enabled)
VALUES
  ('The Hindu National & Governance', 'https://www.thehindu.com/news/national/feeder/default.rss', 'india-governance', 'India', 'tier_1', 'rss', true),
  ('Press Information Bureau (PIB)', 'https://archive.pib.gov.in/rss/rssreleases.aspx', 'india-governance', 'India', 'official', 'press_release', true),
  ('BBC World News', 'https://feeds.bbci.co.uk/news/world/rss.xml', 'world-diplomacy', 'Global', 'tier_1', 'rss', true),
  ('Al Jazeera English News', 'https://www.aljazeera.com/xml/rss/all.xml', 'world-diplomacy', 'Global', 'tier_1', 'rss', true),
  ('MarketWatch Global Economics', 'https://feeds.content.dowjones.io/public/rss/mw_topstories', 'business-economy', 'Global', 'tier_1', 'rss', true),
  ('Financial Express Economy', 'https://www.financialexpress.com/economy/feed/', 'business-economy', 'India / Global', 'tier_1', 'rss', true),
  ('ESPN Sports Global', 'https://www.espn.com/espn/rss/news', 'sports', 'Global', 'tier_1', 'rss', true),
  ('BBC Sport Headlines', 'https://feeds.bbci.co.uk/sport/rss.xml', 'sports', 'Global', 'tier_1', 'rss', true),
  ('arXiv AI & Computing Research', 'https://rss.arxiv.org/rss/cs.AI', 'technology-ai', 'Global', 'official', 'atom', true),
  ('MIT Technology Review', 'https://www.technologyreview.com/feed/', 'technology-ai', 'Global', 'tier_1', 'rss', true),
  ('NASA Science Releases', 'https://www.nasa.gov/news-release/feed/', 'science-innovation', 'Global', 'official', 'rss', true),
  ('Nature Research Highlights', 'https://www.nature.com/nature.rss', 'science-innovation', 'Global', 'official', 'rss', true),
  ('BBC Culture & Entertainment', 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml', 'cinema-filmmaking', 'Global', 'tier_1', 'rss', true),
  ('Literary Hub & Book Reviews', 'https://lithub.com/feed/', 'books-literature', 'Global', 'tier_2', 'rss', true)
ON CONFLICT (feed_url) DO NOTHING;
