// src/lib/actions/admin/seo/cancel-crawl.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface CancelCrawlResponse {
  success: boolean;
  error?: string;
}

export async function cancelCrawl(
  runId: string,
): Promise<CancelCrawlResponse> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Not authenticated.' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_admin')
    .eq('id', user.id)
    .maybeSingle();

  const isAdmin =
    profile?.role === 'admin' ||
    profile?.role === 'super_admin' ||
    profile?.is_admin === true;

  if (!isAdmin) return { success: false, error: 'Admin access required.' };

  // Mark the run cancelled — the worker checks this before each batch
  const { error } = await supabase
    .from('seo_crawl_runs')
    .update({
      status: 'cancelled',
      completed_at: new Date().toISOString(),
    })
    .eq('id', runId)
    .in('status', ['queued', 'running']);

  if (error) return { success: false, error: error.message };

  // Also mark pending queue items as skipped
  await supabase
    .from('seo_crawl_queue')
    .update({ status: 'skipped' })
    .eq('run_id', runId)
    .eq('status', 'pending');

  revalidatePath('/admin/seo/audits');
  return { success: true };
}
