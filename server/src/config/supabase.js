import { createClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from './env.js';

let supabaseAdmin = null;

function isPublishableOrAnonKey(key) {
  if (!key) return false;
  if (key.startsWith('sb_publishable_')) return true;
  if (key.startsWith('eyJ')) {
    try {
      const payload = JSON.parse(
        Buffer.from(key.split('.')[1] || '', 'base64url').toString('utf8')
      );
      return payload?.role === 'anon';
    } catch {
      return false;
    }
  }
  return false;
}

export function getSupabaseAdmin() {
  if (!isSupabaseConfigured()) {
    const err = new Error(
      'Database is not configured. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.'
    );
    err.status = 503;
    throw err;
  }

  if (isPublishableOrAnonKey(env.supabaseServiceRoleKey)) {
    const err = new Error(
      'SUPABASE_SERVICE_ROLE_KEY is set to a publishable/anon key (sb_publishable_...), which cannot bypass RLS. Replace it in .env with your Supabase Secret key (sb_secret_...) or legacy service_role key from Supabase Project Settings -> API.'
    );
    err.status = 503;
    throw err;
  }

  if (!supabaseAdmin) {
    supabaseAdmin = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return supabaseAdmin;
}
