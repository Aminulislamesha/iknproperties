-- Run this once in your Supabase Project -> SQL Editor
-- It creates the persistent table used by IKN Properties for all projects, images, blogs, leads, and settings.

CREATE TABLE IF NOT EXISTS public.ikn_store (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Keep RLS enabled so public/browser clients cannot access private admin/leads data
ALTER TABLE public.ikn_store ENABLE ROW LEVEL SECURITY;

-- Grant full access to the backend service_role key
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL ON TABLE public.ikn_store TO service_role;
