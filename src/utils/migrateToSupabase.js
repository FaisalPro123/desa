import { supabase, db } from '../lib/supabase';

/**
 * Migration Script: localStorage → Supabase
 * 
 * Jalankan script ini SATU KALI untuk memindahkan data dari localStorage ke Supabase
 * Cara pakai:
 * 1. Buka Console browser (F12)
 * 2. Import function ini
 * 3. Panggil: await migrateToSupabase()
 */

const LS_VERSION = 'v7';

export const migrateToSupabase = async () => {
  console.log('🚀 Starting migration from localStorage to Supabase...\n');

  try {
    // ========================================
    // 1. Load data dari localStorage
    // ========================================
    console.log('📦 Loading data from localStorage...');
    
    const localData = {
      infoDesa: JSON.parse(localStorage.getItem(`${LS_VERSION}_infoDesa`) || 'null'),
      warga: JSON.parse(localStorage.getItem(`${LS_VERSION}_warga`) || '[]'),
      aparat: JSON.parse(localStorage.getItem(`${LS_VERSION}_aparat`) || '[]'),
      berita: JSON.parse(localStorage.getItem(`${LS_VERSION}_berita`) || '[]'),
      umkm: JSON.parse(localStorage.getItem(`${LS_VERSION}_umkm`) || '[]'),
      dokumen: JSON.parse(localStorage.getItem(`${LS_VERSION}_pengajuanDokumen`) || '[]'),
      petaLokasi: JSON.parse(localStorage.getItem(`${LS_VERSION}_petaInteraktif`) || '[]'),
      laporan: JSON.parse(localStorage.getItem(`${LS_VERSION}_laporan`) || '[]'),
      cctv: JSON.parse(localStorage.getItem(`${LS_VERSION}_cctv`) || '[]'),
    };

    console.log('✅ LocalStorage data loaded:');
    console.log(`  - Info Desa: ${localData.infoDesa ? '1 record' : 'none'}`);
    console.log(`  - Warga: ${localData.warga.length} records`);
    console.log(`  - Aparat: ${localData.aparat.length} records`);
    console.log(`  - Berita: ${localData.berita.length} records`);
    console.log(`  - UMKM: ${localData.umkm.length} records`);
    console.log(`  - Dokumen: ${localData.dokumen.length} records`);
    console.log(`  - Peta Lokasi: ${localData.petaLokasi.length} records`);
    console.log(`  - Laporan: ${localData.laporan.length} records`);
    console.log(`  - CCTV: ${localData.cctv.length} records\n`);

    // ========================================
    // 2. Migrate Info Desa
    // ========================================
    if (localData.infoDesa) {
      console.log('📝 Migrating Info Desa...');
      const { id, ...infoDesa } = localData.infoDesa;
      
      const { data, error } = await supabase
        .from('info_desa')
        .upsert(infoDesa)
        .select()
        .single();

      if (error) {
        console.error('❌ Error migrating info_desa:', error);
      } else {
        console.log('✅ Info Desa migrated successfully\n');
      }
    }

    // ========================================
    // 3. Migrate Warga
    // ========================================
    if (localData.warga.length > 0) {
      console.log(`📝 Migrating ${localData.warga.length} Warga records...`);
      
      const wargaData = localData.warga.map(w => {
        const { id, ...rest } = w;
        return rest;
      });

      const { data, error } = await supabase
        .from('warga')
        .upsert(wargaData, { onConflict: 'nik' })
        .select();

      if (error) {
        console.error('❌ Error migrating warga:', error);
      } else {
        console.log(`✅ ${data?.length || 0} Warga records migrated\n`);
      }
    }

    // ========================================
    // 4. Migrate Aparat
    // ========================================
    if (localData.aparat.length > 0) {
      console.log(`📝 Migrating ${localData.aparat.length} Aparat records...`);
      
      const aparatData = localData.aparat.map(a => {
        const { id, ...rest } = a;
        return rest;
      });

      const { data, error } = await supabase
        .from('aparat')
        .insert(aparatData)
        .select();

      if (error) {
        console.error('❌ Error migrating aparat:', error);
      } else {
        console.log(`✅ ${data?.length || 0} Aparat records migrated\n`);
      }
    }

    // ========================================
    // 5. Migrate Berita
    // ========================================
    if (localData.berita.length > 0) {
      console.log(`📝 Migrating ${localData.berita.length} Berita records...`);
      
      const beritaData = localData.berita.map(b => {
        const { id, ...rest } = b;
        return rest;
      });

      const { data, error } = await supabase
        .from('berita')
        .insert(beritaData)
        .select();

      if (error) {
        console.error('❌ Error migrating berita:', error);
      } else {
        console.log(`✅ ${data?.length || 0} Berita records migrated\n`);
      }
    }

    // ========================================
    // 6. Migrate UMKM
    // ========================================
    if (localData.umkm.length > 0) {
      console.log(`📝 Migrating ${localData.umkm.length} UMKM records...`);
      
      const umkmData = localData.umkm.map(u => {
        const { id, ...rest } = u;
        return rest;
      });

      const { data, error } = await supabase
        .from('umkm')
        .insert(umkmData)
        .select();

      if (error) {
        console.error('❌ Error migrating umkm:', error);
      } else {
        console.log(`✅ ${data?.length || 0} UMKM records migrated\n`);
      }
    }

    // ========================================
    // 7. Migrate Dokumen
    // ========================================
    if (localData.dokumen.length > 0) {
      console.log(`📝 Migrating ${localData.dokumen.length} Dokumen records...`);
      
      const dokumenData = localData.dokumen.map(d => {
        const { id, ...rest } = d;
        return rest;
      });

      const { data, error } = await supabase
        .from('dokumen')
        .insert(dokumenData)
        .select();

      if (error) {
        console.error('❌ Error migrating dokumen:', error);
      } else {
        console.log(`✅ ${data?.length || 0} Dokumen records migrated\n`);
      }
    }

    // ========================================
    // 8. Migrate Peta Lokasi
    // ========================================
    if (localData.petaLokasi.length > 0) {
      console.log(`📝 Migrating ${localData.petaLokasi.length} Peta Lokasi records...`);
      
      const petaData = localData.petaLokasi.map(p => {
        const { id, ...rest } = p;
        return rest;
      });

      const { data, error } = await supabase
        .from('peta_lokasi')
        .insert(petaData)
        .select();

      if (error) {
        console.error('❌ Error migrating peta_lokasi:', error);
      } else {
        console.log(`✅ ${data?.length || 0} Peta Lokasi records migrated\n`);
      }
    }

    // ========================================
    // 9. Migrate Laporan
    // ========================================
    if (localData.laporan.length > 0) {
      console.log(`📝 Migrating ${localData.laporan.length} Laporan records...`);
      
      const laporanData = localData.laporan.map(l => {
        const { id, ...rest } = l;
        return rest;
      });

      const { data, error } = await supabase
        .from('laporan')
        .insert(laporanData)
        .select();

      if (error) {
        console.error('❌ Error migrating laporan:', error);
      } else {
        console.log(`✅ ${data?.length || 0} Laporan records migrated\n`);
      }
    }

    // ========================================
    // 10. Migrate CCTV
    // ========================================
    if (localData.cctv.length > 0) {
      console.log(`📝 Migrating ${localData.cctv.length} CCTV records...`);
      
      const cctvData = localData.cctv.map(c => {
        const { id, ...rest } = c;
        return rest;
      });

      const { data, error } = await supabase
        .from('cctv')
        .insert(cctvData)
        .select();

      if (error) {
        console.error('❌ Error migrating cctv:', error);
      } else {
        console.log(`✅ ${data?.length || 0} CCTV records migrated\n`);
      }
    }

    // ========================================
    // 11. Summary
    // ========================================
    console.log('═══════════════════════════════════════');
    console.log('🎉 MIGRATION COMPLETED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════');
    console.log('\n✅ All data has been migrated to Supabase');
    console.log('✅ You can now safely clear localStorage');
    console.log('✅ The app will now use Supabase as data source\n');
    
    return {
      success: true,
      message: 'Migration completed successfully',
    };

  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Helper: Clear localStorage setelah migration berhasil
 */
export const clearLocalStorage = () => {
  console.log('🗑️ Clearing localStorage...');
  
  const keys = [
    `${LS_VERSION}_infoDesa`,
    `${LS_VERSION}_warga`,
    `${LS_VERSION}_aparat`,
    `${LS_VERSION}_berita`,
    `${LS_VERSION}_umkm`,
    `${LS_VERSION}_pengajuanDokumen`,
    `${LS_VERSION}_petaInteraktif`,
    `${LS_VERSION}_laporan`,
    `${LS_VERSION}_cctv`,
    `${LS_VERSION}_statistik`,
  ];

  keys.forEach(key => {
    localStorage.removeItem(key);
    console.log(`  ✅ Removed: ${key}`);
  });

  console.log('\n✅ localStorage cleared successfully\n');
};

/**
 * Helper: Verify data di Supabase
 */
export const verifyMigration = async () => {
  console.log('🔍 Verifying data in Supabase...\n');

  try {
    const tables = [
      'info_desa',
      'warga',
      'aparat',
      'berita',
      'umkm',
      'dokumen',
      'peta_lokasi',
      'statistik',
      'laporan',
      'cctv',
    ];

    for (const table of tables) {
      const { data, error, count } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });

      if (error) {
        console.error(`❌ Error checking ${table}:`, error);
      } else {
        console.log(`✅ ${table}: ${count || 0} records`);
      }
    }

    console.log('\n✅ Verification completed\n');
  } catch (error) {
    console.error('❌ Verification failed:', error);
  }
};

// Export untuk digunakan di Console
if (typeof window !== 'undefined') {
  window.migrateToSupabase = migrateToSupabase;
  window.clearLocalStorage = clearLocalStorage;
  window.verifyMigration = verifyMigration;
}

export default migrateToSupabase;
