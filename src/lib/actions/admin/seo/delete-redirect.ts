'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { invalidateRedirectsCache } from '@/lib/seo/redirects-cache';
import type { SeoRedirect } from '@/types/seo';

export interface ActionResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function deleteRedirect(id: string): Promise<ActionResponse> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: previous } = await supabase
    .from('seo_redirects')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (!previous) {
    return { success: false, error: 'Redirect not found.' };
  }

  const { error } = await supabase
    .from('seo_redirects')
    .update({
      deleted_at: new Date().toISOString(),
      updated_by: user?.id ?? null,
    })
    .eq('id', id);

  if (error) {
    console.error('[seo-redirects] delete failed:', error.message);
    return { success: false, error: error.message };
  }

  await supabase.from('seo_change_log').insert({
    entity: 'redirect',
    entity_id: id,
    action: 'delete',
    summary: `Deleted redirect ${(previous as SeoRedirect).source_path}`,
    previous_values: previous as SeoRedirect,
    new_values: null,
    changed_by: user?.id ?? null,
  });

  invalidateRedirectsCache();
  revalidatePath('/admin/seo/redirects');

  return { success: true };
}
