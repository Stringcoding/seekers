'use server';

import { createClient } from '@/lib/supabase/server';
import type { SeoSettings } from '@/types/seo';

export async function getSeoSettings(): Promise<SeoSettings | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('seo_settings')
    .select('*')
    .eq('singleton_key', 'global')
    .maybeSingle();

  if (error) {
    console.error('[seo] getSeoSettings failed:', error.message);
    return null;
  }

  return data as SeoSettings | null;
}
