// src/lib/actions/jobs/get-jobs-for-country.ts

'use server';

import { createClient } from '@/lib/supabase/server';

export interface GetJobsForCountryParams {
  countryCode: string;
  limit?: number;
  offset?: number;
  sort?: 'featured' | 'latest' | 'salary';
  category?: string;
  remote?: boolean;
  employmentType?: string;
  search?: string;
}

export interface JobWithCompany {
  id: string;
  title: string;
  slug: string;
  employment_type: string;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_type: string | null;
  is_remote: boolean;
  location: string | null;
  is_featured: boolean;
  is_urgent: boolean;
  posted_at: string;
  is_worldwide: boolean;
  countries: string[];
  companies: {
    name: string;
    slug: string;
    logo_url: string | null;
    is_verified: boolean;
  } | null;
}

export async function getJobsForCountry({
  countryCode,
  limit = 20,
  offset = 0,
  sort = 'featured',
  category,
  remote,
  employmentType,
  search,
}: GetJobsForCountryParams): Promise<{
  jobs: JobWithCompany[];
  total: number;
}> {
  try {
    if (!countryCode) {
      return { jobs: [], total: 0 };
    }

    const supabase = await createClient();

    // ✅ Build the query exactly like JobFeed does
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
      .eq('status', 'published');

    // ✅ IMPORTANT: Include both country-specific AND worldwide jobs
    if (countryCode && countryCode !== 'WW') {
      query = query.or(
        `countries.cs.{${countryCode}},is_worldwide.eq.true`
      );
    }

    // ✅ Category filter - use maybeSingle()
    if (category) {
      const { data: categoryData } = await supabase
        .from('categories')
        .select('id')
        .eq('slug', category)
        .maybeSingle();

      if (categoryData) {
        const { data: jobCategories } = await supabase
          .from('job_categories')
          .select('job_id')
          .eq('category_id', categoryData.id);

        const jobIds = jobCategories?.map((jc) => jc.job_id) || [];
        
        if (jobIds.length > 0) {
          query = query.in('id', jobIds);
        } else {
          // No jobs in this category
          return { jobs: [], total: 0 };
        }
      }
    }

    if (remote) {
      query = query.eq('is_remote', true);
    }

    if (employmentType) {
      query = query.eq('employment_type', employmentType);
    }

    if (search && search.trim()) {
      const safeQuery = search.trim().replace(/[%_]/g, '').slice(0, 100);
      if (safeQuery) {
        query = query.or(
          `title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`
        );
      }
    }

    // ✅ Sorting - same as JobFeed
    if (sort === 'latest') {
      query = query.order('posted_at', { ascending: false });
    } else if (sort === 'salary') {
      query = query.order('salary_max', { ascending: false, nullsFirst: false });
    } else {
      // Default: featured first
      query = query
        .order('is_featured', { ascending: false })
        .order('posted_at', { ascending: false });
    }

    // ✅ Pagination
    query = query.range(offset, offset + limit - 1);

    const { data, count, error } = await query;

    if (error) {
      console.error('❌ getJobsForCountry error:', error);
      return { jobs: [], total: 0 };
    }

    // ✅ Transform the data to match the expected format
    const jobs = (data || []).map((job: any) => {
      const companyData = Array.isArray(job.companies) 
        ? job.companies[0] 
        : job.companies;

      return {
        id: job.id,
        title: job.title,
        slug: job.slug,
        employment_type: job.employment_type,
        salary_min: job.salary_min,
        salary_max: job.salary_max,
        salary_currency: job.salary_currency,
        salary_type: job.salary_type,
        is_remote: job.is_remote || false,
        location: job.location,
        is_featured: job.is_featured || false,
        is_urgent: job.is_urgent || false,
        posted_at: job.posted_at,
        is_worldwide: job.is_worldwide || false,
        countries: job.countries || [],
        companies: companyData ? {
          name: companyData.name,
          slug: companyData.slug,
          logo_url: companyData.logo_url,
          is_verified: companyData.is_verified || false,
        } : null,
      };
    });

    return {
      jobs,
      total: count || 0,
    };
  } catch (error) {
    console.error('❌ getJobsForCountry error:', error);
    return { jobs: [], total: 0 };
  }
}