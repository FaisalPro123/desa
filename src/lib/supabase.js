import { createClient } from '@supabase/supabase-js';

// BUG FIX #2: Jangan pakai fallback string literal — jika env var tidak ada,
// kembalikan null agar consumer bisa handle gracefully.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Guard: jangan buat client jika credentials tidak ada
const isConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: true },
      db: { schema: 'public' },
      global: { headers: { 'x-application-name': 'desa-profile' } },
    })
  : null;

// Helper functions untuk operasi database
export const db = {
  async fetch(table, options = {}) {
    if (!supabase) return [];
    try {
      let query = supabase.from(table).select(options.select || '*');
      if (options.eq) {
        Object.entries(options.eq).forEach(([key, value]) => {
          query = query.eq(key, value);
        });
      }
      if (options.order) {
        query = query.order(options.order.column, { ascending: options.order.ascending ?? true });
      }
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error(`Error fetching from ${table}:`, error);
      return [];
    }
  },

  async insert(table, data) {
    if (!supabase) throw new Error('Supabase not configured');
    try {
      const { data: result, error } = await supabase
        .from(table).insert(data).select().single();
      if (error) throw error;
      return result;
    } catch (error) {
      console.error(`Error inserting to ${table}:`, error);
      throw error;
    }
  },

  async update(table, id, data) {
    if (!supabase) throw new Error('Supabase not configured');
    try {
      const { data: result, error } = await supabase
        .from(table).update(data).eq('id', id).select().single();
      if (error) throw error;
      return result;
    } catch (error) {
      console.error(`Error updating ${table}:`, error);
      throw error;
    }
  },

  async delete(table, id) {
    if (!supabase) throw new Error('Supabase not configured');
    try {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
      return true;
    } catch (error) {
      console.error(`Error deleting from ${table}:`, error);
      throw error;
    }
  },

  async uploadFile(bucket, path, file) {
    if (!supabase) throw new Error('Supabase not configured');
    try {
      const { error } = await supabase.storage
        .from(bucket).upload(path, file, { cacheControl: '3600', upsert: true });
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(path);
      return publicUrl;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  },

  async deleteFile(bucket, path) {
    if (!supabase) return false;
    try {
      const { error } = await supabase.storage.from(bucket).remove([path]);
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  },
};

export default supabase;
