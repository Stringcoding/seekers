// src/lib/actions/admin/seo/start-crawl.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/constants/site';
import { normalizeUrl, isAllowedTarget } from '@/lib/seo/url-utils';
import { revalidatePath } from 'next/cache';

export interface StartCrawlResponse {
  success: boolean;
  runId?: string;
  totalUrls?: number;
  error?: string;
}

const SITEMAP_URL = `${SITE_URL}/sitemap.xml`;
const MAX_URLS_DEFAULT = 300;

// ------------------------------------------------------------
// Fetch + parse the sitemap for URLs
// ------------------------------------------------------------
async function fetchSitemapUrls(): Promise<string[]> {
  const res = await fetch(SITEMAP_URL, {
    headers: { 'User-Agent': 'AISeekerBot/1.0 (+https://www.aiseeker.online)' },
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch sitemap: HTTP ${res.status}`);
  }

  const xml = await res.text();
  const urls: string[] = [];

  // Match <loc>...</loc> (handles both single sitemap and sitemap index)
  const locRegex = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let m: RegExpExecArray | null;
  while ((m = locRegex.exec(xml)) !== null) {
    urls.push(m[1].trim());
  }

  // If this was a sitemap index, fetch each sub-sitemap
  if (urls.some((u) => u.endsWith('.xml') || u.endsWith('.xml.gz'))) {
    const nested: string[] = [];
    for (const sub of urls) {
      if (!sub.includes('sitemap')) continue;
      try {
        const subRes = await fetch(sub, { cache: 'no-store' });
        if (!subRes.ok) continue;
        const subXml = await subRes.text();
        let subM: RegExpExecArray | null;
        const subRegex = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
        while ((subM = subRegex.exec(subXml)) !== null) {
          nested.push(subM[1].trim());
        }
      } catch {
        // Skip broken sub-sitemaps
      }
    }
    if (nested.length > 0) return nested;
  }

  return urls;
}

// ------------------------------------------------------------
// Main entry — creates run + seeds queue
// ------------------------------------------------------------
export async function startCrawl(
  maxUrls: number = MAX_URLS_DEFAULT,
): Promise<StartCrawlResponse> {
  const supabase = await createClient();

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
  // Prevent concurrent crawls
  // ------------------------------------------------------------
  const { data: existing } = await supabase
    .from('seo_crawl_runs')
    .select('id, status')
    .in('status', ['queued', 'running'])
    .limit(1)
    .maybeSingle();

  if (existing) {
    return {
      success: false,
      error: `A crawl is already ${existing.status}. Cancel it or wait for it to finish.`,
    };
  }

  // ------------------------------------------------------------
  // Fetch sitemap
  // ------------------------------------------------------------
  let sitemapUrls: string[];
  try {
    sitemapUrls = await fetchSitemapUrls();
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to fetch sitemap',
    };
  }

  if (sitemapUrls.length === 0) {
    return { success: false, error: 'Sitemap returned no URLs.' };
  }

  // ------------------------------------------------------------
  // Normalize + filter + dedupe
  // ------------------------------------------------------------
  const normalized: string[] = [];
  const seen = new Set<string>();

  for (const raw of sitemapUrls) {
    const norm = normalizeUrl(raw);
    if (!norm) continue;
    if (!isAllowedTarget(norm)) continue;
    if (seen.has(norm)) continue;
    seen.add(norm);
    normalized.push(norm);
    if (normalized.length >= maxUrls) break;
  }

  if (normalized.length === 0) {
    return { success: false, error: 'No valid URLs after filtering.' };
  }

  // ------------------------------------------------------------
  // Create run
  // ------------------------------------------------------------
  const { data: run, error: runErr } = await supabase
    .from('seo_crawl_runs')
    .insert({
      status: 'queued',
      total_urls: normalized.length,
      sitemap_url: SITEMAP_URL,
      created_by: user.id,
    })
    .select('id')
    .single();

  if (runErr || !run) {
    return {
      success: false,
      error: `Failed to create crawl run: ${runErr?.message ?? 'unknown'}`,
    };
  }

  // ------------------------------------------------------------
  // Seed queue
  // ------------------------------------------------------------
  const queueRows = normalized.map((url) => ({
    run_id: run.id,
    url,
    normalized_url: url,
    status: 'pending',
  }));

  const { error: queueErr } = await supabase
    .from('seo_crawl_queue')
    .insert(queueRows);

  if (queueErr) {
    // Roll back the run
    await supabase.from('seo_crawl_runs').delete().eq('id', run.id);
    return {
      success: false,
      error: `Failed to seed queue: ${queueErr.message}`,
    };
  }

  revalidatePath('/admin/seo/audits');

  return {
    success: true,
    runId: run.id,
    totalUrls: normalized.length,
  };
}
