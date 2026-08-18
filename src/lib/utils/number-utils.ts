// src/lib/utils/number-utils.ts

// ============================================================
// NUMBER UTILITIES
// ============================================================

/**
 * Format a number with commas
 * 
 * @example
 * formatNumber(1000) // '1,000'
 * formatNumber(1000000) // '1,000,000'
 * formatNumber(1234.56) // '1,234.56'
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

/**
 * Format a number as percentage
 * 
 * @example
 * formatPercentage(0.75) // '75%'
 * formatPercentage(0.1234, 2) // '12.34%'
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

/**
 * Format a number with ordinal suffix (1st, 2nd, 3rd)
 * 
 * @example
 * toOrdinal(1) // '1st'
 * toOrdinal(2) // '2nd'
 * toOrdinal(3) // '3rd'
 * toOrdinal(4) // '4th'
 */
export function toOrdinal(num: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = num % 100;
  return num + (s[(v - 20) % 10] || s[v] || s[0]);
}

/**
 * Clamp a number between min and max
 * 
 * @example
 * clamp(5, 1, 10) // 5
 * clamp(0, 1, 10) // 1
 * clamp(20, 1, 10) // 10
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Get a random number between min and max (inclusive)
 * 
 * @example
 * randomBetween(1, 10) // random number between 1 and 10
 * randomBetween(5, 5) // 5
 */
export function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Get a random float between min and max (exclusive)
 * 
 * @example
 * randomFloat(1, 10) // random float between 1 and 10
 */
export function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

/**
 * Check if a number is even
 * 
 * @example
 * isEven(2) // true
 * isEven(3) // false
 */
export function isEven(num: number): boolean {
  return num % 2 === 0;
}

/**
 * Check if a number is odd
 * 
 * @example
 * isOdd(3) // true
 * isOdd(2) // false
 */
export function isOdd(num: number): boolean {
  return num % 2 !== 0;
}

/**
 * Check if a number is a valid integer
 * 
 * @example
 * isInteger(5) // true
 * isInteger(5.5) // false
 * isInteger('5') // true
 */
export function isInteger(value: any): boolean {
  return Number.isInteger(Number(value));
}

/**
 * Check if a number is a valid number
 * 
 * @example
 * isNumber(5) // true
 * isNumber('5') // true
 * isNumber('abc') // false
 * isNumber(null) // false
 */
export function isNumber(value: any): boolean {
  return !isNaN(Number(value)) && value !== null && value !== '';
}

/**
 * Get a percentage value
 * 
 * @example
 * getPercentage(75, 100) // 75
 * getPercentage(30, 50) // 60
 */
export function getPercentage(part: number, total: number, decimals: number = 0): number {
  if (total === 0) return 0;
  return parseFloat(((part / total) * 100).toFixed(decimals));
}

/**
 * Format distance (e.g., for distances in km/miles)
 * 
 * @example
 * formatDistance(1500) // '1.5 km'
 * formatDistance(500, 'm') // '500 m'
 */
export function formatDistance(meters: number, unit: 'm' | 'km' = 'km'): string {
  if (unit === 'km') {
    const km = meters / 1000;
    if (km < 0.1) return `${Math.round(meters)} m`;
    return `${km.toFixed(1)} km`;
  }
  return `${meters} m`;
}

/**
 * Format a number with a specific number of decimal places
 * 
 * @example
 * toFixed(5.123, 2) // '5.12'
 * toFixed(5.1, 2) // '5.10'
 */
export function toFixed(value: number, decimals: number = 2): string {
  return value.toFixed(decimals);
}

/**
 * Format a number with leading zeros
 * 
 * @example
 * padNumber(5, 2) // '05'
 * padNumber(15, 3) // '015'
 */
export function padNumber(num: number, length: number = 2): string {
  return String(num).padStart(length, '0');
}

/**
 * Calculate the average of an array of numbers
 * 
 * @example
 * average([1, 2, 3, 4, 5]) // 3
 * average([10, 20, 30]) // 20
 */
export function average(numbers: number[]): number {
  if (numbers.length === 0) return 0;
  return numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
}

/**
 * Calculate the sum of an array of numbers
 * 
 * @example
 * sum([1, 2, 3, 4, 5]) // 15
 * sum([10, 20, 30]) // 60
 */
export function sum(numbers: number[]): number {
  return numbers.reduce((sum, num) => sum + num, 0);
}

/**
 * Find the minimum value in an array
 * 
 * @example
 * min([1, 2, 3, 4, 5]) // 1
 * min([10, 20, 30]) // 10
 */
export function min(numbers: number[]): number {
  if (numbers.length === 0) return 0;
  return Math.min(...numbers);
}

/**
 * Find the maximum value in an array
 * 
 * @example
 * max([1, 2, 3, 4, 5]) // 5
 * max([10, 20, 30]) // 30
 */
export function max(numbers: number[]): number {
  if (numbers.length === 0) return 0;
  return Math.max(...numbers);
}

/**
 * Round to a specific number of decimal places
 * 
 * @example
 * round(5.123, 2) // 5.12
 * round(5.678, 2) // 5.68
 */
export function round(value: number, decimals: number = 0): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

/**
 * Format a number as a compact string (1K, 1M, 1B)
 * 
 * @example
 * compactNumber(1500) // '1.5K'
 * compactNumber(1000000) // '1M'
 * compactNumber(123456789) // '123.5M'
 */
export function compactNumber(num: number): string {
  if (num < 1000) return num.toString();
  if (num < 1000000) return (num / 1000).toFixed(1) + 'K';
  if (num < 1000000000) return (num / 1000000).toFixed(1) + 'M';
  return (num / 1000000000).toFixed(1) + 'B';
}

/**
 * Convert a number to a string with units
 * 
 * @example
 * toUnitString(1500) // '1.5K'
 * toUnitString(1500, 2) // '1.50K'
 */
export function toUnitString(value: number, decimals: number = 1): string {
  if (value < 1) return value.toFixed(decimals);
  if (value < 1000) return value.toFixed(decimals);
  if (value < 1000000) return (value / 1000).toFixed(decimals) + 'K';
  if (value < 1000000000) return (value / 1000000).toFixed(decimals) + 'M';
  return (value / 1000000000).toFixed(decimals) + 'B';
}

// ============================================================
// EXPORTS
// ============================================================

export default {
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
};