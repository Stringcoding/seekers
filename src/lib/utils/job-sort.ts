import type { SupabaseClient } from '@supabase/supabase-js';

export type JobArrangement =
  | 'latest'
  | 'oldest'
  | 'random'
  | 'company_mix'
  | 'category_mix'
  | 'updated';

export async function getGlobalJobArrangement(
  supabase: SupabaseClient,
): Promise<{ arrangement: JobArrangement; seed: number }> {
  const { data } = await supabase
    .from('site_settings')
    .select('job_arrangement, shuffle_seed')
    .eq('id', 1)
    .maybeSingle();

  return {
    arrangement: (data?.job_arrangement as JobArrangement) || 'latest',
    seed: data?.shuffle_seed ?? 1,
  };
}

// 🟢 UPDATED: Now accepts all filters
export async function fetchSortedJobs(
  supabase: SupabaseClient,
  arrangement: JobArrangement,
  seed: number,
  from: number,
  to: number,
  filters: {
    country?: string | null;
    categoryId?: string | null;
    employmentType?: string | null;
    remote?: boolean | null;
    search?: string | null;
    featured?: boolean | null;
  } = {}
) {
  const limit = to - from + 1;
  
  const { data, error } = await supabase.rpc('get_sorted_jobs', {
    p_arrangement: arrangement,
    p_seed: seed,
    p_offset: from,
    p_limit: limit,
    p_country: filters.country || null,
    p_category_id: filters.categoryId || null,
    p_employment_type: filters.employmentType || null,
    p_remote: filters.remote || null,
    p_search: filters.search || null,
    p_featured: filters.featured || null,
  });

  if (error) {
    console.error('[RPC Error]:', error);
    throw new Error(`Failed to load sorted jobs: ${error.message}`);
  }

  return data;
}
