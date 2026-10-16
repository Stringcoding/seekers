'use server';

import { createClient } from '@/lib/supabase/server';

export interface JobSeoRow {
  id: string;
  title: string;
  slug: string;
  status: string | null;
  is_active: boolean;
  posted_at: string;
  expires_at: string | null;
  company_name: string | null;
  company_slug: string | null;

  // SEO status
  has_override: boolean;
  override_id: string | null;
  override_title: string | null;
  override_updated_at: string | null;
}

export interface GetJobsForSeoAdminOptions {
  status?: 'all' | 'published' | 'draft' | 'archived';
  hasOverride?: 'all' | 'yes' | 'no';
  search?: string;
  limit?: number;
}

export async function getJobsForSeoAdmin(
  options: GetJobsForSeoAdminOptions = {},
): Promise<JobSeoRow[]> {
  const supabase = await createClient();

  const {
    status = 'published',
    hasOverride = 'all',
    search,
    limit = 500,
  } = options;

  // ----------------------------------------------------------
  // Load jobs
  // ----------------------------------------------------------
  let query = supabase
    .from('jobs')
    .select(`
      id,
      title,
      slug,
      status,
      is_active,
      posted_at,
      expires_at,
      companies ( name, slug )
    `)
    .is('deleted_at', null)
    .order('posted_at', { ascending: false })
    .limit(limit);

  if (status !== 'all') {
    query = query.eq('status', status);
  }

  if (search?.trim()) {
    const safe = search.trim().replace(/[%_]/g, '').slice(0, 100);
    query = query.or(`title.ilike.%${safe}%,slug.ilike.%${safe}%`);
  }

  const { data: jobs, error: jobsError } = await query;

  if (jobsError) {
    console.error('[seo-jobs] getJobsForSeoAdmin failed:', jobsError.message);
    return [];
  }

  if (!jobs || jobs.length === 0) return [];

  // ----------------------------------------------------------
  // Load all overrides for job paths (single query, batched)
  // ----------------------------------------------------------
  const jobPaths = jobs.map((j) => `/jobs/${j.slug}`);

  const { data: overrides, error: overridesError } = await supabase
    .from('seo_page_overrides')
    .select('id, path, title, updated_at')
    .in('path', jobPaths)
    .is('deleted_at', null);

  if (overridesError) {
    console.error('[seo-jobs] overrides lookup failed:', overridesError.message);
  }

  const overrideByPath = new Map<
    string,
    { id: string; title: string | null; updated_at: string }
  >();
  (overrides ?? []).forEach((o) => {
    overrideByPath.set(o.path, {
      id: o.id,
      title: o.title,
      updated_at: o.updated_at,
    });
  });

  // ----------------------------------------------------------
  // Compose
  // ----------------------------------------------------------
  const rows: JobSeoRow[] = jobs.map((job) => {
    const company = Array.isArray(job.companies) ? job.companies[0] : job.companies;
    const path = `/jobs/${job.slug}`;
    const override = overrideByPath.get(path) ?? null;

    return {
      id: job.id,
      title: job.title,
      slug: job.slug,
      status: job.status ?? null,
      is_active: job.is_active ?? false,
      posted_at: job.posted_at,
      expires_at: job.expires_at ?? null,
      company_name: company?.name ?? null,
      company_slug: company?.slug ?? null,

      has_override: override !== null,
      override_id: override?.id ?? null,
      override_title: override?.title ?? null,
      override_updated_at: override?.updated_at ?? null,
    };
  });

  // ----------------------------------------------------------
  // Filter by hasOverride if requested
  // ----------------------------------------------------------
  if (hasOverride === 'yes') return rows.filter((r) => r.has_override);
  if (hasOverride === 'no') return rows.filter((r) => !r.has_override);

  return rows;
}
