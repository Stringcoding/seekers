// src/lib/utils/currency-utils.ts

/**
 * Currency formatting utilities for AI Seeker
 *
 * Examples: 
 * formatCurrency(5000)                    -> "$5,000.00"
 * formatCurrency(5000, 'USD')             -> "$5,000.00"
 * formatCurrency(5000, 'NGN')             -> "₦5,000.00"
 * formatCurrency(5000, 'NGN', 'en-NG')    -> "₦5,000.00"
 * formatCurrency(5000, 'USD', 'en-US')    -> "$5,000.00"
 */

export type CurrencyCode = string;

/**
 * Format a number as currency.
 *
 * @param amount - Amount to format
 * @param currency - ISO 4217 currency code, e.g. USD, NGN, GBP
 * @param locale - Optional locale, e.g. en-US, en-NG
 */
export function formatCurrency(
  amount: number | string | null | undefined,
  currency = 'USD',
  locale?: string
): string {
  if (amount === null || amount === undefined || amount === '') {
    return '—';
  }

  const numericAmount =
    typeof amount === 'string'
      ? Number.parseFloat(amount.replace(/,/g, ''))
      : amount;

  if (!Number.isFinite(numericAmount)) {
    return '—';
  }

  const normalizedCurrency = currency.toUpperCase();

  const resolvedLocale =
    locale || getLocaleForCurrency(normalizedCurrency);

  try {
    return new Intl.NumberFormat(resolvedLocale, {
      style: 'currency',
      currency: normalizedCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numericAmount);
  } catch {
    // Fallback for an invalid/unsupported currency code
    return `${normalizedCurrency} ${numericAmount.toLocaleString(resolvedLocale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
}

/**
 * Format currency without decimal places.
 *
 * Example:
 * formatCurrencyWithoutDecimals(5000, 'NGN')
 * -> "₦5,000"
 */
export function formatCurrencyWithoutDecimals(
  amount: number | string | null | undefined,
  currency = 'USD',
  locale?: string
): string {
  if (amount === null || amount === undefined || amount === '') {
    return '—';
  }

  const numericAmount =
    typeof amount === 'string'
      ? Number.parseFloat(amount.replace(/,/g, ''))
      : amount;

  if (!Number.isFinite(numericAmount)) {
    return '—';
  }

  const normalizedCurrency = currency.toUpperCase();
  const resolvedLocale =
    locale || getLocaleForCurrency(normalizedCurrency);

  try {
    return new Intl.NumberFormat(resolvedLocale, {
      style: 'currency',
      currency: normalizedCurrency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numericAmount);
  } catch {
    return `${normalizedCurrency} ${numericAmount.toLocaleString(
      resolvedLocale
    )}`;
  }
}

/**
 * Format large currency values in compact form.
 *
 * Examples:
 * 1500 -> "₦1.5K"
 * 1000000 -> "₦1M"
 */
export function formatCurrencyCompact(
  amount: number | string | null | undefined,
  currency = 'USD',
  locale?: string
): string {
  if (amount === null || amount === undefined || amount === '') {
    return '—';
  }

  const numericAmount =
    typeof amount === 'string'
      ? Number.parseFloat(amount.replace(/,/g, ''))
      : amount;

  if (!Number.isFinite(numericAmount)) {
    return '—';
  }

  const normalizedCurrency = currency.toUpperCase();
  const resolvedLocale =
    locale || getLocaleForCurrency(normalizedCurrency);

  try {
    return new Intl.NumberFormat(resolvedLocale, {
      style: 'currency',
      currency: normalizedCurrency,
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(numericAmount);
  } catch {
    return `${normalizedCurrency} ${numericAmount.toLocaleString(
      resolvedLocale
    )}`;
  }
}

/**
 * Get currency symbol.
 *
 * Examples:
 * getCurrencySymbol('USD') -> "$"
 * getCurrencySymbol('NGN') -> "₦"
 * getCurrencySymbol('GBP') -> "£"
 */
export function getCurrencySymbol(
  currency = 'USD',
  locale?: string
): string {
  const normalizedCurrency = currency.toUpperCase();
  const resolvedLocale =
    locale || getLocaleForCurrency(normalizedCurrency);

  try {
    return new Intl.NumberFormat(resolvedLocale, {
      style: 'currency',
      currency: normalizedCurrency,
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })
      .formatToParts(0)
      .find((part) => part.type === 'currency')?.value || normalizedCurrency;
  } catch {
    return normalizedCurrency;
  }
}

/**
 * Get the appropriate locale for common currencies.
 */
function getLocaleForCurrency(currency: string): string {
  const currencyLocales: Record<string, string> = {
    NGN: 'en-NG',
    USD: 'en-US',
    GBP: 'en-GB',
    EUR: 'en-IE',
    CAD: 'en-CA',
    AUD: 'en-AU',
    NZD: 'en-NZ',
    ZAR: 'en-ZA',
    KES: 'en-KE',
    GHS: 'en-GH',
    UGX: 'en-UG',
    TZS: 'sw-TZ',
    RWF: 'rw-RW',
    XOF: 'fr-SN',
    XAF: 'fr-CM',
    INR: 'en-IN',
    JPY: 'ja-JP',
    CNY: 'zh-CN',
    AED: 'ar-AE',
    SAR: 'ar-SA',
    CHF: 'de-CH',
    SEK: 'sv-SE',
    NOK: 'nb-NO',
    DKK: 'da-DK',
    BRL: 'pt-BR',
    MXN: 'es-MX',
  };

  return currencyLocales[currency] || 'en-US';
}

/**
 * Check whether a currency code is valid.
 */
export function isValidCurrency(currency: string): boolean {
  try {
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    });

    return true;
  } catch {
    return false;
  }
}

/**
 * Default currency utilities object.
 */
export default {
  formatCurrency,
  formatCurrencyWithoutDecimals,
  formatCurrencyCompact,
  getCurrencySymbol,
  isValidCurrency,
};