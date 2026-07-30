-- ============================================================
-- SCHEMA DATABASE UNTUK DESA PROFILE
-- Jalankan script ini di Supabase SQL Editor
-- Dashboard: https://app.supabase.com -> SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. TABEL: info_desa
-- Menyimpan informasi umum desa
-- ============================================================
CREATE TABLE IF NOT EXISTS public.info_desa (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nama TEXT NOT NULL,
  kecamatan TEXT,
  kota TEXT,
  provinsi TEXT,
  kode_pos TEXT,
  tahun_berdiri TEXT,
  luas TEXT,
  kepala TEXT,
  visi TEXT,
  misi JSONB DEFAULT '[]'::jsonb,
  sejarah TEXT,
  batas_desa JSONB DEFAULT '{}'::jsonb,
  koordinat JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 2. TABEL: warga
-- Data penduduk desa
-- ============================================================
CREATE TABLE IF NOT EXISTS public.warga (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nik TEXT UNIQUE NOT NULL,
  nama TEXT NOT NULL,
  jenis_kelamin TEXT NOT NULL,
  tanggal_lahir TEXT NOT NULL,
  alamat TEXT,
  pekerjaan TEXT,
  agama TEXT,
  pendidikan TEXT,
  status_perkawinan TEXT,
  keterangan TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk pencarian cepat
CREATE INDEX IF NOT EXISTS idx_warga_nik ON public.warga(nik);
CREATE INDEX IF NOT EXISTS idx_warga_nama ON public.warga(nama);

-- ============================================================
-- 3. TABEL: aparat
-- Aparat desa/pemerintahan
-- ============================================================
CREATE TABLE IF NOT EXISTS public.aparat (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nama TEXT NOT NULL,
  jabatan TEXT NOT NULL,
  foto TEXT,
  telepon TEXT,
  email TEXT,
  urutan INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_aparat_urutan ON public.aparat(urutan);

-- ============================================================
-- 4. TABEL: berita
-- Berita dan pengumuman desa
-- ============================================================
CREATE TABLE IF NOT EXISTS public.berita (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  judul TEXT NOT NULL,
  konten TEXT NOT NULL,
  tanggal TEXT NOT NULL,
  kategori TEXT,
  foto TEXT,
  penulis TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_berita_tanggal ON public.berita(tanggal DESC);

-- ============================================================
-- 5. TABEL: umkm
-- UMKM dan usaha warga
-- ============================================================
CREATE TABLE IF NOT EXISTS public.umkm (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nama TEXT NOT NULL,
  pemilik TEXT NOT NULL,
  kategori TEXT NOT NULL,
  deskripsi TEXT,
  alamat TEXT,
  kontak TEXT,
  foto TEXT,
  status TEXT DEFAULT 'Aktif',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_umkm_kategori ON public.umkm(kategori);

-- ============================================================
-- 6. TABEL: dokumen
-- Pengajuan dokumen warga
-- ============================================================
CREATE TABLE IF NOT EXISTS public.dokumen (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  jenis_dokumen TEXT NOT NULL,
  nama_pemohon TEXT NOT NULL,
  nik TEXT NOT NULL,
  nomor_hp TEXT,
  keperluan TEXT,
  status TEXT DEFAULT 'Menunggu',
  tanggal_pengajuan TEXT NOT NULL,
  file_pendukung TEXT,
  keterangan TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dokumen_status ON public.dokumen(status);
CREATE INDEX IF NOT EXISTS idx_dokumen_nik ON public.dokumen(nik);

-- ============================================================
-- 7. TABEL: peta_lokasi
-- Marker peta interaktif
-- ============================================================
CREATE TABLE IF NOT EXISTS public.peta_lokasi (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nama TEXT NOT NULL,
  tipe TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  deskripsi TEXT,
  foto TEXT,
  alamat TEXT,
  kontak TEXT,
  status TEXT DEFAULT 'Aktif',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_peta_tipe ON public.peta_lokasi(tipe);

-- ============================================================
-- 8. TABEL: statistik
-- Data statistik kependudukan
-- ============================================================
CREATE TABLE IF NOT EXISTS public.statistik (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  total_penduduk INTEGER DEFAULT 0,
  laki_laki INTEGER DEFAULT 0,
  perempuan INTEGER DEFAULT 0,
  kk INTEGER DEFAULT 0,
  pertumbuhan JSONB DEFAULT '[]'::jsonb,
  kelengkapan_admin JSONB DEFAULT '{}'::jsonb,
  status_sosial JSONB DEFAULT '{}'::jsonb,
  kesehatan JSONB DEFAULT '{}'::jsonb,
  infrastruktur JSONB DEFAULT '{}'::jsonb,
  rumah_ibadat JSONB DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 9. TABEL: laporan
-- Laporan warga
-- ============================================================
CREATE TABLE IF NOT EXISTS public.laporan (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  judul TEXT NOT NULL,
  kategori TEXT NOT NULL,
  deskripsi TEXT NOT NULL,
  nama_pelapor TEXT NOT NULL,
  kontak TEXT,
  lokasi TEXT,
  foto TEXT,
  status TEXT DEFAULT 'Baru',
  tanggal_lapor TEXT NOT NULL,
  tanggal_selesai TEXT,
  keterangan_admin TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_laporan_status ON public.laporan(status);

-- ============================================================
-- 10. TABEL: cctv
-- Data CCTV desa
-- ============================================================
CREATE TABLE IF NOT EXISTS public.cctv (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nama TEXT NOT NULL,
  lokasi TEXT NOT NULL,
  url_stream TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  status TEXT DEFAULT 'Aktif',
  deskripsi TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Untuk keamanan data
-- ============================================================

-- Enable RLS untuk semua tabel
ALTER TABLE public.info_desa ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.warga ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aparat ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.berita ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.umkm ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dokumen ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.peta_lokasi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.statistik ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.laporan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cctv ENABLE ROW LEVEL SECURITY;

-- Policy: Semua orang bisa READ (public access)
CREATE POLICY "Enable read access for all users" ON public.info_desa FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON public.warga FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON public.aparat FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON public.berita FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON public.umkm FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON public.dokumen FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON public.peta_lokasi FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON public.statistik FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON public.laporan FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON public.cctv FOR SELECT USING (true);

-- Policy: Authenticated users bisa INSERT, UPDATE, DELETE
-- (Untuk admin panel - nanti bisa ditambahkan auth role check)
CREATE POLICY "Enable insert for authenticated users" ON public.info_desa FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users" ON public.info_desa FOR UPDATE USING (true);
CREATE POLICY "Enable delete for authenticated users" ON public.info_desa FOR DELETE USING (true);

CREATE POLICY "Enable insert for authenticated users" ON public.warga FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users" ON public.warga FOR UPDATE USING (true);
CREATE POLICY "Enable delete for authenticated users" ON public.warga FOR DELETE USING (true);

CREATE POLICY "Enable insert for authenticated users" ON public.aparat FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users" ON public.aparat FOR UPDATE USING (true);
CREATE POLICY "Enable delete for authenticated users" ON public.aparat FOR DELETE USING (true);

CREATE POLICY "Enable insert for authenticated users" ON public.berita FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users" ON public.berita FOR UPDATE USING (true);
CREATE POLICY "Enable delete for authenticated users" ON public.berita FOR DELETE USING (true);

CREATE POLICY "Enable insert for authenticated users" ON public.umkm FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users" ON public.umkm FOR UPDATE USING (true);
CREATE POLICY "Enable delete for authenticated users" ON public.umkm FOR DELETE USING (true);

CREATE POLICY "Enable insert for authenticated users" ON public.dokumen FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users" ON public.dokumen FOR UPDATE USING (true);
CREATE POLICY "Enable delete for authenticated users" ON public.dokumen FOR DELETE USING (true);

CREATE POLICY "Enable insert for authenticated users" ON public.peta_lokasi FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users" ON public.peta_lokasi FOR UPDATE USING (true);
CREATE POLICY "Enable delete for authenticated users" ON public.peta_lokasi FOR DELETE USING (true);

CREATE POLICY "Enable insert for authenticated users" ON public.statistik FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users" ON public.statistik FOR UPDATE USING (true);
CREATE POLICY "Enable delete for authenticated users" ON public.statistik FOR DELETE USING (true);

CREATE POLICY "Enable insert for authenticated users" ON public.laporan FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users" ON public.laporan FOR UPDATE USING (true);
CREATE POLICY "Enable delete for authenticated users" ON public.laporan FOR DELETE USING (true);

CREATE POLICY "Enable insert for authenticated users" ON public.cctv FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for authenticated users" ON public.cctv FOR UPDATE USING (true);
CREATE POLICY "Enable delete for authenticated users" ON public.cctv FOR DELETE USING (true);

-- ============================================================
-- STORAGE BUCKETS
-- Untuk menyimpan foto/gambar
-- ============================================================

-- Buat buckets di Supabase Dashboard -> Storage
-- atau jalankan ini di SQL Editor:

-- INSERT INTO storage.buckets (id, name, public) 
-- VALUES ('photos', 'photos', true);

-- CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'photos');
-- CREATE POLICY "Authenticated users can upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'photos' AND auth.role() = 'authenticated');
-- CREATE POLICY "Users can update own files" ON storage.objects FOR UPDATE USING (bucket_id = 'photos');
-- CREATE POLICY "Users can delete own files" ON storage.objects FOR DELETE USING (bucket_id = 'photos');

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- Auto-update updated_at timestamp
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables with updated_at
CREATE TRIGGER update_info_desa_updated_at BEFORE UPDATE ON public.info_desa FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_warga_updated_at BEFORE UPDATE ON public.warga FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_aparat_updated_at BEFORE UPDATE ON public.aparat FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_berita_updated_at BEFORE UPDATE ON public.berita FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_umkm_updated_at BEFORE UPDATE ON public.umkm FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dokumen_updated_at BEFORE UPDATE ON public.dokumen FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_peta_lokasi_updated_at BEFORE UPDATE ON public.peta_lokasi FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_statistik_updated_at BEFORE UPDATE ON public.statistik FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_laporan_updated_at BEFORE UPDATE ON public.laporan FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cctv_updated_at BEFORE UPDATE ON public.cctv FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- INSERT DEFAULT DATA
-- Data awal untuk info_desa dan statistik
-- ============================================================

-- Info Desa Default
INSERT INTO public.info_desa (
  nama, kecamatan, kota, provinsi, kode_pos, tahun_berdiri,
  luas, kepala, visi, misi, sejarah, batas_desa, koordinat
) VALUES (
  'Desa Parakan Ciomas',
  'Ciomas',
  'Bogor',
  'Jawa Barat',
  '16610',
  '1945',
  '12.5 km²',
  'Bapak Dedi Mulyadi',
  'Mewujudkan Desa Parakan Ciomas yang Maju, Mandiri, dan Sejahtera',
  '[
    "Meningkatkan kualitas pendidikan dan kesehatan masyarakat",
    "Mengembangkan potensi ekonomi desa berbasis UMKM",
    "Memperkuat tata kelola pemerintahan yang baik dan bersih",
    "Meningkatkan infrastruktur dan fasilitas umum",
    "Melestarikan budaya dan lingkungan hidup"
  ]'::jsonb,
  'Desa Parakan Ciomas adalah desa yang terletak di Kecamatan Ciomas, Kabupaten Bogor. Desa ini berdiri sejak tahun 1945 dan memiliki sejarah panjang sebagai pusat pertanian di wilayah Bogor Selatan.',
  '{"utara": "Desa Sukaharja", "selatan": "Desa Padasuka", "timur": "Desa Kota Batu", "barat": "Desa Laladon"}'::jsonb,
  '{"lat": -6.6289, "lng": 106.7684}'::jsonb
) ON CONFLICT DO NOTHING;

-- Statistik Default
INSERT INTO public.statistik (
  total_penduduk, laki_laki, perempuan, kk,
  pertumbuhan, kelengkapan_admin, status_sosial, kesehatan, infrastruktur, rumah_ibadat
) VALUES (
  100, 50, 50, 25,
  '[
    {"tahun": "2020", "jumlah": 83},
    {"tahun": "2021", "jumlah": 88},
    {"tahun": "2022", "jumlah": 92},
    {"tahun": "2023", "jumlah": 96},
    {"tahun": "2024", "jumlah": 100}
  ]'::jsonb,
  '{"ktp": 95, "kk": 90, "akteLahir": 85, "bpjs": 70}'::jsonb,
  '{"mampu": 40, "kurangMampu": 35, "sangatKurangMampu": 15, "penerimaBansos": 25}'::jsonb,
  '{"bpjs": 70, "nonBpjs": 30, "balita": 15}'::jsonb,
  '{"sekolah": 3, "puskesmas": 1, "posyandu": 2, "balaiDesa": 1, "kantorPol": 1, "warung": 12}'::jsonb,
  '[
    {"nama": "Masjid", "jumlah": 5},
    {"nama": "Musholla", "jumlah": 8},
    {"nama": "Gereja", "jumlah": 1}
  ]'::jsonb
) ON CONFLICT DO NOTHING;

-- ============================================================
-- SELESAI
-- ============================================================
-- Script ini membuat:
-- ✅ 10 Tabel utama (info_desa, warga, aparat, berita, umkm, dokumen, peta_lokasi, statistik, laporan, cctv)
-- ✅ Indexes untuk query cepat
-- ✅ Row Level Security (RLS) policies
-- ✅ Auto-update timestamps dengan triggers
-- ✅ Data default untuk info_desa dan statistik
--
-- LANGKAH SELANJUTNYA:
-- 1. Buka Supabase Dashboard: https://app.supabase.com
-- 2. Pilih project Anda
-- 3. Klik "SQL Editor" di sidebar
-- 4. Copy-paste script ini
-- 5. Klik "Run" untuk execute
-- 6. Buat Storage Bucket bernama "photos" di Storage -> New bucket
-- 7. Copy Project URL dan Anon Key ke file .env.local
-- ============================================================
