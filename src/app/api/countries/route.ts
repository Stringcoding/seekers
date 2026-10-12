// app/api/countries/route.ts

import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const revalidate = 3600; // cache for 1 hour

export async function GET() {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('countries')
      .select('code, name, flag, region')
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error) {
      console.error('Countries fetch error:', error);
      return NextResponse.json(
        { countries: [], error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      countries: data || [],
    });
  } catch (error) {
    console.error('Countries route error:', error);
    return NextResponse.json(
      {
        countries: [],
        error: error instanceof Error ? error.message : 'Failed to fetch countries',
      },
      { status: 500 }
    );
  }
}
