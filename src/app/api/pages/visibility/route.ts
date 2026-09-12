import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');

    if (!key) {
      return NextResponse.json(
        { error: 'Missing page key' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // ✅ FIXED: Return all customization fields
    const { data, error } = await supabase
      .from('page_visibility')
      .select(
        'is_enabled, coming_soon_title, coming_soon_message, coming_soon_icon, page_name'
      )
      .eq('page_key', key)
      .maybeSingle();

    if (error) {
      console.error('Page visibility error:', error);
      return NextResponse.json(
        { is_enabled: true },
        { status: 200 }
      );
    }

    return NextResponse.json({
      is_enabled: data?.is_enabled !== false,
      coming_soon_title: data?.coming_soon_title || null,
      coming_soon_message: data?.coming_soon_message || null,
      coming_soon_icon: data?.coming_soon_icon || '🚧',
      page_name: data?.page_name || null,
    });
  } catch (error) {
    console.error('Page visibility check error:', error);
    return NextResponse.json(
      { is_enabled: true },
      { status: 200 }
    );
  }
}