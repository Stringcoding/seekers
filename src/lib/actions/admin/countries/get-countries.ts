// lib/actions/admin/countries/get-countries.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function getCountries({
  page = 1,
  limit = 10,
  search = '',
  region = '',
  status = '',
  sort = 'name',
  order = 'asc',
}: {
  page?: number;
  limit?: number;
  search?: string;
  region?: string;
  status?: string;
  sort?: string;
  order?: 'asc' | 'desc';
}) {
  const supabase = await createClient();

  let query = supabase
    .from('countries')
    .select('*', { count: 'exact' });

  // Search
  if (search) {
    query = query.or(`name.ilike.%${search}%,code.ilike.%${search}%`);
  }

  // Region
  if (region && region !== 'All Regions') {
    query = query.eq('region', region);
  }

  // Status
  if (status && status !== 'all') {
    query = query.eq('is_active', status === 'active');
  }

  // Get job counts for each country
  // This is a simplified version - you may need to adjust based on your schema
  // You could use a separate query or join with jobs table

  // Sort
  query = query.order(sort, { ascending: order === 'asc' });

  // Pagination
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  query = query.range(from, to);

  const { data, count, error } = await query;

  if (error) {
    console.error('Error fetching countries:', error);
    return { countries: [], total: 0 };
  }

  // Get job counts (you may need to adjust this based on your schema)
  const countriesWithJobs = await Promise.all(
    (data || []).map(async (country) => {
      const { count: jobCount } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .contains('countries', [country.code]);

      return {
        ...country,
        job_count: jobCount || 0,
      };
    })
  );

  return {
    countries: countriesWithJobs,
    total: count || 0,
  };
}