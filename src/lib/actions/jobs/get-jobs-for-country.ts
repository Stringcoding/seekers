'use server';

import { createClient } from '@/lib/supabase/server';
import type { Job } from '@/types/job';

interface GetJobsForCountryParams {
  countryCode: string;
  limit?: number;
  page?: number;
  category?: string;
  sort?: 'featured' | 'latest' | 'salary';
}

export async function getJobsForCountry({
  countryCode,
  limit = 8,
  page = 1,
  category,
  sort = 'featured',
}: GetJobsForCountryParams): Promise<{
  jobs: Job[];
  total: number;
}> {
  try {
    const supabase = await createClient();

    const offset = (page - 1) * limit;

    const normalizedCountryCode = countryCode.trim().toUpperCase();

    if (!normalizedCountryCode) {
      return {
        jobs: [],
        total: 0,
      };
    }

    // ============================================================
    // BASE QUERY
    // ============================================================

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
      .or(
        `countries.cs.{${normalizedCountryCode}},is_worldwide.eq.true`
      );

    // ============================================================
    // CATEGORY FILTER
    // ============================================================

    if (category) {
      const { data: categoryData, error: categoryError } =
        await supabase
          .from('categories')
          .select('id')
          .eq('slug', category)
          .maybeSingle();

      if (categoryError) {
        console.error(
          'Error fetching category:',
          categoryError
        );
      }

      if (categoryData) {
        const { data: jobCategories, error: jobCategoriesError } =
          await supabase
            .from('job_categories')
            .select('job_id')
            .eq('category_id', categoryData.id);

        if (jobCategoriesError) {
          console.error(
            'Error fetching job categories:',
            jobCategoriesError
          );
        }

        const jobIds =
          jobCategories?.map((item) => item.job_id) ?? [];

        if (jobIds.length > 0) {
          query = query.in('id', jobIds);
        } else {
          // No jobs belong to this category.
          query = query.eq(
            'id',
            '00000000-0000-0000-0000-000000000000'
          );
        }
      } else {
        // Category doesn't exist.
        query = query.eq(
          'id',
          '00000000-0000-0000-0000-000000000000'
        );
      }
    }

    // ============================================================
    // SORTING
    // ============================================================

    switch (sort) {
      case 'latest':
        query = query.order('posted_at', {
          ascending: false,
          nullsFirst: false,
        });
        break;

      case 'salary':
        query = query.order('salary_max', {
          ascending: false,
          nullsFirst: false,
        });
        break;

      case 'featured':
      default:
        query = query
          .order('is_featured', {
            ascending: false,
          })
          .order('posted_at', {
            ascending: false,
            nullsFirst: false,
          });
        break;
    }

    // ============================================================
    // PAGINATION
    // ============================================================

    query = query.range(
      offset,
      offset + limit - 1
    );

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
        'Error fetching jobs for country:',
        error
      );

      return {
        jobs: [],
        total: 0,
      };
    }

    // ============================================================
    // RETURN JOBS
    // ============================================================

    return {
      jobs: (data ?? []) as unknown as Job[],
      total: count ?? 0,
    };
  } catch (error) {
    console.error(
      'Unexpected error fetching jobs for country:',
      error
    );

    return {
      jobs: [],
      total: 0,
    };
  }
}