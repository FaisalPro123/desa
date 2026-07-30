# 🔧 UPDATE SUPABASE CREDENTIALS

## ❌ Project Lama (TIDAK ADA LAGI)
```
URL: https://nlwpwrjiillkkujndyauu.supabase.co
Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5sd3B3cmppaWxsa2t1am5keWF1dSIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzM4MTcwMzQ0LCJleHAiOjIwNTM3NDYzNDR9.rsQK6u9UTKfZsm_rzejc8q6r2mZOz_OplYEt3UugHi4
```

## ✅ Project Baru (GANTI DENGAN CREDENTIALS ANDA)
```env
VITE_SUPABASE_URL=https://XXXXXXXXXXXXXXXX.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.XXXXXXXXXXXXXXXXXXXXXXXX
```

## 📋 LANGKAH UPDATE:

### 1. Update .env.local
Edit file `.env.local` dan ganti:
```env
VITE_SUPABASE_URL=https://PROJECT_URL_BARU_ANDA.supabase.co
VITE_SUPABASE_ANON_KEY=ANON_KEY_BARU_ANDA
```

### 2. Update .env.example  
Edit file `.env.example` dan ganti:
```env
VITE_SUPABASE_URL=https://PROJECT_URL_BARU_ANDA.supabase.co
VITE_SUPABASE_ANON_KEY=PASTE_ANON_KEY_ANDA_DI_SINI
```

### 3. Update Vercel Environment Variables
- Masuk ke Vercel Dashboard
- Pilih project desa-profile
- Settings → Environment Variables
- Update kedua variables dengan credentials baru

### 4. Buat Tabel di Supabase Baru
Buka SQL Editor di project baru, jalankan:
```sql
CREATE TABLE IF NOT EXISTS public.desa_app_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.desa_app_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "public_read" ON public.desa_app_state FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "public_write" ON public.desa_app_state FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "public_update" ON public.desa_app_state FOR UPDATE USING (true) WITH CHECK (true);

INSERT INTO public.desa_app_state (id, data) 
VALUES ('parakan_state_v1', '{}') 
ON CONFLICT (id) DO NOTHING;
```

### 5. Test Koneksi
Setelah update, restart dev server dan test di localhost:5174

## 🎯 HASIL AKHIR:
✅ Project Supabase baru yang aktif  
✅ Tidak ada error ERR_NAME_NOT_RESOLVED  
✅ Data sync localhost ↔ Vercel  
✅ Console bersih tanpa error koneksi