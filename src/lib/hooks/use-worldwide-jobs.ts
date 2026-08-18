import { useCallback, useEffect, useState } from 'react';
import { getWorldwideJobs } from '@/lib/actions/jobs/get-worldwide-jobs';

type SortOption = 'featured' | 'latest' | 'salary';

interface UseWorldwideJobsOptions {
  limit?: number;
  category?: string;
  sort?: SortOption;
}

type WorldwideJobsResult = Awaited<
  ReturnType<typeof getWorldwideJobs>
>;

type WorldwideJob = WorldwideJobsResult['jobs'][number];

interface UseWorldwideJobsResult {
  jobs: WorldwideJob[];
  total: number;
  isLoading: boolean;
  error: Error | null;
  loadMore: () => void;
  refetch: () => void;
}

export function useWorldwideJobs(
  options?: UseWorldwideJobsOptions,
): UseWorldwideJobsResult {
  const [jobs, setJobs] = useState<WorldwideJob[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [page, setPage] = useState(1);

  const fetchJobs = useCallback(
    async (reset = false) => {
      setIsLoading(true);

      try {
        const result = await getWorldwideJobs({
          limit: options?.limit || 4,
          page: reset ? 1 : page,
          category: options?.category,
          sort: options?.sort,
        });

        setJobs((previousJobs) =>
          reset ? result.jobs : [...previousJobs, ...result.jobs],
        );

        setTotal(result.total);

        if (reset) {
          setPage(1);
        }

        setError(null);
      } catch (err) {
        setError(
          err instanceof Error
            ? err
            : new Error('Failed to fetch worldwide jobs'),
        );
      } finally {
        setIsLoading(false);
      }
    },
    [options?.limit, options?.category, options?.sort, page],
  );

  const loadMore = useCallback(() => {
    setPage((currentPage) => currentPage + 1);
  }, []);

  const refetch = useCallback(() => {
    fetchJobs(true);
  }, [fetchJobs]);

  useEffect(() => {
    fetchJobs(true);
  }, [options?.category, options?.sort]);

  useEffect(() => {
    if (page > 1) {
      fetchJobs(false);
    }
  }, [page]);

  return {
    jobs,
    total,
    isLoading,
    error,
    loadMore,
    refetch,
  };
}