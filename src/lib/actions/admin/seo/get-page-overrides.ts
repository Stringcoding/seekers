'use server';

import { createClient } from '@/lib/supabase/server';
import type { SeoPageOverride, SeoPageType } from '@/types/seo';

export interface GetPageOverridesOptions {
  page_type?: SeoPageType;
  search?: string;
}

export async function getPageOverrides(
  options: GetPageOverridesOptions = {},
): Promise<SeoPageOverride[]> {
  const supabase = await createClient();

  let query = supabase
    .from('seo_page_overrides')
    .select('*')
    .is('deleted_at', null)
    .order('path', { ascending: true });

  if (options.page_type) {
    query = query.eq('page_type', options.page_type);
  }

  if (options.search?.trim()) {
    const safe = options.search.trim().replace(/[%_]/g, '').slice(0, 100);
    query = query.or(`path.ilike.%${safe}%,title.ilike.%${safe}%`);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[seo] getPageOverrides failed:', error.message);
    return [];
  }

  return (data ?? []) as SeoPageOverride[];
}

export async function getPageOverrideByPath(
  path: string,
): Promise<SeoPageOverride | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('seo_page_overrides')
    .select('*')
    .eq('path', path)
    .is('deleted_at', null)
    .maybeSingle();

  if (error) {
    console.error('[seo] getPageOverrideByPath failed:', error.message);
    return null;
  }

  return (data ?? null) as SeoPageOverride | null;
}
