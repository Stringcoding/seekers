// src/lib/actions/admin/seo/capture-snapshot.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { fingerprintIssues, fingerprintLinks } from '@/lib/seo/fingerprint';
import { computeSeoHealthScore } from '@/lib/seo/score';

export interface CaptureSnapshotResponse {
  success: boolean;
  snapshotId?: string;
  score?: number;
  error?: string;
  alreadyExists?: boolean;
}

interface CaptureOptions {
  runId?: string | null;
  captureType?: 'auto' | 'manual' | 'partial';
  notes?: string;
}

export async function captureSnapshot(
  options: CaptureOptions = {},
): Promise<CaptureSnapshotResponse> {
  const { runId = null, captureType = 'manual', notes } = options;
  const supabase = await createClient();

  // ------------------------------------------------------------
  // Auth
  // ------------------------------------------------------------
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

  // ------------------------------------------------------------
  // Idempotency — one snapshot per run
  // ------------------------------------------------------------
  if (runId) {
    const { data: existing } = await supabase
      .from('seo_audit_snapshots')
      .select('id, seo_health_score')
      .eq('run_id', runId)
      .maybeSingle();

    if (existing) {
      return {
        success: true,
        snapshotId: existing.id,
        score: existing.seo_health_score,
        alreadyExists: true,
      };
    }
  }

  // ------------------------------------------------------------
  // Gather data
  // ------------------------------------------------------------

  // 1. Open issues (excluding broken-link findings to avoid double-count)
  const { data: openIssues } = await supabase
    .from('seo_audit_results')
    .select('id, category, severity, issue, path, details')
    .eq('resolved', false);

  const issues = openIssues ?? [];

  // Severity counts — unique fingerprints only
  const issueFingerprints = fingerprintIssues(
    issues.map((i) => ({
      id: i.id,
      category: i.category,
      severity: i.severity,
      issue: i.issue,
      path: i.path,
      details: i.details as Record<string, unknown> | null,
    })),
  );

  // Count unique fingerprints per severity
  const seenPerSeverity: Record<string, Set<string>> = {
    critical: new Set(),
    high: new Set(),
    medium: new Set(),
    low: new Set(),
  };

  for (const i of issues) {
    const sev = i.severity as keyof typeof seenPerSeverity;
    if (!seenPerSeverity[sev]) continue;
    const fp = issueFingerprints.find((f) =>
      f.includes(
        ((i.details as Record<string, unknown> | null)?.check as string) ??
          '',
      ),
    );
    // Simpler: build fp directly
    const check =
      ((i.details as Record<string, unknown> | null)?.check as string) ??
      'unknown';
    const path = i.path ?? 'agg';
    seenPerSeverity[sev].add(`${check}::${path}`);
  }

  const criticalCount = seenPerSeverity.critical.size;
  const highCount = seenPerSeverity.high.size;
  const mediumCount = seenPerSeverity.medium.size;
  const lowCount = seenPerSeverity.low.size;

  // 2. Broken links (latest crawl run only)
  let brokenLinkCount = 0;
  let linkFingerprints: string[] = [];
  let crawlFailureCount = 0;
  let failedUrls = 0;
  let crawledUrls = 0;
  let totalUrls = 0;

  const effectiveRunId = runId ?? (await getLatestCompletedRunId(supabase));

  if (effectiveRunId) {
    const { data: brokenLinks } = await supabase
      .from('seo_crawl_links')
      .select('target_url, normalized_target, category')
      .eq('run_id', effectiveRunId)
      .eq('category', 'broken');

    const links = brokenLinks ?? [];
    linkFingerprints = fingerprintLinks(
      links.map((l) => ({
        target_url: l.target_url,
        normalized_target: l.normalized_target,
        category: l.category,
      })),
    );
    brokenLinkCount = linkFingerprints.length;

    const { data: run } = await supabase
      .from('seo_crawl_runs')
      .select('total_urls, processed_urls, failed_urls')
      .eq('id', effectiveRunId)
      .maybeSingle();

    if (run) {
      totalUrls = run.total_urls ?? 0;
      crawledUrls = run.processed_urls ?? 0;
      failedUrls = run.failed_urls ?? 0;
      crawlFailureCount = failedUrls;
    }
  }

  // 3. PageSpeed average (mobile strategy only — the one Google indexes from)
  const { data: psiRows } = await supabase
    .from('seo_audit_pagespeed')
    .select('lighthouse_performance')
    .eq('strategy', 'mobile')
    .not('lighthouse_performance', 'is', null);

  let pagespeedAvgScore: number | null = null;
  if (psiRows && psiRows.length > 0) {
    const valid = psiRows
      .map((r) => r.lighthouse_performance)
      .filter((v): v is number => typeof v === 'number');
    if (valid.length > 0) {
      pagespeedAvgScore =
        valid.reduce((s, v) => s + v, 0) / valid.length;
    }
  }

  // ------------------------------------------------------------
  // Compute score
  // ------------------------------------------------------------
  const breakdown = computeSeoHealthScore({
    criticalCount,
    highCount,
    mediumCount,
    lowCount,
    brokenLinkCount,
    crawlFailureCount,
    pagespeedAvgScore,
  });

  // ------------------------------------------------------------
  // Insert snapshot
  // ------------------------------------------------------------
  const { data: snapshot, error: insertErr } = await supabase
    .from('seo_audit_snapshots')
    .insert({
      run_id: effectiveRunId,
      capture_type: captureType,
      seo_health_score: breakdown.finalScore,
      formula_version: breakdown.formulaVersion,
      score_breakdown: breakdown,
      total_urls: totalUrls,
      crawled_urls: crawledUrls,
      failed_urls: failedUrls,
      critical_count: criticalCount,
      high_count: highCount,
      medium_count: mediumCount,
      low_count: lowCount,
      broken_link_count: brokenLinkCount,
      crawl_failure_count: crawlFailureCount,
      pagespeed_avg_score: pagespeedAvgScore,
      issue_fingerprints: issueFingerprints,
      link_fingerprints: linkFingerprints,
      notes: notes ?? null,
      captured_by: user.id,
    })
    .select('id, seo_health_score')
    .single();

  if (insertErr) {
    console.error('[snapshot] insert failed:', insertErr.message);
    return { success: false, error: insertErr.message };
  }

  revalidatePath('/admin/seo/audits');

  return {
    success: true,
    snapshotId: snapshot.id,
    score: snapshot.seo_health_score,
  };
}

// ------------------------------------------------------------
// Helper — get most recently completed crawl run
// ------------------------------------------------------------
async function getLatestCompletedRunId(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<string | null> {
  const { data } = await supabase
    .from('seo_crawl_runs')
    .select('id')
    .eq('status', 'completed')
    .order('completed_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return data?.id ?? null;
}
