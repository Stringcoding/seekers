'use server';

import { createClient } from '@/lib/supabase/server';

export interface CountryStats {
  countryCode: string;
  totalJobs: number;
  featuredJobs: number;
  remoteJobs: number;
  totalCompanies: number;
  newToday: number;
}

export async function getCountryStats(
  countryCode: string
): Promise<CountryStats | null> {
  const supabase = await createClient();

  try {
    // Get jobs in this country + worldwide
    const { count: totalJobs } = await supabase
      .from('jobs')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)
      .eq('status', 'published')
      .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

    // Get featured jobs
    const { count: featuredJobs } = await supabase
      .from('jobs')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)
      .eq('status', 'published')
      .eq('is_featured', true)
      .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

    // Get remote jobs
    const { count: remoteJobs } = await supabase
      .from('jobs')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)
      .eq('status', 'published')
      .eq('is_remote', true)
      .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

    // Get companies with jobs in this country
    const { data: companyJobs } = await supabase
      .from('jobs')
      .select('company_id')
      .eq('is_active', true)
      .eq('status', 'published')
      .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

    const uniqueCompanies = new Set(
      companyJobs?.map((j) => j.company_id).filter(Boolean) || []
    );

    // Get new jobs today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { count: newToday } = await supabase
      .from('jobs')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)
      .eq('status', 'published')
      .gte('posted_at', today.toISOString())
      .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

    return {
      countryCode,
      totalJobs: totalJobs || 0,
      featuredJobs: featuredJobs || 0,
      remoteJobs: remoteJobs || 0,
      totalCompanies: uniqueCompanies.size,
      newToday: newToday || 0,
    };
  } catch (error) {
    console.error('Error fetching country stats:', error);
    return null;
  }
}