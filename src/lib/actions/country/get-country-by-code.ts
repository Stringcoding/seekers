'use server';

import { COUNTRIES } from '@/lib/constants/countries';

// ============================================================
// TYPES
// ============================================================

export interface CountryByCode {
  code: string;
  name: string;
  flag: string;
  region?: string;
  isWorldwide: boolean;
}

export interface GetCountryByCodeResult {
  success: boolean;
  country: CountryByCode | null;
  error?: string;
}

// ============================================================
// INTERNAL HELPER
// ============================================================

function normalizeCountry(
  country: (typeof COUNTRIES)[number]
): CountryByCode {
  return {
    code: country.code,
    name: country.name,
    flag: country.flag,
    region:
      'region' in country
        ? String(country.region)
        : undefined,
    isWorldwide: country.code === 'WW',
  };
}

// ============================================================
// GET COUNTRY BY CODE
// ============================================================

export async function getCountryByCode(
  countryCode: string
): Promise<GetCountryByCodeResult> {
  try {
    const code = countryCode.trim().toUpperCase();

    if (!code) {
      return {
        success: false,
        country: null,
        error: 'Country code is required',
      };
    }

    const country = COUNTRIES.find(
      (item) => item.code.toUpperCase() === code
    );

    if (!country) {
      return {
        success: false,
        country: null,
        error: `Country "${code}" was not found`,
      };
    }

    return {
      success: true,
      country: normalizeCountry(country),
    };
  } catch (error) {
    console.error('getCountryByCode error:', error);

    return {
      success: false,
      country: null,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to get country',
    };
  }
}

// ============================================================
// GET COUNTRY WITH METADATA
// ============================================================

export async function getCountryByCodeWithMeta(
  countryCode: string
): Promise<CountryByCode | null> {
  try {
    const code = countryCode.trim().toUpperCase();

    if (!code) {
      return null;
    }

    const country = COUNTRIES.find(
      (item) => item.code.toUpperCase() === code
    );

    if (!country) {
      return null;
    }

    return normalizeCountry(country);
  } catch (error) {
    console.error(
      'getCountryByCodeWithMeta error:',
      error
    );

    return null;
  }
}

// ============================================================
// VALIDATE COUNTRY CODE
// ============================================================

export async function validateCountryCode(
  countryCode: string
): Promise<boolean> {
  try {
    const code = countryCode.trim().toUpperCase();

    if (!code) {
      return false;
    }

    return COUNTRIES.some(
      (country) =>
        country.code.toUpperCase() === code
    );
  } catch (error) {
    console.error(
      'validateCountryCode error:',
      error
    );

    return false;
  }
}