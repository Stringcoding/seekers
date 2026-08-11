'use server';

import { createClient } from '@/lib/supabase/server';
import { Job } from '@/types/job';

interface GetJobsForCountryParams {
    countryCode: string;
    limit?: number;
    page?: number;
    category?: string;
    sort?: 'featured' | 'latest' | 'salary';
}

export async function getJobsForCountry({
    countryCode,
    limit = 8,
    page = 1,
    category,
    sort = 'featured',
}: GetJobsForCountryParams): Promise<{ jobs: Job[]; total: number }> {
    const supabase = await createClient();
    const offset = (page - 1) * limit;

    let query = supabase
        .from('jobs')
        .select(
            `
        id,
        title,
        slug,
        employment_type,
        salary_min,
        salary_max,
        salary_currency,
        salary_type,
        is_remote,
        location,
        is_featured,
        is_urgent,
        posted_at,
        is_worldwide,
        countries,
        companies (
          name,
          slug,
          logo_url,
          is_verified
        )
      `,
            { count: 'exact' }
        )
        .eq('is_active', true)
        .eq('status', 'published')
        .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

    // Apply category filter
    if (category) {
        const { data: categoryData } = await supabase
            .from('categories')
            .select('id')
            .eq('slug', category)
            .single();

        if (categoryData) {
            const { data: jobCategories } = await supabase
                .from('job_categories')
                .select('job_id')
                .eq('category_id', categoryData.id);

            const jobIds = jobCategories?.map((jc) => jc.job_id) || [];
            if (jobIds.length > 0) {
                query = query.in('id', jobIds);
            } else {
                query = query.eq('id', '00000000-0000-0000-0000-000000000000');
            }
        }
    }

    // Apply sorting
    if (sort === 'latest') {
        query = query.order('posted_at', { ascending: false });
    } else if (sort === 'salary') {
        query = query.order('salary_max', { ascending: false, nullsFirst: false });
    } else {
        query = query.order('is_featured', { ascending: false }).order('posted_at', { ascending: false });
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1);

    const { data, count, error } = await query;

    if (error) {
        console.error('Error fetching jobs for country:', error);
        return { jobs: [], total: 0 };
    }

    return {
        jobs: data || [],
        total: count || 0,
    };
}