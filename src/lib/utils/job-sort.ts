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
  
  const { data, error } = await supabase.rpc('get_sorted_jobs', {
    // 🟢 Exact parameter names matching your SQL function
    p_arrangement: arrangement,
    p_seed: seed,
    p_offset: from,
    p_limit: limit,
    p_country: null,         // Add your country variable here if needed
    p_category_id: null,     // Add your category ID here if needed
    p_employment_type: null, // Add your employment type here if needed
    p_remote: null,          // Add your remote boolean here if needed
    p_search: null,          // Add your search string here if needed
    p_featured: null,        // Add your featured boolean here if needed
  });

  if (error) {
    // 🟢 Print the REAL error to Vercel
    console.error('GET_SORTED_JOBS_RPC_ERROR:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    throw new Error(`Failed to load sorted jobs: ${error.message}`);
  }

  return data;
}
