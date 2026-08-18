'use server';

import { COUNTRIES } from '@/lib/constants/countries';

// ============================================================
// TYPES
// ============================================================

export interface SupportedCountry {
  code: string;
  name: string;
  flag: string;
  region?: string;
}

export interface CountryWithMeta extends SupportedCountry {
  isPopular: boolean;
  isWorldwide: boolean;
}

export interface GetSupportedCountriesResult {
  success: boolean;
  countries: SupportedCountry[];
  error?: string;
}

// ============================================================
// POPULAR COUNTRY CODES
// ============================================================

const POPULAR_COUNTRY_CODES = [
  'US',
  'NG',
  'GB',
  'CA',
  'AU',
  'DE',
  'IN',
  'PH',
  'ZA',
  'GH',
  'KE',
  'FR',
];

// ============================================================
// NORMALIZE COUNTRY
// ============================================================

function normalizeCountry(country: (typeof COUNTRIES)[number]): SupportedCountry {
  return {
    code: country.code,
    name: country.name,
    flag: country.flag,
    region: 'region' in country ? country.region : undefined,
  };
}

// ============================================================
// GET ALL SUPPORTED COUNTRIES
// ============================================================

export async function getSupportedCountries(): Promise<SupportedCountry[]> {
  try {
    return COUNTRIES.map(normalizeCountry);
  } catch (error) {
    console.error('Error getting supported countries:', error);
    return [];
  }
}

// ============================================================
// GET POPULAR COUNTRIES
// ============================================================

export async function getPopularCountries(): Promise<SupportedCountry[]> {
  try {
    const popular = COUNTRIES.filter((country) =>
      POPULAR_COUNTRY_CODES.includes(country.code)
    );

    return popular.map(normalizeCountry);
  } catch (error) {
    console.error('Error getting popular countries:', error);
    return [];
  }
}

// ============================================================
// GET COUNTRIES WITH META
// ============================================================

export async function getSupportedCountriesWithMeta(): Promise<
  CountryWithMeta[]
> {
  try {
    return COUNTRIES.map((country) => ({
      ...normalizeCountry(country),
      isPopular: POPULAR_COUNTRY_CODES.includes(country.code),
      isWorldwide: country.code === 'WW',
    }));
  } catch (error) {
    console.error('Error getting countries with metadata:', error);
    return [];
  }
}

// ============================================================
// SEARCH COUNTRIES
// ============================================================

export async function searchCountries(
  query: string
): Promise<SupportedCountry[]> {
  try {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return getSupportedCountries();
    }

    return COUNTRIES.filter((country) => {
      const code = country.code.toLowerCase();
      const name = country.name.toLowerCase();
      const region =
        'region' in country && country.region
          ? String(country.region).toLowerCase()
          : '';

      return (
        code.includes(normalizedQuery) ||
        name.includes(normalizedQuery) ||
        region.includes(normalizedQuery)
      );
    }).map(normalizeCountry);
  } catch (error) {
    console.error('Error searching countries:', error);
    return [];
  }
}