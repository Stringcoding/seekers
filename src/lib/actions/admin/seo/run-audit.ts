// src/lib/actions/admin/seo/run-audit.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/constants/site';
import { revalidatePath } from 'next/cache';

// ============================================================
// TYPES
// ============================================================

export type AuditType = 'full' | 'technical' | 'onpage' | 'jobs' | 'single';

interface AuditPageResult {
  url: string;
  normalizedUrl: string;
  pageType: string | null;
  httpStatus: number | null;
  finalUrl: string | null;
  title: string | null;
  metaDescription: string | null;
  canonical: string | null;
  robotsMeta: string | null;
  h1Count: number;
  h1Text: string | null;
  jsonLdTypes: string[];
  wordCount: number;
}

interface AuditIssue {
  issueKey: string;
  checkType: string;
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  url: string;
  title: string;
  description: string;
  evidence: Record<string, unknown>;
  recommendedFix: string;
}

// ============================================================
// HELPERS
// ============================================================

function normalizeUrl(url: string): string {
  try {
    const u = new URL(url);
    u.hash = '';
    // strip tracking params
    const drop = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid'];
    drop.forEach((p) => u.searchParams.delete(p));
    // strip trailing slash except root
    let out = u.toString();
    if (out.endsWith('/') && u.pathname !== '/') out = out.slice(0, -1);
    return out;
  } catch {
    return url;
  }
}

function classifyPageType(url: string): string | null {
  const path = new URL(url).pathname;
  if (path === '/') return 'homepage';
  if (path === '/jobs') return 'jobs_listing';
  if (path.startsWith('/jobs/worldwide')) return 'jobs_worldwide';
  if (path.startsWith('/jobs/country/')) return 'jobs_country';
  if (path.startsWith('/jobs/')) return 'job_detail';
  if (path.startsWith('/academy/courses/')) return 'course_detail';
  if (path.startsWith('/academy/')) return 'academy';
  if (path.startsWith('/blog/')) return 'blog_post';
  if (path === '/blog') return 'blog_listing';
  if (path.startsWith('/guides/')) return 'guide';
  if (path === '/guides') return 'guides_listing';
  if (path.startsWith('/companies/')) return 'company_detail';
  if (path === '/companies') return 'companies_listing';
  if (path.startsWith('/categories/')) return 'category';
  return 'page';
}

async function fetchSitemapUrls(): Promise<string[]> {
  try {
    const res = await fetch(`${SITE_URL}/sitemap.xml`, {
      headers: { 'User-Agent': 'AISeeker-SEOAudit/1.0' },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const matches = xml.matchAll(/<loc>([^<]+)<\/loc>/g);
    const urls: string[] = [];
    for (const m of matches) urls.push(m[1].trim());
    return urls;
  } catch (err) {
    console.error('[run-audit] sitemap fetch failed:', err);
    return [];
  }
}

async function auditUrl(url: string): Promise<{ page: AuditPageResult; issues: AuditIssue[] }> {
  const issues: AuditIssue[] = [];
  const normalizedUrl = normalizeUrl(url);

  let httpStatus: number | null = null;
  let finalUrl: string | null = null;
  let html = '';

  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'AISeeker-SEOAudit/1.0 (+https://aiseeker.online)' },
      redirect: 'follow',
      cache: 'no-store',
    });
    httpStatus = res.status;
    finalUrl = res.url;
    html = await res.text();
  } catch (err) {
    issues.push({
      issueKey: `fetch_error::${normalizedUrl}`,
      checkType: 'fetch_error',
      category: 'technical',
      severity: 'high',
      url,
      title: 'Failed to fetch URL',
      description: `Could not retrieve the URL. Error: ${err instanceof Error ? err.message : 'unknown'}`,
      evidence: { url },
      recommendedFix: 'Verify the URL is publicly accessible and returns a 200 status.',
    });

    return {
      page: {
        url, normalizedUrl, pageType: classifyPageType(url),
        httpStatus: null, finalUrl: null,
        title: null, metaDescription: null, canonical: null,
        robotsMeta: null, h1Count: 0, h1Text: null,
        jsonLdTypes: [], wordCount: 0,
      },
      issues,
    };
  }

  // ----------------------------------------------------------
  // PARSE HTML
  // ----------------------------------------------------------

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : null;

  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
  const metaDescription = descMatch ? descMatch[1].trim() : null;

  const canonicalMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']*)["']/i);
  const canonical = canonicalMatch ? canonicalMatch[1].trim() : null;

  const robotsMatch = html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']*)["']/i);
  const robotsMeta = robotsMatch ? robotsMatch[1].trim() : null;

  const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
  const h1Count = h1Matches.length;
  const h1Text = h1Count > 0 ? h1Matches[0][1].replace(/<[^>]+>/g, '').trim().slice(0, 200) : null;

  const jsonLdTypes: string[] = [];
  const jsonLdMatches = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const m of jsonLdMatches) {
    try {
      const parsed = JSON.parse(m[1]);
      const collect = (obj: unknown) => {
        if (Array.isArray(obj)) { obj.forEach(collect); return; }
        if (obj && typeof obj === 'object') {
          const o = obj as Record<string, unknown>;
          if (typeof o['@type'] === 'string') jsonLdTypes.push(o['@type']);
          if (Array.isArray(o['@graph'])) (o['@graph'] as unknown[]).forEach(collect);
        }
      };
      collect(parsed);
    } catch { /* invalid JSON-LD */ }
  }

  const textOnly = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ');
  const wordCount = textOnly.split(/\s+/).filter(Boolean).length;

  // ----------------------------------------------------------
  // CHECKS
  // ----------------------------------------------------------

  const isNoindex = robotsMeta?.toLowerCase().includes('noindex') ?? false;
  const pageType = classifyPageType(url);

  // HTTP status
  if (httpStatus && httpStatus >= 400) {
    issues.push({
      issueKey: `http_${httpStatus}::${normalizedUrl}`,
      checkType: 'http_status',
      category: 'technical',
      severity: httpStatus >= 500 ? 'critical' : 'high',
      url,
      title: `HTTP ${httpStatus}`,
      description: `Page returns HTTP ${httpStatus}.`,
      evidence: { httpStatus, finalUrl },
      recommendedFix: httpStatus === 404 || httpStatus === 410
        ? 'Confirm the URL should be removed from the sitemap.'
        : 'Investigate why the page returns an error.',
    });
  }

  // Missing title
  if (!title && !isNoindex) {
    issues.push({
      issueKey: `missing_title::${normalizedUrl}`,
      checkType: 'missing_title',
      category: 'onpage',
      severity: 'high',
      url,
      title: 'Missing page title',
      description: 'No <title> tag found.',
      evidence: {},
      recommendedFix: 'Add a unique, descriptive title (50-60 characters).',
    });
  }

  // Title too long/short
  if (title) {
    if (title.length > 70) {
      issues.push({
        issueKey: `title_long::${normalizedUrl}`,
        checkType: 'title_too_long',
        category: 'onpage',
        severity: 'low',
        url,
        title: 'Title may be too long',
        description: `Title is ${title.length} characters (recommended: 50-60).`,
        evidence: { title, length: title.length },
        recommendedFix: 'Shorten the title to keep it fully visible in search results.',
      });
    }
    if (title.length < 15) {
      issues.push({
        issueKey: `title_short::${normalizedUrl}`,
        checkType: 'title_too_short',
        category: 'onpage',
        severity: 'low',
        url,
        title: 'Title may be too short',
        description: `Title is only ${title.length} characters.`,
        evidence: { title, length: title.length },
        recommendedFix: 'Expand the title to better describe the page.',
      });
    }
  }

  // Missing meta description
  if (!metaDescription && !isNoindex) {
    issues.push({
      issueKey: `missing_description::${normalizedUrl}`,
      checkType: 'missing_meta_description',
      category: 'onpage',
      severity: 'medium',
      url,
      title: 'Missing meta description',
      description: 'No meta description found.',
      evidence: {},
      recommendedFix: 'Add a unique meta description (140-160 characters).',
    });
  }

  // Missing canonical
  if (!canonical && !isNoindex) {
    issues.push({
      issueKey: `missing_canonical::${normalizedUrl}`,
      checkType: 'missing_canonical',
      category: 'technical',
      severity: 'medium',
      url,
      title: 'Missing canonical URL',
      description: 'No <link rel="canonical"> found.',
      evidence: {},
      recommendedFix: 'Add a canonical URL pointing to the preferred version of this page.',
    });
  }

  // Canonical mismatch
  if (canonical && normalizeUrl(canonical) !== normalizedUrl) {
    issues.push({
      issueKey: `canonical_mismatch::${normalizedUrl}`,
      checkType: 'canonical_mismatch',
      category: 'technical',
      severity: 'medium',
      url,
      title: 'Canonical points to different URL',
      description: `Canonical is "${canonical}" but page is at "${url}".`,
      evidence: { canonical, actual: url },
      recommendedFix: 'Verify the canonical target is intentional. Self-canonical is usually preferred.',
    });
  }

  // H1 checks
  if (h1Count === 0 && !isNoindex) {
    issues.push({
      issueKey: `no_h1::${normalizedUrl}`,
      checkType: 'missing_h1',
      category: 'onpage',
      severity: 'medium',
      url,
      title: 'No H1 heading',
      description: 'Page has no <h1> element.',
      evidence: {},
      recommendedFix: 'Add a single meaningful H1 that reflects the page topic.',
    });
  }
  if (h1Count > 1) {
    issues.push({
      issueKey: `multiple_h1::${normalizedUrl}`,
      checkType: 'multiple_h1',
      category: 'onpage',
      severity: 'low',
      url,
      title: `Multiple H1 headings (${h1Count})`,
      description: 'Page has more than one H1.',
      evidence: { count: h1Count },
      recommendedFix: 'Consider using one H1 and structuring the rest as H2/H3.',
    });
  }

  // JobPosting requirement for job pages
  if (pageType === 'job_detail' && !jsonLdTypes.includes('JobPosting')) {
    issues.push({
      issueKey: `missing_jobposting::${normalizedUrl}`,
      checkType: 'missing_jobposting_schema',
      category: 'structured_data',
      severity: 'critical',
      url,
      title: 'Job page missing JobPosting schema',
      description: 'Job detail page does not include JobPosting JSON-LD.',
      evidence: { foundTypes: jsonLdTypes },
      recommendedFix: 'Add valid JobPosting structured data with required fields.',
    });
  }

  // Thin content
  if (wordCount < 100 && !isNoindex && pageType !== 'homepage') {
    issues.push({
      issueKey: `thin_content::${normalizedUrl}`,
      checkType: 'thin_content',
      category: 'onpage',
      severity: 'medium',
      url,
      title: 'Very little content',
      description: `Only ~${wordCount} words detected on page.`,
      evidence: { wordCount },
      recommendedFix: 'Add substantive content or consider whether this page should be indexed.',
    });
  }

  // Sitemap + noindex conflict
  if (isNoindex) {
    issues.push({
      issueKey: `noindex_in_sitemap::${normalizedUrl}`,
      checkType: 'noindex_in_sitemap',
      category: 'indexability',
      severity: 'high',
      url,
      title: 'Noindex page appears in sitemap',
      description: 'Page is marked noindex but is listed in the sitemap.',
      evidence: { robotsMeta },
      recommendedFix: 'Remove noindex pages from the sitemap.',
    });
  }

  return {
    page: {
      url, normalizedUrl, pageType,
      httpStatus, finalUrl,
      title, metaDescription, canonical, robotsMeta,
      h1Count, h1Text, jsonLdTypes, wordCount,
    },
    issues,
  };
}

// ============================================================
// MAIN ENTRY — runAudit
// ============================================================

export async function runAudit(auditType: AuditType = 'full') {
  const supabase = await createClient();

  // Verify admin
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') throw new Error('Admin access required');

  // Create run
  const { data: run, error: runErr } = await supabase
    .from('seo_audit_runs')
    .insert({ audit_type: auditType, status: 'running', created_by: user.id })
    .select('id')
    .single();

  if (runErr || !run) throw new Error(`Failed to create audit run: ${runErr?.message}`);

  const runId = run.id;

  try {
    // Get URLs from sitemap
    const urls = await fetchSitemapUrls();
    const uniqueUrls = Array.from(new Set(urls.map(normalizeUrl)));

    await supabase
      .from('seo_audit_runs')
      .update({ total_urls: uniqueUrls.length })
      .eq('id', runId);

    // Audit in batches of 5 to avoid hammering
    const BATCH = 5;
    let processed = 0;
    let failed = 0;

    const allIssues: AuditIssue[] = [];
    const allPages: AuditPageResult[] = [];

    for (let i = 0; i < uniqueUrls.length; i += BATCH) {
      const batch = uniqueUrls.slice(i, i + BATCH);
      const results = await Promise.allSettled(batch.map(auditUrl));

      for (const r of results) {
        if (r.status === 'fulfilled') {
          allPages.push(r.value.page);
          allIssues.push(...r.value.issues);
          processed++;
        } else {
          failed++;
        }
      }

      // Progress update
      await supabase
        .from('seo_audit_runs')
        .update({ processed_urls: processed, failed_urls: failed })
        .eq('id', runId);
    }

    // Save pages
    if (allPages.length > 0) {
      await supabase.from('seo_audit_pages').insert(
        allPages.map((p) => ({
          run_id: runId,
          url: p.url,
          normalized_url: p.normalizedUrl,
          page_type: p.pageType,
          http_status: p.httpStatus,
          final_url: p.finalUrl,
          title: p.title,
          meta_description: p.metaDescription,
          canonical: p.canonical,
          robots_meta: p.robotsMeta,
          h1_count: p.h1Count,
          h1_text: p.h1Text,
          json_ld_types: p.jsonLdTypes,
          word_count: p.wordCount,
        })),
      );
    }

    // Upsert issues (stable key)
    let critical = 0, high = 0, medium = 0, low = 0, info = 0;

    for (const issue of allIssues) {
      if (issue.severity === 'critical') critical++;
      else if (issue.severity === 'high') high++;
      else if (issue.severity === 'medium') medium++;
      else if (issue.severity === 'low') low++;
      else info++;

      await supabase.from('seo_audit_issues').upsert(
        {
          issue_key: issue.issueKey,
          check_type: issue.checkType,
          category: issue.category,
          severity: issue.severity,
          url: issue.url,
          title: issue.title,
          description: issue.description,
          evidence: issue.evidence,
          recommended_fix: issue.recommendedFix,
          last_detected_at: new Date().toISOString(),
          last_run_id: runId,
          technical_status: 'open',
        },
        { onConflict: 'issue_key' },
      );
    }

    // Score: weighted penalty
    const total = allPages.length || 1;
    const penalty = (critical * 15 + high * 8 + medium * 3 + low * 1) / total;
    const overallScore = Math.max(0, Math.min(100, Math.round(100 - penalty)));

    await supabase
      .from('seo_audit_runs')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        critical_count: critical,
        high_count: high,
        medium_count: medium,
        low_count: low,
        info_count: info,
        overall_score: overallScore,
      })
      .eq('id', runId);

    revalidatePath('/admin/seo');

    return { success: true, runId, overallScore, processed, failed, issues: allIssues.length };
  } catch (err) {
    await supabase
      .from('seo_audit_runs')
      .update({
        status: 'failed',
        completed_at: new Date().toISOString(),
        error_message: err instanceof Error ? err.message : 'Unknown error',
      })
      .eq('id', runId);

    throw err;
  }
}
