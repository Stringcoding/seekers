// ============================================================
// COUNTRY ACTIONS - EXPORTS
// ============================================================

export { getDetectedCountry } from './get-detected-country';
export type { DetectedCountryResult } from './get-detected-country';

export { getCountryPreference } from './get-country-preference';
export type { CountryPreferenceResult } from './get-country-preference';

export { setCountryPreference } from './set-country-preference';
export type { SetCountryPreferenceResult } from './set-country-preference';

export { clearCountryPreference } from './clear-country-preference';
export type { ClearCountryPreferenceResult } from './clear-country-preference';

export {
    getSupportedCountries,
    getPopularCountries,
    getSupportedCountriesWithMeta,
    searchCountries,
} from './get-supported-countries';
export type { GetSupportedCountriesResult } from './get-supported-countries';

export {
    getCountryByCode,
    getCountryByCodeWithMeta,
    validateCountryCode,
} from './get-country-by-code';
export type { GetCountryByCodeResult } from './get-country-by-code';

export { getCountryStats } from './get-country-stats';
export type { CountryStatsResult } from './get-country-stats';

// ============================================================
// DEFAULT EXPORT
// ============================================================

export default {
    getDetectedCountry,
    getCountryPreference,
    setCountryPreference,
    clearCountryPreference,
    getSupportedCountries,
    getPopularCountries,
    getSupportedCountriesWithMeta,
    searchCountries,
    getCountryByCode,
    getCountryByCodeWithMeta,
    validateCountryCode,
    getCountryStats,
};