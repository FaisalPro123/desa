import { createClient } from '@supabase/supabase-js';

// ─────────────────────────────────────────────────────────────
// BUG FIX #1 & #2:
// Priority: env vars (Vercel) FIRST, localStorage (admin UI override) SECOND.
// Di Vercel, localStorage selalu kosong utk pengunjung baru → env vars wajib jadi sumber utama.
// ─────────────────────────────────────────────────────────────
const getSupabaseConfig = () => {
  // 1. Env vars (diset di Vercel Dashboard → Settings → Environment Variables)
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  // 2. localStorage override (hanya untuk admin yang login via Admin Settings UI)
  const localUrl = typeof window !== 'undefined'
    ? (localStorage.getItem('desa_supabase_url') || '')
    : '';
  const localKey = typeof window !== 'undefined'
    ? (localStorage.getItem('desa_supabase_key') || '')
    : '';

  // BENAR: env vars dulu, localStorage sebagai override opsional
  const url = envUrl || localUrl;
  const key = envKey || localKey;

  return { url, key, isConfigured: Boolean(url && key) };
};

let cachedClient = null;
let currentConfigKey = '';

export const getSupabaseClient = () => {
  const { url, key, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return null;

  const configKey = `${url}::${key}`;
  if (cachedClient && currentConfigKey === configKey) return cachedClient;

  try {
    cachedClient = createClient(url, key, {
      auth: { persistSession: false },
    });
    currentConfigKey = configKey;
    return cachedClient;
  } catch (err) {
    console.error('[Supabase] Failed to create client:', err);
    return null;
  }
};

export const setSupabaseCredentials = (url, key) => {
  if (typeof window === 'undefined') return;
  if (url && key) {
    localStorage.setItem('desa_supabase_url', url.trim());
    localStorage.setItem('desa_supabase_key', key.trim());
  } else {
    localStorage.removeItem('desa_supabase_url');
    localStorage.removeItem('desa_supabase_key');
  }
  cachedClient = null;
  currentConfigKey = '';
};

export const getSupabaseStatus = () => {
  const { isConfigured, url } = getSupabaseConfig();
  return { isConfigured, url };
};

// ─────────────────────────────────────────────────────────────
// Single-row state storage — table: desa_app_state
// ─────────────────────────────────────────────────────────────
const ROW_ID = 'parakan_state_v1';

// Keys yang TIDAK di-sync ke cloud (sensitif / UI state)
const EXCLUDE_KEYS = new Set(['user', 'accounts', '__version', 'theme']);

function sanitizeForCloud(raw) {
  try {
    const obj = JSON.parse(JSON.stringify(raw));
    EXCLUDE_KEYS.forEach(k => delete obj[k]);
    return obj;
  } catch {
    return {};
  }
}

/**
 * Fetch state dari Supabase.
 * Returns object atau null jika gagal/tidak ada data.
 */
export const fetchSupabaseState = async () => {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from('desa_app_state')
      .select('data, updated_at')
      .eq('id', ROW_ID)
      .single();

    if (error) {
      if (error.code !== 'PGRST116') {
        // PGRST116 = row not found (normal saat pertama kali)
        console.warn('[Supabase] fetch error:', error.message);
      }
      return null;
    }

    // Jika data di Supabase masih kosong {} abaikan saja
    if (!data?.data || Object.keys(data.data).length === 0) return null;

    return data.data;
  } catch (err) {
    console.warn('[Supabase] fetch exception:', err);
    return null;
  }
};

// Debounce timer — hindari spam save saat user ketik
let _saveTimer = null;
// BUG FIX #3: flag untuk tidak save sampai initial fetch selesai
let _initialFetchDone = false;

export const markInitialFetchDone = () => {
  _initialFetchDone = true;
};

/**
 * Save state ke Supabase (debounced 2.5 detik).
 * BUG FIX #3: Diabaikan sampai initial fetch selesai agar tidak overwrite data cloud.
 * @param {object} stateData - state to save
 * @param {boolean} force - bypass debounce dan initialFetch guard (untuk manual sync)
 */
export const saveSupabaseState = (stateData, force = false) => {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  // Jangan save sebelum fetch initial selesai kecuali force=true
  if (!_initialFetchDone && !force) return false;

  if (_saveTimer) clearTimeout(_saveTimer);

  const doSave = async () => {
    try {
      const clean = sanitizeForCloud(stateData);
      if (!clean.aparat && !clean.berita && !clean.umkm) return false;

      const { error } = await supabase
        .from('desa_app_state')
        .upsert(
          { id: ROW_ID, data: clean, updated_at: new Date().toISOString() },
          { onConflict: 'id' }
        );

      if (error) {
        console.error('[Supabase] save error:', error.message);
        return false;
      }
      return true;
    } catch (err) {
      console.error('[Supabase] save exception:', err);
      return false;
    }
  };

  if (force) {
    return doSave();
  }

  _saveTimer = setTimeout(doSave, 2500);
  return true;
};

/**
 * Subscribe ke realtime changes pada desa_app_state.
 * Returns unsubscribe function.
 */
export const subscribeSupabaseState = (onUpdate) => {
  const supabase = getSupabaseClient();
  if (!supabase) return () => {};

  try {
    const channel = supabase
      .channel('desa_state_realtime')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'desa_app_state',
          filter: `id=eq.${ROW_ID}`,
        },
        (payload) => {
          if (payload.new?.data && Object.keys(payload.new.data).length > 0) {
            onUpdate(payload.new.data);
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  } catch (err) {
    console.warn('[Supabase] realtime subscribe error:', err);
    return () => {};
  }
};
