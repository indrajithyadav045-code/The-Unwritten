import { createClient } from '@supabase/supabase-js';

// Environment variables or fallback defaults
const env = (import.meta as any).env || {};
const supabaseUrl = env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== 'https://your-project.supabase.co'
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Complete SQL Migration script for Supabase or standard PostgreSQL.
 * Ready to copy & paste into the Supabase SQL Editor.
 */
export const SUPABASE_SQL_SCHEMA = `
-- ====================================================================
-- THE UNWRITTEN — Production PostgreSQL / Supabase Schema
-- ====================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Authors Table
CREATE TABLE IF NOT EXISTS authors (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  bio TEXT NOT NULL,
  avatar TEXT NOT NULL,
  twitter TEXT,
  email TEXT,
  website TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  editorial_lead TEXT NOT NULL,
  cover_image TEXT,
  accent_color TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Articles Table
CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  cover_image TEXT NOT NULL,
  cover_image_caption TEXT,
  cover_image_credit TEXT,
  category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
  category_name TEXT NOT NULL,
  author_id TEXT REFERENCES authors(id) ON DELETE SET NULL,
  reading_time INT NOT NULL DEFAULT 5,
  published_at TIMESTAMPTZ DEFAULT NOW(),
  scheduled_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft', 'scheduled')),
  featured BOOLEAN DEFAULT FALSE,
  editors_pick BOOLEAN DEFAULT FALSE,
  trending BOOLEAN DEFAULT FALSE,
  views_count INT DEFAULT 0,
  claps_count INT DEFAULT 0,
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  seo_meta_title TEXT,
  seo_meta_description TEXT,
  seo_canonical_url TEXT,
  seo_og_image TEXT,
  seo_keywords TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Newsletter Subscribers Table
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  email TEXT NOT NULL UNIQUE,
  subscribed_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'unsubscribed')),
  source TEXT DEFAULT 'Web'
);

-- 6. Contact Messages / Editorial Letters Table
CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  received_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived'))
);

-- 7. Publication Settings Key-Value Table
CREATE TABLE IF NOT EXISTS publication_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Row-Level Security (RLS) Setup
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- Public can read published articles
CREATE POLICY "Public articles are viewable by everyone" 
  ON articles FOR SELECT 
  USING (status = 'published');

-- Public can subscribe to newsletter
CREATE POLICY "Public can subscribe to newsletter" 
  ON newsletter_subscribers FOR INSERT 
  WITH CHECK (true);

-- Public can submit contact letters
CREATE POLICY "Public can submit contact messages" 
  ON contact_messages FOR INSERT 
  WITH CHECK (true);

-- Indexes for lightning-fast queries
CREATE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category_id);
CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status);
CREATE INDEX IF NOT EXISTS idx_articles_published ON articles(published_at DESC);

-- ====================================================================
-- NEWSROOM AUTOMATION ADDITIONS
-- ====================================================================

-- Extend Articles with provenance & verification
ALTER TABLE articles ADD COLUMN IF NOT EXISTS source_links TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE articles ADD COLUMN IF NOT EXISTS primary_source_name TEXT;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS source_published_at TIMESTAMPTZ;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS ai_assisted BOOLEAN DEFAULT FALSE;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS editorial_verification_status TEXT DEFAULT 'editorial_verified';
ALTER TABLE articles ADD COLUMN IF NOT EXISTS review_status TEXT DEFAULT 'approved';
ALTER TABLE articles ADD COLUMN IF NOT EXISTS publication_provenance JSONB DEFAULT '{}'::jsonb;

-- News Sources Table
CREATE TABLE IF NOT EXISTS news_sources (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  name TEXT NOT NULL,
  feed_url TEXT NOT NULL UNIQUE,
  desk TEXT NOT NULL,
  country_or_region TEXT NOT NULL DEFAULT 'Global',
  reliability_level TEXT NOT NULL DEFAULT 'tier_1',
  feed_type TEXT NOT NULL DEFAULT 'rss',
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  last_successful_scan TIMESTAMPTZ,
  last_error TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- News Items (Discovered Stories Pipeline)
CREATE TABLE IF NOT EXISTS news_items (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  canonical_url TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  normalized_title TEXT NOT NULL,
  content_fingerprint TEXT NOT NULL,
  source_id TEXT,
  source_name TEXT NOT NULL,
  original_published_at TIMESTAMPTZ NOT NULL,
  summary TEXT NOT NULL,
  raw_content TEXT,
  suggested_category_id TEXT,
  suggested_category_name TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending',
  verification_confidence INT DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'discovered',
  draft_article_id TEXT,
  discovered_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- News Verifications Table
CREATE TABLE IF NOT EXISTS news_verifications (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  news_item_id TEXT NOT NULL REFERENCES news_items(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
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

-- News Jobs Table
CREATE TABLE IF NOT EXISTS news_jobs (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  job_type TEXT NOT NULL,
  status TEXT NOT NULL,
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

-- Editorial Activity Logs Table
CREATE TABLE IF NOT EXISTS editorial_activity_logs (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  action TEXT NOT NULL,
  title TEXT NOT NULL,
  details TEXT NOT NULL,
  status TEXT NOT NULL,
  entity_id TEXT,
  entity_type TEXT,
  actor TEXT DEFAULT 'AI Editorial System',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
`;
