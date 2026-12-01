-- Run this once in your Supabase Project -> SQL Editor
-- It creates the persistent table used by IKN Properties for all projects, images, blogs, leads, and settings.

CREATE TABLE IF NOT EXISTS public.ikn_store (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Keep RLS enabled (the backend connects securely using SUPABASE_SERVICE_ROLE_KEY)
ALTER TABLE public.ikn_store ENABLE ROW LEVEL SECURITY;
