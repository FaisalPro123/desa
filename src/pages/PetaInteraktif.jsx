import InteractiveMap from '../components/InteractiveMap';
import PageHeaderPhoto from '../components/PageHeaderPhoto';
import { MapPin, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import '../styles/interactive-map.css';

const PetaWilayah = () => {
  const { infoDesa = {} } = useApp();

  return (
    <div className="sp-page" style={{ paddingTop: '75px', paddingBottom: '40px', background: 'transparent', minHeight: '100vh', color: '#1E3327' }}>
      <PageHeaderPhoto
        title={`Peta Digital ${infoDesa.nama || 'Desa Parakan Ciomas'}`}
        subtitle="Batas Administrasi RW, Fasilitas Umum, CCTV, Titik Alarm Warga, dan Infrastruktur Terintegrasi"
      />

      <div className="sp-container peta-page-container" style={{ marginTop: '1.25rem', maxWidth: '1360px', margin: '1.25rem auto 0 auto' }}>
        {/* Map Sub-header */}
        <div style={{
          background: 'linear-gradient(90deg, #FBF6EC, #EAF5EA)',
          borderRadius: '14px',
          padding: '1rem 1.25rem',
          marginBottom: '1rem',
          boxShadow: '0 4px 20px rgba(140,90,43,0.12)',
          border: '1px solid #E3D5B8',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.8rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: '#EAF5EA',
              color: '#1E7A3C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <MapPin size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#14532D' }}>
                Peta Spasial Digital & Alarm Darurat
              </h3>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#5F6F63' }}>
                Gunakan panel kiri untuk mengatur layer RW, alarm darurat, dan pencarian fasilitas. Klik pin untuk melihat detail info.
              </p>
            </div>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: 'rgba(30,122,60,0.12)',
            color: '#1E7A3C',
            padding: '0.35rem 0.8rem',
            borderRadius: '20px',
            fontSize: '0.8rem',
            fontWeight: 700,
            border: '1px solid rgba(30,122,60,0.35)'
          }}>
            <ShieldCheck size={15} /> Status Wilayah Kondusif
          </div>
        </div>

        {/* Live Fixed Interactive Map */}
        <InteractiveMap height="640px" />
      </div>
    </div>
  );
};

export default PetaWilayah;