'use server';

import { createClient } from '@/lib/supabase/server';

interface JobEligibilityResult {
  isEligible: boolean;
  eligibleCountries: string[];
  isWorldwide: boolean;
}

export async function getJobEligibility(
  jobId: string,
  countryCode: string
): Promise<JobEligibilityResult> {
  const supabase = await createClient();

  const { data: job, error } = await supabase
    .from('jobs')
    .select('countries, is_worldwide')
    .eq('id', jobId)
    .single();

  if (error || !job) {
    return {
      isEligible: false,
      eligibleCountries: [],
      isWorldwide: false,
    };
  }

  const isWorldwide = job.is_worldwide || false;
  const eligibleCountries = job.countries || [];
  const isEligible = isWorldwide || eligibleCountries.includes(countryCode);

  return {
    isEligible,
    eligibleCountries,
    isWorldwide,
  };
}

export async function getBulkJobEligibility(
  jobIds: string[],
  countryCode: string
): Promise<Record<string, JobEligibilityResult>> {
  const supabase = await createClient();

  const { data: jobs, error } = await supabase
    .from('jobs')
    .select('id, countries, is_worldwide')
    .in('id', jobIds);

  if (error || !jobs) {
    return {};
  }

  const results: Record<string, JobEligibilityResult> = {};

  jobs.forEach((job) => {
    const isWorldwide = job.is_worldwide || false;
    const eligibleCountries = job.countries || [];
    const isEligible = isWorldwide || eligibleCountries.includes(countryCode);

    results[job.id] = {
      isEligible,
      eligibleCountries,
      isWorldwide,
    };
  });

  return results;
}
