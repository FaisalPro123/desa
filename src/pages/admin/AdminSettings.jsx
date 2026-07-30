import { useState, useEffect } from 'react';
import {
  Settings, Database, CheckCircle, XCircle, AlertCircle,
  Eye, EyeOff, Save, RefreshCw, Trash2, Cloud, Wifi, WifiOff,
  Info, ExternalLink, Copy, Check
} from 'lucide-react';
import {
  setSupabaseCredentials,
  getSupabaseStatus,
  fetchSupabaseState,
  saveSupabaseState,
  getSupabaseClient
} from '../../utils/supabase';
import { useApp } from '../../context/AppContext';

export default function AdminSettings() {
  const appState = useApp();
  const status = getSupabaseStatus();

  const [url, setUrl] = useState('');
  const [key, setKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState(null); // null | 'ok' | 'error'
  const [testMsg, setTestMsg] = useState('');
  const [syncStatus, setSyncStatus] = useState('idle'); // idle | syncing | done | error
  const [copied, setCopied] = useState(false);

  // Load saved credentials on mount
  useEffect(() => {
    const savedUrl = localStorage.getItem('desa_supabase_url') || import.meta.env.VITE_SUPABASE_URL || '';
    const savedKey = localStorage.getItem('desa_supabase_key') || import.meta.env.VITE_SUPABASE_ANON_KEY || '';
    setUrl(savedUrl);
    setKey(savedKey);
  }, []);

  // ── Test connection ──────────────────────────────────────
  const handleTest = async () => {
    if (!url.trim() || !key.trim()) {
      setTestResult('error');
      setTestMsg('URL dan Anon Key tidak boleh kosong.');
      return;
    }
    setTesting(true);
    setTestResult(null);
    setTestMsg('');

    // Temporarily set credentials to test
    setSupabaseCredentials(url.trim(), key.trim());

    try {
      const supabase = getSupabaseClient();
      if (!supabase) throw new Error('Gagal membuat Supabase client.');

      const { error } = await supabase
        .from('desa_app_state')
        .select('id')
        .limit(1);

      if (error) {
        // If table doesn't exist, that's still a "connection ok" signal
        if (error.code === '42P01' || error.message?.includes('does not exist')) {
          setTestResult('warning');
          setTestMsg('Koneksi berhasil, tapi tabel "desa_app_state" belum ada. Jalankan supabase-table.sql terlebih dahulu!');
        } else {
          throw new Error(error.message);
        }
      } else {
        setTestResult('ok');
        setTestMsg('Koneksi berhasil! Supabase siap digunakan.');
      }
    } catch (err) {
      setTestResult('error');
      setTestMsg(`Koneksi gagal: ${err.message}`);
      // Reset credentials if test failed
      setSupabaseCredentials('', '');
    } finally {
      setTesting(false);
    }
  };

  // ── Save credentials ─────────────────────────────────────
  const handleSave = () => {
    if (!url.trim() || !key.trim()) return;
    setSupabaseCredentials(url.trim(), key.trim());
    alert('✅ Credentials berhasil disimpan! Halaman akan di-refresh.');
    window.location.reload();
  };

  // ── Clear credentials ────────────────────────────────────
  const handleClear = () => {
    if (!confirm('Yakin ingin menghapus Supabase credentials? Data akan kembali ke localStorage lokal.')) return;
    setSupabaseCredentials('', '');
    setUrl('');
    setKey('');
    setTestResult(null);
    alert('Credentials dihapus. Halaman akan di-refresh.');
    window.location.reload();
  };

  // ── Manual sync: push local state → Supabase ─────────────
  const handlePushToSupabase = async () => {
    setSaving(true);
    setSyncStatus('syncing');
    try {
      const ok = await saveSupabaseState(appState);
      if (ok) {
        setSyncStatus('done');
        setTimeout(() => setSyncStatus('idle'), 3000);
      } else {
        setSyncStatus('error');
      }
    } catch {
      setSyncStatus('error');
    } finally {
      setSaving(false);
    }
  };

  // ── Manual sync: pull Supabase → local ───────────────────
  const handlePullFromSupabase = async () => {
    setSaving(true);
    setSyncStatus('syncing');
    try {
      const remote = await fetchSupabaseState();
      if (remote) {
        // Update localStorage with remote data
        const LS_KEY = 'desa_parakan_state';
        const merged = { ...remote, __version: 'v9' };
        localStorage.setItem(LS_KEY, JSON.stringify(merged));
        setSyncStatus('done');
        setTimeout(() => {
          setSyncStatus('idle');
          alert('✅ Data dari Supabase berhasil dimuat. Halaman akan di-refresh.');
          window.location.reload();
        }, 1000);
      } else {
        setSyncStatus('error');
        alert('Tidak ada data di Supabase, atau koneksi gagal. Pastikan credentials sudah benar.');
      }
    } catch {
      setSyncStatus('error');
    } finally {
      setSaving(false);
    }
  };

  // ── Copy SQL ─────────────────────────────────────────────
  const handleCopySQL = () => {
    const sql = `-- Jalankan di Supabase SQL Editor
DROP TABLE IF EXISTS public.desa_app_state;
CREATE TABLE public.desa_app_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.desa_app_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read" ON public.desa_app_state FOR SELECT USING (true);
CREATE POLICY "public_write" ON public.desa_app_state FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update" ON public.desa_app_state FOR UPDATE USING (true) WITH CHECK (true);
INSERT INTO public.desa_app_state (id, data) VALUES ('parakan_state_v1', '{}') ON CONFLICT (id) DO NOTHING;`;
    navigator.clipboard.writeText(sql).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const isConfigured = status.isConfigured;

  return (
    <div style={{ padding: '24px', maxWidth: 860, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <Settings size={22} style={{ color: '#6366f1' }} />
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#172033' }}>Pengaturan Supabase</h1>
        </div>
        <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>
          Hubungkan website ke Supabase agar data tersimpan di cloud dan sama di semua perangkat.
        </p>
      </div>

      {/* Status Banner */}
      <div style={{
        padding: '14px 18px', borderRadius: 12, marginBottom: 24,
        background: isConfigured ? '#f0fdf4' : '#fef3c7',
        border: `1px solid ${isConfigured ? '#86efac' : '#fcd34d'}`,
        display: 'flex', alignItems: 'center', gap: 10
      }}>
        {isConfigured
          ? <><Wifi size={18} style={{ color: '#16a34a', flexShrink: 0 }} />
              <span style={{ color: '#15803d', fontWeight: 700, fontSize: 14 }}>
                ✅ Terhubung ke Supabase — Data tersinkronisasi otomatis
              </span></>
          : <><WifiOff size={18} style={{ color: '#d97706', flexShrink: 0 }} />
              <span style={{ color: '#92400e', fontWeight: 700, fontSize: 14 }}>
                ⚠️ Belum terhubung ke Supabase — Data hanya tersimpan di browser ini
              </span></>
        }
      </div>

      {/* ── STEP 1: Buat Tabel ─────────────────────────────── */}
      <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', marginBottom: 20, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 26, height: 26, borderRadius: '50%', background: '#6366f1', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, flexShrink: 0 }}>1</span>
          <span style={{ fontWeight: 700, color: '#172033', fontSize: 15 }}>Buat Tabel di Supabase</span>
        </div>
        <div style={{ padding: '18px 20px' }}>
          <ol style={{ margin: 0, paddingLeft: 20, color: '#475569', fontSize: 14, lineHeight: 2 }}>
            <li>Buka <a href="https://app.supabase.com" target="_blank" rel="noreferrer" style={{ color: '#6366f1', fontWeight: 700 }}>app.supabase.com <ExternalLink size={12} style={{ verticalAlign: 'middle' }} /></a> → pilih project Anda</li>
            <li>Klik <strong>SQL Editor</strong> di sidebar kiri</li>
            <li>Klik <strong>"New query"</strong></li>
            <li>Copy SQL di bawah ini, paste, lalu klik <strong>Run</strong></li>
          </ol>
          <div style={{ background: '#0f172a', borderRadius: 10, padding: '14px 16px', marginTop: 14, position: 'relative' }}>
            <code style={{ color: '#94a3b8', fontSize: 12, fontFamily: 'monospace', lineHeight: 1.8, whiteSpace: 'pre-wrap', display: 'block' }}>
{`CREATE TABLE public.desa_app_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.desa_app_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read" ON public.desa_app_state FOR SELECT USING (true);
CREATE POLICY "public_write" ON public.desa_app_state FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update" ON public.desa_app_state FOR UPDATE USING (true) WITH CHECK (true);
INSERT INTO public.desa_app_state (id, data) VALUES ('parakan_state_v1', '{}') ON CONFLICT (id) DO NOTHING;`}
            </code>
            <button onClick={handleCopySQL} style={{
              position: 'absolute', top: 10, right: 10,
              padding: '5px 10px', borderRadius: 7, border: 'none',
              background: copied ? '#10b981' : '#334155', color: '#fff',
              cursor: 'pointer', fontSize: 12, fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: 5
            }}>
              {copied ? <><Check size={13}/> Copied!</> : <><Copy size={13}/> Copy SQL</>}
            </button>
          </div>
          <p style={{ margin: '12px 0 0', fontSize: 12, color: '#94a3b8' }}>
            💡 File SQL lengkap juga tersedia di: <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>supabase-table.sql</code> di root project
          </p>
        </div>
      </div>

      {/* ── STEP 2: Masukkan Credentials ───────────────────── */}
      <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', marginBottom: 20, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 26, height: 26, borderRadius: '50%', background: '#6366f1', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, flexShrink: 0 }}>2</span>
          <span style={{ fontWeight: 700, color: '#172033', fontSize: 15 }}>Masukkan Credentials Supabase</span>
        </div>
        <div style={{ padding: '18px 20px' }}>
          <p style={{ margin: '0 0 16px', fontSize: 13, color: '#64748b' }}>
            Ambil dari: <strong>Supabase Dashboard → Settings → API</strong>
          </p>

          {/* URL */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontWeight: 700, fontSize: 13, color: '#374151', marginBottom: 6 }}>
              Project URL
            </label>
            <input
              type="url"
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://xxxxx.supabase.co"
              style={{
                width: '100%', padding: '10px 14px', borderRadius: 9, fontSize: 14,
                border: '1.5px solid #d1d5db', outline: 'none', boxSizing: 'border-box',
                fontFamily: 'monospace'
              }}
            />
          </div>

          {/* Anon Key */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontWeight: 700, fontSize: 13, color: '#374151', marginBottom: 6 }}>
              Anon Public Key
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showKey ? 'text' : 'password'}
                value={key}
                onChange={e => setKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                style={{
                  width: '100%', padding: '10px 44px 10px 14px', borderRadius: 9, fontSize: 14,
                  border: '1.5px solid #d1d5db', outline: 'none', boxSizing: 'border-box',
                  fontFamily: 'monospace'
                }}
              />
              <button onClick={() => setShowKey(v => !v)} style={{
                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: 0
              }}>
                {showKey ? <EyeOff size={17}/> : <Eye size={17}/>}
              </button>
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 12, color: '#94a3b8' }}>
              <Info size={11} style={{ verticalAlign: 'middle', marginRight: 4 }}/>
              Anon key aman untuk digunakan di frontend. Jangan gunakan service_role key!
            </p>
          </div>

          {/* Test Result */}
          {testResult && (
            <div style={{
              padding: '12px 16px', borderRadius: 9, marginBottom: 16, display: 'flex', alignItems: 'flex-start', gap: 10,
              background: testResult === 'ok' ? '#f0fdf4' : testResult === 'warning' ? '#fffbeb' : '#fef2f2',
              border: `1px solid ${testResult === 'ok' ? '#86efac' : testResult === 'warning' ? '#fcd34d' : '#fca5a5'}`
            }}>
              {testResult === 'ok'
                ? <CheckCircle size={18} style={{ color: '#16a34a', flexShrink: 0, marginTop: 1 }}/>
                : testResult === 'warning'
                  ? <AlertCircle size={18} style={{ color: '#d97706', flexShrink: 0, marginTop: 1 }}/>
                  : <XCircle size={18} style={{ color: '#dc2626', flexShrink: 0, marginTop: 1 }}/>
              }
              <span style={{
                fontSize: 13, fontWeight: 600,
                color: testResult === 'ok' ? '#15803d' : testResult === 'warning' ? '#92400e' : '#b91c1c'
              }}>{testMsg}</span>
            </div>
          )}

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button onClick={handleTest} disabled={testing || !url || !key} style={{
              padding: '10px 20px', borderRadius: 9, border: 'none', cursor: 'pointer',
              background: '#f1f5f9', color: '#374151', fontWeight: 700, fontSize: 14,
              display: 'flex', alignItems: 'center', gap: 7,
              opacity: (testing || !url || !key) ? 0.5 : 1
            }}>
              {testing ? <RefreshCw size={15} style={{ animation: 'spin 1s linear infinite' }}/> : <Database size={15}/>}
              {testing ? 'Testing...' : 'Test Koneksi'}
            </button>

            <button onClick={handleSave} disabled={!url || !key || testResult === 'error'} style={{
              padding: '10px 20px', borderRadius: 9, border: 'none', cursor: 'pointer',
              background: '#6366f1', color: '#fff', fontWeight: 700, fontSize: 14,
              display: 'flex', alignItems: 'center', gap: 7,
              opacity: (!url || !key || testResult === 'error') ? 0.5 : 1
            }}>
              <Save size={15}/> Simpan & Reconnect
            </button>

            {isConfigured && (
              <button onClick={handleClear} style={{
                padding: '10px 20px', borderRadius: 9, border: '1.5px solid #fca5a5', cursor: 'pointer',
                background: '#fff', color: '#dc2626', fontWeight: 700, fontSize: 14,
                display: 'flex', alignItems: 'center', gap: 7
              }}>
                <Trash2 size={15}/> Hapus Credentials
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── STEP 3: Sync Data ───────────────────────────────── */}
      {isConfigured && (
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', marginBottom: 20, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 26, height: 26, borderRadius: '50%', background: '#6366f1', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, flexShrink: 0 }}>3</span>
            <span style={{ fontWeight: 700, color: '#172033', fontSize: 15 }}>Sinkronisasi Data</span>
          </div>
          <div style={{ padding: '18px 20px' }}>

            {syncStatus === 'done' && (
              <div style={{ padding: '10px 14px', borderRadius: 9, background: '#f0fdf4', border: '1px solid #86efac', marginBottom: 16, color: '#15803d', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle size={15}/> Sinkronisasi berhasil!
              </div>
            )}
            {syncStatus === 'error' && (
              <div style={{ padding: '10px 14px', borderRadius: 9, background: '#fef2f2', border: '1px solid #fca5a5', marginBottom: 16, color: '#b91c1c', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                <XCircle size={15}/> Gagal sinkronisasi. Cek credentials dan pastikan tabel sudah dibuat.
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {/* Push */}
              <div style={{ background: '#f8fafc', borderRadius: 12, padding: '18px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Cloud size={18} style={{ color: '#6366f1' }}/>
                  <span style={{ fontWeight: 700, fontSize: 14, color: '#172033' }}>Kirim ke Supabase</span>
                </div>
                <p style={{ margin: '0 0 14px', fontSize: 13, color: '#64748b', lineHeight: 1.5 }}>
                  Upload semua data dari browser ini ke Supabase cloud. Gunakan ini setelah pertama kali setup.
                </p>
                <button onClick={handlePushToSupabase} disabled={saving} style={{
                  width: '100%', padding: '10px', borderRadius: 9, border: 'none', cursor: 'pointer',
                  background: '#6366f1', color: '#fff', fontWeight: 700, fontSize: 13,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                  opacity: saving ? 0.6 : 1
                }}>
                  {syncStatus === 'syncing' ? <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }}/> : <Cloud size={14}/>}
                  {syncStatus === 'syncing' ? 'Mengirim...' : '⬆ Upload ke Supabase'}
                </button>
              </div>

              {/* Pull */}
              <div style={{ background: '#f8fafc', borderRadius: 12, padding: '18px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <RefreshCw size={18} style={{ color: '#10b981' }}/>
                  <span style={{ fontWeight: 700, fontSize: 14, color: '#172033' }}>Ambil dari Supabase</span>
                </div>
                <p style={{ margin: '0 0 14px', fontSize: 13, color: '#64748b', lineHeight: 1.5 }}>
                  Download data terbaru dari Supabase ke browser ini. Gunakan jika data di perangkat ini belum update.
                </p>
                <button onClick={handlePullFromSupabase} disabled={saving} style={{
                  width: '100%', padding: '10px', borderRadius: 9, border: 'none', cursor: 'pointer',
                  background: '#10b981', color: '#fff', fontWeight: 700, fontSize: 13,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                  opacity: saving ? 0.6 : 1
                }}>
                  {syncStatus === 'syncing' ? <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }}/> : <RefreshCw size={14}/>}
                  {syncStatus === 'syncing' ? 'Mengambil...' : '⬇ Download dari Supabase'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── INFO: Cara Deploy ke Vercel ─────────────────────── */}
      <div style={{ background: '#f0f9ff', borderRadius: 14, border: '1px solid #bae6fd', padding: '18px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Info size={18} style={{ color: '#0284c7' }}/>
          <span style={{ fontWeight: 700, fontSize: 15, color: '#0c4a6e' }}>Cara Deploy ke Vercel/Netlify</span>
        </div>
        <p style={{ margin: '0 0 10px', fontSize: 13, color: '#0369a1', lineHeight: 1.6 }}>
          Untuk production deployment, tambahkan environment variables berikut di dashboard hosting:
        </p>
        <div style={{ background: '#0f172a', borderRadius: 9, padding: '12px 16px', fontFamily: 'monospace', fontSize: 13, color: '#94a3b8', lineHeight: 2 }}>
          <div><span style={{ color: '#f59e0b' }}>VITE_SUPABASE_URL</span> = <span style={{ color: '#86efac' }}>https://xxxxx.supabase.co</span></div>
          <div><span style={{ color: '#f59e0b' }}>VITE_SUPABASE_ANON_KEY</span> = <span style={{ color: '#86efac' }}>eyJhbGciOi...</span></div>
        </div>
        <p style={{ margin: '12px 0 0', fontSize: 12, color: '#0369a1' }}>
          Vercel: Project → Settings → Environment Variables |{' '}
          Netlify: Site → Site settings → Environment variables
        </p>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
