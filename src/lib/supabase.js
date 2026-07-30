/**
 * ⚠️  REDIRECT FILE — jangan tambah createClient() di sini!
 *
 * Seluruh project hanya boleh punya SATU Supabase client instance.
 * Semua import dari 'src/lib/supabase' diarahkan ke utils/supabase
 * yang merupakan single source of truth.
 *
 * Alasan: dua file yang masing-masing memanggil createClient() dengan
 * credentials berbeda menyebabkan:
 *  - "Multiple GoTrueClient instances" warning
 *  - Request ke project Supabase yang salah / lama
 *  - Realtime WebSocket connect ke URL yang keliru
 */

export { getSupabaseClient as supabase, getSupabaseClient, getSupabaseStatus } from '../utils/supabase';

// db helper — thin wrappers yang pakai satu client yang sama
import { getSupabaseClient } from '../utils/supabase';

const getClient = () => {
  const c = getSupabaseClient();
  if (!c) throw new Error('[Supabase] Client belum dikonfigurasi. Set VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY.');
  return c;
};

export const db = {
  async fetch(table, options = {}) {
    try {
      const supabase = getClient();
      let query = supabase.from(table).select(options.select || '*');
      if (options.eq) Object.entries(options.eq).forEach(([k, v]) => { query = query.eq(k, v); });
      if (options.order) query = query.order(options.order.column, { ascending: options.order.ascending ?? true });
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    } catch (e) { console.error(`[db.fetch] ${table}:`, e); return []; }
  },

  async insert(table, data) {
    const { data: r, error } = await getClient().from(table).insert(data).select().single();
    if (error) throw error;
    return r;
  },

  async update(table, id, data) {
    const { data: r, error } = await getClient().from(table).update(data).eq('id', id).select().single();
    if (error) throw error;
    return r;
  },

  async delete(table, id) {
    const { error } = await getClient().from(table).delete().eq('id', id);
    if (error) throw error;
    return true;
  },

  async uploadFile(bucket, path, file) {
    const supabase = getClient();
    const { error } = await supabase.storage.from(bucket).upload(path, file, { cacheControl: '3600', upsert: true });
    if (error) throw error;
    const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(path);
    return publicUrl;
  },

  async deleteFile(bucket, path) {
    try {
      const { error } = await getClient().storage.from(bucket).remove([path]);
      if (error) throw error;
      return true;
    } catch { return false; }
  },
};

export default getSupabaseClient;
