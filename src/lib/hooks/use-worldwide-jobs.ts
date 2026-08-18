import { useEffect, useState } from 'react';
import { getWorldwideJobs } from '@/lib/actions/jobs/get-worldwide-jobs';
import { WorldwideJob } from '@/types/job';  // ✅ Import WorldwideJob

// ✅ Use WorldwideJob type
interface UseWorldwideJobsOptions {
  limit?: number;
  category?: string;
  sort?: 'featured' | 'latest' | 'salary';
}

interface UseWorldwideJobsResult {
  jobs: WorldwideJob[];  // ✅ Changed from Job[] to WorldwideJob[]
  total: number;
  isLoading: boolean;
  error: Error | null;
  loadMore: () => void;
  refetch: () => void;
}

export function useWorldwideJobs(
  options?: UseWorldwideJobsOptions
): UseWorldwideJobsResult {
  const [jobs, setJobs] = useState<WorldwideJob[]>([]);  // ✅ Changed from Job[] to WorldwideJob[]
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [page, setPage] = useState(1);

  const fetchJobs = async (reset = false) => {
    setIsLoading(true);
    try {
      const result = await getWorldwideJobs({
        limit: options?.limit || 4,
        page: reset ? 1 : page,
        category: options?.category,
        sort: options?.sort,
      });

      setJobs(reset ? result.jobs : [...jobs, ...result.jobs]);
      setTotal(result.total);
      if (reset) setPage(1);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch worldwide jobs'));
    } finally {
      setIsLoading(false);
    }
  };

  const loadMore = () => {
    setPage((p) => p + 1);
  };

  const refetch = () => {
    fetchJobs(true);
  };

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