// src/lib/actions/admin/seo/get-crawl-results.ts
'use server';

import { createClient } from '@/lib/supabase/server';

export interface CrawlRun {
  id: string;
  status: 'queued' | 'running' | 'completed' | 'partially_completed' | 'failed' | 'cancelled';
  started_at: string;
  completed_at: string | null;
  total_urls: number;
  processed_urls: number;
  failed_urls: number;
  skipped_urls: number;
  issue_count: number;
  broken_link_count: number;
  sitemap_url: string | null;
  error_message: string | null;
}

export interface CrawlPage {
  id: string;
  run_id: string;
  url: string;
  normalized_url: string;
  final_url: string | null;
  http_status: number | null;
  redirect_count: number;
  response_time_ms: number | null;
  size_bytes: number | null;
  title: string | null;
  title_length: number | null;
  meta_description: string | null;
  meta_description_length: number | null;
  canonical: string | null;
  canonical_matches_self: boolean | null;
  meta_robots: string | null;
  h1_count: number;
  h1_text: string | null;
  jsonld_types: string[] | null;
  fetch_status: string;
  error_message: string | null;
  fetched_at: string;
}

export interface CrawlLink {
  id: string;
  source_url: string;
  target_url: string;
  status_code: number | null;
  category: string;
  http_status: number | null;
}

// ------------------------------------------------------------
// Latest run
// ------------------------------------------------------------
export async function getLatestCrawlRun(): Promise<CrawlRun | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('seo_crawl_runs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as CrawlRun) ?? null;
}

// ------------------------------------------------------------
// All runs (for history)
// ------------------------------------------------------------
export async function getCrawlRuns(limit = 20): Promise<CrawlRun[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('seo_crawl_runs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  return (data ?? []) as CrawlRun[];
}

// ------------------------------------------------------------
// Pages for a run — with filters
// ------------------------------------------------------------
export async function getCrawlPages(
  runId: string,
  filters: {
    httpStatus?: number;
    fetchStatus?: string;
    limit?: number;
  } = {},
): Promise<CrawlPage[]> {
  const supabase = await createClient();

  let query = supabase
    .from('seo_crawl_pages')
    .select('*')
    .eq('run_id', runId)
    .order('http_status', { ascending: false })
    .limit(filters.limit ?? 500);

  if (filters.httpStatus !== undefined) {
    query = query.eq('http_status', filters.httpStatus);
  }
  if (filters.fetchStatus) {
    query = query.eq('fetch_status', filters.fetchStatus);
  }

  const { data } = await query;
  return (data ?? []) as CrawlPage[];
}

// ------------------------------------------------------------
// Broken links for a run
// ------------------------------------------------------------
export async function getCrawlLinks(
  runId: string,
  category: string = 'broken',
  limit = 200,
): Promise<CrawlLink[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('seo_crawl_links')
    .select('*')
    .eq('run_id', runId)
    .eq('category', category)
    .limit(limit);
  return (data ?? []) as CrawlLink[];
}

// ------------------------------------------------------------
// Queue status — for progress display
// ------------------------------------------------------------
export async function getCrawlQueueStatus(runId: string) {
  const supabase = await createClient();

  const { data } = await supabase
    .from('seo_crawl_queue')
    .select('status')
    .eq('run_id', runId);

  const rows = data ?? [];
  return {
    total: rows.length,
    pending: rows.filter((r) => r.status === 'pending').length,
    running: rows.filter((r) => r.status === 'running').length,
    done: rows.filter((r) => r.status === 'done').length,
    failed: rows.filter((r) => r.status === 'failed').length,
    skipped: rows.filter((r) => r.status === 'skipped').length,
  };
}
