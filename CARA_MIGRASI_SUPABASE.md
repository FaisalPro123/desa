# 🔄 Cara Migrasi Data ke Supabase

## 📌 Ringkasan

File ini menjelaskan cara memindahkan data dari localStorage ke Supabase secara otomatis.

---

## ✅ Langkah 1: Setup Supabase (Wajib!)

Sebelum migrasi, pastikan Anda sudah:
1. ✅ Membuat akun Supabase
2. ✅ Membuat project baru
3. ✅ Menjalankan `supabase-schema.sql` di SQL Editor
4. ✅ Membuat bucket `photos` di Storage
5. ✅ Mengisi file `.env.local` dengan credentials Supabase

**Jika belum, baca**: `PANDUAN_SUPABASE.md`

---

## ✅ Langkah 2: Jalankan Migration Script

### **Opsi A: Migrasi Otomatis (Mudah)**

1. **Buka aplikasi** di browser:
   ```
   http://localhost:5175
   ```

2. **Buka Console** (tekan `F12` → tab Console)

3. **Jalankan command berikut**:
   ```javascript
   // Import migration function
   const { migrateToSupabase, verifyMigration, clearLocalStorage } = await import('/src/utils/migrateToSupabase.js');
   
   // 1. Jalankan migrasi
   await migrateToSupabase();
   
   // 2. Verifikasi hasilnya
   await verifyMigration();
   
   // 3. Hapus localStorage (opsional, setelah yakin data sudah pindah)
   clearLocalStorage();
   ```

4. **Tunggu** sampai muncul pesan:
   ```
   🎉 MIGRATION COMPLETED SUCCESSFULLY!
   ```

5. **Refresh halaman** dan data akan otomatis load dari Supabase

---

### **Opsi B: Migrasi Manual (Per Tabel)**

Jika Anda ingin kontrol lebih, migrasi per tabel:

```javascript
import { supabase } from '/src/lib/supabase.js';

// 1. Ambil data dari localStorage
const warga = JSON.parse(localStorage.getItem('v7_warga') || '[]');

// 2. Insert ke Supabase
const wargaData = warga.map(({ id, ...rest }) => rest);
const { data, error } = await supabase
  .from('warga')
  .insert(wargaData)
  .select();

console.log('Migrated:', data.length, 'records');
```

Ulangi untuk tabel lain: `aparat`, `berita`, `umkm`, dll.

---

## ✅ Langkah 3: Verifikasi Data

### **Cek di Supabase Dashboard:**

1. Buka: https://app.supabase.com
2. Pilih project Anda
3. Klik: **Table Editor**
4. Cek setiap tabel:
   - `warga` → Apakah ada 100 records?
   - `aparat` → Apakah data aparatur ada?
   - `berita` → Apakah berita ada?
   - dll.

### **Cek di Aplikasi:**

1. Refresh halaman aplikasi
2. Buka halaman:
   - `/` (Home) → Aparat harus muncul
   - `/anggota` → Aparat harus muncul
   - `/berita` → Berita harus muncul
   - `/umkm` → UMKM harus muncul
   - `/profil` → Statistik harus muncul
3. Buka Admin Panel:
   - Login: `admin@desa.id` / `admin123`
   - Cek data di setiap menu admin

---

## ✅ Langkah 4: Hapus localStorage (Opsional)

**PENTING**: Hanya hapus setelah yakin data sudah pindah!

```javascript
// Di Console browser
clearLocalStorage();
```

Atau manual:
1. Buka: DevTools → Application → Local Storage
2. Delete semua key dengan prefix `v7_`

---

## 🔄 Cara Kerja Migration

### **Before (localStorage)**
```
localStorage → Data lokal di browser
├─ v7_warga
├─ v7_aparat
├─ v7_berita
└─ v7_umkm
```

### **After (Supabase)**
```
Supabase Cloud Database
├─ warga (table)
├─ aparat (table)
├─ berita (table)
└─ umkm (table)
```

---

## ⚠️ Troubleshooting

### ❌ Error: "Cannot connect to Supabase"
**Solusi**:
- Cek file `.env.local` sudah diisi dengan benar
- Pastikan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` ada
- Restart dev server: `npm run dev`

### ❌ Error: "Table does not exist"
**Solusi**:
- Jalankan `supabase-schema.sql` di Supabase SQL Editor
- Cek di Table Editor apakah 10 tables sudah ada

### ❌ Error: "Duplicate key error"
**Solusi**:
- Data sudah ada di Supabase
- Hapus data di Supabase dulu, lalu migrate ulang
- Atau skip migration jika data sudah benar

### ❌ Data tidak muncul di aplikasi
**Solusi**:
- Refresh halaman (Ctrl+R)
- Clear cache browser
- Cek Console browser untuk error
- Verifikasi data ada di Supabase Dashboard

---

## 📊 Monitoring

### **Cek Log Migration:**
```javascript
// Di Console browser
await migrateToSupabase();
```

Output:
```
🚀 Starting migration...
📦 Loading data from localStorage...
✅ LocalStorage data loaded:
  - Warga: 100 records
  - Aparat: 8 records
  - Berita: 5 records
  ...
📝 Migrating 100 Warga records...
✅ 100 Warga records migrated
...
🎉 MIGRATION COMPLETED SUCCESSFULLY!
```

### **Cek Data Count:**
```javascript
await verifyMigration();
```

Output:
```
🔍 Verifying data in Supabase...
✅ info_desa: 1 records
✅ warga: 100 records
✅ aparat: 8 records
✅ berita: 5 records
✅ umkm: 3 records
...
```

---

## 🎯 Setelah Migration Berhasil

### ✅ Data akan:
- Tersimpan permanent di Supabase (tidak hilang)
- Tersinkronisasi di semua device
- Bisa diakses dari mana saja
- Tetap ada setelah deploy

### ✅ Aplikasi akan:
- Load data dari Supabase (bukan localStorage)
- CRUD operations langsung ke Supabase
- Upload foto ke Supabase Storage
- Real-time sync antar device (opsional)

### ✅ Admin Panel akan:
- Menyimpan perubahan ke Supabase
- Data persistent setelah logout/refresh
- Multi-device support

---

## 🚀 Deploy ke Production

Setelah migration berhasil, deploy aplikasi:

### **1. Vercel / Netlify / Cloudflare Pages**

Set environment variables di dashboard:
```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

### **2. Deploy**
```bash
npm run build
# Upload dist/ folder atau connect Git repo
```

### **3. Test**
- Buka URL production
- Data harus muncul otomatis (load dari Supabase)
- Test CRUD di admin panel

---

## ✅ Checklist

- [ ] Setup Supabase selesai
- [ ] Jalankan `supabase-schema.sql`
- [ ] File `.env.local` sudah diisi
- [ ] Migration script berhasil
- [ ] Verifikasi data di Supabase
- [ ] Test di aplikasi lokal
- [ ] Hapus localStorage (opsional)
- [ ] Deploy ke production
- [ ] Test di production

---

## 🆘 Butuh Bantuan?

- **Docs**: Baca `PANDUAN_SUPABASE.md`
- **Supabase Docs**: https://supabase.com/docs
- **Community**: https://github.com/supabase/supabase/discussions

---

**Selamat! Data Anda sekarang tersimpan permanent di cloud! 🎉**
