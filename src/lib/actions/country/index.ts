// ============================================================
// COUNTRY ACTIONS - EXPORTS
// ============================================================

// ------------------------------------------------------------
// Detected Country
// ------------------------------------------------------------

export {
  getDetectedCountry,
} from './get-detected-country';

export type {
  DetectedCountry,
} from './get-detected-country';

// ------------------------------------------------------------
// Country Preference
// ------------------------------------------------------------

export {
  getCountryPreference,
} from './get-country-preference';

export type {
  CountryPreference,
} from './get-country-preference';

// ------------------------------------------------------------
// Set Country Preference
// ------------------------------------------------------------

export {
  setCountryPreference,
} from './set-country-preference';

export type {
  SetCountryPreferenceResult,
} from './set-country-preference';

// ------------------------------------------------------------
// Clear Country Preference
// ------------------------------------------------------------

export {
  clearCountryPreference,
} from './clear-country-preference';

export type {
  ClearCountryPreferenceResult,
} from './clear-country-preference';

// ------------------------------------------------------------
// Supported Countries
// ------------------------------------------------------------

export {
  getSupportedCountries,
  getPopularCountries,
  getSupportedCountriesWithMeta,
  searchCountries,
} from './get-supported-countries';

export type {
  GetSupportedCountriesResult,
} from './get-supported-countries';

// ------------------------------------------------------------
// Country By Code
// ------------------------------------------------------------

export {
  getCountryByCode,
  getCountryByCodeWithMeta,
  validateCountryCode,
} from './get-country-by-code';

export type {
  GetCountryByCodeResult,
} from './get-country-by-code';

// ------------------------------------------------------------
// Country Stats
// ------------------------------------------------------------

export {
  getCountryStats,
} from './get-country-stats';

export type {
  CountryStatsResult,
} from './get-country-stats';