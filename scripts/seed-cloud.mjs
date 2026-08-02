#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════
//  PUSH src/data/initialData.js → SUPABASE CLOUD
//  Jalankan: npm run seed:cloud
//
//  Tujuan: menyalin isi file initialData.js (VS Code) ke Supabase
//  cloud. Dipakai untuk seeding awal atau menyinkronkan file →
//  cloud tanpa harus buka browser / deploy.
//
//  Butuh VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY di .env.local.
// ═══════════════════════════════════════════════════════════════

import { DEFAULT_STATE, getFieldSignatures } from '../src/data/initialData.js';
import { createClientFromEnv, ROW_ID, CONTENT_FIELDS } from './sync-data-lib.mjs';

async function main() {
  const sb = createClientFromEnv();

  const payload = {};
  for (const k of CONTENT_FIELDS) payload[k] = DEFAULT_STATE[k];
  payload.__seedSignatures = getFieldSignatures();

  const { error } = await sb
    .from('desa_app_state')
    .upsert({ id: ROW_ID, data: payload, updated_at: new Date().toISOString() }, { onConflict: 'id' });

  if (error) throw new Error('Gagal menyimpan ke Supabase: ' + error.message);
  console.log(`✅ Cloud ter-seed dari src/data/initialData.js (${CONTENT_FIELDS.length} bagian).`);
}

main().catch(e => {
  console.error('❌ Error: ' + e.message);
  process.exit(1);
});
