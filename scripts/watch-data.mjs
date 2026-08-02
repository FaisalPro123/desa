#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════
//  WATCH DATA CLOUD → src/data/initialData.js  (OTOMATIS)
//  Jalankan: npm run watch:data   (biarkan terminal tetap terbuka)
//
//  Tujuan: saat Anda mengubah data lewat halaman admin (browser),
//  perubahan itu tersimpan di Supabase cloud. Script ini memantau
//  cloud dan menulis perubahan ke src/data/initialData.js di VS Code
//  secara otomatis, tanpa perlu menjalankan perintah manual.
//
//  Cara kerja:
//  - Cek cloud tiap 10 detik (ubah dengan env POLL_MS).
//  - Jika cloud berubah → file ikut diperbarui.
//  - Jika Anda sedang mengedit initialData.js sendiri di VS Code,
//    file Anda dihormati (tidak ditimpa) sampai Anda berhenti.
//
//  Setelah file diperbarui: commit & push agar Vercel deploy ikut.
//
//  Butuh VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY di .env.local.
// ═══════════════════════════════════════════════════════════════

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { root, dataPath, CONTENT_FIELDS, createClientFromEnv, fetchPayload, applyPayload } from './sync-data-lib.mjs';

const POLL_MS = Number(process.env.POLL_MS || 10000);
const STATE_PATH = path.join(root, 'scripts', '.watch-state.json');

function loadState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
  } catch {
    return null;
  }
}

function saveState(state) {
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2));
}

function hash(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function hashFile() {
  return hash(fs.readFileSync(dataPath, 'utf8'));
}

function hashPayload(payload) {
  const obj = {};
  for (const k of CONTENT_FIELDS) obj[k] = payload[k];
  return hash(JSON.stringify(obj));
}

async function poll(sb) {
  const payload = await fetchPayload(sb);
  if (!payload) return 'empty';

  const fileHash = hashFile();
  const cloudHash = hashPayload(payload);
  const state = loadState();

  // Pertama kali dijalankan: buat garis dasar saja, jangan menimpa apa pun.
  if (!state) {
    saveState({ fileHash, cloudHash });
    return 'baseline';
  }

  // File sedang diubah manual di VS Code → hormati, jangan timpa.
  if (state.fileHash !== fileHash) {
    saveState({ fileHash, cloudHash });
    return 'skip-user-edit';
  }

  // Cloud tidak berubah → tidak ada yang dilakukan.
  if (state.cloudHash === cloudHash) return 'no-change';

  // Cloud berubah (edit admin) dan file tidak disentuh → tarik ke file.
  let src = fs.readFileSync(dataPath, 'utf8');
  const result = applyPayload(src, payload);
  fs.writeFileSync(dataPath, result.src);
  saveState({ fileHash: hashFile(), cloudHash });
  return { replaced: result.replaced };
}

async function main() {
  const sb = createClientFromEnv();
  console.log('👀 Watch data aktif — menunggu perubahan admin di cloud (cek tiap ' + (POLL_MS / 1000) + ' detik).');
  console.log('   Tekan Ctrl+C untuk berhenti. Perubahan akan ditulis ke src/data/initialData.js otomatis.');

  let lastLog = '';
  for (;;) {
    try {
      const res = await poll(sb);
      if (res === 'no-change') {
        lastLog = 'no-change';
      } else if (res === 'empty') {
        if (lastLog !== 'empty') { console.log('⚠️  Cloud masih kosong — belum ada data untuk ditarik.'); lastLog = 'empty'; }
      } else if (res === 'baseline') {
        if (lastLog !== 'baseline') { console.log('ℹ️  Menyiapkan baseline. Edit admin berikutnya akan otomatis ditarik ke file.'); lastLog = 'baseline'; }
      } else if (res === 'skip-user-edit') {
        if (lastLog !== 'skip') { console.log('ℹ️  File diedit manual di VS Code — edit Anda dihormati (tidak ditimpa).'); lastLog = 'skip'; }
      } else {
        console.log('✅ Data admin ditarik ke src/data/initialData.js (' + res.replaced + ' bagian). Commit & push untuk Vercel deploy.');
        lastLog = 'pulled';
      }
    } catch (e) {
      if (lastLog !== 'err') { console.error('⚠️  ' + e.message); lastLog = 'err'; }
    }
    await new Promise(r => setTimeout(r, POLL_MS));
  }
}

main().catch(e => {
  console.error('❌ Error: ' + e.message);
  process.exit(1);
});
