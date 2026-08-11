import { useEffect, useState } from 'react';
import { getCountryCategoryStats } from '@/lib/actions/stats/get-country-stats';
import { Category } from '@/types/category';

interface UseCountryCategoriesResult {
  categories: (Category & { jobCount: number })[];
  isLoading: boolean;
  error: Error | null;
}

export function useCountryCategories(countryCode: string): UseCountryCategoriesResult {
  const [categories, setCategories] = useState<(Category & { jobCount: number })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      setIsLoading(true);
      try {
        const result = await getCountryCategoryStats(countryCode);
        setCategories(result);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch categories'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, [countryCode]);

  return {
    categories,
    isLoading,
    error,
  };
}
