# 🚀 SETUP SUPABASE PROJECT BARU

## ⚠️ WAJIB DILAKUKAN SEKARANG!

### 1. Buat Project Supabase
1. **Buka** → https://app.supabase.com
2. **Login** dengan akun Google/GitHub
3. **Klik** → "New project"
4. **Organization:** Personal (atau pilih yang ada)
5. **Project name:** `Desa Parakan Ciomas`
6. **Database password:** [Buat password kuat & catat!]
7. **Region:** `Southeast Asia (Singapore)`
8. **Pricing plan:** `Free`
9. **Klik** → "Create new project"
10. **Tunggu 1-2 menit** sampai project ready

### 2. Ambil Credentials
Setelah project selesai dibuat:
1. **Klik Settings** (⚙️) di sidebar kiri
2. **Klik API**
3. **Copy Project URL** → `https://xxxxxxxxxxxxx.supabase.co`
4. **Copy anon public key** → `eyJhbGciOiJIUzI1NiIs...`

### 3. Update File .env.local
Ganti isi file `.env.local` dengan:
```env
VITE_SUPABASE_URL=https://PROJECT_URL_ANDA.supabase.co
VITE_SUPABASE_ANON_KEY=ANON_KEY_ANDA
```

### 4. Buat Tabel Database
1. **Klik SQL Editor** di Supabase dashboard
2. **Klik New query**
3. **Copy-paste** script ini:

```sql
-- Tabel untuk menyimpan semua data aplikasi
CREATE TABLE IF NOT EXISTS public.desa_app_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS (Row Level Security)
ALTER TABLE public.desa_app_state ENABLE ROW LEVEL SECURITY;

-- Policy untuk akses publik
CREATE POLICY IF NOT EXISTS "public_read" ON public.desa_app_state 
FOR SELECT USING (true);

CREATE POLICY IF NOT EXISTS "public_write" ON public.desa_app_state 
FOR INSERT WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "public_update" ON public.desa_app_state 
FOR UPDATE USING (true) WITH CHECK (true);

-- Insert row default
INSERT INTO public.desa_app_state (id, data) 
VALUES ('parakan_state_v1', '{}') 
ON CONFLICT (id) DO NOTHING;
```

4. **Klik Run** (atau Ctrl+Enter)

### 5. Verifikasi
1. **Klik Table Editor**  
2. **Pilih tabel** `desa_app_state`
3. **Pastikan ada 1 row** dengan id `parakan_state_v1`

✅ **Setelah selesai, lanjut ke langkah berikutnya!**