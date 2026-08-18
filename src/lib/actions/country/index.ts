// ============================================================
// COUNTRY ACTIONS - EXPORTS
// ============================================================

export {
  getDetectedCountry,
} from './get-detected-country';

export type {
  DetectedCountry,
} from './get-detected-country';

// ============================================================
// COUNTRY PREFERENCE
// ============================================================

export {
  getCountryPreference,
} from './get-country-preference';

export type {
  CountryPreference,
} from './get-country-preference';

// ============================================================
// SET COUNTRY PREFERENCE
// ============================================================

export {
  setCountryPreference,
} from './set-country-preference';

// ============================================================
// CLEAR COUNTRY PREFERENCE
// ============================================================

export {
  clearCountryPreference,
} from './clear-country-preference';

// ============================================================
// SUPPORTED COUNTRIES
// ============================================================

export {
  getSupportedCountries,
  getPopularCountries,
  getSupportedCountriesWithMeta,
  searchCountries,
} from './get-supported-countries';

export type {
  SupportedCountry,
  CountryWithMeta,
  GetSupportedCountriesResult,
} from './get-supported-countries';

// ============================================================
// COUNTRY BY CODE
// ============================================================

export {
  getCountryByCode,
  getCountryByCodeWithMeta,
  validateCountryCode,
} from './get-country-by-code';

export type {
  CountryByCode,
  GetCountryByCodeResult,
} from './get-country-by-code';

// ============================================================
// COUNTRY STATISTICS
// ============================================================

export {
  getCountryStats,
} from './get-country-stats';

export type {
  CountryStatsResult,
} from './get-country-stats';