'use server';

import { createClient } from '@/lib/supabase/server';

interface CategoryWithCount {
  category_id: string;
  category_name: string;
  category_slug: string;
  job_count: number;
}

export async function getCountryCategoryStats(
  countryCode: string
): Promise<CategoryWithCount[]> {
  const supabase = await createClient();

  try {
    // Get all active categories
    const { data: categories } = await supabase
      .from('categories')
      .select('id, name, slug, icon')
      .eq('is_active', true)
      .order('is_featured', { ascending: false })
      .order('sort_order', { ascending: true });

    if (!categories || categories.length === 0) {
      return [];
    }

    // Get active jobs in this country
    const { data: activeJobs } = await supabase
      .from('jobs')
      .select('id')
      .eq('is_active', true)
      .eq('status', 'published')
      .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

    const activeJobIds = new Set(activeJobs?.map((j) => j.id) || []);

    if (activeJobIds.size === 0) {
      return categories.map((cat) => ({
        category_id: cat.id,
        category_name: cat.name,
        category_slug: cat.slug,
        job_count: 0,
      }));
    }

    // Get job-category relationships
    const { data: jobCategories } = await supabase
      .from('job_categories')
      .select('job_id, category_id')
      .in('job_id', Array.from(activeJobIds));

    // Count categories
    const categoryCounts: Record<string, number> = {};
    jobCategories?.forEach((item) => {
      if (activeJobIds.has(item.job_id)) {
        categoryCounts[item.category_id] =
          (categoryCounts[item.category_id] || 0) + 1;
      }
    });

    return categories
      .map((cat) => ({
        category_id: cat.id,
        category_name: cat.name,
        category_slug: cat.slug,
        job_count: categoryCounts[cat.id] || 0,
      }))
      .sort((a, b) => b.job_count - a.job_count);
  } catch (error) {
    console.error('Error fetching country category stats:', error);
    return [];
  }
}