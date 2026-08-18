'use server';

import { createClient } from '@/lib/supabase/server';

// ============================================================
// TYPES
// ============================================================

export interface WorldwideJob {
  id: string;
  title: string;
  slug: string;
  employment_type: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_type: string | null;
  is_remote: boolean;
  location: string | null;
  is_featured: boolean;
  is_urgent: boolean;
  posted_at: string | null;
  is_worldwide: boolean;
  countries: string[] | null;

  companies:
    | {
        name: string | null;
        slug: string | null;
        logo_url: string | null;
        is_verified: boolean;
      }[]
    | null;
}

// ============================================================
// PARAMS
// ============================================================

interface GetWorldwideJobsParams {
  limit?: number;
  page?: number;
  category?: string;
  sort?: 'featured' | 'latest' | 'salary';
}

// ============================================================
// GET WORLDWIDE JOBS
// ============================================================

export async function getWorldwideJobs({
  limit = 4,
  page = 1,
  category,
  sort = 'featured',
}: GetWorldwideJobsParams = {}): Promise<{
  jobs: WorldwideJob[];
  total: number;
}> {
  try {
    const supabase = await createClient();

    // Safety: prevent invalid pagination values
    const safeLimit = Math.max(1, Math.min(limit, 100));
    const safePage = Math.max(1, page);

    const offset = (safePage - 1) * safeLimit;

    // ============================================================
    // BASE QUERY
    // ============================================================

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
          is_worldwide,
          countries,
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
      .eq('is_worldwide', true);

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
          'Error fetching category for worldwide jobs:',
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
            'Error fetching category jobs:',
            jobCategoriesError
          );
        }

        const jobIds =
          jobCategories?.map((jobCategory) => jobCategory.job_id) ?? [];

        if (jobIds.length > 0) {
          query = query.in('id', jobIds);
        } else {
          // No jobs belong to this category.
          // Use an impossible UUID so the result is empty.
          query = query.eq(
            'id',
            '00000000-0000-0000-0000-000000000000'
          );
        }
      }
    }

    // ============================================================
    // SORTING
    // ============================================================

    switch (sort) {
      case 'latest':
        query = query.order('posted_at', {
          ascending: false,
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
          });
        break;
    }

    // ============================================================
    // PAGINATION
    // ============================================================

    query = query.range(
      offset,
      offset + safeLimit - 1
    );

    // ============================================================
    // EXECUTE QUERY
    // ============================================================

    const { data, count, error } = await query;

    if (error) {
      console.error(
        'Error fetching worldwide jobs:',
        error
      );

      return {
        jobs: [],
        total: 0,
      };
    }

    // ============================================================
    // NORMALIZE RESPONSE
    // ============================================================

    const jobs: WorldwideJob[] = (data ?? []).map((job) => ({
      id: job.id,
      title: job.title,
      slug: job.slug,
      employment_type: job.employment_type,
      salary_min: job.salary_min,
      salary_max: job.salary_max,
      salary_currency: job.salary_currency,
      salary_type: job.salary_type,
      is_remote: job.is_remote,
      location: job.location,
      is_featured: job.is_featured,
      is_urgent: job.is_urgent,
      posted_at: job.posted_at,
      is_worldwide: job.is_worldwide,
      countries: job.countries,

      companies: job.companies
        ? Array.isArray(job.companies)
          ? job.companies
          : [job.companies]
        : null,
    }));

    return {
      jobs,
      total: count ?? 0,
    };
  } catch (error) {
    console.error(
      'Unexpected error fetching worldwide jobs:',
      error
    );

    return {
      jobs: [],
      total: 0,
    };
  }
}

export default getWorldwideJobs;