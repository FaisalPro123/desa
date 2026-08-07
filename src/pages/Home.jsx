import {
  ArrowRight, Users, Building2, Newspaper, MapPin, ChevronDown,
  Award, BookOpen, Target, Store, Camera, MessageSquare,
  Wifi, WifiOff, MonitorOff,
  Send, CheckCircle, AlertCircle, ChevronRight, Sprout,
  ShieldCheck, Droplets, RefreshCw, Sun, ShoppingBag, Leaf, Clock,
  PhoneCall, CheckCircle2
} from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import InteractiveMap from '../components/InteractiveMap';
import ScrollGallery from '../components/ScrollGallery';
import Statistik from './Statistik';
import heroDesa from '../assets/hero-desa.png';

/* ─── Smooth scroll helper ─── */
function scrollTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 72, behavior: 'smooth' });
}

/* ─── Berita Modal ─── */
function BeritaModal({ item, onClose }) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Tutup">
          <span style={{ color: '#ffffff', fontSize: '20px', fontWeight: 'bold', lineHeight: '1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>&#10005;</span>
        </button>
        {item.gambar && (
          <div className="modal-img">
            <img
              src={item.gambar}
              alt={`Foto Berita: ${item.judul}`}
              onError={(e) => {
                e.target.style.display = 'none';
                const wrap = e.target.parentElement;
                if (wrap) wrap.style.display = 'none';
              }}
            />
          </div>
        )}
        <div className="modal-content">
          <div className="modal-meta">
            <span className="berita-date-badge">{item.tanggal}</span>
            {item.kategori && <span className="berita-kat-badge">{item.kategori}</span>}
          </div>
          <h2 className="modal-title">{item.judul}</h2>
          <p className="modal-body">{item.isi}</p>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ─── */
const Home = () => {
  const {
    statistik, umkm, berita, infoDesa, aparat, cctv,
    sertifikasiOrganik, galeriOrganik, katalogPanen, metodeTanamSehat
  } = useApp();

  const [activeBerita, setActiveBerita] = useState(null);
  const [pengForm, setPengForm] = useState({ nama: '', telp: '', jenis: 'Pengaduan', isi: '' });
  const [pengSent, setPengSent] = useState(false);
  const [pengError, setPengError] = useState('');
  const { addLaporan } = useApp();
  const statsRef = useRef(null);
  const [animated, setAnimated] = useState({ pop: 0, kk: 0, umkmCount: 0, news: 0 });
  const hasAnimated = useRef(false);

  const JENIS_LAPORAN = ['Pengaduan', 'Aspirasi', 'Pertanyaan', 'Laporan Kerusakan', 'Saran'];

  // Safe fallback arrays if context has not finished loading
  const certData = sertifikasiOrganik || {
    noSertifikat: '048/SNI-ORGANIK/LSO-INOFICE/2025',
    standar: 'SNI 6729:2016 Sistem Pertanian Organik',
    penerbit: 'INOFICE (Indonesian Organic Inspection)',
    masaBerlaku: '2025 - 2028',
    status: 'Terverifikasi 100% Organik',
    luasLahan: '142 Hektar Lahan Terverifikasi',
    bebasKimia: '100% Bebas Pestisida Sintetis',
  };

  const galeriList = galeriOrganik && galeriOrganik.length > 0 ? galeriOrganik : [
    {
      id: 1,
      judul: 'Padi Pandanwangi Organik Ciomas',
      kategori: 'Pangan Utama',
      deskripsi: 'Beras pandanwangi aromatik alami tanpa pestisida kimia yang ditanam di persawahan pegunungan Ciomas.',
      gambar: 'https://images.unsplash.com/photo-1586201375761-83865001e8ac?auto=format&fit=crop&w=800&q=80',
      lokasi: 'Kelompok Tani Tunas Harapan, RW 01',
    },
    {
      id: 2,
      judul: 'Sayuran Hijau Segar & Bebas Kimia',
      kategori: 'Hortikultura',
      deskripsi: 'Pilihan bayam, kangkung, pakcoy, dan bayam merah yang dipanen langsung dari kebun organik warga.',
      gambar: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
      lokasi: 'Kebun Organik RW 02',
    },
    {
      id: 3,
      judul: 'Alpukat Aligator Organik Unggulan',
      kategori: 'Buah-Buahan',
      deskripsi: 'Alpukat berdaging tebal, gurih manis tanpa residu kimia, dipelihara dengan pupuk kandang matang.',
      gambar: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=800&q=80',
      lokasi: 'Perkebunan Buah Desa, RW 03',
    },
    {
      id: 4,
      judul: 'Pupuk Kompos & Mol Hayati Lokal',
      kategori: 'Bahan Organik',
      deskripsi: 'Inovasi pupuk hayati buatan warga memanfaatkan jerami sawah dan mikroorganisme lokal (MOL).',
      gambar: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80',
      lokasi: 'Rumah Kompos Mandiri Desa',
    },
  ];

  const katalogList = katalogPanen && katalogPanen.length > 0 ? katalogPanen : [
    {
      id: 1,
      nama: 'Beras Organik Pandanwangi (5 Kg)',
      petani: 'Kelompok Tani Sri Rejeki (Pak Suwandi)',
      kategori: 'Beras Organik',
      harga: 'Rp 85.000',
      satuan: 'Pacak 5 Kg',
      statusPanen: 'Panen Siap Kirim',
      kontakWA: '6281234567890',
      gambar: 'https://images.unsplash.com/photo-1586201375761-83865001e8ac?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 2,
      nama: 'Beras Merah Organik Ciomas (5 Kg)',
      petani: 'Kelompok Tani Tunas Harapan (Pak Suryanto)',
      kategori: 'Beras Organik',
      harga: 'Rp 90.000',
      satuan: 'Pacak 5 Kg',
      statusPanen: 'Ready Stock',
      kontakWA: '6281298765432',
      gambar: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 3,
      nama: 'Paket Sayur Hidroponik & Organik Fresh',
      petani: 'Ibu Heni & KWT Subur Asri',
      kategori: 'Sayuran Segar',
      harga: 'Rp 25.000',
      satuan: 'Paket 1 Kg (3 Jenis)',
      statusPanen: 'Panen Setiap Hari',
      kontakWA: '6281356789012',
      gambar: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 4,
      nama: 'Alpukat Aligator Super Organik',
      petani: 'Pak Mahmud & Perkebunan RW 03',
      kategori: 'Buah Organik',
      harga: 'Rp 35.000',
      satuan: 'Per Kg (2-3 Buah)',
      statusPanen: 'Musim Panen Raya',
      kontakWA: '6281456789012',
      gambar: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=800&q=80',
    },
  ];

  const metodeList = metodeTanamSehat && metodeTanamSehat.length > 0 ? metodeTanamSehat : [
    {
      id: 1,
      judul: 'Kompos Alami & MOL Organik',
      deskripsi: 'Menggunakan olahan kompos hijauan, kotoran ternak matang, dan Mikroorganisme Lokal (MOL) untuk menutrisi tanah secara alami.',
      icon: 'Sprout',
      point: 'Memperbaiki struktur fisik & keanekaragaman mikroba tanah',
    },
    {
      id: 2,
      judul: 'Rotasi Tanaman & Tumpangsari',
      deskripsi: 'Menanam komoditas berselang-seling (padi - kacang-kacangan - palawija) untuk menghentikan siklus hama & menjaga kesuburan.',
      icon: 'RefreshCw',
      point: 'Mencegah pembiasaan populasi hama serta kelelahan unsur hara',
    },
    {
      id: 3,
      judul: 'Pengendalian Hama Terpadu (PHT)',
      deskripsi: 'Memanfaatkan musuh alami, agens hayati, dan penanaman bunga Refugia di pinggir sawah tanpa pestisida sintetik.',
      icon: 'ShieldCheck',
      point: 'Menjaga keseimbangan rantai makanan & ekosistem sawah',
    },
    {
      id: 4,
      judul: 'Irigasi Mata Air Pegunungan',
      deskripsi: 'Air irigasi diawasi ketat dan bersumber langsung dari hulu mata air pegunungan Ciomas yang jernih dan bebas polutan limbah.',
      icon: 'Droplets',
      point: 'Menjamin kualitas air siraman segar & kaya mineral alami',
    },
    {
      id: 5,
      judul: 'Konservasi Lahan Minim Olah Tanah',
      deskripsi: 'Teknik pengolahan tanah ramah lingkungan untuk menjaga cacing tanah & jaring makanan mikroskopis tetap subur.',
      icon: 'Sun',
      point: 'Mengurangi emisi karbon & erosi tanah persawahan',
    },
  ];

  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !hasAnimated.current) {
        hasAnimated.current = true;
        const targets = {
          pop: statistik.totalPenduduk || 13645,
          kk: statistik.kk || 4078,
          umkmCount: umkm.filter(u => u.status === 'aktif' || !u.status).length,
          news: berita.length,
        };
        let step = 0; const steps = 60; const dur = 2000;
        const t = setInterval(() => {
          step++;
          const e = 1 - Math.pow(1 - step / steps, 3);
          setAnimated({
            pop: Math.round(targets.pop * e),
            kk: Math.round(targets.kk * e),
            umkmCount: Math.round(targets.umkmCount * e),
            news: Math.round(targets.news * e)
          });
          if (step >= steps) {
            clearInterval(t);
            setAnimated({ pop: targets.pop, kk: targets.kk, umkmCount: targets.umkmCount, news: targets.news });
          }
        }, dur / steps);
      }
    }, { threshold: 0.3 });
    if (statsRef.current) obs.observe(statsRef.current);
    return () => obs.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePengaduan = (e) => {
    e.preventDefault();
    if (!pengForm.nama || !pengForm.telp || !pengForm.isi) { setPengError('Mohon lengkapi semua field.'); return; }
    addLaporan(pengForm);
    setPengForm({ nama: '', telp: '', jenis: 'Pengaduan', isi: '' });
    setPengSent(true); setPengError('');
  };

  const getMetodeIcon = (iconName) => {
    switch (iconName) {
      case 'Sprout': return <Sprout size={24} />;
      case 'RefreshCw': return <RefreshCw size={24} />;
      case 'ShieldCheck': return <ShieldCheck size={24} />;
      case 'Droplets': return <Droplets size={24} />;
      case 'Sun': return <Sun size={24} />;
      default: return <Leaf size={24} />;
    }
  };

  return (
    <div className="sp-page">
      {activeBerita && <BeritaModal item={activeBerita} onClose={() => setActiveBerita(null)} />}

      {/* ══════════ HERO SECTION ══════════ */}
      <section className="sp-hero" style={{ backgroundImage: `url('https://seputarbirokrasi.com/wp-content/uploads/2023/10/desa-indonesia-1.jpg')` }}>
        <div className="sp-hero-overlay" />
        <div className="sp-hero-content">
          <div className="sp-organic-badge">
  
            <span>Desa Pertanian Organik</span>
          </div>


          <h1>Selamat Datang di<br /><span>{infoDesa.nama || 'Desa Parakan Ciomas'}</span></h1>
          <p>{infoDesa.kecamatan}, {infoDesa.kota}, {infoDesa.provinsi}<br />
          Pusat Pertanian Organik Mandiri Bersertifikasi &amp; Pelayanan Publik Digital Terpadu</p>

          <div className="sp-hero-btns">
            <button className="sp-btn-primary" onClick={() => scrollTo('profil-organik')}>
              Eksplor Desa Organik <ArrowRight size={16} />
            </button>
            <button className="sp-btn-glass" onClick={() => scrollTo('galeri-organik')}>
              <ShoppingBag size={16} /> Galeri Bumi
            </button>
          </div>
        </div>

        <button className="sp-scroll-hint" onClick={() => scrollTo('stats')} aria-label="Gulir ke bawah">
          <ChevronDown size={28} />
        </button>
      </section>

      {/* ══════════ QUICK STATS ══════════ */}
      <section id="stats" className="sp-stats" ref={statsRef}>
        <div className="sp-container">
          <div className="sp-stats-grid">
            {[
              { n: animated.pop,       l: 'Total Penduduk',          icon: <Users size={22} />,     c: '#1E7A3C' },
              { n: animated.kk,        l: 'Kepala Keluarga',         icon: <Building2 size={22} />, c: '#8C5A2B' },
              { n: 142,                l: 'Hektar Lahan Organik',    icon: <Sprout size={22} />,    c: '#0E9F8A' },
              { n: animated.umkmCount, l: 'UMKM & Kelompok Tani',    icon: <Store size={22} />,     c: '#A05A2C' },
            ].map((s, i) => (
              <div className="sp-stat-card" key={i} style={{ '--sc': s.c }}>
                <div className="sp-stat-icon" style={{ color: s.c }}>{s.icon}</div>
                <div className="sp-stat-num">{s.n.toLocaleString()}</div>
                <div className="sp-stat-lbl">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ HARMONI TEKNOLOGI & KEARIFAN LOKAL (CARD TRIO) ══════════ */}
      <section id="profil-organik" className="sp-section">
        <div className="sp-container">
          <div className="sp-sec-header text-center" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2>Harmoni Kearifan Lokal &amp; Teknologi Digital</h2>
            <p>Keseimbangan antara nilai sejarah, pertanian organik alami, dan inovasi e-Desa Parakan Ciomas</p>
          </div>

          <div className="sp-sv-grid">
            <div className="sp-sv-col">
              {/* Kartu 1: Sejarah Desa (Kearifan Lokal) */}
              <div className="sp-card-modern history">
                <div className="sp-card-header-icon">
                  <BookOpen size={26} />
                </div>
                <h3>Sejarah &amp; Kearifan Lokal</h3>
                <p>
                  Akar sejarah Desa Parakan Ciomas bermula dari peleburan 3 wilayah mandiri sejak tahun 1885.
                  Semangat perlawanan petani Ciomas pada 1886 serta keberadaan situs budaya Petilasan Taman Sri Bagenda
                  menjadi pondasi kearifan lokal dalam menjaga kesuburan bumi dan tradisi gotong royong.
                </p>
              </div>

              {/* Kartu 2: Visi Desa Organik */}
              <div className="sp-card-modern vision">
                <div className="sp-card-header-icon">
                  <Target size={26} />
                </div>
                <h3>Visi Desa Pertanian Organik</h3>
                <p>
                  Mewujudkan kawasan pertanian dan perkebunan ramah lingkungan bebas pestisida kimia.
                  Terverifikasi sertifikasi organik SNI 6729:2016 untuk menjamin kualitas pangan sehat
                  serta meningkatkan kesejahteraan petani desa secara berkelanjutan.
                </p>
              </div>
            </div>

            {/* Kartu 3: Misi Desa */}
            <div className="sp-card-modern digital">
              <div className="sp-card-header-icon">
                <Target size={26} />
              </div>
              <h3>Misi Desa Parakan Ciomas</h3>
              <div className="sp-digital-services-list">
                {(infoDesa.misi || []).map((m, i) => (
                  <div className="sp-digital-item" key={i}>
                    <CheckCircle2 size={16} />
                    <span>{m}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ TAMPILAN LABEL SERTIFIKASI ORGANIK ══════════ */}
      <section id="sertifikasi" className="sp-section sp-alt">
        <div className="sp-container">
          <div className="sp-cert-card">
            <div className="sp-cert-info">
              <div className="sp-cert-badge-tag">
                <Award size={16} /> Sertifikat Resmikan Organik
              </div>
              <h3>{certData.status}</h3>
              <p>
                Desa Parakan Ciomas telah mengantongi sertifikasi resmi pertanian organik. Seluruh hasil panen
                diproduksi tanpa bahan kimia sintetis, pestisida buatan, maupun benih rekayasa genetik berbahaya.
              </p>
              <div className="sp-cert-meta-grid">
                <div className="sp-cert-meta-item">
                  <label>No. Sertifikat</label>
                  <span>{certData.noSertifikat}</span>
                </div>
                <div className="sp-cert-meta-item">
                  <label>Standar Mutu</label>
                  <span>{certData.standar}</span>
                </div>
                <div className="sp-cert-meta-item">
                  <label>Lembaga Sertifikasi</label>
                  <span>{certData.penerbit}</span>
                </div>
                <div className="sp-cert-meta-item">
                  <label>Masa Berlaku</label>
                  <span>{certData.masaBerlaku}</span>
                </div>
              </div>
            </div>

            <div className="sp-cert-seal-box">
              <div className="sp-cert-seal-icon">
                <ShieldCheck size={40} />
              </div>
              <h4>100% Organik SNI</h4>
              <p>{certData.bebasKimia}</p>
              <span style={{ fontSize: '0.8rem', color: '#4a7c59', fontWeight: 700, marginTop: '8px' }}>
                {certData.luasLahan}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ GALERI HASIL BUMI (SCROLLABLE) ══════════ */}
      <section id="galeri-organik" className="sp-section">
        <div className="sp-container">
          <div className="sp-sec-header text-center" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2>Galeri Hasil Bumi</h2>
            <p>Potret keaslian dan kesegaran produk pertanian dari tanah subur Desa Parakan Ciomas</p>
          </div>

          <ScrollGallery ariaLabel="Galeri Hasil Bumi">
            {galeriList.map((item) => (
              <div className="sp-galeri-scroll-card" key={`galeri-${item.id}`}>
                <div className="sp-galeri-img">
                  <img
                    src={item.gambar}
                    alt={`Hasil Bumi Organik: ${item.judul}`}
                    className="img-aspect-16-9"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                </div>
                <div className="sp-galeri-body">
                  <span className="sp-galeri-kat">{item.kategori}</span>
                  <h4>{item.judul}</h4>
                  <p>{item.deskripsi}</p>
                  <div className="sp-galeri-loc">
                    <MapPin size={14} /> <span>{item.lokasi}</span>
                  </div>
                </div>
              </div>
            ))}
          </ScrollGallery>

          {/* ── KATALOG PANEN DI BAWAH GALERI (bisa digeser) ── */}
          <div className="sp-sec-header text-center" style={{ textAlign: 'center', margin: '2.75rem 0 1.75rem' }}>
            <h2 style={{ fontSize: '1.55rem' }}>Katalog Panen &amp; Harga</h2>
            <p>Produk hasil bumi warga yang siap dipesan langsung</p>
          </div>

          <ScrollGallery ariaLabel="Katalog Panen dan Harga">
            {katalogList.map((item) => (
              <div className="sp-galeri-scroll-card sp-galeri-scroll-card--katalog" key={`katalog-${item.id}`}>
                <div className="sp-galeri-img">
                  <img
                    src={item.gambar}
                    alt={`Katalog Panen: ${item.nama}`}
                    className="img-aspect-16-9"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                </div>
                <div className="sp-katalog-body" style={{ padding: '1.25rem' }}>
                  <span className="sp-katalog-status">{item.statusPanen || 'Siap Panen'}</span>
                  <h4>{item.nama}</h4>
                  <div className="sp-katalog-petani">
                    <Users size={12} /> {item.petani || 'Hasil Bumi Warga'}
                  </div>
                  <div className="sp-katalog-price-tag">
                    <span className="sp-katalog-price">{item.harga || 'Rp 0'}</span>
                    <span className="sp-katalog-satuan">/ {item.satuan}</span>
                  </div>
                  {item.kontakWA && (
                    <a
                      className="sp-katalog-btn"
                      href={`https://wa.me/${String(item.kontakWA).replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageSquare size={15} /> Pesan via WhatsApp
                    </a>
                  )}
                </div>
              </div>
            ))}
          </ScrollGallery>
        </div>
      </section>

      {/* ══════════ PENJELASAN METODE TANAM SEHAT ══════════ */}
      <section id="metode-tanam" className="sp-section sp-alt">
        <div className="sp-container">
          <div className="sp-sec-header text-center" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2>Metode Tanam Sehat &amp; Ramah Lingkungan</h2>
            <p>Penerapan teknologi pertanian hayati untuk menjaga ekosistem dan keanekaragaman tanah</p>
          </div>

          <div className="sp-metode-grid">
            {metodeList.map((m) => (
              <div className="sp-metode-card" key={m.id}>
                <div className="sp-metode-ico">
                  {getMetodeIcon(m.icon)}
                </div>
                <h4>{m.judul}</h4>
                <p>{m.deskripsi}</p>
                <div className="sp-metode-point">
                  <CheckCircle size={14} />
                  <span>{m.point}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ PERANGKAT DESA ══════════ */}
      <section id="anggota" className="sp-section sp-alt">
        <div className="sp-container">
          <div className="sp-sec-header text-center" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2>Perangkat Desa</h2>
            <p>Struktur organisasi pemerintahan {infoDesa.nama || 'Desa Parakan Ciomas'}</p>
          </div>
          {aparat.length === 0 ? (
            <div className="sp-empty"><Users size={48}/><p>Data perangkat desa belum tersedia</p><span>Tambahkan melalui dashboard admin</span></div>
          ) : (
            <div className="sp-aparat-grid">
              {aparat.sort((a,b) => (a.rank||99)-(b.rank||99)).map(item => {
                const fotoSrc = item.foto || '';
                return (
                  <div className="sp-aparat-card" key={item.id}>
                    <div className="sp-aparat-photo-wrap">
                      {fotoSrc ? (
                        <img
                          src={fotoSrc}
                          alt={`Foto Perangkat Desa: ${item.nama} - ${item.jabatan}`}
                          className="sp-aparat-photo img-aspect-16-9"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            const init = e.target.nextSibling;
                            if (init) init.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div className="sp-aparat-initial" style={{ display: fotoSrc ? 'none' : 'flex' }}>
                        {item.nama?.[0]?.toUpperCase() || 'A'}
                      </div>
                      <div className="sp-aparat-gradient-overlay" />
                      <div className="sp-aparat-badge">{item.jabatan}</div>
                    </div>
                    <div className="sp-aparat-info">
                      <h4>{item.nama}</h4>
                      {item.nip && <p className="sp-aparat-nip">NIP: {item.nip}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ══════════ STATISTIK DEMOGRAFI ══════════ */}
      <section id="statistik" className="sp-section" style={{ padding: '4rem 0' }}>
        <div className="sp-container">
          <Statistik embedded={true} />
        </div>
      </section>



      {/* ══════════ BERITA & PENGUMUMAN ══════════ */}
      <section id="berita" className="sp-section">
        <div className="sp-container">
          <div className="sp-sec-header text-center" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2>Berita &amp; Kabar Desa</h2>
            <p>Informasi terbaru seputar kegiatan desa &amp; perkembangan pertanian organik</p>
          </div>
          {berita.length === 0 ? (
            <div className="sp-empty"><Newspaper size={48}/><p>Belum ada berita</p><span>Admin desa akan menambahkan berita segera</span></div>
          ) : (
            <div className="sp-berita-grid">
              {berita.map(item => {
                const imgSrc = item.gambar || item.image || '';
                return (
                  <button key={item.id} className="sp-berita-card" onClick={() => setActiveBerita(item)}>
                    <div className="sp-berita-img">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={`Gambar Berita: ${item.judul}`}
                          className="img-aspect-16-9"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            const fallback = e.target.nextSibling;
                            if (fallback) fallback.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div style={{
                        display: imgSrc ? 'none' : 'flex',
                        position: 'absolute', inset: 0,
                        alignItems: 'center', justifyContent: 'center',
                        background: '#4a7c59', color: '#fff'
                      }}>
                        <Newspaper size={32} />
                      </div>
                    </div>
                    <div className="sp-berita-body">
                      <div className="sp-berita-meta">
                        <span className="sp-berita-date">{item.tanggal}</span>
                        {item.kategori && <span className="sp-berita-kat">{item.kategori}</span>}
                      </div>
                      <h4>{item.judul}</h4>
                      <p>{item.isi?.substring(0, 100)}{item.isi?.length > 100 ? '...' : ''}</p>
                      <span className="sp-berita-read">Baca selengkapnya <ChevronRight size={14}/></span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ══════════ UMKM & USAHA LOKAL ══════════ */}
      <section id="umkm" className="sp-section sp-alt">
        <div className="sp-container">
          <div className="sp-sec-header text-center" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2>UMKM Desa Parakan Ciomas</h2>
            <p>Produk olahan dan kerajinan kreasi masyarakat desa</p>
          </div>
          {umkm.filter(u=>u.status==='aktif'||!u.status).length === 0 ? (
            <div className="sp-empty"><Store size={48}/><p>Belum ada data UMKM</p><span>Admin desa akan menambahkan UMKM segera</span></div>
          ) : (
            <div className="sp-umkm-grid">
              {umkm.filter(u=>u.status==='aktif'||!u.status).map(item => {
                const imgSrc = item.gambar || item.image || '';
                return (
                  <div className="sp-umkm-card" key={item.id}>
                    <div className="sp-umkm-img">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={`Foto UMKM: ${item.nama}`}
                          className="img-aspect-16-9"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            const fallback = e.target.nextSibling;
                            if (fallback) fallback.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div style={{
                        display: imgSrc ? 'none' : 'flex',
                        position: 'absolute', inset: 0,
                        alignItems: 'center', justifyContent: 'center',
                        background: '#14532D', color: '#fff'
                      }}>
                        <Store size={28} />
                      </div>
                    </div>
                    <div className="sp-umkm-body">
                      <span className="sp-umkm-kat">{item.kategori || 'Umum'}</span>
                      <h4>{item.nama}</h4>
                      <p>{item.deskripsi || '-'}</p>
                      {item.pemilik && <div className="sp-umkm-meta"><Users size={12}/> {item.pemilik}</div>}
                      {(item.kontak || item.telp) && <div className="sp-umkm-meta"><MessageSquare size={12}/> {item.kontak || item.telp}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ══════════ CCTV LIVE MONITORING ══════════ */}
      <section id="cctv" className="sp-section">
        <div className="sp-container">
          <div className="sp-sec-header text-center" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <h2>CCTV Live Monitoring</h2>
            <p>Pemantauan wilayah publik dan keamanan lingkungan secara real-time</p>
          </div>
          <div className="sp-cctv-statusbar" style={{ justifyContent: 'center', marginBottom: '2rem' }}>
            <Wifi size={15} color="#4a7c59"/>
            <span><b>{cctv.filter(c=>c.status==='aktif').length}</b> dari <b>{cctv.length}</b> kamera aktif</span>
          </div>
          {cctv.length === 0 ? (
            <div className="sp-empty"><MonitorOff size={48}/><p>Belum ada kamera terdaftar</p><span>Admin desa akan menambahkan CCTV segera</span></div>
          ) : (
            <div className="sp-cctv-grid">
              {cctv.map(cam => (
                <div className="sp-cctv-card" key={cam.id}>
                  <div className={`sp-cctv-screen ${cam.status==='aktif'?'on':'off'}`}>
                    {cam.status==='aktif' ? (
                      <>
                        <div className="sp-cctv-live"><span className="sp-cctv-dot"></span>LIVE</div>
                        {cam.url ? (
                          <img src={cam.url} alt={`Kamera CCTV Live: ${cam.lokasi}`} className="sp-cctv-img" onError={e=>{e.target.style.display='none'}}/>
                        ) : (
                          <div className="sp-cctv-nofeed"><Camera size={28}/><span>Feed tidak tersedia</span></div>
                        )}
                      </>
                    ) : (
                      <div className="sp-cctv-offline"><WifiOff size={24}/><span>Offline</span></div>
                    )}
                  </div>
                  <div className="sp-cctv-footer">
                    <span>{cam.lokasi}</span>
                    <span className={`sp-cctv-badge ${cam.status==='aktif'?'on':'off'}`}>
                      {cam.status==='aktif'?'Online':'Offline'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ══════════ LAYANAN PENGADUAN E-DESA ══════════ */}
      <section id="pengaduan" className="sp-section sp-alt">
        <div className="sp-container">
          <div className="sp-sec-header text-center" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2>Layanan Pengaduan &amp; Aspirasi</h2>
            <p>Sampaikan aspirasi, pertanyaan, atau laporan Anda secara mudah dan cepat</p>
          </div>
          {pengSent ? (
            <div className="sp-peng-success">
              <CheckCircle size={52} color="#4a7c59"/>
              <h3>Laporan Berhasil Dikirim!</h3>
              <p>Terima kasih. Laporan Anda telah diterima dan akan ditindaklanjuti oleh petugas desa.</p>
              <button className="sp-btn-primary" onClick={() => setPengSent(false)}>Kirim Laporan Lagi</button>
            </div>
          ) : (
            <div className="sp-peng-layout">
              <div className="sp-peng-info">
                <h4>Tata Cara Pengaduan</h4>
                {['Isi formulir dengan data yang benar dan lengkap.','Pilih jenis laporan yang sesuai.','Jelaskan laporan Anda dengan detail.','Laporan diproses dalam 1×24 jam kerja.','Status laporan dapat ditanyakan ke kantor desa.'].map((t,i) => (
                  <div className="sp-peng-step" key={i}>
                    <span className="sp-peng-num">{i+1}</span>
                    <p>{t}</p>
                  </div>
                ))}
                <div className="sp-peng-kontak">
                  <AlertCircle size={14}/>
                  <div>
                    <p>Darurat? Hubungi langsung:</p>
                    <strong>{infoDesa.telp || '(0251) 8345-6789'}</strong>
                  </div>
                </div>
              </div>
              <form className="sp-peng-form" onSubmit={handlePengaduan}>
                <h4>Formulir Pengaduan</h4>
                {pengError && <div className="sp-peng-error"><AlertCircle size={14}/> {pengError}</div>}
                <div className="sp-field">
                  <label>Nama Lengkap <span>*</span></label>
                  <input type="text" placeholder="Nama Anda" value={pengForm.nama} onChange={e=>setPengForm({...pengForm,nama:e.target.value})} required/>
                </div>
                <div className="sp-field">
                  <label>No. Telepon <span>*</span></label>
                  <input type="tel" placeholder="08xx-xxxx-xxxx" value={pengForm.telp} onChange={e=>setPengForm({...pengForm,telp:e.target.value})} required/>
                </div>
                <div className="sp-field">
                  <label>Jenis Laporan</label>
                  <select value={pengForm.jenis} onChange={e=>setPengForm({...pengForm,jenis:e.target.value})}>
                    {JENIS_LAPORAN.map(j=><option key={j}>{j}</option>)}
                  </select>
                </div>
                <div className="sp-field">
                  <label>Isi Laporan <span>*</span></label>
                  <textarea rows={5} placeholder="Jelaskan laporan atau aspirasi Anda secara detail..." value={pengForm.isi} onChange={e=>setPengForm({...pengForm,isi:e.target.value})} required/>
                </div>
                <button type="submit" className="sp-peng-submit"><Send size={16}/> Kirim Laporan</button>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* ══════════ PETA INTERAKTIF & JAM OPERASIONAL BALAI DESA (MENDEKATI FOOTER) ══════════ */}
      <section id="peta" className="sp-peta-statik-section">
        <div className="sp-container">
          <div className="sp-sec-header text-center" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2>Peta Interaktif &amp; Informasi Balai Desa</h2>
            <p>Eksplorasi wilayah, lokasi persawahan organik, serta informasi alamat dan jam pelayanan</p>
          </div>

          {/* Peta Interaktif Penuh */}
          <div style={{ marginBottom: '2.5rem', borderRadius: '20px', overflow: 'hidden', border: '1.5px solid var(--card-border)', boxShadow: '0 8px 24px rgba(0,0,0,0.06)', maxWidth: '100%' }}>
            <InteractiveMap height="520px" />
          </div>

          {/* Peta Statis Wilayah - Card UI */}
          {infoDesa.petaStaticUrl && (
            <div className="sp-peta-statik-wrapper" style={{ marginBottom: '2.5rem' }}>
              <div className="sp-peta-statik-img-container">
                <img
                  src={infoDesa.petaStaticUrl}
                  alt={`Peta Wilayah ${infoDesa.nama || 'Desa Parakan Ciomas'}`}
                  className="sp-peta-statik-img"
                  loading="lazy"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </div>
              <div className="sp-peta-statik-caption">
                <span>Peta Wilayah &amp; Batas Administrasi {infoDesa.nama || 'Desa Parakan Ciomas'}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {infoDesa.batasDesa?.utara && `Utara: ${infoDesa.batasDesa.utara}`}
                </span>
              </div>
            </div>
          )}

          {/* Info Balai Desa: Alamat & Jam Operasional */}
          <div className="sp-peta-statik-grid">
            {/* Kolom 1: Alamat & Batas Wilayah */}
            <div className="sp-balai-info-card">
              <div className="sp-balai-header">
                <h3>Kantor Balai Desa Parakan Ciomas</h3>
                <p>Pusat Pelayanan Administrasi Warga &amp; Informasi Publik</p>
              </div>
              <div className="sp-balai-details-list">
                <div className="sp-balai-item">
                  <div className="sp-balai-icon"><MapPin size={20} /></div>
                  <div className="sp-balai-text">
                    <label>Alamat Balai Desa</label>
                    <p>{infoDesa.alamat || 'Jl. Raya Parakan No. 01, Kecamatan Ciomas, Kabupaten Bogor, Jawa Barat 16610'}</p>
                  </div>
                </div>
                <div className="sp-balai-item">
                  <div className="sp-balai-icon"><PhoneCall size={20} /></div>
                  <div className="sp-balai-text">
                    <label>Kontak Telepon &amp; Email</label>
                    <p>{infoDesa.telp || '(0251) 8345-6789'}</p>
                    <span>{infoDesa.email || 'info@desaparakanciomas.id'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Kolom 2: Jam Operasional */}
            <div className="sp-balai-info-card">
              <div className="sp-balai-header">
                <h3>Jam Pelayanan Operasional</h3>
                <p>Jadwal resmi layanan administrasi Balai Desa</p>
              </div>
              <div className="sp-balai-details-list">
                <div className="sp-balai-item">
                  <div className="sp-balai-icon"><Clock size={20} /></div>
                  <div className="sp-balai-text">
                    <label>Hari Kerja</label>
                    <p>
                      <strong>{infoDesa.jamOperasional?.hariKerja || 'Senin - Jumat'}:</strong>{' '}
                      <span className="sp-jam-badge">{infoDesa.jamOperasional?.jamKerja || '08:00 - 15:30 WIB'}</span>
                    </p>
                  </div>
                </div>
                <div className="sp-balai-item">
                  <div className="sp-balai-icon"><Clock size={20} /></div>
                  <div className="sp-balai-text">
                    <label>Akhir Pekan</label>
                    <p>
                      <strong>{infoDesa.jamOperasional?.akhirPekan || 'Sabtu - Minggu'}:</strong>{' '}
                      <span style={{ color: '#0E9F8A', fontWeight: 600 }}>{infoDesa.jamOperasional?.statusAkhirPekan || 'Tutup (Piket Layanan Darurat)'}</span>
                    </p>
                  </div>
                </div>
                <div className="sp-jam-note" style={{ marginTop: '0.5rem' }}>
                  💡 {infoDesa.jamOperasional?.catatan || 'Layanan Mandiri e-Desa & Pengaduan Darurat Beroperasi 24 Jam Setiap Hari'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ FOOTER STRIP ══════════ */}
      <section className="sp-footer-strip" style={{ backgroundImage: `url(${heroDesa})` }}>
        <div className="sp-footer-overlay"/>
        <div className="sp-container sp-footer-content">
          <h2>Bersama Membangun {infoDesa.nama || 'Desa Parakan Ciomas'} Organik &amp; Digital</h2>
          <p>Portal resmi informasi desa, potensi pertanian sehat, dan layanan masyarakat terpadu</p>
        </div>
      </section>

    </div>
  );
};

export default Home;
