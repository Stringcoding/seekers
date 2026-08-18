// src/lib/utils/index.ts

// ============================================================
// DATE UTILITIES
// ============================================================

export {
  formatDate,
  isToday,
  isYesterday,
  isThisWeek,
  isThisMonth,
  isThisYear,
  getDaysBetween,
  addDays,
  addMonths,
  addYears,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
} from './date-utils';

// ============================================================
// CURRENCY UTILITIES
// ============================================================

export {
  formatCurrency,
  formatCurrencyWithoutDecimals,
  formatCurrencyCompact,
  getCurrencySymbol,
  isValidCurrency,
} from './currency-utils';

// ============================================================
// COUNTRY UTILITIES
// ============================================================

export {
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
} from './country';

// ============================================================
// OTHER UTILITIES
// ============================================================

// Keep your existing utilities here.
// Example:
//
// export { cn } from './cn';
// export { getInitials } from './...';