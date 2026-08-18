'use server';

import { cookies, headers } from 'next/headers';
import { COUNTRIES } from '@/lib/constants/countries';

// ============================================================
// TYPES
// ============================================================

export interface DetectedCountry {
  code: string;
  name: string;
  flag: string;
}

export interface CountryPreference {
  countryCode: string;
  isWorldwide: boolean;
}

// ============================================================
// CONSTANTS
// ============================================================

const COUNTRY_COOKIE_NAME = 'ai-seeker-country';
const FALLBACK_COUNTRY_CODE = 'US';
const FALLBACK_COUNTRY_NAME = 'United States';
const FALLBACK_COUNTRY_FLAG = '🇺🇸';

// ============================================================
// GET DETECTED COUNTRY
// ============================================================

/**
 * Detect the user's country from the Vercel IP country header.
 *
 * Vercel provides `x-vercel-ip-country` when the application
 * is deployed through Vercel's edge network.
 *
 * Falls back to US when the header is unavailable.
 */
export async function getDetectedCountry(): Promise<DetectedCountry> {
  try {
    const headersList = await headers();

    const countryCode =
      headersList.get('x-vercel-ip-country')?.toUpperCase() ||
      FALLBACK_COUNTRY_CODE;

    const country = COUNTRIES.find(
      (item) => item.code.toUpperCase() === countryCode
    );

    if (country) {
      return {
        code: country.code,
        name: country.name,
        flag: country.flag,
      };
    }

    return {
      code: FALLBACK_COUNTRY_CODE,
      name: FALLBACK_COUNTRY_NAME,
      flag: FALLBACK_COUNTRY_FLAG,
    };
  } catch (error) {
    console.error('Error detecting country:', error);

    return {
      code: FALLBACK_COUNTRY_CODE,
      name: FALLBACK_COUNTRY_NAME,
      flag: FALLBACK_COUNTRY_FLAG,
    };
  }
}

// ============================================================
// GET SAVED COUNTRY PREFERENCE
// ============================================================

/**
 * Get the country preference saved in the user's cookie.
 *
 * Returns null when the user has not selected a country yet.
 */
export async function getCountryPreference(): Promise<CountryPreference | null> {
  try {
    const cookieStore = await cookies();

    const cookieCountry = cookieStore.get(COUNTRY_COOKIE_NAME);

    if (!cookieCountry?.value) {
      return null;
    }

    const countryCode = cookieCountry.value.toUpperCase();

    // Worldwide is a special country selection.
    if (countryCode === 'WW') {
      return {
        countryCode: 'WW',
        isWorldwide: true,
      };
    }

    // Make sure the saved country actually exists.
    const country = COUNTRIES.find(
      (item) => item.code.toUpperCase() === countryCode
    );

    if (!country) {
      console.warn(
        `Invalid country stored in cookie: ${cookieCountry.value}`
      );

      return null;
    }

    return {
      countryCode: country.code,
      isWorldwide: false,
    };
  } catch (error) {
    console.error('Error getting country preference:', error);
    return null;
  }
}