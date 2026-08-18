import { useEffect, useState } from 'react';
import { getCountryCategoryStats } from '@/lib/actions/stats/get-country-stats';
import { Category } from '@/types/category';

type CountryCategory = Category & {
  jobCount: number;
};

interface UseCountryCategoriesResult {
  categories: CountryCategory[];
  isLoading: boolean;
  error: Error | null;
}

export function useCountryCategories(
  countryCode: string,
): UseCountryCategoriesResult {
  const [categories, setCategories] = useState<CountryCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchCategories = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await getCountryCategoryStats(countryCode);

        if (cancelled) return;

        const mappedCategories: CountryCategory[] = result.map((category) => ({
          id: category.id,
          slug: category.slug,
          name: category.name,
          icon: category.icon,
          description: category.description ?? null,

          // Required by Category
          parent_id: category.parent_id ?? null,
          created_at: category.created_at,

          is_active: category.is_active,
          is_featured: category.is_featured,
          sort_order: category.sort_order,

          // Country-specific statistic
          jobCount: category.job_count ?? 0,
        }));

        setCategories(mappedCategories);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err
            : new Error('Failed to fetch categories'),
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchCategories();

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