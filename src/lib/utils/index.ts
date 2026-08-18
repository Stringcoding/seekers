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

export { format } from 'date-fns';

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
// STRING UTILITIES
// ============================================================

export {
  getInitials,
  slugify,
  truncate,
  capitalize,
  capitalizeFirst,
  toTitleCase,
  toSentenceCase,
  isEmpty,
  isValidEmail,
  isValidUrl,
  getDomain,
  generateRandomString,
  generateId,
  randomColor,
  getFileExtension,
  formatFileSize,
  maskString,
  pluralize,
} from './string-utils';

// ============================================================
// NUMBER UTILITIES
// ============================================================

export {
  formatNumber,
  formatPercentage,
  toOrdinal,
  clamp,
  randomBetween,
  randomFloat,
  isEven,
  isOdd,
  isInteger,
  isNumber,
  getPercentage,
  formatDistance,
  toFixed,
  padNumber,
  average,
  sum,
  min,
  max,
  round,
  compactNumber,
  toUnitString,
} from './number-utils';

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
} from './country/index';

// ============================================================
// CLASS NAME UTILITIES
// ============================================================

export { cn } from './cn';