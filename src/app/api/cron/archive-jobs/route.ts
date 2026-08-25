import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();

    // Call the database function
    const { data, error } = await supabase.rpc('archive_expired_jobs');

    if (error) {
      console.error('Failed to archive expired jobs:', error);
      throw error;
    }

    // Get count of archived jobs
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
      { status: 500 }
    );
  }
}