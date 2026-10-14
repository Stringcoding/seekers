import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combines conditional class names and resolves conflicting Tailwind CSS
 * utilities.
 *
 * Features:
 * - Supports strings, numbers, arrays, objects, and conditional classes.
 * - Resolves conflicting Tailwind CSS utilities.
 * - Preserves valid, non-conflicting classes.
 * - Supports responsive, state, and other Tailwind variants.
 * - Provides strict TypeScript typing.
 *
 * @param inputs - Class values to combine.
 * @returns A normalized class string with Tailwind conflicts resolved.
 *
 * @example
 * cn('px-2 py-1', 'bg-blue-500', 'text-white');
 *
 * @example
 * cn('p-4', 'p-2');
 * // 'p-2'
 *
 * @example
 * cn('text-sm', isActive && 'font-bold', {
 *   'opacity-50': isDisabled,
 * });
 *
 * @example
 * cn('bg-red-500', isActive && 'bg-green-500');
 * // 'bg-green-500' when isActive is true
 *
 * @example
 * cn('hover:bg-red-500', 'hover:bg-blue-500');
 * // 'hover:bg-blue-500'
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Alias for cn() for codebases that prefer the classNames naming convention.
 *
 * @param inputs - Class values to combine.
 * @returns A normalized class string with Tailwind conflicts resolved.
 */
export { cn as classNames };

/**
 * Default export for convenient imports.
 */
export default cn;
