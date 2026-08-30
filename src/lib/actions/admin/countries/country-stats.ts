// lib/actions/admin/countries/get-country-stats.ts

'use server';

import { createClient } from '@/lib/supabase/server';

export async function getCountryStats() {
  const supabase = await createClient();

  const [
    { count: total },
    { count: active },
    { count: inactive },
    { count: popular },
    { count: supported },
    { count: totalJobs },
  ] = await Promise.all([
    supabase.from('countries').select('*', { count: 'exact', head: true }),
    supabase.from('countries').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('countries').select('*', { count: 'exact', head: true }).eq('is_active', false),
    supabase.from('countries').select('*', { count: 'exact', head: true }).eq('is_popular', true),
    supabase.from('countries').select('*', { count: 'exact', head: true }).eq('is_supported', true),
    supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true),
  ]);

  return {
    total: total || 0,
    active: active || 0,
    inactive: inactive || 0,
    popular: popular || 0,
    supported: supported || 0,
    total_jobs: totalJobs || 0,
  };
}