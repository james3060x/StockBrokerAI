
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.48.1';

let supabaseInstance: SupabaseClient | null = null;

export const getStoredConfig = () => {
  try {
    const config = localStorage.getItem('sb_cloud_config');
    return config ? JSON.parse(config) : null;
  } catch {
    return null;
  }
};

const getEnv = (key: string): string => {
  try {
    return (process.env as any)[key] || '';
  } catch {
    return '';
  }
};

// 优先级：1. localStorage (手动配置) > 2. process.env (部署配置)
const initClient = () => {
  const stored = getStoredConfig();
  const url = stored?.url || getEnv('NEXT_PUBLIC_SUPABASE_URL');
  const key = stored?.key || getEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY');

  if (url && key) {
    supabaseInstance = createClient(url, key);
  } else {
    supabaseInstance = null;
  }
};

initClient();

export const supabase = () => supabaseInstance;

export const isSupabaseEnabled = (): boolean => {
  return !!supabaseInstance;
};

export const updateSupabaseConfig = (url: string, key: string) => {
  localStorage.setItem('sb_cloud_config', JSON.stringify({ url, key }));
  initClient();
  return !!supabaseInstance;
};

export const clearSupabaseConfig = () => {
  localStorage.removeItem('sb_cloud_config');
  supabaseInstance = null;
};
