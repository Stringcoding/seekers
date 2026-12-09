import type { SupabaseClient } from '@supabase/supabase-js';

export type JobArrangement =
  | 'latest'
  | 'oldest'
  | 'random'
  | 'company_mix'
  | 'category_mix'
  | 'updated';

export interface SortableJob {
  id: string;
  company_id?: string | null;
  category?: string[] | null;
  posted_at?: string | null;
  updated_at?: string | null;
}

interface JobSortSettings {
  job_arrangement: JobArrangement | null;
  shuffle_seed: number | null;
}

/**
 * Reads the global job arrangement from site_settings.
 */
export async function getGlobalJobArrangement(
  supabase: SupabaseClient,
): Promise<{
  arrangement: JobArrangement;
  seed: number;
}> {
  const { data, error } = await supabase
    .from('site_settings')
    .select('job_arrangement, shuffle_seed')
    .eq('id', 1)
    .maybeSingle<JobSortSettings>();

  if (error) {
    console.error('Failed to load job arrangement:', error.message);
  }

  const validArrangements: JobArrangement[] = [
    'latest',
    'oldest',
    'random',
    'company_mix',
    'category_mix',
    'updated',
  ];

  const arrangement = validArrangements.includes(
    data?.job_arrangement as JobArrangement,
  )
    ? (data!.job_arrangement as JobArrangement)
    : 'latest';

  return {
    arrangement,
    seed: data?.shuffle_seed ?? 1,
  };
}

/**
 * Deterministic hash.
 * The same job ID and seed always produce the same result.
 */
function seededHash(value: string, seed: number): number {
  let hash = (2166136261 ^ seed) >>> 0;

  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

/**
 * Applies deterministic ordering to an array of jobs.
 *
 * IMPORTANT:
 * For paginated listings, sort all matching jobs BEFORE slicing
 * the requested page. Sorting an already-paginated page will not
 * produce globally consistent pagination.
 */
export function sortJobsDeterministically<T extends SortableJob>(
  jobs: T[],
  arrangement: JobArrangement,
  seed: number,
): T[] {
  const result = [...jobs];

  switch (arrangement) {
    case 'oldest':
      return result.sort(
        (a, b) =>
          new Date(a.posted_at ?? 0).getTime() -
          new Date(b.posted_at ?? 0).getTime(),
      );

    case 'updated':
      return result.sort(
        (a, b) =>
          new Date(b.updated_at ?? 0).getTime() -
          new Date(a.updated_at ?? 0).getTime(),
      );

    case 'company_mix':
      return result.sort((a, b) => {
        const companyA = a.company_id ?? 'unknown';
        const companyB = b.company_id ?? 'unknown';

        const hashA = seededHash(`${companyA}:${a.id}`, seed);
        const hashB = seededHash(`${companyB}:${b.id}`, seed);

        return hashA - hashB || a.id.localeCompare(b.id);
      });

    case 'category_mix':
      return result.sort((a, b) => {
        const categoryA = [...(a.category ?? [])].sort()[0] ?? 'uncategorized';
        const categoryB = [...(b.category ?? [])].sort()[0] ?? 'uncategorized';

        const hashA = seededHash(`${categoryA}:${a.id}`, seed);
        const hashB = seededHash(`${categoryB}:${b.id}`, seed);

        return hashA - hashB || a.id.localeCompare(b.id);
      });

    case 'random':
      return result.sort((a, b) => {
        const hashA = seededHash(a.id, seed);
        const hashB = seededHash(b.id, seed);

        return hashA - hashB || a.id.localeCompare(b.id);
      });

    case 'latest':
    default:
      return result.sort(
        (a, b) =>
          new Date(b.posted_at ?? 0).getTime() -
          new Date(a.posted_at ?? 0).getTime(),
      );
  }
}

/**
 * Applies database-supported ordering to a Supabase query.
 *
 * Random and mix arrangements must use
 * sortJobsDeterministically() on the complete result set.
 */
export async function applyGlobalJobSort(
  supabase: SupabaseClient,
  query: any,
): Promise<{
  query: any;
  arrangement: JobArrangement;
  seed: number;
}> {
  const { arrangement, seed } = await getGlobalJobArrangement(supabase);

  switch (arrangement) {
    case 'oldest':
      query = query
        .order('posted_at', { ascending: true })
        .order('id', { ascending: true });
      break;

    case 'updated':
      query = query
        .order('updated_at', { ascending: false })
        .order('id', { ascending: true });
      break;

    case 'latest':
    default:
      query = query
        .order('posted_at', { ascending: false })
        .order('id', { ascending: true });
      break;
  }

  return { query, arrangement, seed };
}
