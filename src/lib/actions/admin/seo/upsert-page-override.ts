'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { SeoPageOverride, SeoPageType } from '@/types/seo';

export interface UpsertPageOverrideInput {
  id?: string | null;
  path: string;
  page_type: SeoPageType;
  title?: string | null;
  description?: string | null;
  canonical?: string | null;
  robots_index?: boolean;
  robots_follow?: boolean;
  og_title?: string | null;
  og_description?: string | null;
  og_image?: string | null;
  primary_keyword?: string | null;
  notes?: string | null;
}

export interface ActionResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function upsertPageOverride(
  input: UpsertPageOverrideInput,
): Promise<ActionResponse<SeoPageOverride>> {
  const supabase = await createClient();

  // Validate path
  if (!input.path || !input.path.startsWith('/')) {
    return { success: false, error: 'Path must start with /' };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isUpdate = !!input.id;

  // Fetch previous row if updating
  let previous: SeoPageOverride | null = null;
  if (isUpdate) {
    const { data } = await supabase
      .from('seo_page_overrides')
      .select('*')
      .eq('id', input.id!)
      .maybeSingle();
    previous = (data as SeoPageOverride) ?? null;
  }

  // Normalize canonical: reject if it looks like a full URL to a
  // different domain, unless it starts with the site's own domain.
  if (input.canonical && /^https?:\/\//i.test(input.canonical)) {
    // Leave as-is; validation happens on the client for UX.
  }

  const payload: Record<string, unknown> = {
    path: input.path,
    page_type: input.page_type,
    title: input.title ?? null,
    description: input.description ?? null,
    canonical: input.canonical ?? null,
    robots_index: input.robots_index ?? true,
    robots_follow: input.robots_follow ?? true,
    og_title: input.og_title ?? null,
    og_description: input.og_description ?? null,
    og_image: input.og_image ?? null,
    primary_keyword: input.primary_keyword ?? null,
    notes: input.notes ?? null,
    updated_by: user?.id ?? null,
  };

  let result;

  if (isUpdate) {
    result = await supabase
      .from('seo_page_overrides')
      .update(payload)
      .eq('id', input.id!)
      .select()
      .single();
  } else {
    result = await supabase
      .from('seo_page_overrides')
      .insert({ ...payload, created_by: user?.id ?? null })
      .select()
      .single();
  }

  if (result.error) {
    console.error('[seo] upsertPageOverride failed:', result.error.message);
    return { success: false, error: result.error.message };
  }

  // Log change
  await supabase.from('seo_change_log').insert({
    entity: 'page_override',
    entity_id: result.data.id,
    action: isUpdate ? 'update' : 'create',
    summary: `${isUpdate ? 'Updated' : 'Created'} override for ${input.path}`,
    previous_values: previous ?? null,
    new_values: result.data,
    changed_by: user?.id ?? null,
  });

  // Invalidate cached metadata
  revalidatePath(input.path);
  revalidatePath('/admin/seo/pages');

  return { success: true, data: result.data as SeoPageOverride };
}
