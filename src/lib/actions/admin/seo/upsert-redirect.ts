'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { invalidateRedirectsCache } from '@/lib/seo/redirects-cache';
import type { SeoRedirect } from '@/types/seo';

export interface UpsertRedirectInput {
  id?: string | null;
  source_path: string;
  destination_path: string;
  status_code?: 301 | 302 | 307 | 308;
  is_active?: boolean;
  notes?: string | null;
}

export interface ActionResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

const VALID_STATUS = new Set([301, 302, 307, 308]);

function validate(input: UpsertRedirectInput): string | null {
  const src = input.source_path?.trim() ?? '';
  const dst = input.destination_path?.trim() ?? '';

  if (!src) return 'Source path is required.';
  if (!src.startsWith('/')) return 'Source path must start with /.';
  if (src.includes('://')) return 'Source path must not contain a scheme.';
  if (src.length > 500) return 'Source path is too long.';

  if (!dst) return 'Destination path is required.';
  if (dst.length > 500) return 'Destination path is too long.';

  // Destination may be internal (/foo) or absolute (https://...)
  const isInternal = dst.startsWith('/');
  const isAbsolute = /^https?:\/\//i.test(dst);
  if (!isInternal && !isAbsolute) {
    return 'Destination must start with / or https://.';
  }

  // Prevent self-loop
  if (src === dst) return 'Source and destination must differ.';

  if (input.status_code && !VALID_STATUS.has(input.status_code)) {
    return `Invalid status code ${input.status_code}.`;
  }

  return null;
}

export async function upsertRedirect(
  input: UpsertRedirectInput,
): Promise<ActionResponse<SeoRedirect>> {
  const validationError = validate(input);
  if (validationError) {
    return { success: false, error: validationError };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isUpdate = !!input.id;

  // Fetch previous for change log
  let previous: SeoRedirect | null = null;
  if (isUpdate) {
    const { data } = await supabase
      .from('seo_redirects')
      .select('*')
      .eq('id', input.id!)
      .maybeSingle();
    previous = (data as SeoRedirect) ?? null;
  }

  const payload = {
    source_path: input.source_path.trim(),
    destination_path: input.destination_path.trim(),
    status_code: input.status_code ?? 308,
    is_active: input.is_active ?? true,
    notes: input.notes ?? null,
    updated_by: user?.id ?? null,
  };

  let result;

  if (isUpdate) {
    result = await supabase
      .from('seo_redirects')
      .update(payload)
      .eq('id', input.id!)
      .select()
      .single();
  } else {
    result = await supabase
      .from('seo_redirects')
      .insert({ ...payload, created_by: user?.id ?? null })
      .select()
      .single();
  }

  if (result.error) {
    console.error('[seo-redirects] upsert failed:', result.error.message);
    // Unique constraint on source_path
    if (result.error.code === '23505') {
      return {
        success: false,
        error: `A redirect already exists for "${input.source_path}".`,
      };
    }
    return { success: false, error: result.error.message };
  }

  await supabase.from('seo_change_log').insert({
    entity: 'redirect',
    entity_id: result.data.id,
    action: isUpdate ? 'update' : 'create',
    summary: `${isUpdate ? 'Updated' : 'Created'} redirect ${input.source_path} → ${input.destination_path}`,
    previous_values: previous ?? null,
    new_values: result.data,
    changed_by: user?.id ?? null,
  });

  invalidateRedirectsCache();
  revalidatePath('/admin/seo/redirects');

  return { success: true, data: result.data as SeoRedirect };
}
