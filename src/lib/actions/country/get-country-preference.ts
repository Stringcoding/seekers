'use server';

import { cookies } from 'next/headers';

// ============================================================
// TYPES
// ============================================================

export interface CountryPreference {
  countryCode: string;
  isWorldwide: boolean;
}

// ============================================================
// GET COUNTRY PREFERENCE
// ============================================================

export async function getCountryPreference(): Promise<CountryPreference | null> {
  try {
    const cookieStore = await cookies();

    const cookieCountry = cookieStore.get('ai-seeker-country');

    if (!cookieCountry?.value) {
      return null;
    }

    const countryCode = cookieCountry.value.toUpperCase();

    return {
      countryCode,
      isWorldwide: countryCode === 'WW',
    };
  } catch (error) {
    console.error('Error getting country preference:', error);

    return null;
  }
}