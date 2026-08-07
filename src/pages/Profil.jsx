import {
  MapPin, Users, Calendar, Award, BookOpen, Target, Landmark,
  Maximize2, Map, Building2, Camera, BarChart3,
  Mail, Phone, UserX
} from 'lucide-react';
import PageHeaderPhoto from '../components/PageHeaderPhoto';
import { useApp } from '../context/AppContext';
import InteractiveMap from '../components/InteractiveMap';

import StatistikCharts from "../components/StatistikCharts";

/* ── section header ─────────────────────────────────── */
const SecHead = ({ icon, title, sub, color='#1E7A3C' }) => (
  <div style={{display:'flex',alignItems:'center',gap:12,padding:'18px 22px',borderBottom:'1px solid var(--ph-sechead-border)',background:'var(--ph-sechead-bg)'}}>
    <div style={{width:38,height:38,borderRadius:10,background:`${color}18`,color,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
      {icon}
    </div>
    <div>
      <div style={{fontWeight:700,fontSize:15,color:'var(--ph-sechead-title)'}}>{title}</div>
      {sub && <div style={{fontSize:12,color:'var(--ph-sechead-sub)',marginTop:2}}>{sub}</div>}
    </div>
  </div>
);

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════ */
const Profil = () => {
  const { infoDesa, statistik, warga, aparat } = useApp();
  const d = infoDesa || {};
  const s = statistik || {};

  /* ── derive stats: prioritaskan data statistik admin s ─────────────── */
  const total   = s.totalPenduduk || warga.length || 0;
  const lk      = s.lakiLaki  || warga.filter(w=>w.jenis_kelamin==='Laki-laki').length   || 0;
  const pr      = s.perempuan || warga.filter(w=>w.jenis_kelamin==='Perempuan').length   || 0;
  const curYear = new Date().getFullYear();
  const getAge  = w => curYear - parseInt(w.tanggal_lahir?.split('-')[0]||'1990');
  const anak    = s.usia?.find(u=>u.label?.includes('0-14'))?.value || warga.filter(w=>getAge(w)<18).length;
  const dewasa  = s.usia?.find(u=>u.label?.includes('15-64'))?.value || warga.filter(w=>getAge(w)>=18&&getAge(w)<60).length;
  const lansia  = s.usia?.find(u=>u.label?.includes('65+'))?.value || warga.filter(w=>getAge(w)>=60).length;
  const kk      = s.kk || Math.floor(total/4);

  const sortedAparat = [...(aparat || [])].sort(
    (a, b) => (a.rank || a.urutan || 99) - (b.rank || b.urutan || 99)
  );


  /* ── education from admin s.pendidikan ───────────────────────── */
  const pendData = (s.pendidikan || s.pendidikanDetail || []).map(p => ({
    name: p.label || p.tingkat || '',
    value: p.value || p.jumlah || 0
  }));

  /* ── jobs from admin s.pekerjaan ────────────────────────────── */
  const jobData = (s.pekerjaan || s.pekerjaanDetail || []).map(p => ({
    name: p.label || p.jenis || '',
    value: p.value || p.jumlah || 0
  }));

  /* ── age group bar from admin s.usia ──────────────────────── */
  const ageData = (s.usia && s.usia.length > 0)
    ? s.usia.map(u => ({ name: u.label, value: u.value }))
    : [
        { name:'Anak (0-14)',    value: anak },
        { name:'Dewasa (15-64)', value: dewasa },
        { name:'Lansia (65+)',   value: lansia },
      ];

  /* ── pertumbuhan from admin s.pertumbuhan ────────────────── */
  const growthBase = (s.pertumbuhan || s.pertumbuhan5Tahun || []);
  const growthData = growthBase.map(g=>({
    tahun: g.tahun,
    'Total Penduduk': g.jumlah,
    'Laki-laki': Math.round(g.jumlah*(lk/Math.max(total,1))),
    'Perempuan':  Math.round(g.jumlah*(pr/Math.max(total,1))),
  }));

  /* ── kesehatan ──────────────────────────────────── */
  const kes = s.kesehatan || {};

  return (
<>

<style>{`
/* ── profil page ── */
.profil-page{width:100%;min-height:100vh;background:transparent}
.profil-pg-body{width:100%;padding:40px 20px 80px}
.profil-pg-container{width:100%;max-width:1200px;margin:0 auto}
.profil-layout{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:22px;align-items:start}
.profil-main{display:flex;flex-direction:column;gap:22px;min-width:0}
.profil-sidebar{display:flex;flex-direction:column;gap:18px}
/* ── card ── */
.pc{background:#fff;border-radius:18px;overflow:hidden;border:1px solid #DBE7DB;box-shadow:0 6px 22px rgba(42,35,27,.06)}
/* ── identitas ── */
.id-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
.id-item{display:flex;align-items:center;gap:12px;padding:14px;border-radius:12px;background:#F0F6F0;border:1px solid #E2ECE2}
.id-ico{width:38px;height:38px;border-radius:9px;display:flex;align-items:center;justify-content:center;background:#EAF5EA;color:#1E7A3C;flex-shrink:0}
.id-item label{display:block;color:#5F6F63;font-size:11px;margin-bottom:3px}
.id-item p{margin:0;color:#1E3327;font-size:14px;font-weight:700}
/* ── sejarah visi misi ── */
.sv-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:26px;align-items:start}
.sv-col{display:flex;flex-direction:column;gap:26px;min-width:0}
.sejarah-box{padding:22px;border-radius:14px;background:linear-gradient(135deg,#FDF6EC,#EAF5EA);border:1px solid #E3D5B8}
.sv-tag{display:flex;align-items:center;gap:7px;color:#1E7A3C;font-weight:700;margin-bottom:12px;font-size:13px;text-transform:uppercase;letter-spacing:.05em}
.sejarah-text{margin:0;color:#3A4A3E;line-height:1.95;white-space:pre-line;font-size:15px;text-align:justify}
.visi-box{padding:22px;border-radius:14px;background:linear-gradient(135deg,#EFF6EA,#FBF3E6);border:1px solid #E3D5B8}
.visi-tag{display:flex;align-items:center;gap:7px;color:#1E7A3C;font-weight:700;margin-bottom:12px;font-size:13px;text-transform:uppercase;letter-spacing:.05em}
.visi-text{margin:0;color:#3A4A3E;line-height:1.9;font-size:15px;text-align:justify}
.misi-block{margin:0}
.misi-block h3{display:flex;align-items:center;gap:7px;margin:0 0 16px;color:#1E3327;font-size:16px}
.misi-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start}
.misi-list{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px}
.misi-list li{display:flex;align-items:flex-start;gap:10px;color:#3A4A3E;line-height:1.65;font-size:14px;padding:12px;border-radius:10px;background:#F0F6F0;border:1px solid #E2ECE2}
.misi-num{width:24px;height:24px;border-radius:50%;background:#1E7A3C;color:white;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0;margin-top:1px}
/* ── sidebar ── */
.sw{background:#fff;border:1px solid #DBE7DB;border-radius:16px;overflow:hidden;box-shadow:0 4px 14px rgba(42,35,27,.05)}
.sw-head{display:flex;align-items:center;gap:8px;padding:15px 18px;background:#F0F6F0;border-bottom:1px solid #E2ECE2;color:#1E3327;font-weight:700;font-size:13px}
.sw-head svg{color:#1E7A3C}
.sw-body{padding:14px 18px}
.sw-row{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #E5EFE5}
.sw-row:last-child{border-bottom:none}
.sw-label{color:#5F6F63;font-size:12px}
.sw-val{color:#1E3327;font-size:12px;font-weight:700;text-align:right}
.sw-grad{padding:22px;background:linear-gradient(135deg,#1E7A3C,#8C5A2B);color:white}
.sw-grad-ico{width:46px;height:46px;border-radius:12px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;margin-bottom:13px}
.sw-grad p{margin:0;line-height:1.7;font-size:13px}
.koor-box{display:flex;justify-content:space-between;align-items:center;padding:10px;margin-bottom:8px;background:#F0F6F0;border-radius:9px}
.koor-box:last-child{margin-bottom:0}
.koor-box strong{font-size:12px;color:#5F6F63}
.koor-box span{font-size:12px;font-weight:700;color:#1E3327}
/* ── peta ── */
.peta-stat-body{padding:0}
.peta-fbar{display:flex;flex-wrap:wrap;gap:8px;padding:16px 20px;background:#F0F6F0;border-bottom:1px solid #DDE8DC}
.pfbtn{display:flex;align-items:center;gap:7px;padding:9px 14px;border:1px solid #CFDFCE;border-radius:9px;background:white;color:#5F6F63;cursor:pointer;font-weight:600;font-size:13px;transition:.2s}
.pfbtn.active{background:#1E7A3C;border-color:#1E7A3C;color:white}
.peta-con{width:100%;height:min(640px,82vh);min-height:480px;overflow:hidden;border-radius:0}
.peta-leg{display:flex;flex-wrap:wrap;gap:16px;padding:16px 20px;background:white}
.leg-item{display:flex;align-items:center;gap:7px;font-size:12px;color:#3A4A3E}
.leg-dot{width:11px;height:11px;border-radius:50%}
/* ── stats dashboard ── */
.ov-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px;margin-bottom:22px}
.charts-wrap{display:flex;flex-direction:column;gap:22px}
.charts-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:22px}
.chart-box{background:#fff;border-radius:16px;overflow:hidden;border:1px solid #DBE7DB;box-shadow:0 4px 14px rgba(42,35,27,.05)}
.chart-box.full{grid-column:1/-1}
.chart-body{padding:20px}
/* ── progress bars section ── */
.two-col{display:grid;grid-template-columns:1fr 1fr;gap:32px}
/* ── responsive ── */
@media(max-width:900px){
  .profil-layout{grid-template-columns:1fr}
  .profil-sidebar{display:grid;grid-template-columns:repeat(2,1fr)}
  .sw-grad{grid-column:span 2}
  .sv-grid{grid-template-columns:1fr}
}
@media(max-width:640px){
  .profil-pg-body{padding:20px 12px 50px}
  .id-grid{grid-template-columns:1fr}
  .profil-sidebar{display:flex}
  .sw-grad{grid-column:auto}
  .peta-con{height:auto;min-height:0}
  .charts-row{grid-template-columns:1fr}
  .two-col{grid-template-columns:1fr}
  .misi-grid{grid-template-columns:1fr;gap:14px}
}
`}</style>

<div className="profil-page">
  <PageHeaderPhoto
    badgeIcon={<Landmark size={14}/>}
    title="Profil Desa"
    subtitle={`Informasi lengkap tentang ${d.nama||'Desa'}`}
  />
  <div className="profil-pg-body">
    <div className="profil-pg-container profil-layout">

      {/* ─── MAIN COLUMN ─────────────────────────────── */}
      <div className="profil-main">

        {/* IDENTITAS */}
        <div className="pc">
          <SecHead icon={<Landmark size={18}/>} title="Identitas Desa" color="#1E7A3C"/>
          <div style={{padding:'22px'}}>
            <div className="id-grid">
              {[
                {ico:<Landmark size={16}/>, label:'Nama Desa',        val:d.nama},
                {ico:<MapPin size={16}/>,   label:'Kecamatan',         val:d.kecamatan},
                {ico:<MapPin size={16}/>,   label:'Kota/Kabupaten',    val:d.kota},
                {ico:<MapPin size={16}/>,   label:'Provinsi',          val:d.provinsi},
                {ico:<Calendar size={16}/>, label:'Tahun Berdiri',     val:d.tahunBerdiri},
                {ico:<Users size={16}/>,    label:'Jumlah Penduduk',
                  val:total?`${Number(total).toLocaleString('id-ID')} Jiwa`:'-'},
              ].map((item,i)=>(
                <div className="id-item" key={i}>
                  <div className="id-ico">{item.ico}</div>
                  <div>
                    <label>{item.label}</label>
                    <p>{item.val||'-'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* SEJARAH / VISI & MISI */}
        <div className="pc">
          <SecHead icon={<BookOpen size={18}/>} title="Sejarah, Visi & Misi" color="#1E7A3C"/>
          <div style={{padding:'22px'}}>
            <div className="sv-grid">
              <div className="sv-col">
                <div className="sejarah-box">
                  <div className="sv-tag"><BookOpen size={14}/><span>Sejarah</span></div>
                  <p className="sejarah-text">{d.sejarah||'-'}</p>
                </div>
                <div className="visi-box">
                  <div className="visi-tag"><Award size={14}/><span>Visi</span></div>
                  <p className="visi-text">{d.visi||'-'}</p>
                </div>
              </div>
              <div className="misi-block">
                <h3><Target size={16}/>Misi</h3>
                <div className="misi-grid">
                  {[0,1].map(col=>(
                    <ul className="misi-list" key={col}>
                      {(d.misi||[]).filter((_,i)=>i%2===col).map((item,i)=>(
                        <li key={i}><span className="misi-num">{i*2+col+1}</span><span>{item}</span></li>
                      ))}
                    </ul>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PERANGKAT DESA / ANGGOTA */}
        <div className="pc" id="perangkat-desa">
          <SecHead
            icon={<Users size={18}/>}
            title="Perangkat Desa"
            sub="Struktur organisasi & aparat pemerintah desa Parakan Ciomas"
            color="#2E9E5B"
          />
          <div style={{padding:'22px'}}>
            {sortedAparat.length === 0 ? (
              <div style={{textAlign:'center', padding:'2rem', color:'var(--stat-muted)'}}>
                <UserX size={40} style={{marginBottom:'0.5rem', opacity:0.5}} />
                <p>Data perangkat desa belum tersedia.</p>
              </div>
            ) : (
              <div className="members-grid" style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(240px, 1fr))', gap:'1.25rem'}}>
                {sortedAparat.map((m, idx) => {
                  const COLORS = ['#1E7A3C','#2E9E5B','#2E9E5B','#2E9E5B','#0E9F8A','#5C8A44','#10B981'];
                  const color = COLORS[idx % COLORS.length];
                  return (
                    <div key={m.id} className="member-card" style={{background:'var(--stat-card-bg)', borderRadius:14, border:'1px solid var(--stat-border)', overflow:'hidden', boxShadow:'0 3px 12px rgba(0,0,0,0.04)', display:'flex', flexDirection:'column'}}>
                      <div style={{position:'relative', width:'100%', height:200, background:color, overflow:'hidden'}}>
                        {m.foto ? (
                          <img
                            src={m.foto}
                            alt={m.nama}
                            style={{width:'100%', height:'100%', objectFit:'cover'}}
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                        ) : (
                          <div style={{display:'flex', alignItems:'center', justifyContent:'center', height:'100%', fontSize:'2.5rem', fontWeight:800, color:'#fff'}}>
                            {(m.nama || 'A')[0].toUpperCase()}
                          </div>
                        )}
                        <span style={{position:'absolute', bottom:10, left:10, right:10, background:'rgba(15,23,42,0.85)', backdropFilter:'blur(4px)', color:'#fff', fontSize:11, fontWeight:700, padding:'4px 10px', borderRadius:20, textAlign:'center'}}>
                          {m.jabatan}
                        </span>
                      </div>
                      <div style={{padding:16, flex:1, display:'flex', flexDirection:'column', justifyContent:'space-between'}}>
                        <div>
                          <h4 style={{margin:'0 0 4px', fontSize:14, fontWeight:700, color:'var(--stat-heading)'}}>{m.nama}</h4>
                          <p style={{margin:0, fontSize:12, color, fontWeight:600}}>{m.jabatan}</p>
                        </div>
                        <div style={{marginTop:12, paddingTop:10, borderTop:'1px solid var(--stat-border-soft)', display:'flex', flexDirection:'column', gap:6, fontSize:11, color:'var(--stat-muted)'}}>
                          {m.email && (
                            <div style={{display:'flex', alignItems:'center', gap:6}}>
                              <Mail size={12} style={{color}} />
                              <span style={{overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{m.email}</span>
                            </div>
                          )}
                          {m.telp && (
                            <div style={{display:'flex', alignItems:'center', gap:6}}>
                              <Phone size={12} style={{color}} />
                              <span>{m.telp}</span>
                            </div>
                          )}
                          {m.nip && (
                            <div style={{fontSize:10, color:'var(--stat-faint)', marginTop:2}}>
                              NIP: {m.nip}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>



        {/* ══════════════════════════════════════════════
            STATISTIK KEPENDUDUKAN - FULL DASHBOARD
        ══════════════════════════════════════════════ */}
        <div className="pc">
          <SecHead
            icon={<BarChart3 size={18}/>}
            title="Statistik Kependudukan"
            sub={`Data real-time dari ${total} warga tercatat`}
            color="#1E7A3C"
          />
          <div style={{padding:'22px'}}>

            {/* ── Overview numbers ── */}
            <StatistikCharts
    lk={lk}
    pr={pr}
    growthData={growthData}
    pendData={pendData}
    jobData={jobData}
    ageData={ageData}
/>
          </div>{/* end card-body */}
        </div>{/* end stats card */}


        {/* ── PETA INTERAKTIF ── */}
        <div className="pc peta-statistik-card">
          <SecHead icon={<Map size={18}/>}
            title="Peta Statistik Wilayah"
            sub={`Peta interaktif batas wilayah, fasilitas umum dan CCTV Desa ${d.nama||''}`}
            color="#0E9F8A"/>
          <div className="peta-stat-body">
            <div className="peta-fbar">
              <button className="pfbtn active" type="button"><Map size={15}/>Batas RW / RT</button>
              <button className="pfbtn active" type="button"><Building2 size={15}/>Fasilitas</button>
              <button className="pfbtn active" type="button"><Camera size={15}/>CCTV</button>
            </div>
            <div className="peta-con">
              <InteractiveMap/>
            </div>
            <div className="peta-leg">
              <div className="leg-item"><span className="leg-dot" style={{background:'#3b82f6'}}/> Batas Wilayah</div>
              <div className="leg-item"><span className="leg-dot" style={{background:'#06b6d4'}}/> Fasilitas Umum</div>
              <div className="leg-item"><span className="leg-dot" style={{background:'#2E9E5B'}}/> CCTV</div>
              <div className="leg-item"><span className="leg-dot" style={{background:'#ef4444'}}/> Status Darurat</div>
            </div>
          </div>
        </div>

      </div>{/* end profil-main */}


      {/* ─── SIDEBAR ─────────────────────────────────── */}
      <aside className="profil-sidebar">

        {/* Data Wilayah */}
        <div className="sw">
          <div className="sw-head"><Maximize2 size={14}/><span>Data Wilayah</span></div>
          <div className="sw-body">
            {[
              ['Luas Wilayah', d.luas||'-'],
              ['Kode Pos',     d.kodePos||'-'],
              ['Kepala Desa',  d.kepala||'-'],
              ['Penduduk',     total?`${Number(total).toLocaleString('id-ID')} Jiwa`:'-'],
              ['KK',           kk?`${Number(kk).toLocaleString('id-ID')} KK`:'-'],
            ].map(([l,v])=>(
              <div className="sw-row" key={l}>
                <span className="sw-label">{l}</span>
                <span className="sw-val">{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Batas Wilayah */}
        <div className="sw">
          <div className="sw-head"><MapPin size={14}/><span>Batas Wilayah</span></div>
          <div className="sw-body">
            {[['Utara',d.batasDesa?.utara],['Selatan',d.batasDesa?.selatan],
              ['Timur',d.batasDesa?.timur],['Barat',d.batasDesa?.barat]].map(([a,v])=>(
              <div className="sw-row" key={a}>
                <span className="sw-label">{a}</span>
                <span className="sw-val">{v||'-'}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Info gradient */}
        <div className="sw sw-grad">
          <div className="sw-grad-ico"><Award size={24}/></div>
          <p>Berdiri sejak <strong>{d.tahunBerdiri||'-'}</strong>, desa ini terus berkembang dengan semangat gotong royong.</p>
        </div>

        {/* Koordinat */}
        <div className="sw">
          <div className="sw-head"><MapPin size={14}/><span>Koordinat Desa</span></div>
          <div className="sw-body">
            <div className="koor-box"><strong>Latitude</strong><span>{d.koordinat?.lat||'-'}</span></div>
            <div className="koor-box"><strong>Longitude</strong><span>{d.koordinat?.lng||'-'}</span></div>
          </div>
        </div>

        {/* Ringkasan Statistik Sidebar */}
        {total>0 && (
          <div className="sw">
            <div className="sw-head"><BarChart3 size={14}/><span>Ringkasan Statistik</span></div>
            <div className="sw-body">
              {[
                ['Laki-laki', `${lk} jiwa (${((lk/Math.max(total,1))*100).toFixed(0)}%)`],
                ['Perempuan', `${pr} jiwa (${((pr/Math.max(total,1))*100).toFixed(0)}%)`],
                ['Usia Produktif', `${dewasa} jiwa`],
                ['Anak-anak', `${anak} jiwa`],
                ['Lansia', `${lansia} jiwa`],
                ...(kes.bpjs?[['BPJS Kesehatan', `${Number(kes.bpjs).toLocaleString('id-ID')} jiwa`]]:[]),
                ...(s.infrastruktur?.sekolah?[['Sekolah', `${s.infrastruktur.sekolah} unit`]]:[]),
                ...(s.infrastruktur?.posyandu?[['Posyandu', `${s.infrastruktur.posyandu} unit`]]:[]),
              ].map(([l,v])=>(
                <div className="sw-row" key={l}>
                  <span className="sw-label">{l}</span>
                  <span className="sw-val">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </aside>

    </div>{/* end profil-layout */}
  </div>{/* end profil-pg-body */}
</div>{/* end profil-page */}

</>
  );
};

export default Profil;
