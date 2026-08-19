// src/lib/actions/country/get-country-preference.ts

'use server';

import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { DEFAULT_COUNTRY, WORLDWIDE_CODE } from '@/lib/constants/countries';

export interface CountryPreference {
  countryCode: string;
  isWorldwide: boolean;
  source: 'cookie' | 'profile' | 'fallback';
}

/**
 * Get user's country preference from:
 * 1. Cookie (user manually selected)
 * 2. User profile (if logged in)
 * 3. Fallback to US
 */
export async function getCountryPreference(): Promise<CountryPreference> {
  try {
    const cookieStore = await cookies();
    const supabase = await createClient();

    // ============================================================
    // 1. Check cookie first (user manually selected)
    // ============================================================
    try {
      const countryCookie = cookieStore.get('ai-seeker-country');
      
      if (countryCookie?.value) {
        // If the cookie value is a JSON string (from setCountryPreference)
        try {
          const parsed = JSON.parse(countryCookie.value);
          if (parsed?.countryCode) {
            return {
              countryCode: parsed.countryCode,
              isWorldwide: parsed.isWorldwide || false,
              source: 'cookie',
            };
          }
        } catch {
          // If not JSON, treat it as a plain country code
          const code = countryCookie.value;
          if (code === WORLDWIDE_CODE) {
            return {
              countryCode: WORLDWIDE_CODE,
              isWorldwide: true,
              source: 'cookie',
            };
          }
          if (code && code.length === 2) {
            return {
              countryCode: code.toUpperCase(),
              isWorldwide: false,
              source: 'cookie',
            };
          }
        }
      }
    } catch (cookieError) {
      console.warn('Error reading country cookie:', cookieError);
    }

    // ============================================================
    // 2. Check user profile (if authenticated)
    // ============================================================
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('preferred_country, preferred_country_is_worldwide')
          .eq('id', user.id)
          .maybeSingle(); // ✅ Use maybeSingle() to avoid errors

        if (profile && !profileError) {
          // If user has preferred_country_is_worldwide = true
          if (profile.preferred_country_is_worldwide) {
            return {
              countryCode: WORLDWIDE_CODE,
              isWorldwide: true,
              source: 'profile',
            };
          }

          // If user has a specific country preference
          if (profile.preferred_country) {
            return {
              countryCode: profile.preferred_country,
              isWorldwide: false,
              source: 'profile',
            };
          }
        }
      }
    } catch (profileError) {
      console.warn('Error fetching user profile:', profileError);
    }

    // ============================================================
    // 3. Fallback to US
    // ============================================================
    return {
      countryCode: DEFAULT_COUNTRY || 'US',
      isWorldwide: false,
      source: 'fallback',
    };
  } catch (error) {
    console.error('❌ Error getting country preference:', error);
    
    // ✅ ALWAYS return a fallback, never throw
    return {
      countryCode: DEFAULT_COUNTRY || 'US',
      isWorldwide: false,
      source: 'fallback',
    };
  }
}