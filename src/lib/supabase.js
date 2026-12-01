import { createClient } from '@supabase/supabase-js';

// The publishable key is intended for browser use. Never put a service_role key here.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://gnqyihmlyfbsrfubdzoq.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_w1Pm0Cw7vc8pHyU163MdaA_dEo3sh_U';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
export const supabase = isSupabaseConfigured ? createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
}) : null;
