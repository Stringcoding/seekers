// src/lib/actions/admin/analytics/get-insights.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { fetchGA4Overview, fetchGA4TopPages, fetchGA4Events } from '@/lib/analytics/ga4';

export async function getAnalyticsDashboard(days: number = 30) {
  const supabase = await createClient();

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

  try {
    const [overview, topPages, events] = await Promise.all([
      fetchGA4Overview(days),
      fetchGA4TopPages(days),
      fetchGA4Events(days),
    ]);

    return { overview, topPages, events };
  } catch (error) {
    console.error('[GA4 Error]', error);
    return { error: 'Failed to fetch data from Google Analytics. Check your API credentials.' };
  }
}
