// src/lib/actions/country/set-country-preference.ts

'use server';

import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function setCountryPreference(
  countryCode: string,
  userId?: string,
  isWorldwide: boolean = false
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!countryCode) {
      return { success: false, error: 'Country code is required' };
    }

    const cookieStore = await cookies();
    
    // ✅ Store as JSON with both code and worldwide flag
    const cookieValue = JSON.stringify({
      countryCode: countryCode.toUpperCase(),
      isWorldwide,
    });

    cookieStore.set('ai-seeker-country', cookieValue, {
      maxAge: 60 * 60 * 24 * 365, // 1 year
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });

    // If user is authenticated, save to profile
    if (userId) {
      try {
        const supabase = await createClient();
        
        // ✅ First check if profile exists
        const { data: profile, error: checkError } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', userId)
          .maybeSingle();

        if (checkError) {
          console.warn('Error checking profile:', checkError);
        }

        if (profile) {
          // Update existing profile
          const { error: updateError } = await supabase
            .from('profiles')
            .update({ 
              preferred_country: countryCode.toUpperCase(),
              preferred_country_is_worldwide: isWorldwide,
              updated_at: new Date().toISOString(),
            })
            .eq('id', userId);

          if (updateError) {
            console.error('Error saving country preference to profile:', updateError);
            // Don't return error here - cookie is already set
          }
        } else {
          // Profile doesn't exist yet, skip
          console.warn('Profile not found for user:', userId);
        }
      } catch (profileError) {
        console.error('Error updating profile:', profileError);
        // Don't fail - cookie is already set
      }
    }

    // ✅ Revalidate relevant paths
    try {
      revalidatePath('/');
      revalidatePath('/jobs');
      revalidatePath('/jobs/[country]');
    } catch (revalidateError) {
      console.warn('Error revalidating paths:', revalidateError);
    }

    return { success: true };
  } catch (error) {
    console.error('❌ Error setting country preference:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}