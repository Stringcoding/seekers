// src/lib/utils/date-utils.ts

/**
 * Comprehensive date formatting utilities for AI Seeker
 * Supports multiple formats, relative time, and localization
 */

// ============================================================
// TYPES
// ============================================================

export type DateFormat = 
  | 'short'           // "Jan 15, 2024"
  | 'medium'          // "Jan 15, 2024 2:30 PM"
  | 'long'            // "January 15, 2024"
  | 'full'            // "Monday, January 15, 2024"
  | 'iso'             // "2024-01-15"
  | 'iso-full'        // "2024-01-15T14:30:00.000Z"
  | 'time'            // "2:30 PM"
  | 'time-short'      // "2:30"
  | 'relative'        // "2 hours ago"
  | 'relative-short'  // "2h ago"
  | 'relative-long'   // "2 hours, 30 minutes ago"
  | 'month-day'       // "Jan 15"
  | 'month-year'      // "January 2024"
  | 'day-month-year'  // "15 Jan 2024"
  | 'year-only'       // "2024"
  | 'month-only'      // "January"
  | 'day-only'        // "15"
  | 'weekday'         // "Monday"
  | 'weekday-short'   // "Mon"
  | 'datetime'        // "Jan 15, 2024 at 2:30 PM"
  | 'datetime-long'   // "January 15, 2024 at 2:30 PM EST"
  | 'relative-days'   // "Today", "Yesterday", or date
  | 'friendly'        // "Today at 2:30 PM" or "Jan 15, 2024"
  | 'time-ago'        // "2h ago", "5d ago", etc.
  | 'compact'         // "Jan 15, '24"
  | 'slack'           // "January 15th, 2024"
  | 'ordinal'         // "January 15th"
  | 'day-month'       // "15 January"
  | 'month-day-year'  // "January 15, 2024"
  | 'time-full'       // "2:30:45 PM"
  | 'time-12h'        // "2:30 PM"
  | 'time-24h'        // "14:30"
  | 'iso-date'        // "2024-01-15"
  | 'iso-datetime'    // "2024-01-15T14:30:00"
  | 'rfc'             // "Mon, 15 Jan 2024 14:30:00 GMT"
  | 'human'           // "15 Jan 2024"
  | 'human-long'      // "15 January 2024"
  | 'human-full';     // "Monday, 15 January 2024"

// ============================================================
// MAIN FORMAT FUNCTION
// ============================================================

/**
 * Format a date using various predefined formats
 * 
 * @example
 * formatDate(new Date(), 'short') // "Jan 15, 2024"
 * formatDate(new Date(), 'relative') // "2 hours ago"
 * formatDate(new Date(), 'friendly') // "Today at 2:30 PM"
 */
export function formatDate(
  date: Date | string | null | undefined,
  format: DateFormat = 'medium'
): string {
  if (!date) return 'N/A';
  
  const d = typeof date === 'string' ? new Date(date) : date;
  
  // Check if date is valid
  if (isNaN(d.getTime())) return 'Invalid Date';
  
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);

  switch (format) {
    // ============================================================
    // STANDARD FORMATS
    // ============================================================
    
    case 'short':
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    
    case 'medium':
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    
    case 'long':
      return d.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    
    case 'full':
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    
    // ============================================================
    // ISO FORMATS
    // ============================================================
    
    case 'iso':
      return d.toISOString().split('T')[0];
    
    case 'iso-full':
      return d.toISOString();
    
    case 'iso-date':
      return d.toISOString().split('T')[0];
    
    case 'iso-datetime':
      return d.toISOString().replace(/\.\d{3}Z$/, '');
    
    // ============================================================
    // TIME FORMATS
    // ============================================================
    
    case 'time':
      return d.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
    
    case 'time-short':
      return d.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    
    case 'time-full':
      return d.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    
    case 'time-12h':
      return d.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    
    case 'time-24h':
      return d.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    
    // ============================================================
    // RELATIVE FORMATS
    // ============================================================
    
    case 'relative':
      return getRelativeTime(d, now, diffSec, diffMin, diffHour, diffDay, diffMonth, diffYear);
    
    case 'relative-short':
      return getRelativeTimeShort(d, now, diffSec, diffMin, diffHour, diffDay, diffMonth, diffYear);
    
    case 'relative-long':
      return getRelativeTimeLong(d, now, diffSec, diffMin, diffHour, diffDay, diffMonth, diffYear);
    
    case 'time-ago':
      return getTimeAgo(d, diffSec, diffMin, diffHour, diffDay);
    
    case 'relative-days':
      return getRelativeDays(d, diffDay);
    
    // ============================================================
    // DATE COMPONENT FORMATS
    // ============================================================
    
    case 'month-day':
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    
    case 'month-year':
      return d.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      });
    
    case 'day-month-year':
      return d.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    
    case 'year-only':
      return d.getFullYear().toString();
    
    case 'month-only':
      return d.toLocaleDateString('en-US', { month: 'long' });
    
    case 'day-only':
      return d.getDate().toString();
    
    case 'weekday':
      return d.toLocaleDateString('en-US', { weekday: 'long' });
    
    case 'weekday-short':
      return d.toLocaleDateString('en-US', { weekday: 'short' });
    
    // ============================================================
    // COMBINED FORMATS
    // ============================================================
    
    case 'datetime':
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    
    case 'datetime-long':
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short',
      });
    
    // ============================================================
    // SPECIAL FORMATS
    // ============================================================
    
    case 'friendly':
      return getFriendlyFormat(d, now, diffDay);
    
    case 'compact':
      return `${
        d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      }, '${d.getFullYear().toString().slice(-2)}`;
    
    case 'slack':
      return d.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).replace(/\b(\d+)\b/, (match) => getOrdinal(parseInt(match)));
    
    case 'ordinal':
      return `${d.toLocaleDateString('en-US', { month: 'long' })} ${getOrdinal(d.getDate())}`;
    
    case 'day-month':
      return d.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'long',
      });
    
    case 'month-day-year':
      return d.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    
    case 'rfc':
      return d.toUTCString();
    
    case 'human':
      return d.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    
    case 'human-long':
      return d.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    
    case 'human-full':
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    
    default:
      return formatDate(d, 'medium');
  }
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

/**
 * Get ordinal suffix for a number (1st, 2nd, 3rd, etc.)
 */
function getOrdinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/**
 * Get relative time (e.g., "2 hours ago")
 */
function getRelativeTime(
  _date: Date,
  _now: Date,
  diffSec: number,
  diffMin: number,
  diffHour: number,
  diffDay: number,
  diffMonth: number,
  diffYear: number
): string {
  if (diffSec < 10) return 'just now';
  if (diffSec < 60) return `${diffSec} seconds ago`;
  if (diffMin < 60) return `${diffMin} ${diffMin === 1 ? 'minute' : 'minutes'} ago`;
  if (diffHour < 24) return `${diffHour} ${diffHour === 1 ? 'hour' : 'hours'} ago`;
  if (diffDay < 7) return `${diffDay} ${diffDay === 1 ? 'day' : 'days'} ago`;
  if (diffMonth < 12) return `${diffMonth} ${diffMonth === 1 ? 'month' : 'months'} ago`;
  return `${diffYear} ${diffYear === 1 ? 'year' : 'years'} ago`;
}

/**
 * Get short relative time (e.g., "2h ago")
 */
function getRelativeTimeShort(
  _date: Date,
  _now: Date,
  diffSec: number,
  diffMin: number,
  diffHour: number,
  diffDay: number,
  diffMonth: number,
  diffYear: number
): string {
  if (diffSec < 10) return 'now';
  if (diffSec < 60) return `${diffSec}s`;
  if (diffMin < 60) return `${diffMin}m`;
  if (diffHour < 24) return `${diffHour}h`;
  if (diffDay < 30) return `${diffDay}d`;
  if (diffMonth < 12) return `${diffMonth}mo`;
  return `${diffYear}y`;
}

/**
 * Get long relative time (e.g., "2 hours, 30 minutes ago")
 */
function getRelativeTimeLong(
  _date: Date,
  _now: Date,
  diffSec: number,
  diffMin: number,
  diffHour: number,
  diffDay: number,
  diffMonth: number,
  diffYear: number
): string {
  const parts: string[] = [];
  
  if (diffYear > 0) {
    parts.push(`${diffYear} ${diffYear === 1 ? 'year' : 'years'}`);
    const remainingMonths = diffMonth % 12;
    if (remainingMonths > 0) {
      parts.push(`${remainingMonths} ${remainingMonths === 1 ? 'month' : 'months'}`);
    }
    return parts.join(', ') + ' ago';
  }
  
  if (diffMonth > 0) {
    parts.push(`${diffMonth} ${diffMonth === 1 ? 'month' : 'months'}`);
    const remainingDays = diffDay % 30;
    if (remainingDays > 0) {
      parts.push(`${remainingDays} ${remainingDays === 1 ? 'day' : 'days'}`);
    }
    return parts.join(', ') + ' ago';
  }
  
  if (diffDay > 0) {
    parts.push(`${diffDay} ${diffDay === 1 ? 'day' : 'days'}`);
    const remainingHours = diffHour % 24;
    if (remainingHours > 0) {
      parts.push(`${remainingHours} ${remainingHours === 1 ? 'hour' : 'hours'}`);
    }
    return parts.join(', ') + ' ago';
  }
  
  if (diffHour > 0) {
    parts.push(`${diffHour} ${diffHour === 1 ? 'hour' : 'hours'}`);
    const remainingMinutes = diffMin % 60;
    if (remainingMinutes > 0) {
      parts.push(`${remainingMinutes} ${remainingMinutes === 1 ? 'minute' : 'minutes'}`);
    }
    return parts.join(', ') + ' ago';
  }
  
  if (diffMin > 0) {
    return `${diffMin} ${diffMin === 1 ? 'minute' : 'minutes'} ago`;
  }
  
  return `${diffSec} ${diffSec === 1 ? 'second' : 'seconds'} ago`;
}

/**
 * Get time ago (e.g., "2h ago", "5d ago")
 */
function getTimeAgo(
  _date: Date,
  diffSec: number,
  diffMin: number,
  diffHour: number,
  diffDay: number
): string {
  if (diffSec < 60) return `${diffSec}s ago`;
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHour < 24) return `${diffHour}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  if (diffDay < 30) return `${Math.round(diffDay / 7)}w ago`;
  if (diffDay < 365) return `${Math.round(diffDay / 30)}mo ago`;
  return `${Math.round(diffDay / 365)}y ago`;
}

/**
 * Get relative days (e.g., "Today", "Yesterday", or date)
 */
function getRelativeDays(date: Date, diffDay: number): string {
  if (diffDay === 0) return 'Today';
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay} days ago`;
  return formatDate(date, 'short');
}

/**
 * Get friendly format (e.g., "Today at 2:30 PM" or date)
 */
function getFriendlyFormat(date: Date, now: Date, diffDay: number): string {
  const isToday = diffDay === 0;
  const isYesterday = diffDay === 1;
  
  const timeStr = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
  
  if (isToday) return `Today at ${timeStr}`;
  if (isYesterday) return `Yesterday at ${timeStr}`;
  return formatDate(date, 'short');
}

// ============================================================
// ADDITIONAL UTILITIES
// ============================================================

/**
 * Check if a date is today
 */
export function isToday(date: Date | string): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  return d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear();
}

/**
 * Check if a date is yesterday
 */
export function isYesterday(date: Date | string): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return d.getDate() === yesterday.getDate() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getFullYear() === yesterday.getFullYear();
}

/**
 * Check if a date is this week
 */
export function isThisWeek(date: Date | string): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);
  return d >= weekStart && d < weekEnd;
}

/**
 * Check if a date is this month
 */
export function isThisMonth(date: Date | string): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  return d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
}

/**
 * Check if a date is this year
 */
export function isThisYear(date: Date | string): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  return d.getFullYear() === now.getFullYear();
}

/**
 * Get days between two dates
 */
export function getDaysBetween(start: Date | string, end: Date | string): number {
  const s = typeof start === 'string' ? new Date(start) : start;
  const e = typeof end === 'string' ? new Date(end) : end;
  const diff = e.getTime() - s.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * Add days to a date
 */
export function addDays(date: Date | string, days: number): Date {
  const d = typeof date === 'string' ? new Date(date) : date;
  const result = new Date(d);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Add months to a date
 */
export function addMonths(date: Date | string, months: number): Date {
  const d = typeof date === 'string' ? new Date(date) : date;
  const result = new Date(d);
  result.setMonth(result.getMonth() + months);
  return result;
}

/**
 * Add years to a date
 */
export function addYears(date: Date | string, years: number): Date {
  const d = typeof date === 'string' ? new Date(date) : date;
  const result = new Date(d);
  result.setFullYear(result.getFullYear() + years);
  return result;
}

/**
 * Start of day (midnight)
 */
export function startOfDay(date: Date | string): Date {
  const d = typeof date === 'string' ? new Date(date) : date;
  const result = new Date(d);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * End of day (23:59:59.999)
 */
export function endOfDay(date: Date | string): Date {
  const d = typeof date === 'string' ? new Date(date) : date;
  const result = new Date(d);
  result.setHours(23, 59, 59, 999);
  return result;
}

/**
 * Start of week (Sunday)
 */
export function startOfWeek(date: Date | string): Date {
  const d = typeof date === 'string' ? new Date(date) : date;
  const result = new Date(d);
  result.setDate(result.getDate() - result.getDay());
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * End of week (Saturday)
 */
export function endOfWeek(date: Date | string): Date {
  const d = typeof date === 'string' ? new Date(date) : date;
  const result = new Date(d);
  result.setDate(result.getDate() + (6 - result.getDay()));
  result.setHours(23, 59, 59, 999);
  return result;
}

/**
 * Start of month
 */
export function startOfMonth(date: Date | string): Date {
  const d = typeof date === 'string' ? new Date(date) : date;
  const result = new Date(d);
  result.setDate(1);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * End of month
 */
export function endOfMonth(date: Date | string): Date {
  const d = typeof date === 'string' ? new Date(date) : date;
  const result = new Date(d);
  result.setMonth(result.getMonth() + 1, 0);
  result.setHours(23, 59, 59, 999);
  return result;
}

// ============================================================
// EXPORTS
// ============================================================

export default {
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
};