# 📘 Panduan Setup Supabase untuk Desa Profile

## 🎯 Tujuan
Mengintegrasikan Supabase sebagai database backend agar:
- ✅ Data tersimpan permanen di cloud (tidak hilang)
- ✅ Data sama di semua perangkat (tersinkronisasi)
- ✅ Bisa diakses dari mana saja melalui link
- ✅ Support upload foto/gambar
- ✅ Real-time updates (opsional)

---

## 📋 Langkah 1: Buat Akun Supabase

1. **Kunjungi**: https://supabase.com
2. **Klik**: "Start your project"
3. **Sign up** menggunakan GitHub atau Email
4. **Gratis**: Tier gratis sudah cukup untuk project ini

---

## 📋 Langkah 2: Buat Project Baru

1. **Klik**: "New Project"
2. **Isi**:
   - **Name**: `desa-profile` (atau nama lain)
   - **Database Password**: Buat password kuat (SIMPAN password ini!)
   - **Region**: Pilih `Southeast Asia (Singapore)` (terdekat dengan Indonesia)
   - **Pricing Plan**: Free
3. **Klik**: "Create new project"
4. **Tunggu**: 2-3 menit sampai project selesai dibuat

---

## 📋 Langkah 3: Dapatkan API Credentials

1. **Klik**: Settings (ikon gear di sidebar)
2. **Klik**: API
3. **Copy** 2 nilai ini:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbGc...` (key panjang)

4. **Buat file `.env.local`** di root project:

```bash
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxx...
```

⚠️ **PENTING**: Jangan commit file `.env.local` ke Git! (sudah ada di `.gitignore`)

---

## 📋 Langkah 4: Buat Database Tables

1. **Klik**: SQL Editor (ikon database di sidebar)
2. **Klik**: "+ New query"
3. **Copy** isi file `supabase-schema.sql`
4. **Paste** di SQL Editor
5. **Klik**: "Run" (atau tekan Ctrl+Enter)
6. **Verifikasi**: Pastikan muncul pesan sukses

**Tables yang dibuat**:
- ✅ `info_desa` - Data desa
- ✅ `warga` - Data penduduk (100 sample)
- ✅ `aparat` - Aparat desa
- ✅ `berita` - Berita & pengumuman
- ✅ `umkm` - UMKM warga
- ✅ `dokumen` - Pengajuan dokumen
- ✅ `peta_lokasi` - Marker peta interaktif
- ✅ `statistik` - Data statistik
- ✅ `laporan` - Laporan warga
- ✅ `cctv` - Data CCTV

---

## 📋 Langkah 5: Setup Storage untuk Foto

1. **Klik**: Storage (ikon folder di sidebar)
2. **Klik**: "New bucket"
3. **Isi**:
   - **Name**: `photos`
   - **Public bucket**: ✅ **CENTANG** (agar foto bisa diakses publik)
4. **Klik**: "Create bucket"

**Bucket ini untuk menyimpan**:
- Foto aparat (3:4 portrait)
- Foto berita (16:9 landscape)
- Foto UMKM (4:3 landscape)
- Foto dokumen (1:1 square)
- Foto laporan warga

---

## 📋 Langkah 6: Verifikasi Setup

### ✅ Cek Tables
1. **Klik**: Table Editor
2. **Lihat**: Apakah 10 tables sudah muncul?
3. **Klik**: `info_desa` → Seharusnya ada 1 row data default

### ✅ Cek Storage
1. **Klik**: Storage
2. **Lihat**: Bucket `photos` sudah ada?

### ✅ Test Connection
1. **Buka**: Terminal di project
2. **Jalankan**:
```bash
npm run dev
```
3. **Buka**: http://localhost:5175
4. **Cek**: Console browser, tidak ada error Supabase

---

## 📋 Langkah 7: Migrate Data dari localStorage

**Opsi A: Manual (Admin Panel)**
1. Login ke Admin Panel: http://localhost:5175/admin/login
2. Masuk ke setiap menu admin
3. Input data satu per satu

**Opsi B: Otomatis (Migrate Script)**
Jalankan migration script yang akan saya buat untuk copy data dari localStorage ke Supabase.

---

## 🚀 Fitur Supabase yang Digunakan

### 1. **Database (PostgreSQL)**
- Real-time database dengan SQL standard
- Auto-indexing untuk query cepat
- Relational data dengan foreign keys

### 2. **Storage**
- Upload foto langsung ke cloud
- URL publik otomatis
- Optimasi image (resize, compress)

### 3. **Row Level Security (RLS)**
- Semua data bisa dibaca publik (public READ)
- Hanya admin yang bisa menulis (INSERT/UPDATE/DELETE)
- Security built-in, tidak perlu backend

### 4. **Auto-generated API**
- RESTful API otomatis untuk semua tables
- GraphQL support
- Real-time subscriptions

### 5. **Authentication (Optional)**
- Login admin dengan email/password
- Social login (Google, Facebook, dll)
- JWT tokens

---

## 📊 Contoh Data Flow

### **Sebelum (localStorage)**
```
Browser localStorage → Hilang saat clear cache
Data lokal → Tidak tersinkronisasi
```

### **Sesudah (Supabase)**
```
Admin input data → Supabase Cloud Database → Tersinkronisasi ke semua device
Foto di-upload → Supabase Storage → URL publik permanent
```

---

## 🔒 Keamanan

### **Public Read Access**
- Semua data bisa dibaca tanpa autentikasi
- Cocok untuk website profil desa yang bersifat publik

### **Protected Write Access**
- INSERT/UPDATE/DELETE butuh autentikasi
- Admin panel akan menggunakan session tokens
- RLS policies sudah diatur di database

### **API Keys**
- `anon key` = Public, boleh di-expose
- `service_role key` = **RAHASIA**, jangan di-expose!
- Kita hanya pakai `anon key` di frontend

---

## 📱 Deployment

Setelah setup Supabase, data akan:
- ✅ Tersimpan permanent di cloud
- ✅ Tidak hilang saat deploy
- ✅ Sama di semua device
- ✅ Bisa diakses real-time

**Deploy ke**:
- Vercel: Otomatis support environment variables
- Netlify: Set env vars di dashboard
- Cloudflare Pages: Set env vars di settings

---

## 🆘 Troubleshooting

### ❌ Error: "Invalid API key"
**Solusi**: Cek file `.env.local`, pastikan:
- Variable name: `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`
- Ada prefix `VITE_` (wajib untuk Vite)
- Restart dev server setelah edit `.env.local`

### ❌ Error: "table does not exist"
**Solusi**: Jalankan ulang `supabase-schema.sql` di SQL Editor

### ❌ Error: "Insert failed"
**Solusi**: Cek RLS policies di Table Editor → Policies

### ❌ Foto tidak bisa di-upload
**Solusi**: 
- Pastikan bucket `photos` sudah dibuat
- Set bucket menjadi **Public**
- Cek Storage policies

### ❌ Data tidak muncul
**Solusi**:
- Buka Console browser (F12)
- Lihat Network tab
- Cek error response dari Supabase

---

## 📚 Resources

- **Docs**: https://supabase.com/docs
- **Dashboard**: https://app.supabase.com
- **Community**: https://github.com/supabase/supabase/discussions
- **Status**: https://status.supabase.com

---

## ✅ Checklist Setup

- [ ] Buat akun Supabase
- [ ] Buat project baru
- [ ] Copy API credentials ke `.env.local`
- [ ] Jalankan `supabase-schema.sql`
- [ ] Buat bucket `photos`
- [ ] Verifikasi 10 tables sudah ada
- [ ] Test connection dari aplikasi
- [ ] Migrate data dari localStorage (opsional)
- [ ] Deploy dengan environment variables

---

## 🎉 Selesai!

Setelah setup selesai, aplikasi Anda akan:
- 📦 Menyimpan data permanent di cloud
- 🌐 Tersinkronisasi di semua device
- 🚀 Siap di-deploy dengan data persistent
- 📸 Support upload foto ke cloud storage

**Happy Coding!** 🎊
