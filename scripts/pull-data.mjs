#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════
//  TARIK DATA CLOUD → src/data/initialData.js
//  Jalankan: npm run pull:data
//
//  Tujuan: perubahan yang Anda buat lewat halaman admin (browser)
//  tersimpan di Supabase. Perintah ini menarik data tersebut lalu
//  menuliskannya kembali ke src/data/initialData.js di VS Code.
//  Setelah itu: commit & push agar Vercel deploy ikut ter-update.
//
//  Alternatif otomatis: npm run watch:data (menunggu perubahan admin
//  dan menulis ke file secara otomatis).
//
//  Butuh VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY di .env.local.
// ═══════════════════════════════════════════════════════════════

import fs from 'node:fs';
import { createClientFromEnv, fetchPayload, applyPayload, dataPath } from './sync-data-lib.mjs';

async function main() {
  const sb = createClientFromEnv();
  const payload = await fetchPayload(sb);
  if (!payload) {
    console.log('⚠️  Cloud masih kosong — tidak ada data yang ditarik.');
    process.exit(0);
  }

  let src = fs.readFileSync(dataPath, 'utf8');
  const result = applyPayload(src, payload);

  fs.writeFileSync(dataPath, result.src);
  console.log(`✅ Pull selesai. ${result.replaced} bagian diperbarui di src/data/initialData.js dari cloud.`);
  console.log('   Langkah berikutnya: commit & push agar Vercel deploy ikut menampilkan data terbaru.');
}

main().catch(e => {
  console.error('❌ Error: ' + e.message);
  process.exit(1);
});
