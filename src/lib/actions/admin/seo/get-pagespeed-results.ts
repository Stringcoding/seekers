// src/lib/actions/admin/seo/get-pagespeed-results.ts
'use server';

import { createClient } from '@/lib/supabase/server';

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
}

// Returns only the latest row per (url, strategy).
export async function getLatestPageSpeedResults(): Promise<PageSpeedResult[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('seo_audit_pagespeed')
    .select('*')
    .order('fetched_at', { ascending: false })
    .limit(200);

  if (error) {
    console.error('[pagespeed] fetch failed:', error.message);
    return [];
  }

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
