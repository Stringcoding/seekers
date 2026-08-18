'use server';

import { cookies } from 'next/headers';

// ============================================================
// CONSTANTS
// ============================================================

const COUNTRY_COOKIE_NAME = 'ai-seeker-country';

// ============================================================
// CLEAR COUNTRY PREFERENCE
// ============================================================

/**
 * Clears the user's saved country preference.
 *
 * After clearing the preference, the CountryProvider can fall back
 * to the user's detected country.
 */
export async function clearCountryPreference(): Promise<void> {
  try {
    const cookieStore = await cookies();

    cookieStore.delete(COUNTRY_COOKIE_NAME);
  } catch (error) {
    console.error('Error clearing country preference:', error);

    throw error instanceof Error
      ? error
      : new Error('Failed to clear country preference');
  }
}