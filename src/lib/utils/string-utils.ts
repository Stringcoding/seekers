// src/lib/utils/string-utils.ts

// ============================================================
// STRING UTILITIES
// ============================================================

/**
 * Get initials from a name
 * 
 * @example
 * getInitials('John Doe') // 'JD'
 * getInitials('Jane Smith') // 'JS'
 * getInitials('John') // 'J'
 * getInitials('') // 'U'
 * getInitials(null) // 'U'
 */
export function getInitials(name: string | null | undefined): string {
  if (!name) return 'U';
  
  const parts = name.trim().split(' ');
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  
  return parts
    .slice(0, 2)
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase();
}

/**
 * Slugify a string for URLs
 * 
 * @example
 * slugify('Hello World!') // 'hello-world'
 * slugify('AI Training Course') // 'ai-training-course'
 * slugify('   spaces   ') // 'spaces'
 */
export function slugify(text: string): string {
  if (!text) return '';
  
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with -
    .replace(/&/g, '-and-')         // Replace & with 'and'
    .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
    .replace(/\-\-+/g, '-')         // Replace multiple - with single -
    .replace(/^-+/, '')             // Trim - from start of text
    .replace(/-+$/, '');            // Trim - from end of text
}

/**
 * Truncate text to a specific length with suffix
 * 
 * @example
 * truncate('This is a long text', 10) // 'This is a ...'
 * truncate('Short text', 20) // 'Short text'
 * truncate('Hello', 5) // 'Hello'
 */
export function truncate(text: string, length: number = 100, suffix: string = '...'): string {
  if (!text) return '';
  if (text.length <= length) return text;
  return text.slice(0, length) + suffix;
}

/**
 * Capitalize first letter of each word
 * 
 * @example
 * capitalize('hello world') // 'Hello World'
 * capitalize('JOHN DOE') // 'John Doe'
 * capitalize('ai training') // 'Ai Training'
 */
export function capitalize(text: string): string {
  if (!text) return '';
  return text
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Capitalize first letter only
 * 
 * @example
 * capitalizeFirst('hello world') // 'Hello world'
 * capitalizeFirst('AI Training') // 'Ai Training'
 */
export function capitalizeFirst(text: string): string {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

/**
 * Convert to title case
 * 
 * @example
 * toTitleCase('hello world') // 'Hello World'
 * toTitleCase('AI TRAINING COURSE') // 'Ai Training Course'
 */
export function toTitleCase(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Convert to sentence case
 * 
 * @example
 * toSentenceCase('hello world') // 'Hello world'
 * toSentenceCase('AI TRAINING') // 'Ai training'
 */
export function toSentenceCase(text: string): string {
  if (!text) return '';
  return text.toLowerCase().charAt(0).toUpperCase() + text.toLowerCase().slice(1);
}

/**
 * Check if string is empty, null, or undefined
 * 
 * @example
 * isEmpty('') // true
 * isEmpty(null) // true
 * isEmpty('hello') // false
 */
export function isEmpty(text: string | null | undefined): boolean {
  return !text || text.trim().length === 0;
}

/**
 * Check if string is a valid email
 * 
 * @example
 * isValidEmail('test@example.com') // true
 * isValidEmail('invalid') // false
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Check if string is a valid URL
 * 
 * @example
 * isValidUrl('https://example.com') // true
 * isValidUrl('invalid') // false
 */
export function isValidUrl(url: string): boolean {
  if (!url) return false;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Extract domain from URL
 * 
 * @example
 * getDomain('https://example.com/path') // 'example.com'
 * getDomain('www.example.com') // 'example.com'
 */
export function getDomain(url: string): string {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace('www.', '');
  } catch {
    return url;
  }
}

/**
 * Generate a random string
 * 
 * @example
 * generateRandomString() // 'a1b2c3d4'
 * generateRandomString(12) // 'a1b2c3d4e5f6'
 */
export function generateRandomString(length: number = 8): string {
  return Math.random()
    .toString(36)
    .substring(2, 2 + length);
}

/**
 * Generate a random ID (alphanumeric)
 * 
 * @example
 * generateId() // 'abc123def'
 * generateId(12) // 'abc123def456'
 */
export function generateId(length: number = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Generate a random color
 * 
 * @example
 * randomColor() // '#3B82F6'
 * randomColor() // '#10B981'
 */
export function randomColor(): string {
  const colors = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444',
    '#8B5CF6', '#EC4899', '#06B6D4', '#F97316',
    '#6366F1', '#14B8A6', '#F472B6', '#8B5CF6',
    '#0EA5E9', '#22C55E', '#EAB308', '#F43F5E',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * Get file extension from filename
 * 
 * @example
 * getFileExtension('image.jpg') // 'jpg'
 * getFileExtension('file.pdf') // 'pdf'
 */
export function getFileExtension(filename: string): string {
  if (!filename) return '';
  return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
}

/**
 * Format file size in bytes to human readable format
 * 
 * @example
 * formatFileSize(1024) // '1 KB'
 * formatFileSize(1048576) // '1 MB'
 * formatFileSize(0) // '0 Bytes'
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Mask a string (useful for hiding sensitive data)
 * 
 * @example
 * maskString('secret123') // 'sec****23'
 * maskString('email@example.com') // 'ema*****ple.com'
 * maskString('1234567890', 3, 2) // '123*****90'
 */
export function maskString(text: string, startVisible: number = 3, endVisible: number = 3): string {
  if (!text) return '';
  if (text.length <= startVisible + endVisible) return text;
  
  const start = text.slice(0, startVisible);
  const end = text.slice(-endVisible);
  const middleLength = text.length - startVisible - endVisible;
  const middle = '*'.repeat(Math.min(middleLength, 10));
  
  return start + middle + end;
}

/**
 * Pluralize a word
 * 
 * @example
 * pluralize('apple', 2) // 'apples'
 * pluralize('child', 1) // 'child'
 * pluralize('child', 2) // 'children'
 */
export function pluralize(word: string, count: number): string {
  if (count === 1) return word;
  
  // Irregular plurals
  const irregular: Record<string, string> = {
    'child': 'children',
    'person': 'people',
    'mouse': 'mice',
    'goose': 'geese',
    'foot': 'feet',
    'tooth': 'teeth',
    'man': 'men',
    'woman': 'women',
  };
  
  if (irregular[word]) return irregular[word];
  
  // Regular plurals
  if (word.endsWith('y') && !['a', 'e', 'i', 'o', 'u'].includes(word[word.length - 2])) {
    return word.slice(0, -1) + 'ies';
  }
  if (word.endsWith('s') || word.endsWith('x') || word.endsWith('ch') || word.endsWith('sh')) {
    return word + 'es';
  }
  return word + 's';
}

// ============================================================
// EXPORTS
// ============================================================

export default {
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
};