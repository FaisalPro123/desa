import { useState, useEffect, useCallback } from 'react';
import { supabase, db } from '../lib/supabase';

/**
 * Custom hook untuk mengambil dan manage data dari Supabase
 * Menggantikan localStorage dengan Supabase database
 */

export const useSupabaseData = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk semua data
  const [infoDesa, setInfoDesa] = useState(null);
  const [warga, setWarga] = useState([]);
  const [aparat, setAparat] = useState([]);
  const [berita, setBerita] = useState([]);
  const [umkm, setUmkm] = useState([]);
  const [dokumen, setDokumen] = useState([]);
  const [petaLokasi, setPetaLokasi] = useState([]);
  const [statistik, setStatistik] = useState(null);
  const [laporan, setLaporan] = useState([]);
  const [cctv, setCctv] = useState([]);

  // ============================================================
  // FETCH DATA - Initial Load
  // ============================================================

  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch semua data secara parallel
      const [
        infoDes,
        warg,
        apar,
        ber,
        umk,
        dok,
        peta,
        stat,
        lap,
        cct,
      ] = await Promise.all([
        db.fetch('info_desa'),
        db.fetch('warga', { order: { column: 'nama', ascending: true } }),
        db.fetch('aparat', { order: { column: 'urutan', ascending: true } }),
        db.fetch('berita', { order: { column: 'tanggal', ascending: false } }),
        db.fetch('umkm', { order: { column: 'nama', ascending: true } }),
        db.fetch('dokumen', { order: { column: 'tanggal_pengajuan', ascending: false } }),
        db.fetch('peta_lokasi'),
        db.fetch('statistik'),
        db.fetch('laporan', { order: { column: 'tanggal_lapor', ascending: false } }),
        db.fetch('cctv'),
      ]);

      // Set state
      setInfoDesa(infoDes[0] || null);
      setWarga(warg);
      setAparat(apar);
      setBerita(ber);
      setUmkm(umk);
      setDokumen(dok);
      setPetaLokasi(peta);
      setStatistik(stat[0] || null);
      setLaporan(lap);
      setCctv(cct);

      setLoading(false);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message);
      setLoading(false);
    }
  }, []);

  // Load data on mount
  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // ============================================================
  // CRUD OPERATIONS - Info Desa
  // ============================================================

  const updateInfoDesa = async (data) => {
    try {
      if (!infoDesa?.id) {
        // Insert baru
        const result = await db.insert('info_desa', data);
        setInfoDesa(result);
        return result;
      } else {
        // Update existing
        const result = await db.update('info_desa', infoDesa.id, data);
        setInfoDesa(result);
        return result;
      }
    } catch (err) {
      console.error('Error updating info desa:', err);
      throw err;
    }
  };

  // ============================================================
  // CRUD OPERATIONS - Warga
  // ============================================================

  const addWarga = async (data) => {
    try {
      const result = await db.insert('warga', data);
      setWarga(prev => [...prev, result].sort((a, b) => a.nama.localeCompare(b.nama)));
      return result;
    } catch (err) {
      console.error('Error adding warga:', err);
      throw err;
    }
  };

  const updateWarga = async (id, data) => {
    try {
      const result = await db.update('warga', id, data);
      setWarga(prev => prev.map(w => w.id === id ? result : w));
      return result;
    } catch (err) {
      console.error('Error updating warga:', err);
      throw err;
    }
  };

  const deleteWarga = async (id) => {
    try {
      await db.delete('warga', id);
      setWarga(prev => prev.filter(w => w.id !== id));
    } catch (err) {
      console.error('Error deleting warga:', err);
      throw err;
    }
  };

  // ============================================================
  // CRUD OPERATIONS - Aparat
  // ============================================================

  const addAparat = async (data) => {
    try {
      const result = await db.insert('aparat', data);
      setAparat(prev => [...prev, result].sort((a, b) => a.urutan - b.urutan));
      return result;
    } catch (err) {
      console.error('Error adding aparat:', err);
      throw err;
    }
  };

  const updateAparat = async (id, data) => {
    try {
      const result = await db.update('aparat', id, data);
      setAparat(prev => prev.map(a => a.id === id ? result : a));
      return result;
    } catch (err) {
      console.error('Error updating aparat:', err);
      throw err;
    }
  };

  const deleteAparat = async (id) => {
    try {
      await db.delete('aparat', id);
      setAparat(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      console.error('Error deleting aparat:', err);
      throw err;
    }
  };

  // ============================================================
  // CRUD OPERATIONS - Berita
  // ============================================================

  const addBerita = async (data) => {
    try {
      const result = await db.insert('berita', data);
      setBerita(prev => [result, ...prev]);
      return result;
    } catch (err) {
      console.error('Error adding berita:', err);
      throw err;
    }
  };

  const updateBerita = async (id, data) => {
    try {
      const result = await db.update('berita', id, data);
      setBerita(prev => prev.map(b => b.id === id ? result : b));
      return result;
    } catch (err) {
      console.error('Error updating berita:', err);
      throw err;
    }
  };

  const deleteBerita = async (id) => {
    try {
      await db.delete('berita', id);
      setBerita(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      console.error('Error deleting berita:', err);
      throw err;
    }
  };

  // ============================================================
  // CRUD OPERATIONS - UMKM
  // ============================================================

  const addUmkm = async (data) => {
    try {
      const result = await db.insert('umkm', data);
      setUmkm(prev => [...prev, result].sort((a, b) => a.nama.localeCompare(b.nama)));
      return result;
    } catch (err) {
      console.error('Error adding umkm:', err);
      throw err;
    }
  };

  const updateUmkm = async (id, data) => {
    try {
      const result = await db.update('umkm', id, data);
      setUmkm(prev => prev.map(u => u.id === id ? result : u));
      return result;
    } catch (err) {
      console.error('Error updating umkm:', err);
      throw err;
    }
  };

  const deleteUmkm = async (id) => {
    try {
      await db.delete('umkm', id);
      setUmkm(prev => prev.filter(u => u.id !== id));
    } catch (err) {
      console.error('Error deleting umkm:', err);
      throw err;
    }
  };

  // ============================================================
  // CRUD OPERATIONS - Dokumen
  // ============================================================

  const addDokumen = async (data) => {
    try {
      const result = await db.insert('dokumen', data);
      setDokumen(prev => [result, ...prev]);
      return result;
    } catch (err) {
      console.error('Error adding dokumen:', err);
      throw err;
    }
  };

  const updateDokumen = async (id, data) => {
    try {
      const result = await db.update('dokumen', id, data);
      setDokumen(prev => prev.map(d => d.id === id ? result : d));
      return result;
    } catch (err) {
      console.error('Error updating dokumen:', err);
      throw err;
    }
  };

  const deleteDokumen = async (id) => {
    try {
      await db.delete('dokumen', id);
      setDokumen(prev => prev.filter(d => d.id !== id));
    } catch (err) {
      console.error('Error deleting dokumen:', err);
      throw err;
    }
  };

  // ============================================================
  // CRUD OPERATIONS - Peta Lokasi
  // ============================================================

  const addPetaLokasi = async (data) => {
    try {
      const result = await db.insert('peta_lokasi', data);
      setPetaLokasi(prev => [...prev, result]);
      return result;
    } catch (err) {
      console.error('Error adding peta lokasi:', err);
      throw err;
    }
  };

  const updatePetaLokasi = async (id, data) => {
    try {
      const result = await db.update('peta_lokasi', id, data);
      setPetaLokasi(prev => prev.map(p => p.id === id ? result : p));
      return result;
    } catch (err) {
      console.error('Error updating peta lokasi:', err);
      throw err;
    }
  };

  const deletePetaLokasi = async (id) => {
    try {
      await db.delete('peta_lokasi', id);
      setPetaLokasi(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      console.error('Error deleting peta lokasi:', err);
      throw err;
    }
  };

  // ============================================================
  // CRUD OPERATIONS - Laporan
  // ============================================================

  const addLaporan = async (data) => {
    try {
      const result = await db.insert('laporan', data);
      setLaporan(prev => [result, ...prev]);
      return result;
    } catch (err) {
      console.error('Error adding laporan:', err);
      throw err;
    }
  };

  const updateLaporan = async (id, data) => {
    try {
      const result = await db.update('laporan', id, data);
      setLaporan(prev => prev.map(l => l.id === id ? result : l));
      return result;
    } catch (err) {
      console.error('Error updating laporan:', err);
      throw err;
    }
  };

  const deleteLaporan = async (id) => {
    try {
      await db.delete('laporan', id);
      setLaporan(prev => prev.filter(l => l.id !== id));
    } catch (err) {
      console.error('Error deleting laporan:', err);
      throw err;
    }
  };

  // ============================================================
  // CRUD OPERATIONS - CCTV
  // ============================================================

  const addCctv = async (data) => {
    try {
      const result = await db.insert('cctv', data);
      setCctv(prev => [...prev, result]);
      return result;
    } catch (err) {
      console.error('Error adding cctv:', err);
      throw err;
    }
  };

  const updateCctv = async (id, data) => {
    try {
      const result = await db.update('cctv', id, data);
      setCctv(prev => prev.map(c => c.id === id ? result : c));
      return result;
    } catch (err) {
      console.error('Error updating cctv:', err);
      throw err;
    }
  };

  const deleteCctv = async (id) => {
    try {
      await db.delete('cctv', id);
      setCctv(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error('Error deleting cctv:', err);
      throw err;
    }
  };

  // ============================================================
  // UPLOAD FILE TO STORAGE
  // ============================================================

  const uploadPhoto = async (file, path) => {
    try {
      const publicUrl = await db.uploadFile('photos', path, file);
      return publicUrl;
    } catch (err) {
      console.error('Error uploading photo:', err);
      throw err;
    }
  };

  const deletePhoto = async (path) => {
    try {
      await db.deleteFile('photos', path);
    } catch (err) {
      console.error('Error deleting photo:', err);
    }
  };

  // ============================================================
  // RETURN
  // ============================================================

  return {
    // State
    loading,
    error,
    infoDesa,
    warga,
    aparat,
    berita,
    umkm,
    dokumen,
    petaLokasi,
    statistik,
    laporan,
    cctv,

    // Actions - Info Desa
    updateInfoDesa,

    // Actions - Warga
    addWarga,
    updateWarga,
    deleteWarga,

    // Actions - Aparat
    addAparat,
    updateAparat,
    deleteAparat,

    // Actions - Berita
    addBerita,
    updateBerita,
    deleteBerita,

    // Actions - UMKM
    addUmkm,
    updateUmkm,
    deleteUmkm,

    // Actions - Dokumen
    addDokumen,
    updateDokumen,
    deleteDokumen,

    // Actions - Peta
    addPetaLokasi,
    updatePetaLokasi,
    deletePetaLokasi,

    // Actions - Laporan
    addLaporan,
    updateLaporan,
    deleteLaporan,

    // Actions - CCTV
    addCctv,
    updateCctv,
    deleteCctv,

    // File Upload
    uploadPhoto,
    deletePhoto,

    // Refresh
    refresh: fetchAllData,
  };
};

export default useSupabaseData;
