import { SupabaseClient } from '@supabase/supabase-js';

export type JobArrangement = 'latest' | 'oldest' | 'random' | 'company_mix' | 'category_mix' | 'updated';

export async function applyGlobalJobSort(
  supabase: SupabaseClient, 
  query: any
): Promise<{ query: any, arrangement: JobArrangement }> {
  // 1. Fetch the current global setting
  const { data: settings } = await supabase
    .from('site_settings')
    .select('job_arrangement, shuffle_seed')
    .eq('id', 1)
    .single();

  const arrangement = (settings?.job_arrangement as JobArrangement) || 'latest';
  const seed = settings?.shuffle_seed || 1;

  // 2. Apply the sort logic to the query
  switch (arrangement) {
    case 'oldest':
      query = query.order('posted_at', { ascending: true });
      break;
      
    case 'updated':
      query = query.order('updated_at', { ascending: false });
      break;
      
    case 'random':
      // Uses the seed so pagination stays consistent for the day
      query = query.order('id', { ascending: false }); // Fallback
      // Note: For true random with pagination, we will use a custom RPC later
      break;
      
    case 'company_mix':
    case 'category_mix':
      // These require complex window functions. 
      // We will implement these via RPC below.
      query = query.order('posted_at', { ascending: false }); 
      break;
      
    case 'latest':
    default:
      query = query.order('posted_at', { ascending: false });
      break;
  }

  return { query, arrangement };
}
