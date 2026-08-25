// app/api/cron/archive-jobs/route.ts
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabase = await createClient();
  
  // Archive expired jobs
  const { error } = await supabase.rpc('archive_expired_jobs');
  
  if (error) {
    console.error('Failed to archive jobs:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  return NextResponse.json({ success: true, message: 'Expired jobs archived' });
}