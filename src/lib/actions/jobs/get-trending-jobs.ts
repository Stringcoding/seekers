'use server';

import { createClient } from '@/lib/supabase/server';
import { Job } from '@/types/job';

interface GetTrendingJobsParams {
  countryCode?: string;
  limit?: number;
}

export async function getTrendingJobs({
  countryCode,
  limit = 6,
}: GetTrendingJobsParams = {}): Promise<{ jobs: Job[]; total: number }> {
  const supabase = await createClient();

  let query = supabase
    .from('jobs')
    .select(
      `
        id,
        title,
        slug,
        employment_type,
        salary_min,
        salary_max,
        salary_currency,
        salary_type,
        is_remote,
        location,
        is_featured,
        is_urgent,
        posted_at,
        views_count,
        companies (
          name,
          slug,
          logo_url,
          is_verified
        )
      `,
      { count: 'exact' }
    )
    .eq('is_active', true)
    .eq('status', 'published')
    .order('views_count', { ascending: false })
    .order('posted_at', { ascending: false })
    .limit(limit);

  // Apply country filter if provided
  if (countryCode) {
    query = query.or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);
  }

  const { data, count, error } = await query;

  if (error) {
    console.error('Error fetching trending jobs:', error);
    return { jobs: [], total: 0 };
  }

  return {
    jobs: data || [],
    total: count || 0,
  };
}
