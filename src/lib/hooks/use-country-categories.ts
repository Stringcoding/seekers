import { useEffect, useState } from 'react';
import { getCountryCategoryStats } from '@/lib/actions/stats/get-country-stats';
import { Category } from '@/types/category';

interface UseCountryCategoriesResult {
  categories: (Category & { jobCount: number })[];
  isLoading: boolean;
  error: Error | null;
}

export function useCountryCategories(
  countryCode: string,
): UseCountryCategoriesResult {
  const [categories, setCategories] = useState<
    (Category & { jobCount: number })[]
  >([]);

  const [isLoading, setIsLoading] = useState(true);

  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchCategories = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await getCountryCategoryStats(
          countryCode,
        );

        if (cancelled) return;

        const normalizedCategories: (
          Category & { jobCount: number }
        )[] = result.map((item) => ({
          id: item.category_id,
          slug: item.slug,
          name: item.name,
          icon: item.icon,
          description: item.description,
          is_active: item.is_active,
          is_featured: item.is_featured,
          sort_order: item.sort_order,
          jobCount: item.job_count,
        }));

        setCategories(normalizedCategories);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err
            : new Error(
                'Failed to fetch categories',
              ),
        );

        setCategories([]);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    if (countryCode) {
      fetchCategories();
    } else {
      setCategories([]);
      setIsLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [countryCode]);

  return {
    categories,
    isLoading,
    error,
  };
}