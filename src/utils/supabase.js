import { createClient } from '@supabase/supabase-js';

// ─────────────────────────────────────────────────────────────
// Credentials: env vars > localStorage override
// ─────────────────────────────────────────────────────────────
const getSupabaseConfig = () => {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  const localUrl = typeof window !== 'undefined'
    ? (localStorage.getItem('desa_supabase_url') || '')
    : '';
  const localKey = typeof window !== 'undefined'
    ? (localStorage.getItem('desa_supabase_key') || '')
    : '';

  // localStorage takes priority so admin can override via UI
  const url = localUrl || envUrl;
  const key = localKey || envKey;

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
    console.error('Failed to create Supabase client:', err);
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
  // Force re-create client next time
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

// Keys we DON'T want to sync (auth, temp UI state)
const EXCLUDE_KEYS = new Set(['user', 'accounts', '__version', 'theme']);

function sanitizeForCloud(raw) {
  try {
    const obj = JSON.parse(JSON.stringify(raw)); // deep clone & strip non-serialisable
    EXCLUDE_KEYS.forEach(k => delete obj[k]);
    return obj;
  } catch {
    return {};
  }
}

/**
 * Fetch the latest state from Supabase.
 * Returns the plain JS object stored in `data` column, or null on failure.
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
      // PGRST116 = row not found (normal on first run)
      if (error.code !== 'PGRST116') {
        console.warn('[Supabase] fetch error:', error.message);
      }
      return null;
    }

    return data?.data ?? null;
  } catch (err) {
    console.warn('[Supabase] fetch exception:', err);
    return null;
  }
};

// Debounce: avoid hammering Supabase on every keystroke
let _saveTimer = null;

/**
 * Save the current app state to Supabase (debounced 2 s).
 */
export const saveSupabaseState = (stateData) => {
  const supabase = getSupabaseClient();
  if (!supabase) return; // silently skip if not configured

  if (_saveTimer) clearTimeout(_saveTimer);
  _saveTimer = setTimeout(async () => {
    try {
      const clean = sanitizeForCloud(stateData);
      const { error } = await supabase
        .from('desa_app_state')
        .upsert({ id: ROW_ID, data: clean, updated_at: new Date().toISOString() }, { onConflict: 'id' });

      if (error) console.error('[Supabase] save error:', error.message);
    } catch (err) {
      console.error('[Supabase] save exception:', err);
    }
  }, 2000);
};

/**
 * Subscribe to realtime changes on desa_app_state.
 * Returns an unsubscribe function.
 */
export const subscribeSupabaseState = (onUpdate) => {
  const supabase = getSupabaseClient();
  if (!supabase) return () => {};

  try {
    const channel = supabase
      .channel('desa_state_realtime')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'desa_app_state', filter: `id=eq.${ROW_ID}` },
        (payload) => {
          if (payload.new?.data) onUpdate(payload.new.data);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  } catch (err) {
    console.warn('[Supabase] realtime error:', err);
    return () => {};
  }
};
