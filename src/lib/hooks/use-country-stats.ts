import { useEffect, useState } from 'react';
import { getCountryStats } from '@/lib/actions/stats/get-country-stats';

// ✅ Use the return type directly
type CountryStats = Awaited<ReturnType<typeof getCountryStats>>;

interface UseCountryStatsResult {
  stats: CountryStats | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useCountryStats(countryCode: string): UseCountryStatsResult {
  const [stats, setStats] = useState<CountryStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const result = await getCountryStats(countryCode);
      setStats(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch country stats'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [countryCode]);

  return {
    stats,
    isLoading,
    error,
    refetch: fetchStats,
  };
}