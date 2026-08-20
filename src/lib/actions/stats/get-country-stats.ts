'use server';

import { createClient } from '@/lib/supabase/server';

// ============================================================
// TYPES
// ============================================================

export interface CountryStats {
  countryCode: string;
  totalJobs: number;
  featuredJobs: number;
  remoteJobs: number;
  totalCompanies: number;
  newToday: number;
}

export interface CountryCategoryStats {
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  jobCount: number;
  featuredJobs: number;
  remoteJobs: number;
}

// ============================================================
// HELPERS
// ============================================================

function isValidCountryCode(countryCode: string): boolean {
  return /^[A-Z]{2}$|^WW$/i.test(countryCode);
}

// ============================================================
// GET COUNTRY STATS
// ============================================================

export async function getCountryStats(
  countryCode: string
): Promise<CountryStats | null> {
  try {
    const supabase = await createClient();

    const normalizedCountryCode = countryCode.trim().toUpperCase();

    if (!isValidCountryCode(normalizedCountryCode)) {
      console.warn(
        `Invalid country code supplied to getCountryStats: ${countryCode}`
      );

      return null;
    }

    // ============================================================
    // BASE COUNTRY FILTER
    // ============================================================

    const countryFilter =
      normalizedCountryCode === 'WW'
        ? 'is_worldwide.eq.true'
        : `countries.cs.{${normalizedCountryCode}},is_worldwide.eq.true`;

    // ============================================================
    // TOTAL JOBS
    // ============================================================

    const { count: totalJobs, error: totalJobsError } = await supabase
      .from('jobs')
      .select('*', {
        count: 'exact',
        head: true,
      })
      .eq('is_active', true)
      .eq('status', 'published')
      .or(countryFilter);

    if (totalJobsError) {
      console.error(
        'Error fetching total country jobs:',
        totalJobsError
      );
    }

    // ============================================================
    // FEATURED JOBS
    // ============================================================

    const { count: featuredJobs, error: featuredJobsError } =
      await supabase
        .from('jobs')
        .select('*', {
          count: 'exact',
          head: true,
        })
        .eq('is_active', true)
        .eq('status', 'published')
        .eq('is_featured', true)
        .or(countryFilter);

    if (featuredJobsError) {
      console.error(
        'Error fetching featured country jobs:',
        featuredJobsError
      );
    }

    // ============================================================
    // REMOTE JOBS
    // ============================================================

    const { count: remoteJobs, error: remoteJobsError } =
      await supabase
        .from('jobs')
        .select('*', {
          count: 'exact',
          head: true,
        })
        .eq('is_active', true)
        .eq('status', 'published')
        .eq('is_remote', true)
        .or(countryFilter);

    if (remoteJobsError) {
      console.error(
        'Error fetching remote country jobs:',
        remoteJobsError
      );
    }

    // ============================================================
    // COMPANIES
    // ============================================================

    const { data: companyJobs, error: companyError } =
      await supabase
        .from('jobs')
        .select('company_id')
        .eq('is_active', true)
        .eq('status', 'published')
        .or(countryFilter);

    if (companyError) {
      console.error(
        'Error fetching country companies:',
        companyError
      );
    }

    const uniqueCompanies = new Set(
      (companyJobs ?? [])
        .map((job) => job.company_id)
        .filter(
          (companyId): companyId is string =>
            Boolean(companyId)
        )
    );

    // ============================================================
    // NEW JOBS TODAY
    // ============================================================

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const { count: newToday, error: newTodayError } =
      await supabase
        .from('jobs')
        .select('*', {
          count: 'exact',
          head: true,
        })
        .eq('is_active', true)
        .eq('status', 'published')
        .gte('posted_at', today.toISOString())
        .or(countryFilter);

    if (newTodayError) {
      console.error(
        'Error fetching new country jobs:',
        newTodayError
      );
    }

    // ============================================================
    // RESULT
    // ============================================================

    return {
      countryCode: normalizedCountryCode,
      totalJobs: totalJobs ?? 0,
      featuredJobs: featuredJobs ?? 0,
      remoteJobs: remoteJobs ?? 0,
      totalCompanies: uniqueCompanies.size,
      newToday: newToday ?? 0,
    };
  } catch (error) {
    console.error(
      'Unexpected error fetching country stats:',
      error
    );

    return null;
  }
}

// ============================================================
// GET COUNTRY CATEGORY STATS
// ============================================================

export async function getCountryCategoryStats(
  countryCode: string
): Promise<CountryCategoryStats[]> {
  try {
    const supabase = await createClient();

    const normalizedCountryCode = countryCode.trim().toUpperCase();

    if (!isValidCountryCode(normalizedCountryCode)) {
      console.warn(
        `Invalid country code supplied to getCountryCategoryStats: ${countryCode}`
      );

      return [];
    }

    // ============================================================
    // GET CATEGORIES
    // ============================================================

    const { data: categories, error: categoriesError } =
      await supabase
        .from('categories')
        .select('id, name, slug')
        .order('name', {
          ascending: true,
        });

    if (categoriesError) {
      console.error(
        'Error fetching categories:',
        categoriesError
      );

      return [];
    }

    if (!categories || categories.length === 0) {
      return [];
    }

    // ============================================================
    // GET ACTIVE/PUBLISHED JOBS
    // ============================================================

    let jobsQuery = supabase
      .from('jobs')
      .select(
        `
          id,
          is_featured,
          is_remote,
          is_worldwide,
          countries
        `
      )
      .eq('is_active', true)
      .eq('status', 'published');

    if (normalizedCountryCode === 'WW') {
      jobsQuery = jobsQuery.eq('is_worldwide', true);
    } else {
      jobsQuery = jobsQuery.or(
        `countries.cs.{${normalizedCountryCode}},is_worldwide.eq.true`
      );
    }

    const { data: jobs, error: jobsError } =
      await jobsQuery;

    if (jobsError) {
      console.error(
        'Error fetching country category jobs:',
        jobsError
      );

      return [];
    }

    if (!jobs || jobs.length === 0) {
      return categories.map((category) => ({
        categoryId: category.id,
        categoryName: category.name,
        categorySlug: category.slug,
        jobCount: 0,
        featuredJobs: 0,
        remoteJobs: 0,
      }));
    }

    // ============================================================
    // GET JOB/CATEGORY RELATIONSHIPS
    // ============================================================

    const jobIds = jobs.map((job) => job.id);

    const { data: jobCategories, error: jobCategoriesError } =
      await supabase
        .from('job_categories')
        .select('job_id, category_id')
        .in('job_id', jobIds);

    if (jobCategoriesError) {
      console.error(
        'Error fetching job category relationships:',
        jobCategoriesError
      );

      return [];
    }

    // ============================================================
    // CREATE JOB LOOKUP
    // ============================================================

    const jobMap = new Map(
      jobs.map((job) => [
        job.id,
        {
          isFeatured: Boolean(job.is_featured),
          isRemote: Boolean(job.is_remote),
        },
      ])
    );

    // ============================================================
    // INITIALIZE CATEGORY STATS
    // ============================================================

    const stats = new Map<
      string,
      CountryCategoryStats
    >();

    categories.forEach((category) => {
      stats.set(category.id, {
        categoryId: category.id,
        categoryName: category.name,
        categorySlug: category.slug,
        jobCount: 0,
        featuredJobs: 0,
        remoteJobs: 0,
      });
    });

    // ============================================================
    // CALCULATE STATS
    // ============================================================

    (jobCategories ?? []).forEach((relation) => {
      const categoryStats = stats.get(
        relation.category_id
      );

      const job = jobMap.get(relation.job_id);

      if (!categoryStats || !job) {
        return;
      }

      categoryStats.jobCount += 1;

      if (job.isFeatured) {
        categoryStats.featuredJobs += 1;
      }

      if (job.isRemote) {
        categoryStats.remoteJobs += 1;
      }
    });

    // ============================================================
    // RETURN SORTED RESULTS
    // ============================================================

    return Array.from(stats.values()).sort(
      (a, b) => b.jobCount - a.jobCount
    );
  } catch (error) {
    console.error(
      'Unexpected error fetching country category stats:',
      error
    );

    return [];
  }
}

// ============================================================
// DEFAULT EXPORT
// ============================================================

export default getCountryStats;