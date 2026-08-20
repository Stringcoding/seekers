// src/lib/actions/jobs/get-jobs-for-country.ts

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

// ✅ Helper functions
function getSalarySuffix(type?: string | null): string {
  if (!type) return '';
  const map: Record<string, string> = {
    hourly: '/hr',
    yearly: '/yr',
    monthly: '/mo',
    'per-project': '/project',
    'per-task': '/task',
  };
  return map[type] || '';
}

function formatPostedDate(date?: string | null): string {
  if (!date) return '';
  try {
    return new Date(date).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function getTimeAgo(dateString: string): string {
  try {
    const diff = Math.floor(
      (Date.now() - new Date(dateString).getTime()) / (1000 * 60)
    );
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

/**
 * ✅ TRANSFORM raw Supabase job data into the format JobCard expects
 */
function transformJobForCard(rawJob: any): any {
  // Handle company data - it could be an array or object
  let companyData = rawJob.companies;
  if (Array.isArray(companyData) && companyData.length > 0) {
    companyData = companyData[0];
  }

  const salaryMin = rawJob.salary_min;
  const salaryMax = rawJob.salary_max;
  const salaryCurrency = rawJob.salary_currency || '$';
  const salaryType = rawJob.salary_type;

  let salaryDisplay = 'Competitive';
  if (salaryMin && salaryMax) {
    salaryDisplay = `${salaryCurrency}${salaryMin.toLocaleString()} - ${salaryCurrency}${salaryMax.toLocaleString()}`;
    if (salaryType) {
      salaryDisplay += ` ${getSalarySuffix(salaryType)}`;
    }
  } else if (salaryMin) {
    salaryDisplay = `${salaryCurrency}${salaryMin.toLocaleString()}+`;
    if (salaryType) {
      salaryDisplay += ` ${getSalarySuffix(salaryType)}`;
    }
  } else if (salaryMax) {
    salaryDisplay = `Up to ${salaryCurrency}${salaryMax.toLocaleString()}`;
    if (salaryType) {
      salaryDisplay += ` ${getSalarySuffix(salaryType)}`;
    }
  }

  return {
    id: rawJob.id,
    title: rawJob.title,
    slug: rawJob.slug,
    // ✅ Extract company fields to root level
    company: companyData?.name || 'Partner Company',
    companyLogo: companyData?.logo_url || undefined,
    companyId: companyData?.id || rawJob.company_id,
    companyVerified: companyData?.is_verified || false,
    location: rawJob.location || 'Remote',
    salary: salaryDisplay,
    salaryMin: salaryMin || undefined,
    salaryMax: salaryMax || undefined,
    salaryCurrency: salaryCurrency,
    salaryType: salaryType as 'hourly' | 'yearly' | 'monthly' | 'per-project' | 'per-task' | undefined,
    postedAt: rawJob.posted_at,
    postedTime: formatPostedDate(rawJob.posted_at),
    // ✅ For JobCard, use `type` field
    type: (rawJob.employment_type || 'contract') as 'contract' | 'full-time' | 'one-time-gig' | 'part-time' | 'freelance',
    category: rawJob.category || ['AI Training'],
    isFeatured: rawJob.is_featured || false,
    isRemote: rawJob.is_remote || false,
    isUrgent: rawJob.is_urgent || false,
    isWorldwide: rawJob.is_worldwide || false,
    countries: rawJob.countries || [],
    experienceLevel: rawJob.experience_level as 'entry' | 'mid' | 'senior' | 'lead' | 'director' | undefined,
    description: rawJob.description,
    applicationCount: rawJob.applications_count || 0,
    views: rawJob.views_count || 0,
    saved: false,
    applied: false,
    // ✅ Keep for debugging
    _raw: rawJob,
  };
}

export async function getJobsForCountry({
  countryCode,
  limit = 8,
  page = 1,
  category,
  sort = 'featured',
}: GetJobsForCountryParams): Promise<{
  jobs: any[]; // Using any[] but it's actually Job[]
  total: number;
}> {
  try {
    const supabase = await createClient();

    const offset = (page - 1) * limit;

    const normalizedCountryCode = countryCode.trim().toUpperCase();

    if (!normalizedCountryCode) {
      return { jobs: [], total: 0 };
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
          experience_level,
          applications_count,
          views_count,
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
      .or(`countries.cs.{${normalizedCountryCode}},is_worldwide.eq.true`);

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
        console.error('Error fetching category:', categoryError);
      }

      if (categoryData) {
        const { data: jobCategories, error: jobCategoriesError } =
          await supabase
            .from('job_categories')
            .select('job_id')
            .eq('category_id', categoryData.id);

        if (jobCategoriesError) {
          console.error('Error fetching job categories:', jobCategoriesError);
        }

        const jobIds = jobCategories?.map((item) => item.job_id) ?? [];

        if (jobIds.length > 0) {
          query = query.in('id', jobIds);
        } else {
          query = query.eq('id', '00000000-0000-0000-0000-000000000000');
        }
      } else {
        query = query.eq('id', '00000000-0000-0000-0000-000000000000');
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

    query = query.range(offset, offset + limit - 1);

    // ============================================================
    // EXECUTE QUERY
    // ============================================================

    const { data, count, error } = await query;

    if (error) {
      console.error('Error fetching jobs for country:', error);
      return { jobs: [], total: 0 };
    }

    // ============================================================
    // ✅ TRANSFORM JOBS BEFORE RETURNING
    // ============================================================

    const transformedJobs = (data ?? []).map(transformJobForCard);

    // ✅ Log for debugging
    console.log('✅ getJobsForCountry transformed:', {
      total: count,
      jobsCount: transformedJobs.length,
      firstJob: transformedJobs[0]?.title,
      firstCompany: transformedJobs[0]?.company,
      firstCompanyLogo: transformedJobs[0]?.companyLogo,
    });

    return {
      jobs: transformedJobs,
      total: count ?? 0,
    };
  } catch (error) {
    console.error('Unexpected error fetching jobs for country:', error);
    return { jobs: [], total: 0 };
  }
}