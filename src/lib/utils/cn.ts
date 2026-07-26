import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge class names with Tailwind CSS support
 * Combines clsx and tailwind-merge for optimal class management
 * 
 * @param inputs - Class values to merge (strings, objects, arrays)
 * @returns Merged class string with Tailwind conflicts resolved
 * 
 * @example
 * cn('px-2 py-1', 'bg-blue-500', { 'text-white': true })
 * // Returns: 'px-2 py-1 bg-blue-500 text-white'
 * 
 * @example
 * cn('p-4', 'p-2') // Tailwind conflict resolution
 * // Returns: 'p-2' (last one wins)
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Alternative export name for consistency
 */
export { cn as classNames };

/**
 * Default export for convenience
 */
export default cn;