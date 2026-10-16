'use server';

import { createClient } from '@/lib/supabase/server';
import type { SeoChangeLogEntry } from '@/types/seo';

export async function getChangeLog(
  limit = 100,
): Promise<SeoChangeLogEntry[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('seo_change_log')
    .select('*')
    .order('changed_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('[seo] getChangeLog failed:', error.message);
    return [];
  }

  return (data ?? []) as SeoChangeLogEntry[];
}
