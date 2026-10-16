'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { SeoPageOverride } from '@/types/seo';

export interface ActionResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function deletePageOverride(
  id: string,
): Promise<ActionResponse> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: previous } = await supabase
    .from('seo_page_overrides')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (!previous) {
    return { success: false, error: 'Override not found' };
  }

  // Soft delete
  const { error } = await supabase
    .from('seo_page_overrides')
    .update({
      deleted_at: new Date().toISOString(),
      updated_by: user?.id ?? null,
    })
    .eq('id', id);

  if (error) {
    console.error('[seo] deletePageOverride failed:', error.message);
    return { success: false, error: error.message };
  }

  await supabase.from('seo_change_log').insert({
    entity: 'page_override',
    entity_id: id,
    action: 'delete',
    summary: `Deleted override for ${(previous as SeoPageOverride).path}`,
    previous_values: previous as SeoPageOverride,
    new_values: null,
    changed_by: user?.id ?? null,
  });

  revalidatePath((previous as SeoPageOverride).path);
  revalidatePath('/admin/seo/pages');

  return { success: true };
}
