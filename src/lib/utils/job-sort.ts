import type { SupabaseClient } from '@supabase/supabase-js';

export type JobArrangement =
  | 'latest'
  | 'oldest'
  | 'random'
  | 'company_mix'
  | 'category_mix'
  | 'updated';

interface JobSortSettings {
  job_arrangement: JobArrangement | null;
  shuffle_seed: number | null;
}

/**
 * Reads the global job arrangement from site_settings.
 */
export async function getGlobalJobArrangement(
  supabase: SupabaseClient,
): Promise<{ arrangement: JobArrangement; seed: number }> {
  const { data, error } = await supabase
    .from('site_settings')
    .select('job_arrangement, shuffle_seed')
    .eq('id', 1)
    .maybeSingle<JobSortSettings>();

  if (error) {
    console.error('Failed to load job arrangement:', error.message);
  }

  const validArrangements: JobArrangement[] = [
    'latest', 'oldest', 'random', 'company_mix', 'category_mix', 'updated',
  ];

  const arrangement = validArrangements.includes(data?.job_arrangement as JobArrangement)
    ? (data!.job_arrangement as JobArrangement)
    : 'latest';

  return {
    arrangement,
    seed: data?.shuffle_seed ?? 1,
  };
}

/**
 * Fetches jobs using the Postgres RPC for deterministic pagination.
 * This must be used instead of standard .range() queries for all modes
 * to ensure consistency and performance.
 */
export async function fetchSortedJobs(
  supabase: SupabaseClient,
  arrangement: JobArrangement,
  seed: number,
  from: number,
  to: number,
) {
  const limit = to - from + 1;
  
  const { data, error } = await supabase.rpc('get_sorted_jobs', {
    arrangement,
    seed_val: seed,
    page_offset: from,
    page_limit: limit,
  });

  if (error) {
    // 🟢 Log the full error object to Vercel
    console.error('[RPC Error Details]:', JSON.stringify(error, null, 2));
    throw new Error(`Failed to load sorted jobs: ${error.message}`);
  }

  return data;
}
