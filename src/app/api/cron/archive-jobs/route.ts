// src/app/api/cron/archive-jobs/route.ts
//
// Cron worker: archives expired jobs.
//
// Triggered by Vercel Cron with Authorization: Bearer ${CRON_SECRET}.
// Also accepts ?secret=... for manual admin calls.

import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

// ------------------------------------------------------------
// Auth
// ------------------------------------------------------------
function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return process.env.NODE_ENV !== 'production';
  }

  const authHeader = request.headers.get('authorization');
  if (authHeader === `Bearer ${secret}`) return true;

  const url = new URL(request.url);
  const querySecret = url.searchParams.get('secret');
  if (querySecret === secret) return true;

  return false;
}

// ------------------------------------------------------------
// Admin Supabase client
// ------------------------------------------------------------
function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Missing Supabase service-role env vars.');
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// ------------------------------------------------------------
// Handler
// ------------------------------------------------------------
export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = getAdminClient();

    const { data, error } = await supabase.rpc('archive_expired_jobs');

    if (error) {
      console.error('Failed to archive expired jobs:', error);
      throw error;
    }

    const { count } = await supabase
      .from('jobs')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'archived')
      .lt('expires_at', new Date().toISOString());

    return NextResponse.json({
      success: true,
      message: `Archived ${count || 0} expired jobs`,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Cron job failed:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
