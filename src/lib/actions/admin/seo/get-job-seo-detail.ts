'use server';

import { createClient } from '@/lib/supabase/server';
import type { SeoPageOverride } from '@/types/seo';

export interface JobSeoDetail {
  job: {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    status: string | null;
    is_active: boolean;
    posted_at: string;
    expires_at: string | null;
    is_worldwide: boolean;
    is_remote: boolean;
    employment_type: string | null;
    countries: string[] | null;
    salary_min: number | null;
    salary_max: number | null;
    salary_currency: string | null;
    company_name: string | null;
    company_slug: string | null;
    company_website: string | null;
    company_logo: string | null;
  };
  override: SeoPageOverride | null;
  /** Path this job's SEO override would apply to. */
  path: string;
  /** Whether the job is currently in a state that should be indexed. */
  shouldIndex: boolean;
  /** Reason for noindex, if any. */
  noindexReason: string | null;
}

export async function getJobSeoDetail(
  jobId: string,
): Promise<JobSeoDetail | null> {
  const supabase = await createClient();

  const { data: job, error: jobError } = await supabase
    .from('jobs')
    .select(`
      id,
      title,
      slug,
      description,
      status,
      is_active,
      posted_at,
      expires_at,
      is_worldwide,
      is_remote,
      employment_type,
      countries,
      salary_min,
      salary_max,
      salary_currency,
      companies ( name, slug, website_url, logo_url )
    `)
    .eq('id', jobId)
    .is('deleted_at', null)
    .maybeSingle();

  if (jobError) {
    console.error('[seo-jobs] getJobSeoDetail failed:', jobError.message);
    return null;
  }

  if (!job) return null;

  const path = `/jobs/${job.slug}`;

  const { data: override } = await supabase
    .from('seo_page_overrides')
    .select('*')
    .eq('path', path)
    .is('deleted_at', null)
    .maybeSingle();

  const company = Array.isArray(job.companies) ? job.companies[0] : job.companies;

  // ----------------------------------------------------------
  // Eligibility / index policy
  // ----------------------------------------------------------
  const now = new Date();
  const isPublished = job.status === 'published';
  const isActive = job.is_active === true;
  const isExpired = job.expires_at ? new Date(job.expires_at) < now : false;

  let shouldIndex = true;
  let noindexReason: string | null = null;

  if (!isPublished) {
    shouldIndex = false;
    noindexReason = `Job status is "${job.status}" — only published jobs are indexed.`;
  } else if (!isActive) {
    shouldIndex = false;
    noindexReason = 'Job is not active.';
  } else if (isExpired) {
    shouldIndex = false;
    noindexReason = 'Job has expired.';
  }

  return {
    job: {
      id: job.id,
      title: job.title,
      slug: job.slug,
      description: job.description,
      status: job.status ?? null,
      is_active: job.is_active ?? false,
      posted_at: job.posted_at,
      expires_at: job.expires_at ?? null,
      is_worldwide: job.is_worldwide ?? false,
      is_remote: job.is_remote ?? false,
      employment_type: job.employment_type,
      countries: job.countries,
      salary_min: job.salary_min,
      salary_max: job.salary_max,
      salary_currency: job.salary_currency,
      company_name: company?.name ?? null,
      company_slug: company?.slug ?? null,
      company_website: company?.website_url ?? null,
      company_logo: company?.logo_url ?? null,
    },
    override: (override as SeoPageOverride) ?? null,
    path,
    shouldIndex,
    noindexReason,
  };
}
