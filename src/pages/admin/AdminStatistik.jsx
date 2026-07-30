import { useState } from 'react';
import { Save, Plus, Trash2, Download, TrendingUp, Heart, Shield, FileCheck, BarChart2, Users, UserCheck, Database } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { exportCsv } from '../../utils/exportCsv';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { getSupabaseStatus, setSupabaseCredentials, saveSupabaseState } from '../../utils/supabase';

function ArrayEditor({ label, data = [], onChange, valueKey = 'value', labelKey = 'label', extraKey, extraLabel }) {
  const add = () => {
    const item = { [labelKey]: '', [valueKey]: 0 };
    if (extraKey) item[extraKey] = 0;
    onChange([...data, item]);
  };
  const remove = (i) => onChange(data.filter((_, idx) => idx !== i));
  const set = (i, key, val) => {
    const next = [...data];
    next[i] = { ...next[i], [key]: key === labelKey ? val : +val };
    onChange(next);
  };
  return (
    <div className="stat-array-editor" style={{ marginBottom: '1.25rem' }}>
      <div className="stat-ae-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
        <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>{label}</span>
        <button type="button" className="btn-adm-xs" onClick={add} style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', padding: '0.3rem 0.6rem' }}>
          <Plus size={12} /> Tambah Data
        </button>
      </div>
      {data.map((row, i) => (
        <div className="stat-ae-row" key={i} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem' }}>
          <input
            style={{ flex: 2, padding: '0.45rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            placeholder="Label / Nama"
            value={row[labelKey] || ''}
            onChange={e => set(i, labelKey, e.target.value)}
          />
          <input
            style={{ flex: 1, padding: '0.45rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            type="number"
            placeholder="Jumlah / Nilai"
            value={row[valueKey] ?? 0}
            onChange={e => set(i, valueKey, e.target.value)}
          />
          {extraKey && (
            <input
              style={{ flex: 1, padding: '0.45rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              type="number"
              placeholder={extraLabel || 'Nilai 2'}
              value={row[extraKey] ?? 0}
              onChange={e => set(i, extraKey, e.target.value)}
            />
          )}
          <button type="button" className="stat-ae-delete" onClick={() => remove(i)} title="Hapus" style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', padding: '0.4rem' }}>
            <Trash2 size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}

function SectionCard({ icon: Icon, title, color = '#6366f1', children }) {
  return (
    <div className="adm-stat-section" style={{ background: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '1.25rem', marginBottom: '1.5rem', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
      <div className="adm-stat-section-head" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
        <div className="adm-stat-section-icon" style={{ background: `${color}15`, color, padding: '0.4rem', borderRadius: '8px', display: 'flex', alignItems: 'center' }}>
          <Icon size={18} />
        </div>
        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '700', color: '#0f172a' }}>{title}</h3>
      </div>
      <div className="adm-stat-section-body">
        {children}
      </div>
    </div>
  );
}

export default function AdminStatistik() {
  const { statistik, updateStatistik, user } = useApp();
  const isAdmin = user?.role === 'admin';
  const [form, setForm] = useState({ ...statistik });
  const [saved, setSaved] = useState(false);

  // Supabase Credentials State
  const supabaseStatus = getSupabaseStatus();
  const [sbUrl, setSbUrl] = useState(localStorage.getItem('desa_supabase_url') || import.meta.env.VITE_SUPABASE_URL || '');
  const [sbKey, setSbKey] = useState(localStorage.getItem('desa_supabase_key') || import.meta.env.VITE_SUPABASE_ANON_KEY || '');
  const [sbSavedMsg, setSbSavedMsg] = useState('');

  const handleSave = async () => {
    updateStatistik(form);
    await saveSupabaseState({ statistik: form });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleSaveSupabaseConfig = () => {
    setSupabaseCredentials(sbUrl, sbKey);
    setSbSavedMsg('Koneksi Supabase Berhasil Disimpan!');
    setTimeout(() => setSbSavedMsg(''), 3000);
  };

  const exportAll = () => {
    const rows = [
      ...(form.pendidikanDetail || []).map(r => ({ ...r, kategori: 'Pendidikan' })),
      ...(form.pekerjaanDetail || []).map(r => ({ ...r, kategori: 'Pekerjaan' })),
      ...(form.pertumbuhan5Tahun || []).map(r => ({ ...r, kategori: 'Pertumbuhan' })),
    ];
    exportCsv(rows, 'statistik_desa');
  };

  return (
    <div className="adm-page" style={{ padding: '1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div className="adm-page-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', margin: 0 }}>Statistik Desa</h1>
          <p style={{ color: '#64748b', margin: 0, fontSize: '0.9rem' }}>Kelola seluruh diagram & data demografi warga desa</p>
        </div>
        <div className="adm-head-actions" style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-adm-outline" onClick={exportAll} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>
            <Download size={15} /> Export CSV
          </button>
          {isAdmin && (
            <button className="btn-adm-primary" onClick={handleSave} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1.25rem', borderRadius: '8px', background: '#6366f1', color: '#fff', border: 'none', fontWeight: '700', cursor: 'pointer' }}>
              <Save size={15} /> {saved ? 'Tersimpan & Sinkron!' : 'Simpan & Sync Supabase'}
            </button>
          )}
        </div>
      </div>

      {/* SUPABASE STATUS BANNER */}
      <div style={{ background: supabaseStatus.isConfigured ? '#f0fdf4' : '#fffbeb', border: `1px solid ${supabaseStatus.isConfigured ? '#bbf7d0' : '#fef3c7'}`, padding: '1rem 1.25rem', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Database size={24} style={{ color: supabaseStatus.isConfigured ? '#16a34a' : '#d97706' }} />
          <div>
            <div style={{ fontWeight: '700', fontSize: '0.9rem', color: supabaseStatus.isConfigured ? '#15803d' : '#b45309' }}>
              Status Supabase Backend: {supabaseStatus.isConfigured ? 'TERHUBUNG (Realtime Database Online)' : 'MODE LOKAL'}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Perubahan data statistik otomatis tersimpan di Supabase DB dan dapat dibuka di link mana saja.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', width: '100%', maxWidth: '520px' }}>
          <input
            placeholder="Supabase Project URL"
            value={sbUrl}
            onChange={e => setSbUrl(e.target.value)}
            style={{ flex: 1, padding: '0.4rem 0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.8rem' }}
          />
          <input
            type="password"
            placeholder="Supabase Anon Key"
            value={sbKey}
            onChange={e => setSbKey(e.target.value)}
            style={{ flex: 1, padding: '0.4rem 0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.8rem' }}
          />
          <button
            onClick={handleSaveSupabaseConfig}
            style={{ background: '#0f172a', color: '#fff', padding: '0.4rem 0.8rem', borderRadius: '6px', border: 'none', fontWeight: '600', cursor: 'pointer', fontSize: '0.8rem' }}
          >
            Simpan Key
          </button>
        </div>
        {sbSavedMsg && <div style={{ width: '100%', fontSize: '0.8rem', color: '#16a34a', fontWeight: '700' }}>{sbSavedMsg}</div>}
      </div>

      {/* Overview Numbers */}
      <div className="adm-stat-overview" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Penduduk', key: 'totalPenduduk', icon: Users, color: '#6366f1' },
          { label: 'Laki-laki', key: 'lakiLaki', icon: UserCheck, color: '#3b82f6' },
          { label: 'Perempuan', key: 'perempuan', icon: UserCheck, color: '#ec4899' },
          { label: 'Kepala Keluarga', key: 'kk', icon: Shield, color: '#10b981' },
        ].map(f => (
          <div className="adm-stat-ov-card" key={f.key} style={{ background: '#fff', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <div style={{ background: `${f.color}15`, color: f.color, padding: '0.35rem', borderRadius: '6px' }}>
                <f.icon size={16} />
              </div>
              <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#1e293b' }}>{f.label}</label>
            </div>
            <input
              type="number"
              value={form[f.key] ?? ''}
              onChange={e => setForm({ ...form, [f.key]: +e.target.value })}
              disabled={!isAdmin}
              placeholder="0"
              style={{ width: '100%', padding: '0.45rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontWeight: '800', fontSize: '1.1rem' }}
            />
          </div>
        ))}
      </div>

      {/* EDITORS FOR CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))', gap: '1.5rem' }}>
        {/* Pertumbuhan 5 Tahun */}
        <SectionCard icon={TrendingUp} title="Grafik Pertumbuhan Penduduk (5 Tahun)" color="#10b981">
          {isAdmin && (
            <ArrayEditor
              label="Data Pertumbuhan (Tahun & Jumlah)"
              data={form.pertumbuhan5Tahun || [
                { tahun: 'Tahun 2020', jumlah: 5120 },
                { tahun: 'Tahun 2021', jumlah: 5290 },
                { tahun: 'Tahun 2022', jumlah: 5480 },
                { tahun: 'Tahun 2023', jumlah: 5650 },
                { tahun: 'Tahun 2024', jumlah: 5840 }
              ]}
              onChange={v => setForm({ ...form, pertumbuhan5Tahun: v })}
              valueKey="jumlah"
              labelKey="tahun"
            />
          )}
          <div style={{ width: '100%', height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={form.pertumbuhan5Tahun || []} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="tahun" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="jumlah" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        {/* Tingkat Pendidikan Detail */}
        <SectionCard icon={BarChart2} title="Tingkat Pendidikan (Progress Bars & Pie)" color="#3b82f6">
          {isAdmin && (
            <ArrayEditor
              label="Tingkat Pendidikan (Nama, Jumlah, Persen)"
              data={form.pendidikanDetail || [
                { label: 'SD / Sederajat', value: 1250, pct: 23 },
                { label: 'SMP / Sederajat', value: 1180, pct: 22 },
                { label: 'SMA / Sederajat', value: 1520, pct: 28 },
                { label: 'Diploma (D1-D3)', value: 410, pct: 8 },
                { label: 'Sarjana (S1)', value: 880, pct: 16 },
                { label: 'Pascasarjana (S2/S3)', value: 220, pct: 4 }
              ]}
              onChange={v => setForm({ ...form, pendidikanDetail: v })}
              valueKey="value"
              extraKey="pct"
              extraLabel="Persen %"
              labelKey="label"
            />
          )}
        </SectionCard>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))', gap: '1.5rem' }}>
        {/* Mata Pencaharian Detail */}
        <SectionCard icon={UserCheck} title="Mata Pencaharian Utama (Progress Bars & Pie)" color="#f59e0b">
          {isAdmin && (
            <ArrayEditor
              label="Mata Pencaharian (Nama, Jumlah, Persen)"
              data={form.pekerjaanDetail || [
                { label: 'Petani / Buruh Tani', value: 1400, pct: 24 },
                { label: 'Pedagang & UMKM', value: 890, pct: 15 },
                { label: 'Karyawan Swasta', value: 1110, pct: 19 },
                { label: 'Wiraswasta / Jasa', value: 720, pct: 12 },
                { label: 'PNS / TNI / Polri', value: 285, pct: 5 },
                { label: 'Ibu Rumah Tangga / Lainnya', value: 1435, pct: 25 }
              ]}
              onChange={v => setForm({ ...form, pekerjaanDetail: v })}
              valueKey="value"
              extraKey="pct"
              extraLabel="Persen %"
              labelKey="label"
            />
          )}
        </SectionCard>

        {/* BPJS Composition */}
        <SectionCard icon={Heart} title="Komposisi BPJS Kesehatan" color="#ef4444">
          {isAdmin && (
            <ArrayEditor
              label="Komposisi BPJS (Kategori, Jumlah Warga, Persen)"
              data={form.bpjsComposition || [
                { name: 'Aktif KIS', value: 35, pct: 33 },
                { name: 'Aktif Mandiri', value: 35, pct: 33 },
                { name: 'Tidak Aktif', value: 35, pct: 33 }
              ]}
              onChange={v => setForm({ ...form, bpjsComposition: v })}
              valueKey="value"
              extraKey="pct"
              extraLabel="Persen %"
              labelKey="name"
            />
          )}
        </SectionCard>
      </div>
    </div>
  );
}
