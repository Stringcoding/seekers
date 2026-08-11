'use server';

import { headers } from 'next/headers';
import { COUNTRIES } from '@/lib/constants/countries';

export async function getDetectedCountry(): Promise<{
  code: string;
  name: string;
  flag: string;
}> {
  try {
    const headersList = await headers();
    const countryCode = headersList.get('x-vercel-ip-country') || 'US';

    const country = COUNTRIES.find((c) => c.code === countryCode);

    return {
      code: countryCode,
      name: country?.name || 'United States',
      flag: country?.flag || '🇺🇸',
    };
  } catch (error) {
    console.error('Error detecting country:', error);
    return {
      code: 'US',
      name: 'United States',
      flag: '🇺🇸',
    };
  }
}

export async function getCountryPreference(): Promise<{
  countryCode: string;
  isWorldwide: boolean;
} | null> {
  try {
    const cookieStore = await cookies();
    const cookieCountry = cookieStore.get('ai-seeker-country');

    if (cookieCountry) {
      return {
        countryCode: cookieCountry.value,
        isWorldwide: cookieCountry.value === 'WW',
      };
    }

    return null;
  } catch (error) {
    console.error('Error getting country preference:', error);
    return null;
  }
}