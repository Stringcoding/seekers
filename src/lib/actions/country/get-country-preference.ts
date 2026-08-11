'use server';

import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';

export async function getCountryPreference(
  userId?: string
): Promise<{ countryCode: string; isWorldwide: boolean }> {
  try {
    // Check if user is authenticated
    if (userId) {
      const supabase = await createClient();
      const { data: profile } = await supabase
        .from('profiles')
        .select('preferred_country, preferred_country_is_worldwide')
        .eq('id', userId)
        .single();

      if (profile?.preferred_country) {
        return {
          countryCode: profile.preferred_country,
          isWorldwide: profile.preferred_country_is_worldwide || false,
        };
      }
    }

    // Fallback to cookie
    const cookieStore = await cookies();
    const cookieCountry = cookieStore.get('ai-seeker-country');

    if (cookieCountry) {
      return {
        countryCode: cookieCountry.value,
        isWorldwide: cookieCountry.value === 'WW',
      };
    }

    // Default fallback
    return { countryCode: 'US', isWorldwide: false };
  } catch (error) {
    console.error('Error getting country preference:', error);
    return { countryCode: 'US', isWorldwide: false };
  }
}
