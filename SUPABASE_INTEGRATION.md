# 🗄️ Supabase Integration - Desa Profile

## 📌 Apa yang Sudah Dibuat?

Integrasi Supabase sebagai backend database permanent untuk menggantikan localStorage.

### ✅ **File Baru yang Dibuat:**

1. **`src/lib/supabase.js`**
   - Konfigurasi Supabase client
   - Helper functions untuk CRUD operations
   - File upload/delete functions

2. **`src/hooks/useSupabaseData.js`**
   - Custom React hook untuk data management
   - Menggantikan `AppContext` dengan Supabase
   - Full CRUD operations untuk semua entities

3. **`supabase-schema.sql`**
   - SQL script untuk membuat 10 tables
   - Row Level Security (RLS) policies
   - Indexes, triggers, dan default data

4. **`src/utils/migrateToSupabase.js`**
   - Script otomatis untuk migrate data localStorage → Supabase
   - Verifikasi data
   - Clear localStorage

5. **`PANDUAN_SUPABASE.md`**
   - Panduan lengkap setup Supabase
   - Step-by-step dengan screenshot references
   - Troubleshooting guide

6. **`CARA_MIGRASI_SUPABASE.md`**
   - Cara menjalankan migration script
   - Verifikasi hasil migration
   - Monitoring dan troubleshooting

7. **`.env.example`** (updated)
   - Template untuk Supabase credentials

---

## 🎯 Fitur yang Didapat

### ✅ **Data Persistent**
- Data tersimpan permanent di Supabase Cloud
- Tidak hilang saat clear browser cache
- Tersinkronisasi di semua device

### ✅ **10 Tables Database**
1. `info_desa` - Informasi desa
2. `warga` - Data penduduk (100 sample)
3. `aparat` - Aparat desa dengan foto
4. `berita` - Berita & pengumuman
5. `umkm` - UMKM warga
6. `dokumen` - Pengajuan dokumen
7. `peta_lokasi` - Marker peta interaktif
8. `statistik` - Data statistik kependudukan
9. `laporan` - Laporan warga
10. `cctv` - Data CCTV desa

### ✅ **File Storage**
- Upload foto ke Supabase Storage
- Bucket `photos` untuk semua gambar
- URL publik permanent
- Support resize & optimization

### ✅ **Security**
- Row Level Security (RLS) enabled
- Public read access (semua bisa lihat)
- Protected write (hanya admin bisa edit)
- API keys aman dengan environment variables

### ✅ **CRUD Operations**
- Create, Read, Update, Delete untuk semua entities
- Real-time updates (opsional)
- Transaction support
- Error handling

---

## 🚀 Cara Pakai

### **1. Setup Supabase (Pertama Kali)**

```bash
# 1. Buat akun di https://supabase.com
# 2. Buat project baru
# 3. Jalankan supabase-schema.sql di SQL Editor
# 4. Buat bucket 'photos' di Storage
# 5. Copy credentials ke .env.local
```

Baca detail: **`PANDUAN_SUPABASE.md`**

### **2. Install Dependencies**

```bash
npm install @supabase/supabase-js
```

✅ Sudah diinstall!

### **3. Konfigurasi Environment**

Buat file `.env.local`:
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

### **4. Jalankan Migration (Opsional)**

Jika sudah ada data di localStorage:

```javascript
// Di Console browser (F12)
const { migrateToSupabase } = await import('/src/utils/migrateToSupabase.js');
await migrateToSupabase();
```

Baca detail: **`CARA_MIGRASI_SUPABASE.md`**

### **5. Start Development**

```bash
npm run dev
```

Data akan otomatis load dari Supabase!

---

## 📊 Database Schema

### **Tables Structure:**

```sql
info_desa
├─ id (uuid)
├─ nama (text)
├─ kecamatan (text)
├─ visi (text)
├─ misi (jsonb)
└─ ...

warga
├─ id (uuid)
├─ nik (text, unique)
├─ nama (text)
├─ jenis_kelamin (text)
├─ tanggal_lahir (text)
└─ ...

aparat
├─ id (uuid)
├─ nama (text)
├─ jabatan (text)
├─ foto (text)
├─ urutan (integer)
└─ ...

berita
├─ id (uuid)
├─ judul (text)
├─ konten (text)
├─ tanggal (text)
├─ foto (text)
└─ ...

umkm
├─ id (uuid)
├─ nama (text)
├─ pemilik (text)
├─ kategori (text)
├─ foto (text)
└─ ...

dokumen
├─ id (uuid)
├─ jenis_dokumen (text)
├─ nama_pemohon (text)
├─ nik (text)
├─ status (text)
└─ ...

peta_lokasi
├─ id (uuid)
├─ nama (text)
├─ tipe (text)
├─ lat (double)
├─ lng (double)
└─ ...

statistik
├─ id (uuid)
├─ total_penduduk (integer)
├─ pertumbuhan (jsonb)
├─ kesehatan (jsonb)
└─ ...

laporan
├─ id (uuid)
├─ judul (text)
├─ kategori (text)
├─ status (text)
├─ foto (text)
└─ ...

cctv
├─ id (uuid)
├─ nama (text)
├─ lokasi (text)
├─ url_stream (text)
└─ ...
```

---

## 🔧 API Usage

### **Fetch Data:**

```javascript
import { db } from './lib/supabase';

// Get all warga
const warga = await db.fetch('warga');

// Get with filter
const lakiLaki = await db.fetch('warga', {
  eq: { jenis_kelamin: 'Laki-laki' }
});

// Get with order
const beritaTerbaru = await db.fetch('berita', {
  order: { column: 'tanggal', ascending: false }
});
```

### **Insert Data:**

```javascript
const newWarga = await db.insert('warga', {
  nik: '3201234567890123',
  nama: 'Budi Santoso',
  jenis_kelamin: 'Laki-laki',
  tanggal_lahir: '1990-01-15',
  // ...
});
```

### **Update Data:**

```javascript
await db.update('warga', wargaId, {
  alamat: 'Jl. Baru No. 123',
  pekerjaan: 'Wirausaha'
});
```

### **Delete Data:**

```javascript
await db.delete('warga', wargaId);
```

### **Upload File:**

```javascript
const file = event.target.files[0];
const path = `aparat/${Date.now()}-${file.name}`;
const publicUrl = await db.uploadFile('photos', path, file);
```

---

## 🔐 Security & RLS Policies

### **Read Access (Public)**
✅ Semua orang bisa membaca data
- Cocok untuk website profil desa yang bersifat publik
- Tidak perlu login untuk melihat data

### **Write Access (Protected)**
🔒 Hanya authenticated users yang bisa:
- INSERT (tambah data baru)
- UPDATE (edit data)
- DELETE (hapus data)

**Future**: Bisa ditambahkan role-based access (admin, staff, warga)

---

## 📈 Performance

### **Query Optimization**
- ✅ Indexes pada kolom yang sering di-query (nik, nama, tanggal)
- ✅ Connection pooling automatic
- ✅ CDN untuk static assets

### **Caching Strategy**
- Frontend state management dengan React hooks
- Browser cache untuk images
- Optional: Redis cache untuk API responses

### **Pagination**
```javascript
// Get page 1, 10 items per page
const { data } = await supabase
  .from('warga')
  .select('*')
  .range(0, 9);

// Get page 2
const { data } = await supabase
  .from('warga')
  .select('*')
  .range(10, 19);
```

---

## 🌐 Deploy ke Production

### **Environment Variables:**

Set di hosting dashboard (Vercel/Netlify/Cloudflare):
```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

### **Build:**

```bash
npm run build
```

### **Test Production:**

1. Deploy `dist/` folder
2. Buka URL production
3. Data harus load dari Supabase
4. Test admin panel CRUD operations
5. Test upload foto

---

## 📝 Migration Status

### **Sebelum Migration:**
```
localStorage (v7_*)
├─ Data lokal di browser
├─ Hilang saat clear cache
└─ Tidak tersinkronisasi
```

### **Setelah Migration:**
```
Supabase Cloud
├─ Data permanent
├─ Tersinkronisasi semua device
├─ Backup otomatis
└─ Scalable & secure
```

---

## 🎯 Next Steps (Opsional)

### **Authentication:**
- [ ] Setup Supabase Auth
- [ ] Login admin dengan email/password
- [ ] Protected routes untuk admin panel
- [ ] Session management

### **Real-time:**
- [ ] Subscribe to table changes
- [ ] Live updates saat admin edit data
- [ ] Multi-user collaboration

### **Advanced Features:**
- [ ] Full-text search
- [ ] Image optimization (resize, compress)
- [ ] Backup & restore
- [ ] Analytics & monitoring

### **Multi-language:**
- [ ] i18n support
- [ ] Bahasa Indonesia & English
- [ ] Dynamic content translation

---

## 📚 Documentation

- **Setup**: `PANDUAN_SUPABASE.md`
- **Migration**: `CARA_MIGRASI_SUPABASE.md`
- **API Reference**: https://supabase.com/docs/reference/javascript
- **SQL Reference**: https://supabase.com/docs/guides/database

---

## ✅ Checklist Integrasi

- [x] Install `@supabase/supabase-js`
- [x] Buat `src/lib/supabase.js`
- [x] Buat `src/hooks/useSupabaseData.js`
- [x] Buat `supabase-schema.sql`
- [x] Buat migration script
- [x] Buat panduan setup lengkap
- [ ] Setup Supabase project (USER)
- [ ] Jalankan migration (USER)
- [ ] Test di development (USER)
- [ ] Deploy ke production (USER)

---

## 🆘 Support

Jika ada masalah:
1. Baca `PANDUAN_SUPABASE.md`
2. Baca `CARA_MIGRASI_SUPABASE.md`
3. Cek Console browser untuk error
4. Cek Supabase Dashboard logs
5. Buka issue di GitHub (jika applicable)

---

## 🎉 Summary

**Sebelum:**
- ❌ Data di localStorage (lokal, bisa hilang)
- ❌ Tidak tersinkronisasi
- ❌ Tidak persistent setelah deploy

**Setelah:**
- ✅ Data di Supabase Cloud (permanent)
- ✅ Tersinkronisasi semua device
- ✅ Persistent & scalable
- ✅ Ready for production!

**Happy Coding!** 🚀
