'use server';

import { createClient } from '@/lib/supabase/server';
import type { Job } from '@/types/job';

interface GetTrendingJobsParams {
  countryCode?: string;
  limit?: number;
}

export async function getTrendingJobs({
  countryCode,
  limit = 6,
}: GetTrendingJobsParams = {}): Promise<{
  jobs: Job[];
  total: number;
}> {
  try {
    const supabase = await createClient();

    const safeLimit = Math.max(1, Math.min(limit, 50));

    let query = supabase
      .from('jobs')
      .select(
        `
          id,
          company_id,
          title,
          slug,
          description,
          requirements,
          responsibilities,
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
          is_worldwide,
          countries,
          status,
          is_active,
          created_at,
          updated_at,
          companies (
            id,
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
      .order('views_count', {
        ascending: false,
        nullsFirst: false,
      })
      .order('posted_at', {
        ascending: false,
        nullsFirst: false,
      })
      .limit(safeLimit);

    // ============================================================
    // COUNTRY FILTER
    // ============================================================

    if (countryCode) {
      const normalizedCountryCode =
        countryCode.trim().toUpperCase();

      if (normalizedCountryCode && normalizedCountryCode !== 'WW') {
        query = query.or(
          `countries.cs.{${normalizedCountryCode}},is_worldwide.eq.true`
        );
      }
    }

    // ============================================================
    // EXECUTE QUERY
    // ============================================================

    const {
      data,
      count,
      error,
    } = await query;

    if (error) {
      console.error(
        'Error fetching trending jobs:',
        error
      );

      return {
        jobs: [],
        total: 0,
      };
    }

    // ============================================================
    // RETURN
    // ============================================================

    return {
      jobs: (data ?? []) as unknown as Job[],
      total: count ?? 0,
    };
  } catch (error) {
    console.error(
      'Unexpected error fetching trending jobs:',
      error
    );

    return {
      jobs: [],
      total: 0,
    };
  }
}