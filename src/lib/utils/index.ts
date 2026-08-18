// src/lib/utils/country/index.ts

// ✅ Re-export getInitials from the main utils
export { getInitials } from '@/lib/utils';

import { COUNTRIES, SUPPORTED_COUNTRIES, POPULAR_COUNTRY_CODES } from '@/lib/constants/countries';
import { Country } from '@/types/country';

// ...
// ============================================================
// COUNTRY HELPERS
// ============================================================

/**
 * Get country by code
 */
export function getCountryByCode(code: string): Country | undefined {
  return COUNTRIES.find(c => c.code === code);
}

/**
 * Get country name by code
 */
export function getCountryName(code: string): string | null {
  const country = getCountryByCode(code);
  return country?.name || null;
}

/**
 * Get country flag by code
 */
export function getCountryFlag(code: string): string | null {
  const country = getCountryByCode(code);
  return country?.flag || null;
}

/**
 * Get country emoji by code
 */
export function getCountryEmoji(code: string): string | null {
  const country = getCountryByCode(code);
  return country?.emoji || country?.flag || null;
}

/**
 * Get country currency by code
 */
export function getCountryCurrency(code: string): string | null {
  const country = getCountryByCode(code);
  // ✅ Use currencyCode, not currency
  return country?.currencyCode || null;
}

/**
 * Get country phone code by code
 */
export function getCountryPhoneCode(code: string): string | null {
  const country = getCountryByCode(code);
  return country?.phoneCode || null;
}

/**
 * Get country capital by code
 */
export function getCountryCapital(code: string): string | null {
  const country = getCountryByCode(code);
  return country?.capital || null;
}

/**
 * Get country continent by code
 */
export function getCountryContinent(code: string): string | null {
  const country = getCountryByCode(code);
  return country?.continent || null;
}

/**
 * Get country region by code
 */
export function getCountryRegion(code: string): string | null {
  const country = getCountryByCode(code);
  return country?.region || null;
}

/**
 * Get country subregion by code
 */
export function getCountrySubregion(code: string): string | null {
  const country = getCountryByCode(code);
  return country?.subregion || null;
}

/**
 * Get country languages by code
 */
export function getCountryLanguages(code: string): string[] | null {
  const country = getCountryByCode(code);
  return country?.languages || null;
}

/**
 * Get country timezone by code
 */
export function getCountryTimezone(code: string): string[] | null {
  const country = getCountryByCode(code);
  return country?.timezone || null;
}

/**
 * Check if country is supported
 */
export function isCountrySupported(code: string): boolean {
  return SUPPORTED_COUNTRIES.includes(code);
}

/**
 * Check if country is popular
 */
export function isCountryPopular(code: string): boolean {
  return POPULAR_COUNTRY_CODES.includes(code);
}

/**
 * Get all supported countries
 */
export function getSupportedCountries(): Country[] {
  return COUNTRIES.filter(c => SUPPORTED_COUNTRIES.includes(c.code));
}

/**
 * Get all popular countries
 */
export function getPopularCountries(): Country[] {
  return COUNTRIES.filter(c => POPULAR_COUNTRY_CODES.includes(c.code));
}

/**
 * Get countries by continent
 */
export function getCountriesByContinent(continent: string): Country[] {
  return COUNTRIES.filter(c => c.continent === continent);
}

/**
 * Search countries by name or code
 */
export function searchCountries(query: string): Country[] {
  const lowerQuery = query.toLowerCase();
  return COUNTRIES.filter(
    c =>
      c.name.toLowerCase().includes(lowerQuery) ||
      c.code.toLowerCase().includes(lowerQuery) ||
      c.nativeName?.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Get country display name with flag
 */
export function getCountryDisplay(code: string): string {
  const country = getCountryByCode(code);
  if (!country) return code;
  return `${country.flag} ${country.name}`;
}

// src/lib/utils/index.ts

// ... other imports

// ✅ Make sure formatDate is exported
export { formatDate, formatDateShort, formatDateLong } from './date-utils';
// or export * from './date-utils';

/**
 * Get country display name with flag and code
 */
export function getCountryDisplayWithCode(code: string): string {
  const country = getCountryByCode(code);
  if (!country) return code;
  return `${country.flag} ${country.name} (${country.code})`;
}

// ============================================================
// EXPORTS
// ============================================================

export default {
  getCountryByCode,
  getCountryName,
  getCountryFlag,
  getCountryEmoji,
  getCountryCurrency,
  getCountryPhoneCode,
  getCountryCapital,
  getCountryContinent,
  getCountryRegion,
  getCountrySubregion,
  getCountryLanguages,
  getCountryTimezone,
  isCountrySupported,
  isCountryPopular,
  getSupportedCountries,
  getPopularCountries,
  getCountriesByContinent,
  searchCountries,
  getCountryDisplay,
  getCountryDisplayWithCode,
};