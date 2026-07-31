import { useState } from 'react';
import { Settings, Database, FileCode2, Download, RotateCcw, Copy, Check, Cloud, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getSupabaseStatus } from '../../utils/supabase';

export default function AdminSettings() {
  const appState = useApp();
  const [copied, setCopied] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  const supabaseStatus = getSupabaseStatus();

  const handleSync = async () => {
    setSyncing(true);
    setSyncMessage('');
    try {
      const result = await appState.forceSync();
      setSyncMessage(result.message);
    } catch (error) {
      setSyncMessage('Error: ' + error.message);
    }
    setSyncing(false);
    setTimeout(() => setSyncMessage(''), 3000);
  };

  const handleExport = () => {
    const data = JSON.stringify(appState, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data-desa.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    if (!confirm('Hapus cache data di browser ini lalu muat ulang? Perubahan dari file data akan dipakai lagi.')) return;
    localStorage.removeItem('desa_parakan_state');
    window.location.reload();
  };

  const handleCopyFile = () => {
    navigator.clipboard.writeText('src/data/initialData.js').then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleSync = async () => {
    setSyncing(true);
    setSyncMessage('');
    try {
      const result = await appState.forceSync();
      setSyncMessage(result.message);
    } catch (error) {
      setSyncMessage('Error: ' + error.message);
    }
    setSyncing(false);
    setTimeout(() => setSyncMessage(''), 3000);
  };

  return (
    <div style={{ padding: '24px', maxWidth: 860, margin: '0 auto' }}>

      {/* ── Header ── */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <Settings size={22} style={{ color: '#6366f1' }} />
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#172033' }}>Pengaturan Data</h1>
        </div>
        <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>
          Seluruh konten website (teks & gambar) diambil dari file data di dalam kode proyek.
        </p>
      </div>

      {/* ── Cara mengubah data ── */}
      <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', marginBottom: 20, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: 8 }}>
          <NumBadge n={1} />
          <span style={{ fontWeight: 700, color: '#172033', fontSize: 15 }}>Cara Mengubah Konten Website</span>
        </div>
        <div style={{ padding: '18px 20px' }}>
          <ol style={{ margin: 0, paddingLeft: 20, color: '#475569', fontSize: 14, lineHeight: 2.2 }}>
            <li>
              Buka file{' '}
              <code
                style={{ background: '#f1f5f9', padding: '2px 7px', borderRadius: 6, fontWeight: 700, color: '#6366f1', cursor: 'pointer' }}
                onClick={handleCopyFile}
                title="Klik untuk menyalin lokasi file"
              >
                src/data/initialData.js {copied ? <Check size={11} style={{ verticalAlign: 'middle' }} /> : <Copy size={11} style={{ verticalAlign: 'middle' }} />}
              </code>{' '}
              di VS Code.
            </li>
            <li>Ubah teks atau ganti URL gambar pada bagian yang diinginkan (Berita, UMKM, Aparat, Profil Desa, Statistik, dan lainnya).</li>
            <li>
              Naikkan angka <strong>DATA_VERSION</strong> di baris paling atas file tersebut (misal 1 → 2)
              agar pengunjung tidak melihat data lama dari cache browser.
            </li>
            <li>Simpan, lalu deploy ke Vercel. Halaman admin & user otomatis memakai data baru — tanpa perlu mengubah di admin dulu.</li>
          </ol>
          <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: '12px 16px', marginTop: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: '#1e40af', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
              <FileCode2 size={14} /> Info
            </div>
            <p style={{ margin: 0, fontSize: 13, color: '#1d4ed8', lineHeight: 1.6 }}>
              Admin juga tetap bisa mengedit data langsung di halaman admin untuk perubahan cepat,
              tapi perubahan itu hanya tersimpan di browser tersebut. Sumber data permanen yang sama
              untuk semua pengunjung adalah file <strong>src/data/initialData.js</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* ── Alat bantu ── */}
      <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', marginBottom: 20, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: 8 }}>
          <NumBadge n={2} />
          <span style={{ fontWeight: 700, color: '#172033', fontSize: 15 }}>Alat Bantu</span>
        </div>
        <div style={{ padding: '18px 20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Card
              title="Ekspor Data"
              desc="Download seluruh data saat ini sebagai file JSON. Berguna untuk cadangan."
              btnLabel={<><Download size={15} /> Ekspor JSON</>}
              btnColor="#10b981"
              onClick={handleExport}
            />
            <Card
              title="Reset Cache Browser"
              desc="Bersihkan data tersimpan di browser ini lalu muat ulang. Gunakan jika konten belum berubah setelah deploy."
              btnLabel={<><RotateCcw size={15} /> Reset & Muat Ulang</>}
              btnColor="#6366f1"
              onClick={handleReset}
            />
          </div>
        </div>
      </div>

      {/* ── Supabase Sync ── */}
      {supabaseStatus.isConfigured && (
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', marginBottom: 20, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: 8 }}>
            <NumBadge n={3} color="#10b981" />
            <span style={{ fontWeight: 700, color: '#172033', fontSize: 15 }}>Supabase Cloud Sync</span>
          </div>
          <div style={{ padding: '18px 20px' }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Cloud size={16} style={{ color: '#10b981' }} />
                <span style={{ fontWeight: 600, fontSize: 14, color: '#172033' }}>
                  Status: Terhubung ke {supabaseStatus.url?.replace(/https?:\/\//, '')?.split('.')[0]}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: '#64748b', lineHeight: 1.6 }}>
                Data akan otomatis tersinkronisasi antar perangkat. Gunakan tombol di bawah untuk force sync manual.
              </p>
            </div>
            
            <button 
              onClick={handleSync}
              disabled={syncing}
              style={{
                padding: '12px 20px', 
                borderRadius: 9, 
                border: 'none', 
                cursor: syncing ? 'not-allowed' : 'pointer',
                background: syncing ? '#94a3b8' : '#10b981', 
                color: '#fff', 
                fontWeight: 700, 
                fontSize: 14,
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: 8,
                opacity: syncing ? 0.6 : 1
              }}
            >
              <Upload size={16} />
              {syncing ? 'Menyinkronisasi...' : 'Sync ke Cloud'}
            </button>
            
            {syncMessage && (
              <div style={{ 
                marginTop: 12, 
                padding: '10px 14px', 
                borderRadius: 8, 
                background: syncMessage.includes('Error') ? '#fef2f2' : '#f0fdf4',
                border: `1px solid ${syncMessage.includes('Error') ? '#fecaca' : '#bbf7d0'}`,
                color: syncMessage.includes('Error') ? '#dc2626' : '#16a34a',
                fontSize: 13
              }}>
                {syncMessage}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Catatan ── */}
      <div style={{ background: '#f0f9ff', borderRadius: 14, border: '1px solid #bae6fd', padding: '18px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Database size={18} style={{ color: '#0284c7' }} />
          <span style={{ fontWeight: 700, fontSize: 15, color: '#0c4a6e' }}>
            {supabaseStatus.isConfigured ? 'Data Sync Aktif' : 'Mode Offline'}
          </span>
        </div>
        <p style={{ margin: 0, fontSize: 13, color: '#0369a1', lineHeight: 1.7 }}>
          {supabaseStatus.isConfigured ? (
            <>
              Data website tersinkronisasi antar perangkat melalui Supabase Cloud. 
              Perubahan yang dilakukan admin akan langsung terlihat di semua device.
            </>
          ) : (
            <>
              Website berjalan dalam mode offline. Data tersimpan di localStorage browser. 
              Untuk sinkronisasi antar perangkat, setup credentials Supabase di file .env.local.
            </>
          )}
        </p>
      </div>
    </div>
  );
}

const NumBadge = ({ n, color = '#6366f1' }) => (
  <span style={{
    width: 26, height: 26, borderRadius: '50%', background: color, color: '#fff',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 13, fontWeight: 800, flexShrink: 0
  }}>{n}</span>
);

const Card = ({ title, desc, btnLabel, btnColor, onClick }) => (
  <div style={{ background: '#f8fafc', borderRadius: 12, padding: '18px', border: '1px solid #e2e8f0' }}>
    <span style={{ fontWeight: 700, fontSize: 14, color: '#172033' }}>{title}</span>
    <p style={{ margin: '6px 0 14px', fontSize: 13, color: '#64748b', lineHeight: 1.5 }}>{desc}</p>
    <button onClick={onClick} style={{
      width: '100%', padding: '10px', borderRadius: 9, border: 'none', cursor: 'pointer',
      background: btnColor, color: '#fff', fontWeight: 700, fontSize: 13,
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7
    }}>
      {btnLabel}
    </button>
  </div>
);
