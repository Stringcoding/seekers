// ============================================================
// COUNTRY UTILITIES - AI SEEKER
// Production-ready country helper functions
// Works with real-time Supabase data + display constants
// ============================================================

import {
  COUNTRIES,
  COUNTRY_NAME_MAP,
  COUNTRY_FLAG_MAP,
  COUNTRY_CURRENCY_MAP,
  COUNTRY_PHONE_MAP,
  COUNTRY_CODE_TO_SLUG,
  COUNTRY_SLUG_TO_CODE,
  POPULAR_COUNTRY_CODES,
  SUPPORTED_COUNTRY_CODES,
  DEFAULT_COUNTRY,
  WORLDWIDE_CODE,
  WORLDWIDE_LABEL,
  getCountryByCode as getCountryByCodeConst,
  getCountryBySlug as getCountryBySlugConst,
} from '@/lib/constants/countries';
import type { Country } from '@/types/country';

// ============================================================
// BASIC GETTERS
// ============================================================

/**
 * Get country name by code
 * @example getCountryName('NG') // 'Nigeria'
 */
export function getCountryName(code: string): string | null {
  if (!code) return null;
  if (code === WORLDWIDE_CODE) return WORLDWIDE_LABEL;
  return COUNTRY_NAME_MAP[code] || null;
}

/**
 * Get country flag by code
 * @example getCountryFlag('NG') // '🇳🇬'
 */
export function getCountryFlag(code: string): string | null {
  if (!code) return null;
  if (code === WORLDWIDE_CODE) return '🌍';
  return COUNTRY_FLAG_MAP[code] || null;
}

/**
 * Get country currency symbol by code
 * @example getCountryCurrency('NG') // '₦'
 */
export function getCountryCurrency(code: string): string | null {
  if (!code) return null;
  if (code === WORLDWIDE_CODE) return null;
  return COUNTRY_CURRENCY_MAP[code] || null;
}

/**
 * Get country phone code by code
 * @example getCountryPhoneCode('NG') // '+234'
 */
export function getCountryPhoneCode(code: string): string | null {
  if (!code) return null;
  if (code === WORLDWIDE_CODE) return null;
  return COUNTRY_PHONE_MAP[code] || null;
}

/**
 * Get country slug for SEO URLs
 * @example getCountrySlug('NG') // 'nigeria'
 */
export function getCountrySlug(code: string): string {
  if (!code) return 'unknown';
  if (code === WORLDWIDE_CODE) return 'worldwide';
  return COUNTRY_CODE_TO_SLUG[code] || code.toLowerCase();
}

/**
 * Get country code from slug
 * @example getCountryCodeFromSlug('nigeria') // 'NG'
 */
export function getCountryCodeFromSlug(slug: string): string | null {
  if (!slug) return null;
  if (slug === 'worldwide') return WORLDWIDE_CODE;
  return COUNTRY_SLUG_TO_CODE[slug.toLowerCase()] || null;
}

/**
 * Get full country object by code
 * @example getCountry('NG') // { code: 'NG', name: 'Nigeria', flag: '🇳🇬', ... }
 */
export function getCountry(code: string): Country | null {
  if (!code) return null;
  if (code === WORLDWIDE_CODE) {
    return {
      code: WORLDWIDE_CODE,
      name: WORLDWIDE_LABEL,
      flag: '🌍',
      isPopular: true,
      isSupported: true,
    } as Country;
  }
  return getCountryByCodeConst(code) || null;
}

/**
 * Get country by slug
 * @example getCountryBySlug('nigeria') // { code: 'NG', name: 'Nigeria', ... }
 */
export function getCountryBySlug(slug: string): Country | null {
  if (!slug) return null;
  if (slug === 'worldwide') {
    return {
      code: WORLDWIDE_CODE,
      name: WORLDWIDE_LABEL,
      flag: '🌍',
      isPopular: true,
      isSupported: true,
    } as Country;
  }
  return getCountryBySlugConst(slug) || null;
}

// ============================================================
// FORMATTING HELPERS
// ============================================================

/**
 * Format country display with flag and name
 * @example formatCountryDisplay('NG') // '🇳🇬 Nigeria'
 */
export function formatCountryDisplay(code: string): string {
  if (!code) return 'Unknown';
  if (code === WORLDWIDE_CODE) return '🌍 Worldwide';
  const name = getCountryName(code);
  const flag = getCountryFlag(code);
  if (!name) return code;
  return flag ? `${flag} ${name}` : name;
}

/**
 * Format country display with flag, name, and code
 * @example formatCountryFull('NG') // '🇳🇬 Nigeria (NG)'
 */
export function formatCountryFull(code: string): string {
  if (!code) return 'Unknown';
  if (code === WORLDWIDE_CODE) return '🌍 Worldwide';
  const name = getCountryName(code);
  const flag = getCountryFlag(code);
  if (!name) return code;
  return flag ? `${flag} ${name} (${code})` : `${name} (${code})`;
}

/**
 * Format country code with flag
 * @example formatCountryCode('NG') // '🇳🇬 NG'
 */
export function formatCountryCode(code: string): string {
  if (!code) return '??';
  if (code === WORLDWIDE_CODE) return '🌍 WW';
  const flag = getCountryFlag(code);
  return flag ? `${flag} ${code}` : code;
}

// ============================================================
// VALIDATION HELPERS
// ============================================================

/**
 * Check if country code is valid (supported)
 * @example isValidCountry('NG') // true
 */
export function isValidCountry(code: string): boolean {
  if (!code) return false;
  if (code === WORLDWIDE_CODE) return true;
  return !!COUNTRY_NAME_MAP[code];
}

/**
 * Check if country is supported by the platform
 * @example isCountrySupported('NG') // true
 */
export function isCountrySupported(code: string): boolean {
  if (!code) return false;
  if (code === WORLDWIDE_CODE) return true;
  return SUPPORTED_COUNTRY_CODES.includes(code);
}

/**
 * Check if country is popular (shown in quick switcher)
 * @example isCountryPopular('NG') // true
 */
export function isCountryPopular(code: string): boolean {
  if (!code) return false;
  if (code === WORLDWIDE_CODE) return true;
  return POPULAR_COUNTRY_CODES.includes(code);
}

/**
 * Validate country code (returns default if invalid)
 * @example validateCountry('XX') // 'US'
 */
export function validateCountry(code: string): string {
  if (!code) return DEFAULT_COUNTRY;
  if (isValidCountry(code)) return code;
  return DEFAULT_COUNTRY;
}

// ============================================================
// LIST HELPERS
// ============================================================

/**
 * Get all supported countries
 * @example getSupportedCountries() // [{ code: 'NG', name: 'Nigeria', ... }, ...]
 */
export function getSupportedCountries(): Country[] {
  return COUNTRIES.filter((c) => c.isSupported !== false);
}

/**
 * Get all popular countries
 * @example getPopularCountries() // [{ code: 'NG', name: 'Nigeria', ... }, ...]
 */
export function getPopularCountries(): Country[] {
  return COUNTRIES.filter((c) => c.isPopular).sort(
    (a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)
  );
}

/**
 * Get countries by continent
 * @example getCountriesByContinent('Africa') // [{ code: 'NG', ... }, ...]
 */
export function getCountriesByContinent(continent: string): Country[] {
  if (!continent) return [];
  return COUNTRIES.filter(
    (c) => c.continent?.toLowerCase() === continent.toLowerCase()
  );
}

/**
 * Search countries by name or code
 * @example searchCountries('Nigeria') // [{ code: 'NG', name: 'Nigeria', ... }]
 */
export function searchCountries(query: string): Country[] {
  if (!query) return getSupportedCountries();
  const lowerQuery = query.toLowerCase().trim();
  return COUNTRIES.filter(
    (c) =>
      c.name.toLowerCase().includes(lowerQuery) ||
      c.code.toLowerCase().includes(lowerQuery) ||
      c.nativeName?.toLowerCase().includes(lowerQuery) ||
      c.officialName?.toLowerCase().includes(lowerQuery)
  );
}

// ============================================================
// JOB ELIGIBILITY HELPERS
// ============================================================

/**
 * Check if a job is eligible for a country
 * @example isJobEligibleForCountry(job, 'NG') // true
 */
export function isJobEligibleForCountry(
  job: { countries?: string[]; is_worldwide?: boolean },
  countryCode: string
): boolean {
  if (!job) return false;
  if (!countryCode) return false;

  // Worldwide jobs are eligible for everyone
  if (job.is_worldwide) return true;

  // Check if country is in the job's eligible countries list
  if (job.countries && Array.isArray(job.countries)) {
    return job.countries.includes(countryCode);
  }

  return false;
}

/**
 * Get eligible countries display for a job
 * @example getJobEligibleDisplay(job) // ['🇳🇬 Nigeria', '🇬🇭 Ghana', '🌍 Worldwide']
 */
export function getJobEligibleDisplay(
  job: { countries?: string[]; is_worldwide?: boolean }
): string[] {
  if (!job) return [];

  if (job.is_worldwide) {
    return ['🌍 Worldwide'];
  }

  if (job.countries && Array.isArray(job.countries)) {
    return job.countries.map((code) => formatCountryDisplay(code));
  }

  return ['❓ Eligibility unknown'];
}

/**
 * Get job's eligibility badges (for UI)
 * @example getJobEligibilityBadges(job) // [{ code: 'NG', name: 'Nigeria', flag: '🇳🇬' }]
 */
export function getJobEligibilityBadges(
  job: { countries?: string[]; is_worldwide?: boolean }
): { code: string; name: string; flag: string }[] {
  if (!job) return [];

  if (job.is_worldwide) {
    return [{ code: 'WW', name: 'Worldwide', flag: '🌍' }];
  }

  if (job.countries && Array.isArray(job.countries)) {
    return job.countries
      .filter((code) => isValidCountry(code))
      .map((code) => ({
        code,
        name: getCountryName(code) || code,
        flag: getCountryFlag(code) || '🌍',
      }));
  }

  return [];
}

// ============================================================
// URL HELPERS
// ============================================================

/**
 * Build country-specific URL
 * @example buildCountryUrl('jobs', 'NG') // '/jobs/nigeria'
 * @example buildCountryUrl('jobs', 'NG', 'ai-writing') // '/jobs/nigeria/ai-writing'
 */
export function buildCountryUrl(
  base: string,
  countryCode: string,
  category?: string
): string {
  if (!base) return '/';
  const slug = getCountrySlug(countryCode);
  const path = `/${base}/${slug}`;
  if (category) {
    return `${path}/${category}`;
  }
  return path;
}

/**
 * Get country URL for display
 * @example getCountryUrl('NG') // '/jobs/nigeria'
 */
export function getCountryUrl(code: string): string {
  const slug = getCountrySlug(code);
  return `/jobs/${slug}`;
}

/**
 * Get country search URL with query
 * @example getCountrySearchUrl('NG', 'AI Writing') // '/jobs/nigeria?search=AI+Writing'
 */
export function getCountrySearchUrl(code: string, query: string): string {
  const slug = getCountrySlug(code);
  const encodedQuery = encodeURIComponent(query);
  return `/jobs/${slug}?search=${encodedQuery}`;
}

// ============================================================
// PREFERENCE HELPERS
// ============================================================

/**
 * Get country preference priority order
 */
export function getCountryPreferenceOrder(): {
  source: 'ip' | 'cookie' | 'profile' | 'manual' | 'fallback';
  label: string;
  priority: number;
}[] {
  return [
    { source: 'manual', label: 'User Manual Selection', priority: 1 },
    { source: 'profile', label: 'User Profile', priority: 2 },
    { source: 'cookie', label: 'Browser Cookie', priority: 3 },
    { source: 'ip', label: 'IP Detection', priority: 4 },
    { source: 'fallback', label: 'Fallback (US)', priority: 5 },
  ];
}

/**
 * Get country source label
 */
export function getCountrySourceLabel(
  source: 'ip' | 'cookie' | 'profile' | 'manual' | 'fallback'
): string {
  const map = {
    ip: 'Detected by IP',
    cookie: 'Saved in browser',
    profile: 'From your profile',
    manual: 'You selected it',
    fallback: 'Default (US)',
  };
  return map[source] || 'Unknown';
}

// ============================================================
// SORTING HELPERS
// ============================================================

/**
 * Sort countries by display order, popularity, then name
 */
export function sortCountries(countries: Country[]): Country[] {
  return [...countries].sort((a, b) => {
    // Popular first
    if (a.isPopular && !b.isPopular) return -1;
    if (!a.isPopular && b.isPopular) return 1;
    // Then by display order
    if ((a.displayOrder || 0) !== (b.displayOrder || 0)) {
      return (a.displayOrder || 0) - (b.displayOrder || 0);
    }
    // Then by name
    return a.name.localeCompare(b.name);
  });
}

// ============================================================
// ERROR HANDLING HELPERS
// ============================================================

/**
 * Safe country name getter with fallback
 */
export function getCountryNameSafe(code: string, fallback: string = 'Unknown'): string {
  try {
    return getCountryName(code) || fallback;
  } catch {
    return fallback;
  }
}

/**
 * Safe country flag getter with fallback
 */
export function getCountryFlagSafe(code: string, fallback: string = '🌍'): string {
  try {
    return getCountryFlag(code) || fallback;
  } catch {
    return fallback;
  }
}

/**
 * Safe country display formatter with fallback
 */
export function formatCountryDisplaySafe(code: string, fallback: string = 'Unknown'): string {
  try {
    return formatCountryDisplay(code);
  } catch {
    return fallback;
  }
}

// ============================================================
// RE-EXPORTS FROM CONSTANTS
// ============================================================

export {
  COUNTRIES,
  COUNTRY_NAME_MAP,
  COUNTRY_FLAG_MAP,
  COUNTRY_CURRENCY_MAP,
  COUNTRY_PHONE_MAP,
  COUNTRY_CODE_TO_SLUG,
  COUNTRY_SLUG_TO_CODE,
  POPULAR_COUNTRY_CODES,
  SUPPORTED_COUNTRY_CODES,
  DEFAULT_COUNTRY,
  WORLDWIDE_CODE,
  WORLDWIDE_LABEL,
};

// ============================================================
// DEFAULT EXPORT
// ============================================================

export default {
  getCountryName,
  getCountryFlag,
  getCountryCurrency,
  getCountryPhoneCode,
  getCountrySlug,
  getCountryCodeFromSlug,
  getCountry,
  getCountryBySlug,
  formatCountryDisplay,
  formatCountryFull,
  formatCountryCode,
  isValidCountry,
  isCountrySupported,
  isCountryPopular,
  validateCountry,
  getSupportedCountries,
  getPopularCountries,
  getCountriesByContinent,
  searchCountries,
  isJobEligibleForCountry,
  getJobEligibleDisplay,
  getJobEligibilityBadges,
  buildCountryUrl,
  getCountryUrl,
  getCountrySearchUrl,
  getCountryPreferenceOrder,
  getCountrySourceLabel,
  sortCountries,
  getCountryNameSafe,
  getCountryFlagSafe,
  formatCountryDisplaySafe,
};