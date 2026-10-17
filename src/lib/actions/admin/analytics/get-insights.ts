// src/lib/actions/admin/analytics/get-insights.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { unstable_cache } from 'next/cache';
import { 
  fetchGA4Overview, 
  fetchGA4TopPages, 
  fetchGA4Events,
  fetchGA4TimeSeries,
  fetchGA4Acquisition
} from '@/lib/analytics/ga4';

// ------------------------------------------------------------
// Cached Internal Fetcher
// ------------------------------------------------------------
const getCachedGa4Data = unstable_cache(
  async (days: number) => {
    const [overview, topPages, events, timeSeries, acquisition] = await Promise.all([
      fetchGA4Overview(days),
      fetchGA4TopPages(days),
      fetchGA4Events(days),
      fetchGA4TimeSeries(days),
      fetchGA4Acquisition(days),
    ]);

    return { overview, topPages, events, timeSeries, acquisition };
  },
  ['ga4-dashboard-data'], // Cache key prefix
  { revalidate: 3600, tags: ['ga4'] } // Cache for 1 hour
);

// ------------------------------------------------------------
// Authorized Entry Point
// ------------------------------------------------------------
export async function getAnalyticsDashboard(days: number = 30) {
  const supabase = await createClient();

  // 1. Verify Admin
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_admin')
    .eq('id', user.id)
    .maybeSingle();

  const isAdmin =
    profile?.role === 'admin' ||
    profile?.role === 'super_admin' ||
    profile?.is_admin === true;

  if (!isAdmin) return { error: 'Admin access required' };

  // 2. Fetch Data (cached)
  try {
    const data = await getCachedGa4Data(days);
    return data;
  } catch (error) {
    console.error('[GA4 Error]', error);
    return { error: 'Failed to fetch data from Google Analytics. Check your API credentials.' };
  }
}
