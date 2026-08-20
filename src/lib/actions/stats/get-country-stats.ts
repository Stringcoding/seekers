// src/lib/actions/stats/get-country-stats.ts

'use server';

import { createClient } from '@/lib/supabase/server';

export interface CountryStats {
  total_jobs: number;
  featured_jobs: number;
  urgent_jobs: number;
  remote_jobs: number;
  contract_jobs: number;
  fulltime_jobs: number;
  gig_jobs: number;
  companies: number;
  avg_salary_min: number | null;
  avg_salary_max: number | null;
}

export async function getCountryStats(countryCode: string): Promise<CountryStats | null> {
  try {
    if (!countryCode) {
      return null;
    }

    const supabase = await createClient();

    // ✅ Build query - match what the JobFeed does
    let query = supabase
      .from('jobs')
      .select(
        `
        id,
        company_id,
        employment_type,
        is_featured,
        is_urgent,
        is_remote,
        salary_min,
        salary_max,
        is_worldwide,
        countries
      `,
        { count: 'exact' }
      )
      .eq('is_active', true)
      .eq('status', 'published');

    // ✅ Include both country-specific AND worldwide jobs
    if (countryCode && countryCode !== 'WW') {
      query = query.or(
        `countries.cs.{${countryCode}},is_worldwide.eq.true`
      );
    }

    const { data, count, error } = await query;

    if (error) {
      console.error('❌ getCountryStats error:', error);
      return null;
    }

    if (!data || data.length === 0) {
      return {
        total_jobs: 0,
        featured_jobs: 0,
        urgent_jobs: 0,
        remote_jobs: 0,
        contract_jobs: 0,
        fulltime_jobs: 0,
        gig_jobs: 0,
        companies: 0,
        avg_salary_min: null,
        avg_salary_max: null,
      };
    }

    // ✅ Calculate stats
    const featuredJobs = data.filter((job: any) => job.is_featured).length;
    const urgentJobs = data.filter((job: any) => job.is_urgent).length;
    const remoteJobs = data.filter((job: any) => job.is_remote).length;
    const contractJobs = data.filter((job: any) => job.employment_type === 'contract').length;
    const fulltimeJobs = data.filter((job: any) => job.employment_type === 'full-time').length;
    const gigJobs = data.filter((job: any) => job.employment_type === 'one-time-gig').length;

    // ✅ Count unique companies
    const uniqueCompanies = new Set(
      data.map((job: any) => job.company_id).filter(Boolean)
    );

    // ✅ Calculate average salary
    const jobsWithSalary = data.filter(
      (job: any) => job.salary_min !== null && job.salary_max !== null
    );

    let avgSalaryMin: number | null = null;
    let avgSalaryMax: number | null = null;

    if (jobsWithSalary.length > 0) {
      const sumMin = jobsWithSalary.reduce((acc: number, job: any) => acc + Number(job.salary_min), 0);
      const sumMax = jobsWithSalary.reduce((acc: number, job: any) => acc + Number(job.salary_max), 0);
      avgSalaryMin = Math.round(sumMin / jobsWithSalary.length);
      avgSalaryMax = Math.round(sumMax / jobsWithSalary.length);
    }

    return {
      total_jobs: count || 0,
      featured_jobs: featuredJobs,
      urgent_jobs: urgentJobs,
      remote_jobs: remoteJobs,
      contract_jobs: contractJobs,
      fulltime_jobs: fulltimeJobs,
      gig_jobs: gigJobs,
      companies: uniqueCompanies.size,
      avg_salary_min: avgSalaryMin,
      avg_salary_max: avgSalaryMax,
    };
  } catch (error) {
    console.error('❌ getCountryStats error:', error);
    return null;
  }
}