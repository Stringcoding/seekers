// src/lib/actions/admin/seo/run-pagespeed-audit.ts
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/constants/site';
import { fetchPageSpeed, type PsiStrategy } from '@/lib/seo/pagespeed';

export interface RunPageSpeedResponse {
  success: boolean;
  processed?: number;
  errors?: number;
  skipped?: number;
  error?: string;
  noKey?: boolean;
}

// ------------------------------------------------------------
// URLs to check. Edit this list to add/remove audited pages.
// ------------------------------------------------------------
const TARGET_PATHS = [
  '/',
  '/jobs',
  '/jobs/worldwide',
  '/academy',
  '/academy/courses',
];

const STRATEGIES: PsiStrategy[] = ['mobile', 'desktop'];

function normalize(url: string): string {
  try {
    const u = new URL(url);
    u.hash = '';
    let out = u.toString();
    if (out.endsWith('/') && u.pathname !== '/') out = out.slice(0, -1);
    return out;
  } catch {
    return url;
  }
}

export async function runPageSpeedAudit(): Promise<RunPageSpeedResponse> {
  const supabase = await createClient();

  // ----------------------------------------------------------
  // Admin check
  // ----------------------------------------------------------
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false, error: 'Not authenticated.' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_admin')
    .eq('id', user.id)
    .maybeSingle();

  const isAdmin =
    profile?.role === 'admin' ||
    profile?.role === 'super_admin' ||
    profile?.is_admin === true;

  if (!isAdmin) return { success: false, error: 'Admin access required.' };

  // ----------------------------------------------------------
  // Graceful no-op if key missing
  // ----------------------------------------------------------
  if (!process.env.PAGESPEED_API_KEY) {
    return {
      success: false,
      noKey: true,
      error:
        'PAGESPEED_API_KEY is not configured. Add it to environment variables and redeploy.',
    };
  }

  // ----------------------------------------------------------
  // Run checks
  // ----------------------------------------------------------
  const urls = TARGET_PATHS.map((p) => `${SITE_URL}${p}`);

  let processed = 0;
  let errors = 0;
  let skipped = 0;

  for (const url of urls) {
    for (const strategy of STRATEGIES) {
      const result = await fetchPageSpeed(url, strategy);

      if (result.status === 'no_key') {
        skipped++;
        continue;
      }

      const row = {
        url,
        normalized_url: normalize(url),
        strategy,
        fetched_at: new Date().toISOString(),
        lighthouse_performance: result.performance ?? null,
        lighthouse_accessibility: result.accessibility ?? null,
        lighthouse_best_practices: result.bestPractices ?? null,
        lighthouse_seo: result.seo ?? null,
        lcp_ms: result.lcpMs ?? null,
        cls: result.cls ?? null,
        inp_ms: result.inpMs ?? null,
        tbt_ms: result.tbtMs ?? null,
        fcp_ms: result.fcpMs ?? null,
        speed_index_ms: result.speedIndexMs ?? null,
        field_lcp_ms: result.fieldLcpMs ?? null,
        field_cls: result.fieldCls ?? null,
        field_inp_ms: result.fieldInpMs ?? null,
        field_category: result.fieldCategory ?? null,
        fetch_status: result.status,
        error_message: result.errorMessage ?? null,
        raw_response: result.raw ?? null,
      };

      const { error: insertErr } = await supabase
        .from('seo_audit_pagespeed')
        .insert(row);

      if (insertErr) {
        console.error('[pagespeed-audit] insert failed:', insertErr.message);
        errors++;
      } else if (result.status === 'error') {
        errors++;
      } else {
        processed++;
      }

      // Small delay — PSI rate limits are strict for unauthenticated usage
      await new Promise((r) => setTimeout(r, 400));
    }
  }

  revalidatePath('/admin/seo/audits');

  return { success: true, processed, errors, skipped };
}
