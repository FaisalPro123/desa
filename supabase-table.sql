-- ============================================================
-- JALANKAN SCRIPT INI DI SUPABASE SQL EDITOR
-- Dashboard: https://app.supabase.com → SQL Editor → New Query
-- ============================================================

-- Hapus tabel lama jika ada
DROP TABLE IF EXISTS public.desa_app_state;

-- Buat tabel utama untuk menyimpan seluruh state aplikasi
CREATE TABLE public.desa_app_state (
  id          TEXT PRIMARY KEY,
  data        JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.desa_app_state ENABLE ROW LEVEL SECURITY;

-- Policy: siapa pun bisa SELECT (baca data)
CREATE POLICY "public_read"
  ON public.desa_app_state
  FOR SELECT
  USING (true);

-- Policy: siapa pun bisa INSERT/UPDATE (tulis data dari admin panel)
CREATE POLICY "public_write"
  ON public.desa_app_state
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "public_update"
  ON public.desa_app_state
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Enable realtime untuk tabel ini
-- (Perlu diaktifkan di Supabase: Database → Replication → pilih desa_app_state)

-- Insert row default kosong agar upsert pertama tidak gagal
INSERT INTO public.desa_app_state (id, data, updated_at)
VALUES ('parakan_state_v1', '{}'::jsonb, NOW())
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- SELESAI!
-- Setelah menjalankan script ini:
-- 1. Pergi ke Database → Replication
-- 2. Klik "0 tables" di bawah supabase_realtime
-- 3. Toggle ON untuk tabel: desa_app_state
-- 4. Save
-- ============================================================
