'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { SeoSettings } from '@/types/seo';

export interface UpdateSeoSettingsInput {
  site_title?: string | null;
  title_template?: string | null;
  site_description?: string | null;
  canonical_domain?: string | null;
  default_og_image?: string | null;
  twitter_handle?: string | null;
  organization_name?: string | null;
  organization_logo?: string | null;
  default_robots?: string | null;
  notes?: string | null;
}

export interface ActionResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function updateSeoSettings(
  input: UpdateSeoSettingsInput,
): Promise<ActionResponse<SeoSettings>> {
  const supabase = await createClient();

  // Read current row for change log
  const { data: previous } = await supabase
    .from('seo_settings')
    .select('*')
    .eq('singleton_key', 'global')
    .maybeSingle();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('seo_settings')
    .update({
      ...input,
      updated_by: user?.id ?? null,
    })
    .eq('singleton_key', 'global')
    .select()
    .single();

  if (error) {
    console.error('[seo] updateSeoSettings failed:', error.message);
    return { success: false, error: error.message };
  }

  // Log change
  await supabase.from('seo_change_log').insert({
    entity: 'settings',
    entity_id: data.id,
    action: 'update',
    summary: 'Updated global SEO settings',
    previous_values: previous ?? null,
    new_values: data,
    changed_by: user?.id ?? null,
  });

  // Invalidate cached pages so public metadata refreshes
  revalidatePath('/', 'layout');

  return { success: true, data: data as SeoSettings };
}
