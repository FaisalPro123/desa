# ⚡ Supabase Quick Start - 5 Menit Setup

## 🎯 Goal
Membuat data website **tersimpan permanent** di cloud Supabase, tidak hilang saat deploy, dan sama di semua device.

---

## ⏱️ **5 Menit Setup**

### **1️⃣ Buat Akun Supabase** (1 menit)
1. Buka: https://supabase.com
2. Klik: "Start your project" → Sign up (pakai GitHub lebih cepat)
3. Gratis!

### **2️⃣ Buat Project** (2 menit)
1. Klik: "New Project"
2. Isi:
   - **Name**: `desa-profile`
   - **Password**: Buat password (SIMPAN!)
   - **Region**: `Southeast Asia (Singapore)`
3. Klik: "Create" → Tunggu 2-3 menit

### **3️⃣ Setup Database** (1 menit)
1. Klik: **SQL Editor** (sidebar)
2. Klik: "+ New query"
3. Copy-paste isi file `supabase-schema.sql`
4. Klik: **Run** (Ctrl+Enter)
5. ✅ Lihat pesan sukses

### **4️⃣ Buat Storage Bucket** (30 detik)
1. Klik: **Storage** (sidebar)
2. Klik: "New bucket"
3. Name: `photos`
4. ✅ **Centang** "Public bucket"
5. Klik: "Create"

### **5️⃣ Copy Credentials** (30 detik)
1. Klik: **Settings** → **API**
2. Copy **Project URL** dan **anon public key**
3. Buat file `.env.local` di root project:

```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxx...
```

4. **Restart dev server**:
```bash
npm run dev
```

---

## ✅ **Selesai!**

Buka aplikasi: http://localhost:5175

Data sekarang akan:
- ✅ Load dari Supabase (bukan localStorage)
- ✅ Tersimpan permanent
- ✅ Sama di semua device
- ✅ Tidak hilang saat deploy

---

## 🔄 **Migrate Data Lama (Opsional)**

Jika sudah ada data di localStorage:

1. **Buka Console** browser (F12)
2. **Jalankan**:
```javascript
const { migrateToSupabase } = await import('/src/utils/migrateToSupabase.js');
await migrateToSupabase();
```
3. **Tunggu** sampai selesai
4. **Refresh** halaman

---

## 🚀 **Deploy**

Set environment variables di hosting:
```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

Build & deploy:
```bash
npm run build
# Upload dist/ folder
```

Done! Data akan sama di production dan development! 🎉

---

## 📚 **Dokumentasi Lengkap**

- **Panduan Detail**: `PANDUAN_SUPABASE.md`
- **Cara Migrasi**: `CARA_MIGRASI_SUPABASE.md`
- **Integrasi Info**: `SUPABASE_INTEGRATION.md`

---

## 🆘 **Troubleshooting**

### ❌ "Invalid API key"
→ Cek `.env.local`, pastikan ada prefix `VITE_`
→ Restart dev server

### ❌ "Table does not exist"
→ Jalankan `supabase-schema.sql` di SQL Editor

### ❌ Data tidak muncul
→ Refresh halaman
→ Cek Console browser (F12)
→ Verifikasi data ada di Supabase Dashboard

---

**That's it! Enjoy your cloud-backed village profile website! 🎊**
