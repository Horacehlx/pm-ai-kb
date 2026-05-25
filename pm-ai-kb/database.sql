-- PM AI Knowledge Base - Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enum for scenario status (safe to re-run)
DO $$ BEGIN
  CREATE TYPE scenario_status AS ENUM ('draft', 'published');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Categories (scenario categories, e.g., "写 PRD", "竞品分析")
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read categories" ON categories;
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin all categories" ON categories;
CREATE POLICY "Admin all categories" ON categories FOR ALL USING (auth.role() = 'authenticated');

-- Scenarios (main content)
CREATE TABLE IF NOT EXISTS scenarios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  summary TEXT,
  content TEXT, -- MDX content as raw text
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  status scenario_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE scenarios ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read published scenarios" ON scenarios;
CREATE POLICY "Public read published scenarios" ON scenarios FOR SELECT USING (status = 'published');
DROP POLICY IF EXISTS "Admin all scenarios" ON scenarios;
CREATE POLICY "Admin all scenarios" ON scenarios FOR ALL USING (auth.role() = 'authenticated');

-- Tools (AI tools library)
CREATE TABLE IF NOT EXISTS tools (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  description TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE tools ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read tools" ON tools;
CREATE POLICY "Public read tools" ON tools FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin all tools" ON tools;
CREATE POLICY "Admin all tools" ON tools FOR ALL USING (auth.role() = 'authenticated');

-- Scenario <-> Tools junction table
CREATE TABLE IF NOT EXISTS scenario_tools (
  scenario_id UUID NOT NULL REFERENCES scenarios(id) ON DELETE CASCADE,
  tool_id UUID NOT NULL REFERENCES tools(id) ON DELETE CASCADE,
  PRIMARY KEY (scenario_id, tool_id)
);

ALTER TABLE scenario_tools ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read scenario_tools" ON scenario_tools;
CREATE POLICY "Public read scenario_tools" ON scenario_tools FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin all scenario_tools" ON scenario_tools;
CREATE POLICY "Admin all scenario_tools" ON scenario_tools FOR ALL USING (auth.role() = 'authenticated');

-- Files (downloadable resources)
CREATE TABLE IF NOT EXISTS files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  size_bytes BIGINT NOT NULL DEFAULT 0,
  mime_type TEXT,
  scenario_id UUID REFERENCES scenarios(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE files ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read files" ON files;
CREATE POLICY "Public read files" ON files FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin all files" ON files;
CREATE POLICY "Admin all files" ON files FOR ALL USING (auth.role() = 'authenticated');

-- Storage bucket for downloadable files
INSERT INTO storage.buckets (id, name, public) VALUES ('resources', 'resources', true)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: public read, authenticated write
DROP POLICY IF EXISTS "Public read storage" ON storage.objects;
CREATE POLICY "Public read storage" ON storage.objects
  FOR SELECT USING (bucket_id = 'resources');

DROP POLICY IF EXISTS "Admin upload storage" ON storage.objects;
CREATE POLICY "Admin upload storage" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'resources' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin delete storage" ON storage.objects;
CREATE POLICY "Admin delete storage" ON storage.objects
  FOR DELETE USING (bucket_id = 'resources' AND auth.role() = 'authenticated');

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS scenarios_updated_at ON scenarios;
CREATE TRIGGER scenarios_updated_at
  BEFORE UPDATE ON scenarios
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
