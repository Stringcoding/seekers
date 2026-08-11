'use server';

import { COUNTRIES } from '@/lib/constants/countries';
import { Country } from '@/types/country';

export async function getSupportedCountries(): Promise<Country[]> {
  return COUNTRIES.filter((country) => country.isSupported !== false);
}

export async function getPopularCountries(): Promise<Country[]> {
  return COUNTRIES.filter((country) => country.isPopular).sort(
    (a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)
  );
}
