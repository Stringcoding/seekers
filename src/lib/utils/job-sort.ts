import type { SupabaseClient } from '@supabase/supabase-js';

export type JobArrangement = 'latest' | 'oldest' | 'random' | 'company_mix' | 'category_mix' | 'updated';

export async function getGlobalJobArrangement(supabase: SupabaseClient): Promise<{ arrangement: JobArrangement; seed: number }> {
  const { data } = await supabase.from('site_settings').select('job_arrangement, shuffle_seed').eq('id', 1).maybeSingle();
  return {
    arrangement: (data?.job_arrangement as JobArrangement) || 'latest',
    seed: data?.shuffle_seed ?? 1,
  };
}

export async function fetchSortedJobs(
  supabase: SupabaseClient,
  arrangement: JobArrangement,
  seed: number,
  from: number,
  to: number,
) {
  const limit = to - from + 1;
  
  // 🟢 FIX: Explicitly check the session before fetching
  // This prevents the "Auth session missing" error from crashing the RPC
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  
  if (authError && authError.message !== 'Auth session missing!') {
    console.error('Auth error:', authError);
  }

  const { data, error } = await supabase.rpc('get_sorted_jobs', {
    p_arrangement: arrangement,
    p_seed: seed,
    p_offset: from,
    p_limit: limit,
  });

  if (error) {
    console.error('[RPC Error]:', error);
    throw new Error(`Failed to load sorted jobs: ${error.message}`);
  }

  return data;
}
