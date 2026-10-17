// src/app/api/cron/crawl-seo/route.ts
//
// SEO crawler worker. Processes a batch of pending URLs from the queue
// on each invocation.
//
// Triggered by:
//   - Vercel Cron (auto-sends Authorization: Bearer ${CRON_SECRET})
//   - Manual call with ?secret=${CRON_SECRET} (for admin debugging)
//
// Each invocation:
//   1. Finds the active run (status = running) OR picks up the latest queued run
//   2. Claims up to BATCH_SIZE pending URLs (atomic — safe against overlap)
//   3. Crawls them with concurrency = 5
//   4. Persists results to seo_crawl_pages
//   5. Generates SEO issues into seo_audit_results (same table as Phase A)
//   6. Checks extracted internal links (deduped, batched)
//   7. Updates run progress
//   8. Marks run completed when queue is empty
//   9. Auto-captures a Phase D snapshot on completion
//
// Cron config in Vercel:
//   Path: /api/cron/crawl-seo
//   Schedule: */5 * * * *  (every 5 minutes) — Pro only
//   Hobby: use cron-job.org or manual trigger

import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { crawlBatch, type CrawlPageResult } from '@/lib/seo/crawler';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const BATCH_SIZE = 30;
const CONCURRENCY = 5;
const LINK_CHECK_BATCH = 20;

// ------------------------------------------------------------
// Auth
// ------------------------------------------------------------
function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return process.env.NODE_ENV !== 'production';
  }

  const authHeader = request.headers.get('authorization');
  if (authHeader === `Bearer ${secret}`) return true;

  const url = new URL(request.url);
  const querySecret = url.searchParams.get('secret');
  if (querySecret === secret) return true;

  return false;
}

// ------------------------------------------------------------
// Admin Supabase client (service-role, bypasses RLS)
// ------------------------------------------------------------
function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Missing Supabase service-role env vars.');
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// ------------------------------------------------------------
// Issue generation
// ------------------------------------------------------------
interface GeneratedIssue {
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  issue: string;
  path: string | null;
  details: Record<string, unknown>;
}

function generateIssues(page: CrawlPageResult): GeneratedIssue[] {
  const issues: GeneratedIssue[] = [];
  const path = (() => {
    try {
      return new URL(page.url).pathname;
    } catch {
      return null;
    }
  })();

  const isNoindex = (page.metaRobots ?? '').toLowerCase().includes('noindex');

  if (page.httpStatus !== null && page.httpStatus >= 400) {
    issues.push({
      category: 'technical',
      severity: page.httpStatus >= 500 ? 'critical' : 'high',
      issue: `HTTP ${page.httpStatus} on ${path ?? page.url}`,
      path,
      details: {
        check: 'crawl_http_error',
        url: page.url,
        httpStatus: page.httpStatus,
      },
    });
  }

  if (page.fetchStatus === 'timeout') {
    issues.push({
      category: 'technical',
      severity: 'high',
      issue: `Timeout fetching ${path ?? page.url}`,
      path,
      details: { check: 'crawl_timeout', url: page.url },
    });
  } else if (page.fetchStatus === 'error') {
    issues.push({
      category: 'technical',
      severity: 'high',
      issue: `Crawl error on ${path ?? page.url}: ${page.errorMessage ?? 'unknown'}`,
      path,
      details: {
        check: 'crawl_error',
        url: page.url,
        error: page.errorMessage,
      },
    });
  }

  if (!isNoindex && page.fetchStatus === 'ok') {
    if (!page.title || page.title.trim().length === 0) {
      issues.push({
        category: 'metadata',
        severity: 'high',
        issue: `Missing <title> on ${path ?? page.url}`,
        path,
        details: { check: 'crawl_missing_title', url: page.url },
      });
    } else if (page.titleLength !== null && page.titleLength > 70) {
      issues.push({
        category: 'metadata',
        severity: 'low',
        issue: `Title too long (${page.titleLength} chars) on ${path ?? page.url}`,
        path,
        details: {
          check: 'crawl_title_too_long',
          url: page.url,
          title: page.title,
          length: page.titleLength,
        },
      });
    }

    if (!page.metaDescription || page.metaDescription.trim().length === 0) {
      issues.push({
        category: 'metadata',
        severity: 'medium',
        issue: `Missing meta description on ${path ?? page.url}`,
        path,
        details: { check: 'crawl_missing_meta', url: page.url },
      });
    }

    if (!page.canonical) {
      issues.push({
        category: 'technical',
        severity: 'medium',
        issue: `Missing canonical on ${path ?? page.url}`,
        path,
        details: { check: 'crawl_missing_canonical', url: page.url },
      });
    } else if (page.canonicalMatchesSelf === false) {
      issues.push({
        category: 'technical',
        severity: 'low',
        issue: `Canonical points elsewhere on ${path ?? page.url}`,
        path,
        details: {
          check: 'crawl_canonical_mismatch',
          url: page.url,
          canonical: page.canonical,
        },
      });
    }

    if (page.h1Count === 0) {
      issues.push({
        category: 'content',
        severity: 'medium',
        issue: `No <h1> on ${path ?? page.url}`,
        path,
        details: { check: 'crawl_no_h1', url: page.url },
      });
    }

    if (page.h1Count > 1) {
      issues.push({
        category: 'content',
        severity: 'low',
        issue: `Multiple <h1> tags (${page.h1Count}) on ${path ?? page.url}`,
        path,
        details: {
          check: 'crawl_multiple_h1',
          url: page.url,
          count: page.h1Count,
        },
      });
    }

    if (page.responseTimeMs !== null && page.responseTimeMs > 3000) {
      issues.push({
        category: 'technical',
        severity: 'medium',
        issue: `Slow response (${page.responseTimeMs}ms) on ${path ?? page.url}`,
        path,
        details: {
          check: 'crawl_slow_response',
          url: page.url,
          ms: page.responseTimeMs,
        },
      });
    }

    if (page.redirectCount > 1) {
      issues.push({
        category: 'technical',
        severity: 'medium',
        issue: `Redirect chain (${page.redirectCount} hops) to ${path ?? page.url}`,
        path,
        details: {
          check: 'crawl_redirect_chain',
          url: page.url,
          hops: page.redirectCount,
        },
      });
    }
  }

  if (isNoindex) {
    issues.push({
      category: 'technical',
      severity: 'high',
      issue: `Noindex page in sitemap: ${path ?? page.url}`,
      path,
      details: {
        check: 'crawl_noindex_in_sitemap',
        url: page.url,
        robots: page.metaRobots,
      },
    });
  }

  return issues;
}

// ------------------------------------------------------------
// Persist a batch of crawl results + generate issues
// ------------------------------------------------------------
async function persistBatch(
  supabase: ReturnType<typeof getAdminClient>,
  runId: string,
  results: CrawlPageResult[],
) {
  const pageRows = results.map((r) => ({
    run_id: runId,
    url: r.url,
    normalized_url: r.normalizedUrl,
    final_url: r.finalUrl,
    http_status: r.httpStatus,
    redirect_count: r.redirectCount,
    redirect_chain: r.redirectChain,
    response_time_ms: r.responseTimeMs,
    size_bytes: r.sizeBytes,
    title: r.title,
    title_length: r.titleLength,
    meta_description: r.metaDescription,
    meta_description_length: r.metaDescriptionLength,
    canonical: r.canonical,
    canonical_matches_self: r.canonicalMatchesSelf,
    meta_robots: r.metaRobots,
    h1_count: r.h1Count,
    h1_text: r.h1Text,
    jsonld_types: r.jsonldTypes,
    internal_links: r.internalLinks,
    fetch_status: r.fetchStatus,
    error_message: r.errorMessage,
  }));

  const { error: pageErr } = await supabase
    .from('seo_crawl_pages')
    .insert(pageRows);

  if (pageErr) {
    console.error('[crawl-worker] page insert failed:', pageErr.message);
  }

  const allIssues = results.flatMap(generateIssues);

  if (allIssues.length > 0) {
    const issueRows = allIssues.map((i) => ({
      category: i.category,
      severity: i.severity,
      issue: i.issue,
      path: i.path,
      details: i.details,
      resolved: false,
      run_at: new Date().toISOString(),
    }));

    const { error: issueErr } = await supabase
      .from('seo_audit_results')
      .insert(issueRows);

    if (issueErr) {
      console.error('[crawl-worker] issue insert failed:', issueErr.message);
    }
  }

  return { pageCount: pageRows.length, issueCount: allIssues.length };
}

// ------------------------------------------------------------
// Broken link check
// ------------------------------------------------------------
async function checkInternalLinks(
  supabase: ReturnType<typeof getAdminClient>,
  runId: string,
) {
  const { data: pages } = await supabase
    .from('seo_crawl_pages')
    .select('url, internal_links')
    .eq('run_id', runId)
    .not('internal_links', 'is', null)
    .limit(500);

  if (!pages || pages.length === 0) return 0;

  const targetToSources = new Map<string, string[]>();
  for (const p of pages) {
    const links = (p.internal_links as string[]) ?? [];
    for (const target of links) {
      if (!targetToSources.has(target)) targetToSources.set(target, []);
      targetToSources.get(target)!.push(p.url);
    }
  }

  const { data: existing } = await supabase
    .from('seo_crawl_links')
    .select('normalized_target')
    .eq('run_id', runId);

  const alreadyChecked = new Set(
    (existing ?? []).map((e) => e.normalized_target),
  );

  const targetsToCheck = Array.from(targetToSources.keys())
    .filter((t) => !alreadyChecked.has(t))
    .slice(0, LINK_CHECK_BATCH);

  if (targetsToCheck.length === 0) return 0;

  let brokenCount = 0;
  const linkRows: Array<Record<string, unknown>> = [];

  for (const target of targetsToCheck) {
    const sources = targetToSources.get(target) ?? [];
    let category:
      | 'ok'
      | 'broken'
      | 'redirect'
      | 'timeout'
      | 'blocked'
      | 'unknown' = 'unknown';
    let httpStatus: number | null = null;
    let errorMessage: string | null = null;

    try {
      const res = await fetch(target, {
        method: 'HEAD',
        redirect: 'manual',
        signal: AbortSignal.timeout(8000),
        headers: {
          'User-Agent':
            'Mozilla/5.0 (compatible; AISeekerBot/1.0; +https://www.aiseeker.online)',
        },
      });

      httpStatus = res.status;

      if (res.status >= 300 && res.status < 400) {
        category = 'redirect';
      } else if (res.status >= 400) {
        category = 'broken';
        brokenCount++;
      } else {
        category = 'ok';
      }
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'TimeoutError';
      category = isTimeout ? 'timeout' : 'unknown';
      errorMessage = err instanceof Error ? err.message : 'unknown';
    }

    linkRows.push({
      run_id: runId,
      source_url: sources[0] ?? '',
      target_url: target,
      normalized_target: target,
      status_code: httpStatus,
      category,
      http_status: httpStatus,
      error_message: errorMessage,
    });
  }

  if (linkRows.length > 0) {
    await supabase.from('seo_crawl_links').insert(linkRows);
  }

  return brokenCount;
}

// ------------------------------------------------------------
// Auto-snapshot helper (Phase D)
// ------------------------------------------------------------
async function captureSnapshotForRun(
  supabase: ReturnType<typeof getAdminClient>,
  runId: string,
): Promise<{ snapshotId?: string; score?: number; error?: string }> {
  const { data: existing } = await supabase
    .from('seo_audit_snapshots')
    .select('id, seo_health_score')
    .eq('run_id', runId)
    .maybeSingle();

  if (existing) {
    return { snapshotId: existing.id, score: existing.seo_health_score };
  }

  const { data: openIssues } = await supabase
    .from('seo_audit_results')
    .select('id, category, severity, issue, path, details')
    .eq('resolved', false);

  const issues = openIssues ?? [];

  const seenPerSeverity: Record<string, Set<string>> = {
    critical: new Set(),
    high: new Set(),
    medium: new Set(),
    low: new Set(),
  };

  const issueFingerprints = new Set<string>();

  for (const i of issues) {
    const sev = i.severity as keyof typeof seenPerSeverity;
    const check =
      ((i.details as Record<string, unknown> | null)?.check as string) ??
      'unknown';
    const path = i.path ?? 'agg';
    const fp = `${check}::${path}`;

    issueFingerprints.add(fp);
    if (seenPerSeverity[sev]) seenPerSeverity[sev].add(fp);
  }

  const criticalCount = seenPerSeverity.critical.size;
  const highCount = seenPerSeverity.high.size;
  const mediumCount = seenPerSeverity.medium.size;
  const lowCount = seenPerSeverity.low.size;

  const { data: brokenLinks } = await supabase
    .from('seo_crawl_links')
    .select('target_url, normalized_target, category')
    .eq('run_id', runId)
    .eq('category', 'broken');

  const linkFingerprints = Array.from(
    new Set(
      (brokenLinks ?? []).map(
        (l) => `${l.category}::${l.normalized_target || l.target_url}`,
      ),
    ),
  ).sort();

  const brokenLinkCount = linkFingerprints.length;

  const { data: runMeta } = await supabase
    .from('seo_crawl_runs')
    .select('total_urls, processed_urls, failed_urls')
    .eq('id', runId)
    .maybeSingle();

  const totalUrls = runMeta?.total_urls ?? 0;
  const crawledUrls = runMeta?.processed_urls ?? 0;
  const failedUrls = runMeta?.failed_urls ?? 0;
  const crawlFailureCount = failedUrls;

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
      pagespeedAvgScore = valid.reduce((s, v) => s + v, 0) / valid.length;
    }
  }

  const base = 100;
  const criticalPenalty = criticalCount * -15;
  const highPenalty = highCount * -8;
  const mediumPenalty = mediumCount * -3;
  const lowPenalty = lowCount * -1;
  const brokenLinkPenalty = brokenLinkCount * -10;
  const crawlFailurePenalty = crawlFailureCount * -5;
  const pagespeedAvailable = pagespeedAvgScore !== null;
  const pagespeedPenalty = pagespeedAvailable
    ? -Math.round((100 - (pagespeedAvgScore as number)) * 0.2)
    : null;

  const rawTotal =
    base +
    criticalPenalty +
    highPenalty +
    mediumPenalty +
    lowPenalty +
    brokenLinkPenalty +
    crawlFailurePenalty +
    (pagespeedPenalty ?? 0);

  const finalScore = Math.max(0, Math.min(100, Math.round(rawTotal)));

  const breakdown = {
    base,
    criticalPenalty,
    highPenalty,
    mediumPenalty,
    lowPenalty,
    brokenLinkPenalty,
    crawlFailurePenalty,
    pagespeedPenalty,
    pagespeedAvailable,
    rawTotal,
    finalScore,
    formulaVersion: 'v1',
  };

  const { data: snapshot, error } = await supabase
    .from('seo_audit_snapshots')
    .insert({
      run_id: runId,
      capture_type: 'auto',
      seo_health_score: finalScore,
      formula_version: 'v1',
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
      issue_fingerprints: Array.from(issueFingerprints).sort(),
      link_fingerprints: linkFingerprints,
      notes: 'Auto-captured on crawl completion',
      captured_by: null,
    })
    .select('id, seo_health_score')
    .single();

  if (error) {
    return { error: error.message };
  }

  return { snapshotId: snapshot.id, score: snapshot.seo_health_score };
}

// ------------------------------------------------------------
// Worker entry
// ------------------------------------------------------------
export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = getAdminClient();

  try {
    let { data: run } = await supabase
      .from('seo_crawl_runs')
      .select('*')
      .in('status', ['queued', 'running'])
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (!run) {
      return NextResponse.json({
        success: true,
        message: 'No active crawl run.',
      });
    }

    if (run.status === 'queued') {
      await supabase
        .from('seo_crawl_runs')
        .update({ status: 'running' })
        .eq('id', run.id);
      run = { ...run, status: 'running' };
    }

    const { data: claimed, error: claimErr } = await supabase.rpc(
      'claim_crawl_batch',
      { p_run_id: run.id, p_batch_size: BATCH_SIZE },
    );

    if (claimErr) {
      console.error('[crawl-worker] claim failed:', claimErr.message);
      return NextResponse.json(
        { success: false, error: claimErr.message },
        { status: 500 },
      );
    }

    const rows = (claimed ?? []) as Array<{
      id: string;
      url: string;
      normalized_url: string;
      retry_count: number;
    }>;

    // ============================================================
    // QUEUE EMPTY → complete + snapshot
    // ============================================================
    if (rows.length === 0) {
      const { count: issueCount } = await supabase
        .from('seo_audit_results')
        .select('id', { count: 'exact', head: true })
        .eq('resolved', false);

      const { count: brokenCount } = await supabase
        .from('seo_crawl_links')
        .select('id', { count: 'exact', head: true })
        .eq('run_id', run.id)
        .eq('category', 'broken');

      await supabase
        .from('seo_crawl_runs')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          issue_count: issueCount ?? 0,
          broken_link_count: brokenCount ?? 0,
        })
        .eq('id', run.id);

      // Auto-snapshot (Phase D)
      let snapshotResult: {
        snapshotId?: string;
        score?: number;
        error?: string;
      } = {};
      try {
        snapshotResult = await captureSnapshotForRun(supabase, run.id);
      } catch (err) {
        console.error('[crawl-worker] snapshot failed:', err);
        snapshotResult = {
          error: err instanceof Error ? err.message : 'Unknown snapshot error',
        };
      }

      return NextResponse.json({
        success: true,
        message: 'Crawl completed.',
        runId: run.id,
        snapshot: snapshotResult,
      });
    }

    // ============================================================
    // PROCESS BATCH
    // ============================================================
    const urls = rows.map((r) => r.url);
    const results = await crawlBatch(urls, CONCURRENCY);

    const { pageCount, issueCount: newIssues } = await persistBatch(
      supabase,
      run.id,
      results,
    );

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const result = results[i];

      const succeeded =
        result.fetchStatus === 'ok' || result.fetchStatus === 'skipped';

      await supabase
        .from('seo_crawl_queue')
        .update({
          status: succeeded ? 'done' : 'failed',
          completed_at: new Date().toISOString(),
          last_error: result.errorMessage,
        })
        .eq('id', row.id);
    }

    const newBroken = await checkInternalLinks(supabase, run.id);

    const successCount = results.filter(
      (r) => r.fetchStatus === 'ok' || r.fetchStatus === 'skipped',
    ).length;
    const failCount = results.length - successCount;

    await supabase
      .from('seo_crawl_runs')
      .update({
        processed_urls: (run.processed_urls ?? 0) + results.length,
        failed_urls: (run.failed_urls ?? 0) + failCount,
      })
      .eq('id', run.id);

    return NextResponse.json({
      success: true,
      runId: run.id,
      processedThisTick: results.length,
      pagesInserted: pageCount,
      issuesInserted: newIssues,
      brokenLinksFound: newBroken,
    });
  } catch (err) {
    console.error('[crawl-worker] unexpected error:', err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
