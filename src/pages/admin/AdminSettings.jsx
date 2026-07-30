import { useState, useEffect } from 'react';
import {
  Settings, Database, CheckCircle, XCircle, AlertCircle,
  Eye, EyeOff, Save, RefreshCw, Trash2, Cloud, Wifi, WifiOff,
  Info, ExternalLink, Copy, Check, AlertTriangle
} from 'lucide-react';
import {
  setSupabaseCredentials,
  getSupabaseStatus,
  fetchSupabaseState,
  saveSupabaseState,
  getSupabaseClient,
} from '../../utils/supabase';
import { useApp } from '../../context/AppContext';

/* ─── helper: cek apakah string terlihat seperti Supabase URL ─── */
const isValidSupabaseUrl = (val) =>
  /^https:\/\/[a-z0-9]+\.supabase\.co$/.test((val || '').trim());

/* ─── helper: cek apakah string terlihat seperti JWT (anon key) ─── */
const isValidAnonKey = (val) => {
  const key = (val || '').trim();

  return (
    (/^eyJ/.test(key) && key.length > 100) ||
    key.startsWith('sb_publishable_')
  );
};

export default function AdminSettings() {
  const appState = useApp();

  const [url, setUrl]         = useState('');
  const [key, setKey]         = useState('');
  const [showKey, setShowKey] = useState(false);
  const [testing,  setTesting]  = useState(false);
  const [saving,   setSaving]   = useState(false);
  const [testResult, setTestResult] = useState(null); // null | 'ok' | 'warning' | 'error'
  const [testMsg,    setTestMsg]    = useState('');
  const [syncStatus, setSyncStatus] = useState('idle');
  const [copied, setCopied] = useState(false);

  /* load dari env vars atau localStorage saat mount */
  useEffect(() => {
    const envUrl  = import.meta.env.VITE_SUPABASE_URL  || '';
    const envKey  = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
    const lsUrl   = localStorage.getItem('desa_supabase_url')  || '';
    const lsKey   = localStorage.getItem('desa_supabase_key')  || '';
    setUrl(envUrl || lsUrl);
    setKey(envKey || lsKey);
  }, []);

  const status = getSupabaseStatus();

  /* ── validasi input sebelum test/save ─────────── */
  const urlError = url && !isValidSupabaseUrl(url)
    ? 'Harus berformat: https://xxxxxx.supabase.co'
    : null;
  const keyError = key && !isValidAnonKey(key)
    ? 'Gunakan Anon Key (eyJ...) atau Publishable Key (sb_publishable_...)'
    : null;
  const canSubmit = isValidSupabaseUrl(url) && isValidAnonKey(key);

  /* ── Test koneksi ──────────────────────────────── */
  const handleTest = async () => {
    if (!canSubmit) return;
    setTesting(true);
    setTestResult(null);
    setTestMsg('');

    setSupabaseCredentials(url.trim(), key.trim());

    try {
      const supabase = getSupabaseClient();
      if (!supabase) throw new Error('Gagal membuat Supabase client — cek URL & Anon Key.');

      const { error } = await supabase
        .from('desa_app_state')
        .select('id')
        .limit(1);

      if (error) {
        if (error.code === '42P01' || error.message?.includes('does not exist')) {
          setTestResult('warning');
          setTestMsg('Koneksi OK, tapi tabel "desa_app_state" belum ada. Jalankan SQL di Step 1 dulu!');
        } else if (error.message?.includes('Invalid API key') || error.message?.includes('JWT')) {
          throw new Error('Anon Key tidak valid. Pastikan copy dari Supabase → Settings → API → "anon public".');
        } else {
          throw new Error(error.message);
        }
      } else {
        setTestResult('ok');
        setTestMsg('Koneksi berhasil! Supabase siap digunakan.');
      }
    } catch (err) {
      setTestResult('error');
      setTestMsg(err.message);
      setSupabaseCredentials('', '');
    } finally {
      setTesting(false);
    }
  };

  /* ── Simpan credentials ────────────────────────── */
  const handleSave = () => {
    if (!canSubmit) return;
    setSupabaseCredentials(url.trim(), key.trim());
    alert('✅ Credentials disimpan! Halaman akan di-refresh.');
    window.location.reload();
  };

  /* ── Hapus credentials ─────────────────────────── */
  const handleClear = () => {
    if (!confirm('Yakin hapus Supabase credentials?')) return;
    setSupabaseCredentials('', '');
    setUrl(''); setKey('');
    setTestResult(null);
    alert('Credentials dihapus.');
    window.location.reload();
  };

  /* ── Push: lokal → Supabase ────────────────────── */
  const handlePush = async () => {
    setSaving(true); setSyncStatus('syncing');
    try {
      const ok = await saveSupabaseState(appState, true); // force=true
      setSyncStatus(ok !== false ? 'done' : 'error');
      if (ok !== false) setTimeout(() => setSyncStatus('idle'), 4000);
    } catch { setSyncStatus('error'); }
    finally { setSaving(false); }
  };

  /* ── Pull: Supabase → lokal ────────────────────── */
  const handlePull = async () => {
    setSaving(true); setSyncStatus('syncing');
    try {
      const remote = await fetchSupabaseState();
      if (remote && Object.keys(remote).length > 0) {
        localStorage.setItem('desa_parakan_state', JSON.stringify({ ...remote, __version: 'v9' }));
        setSyncStatus('done');
        setTimeout(() => {
          alert('✅ Data dari Supabase berhasil diambil. Halaman akan di-refresh.');
          window.location.reload();
        }, 800);
      } else {
        setSyncStatus('error');
        alert('Tidak ada data di Supabase. Upload data dulu dengan tombol "Kirim ke Supabase".');
      }
    } catch { setSyncStatus('error'); }
    finally { setSaving(false); }
  };

  /* ── Copy SQL ──────────────────────────────────── */
  const handleCopySQL = () => {
    const sql = `-- Jalankan di: https://app.supabase.com → SQL Editor → New query
DROP TABLE IF EXISTS public.desa_app_state;
CREATE TABLE public.desa_app_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.desa_app_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read"   ON public.desa_app_state FOR SELECT USING (true);
CREATE POLICY "public_write"  ON public.desa_app_state FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update" ON public.desa_app_state FOR UPDATE USING (true) WITH CHECK (true);
INSERT INTO public.desa_app_state (id, data)
VALUES ('parakan_state_v1', '{}') ON CONFLICT (id) DO NOTHING;`;
    navigator.clipboard.writeText(sql).then(() => {
      setCopied(true); setTimeout(() => setCopied(false), 2500);
    });
  };

  const isConfigured = status.isConfigured;
  const hasEnvVars = Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  );

  return (
    <div style={{ padding: '24px', maxWidth: 860, margin: '0 auto' }}>

      {/* ── Header ── */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
          <Settings size={22} style={{ color:'#6366f1' }}/>
          <h1 style={{ margin:0, fontSize:22, fontWeight:800, color:'#172033' }}>Pengaturan Supabase</h1>
        </div>
        <p style={{ margin:0, color:'#64748b', fontSize:14 }}>
          Hubungkan ke Supabase agar data tersimpan permanen dan sama di semua perangkat.
        </p>
      </div>

      {/* ── Status banner ── */}
      <div style={{
        padding:'14px 18px', borderRadius:12, marginBottom:24,
        background: isConfigured ? '#f0fdf4' : '#fef3c7',
        border:`1px solid ${isConfigured ? '#86efac' : '#fcd34d'}`,
        display:'flex', alignItems:'center', gap:10
      }}>
        {isConfigured
          ? <><Wifi size={18} style={{color:'#16a34a',flexShrink:0}}/>
              <span style={{color:'#15803d',fontWeight:700,fontSize:14}}>
                ✅ Terhubung ke Supabase — data akan tersinkronisasi otomatis
              </span></>
          : <><WifiOff size={18} style={{color:'#d97706',flexShrink:0}}/>
              <div>
                <div style={{color:'#92400e',fontWeight:700,fontSize:14}}>
                  ⚠️ Belum terhubung — data hanya tersimpan di browser ini
                </div>
                {!hasEnvVars && (
                  <div style={{color:'#92400e',fontSize:12,marginTop:3}}>
                    Env vars VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY belum diset di Vercel.
                  </div>
                )}
              </div></>
        }
      </div>

      {/* ── STEP 1: Buat tabel ── */}
      <div style={{ background:'#fff', borderRadius:14, border:'1px solid #e2e8f0', marginBottom:20, overflow:'hidden' }}>
        <div style={{ padding:'16px 20px', borderBottom:'1px solid #f1f5f9', background:'#f8fafc', display:'flex', alignItems:'center', gap:8 }}>
          <NumBadge n={1}/>
          <span style={{fontWeight:700,color:'#172033',fontSize:15}}>Buat Tabel di Supabase (sekali saja)</span>
        </div>
        <div style={{padding:'18px 20px'}}>
          <ol style={{margin:0,paddingLeft:20,color:'#475569',fontSize:14,lineHeight:2.2}}>
            <li>Buka <a href="https://app.supabase.com" target="_blank" rel="noreferrer" style={{color:'#6366f1',fontWeight:700}}>app.supabase.com <ExternalLink size={12} style={{verticalAlign:'middle'}}/></a> → pilih project</li>
            <li>Klik <strong>SQL Editor</strong> di sidebar → <strong>New query</strong></li>
            <li>Copy SQL di bawah, paste, klik <strong>RUN</strong></li>
          </ol>
          <div style={{background:'#0f172a',borderRadius:10,padding:'14px 16px',marginTop:12,position:'relative'}}>
            <code style={{color:'#94a3b8',fontSize:11.5,fontFamily:'monospace',lineHeight:1.9,whiteSpace:'pre-wrap',display:'block'}}>
{`CREATE TABLE public.desa_app_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.desa_app_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read"   ON public.desa_app_state FOR SELECT USING (true);
CREATE POLICY "public_write"  ON public.desa_app_state FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update" ON public.desa_app_state FOR UPDATE USING (true) WITH CHECK (true);
INSERT INTO public.desa_app_state (id, data)
VALUES ('parakan_state_v1', '{}') ON CONFLICT (id) DO NOTHING;`}
            </code>
            <button onClick={handleCopySQL} style={{
              position:'absolute',top:10,right:10,padding:'5px 10px',borderRadius:7,
              border:'none',background:copied?'#10b981':'#334155',color:'#fff',
              cursor:'pointer',fontSize:12,fontWeight:700,display:'flex',alignItems:'center',gap:5
            }}>
              {copied ? <><Check size={12}/>Copied!</> : <><Copy size={12}/>Copy SQL</>}
            </button>
          </div>
        </div>
      </div>

      {/* ── STEP 2: Credentials ── */}
      <div style={{background:'#fff',borderRadius:14,border:'1px solid #e2e8f0',marginBottom:20,overflow:'hidden'}}>
        <div style={{padding:'16px 20px',borderBottom:'1px solid #f1f5f9',background:'#f8fafc',display:'flex',alignItems:'center',gap:8}}>
          <NumBadge n={2}/>
          <span style={{fontWeight:700,color:'#172033',fontSize:15}}>Masukkan Credentials Supabase</span>
        </div>
        <div style={{padding:'18px 20px'}}>

          {/* Petunjuk ambil credentials */}
          <div style={{background:'#eff6ff',border:'1px solid #bfdbfe',borderRadius:10,padding:'12px 16px',marginBottom:18}}>
            <div style={{fontWeight:700,fontSize:13,color:'#1e40af',marginBottom:6,display:'flex',alignItems:'center',gap:6}}>
              <Info size={14}/> Cara mendapatkan credentials:
            </div>
            <ol style={{margin:0,paddingLeft:18,color:'#1d4ed8',fontSize:13,lineHeight:2}}>
              <li>Buka <a href="https://app.supabase.com" target="_blank" rel="noreferrer" style={{fontWeight:700}}>app.supabase.com</a> → pilih project</li>
              <li>Klik <strong>Settings</strong> (ikon gear) → <strong>API</strong></li>
              <li><strong>Project URL</strong> = copy dari "Project URL" (format: https://xxxxx.supabase.co)</li>
              <li><strong>Anon Key</strong> = copy dari <strong>"anon public"</strong> (bukan service_role!)</li>
            </ol>
          </div>

          {/* Project URL */}
          <div style={{marginBottom:16}}>
            <label style={{display:'block',fontWeight:700,fontSize:13,color:'#374151',marginBottom:6}}>
              Project URL
              <span style={{color:'#9ca3af',fontWeight:400,marginLeft:6,fontSize:12}}>contoh: https://abcdefgh.supabase.co</span>
            </label>
            <input
              type="url"
              value={url}
              onChange={e => { setUrl(e.target.value); setTestResult(null); }}
              placeholder="https://nlwpwrjiillkkujndyauu.supabase.co"
              style={{
                width:'100%',padding:'10px 14px',borderRadius:9,fontSize:14,boxSizing:'border-box',
                border:`1.5px solid ${urlError ? '#f87171' : url && !urlError ? '#34d399' : '#d1d5db'}`,
                outline:'none',fontFamily:'monospace'
              }}
            />
            {urlError && (
              <p style={{margin:'5px 0 0',fontSize:12,color:'#dc2626',display:'flex',alignItems:'center',gap:5}}>
                <AlertTriangle size={12}/>{urlError}
              </p>
            )}
            {url && !urlError && (
              <p style={{margin:'5px 0 0',fontSize:12,color:'#16a34a',display:'flex',alignItems:'center',gap:5}}>
                <CheckCircle size={12}/>Format URL valid ✓
              </p>
            )}
          </div>

          {/* Anon Key */}
          <div style={{marginBottom:20}}>
            <label style={{display:'block',fontWeight:700,fontSize:13,color:'#374151',marginBottom:6}}>
              Anon Public Key
              <span style={{color:'#9ca3af',fontWeight:400,marginLeft:6,fontSize:12}}>dimulai dengan "eyJ..." atau "sb_publishable_..."</span>
            </label>
            <div style={{position:'relative'}}>
              <input
                type={showKey ? 'text' : 'password'}
                value={key}
                onChange={e => { setKey(e.target.value); setTestResult(null); }}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                style={{
                  width:'100%',padding:'10px 44px 10px 14px',borderRadius:9,fontSize:14,boxSizing:'border-box',
                  border:`1.5px solid ${keyError ? '#f87171' : key && !keyError ? '#34d399' : '#d1d5db'}`,
                  outline:'none',fontFamily:'monospace'
                }}
              />
              <button onClick={() => setShowKey(v => !v)} style={{
                position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',
                background:'none',border:'none',cursor:'pointer',color:'#64748b',padding:0
              }}>
                {showKey ? <EyeOff size={17}/> : <Eye size={17}/>}
              </button>
            </div>
            {keyError && (
              <p style={{margin:'5px 0 0',fontSize:12,color:'#dc2626',display:'flex',alignItems:'center',gap:5}}>
                <AlertTriangle size={12}/>{keyError}
              </p>
            )}
            {key && !keyError && (
              <p style={{margin:'5px 0 0',fontSize:12,color:'#16a34a',display:'flex',alignItems:'center',gap:5}}>
                <CheckCircle size={12}/>Format key valid ✓
              </p>
            )}
            <p style={{margin:'8px 0 0',fontSize:12,color:'#94a3b8',display:'flex',alignItems:'center',gap:5}}>
              <Info size={11}/> Anon key aman untuk frontend. Jangan gunakan service_role key!
            </p>
          </div>

          {/* Test result */}
          {testResult && (
            <div style={{
              padding:'12px 16px',borderRadius:9,marginBottom:16,display:'flex',alignItems:'flex-start',gap:10,
              background:testResult==='ok'?'#f0fdf4':testResult==='warning'?'#fffbeb':'#fef2f2',
              border:`1px solid ${testResult==='ok'?'#86efac':testResult==='warning'?'#fcd34d':'#fca5a5'}`
            }}>
              {testResult==='ok'
                ? <CheckCircle size={18} style={{color:'#16a34a',flexShrink:0,marginTop:1}}/>
                : testResult==='warning'
                ? <AlertCircle size={18} style={{color:'#d97706',flexShrink:0,marginTop:1}}/>
                : <XCircle size={18} style={{color:'#dc2626',flexShrink:0,marginTop:1}}/>}
              <span style={{
                fontSize:13,fontWeight:600,
                color:testResult==='ok'?'#15803d':testResult==='warning'?'#92400e':'#b91c1c'
              }}>{testMsg}</span>
            </div>
          )}

          {/* Buttons */}
          <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
            <button onClick={handleTest} disabled={testing||!canSubmit} style={{
              padding:'10px 20px',borderRadius:9,border:'none',cursor:'pointer',
              background:'#f1f5f9',color:'#374151',fontWeight:700,fontSize:14,
              display:'flex',alignItems:'center',gap:7,
              opacity:(testing||!canSubmit)?0.5:1
            }}>
              {testing
                ? <><RefreshCw size={15} style={{animation:'spin 1s linear infinite'}}/>Testing...</>
                : <><Database size={15}/>Test Koneksi</>}
            </button>
            <button onClick={handleSave} disabled={!canSubmit||testResult==='error'} style={{
              padding:'10px 20px',borderRadius:9,border:'none',cursor:'pointer',
              background:'#6366f1',color:'#fff',fontWeight:700,fontSize:14,
              display:'flex',alignItems:'center',gap:7,
              opacity:(!canSubmit||testResult==='error')?0.5:1
            }}>
              <Save size={15}/>Simpan & Reconnect
            </button>
            {isConfigured && (
              <button onClick={handleClear} style={{
                padding:'10px 20px',borderRadius:9,border:'1.5px solid #fca5a5',cursor:'pointer',
                background:'#fff',color:'#dc2626',fontWeight:700,fontSize:14,
                display:'flex',alignItems:'center',gap:7
              }}>
                <Trash2 size={15}/>Hapus
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── STEP 3: Sync Data ── */}
      {isConfigured && (
        <div style={{background:'#fff',borderRadius:14,border:'1px solid #e2e8f0',marginBottom:20,overflow:'hidden'}}>
          <div style={{padding:'16px 20px',borderBottom:'1px solid #f1f5f9',background:'#f8fafc',display:'flex',alignItems:'center',gap:8}}>
            <NumBadge n={3}/>
            <span style={{fontWeight:700,color:'#172033',fontSize:15}}>Sinkronisasi Data</span>
          </div>
          <div style={{padding:'18px 20px'}}>
            {syncStatus==='done' && (
              <div style={{padding:'10px 14px',borderRadius:9,background:'#f0fdf4',border:'1px solid #86efac',marginBottom:16,color:'#15803d',fontWeight:700,fontSize:13,display:'flex',alignItems:'center',gap:8}}>
                <CheckCircle size={15}/>Sinkronisasi berhasil!
              </div>
            )}
            {syncStatus==='error' && (
              <div style={{padding:'10px 14px',borderRadius:9,background:'#fef2f2',border:'1px solid #fca5a5',marginBottom:16,color:'#b91c1c',fontWeight:700,fontSize:13,display:'flex',alignItems:'center',gap:8}}>
                <XCircle size={15}/>Gagal. Pastikan tabel sudah dibuat (Step 1) dan credentials benar (Step 2).
              </div>
            )}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
              <SyncCard
                title="Kirim ke Supabase"
                desc="Upload semua data dari browser ini ke cloud Supabase. Lakukan ini pertama kali setelah setup."
                btnLabel="⬆ Upload ke Supabase"
                btnColor="#6366f1"
                icon={<Cloud size={18} style={{color:'#6366f1'}}/>}
                loading={syncStatus==='syncing'}
                disabled={saving}
                onClick={handlePush}
              />
              <SyncCard
                title="Ambil dari Supabase"
                desc="Download data terbaru dari cloud ke browser ini. Gunakan di perangkat baru."
                btnLabel="⬇ Download dari Supabase"
                btnColor="#10b981"
                icon={<RefreshCw size={18} style={{color:'#10b981'}}/>}
                loading={syncStatus==='syncing'}
                disabled={saving}
                onClick={handlePull}
              />
            </div>
          </div>
        </div>
      )}

      {/* ── STEP 4: Vercel env vars ── */}
      <div style={{background:'#f0f9ff',borderRadius:14,border:'1px solid #bae6fd',padding:'18px 20px'}}>
        <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:12}}>
          <NumBadge n={4} color="#0284c7"/>
          <span style={{fontWeight:700,fontSize:15,color:'#0c4a6e'}}>Set Environment Variables di Vercel (untuk deploy)</span>
        </div>
        <p style={{margin:'0 0 12px',fontSize:13,color:'#0369a1',lineHeight:1.6}}>
          Di Vercel: <strong>Dashboard → project → Settings → Environment Variables</strong> → tambahkan:
        </p>
        <div style={{background:'#0f172a',borderRadius:9,padding:'14px 16px',fontFamily:'monospace',fontSize:13,color:'#94a3b8',lineHeight:2.2}}>
          <div><span style={{color:'#f59e0b'}}>VITE_SUPABASE_URL</span>{' = '}
            <span style={{color:'#86efac'}}>https://nlwpwrjiillkkujndyauu.supabase.co</span>
          </div>
          <div><span style={{color:'#f59e0b'}}>VITE_SUPABASE_ANON_KEY</span>{' = '}
            <span style={{color:'#86efac'}}>eyJhbGci... (anon key dari Supabase → Settings → API)</span>
          </div>
        </div>
        <p style={{margin:'10px 0 0',fontSize:12,color:'#0369a1'}}>
          ⚠️ Setelah menambahkan env vars, klik <strong>Redeploy</strong> di Vercel agar perubahan berlaku.
        </p>
      </div>

      <style>{`@keyframes spin { to { transform:rotate(360deg); } }`}</style>
    </div>
  );
}

/* ─── Sub-components ─── */
const NumBadge = ({ n, color = '#6366f1' }) => (
  <span style={{
    width:26,height:26,borderRadius:'50%',background:color,color:'#fff',
    display:'inline-flex',alignItems:'center',justifyContent:'center',
    fontSize:13,fontWeight:800,flexShrink:0
  }}>{n}</span>
);

const SyncCard = ({ title, desc, btnLabel, btnColor, icon, loading, disabled, onClick }) => (
  <div style={{background:'#f8fafc',borderRadius:12,padding:'18px',border:'1px solid #e2e8f0'}}>
    <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
      {icon}
      <span style={{fontWeight:700,fontSize:14,color:'#172033'}}>{title}</span>
    </div>
    <p style={{margin:'0 0 14px',fontSize:13,color:'#64748b',lineHeight:1.5}}>{desc}</p>
    <button onClick={onClick} disabled={disabled} style={{
      width:'100%',padding:'10px',borderRadius:9,border:'none',cursor:'pointer',
      background:btnColor,color:'#fff',fontWeight:700,fontSize:13,
      display:'flex',alignItems:'center',justifyContent:'center',gap:7,
      opacity:disabled?0.6:1
    }}>
      {loading
        ? <><RefreshCw size={14} style={{animation:'spin 1s linear infinite'}}/>Proses...</>
        : btnLabel}
    </button>
  </div>
);
