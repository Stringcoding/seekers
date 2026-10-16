'use server';

import { createClient } from '@/lib/supabase/server';
import type { SeoRedirect } from '@/types/seo';

export async function getRedirects(): Promise<SeoRedirect[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('seo_redirects')
    .select('*')
    .is('deleted_at', null)
    .order('source_path', { ascending: true });

  if (error) {
    console.error('[seo-redirects] getRedirects failed:', error.message);
    return [];
  }

  return (data ?? []) as SeoRedirect[];
}
