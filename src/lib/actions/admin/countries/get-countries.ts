// lib/actions/admin/countries/get-countries.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface GetCountriesParams {
  page?: number;
  limit?: number;
  search?: string;
  region?: string;
  status?: 'active' | 'inactive' | 'all';
  sort?: 'name' | 'code' | 'region' | 'created_at' | 'job_count';
  order?: 'asc' | 'desc';
}

export interface CountryWithJobs {
  id: string;
  code: string;
  name: string;
  flag: string;
  region: string;
  is_active: boolean;
  is_popular: boolean;
  is_supported: boolean;
  job_count: number;
  created_at: string;
  updated_at: string;
}

export async function getCountries(params: GetCountriesParams = {}) {
  const {
    page = 1,
    limit = 10,
    search = '',
    region = '',
    status = 'all',
    sort = 'name',
    order = 'asc',
  } = params;

  const supabase = await createClient();

  try {
    // Build query
    let query = supabase
      .from('countries')
      .select('*', { count: 'exact' });

    // Search filter
    if (search) {
      query = query.or(`name.ilike.%${search}%,code.ilike.%${search}%`);
    }

    // Region filter
    if (region && region !== 'All Regions') {
      query = query.eq('region', region);
    }

    // Status filter
    if (status && status !== 'all') {
      query = query.eq('is_active', status === 'active');
    }

    // Sorting - handle special case for job_count
    let orderColumn = sort;
    let orderDirection: 'asc' | 'desc' = order;

    // If sorting by job_count, we'll do it after fetching
    const sortByJobCount = sort === 'job_count';

    if (!sortByJobCount) {
      query = query.order(orderColumn, { ascending: orderDirection === 'asc' });
    }

    // Pagination
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data: countries, count, error } = await query;

    if (error) {
      console.error('Error fetching countries:', error);
      return { countries: [], total: 0, error: error.message };
    }

    // Get job counts for each country
    const countriesWithJobs = await Promise.all(
      (countries || []).map(async (country) => {
        // Get job count for this country
        const { count: jobCount, error: jobError } = await supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true)
          .eq('status', 'published')
          .contains('countries', [country.code]);

        if (jobError) {
          console.error(`Error fetching job count for ${country.code}:`, jobError);
        }

        return {
          ...country,
          job_count: jobCount || 0,
        };
      })
    );

    // Sort by job_count if requested
    if (sortByJobCount) {
      countriesWithJobs.sort((a, b) => {
        const aCount = a.job_count || 0;
        const bCount = b.job_count || 0;
        return order === 'asc' ? aCount - bCount : bCount - aCount;
      });
    }

    return {
      countries: countriesWithJobs as CountryWithJobs[],
      total: count || 0,
      error: null,
    };

  } catch (error) {
    console.error('Unexpected error in getCountries:', error);
    return {
      countries: [],
      total: 0,
      error: 'Failed to fetch countries',
    };
  }
}