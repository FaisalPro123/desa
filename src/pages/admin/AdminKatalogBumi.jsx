import { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, X, Save, Image, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import ImageUploader from '../../components/ImageUploader';
import PhotoUrlInput from '../../components/PhotoUrlInput';

const EMPTY_GALERI = {
  judul: '',
  kategori: 'Pangan Utama',
  deskripsi: '',
  gambar: '',
  lokasi: '',
};

const EMPTY_KATALOG = {
  nama: '',
  petani: '',
  kategori: 'Beras Organik',
  harga: '',
  satuan: '',
  statusPanen: 'Panen Siap Kirim',
  kontakWA: '',
  gambar: '',
  deskripsi: '',
};

const GALERI_KATEGORI = ['Pangan Utama', 'Hortikultura', 'Buah-Buahan', 'Bahan Organik', 'Perikanan', 'Peternakan'];
const KATALOG_KATEGORI = ['Beras Organik', 'Sayuran Segar', 'Buah Organik', 'Olahan Pangan', 'Bahan Organik', 'Perikanan'];

export default function AdminKatalogBumi() {
  const {
    galeriOrganik, katalogPanen,
    addGaleriOrganik, updateGaleriOrganik, deleteGaleriOrganik,
    addKatalogPanen, updateKatalogPanen, deleteKatalogPanen,
    user,
  } = useApp();

  const isAdmin = user?.role === 'admin';
  const [tab, setTab] = useState('galeri');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [confirm, setConfirm] = useState(null);

  const galeriKategoriOptions = useMemo(() => {
    const set = new Set(GALERI_KATEGORI);
    (galeriOrganik || []).forEach(g => { if (g?.kategori) set.add(g.kategori); });
    if (form.kategori) set.add(form.kategori);
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
  }, [galeriOrganik, form.kategori]);

  const katalogKategoriOptions = useMemo(() => {
    const set = new Set(KATALOG_KATEGORI);
    (katalogPanen || []).forEach(k => { if (k?.kategori) set.add(k.kategori); });
    if (form.kategori) set.add(form.kategori);
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
  }, [katalogPanen, form.kategori]);

  const openAdd = () => {
    setForm(tab === 'galeri' ? { ...EMPTY_GALERI } : { ...EMPTY_KATALOG });
    setModal({ mode: 'add' });
  };

  const openEdit = (item) => {
    setForm({ ...item });
    setModal({ mode: 'edit', id: item.id });
  };

  const close = () => setModal(null);

  const handleSave = () => {
    if (tab === 'galeri') {
      if (!form.judul) { alert('Judul wajib diisi.'); return; }
      if (modal.mode === 'add') addGaleriOrganik(form);
      else updateGaleriOrganik(modal.id, form);
    } else {
      if (!form.nama) { alert('Nama produk wajib diisi.'); return; }
      if (modal.mode === 'add') addKatalogPanen(form);
      else updateKatalogPanen(modal.id, form);
    }
    close();
  };

  const handleConfirmDelete = () => {
    if (tab === 'galeri') deleteGaleriOrganik(confirm);
    else deleteKatalogPanen(confirm);
    setConfirm(null);
  };

  return (
    <div className="adm-page">
      {/* HEADER */}
      <div className="adm-page-head">
        <div>
          <h1>Katalog Bumi</h1>
          <p>Kelola data Galeri Hasil Bumi & Katalog Panen</p>
        </div>
        {isAdmin && (
          <div className="adm-head-actions">
            <button className="btn-adm-primary" onClick={openAdd}>
              <Plus size={18} />
              {tab === 'galeri' ? 'Tambah Galeri' : 'Tambah Produk'}
            </button>
          </div>
        )}
      </div>

      {/* TABS */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem' }}>
        <button
          onClick={() => { setTab('galeri'); setModal(null); setConfirm(null); }}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer',
            fontWeight: 700, fontSize: '0.9rem',
            background: tab === 'galeri' ? 'var(--pastel-green)' : 'var(--bg-soft-white)',
            color: tab === 'galeri' ? '#fff' : 'var(--text-main)',
          }}
        >
          <Image size={18} /> Galeri Hasil Bumi
        </button>
        <button
          onClick={() => { setTab('katalog'); setModal(null); setConfirm(null); }}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer',
            fontWeight: 700, fontSize: '0.9rem',
            background: tab === 'katalog' ? 'var(--pastel-green)' : 'var(--bg-soft-white)',
            color: tab === 'katalog' ? '#fff' : 'var(--text-main)',
          }}
        >
          <Tag size={18} /> Katalog Panen
        </button>
      </div>

      {/* TABLE: GALERI */}
      {tab === 'galeri' && (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Judul</th>
                <th>Kategori</th>
                <th>Lokasi</th>
                {isAdmin && <th>Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {(galeriOrganik || []).length === 0 ? (
                <tr><td colSpan={isAdmin ? 4 : 3} className="adm-empty">Belum ada data galeri</td></tr>
              ) : (
                (galeriOrganik || []).map(g => (
                  <tr key={g.id}>
                    <td>
                      <span className="fw-600">{g.judul}</span>
                      <br />
                      <small className="text-gray">{g.deskripsi?.slice(0, 60)}...</small>
                    </td>
                    <td><span className="kat-badge" style={{ background: '#4a7c5918', color: '#4a7c59' }}>{g.kategori}</span></td>
                    <td>{g.lokasi}</td>
                    {isAdmin && (
                      <td>
                        <div className="adm-actions" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <button className="adm-btn-edit" onClick={() => openEdit(g)} title="Edit" style={{ width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                            <Pencil size={22} strokeWidth={2.5} />
                          </button>
                          <button className="adm-btn-del" onClick={() => setConfirm(g.id)} title="Hapus" style={{ width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                            <Trash2 size={22} strokeWidth={2.5} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TABLE: KATALOG */}
      {tab === 'katalog' && (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Nama Produk</th>
                <th>Petani</th>
                <th>Harga</th>
                <th>Status Panen</th>
                {isAdmin && <th>Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {(katalogPanen || []).length === 0 ? (
                <tr><td colSpan={isAdmin ? 5 : 4} className="adm-empty">Belum ada data katalog panen</td></tr>
              ) : (
                (katalogPanen || []).map(k => (
                  <tr key={k.id}>
                    <td>
                      <span className="fw-600">{k.nama}</span>
                      <br />
                      <small className="text-gray">{k.kategori}</small>
                    </td>
                    <td>{k.petani}</td>
                    <td><span className="fw-600">{k.harga}</span> <small className="text-gray">/ {k.satuan}</small></td>
                    <td>
                      <span className="kat-badge" style={{ background: '#22c55e18', color: '#22c55e' }}>{k.statusPanen}</span>
                    </td>
                    {isAdmin && (
                      <td>
                        <div className="adm-actions" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <button className="adm-btn-edit" onClick={() => openEdit(k)} title="Edit" style={{ width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                            <Pencil size={22} strokeWidth={2.5} />
                          </button>
                          <button className="adm-btn-del" onClick={() => setConfirm(k.id)} title="Hapus" style={{ width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                            <Trash2 size={22} strokeWidth={2.5} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT */}
      {modal && (
        <div className="adm-modal-bg" onClick={close}>
          <div className="adm-modal" onClick={e => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h2>{modal.mode === 'add' ? (tab === 'galeri' ? 'Tambah Galeri' : 'Tambah Produk') : (tab === 'galeri' ? 'Edit Galeri' : 'Edit Produk')}</h2>
              <button onClick={close}><X size={20} /></button>
            </div>
            <div className="adm-modal-body">
              <div className="adm-form-grid">
                {tab === 'galeri' ? (
                  <>
                    <div className="adm-form-group full">
                      <label>Judul</label>
                      <input type="text" value={form.judul || ''} onChange={e => setForm({ ...form, judul: e.target.value })} />
                    </div>
                    <div className="adm-form-group">
                      <label>Kategori</label>
                      <select value={form.kategori || ''} onChange={e => setForm({ ...form, kategori: e.target.value })}>
                        {galeriKategoriOptions.map(k => <option key={k}>{k}</option>)}
                      </select>
                    </div>
                    <div className="adm-form-group">
                      <label>Lokasi</label>
                      <input type="text" value={form.lokasi || ''} onChange={e => setForm({ ...form, lokasi: e.target.value })} />
                    </div>
                    <div className="adm-form-group full">
                      <label>Deskripsi</label>
                      <textarea rows={3} value={form.deskripsi || ''} onChange={e => setForm({ ...form, deskripsi: e.target.value })} />
                    </div>
                    <div className="adm-form-group full">
                      <ImageUploader currentImage={form.gambar} onImageChange={base64 => setForm({ ...form, gambar: base64 })} label="Gambar" aspectRatio="16/9" maxWidth={1200} maxHeight={675} />
                    </div>
                    <div className="adm-form-group full">
                      <PhotoUrlInput value={form.gambar} onChange={gambar => setForm({ ...form, gambar })} label="URL Gambar" placeholder="https://contoh.com/gambar.jpg" />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="adm-form-group full">
                      <label>Nama Produk</label>
                      <input type="text" value={form.nama || ''} onChange={e => setForm({ ...form, nama: e.target.value })} />
                    </div>
                    <div className="adm-form-group">
                      <label>Petani</label>
                      <input type="text" value={form.petani || ''} onChange={e => setForm({ ...form, petani: e.target.value })} />
                    </div>
                    <div className="adm-form-group">
                      <label>Kategori</label>
                      <select value={form.kategori || ''} onChange={e => setForm({ ...form, kategori: e.target.value })}>
                        {katalogKategoriOptions.map(k => <option key={k}>{k}</option>)}
                      </select>
                    </div>
                    <div className="adm-form-group">
                      <label>Harga</label>
                      <input type="text" value={form.harga || ''} onChange={e => setForm({ ...form, harga: e.target.value })} placeholder="Rp 85.000" />
                    </div>
                    <div className="adm-form-group">
                      <label>Satuan</label>
                      <input type="text" value={form.satuan || ''} onChange={e => setForm({ ...form, satuan: e.target.value })} placeholder="Pacak 5 Kg" />
                    </div>
                    <div className="adm-form-group">
                      <label>Status Panen</label>
                      <input type="text" value={form.statusPanen || ''} onChange={e => setForm({ ...form, statusPanen: e.target.value })} />
                    </div>
                    <div className="adm-form-group">
                      <label>Kontak WA</label>
                      <input type="text" value={form.kontakWA || ''} onChange={e => setForm({ ...form, kontakWA: e.target.value })} placeholder="6281234567890" />
                    </div>
                    <div className="adm-form-group full">
                      <label>Deskripsi</label>
                      <textarea rows={3} value={form.deskripsi || ''} onChange={e => setForm({ ...form, deskripsi: e.target.value })} />
                    </div>
                    <div className="adm-form-group full">
                      <ImageUploader currentImage={form.gambar} onImageChange={base64 => setForm({ ...form, gambar: base64 })} label="Gambar Produk" aspectRatio="16/9" maxWidth={1200} maxHeight={675} />
                    </div>
                    <div className="adm-form-group full">
                      <PhotoUrlInput value={form.gambar} onChange={gambar => setForm({ ...form, gambar })} label="URL Gambar" placeholder="https://contoh.com/produk.jpg" />
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="adm-modal-foot">
              <button className="btn-adm-outline" onClick={close}>Batal</button>
              <button className="btn-adm-primary" onClick={handleSave}><Save size={18} /> Simpan</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS */}
      {confirm && (
        <div className="adm-modal-bg" onClick={() => setConfirm(null)}>
          <div className="adm-confirm" onClick={e => e.stopPropagation()}>
            <button className="adm-confirm-close" onClick={() => setConfirm(null)}><X size={20} /></button>
            <Trash2 size={40} color="#ef4444" />
            <h3>Hapus data ini?</h3>
            <p>Tindakan ini tidak dapat dibatalkan.</p>
            <div className="adm-confirm-btns">
              <button className="btn-adm-outline" onClick={() => setConfirm(null)}>Batal</button>
              <button className="btn-adm-danger" onClick={handleConfirmDelete}><Trash2 size={18} /> Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
