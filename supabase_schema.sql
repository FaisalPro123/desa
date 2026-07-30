-- ==========================================================
-- SUPABASE DATABASE SCHEMA FOR DESA PROFILE APP
-- Copy and paste this code into your Supabase SQL Editor and click Run!
-- ==========================================================

-- 1. Create the application state table
CREATE TABLE IF NOT EXISTS public.desa_app_state (
    id TEXT PRIMARY KEY,
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.desa_app_state ENABLE ROW LEVEL SECURITY;

-- 3. Create policies for public access (Allows reading and updating app state)
DROP POLICY IF EXISTS "Allow public read access" ON public.desa_app_state;
CREATE POLICY "Allow public read access"
ON public.desa_app_state
FOR SELECT
TO public
USING (true);

DROP POLICY IF EXISTS "Allow public insert and update" ON public.desa_app_state;
CREATE POLICY "Allow public insert and update"
ON public.desa_app_state
FOR ALL
TO public
USING (true)
WITH CHECK (true);

-- 4. Enable Realtime Replication for desa_app_state table
ALTER PUBLICATION supabase_realtime ADD TABLE public.desa_app_state;
