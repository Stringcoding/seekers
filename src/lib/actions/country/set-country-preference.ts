'use server';

import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';

export async function setCountryPreference(
  countryCode: string,
  userId?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Set cookie for anonymous users
    const cookieStore = await cookies();
    cookieStore.set('ai-seeker-country', countryCode, {
      maxAge: 60 * 60 * 24 * 365, // 1 year
      path: '/',
      sameSite: 'lax',
    });

    // If user is authenticated, save to profile
    if (userId) {
      const supabase = await createClient();
      const { error } = await supabase
        .from('profiles')
        .update({ preferred_country: countryCode })
        .eq('id', userId);

      if (error) {
        console.error('Error saving country preference:', error);
        return { success: false, error: error.message };
      }
    }

    return { success: true };
  } catch (error) {
    console.error('Error setting country preference:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
