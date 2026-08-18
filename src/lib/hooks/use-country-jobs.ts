import { useEffect, useState } from 'react';
import { getJobsForCountry } from '@/lib/actions/jobs/get-jobs-for-country';
import { Job } from '@/types/job';

// ✅ Add this type
type SortOption = 'featured' | 'latest' | 'salary';

interface UseCountryJobsOptions {
  limit?: number;
  category?: string;
  sort?: SortOption;  // ✅ Use the specific type
}

interface UseCountryJobsResult {
  jobs: Job[];
  total: number;
  isLoading: boolean;
  error: Error | null;
  loadMore: () => void;
  refetch: () => void;
}

export function useCountryJobs(
  countryCode: string,
  options?: UseCountryJobsOptions  // ✅ Use the typed options
): UseCountryJobsResult {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [page, setPage] = useState(1);

  const fetchJobs = async (reset = false) => {
    setIsLoading(true);
    try {
      const result = await getJobsForCountry({
        countryCode,
        limit: options?.limit || 8,
        page: reset ? 1 : page,
        category: options?.category,
        sort: options?.sort,  // ✅ Now type-safe
      });

      setJobs(reset ? result.jobs : [...jobs, ...result.jobs]);
      setTotal(result.total);
      if (reset) setPage(1);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch jobs'));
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
  }, [countryCode, options?.category, options?.sort]);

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