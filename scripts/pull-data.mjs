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
//  Butuh VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY di .env.local.
// ═══════════════════════════════════════════════════════════════

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const envPath = path.join(root, '.env.local');
const dataPath = path.join(root, 'src', 'data', 'initialData.js');

const ROW_ID = 'parakan_state_v1';
const CONTENT_FIELDS = ['aparat','berita','umkm','statistik','infoDesa','pengajuanDokumen','petaAset','dataRW','cctv'];

function loadEnv() {
  const env = {};
  try {
    const raw = fs.readFileSync(envPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)$/i);
      if (!m) continue;
      let val = m[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      env[m[1]] = val;
    }
  } catch { /* .env.local tidak ada */ }
  return env;
}

// Serializer nilai JS agar output rapi seperti format file asli
function serialize(v, indent) {
  const pad = ' '.repeat(indent);
  if (v === null || v === undefined) return 'null';
  if (Array.isArray(v)) {
    if (v.length === 0) return '[]';
    const inner = v.map(x => serialize(x, indent + 2)).join(',\n' + ' '.repeat(indent + 2));
    return `[\n${' '.repeat(indent + 2)}${inner}\n${pad}]`;
  }
  if (typeof v === 'object') {
    const keys = Object.keys(v);
    if (keys.length === 0) return '{}';
    const inner = keys.map(k => `'${k}': ${serialize(v[k], indent + 2)}`).join(',\n' + ' '.repeat(indent + 2));
    return `{\n${' '.repeat(indent + 2)}${inner}\n${pad}}`;
  }
  if (typeof v === 'string') return JSON.stringify(v);
  return String(v);
}

// Cari akhir nilai (objek/array) mulai dari index karakter pertama setelah ':'
function findValueEnd(src, start) {
  let i = start;
  let depth = 0;
  let inStr = null;
  while (i < src.length) {
    const c = src[i];
    if (inStr) {
      if (c === '\\') { i += 2; continue; }
      if (c === inStr) inStr = null;
      i++;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') { inStr = c; i++; continue; }
    if (c === '{' || c === '[') { depth++; i++; continue; }
    if (c === '}' || c === ']') { depth--; i++; if (depth === 0) return i; continue; }
    if (c === '/' && src[i + 1] === '/') { i += 2; while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { i += 2; while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i++; i += 2; continue; }
    i++;
  }
  return src.length;
}

async function main() {
  const env = loadEnv();
  const url = env.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const key = env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
  if (!url || !key) {
    console.error('❌ VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY tidak ditemukan di .env.local.');
    process.exit(1);
  }

  const sb = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await sb.from('desa_app_state').select('data').eq('id', ROW_ID).single();
  if (error) {
    console.error('❌ Gagal mengambil data dari Supabase: ' + error.message);
    process.exit(1);
  }
  const payload = data?.data || {};
  if (!payload || Object.keys(payload).length === 0) {
    console.log('⚠️  Cloud masih kosong — tidak ada data yang ditarik.');
    process.exit(0);
  }

  let src = fs.readFileSync(dataPath, 'utf8');
  let replaced = 0;

  for (const key of CONTENT_FIELDS) {
    if (!(key in payload)) continue;
    const value = payload[key];
    const re = new RegExp('\\n  ' + key + ': ');
    const match = re.exec(src);
    if (!match) {
      console.warn('⚠️  Bagian `' + key + '` tidak ditemukan di initialData.js — dilewati.');
      continue;
    }
    const valueStart = match.index + match[0].length;
    const valueEnd = findValueEnd(src, valueStart);
    const block = '  ' + key + ': ' + serialize(value, 2);
    src = src.slice(0, match.index + 1) + block + src.slice(valueEnd);
    replaced++;
  }

  fs.writeFileSync(dataPath, src);
  console.log(`✅ Pull selesai. ${replaced} bagian diperbarui di src/data/initialData.js dari cloud.`);
  console.log('   Langkah berikutnya: commit & push agar Vercel deploy ikut menampilkan data terbaru.');
}

main().catch(e => {
  console.error('❌ Error: ' + e.message);
  process.exit(1);
});
