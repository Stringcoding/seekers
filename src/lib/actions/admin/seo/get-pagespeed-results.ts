// src/lib/actions/admin/seo/get-pagespeed-results.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface PageSpeedResult {
  id: string;
  url: string;
  normalized_url: string;
  strategy: 'mobile' | 'desktop';
  fetched_at: string;
  lighthouse_performance: number | null;
  lighthouse_accessibility: number | null;
  lighthouse_best_practices: number | null;
  lighthouse_seo: number | null;
  lcp_ms: number | null;
  cls: number | null;
  inp_ms: number | null;
  tbt_ms: number | null;
  fcp_ms: number | null;
  speed_index_ms: number | null;
  field_lcp_ms: number | null;
  field_cls: number | null;
  field_inp_ms: number | null;
  field_category: string | null;
  fetch_status: string;
  error_message: string | null;
  resolved: boolean;
  resolved_at: string | null;
  resolved_note: string | null;
}

export interface ActionResponse {
  success: boolean;
  error?: string;
  count?: number;
}

// ------------------------------------------------------------
// READ
// ------------------------------------------------------------

export async function getLatestPageSpeedResults(): Promise<PageSpeedResult[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('seo_audit_pagespeed')
    .select('*')
    .order('fetched_at', { ascending: false })
    .limit(500);

  if (error) {
    console.error('[pagespeed] fetch failed:', error.message);
    return [];
  }

  // Latest per (url, strategy) — prefer unresolved but keep resolved if
  // it's the most recent for that pair.
  const seen = new Set<string>();
  const latest: PageSpeedResult[] = [];

  for (const row of data ?? []) {
    const key = `${row.normalized_url}::${row.strategy}`;
    if (seen.has(key)) continue;
    seen.add(key);
    latest.push(row as PageSpeedResult);
  }

  return latest;
}

export async function getPageSpeedLastRun(): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('seo_audit_pagespeed')
    .select('fetched_at')
    .order('fetched_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return data?.fetched_at ?? null;
}

// ------------------------------------------------------------
// RESOLUTION WORKFLOW
// ------------------------------------------------------------

export async function resolvePageSpeedResult(
  id: string,
  note?: string,
): Promise<ActionResponse> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Not authenticated.' };

  const { error } = await supabase
    .from('seo_audit_pagespeed')
    .update({
      resolved: true,
      resolved_at: new Date().toISOString(),
      resolved_by: user.id,
      resolved_note: note ?? null,
    })
    .eq('id', id);

  if (error) {
    console.error('[pagespeed] resolve failed:', error.message);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/seo/audits');
  return { success: true };
}

export async function unresolvePageSpeedResult(
  id: string,
): Promise<ActionResponse> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Not authenticated.' };

  const { error } = await supabase
    .from('seo_audit_pagespeed')
    .update({
      resolved: false,
      resolved_at: null,
      resolved_by: null,
      resolved_note: null,
    })
    .eq('id', id);

  if (error) return { success: false, error: error.message };

  revalidatePath('/admin/seo/audits');
  return { success: true };
}

// ------------------------------------------------------------
// CLEANUP / DELETE
// ------------------------------------------------------------

export async function cleanupPageSpeedResults(
  keepPerPair = 5,
): Promise<ActionResponse> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Not authenticated.' };

  const { data, error } = await supabase.rpc('cleanup_old_pagespeed_results', {
    keep_per_pair: keepPerPair,
  });

  if (error) {
    console.error('[pagespeed] cleanup failed:', error.message);
    return { success: false, error: error.message };
  }

  revalidatePath('/admin/seo/audits');
  return { success: true, count: typeof data === 'number' ? data : 0 };
}

export async function clearAllPageSpeedResults(): Promise<ActionResponse> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Not authenticated.' };

  const { error } = await supabase
    .from('seo_audit_pagespeed')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');

  if (error) return { success: false, error: error.message };

  revalidatePath('/admin/seo/audits');
  return { success: true };
}
